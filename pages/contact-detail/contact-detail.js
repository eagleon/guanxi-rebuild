// pages/contact-detail/contact-detail.js
const { contacts, interactions, relationships } = require('../../utils/db')
const { formatFuzzyDate } = require('../../utils/date')
const { DEFAULT_FOLLOW_REMINDERS, getFollowReminderLabel } = require('../../utils/follow-reminder')
const { FAMILY_RELATION_OPTIONS, FAMILY_ACTION_OPTIONS } = require('../../utils/family')

function createDefaultOptionPicker() {
  return { show: false, title: '', value: [0], displayStr: '', options: [], target: '', meta: {} }
}

Page({
  data: {
    contact: null,
    interactionList: [],
    parents: [],
    spouses: [],
    siblings: [],
    descendants: [],
    relationships: [],
    educationList: [],
    heroImage: '',
    followReminderOptions: [],
    optionPicker: createDefaultOptionPicker(),
    pendingFamilyRelationType: '',
    loading: true
  },

  async onLoad(options) {
    this.contactId = options.id
    this.loadFollowReminderOptions()
    await this.loadData()
  },

  async onShow() {
    this.loadFollowReminderOptions()
    if (this.contactId) await this.loadData()
  },

  loadFollowReminderOptions() {
    let opts = wx.getStorageSync('followReminderDates')
    if (!Array.isArray(opts) || !opts.length) {
      opts = DEFAULT_FOLLOW_REMINDERS
    }
    this.setData({ followReminderOptions: opts })
  },

  async loadData() {
    this.setData({ loading: true })
    try {
      const [cRes, iRes, rels, descRes] = await Promise.all([
        contacts.get(this.contactId),
        interactions.listByContact(this.contactId),
        relationships.listByContact(this.contactId),
        wx.cloud.callFunction({ name: 'getDescendants', data: { contactId: this.contactId } })
          .catch(e => { console.warn('getDescendants failed:', e); return { result: { descendants: [] } } })
      ])
      const c = cRes.data
      if (!c) throw new Error('contact not found')
      c.tags = Array.isArray(c.tags) ? c.tags : []
      c.photos = Array.isArray(c.photos) ? c.photos : []
      c.education = Array.isArray(c.education) ? c.education : []
      c.avatarInitial = c.name ? c.name[0] : '?'
      if (c.birthday && c.birthday.date) {
        c.birthdayDisplay = formatFuzzyDate(c.birthday.date, c.birthday.isLunar)
      }
      c.important_dates = (c.important_dates || [])
        .map(d => ({ ...d, display: formatFuzzyDate(d.date, d.isLunar) }))
        .filter(d => d.display)

      // bio / notes 兼容处理
      let notesText = ''
      if (typeof c.bio === 'string') {
        notesText = c.bio
      } else if (Array.isArray(c.notes)) {
        notesText = c.notes.map(n => n.key + '：' + n.value).join('\n')
      }

      // 教育经历格式化
      const educationList = c.education.map(edu => {
        const parts = []
        if (edu.degree) parts.push(edu.degree)
        const yearFrom = edu.year_start || ''
        const yearTo = edu.year_end || '至今'
        if (yearFrom) parts.push(`${yearFrom}–${yearTo}`)
        return { ...edu, meta: parts.join(' · ') }
      })

      // 英雄图：取 photos[0]，无图时为空字符串
      const heroImage = c.photos.length ? c.photos[0] : ''

      // 预处理互动记录日期，WXML 不支持直接调用 Page 方法
      const processedInteractions = (iRes.data || []).map(item => ({
        ...item,
        dateStr: item.happened_at ? (() => {
          const d = new Date(item.happened_at)
          return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
        })() : '日期未知'
      }))

      // 找出父母关系（通过当前联系人指向父母的 relationships，加上 parent_id 指向的主父母）
      const PARENT_LABELS = ['父亲', '母亲', '父母']
      const parentRels = rels.filter(r =>
        r.from_id === this.contactId && PARENT_LABELS.includes(r.label)
      )
      const parentIds = parentRels.map(r => r.to_id)
      if (c.parent_id && !parentIds.includes(c.parent_id)) {
        parentIds.unshift(c.parent_id)
      }
      const parentDetails = await Promise.all(parentIds.map(id => contacts.get(id)))
      const parents = parentDetails
        .map(r => r.data)
        .filter(Boolean)
        .map(p => ({ ...p, avatarInitial: p.name ? p.name[0] : '?' }))

      // 找出配偶关系
      const SPOUSE_LABELS = ['配偶', '妻子', '丈夫', '伴侣']
      const spouseRels = rels.filter(r =>
        (r.from_id === this.contactId && SPOUSE_LABELS.includes(r.label)) ||
        (r.to_id === this.contactId && SPOUSE_LABELS.includes(r.label))
      )
      const spouseIds = spouseRels.map(r =>
        r.from_id === this.contactId ? r.to_id : r.from_id
      )
      const spouseDetails = await Promise.all(spouseIds.map(id => contacts.get(id)))
      const spouses = spouseDetails
        .map(r => r.data)
        .filter(Boolean)
        .map(p => ({ ...p, avatarInitial: p.name ? p.name[0] : '?' }))

      // 找出兄弟姐妹（同 parent_id + 直接兄弟姐妹关系）
      let siblings = []
      if (c.parent_id) {
        const sibRes = await contacts.getChildren(c.parent_id)
        siblings = (sibRes.data || [])
          .filter(s => s._id !== this.contactId)
          .map(s => ({ ...s, avatarInitial: s.name ? s.name[0] : '?' }))
      }
      const siblingRelIds = rels
        .filter(r => r.label === '兄弟姐妹')
        .map(r => (r.from_id === this.contactId ? r.to_id : r.from_id))
      if (siblingRelIds.length) {
        const siblingRelDetails = await Promise.all(siblingRelIds.map(id => contacts.get(id)))
        const siblingMap = new Map(siblings.map(item => [item._id, item]))
        siblingRelDetails
          .map(r => r.data)
          .filter(Boolean)
          .forEach(item => {
            siblingMap.set(item._id, { ...item, avatarInitial: item.name ? item.name[0] : '?' })
          })
        siblings = Array.from(siblingMap.values())
      }

      // 展平后代树（带 depth 信息），并预处理 avatarInitial
      function flattenDescendants(list) {
        const result = []
        for (const node of list) {
          const { children, ...rest } = node
          result.push({ ...rest, avatarInitial: node.name ? node.name[0] : '?' })
          if (children && children.length) {
            result.push(...flattenDescendants(children))
          }
        }
        return result
      }
      const descendants = flattenDescendants((descRes.result && descRes.result.descendants) || [])

      // 非家庭关系（用于"其他关系"区块，本期暂不展示，但存入 data 备用）
      const otherRels = rels.filter(r => !PARENT_LABELS.includes(r.label) && !SPOUSE_LABELS.includes(r.label))

      this.setData({
        contact: { ...c, notesText },
        interactionList: processedInteractions,
        parents,
        spouses,
        siblings,
        descendants,
        relationships: otherRels,
        educationList,
        heroImage,
        loading: false
      })
    } catch (e) {
      console.error('loadData error:', e)
      wx.showToast({ title: '加载失败', icon: 'none' })
      this.setData({ loading: false })
    }
  },

  goEdit() {
    wx.navigateTo({ url: `/pages/contact-edit/contact-edit?id=${this.contactId}` })
  },

  getReminderLabel(value) {
    return getFollowReminderLabel(this.data.followReminderOptions || [], value)
  },

  openFocusPicker() {
    const options = this.data.followReminderOptions || []
    if (!options.length) return
    const idx = options.findIndex(item => item.value === (this.data.contact && this.data.contact.follow_reminder_date))
    const value = [idx >= 0 ? idx : 0]
    const picked = options[value[0]]
    this.setData({
      optionPicker: {
        show: true,
        title: '选择关注提醒',
        options,
        value,
        displayStr: picked ? picked.label : '',
        target: 'focus',
        meta: {}
      }
    })
  },

  closeOptionPicker() {
    this.setData({ optionPicker: createDefaultOptionPicker() })
  },

  noop() {},

  onOptionPickerChange(e) {
    const value = e.detail.value
    const picked = this.data.optionPicker.options[value[0]]
    this.setData({
      'optionPicker.value': value,
      'optionPicker.displayStr': picked ? picked.label : ''
    })
  },

  async confirmOptionPicker() {
    const { optionPicker } = this.data
    const picked = optionPicker.options[optionPicker.value[0]]
    if (!picked || !this.data.contact) {
      this.closeOptionPicker()
      return
    }
    if (optionPicker.target === 'family_relation') {
      this.setData({
        pendingFamilyRelationType: picked.value,
        optionPicker: createDefaultOptionPicker()
      })
      setTimeout(() => this.openFamilyActionPicker(picked.value), 0)
      return
    }
    if (optionPicker.target === 'family_action') {
      this.setData({ optionPicker: createDefaultOptionPicker() })
      if (picked.value === 'create_new') {
        wx.navigateTo({
          url: `/pages/contact-edit/contact-edit?familySourceId=${this.contactId}&familyRelationType=${optionPicker.meta.relationType}`
        })
      } else if (picked.value === 'link_existing') {
        const familyIds = Array.from(new Set([
          ...this.data.parents.map(item => item._id),
          ...this.data.spouses.map(item => item._id),
          ...this.data.siblings.map(item => item._id),
          ...this.data.descendants.map(item => item._id)
        ].filter(Boolean)))
        wx.navigateTo({
          url: `/pages/contact-picker/contact-picker?sourceId=${this.contactId}&relationType=${optionPicker.meta.relationType}&familyIds=${encodeURIComponent(familyIds.join(','))}`
        })
      }
      return
    }
    try {
      await contacts.update(this.contactId, { follow_reminder_date: picked.value })
      this.setData({
        'contact.follow_reminder_date': picked.value,
        optionPicker: createDefaultOptionPicker()
      })
    } catch (err) {
      wx.showToast({ title: '设置失败', icon: 'none' })
    }
  },

  openFamilyRelationPicker() {
    this.setData({
      optionPicker: {
        show: true,
        title: '选择家庭关系',
        options: FAMILY_RELATION_OPTIONS,
        value: [0],
        displayStr: FAMILY_RELATION_OPTIONS[0].label,
        target: 'family_relation',
        meta: {}
      }
    })
  },

  openFamilyActionPicker(relationType) {
    this.setData({
      optionPicker: {
        show: true,
        title: '选择操作',
        options: FAMILY_ACTION_OPTIONS,
        value: [0],
        displayStr: FAMILY_ACTION_OPTIONS[0].label,
        target: 'family_action',
        meta: { relationType }
      }
    })
  },

  goContact(e) {
    const { id } = e.currentTarget.dataset
    if (id) wx.navigateTo({ url: `/pages/contact-detail/contact-detail?id=${id}` })
  },

  addInteraction() {
    wx.navigateTo({ url: `/pages/interaction-edit/interaction-edit?contactId=${this.contactId}` })
  },

  previewPhoto(e) {
    const { src } = e.currentTarget.dataset
    const urls = this.data.contact.photos || []
    wx.previewImage({ current: src, urls: urls.length ? urls : [src] })
  },

  previewAvatar() {
    const url = this.data.contact.avatar
    if (url) wx.previewImage({ current: url, urls: [url] })
  },

  async uploadPhotos() {
    let mediaRes
    try {
      mediaRes = await wx.chooseMedia({
        count: 9,
        mediaType: ['image'],
        sourceType: ['album', 'camera']
      })
    } catch (err) {
      return  // 用户取消选择
    }
    const tempFiles = mediaRes.tempFiles || []
    if (!tempFiles.length) return
    wx.showLoading({ title: '上传中…' })
    try {
      const tasks = tempFiles.map(f =>
        wx.cloud.uploadFile({
          cloudPath: `contacts/${this.contactId}/${Date.now()}_${Math.random().toString(36).slice(2)}.jpg`,
          filePath: f.tempFilePath
        })
      )
      const results = await Promise.all(tasks)
      const newFileIds = results.map(r => r.fileID)
      const current = this.data.contact.photos || []
      await contacts.update(this.contactId, { photos: [...current, ...newFileIds] })
      await this.loadData()
    } catch (e) {
      wx.showToast({ title: '上传失败', icon: 'none' })
    } finally {
      wx.hideLoading()
    }
  },

  async longPressPhoto(e) {
    const { index } = e.currentTarget.dataset
    const photos = [...(this.data.contact.photos || [])]
    let res
    try {
      res = await wx.showActionSheet({ itemList: ['设为主头像', '删除'] })
    } catch (err) {
      return  // 用户取消
    }
    try {
      if (res.tapIndex === 0) {
        await contacts.update(this.contactId, { avatar: photos[index] })
      } else if (res.tapIndex === 1) {
        photos.splice(index, 1)
        await contacts.update(this.contactId, { photos })
      }
      await this.loadData()
    } catch (err) {
      wx.showToast({ title: '操作失败', icon: 'none' })
    }
  },
})

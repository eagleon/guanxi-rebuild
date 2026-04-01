// pages/contact-detail/contact-detail.js
const { contacts, interactions } = require('../../utils/db')
const { formatFuzzyDate } = require('../../utils/date')

Page({
  data: {
    contact: null,
    interactionList: [],
    parents: [],
    siblings: [],
    descendants: [],
    loading: true
  },

  async onLoad(options) {
    this.contactId = options.id
    await this.loadData()
  },

  async onShow() {
    if (this.contactId) await this.loadData()
  },

  async loadData() {
    this.setData({ loading: true })
    try {
      const [cRes, iRes] = await Promise.all([
        contacts.get(this.contactId),
        interactions.listByContact(this.contactId)
      ])
      const c = cRes.data
      if (!c) throw new Error('contact not found')
      c.avatarInitial = c.name ? c.name[0] : '?'
      if (c.birthday && c.birthday.date) {
        c.birthdayDisplay = formatFuzzyDate(c.birthday.date, c.birthday.isLunar)
      }
      c.important_dates = (c.important_dates || [])
        .map(d => ({ ...d, display: formatFuzzyDate(d.date, d.isLunar) }))
        .filter(d => d.display)
      c.notes = c.notes || []

      // 预处理互动记录日期，WXML 不支持直接调用 Page 方法
      const processedInteractions = (iRes.data || []).map(item => ({
        ...item,
        dateStr: item.happened_at ? (() => {
          const d = new Date(item.happened_at)
          return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
        })() : '日期未知'
      }))

      this.setData({
        contact: c,
        interactionList: processedInteractions,
        loading: false
      })
    } catch (e) {
      wx.showToast({ title: '加载失败', icon: 'none' })
      this.setData({ loading: false })
    }
  },

  goEdit() {
    wx.navigateTo({ url: `/pages/contact-edit/contact-edit?id=${this.contactId}` })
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

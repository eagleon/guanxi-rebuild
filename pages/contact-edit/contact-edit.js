// pages/contact-edit/contact-edit.js
const { contacts } = require('../../utils/db')
const { formatFuzzyDate } = require('../../utils/date')

Page({
  data: {
    isEdit: false,
    contactId: null,
    form: {
      name: '',
      nickname: '',
      gender: 'unknown',
      relationship: '',
      hometown: '',
      tags: [],
      bio: '',
      education: [],
      birthday: { date: '', isLunar: false },
      important_dates: [],
      care_interval_days: null,
      birth_order: null
    },
    tagInput: '',
    genderOptions: ['未知', '男', '女'],
    genderValues: ['unknown', 'male', 'female'],
    careOptions: ['不提醒', '7天', '14天', '30天', '90天', '180天'],
    careValues: [null, 7, 14, 30, 90, 180],
    avatar: '',
    avatarUploading: false,
    saving: false,
    birthdayDisplay: '',
    bdPicker: { show: false, value: [3, 0], hasYear: false, isLunar: false, displayStr: '' },
    bdYearList: [],
    bdMonthList: ['01月','02月','03月','04月','05月','06月','07月','08月','09月','10月','11月','12月'],
    bdDayList: []
  },

  async onLoad(options) {
    if (options.id) {
      this.setData({ isEdit: true, contactId: options.id })
      try {
        const res = await contacts.get(options.id)
        const c = res.data
        const bd = c.birthday || { date: '', isLunar: false }
        this.setData({
          form: {
            name: c.name || '',
            nickname: c.nickname || '',
            gender: c.gender || 'unknown',
            relationship: c.relationship || '',
            hometown: c.hometown || '',
            tags: c.tags || [],
            bio: typeof c.bio === 'string' ? c.bio
              : Array.isArray(c.notes) ? c.notes.map(n => n.key + '：' + n.value).join('\n')
              : '',
            education: c.education || [],
            birthday: bd,
            important_dates: c.important_dates || [],
            care_interval_days: c.care_interval_days !== undefined ? c.care_interval_days : null,
            birth_order: c.birth_order || null
          },
          avatar: c.avatar || '',
          birthdayDisplay: formatFuzzyDate(bd.date, bd.isLunar)
        })
        wx.setNavigationBarTitle({ title: '编辑联系人' })
      } catch (e) {
        wx.showToast({ title: '加载失败', icon: 'none' })
        wx.navigateBack()
      }
    } else {
      wx.setNavigationBarTitle({ title: '新建联系人' })
    }
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field
    let value = e.detail.value
    if (field === 'birth_order') {
      value = value ? parseInt(value, 10) : null
    }
    this.setData({ [`form.${field}`]: value })
  },

  onGenderChange(e) {
    const val = this.data.genderValues[e.detail.value]
    this.setData({ 'form.gender': val })
  },

  onCareChange(e) {
    const val = this.data.careValues[e.detail.value]
    this.setData({ 'form.care_interval_days': val })
  },

  onTagInput(e) {
    this.setData({ tagInput: e.detail.value })
  },

  addTag() {
    const tag = this.data.tagInput.trim()
    if (!tag || this.data.form.tags.includes(tag)) return
    this.setData({
      'form.tags': [...this.data.form.tags, tag],
      tagInput: ''
    })
  },

  removeTag(e) {
    const idx = e.currentTarget.dataset.index
    const tags = [...this.data.form.tags]
    tags.splice(idx, 1)
    this.setData({ 'form.tags': tags })
  },

  addEducation() {
    this.setData({
      'form.education': [...this.data.form.education, { school: '', degree: '', year_start: null, year_end: null }]
    })
  },

  onEducationChange(e) {
    const { index, field } = e.currentTarget.dataset
    let value = e.detail.value
    if (field === 'year_start' || field === 'year_end') {
      value = value ? parseInt(value, 10) : null
    }
    this.setData({ [`form.education[${index}].${field}`]: value })
  },

  removeEducation(e) {
    const idx = e.currentTarget.dataset.index
    const education = [...this.data.form.education]
    education.splice(idx, 1)
    this.setData({ 'form.education': education })
  },

  // 生日滚轮选择器
  _buildYearList() {
    const cur = new Date().getFullYear()
    const list = []
    for (let y = 1900; y <= cur; y++) list.push(`${y}年`)
    return list
  },

  _buildDayList() {
    const list = []
    for (let d = 1; d <= 31; d++) list.push(`${String(d).padStart(2, '0')}日`)
    return list
  },

  _bdDisplayStr(hasYear, value, yearList, monthList, dayList) {
    const y = hasYear ? (yearList[value[0]] || '') : ''
    const m = hasYear ? (monthList[value[1]] || '') : (monthList[value[0]] || '')
    const d = hasYear ? (dayList[value[2]] || '') : (dayList[value[1]] || '')
    return y + m + d
  },

  openBirthdayPicker() {
    const bdYearList = this._buildYearList()
    const bdDayList = this._buildDayList()
    const { bdMonthList } = this.data
    const bd = this.data.form.birthday || { date: '', isLunar: false }

    let monthIdx = 3, dayIdx = 0, yearIdx = bdYearList.length - 1, hasYear = false
    if (bd.date) {
      const parts = bd.date.split('-').map(Number)
      if (parts.length === 3) {
        const [y, m, d] = parts
        if (m > 0) monthIdx = Math.min(m - 1, 11)
        if (d > 0) dayIdx = Math.min(d - 1, 30)
        if (y > 0) { hasYear = true; yearIdx = Math.max(0, y - 1900) }
      }
    }

    const value = hasYear ? [yearIdx, monthIdx, dayIdx] : [monthIdx, dayIdx]
    const displayStr = this._bdDisplayStr(hasYear, value, bdYearList, bdMonthList, bdDayList)

    this.setData({
      bdYearList, bdDayList,
      bdPicker: { show: true, value, hasYear, isLunar: bd.isLunar || false, displayStr }
    })
  },

  closeBirthdayPicker() {
    this.setData({ 'bdPicker.show': false })
  },

  onBdPickerChange(e) {
    const value = e.detail.value
    const { bdPicker, bdYearList, bdMonthList, bdDayList } = this.data
    const displayStr = this._bdDisplayStr(bdPicker.hasYear, value, bdYearList, bdMonthList, bdDayList)
    this.setData({ 'bdPicker.value': value, 'bdPicker.displayStr': displayStr })
  },

  onBdLunarChange(e) {
    this.setData({ 'bdPicker.isLunar': e.detail.value })
  },

  onBdHasYearChange(e) {
    const hasYear = e.detail.value
    const { bdPicker, bdYearList, bdMonthList, bdDayList } = this.data
    const old = bdPicker.value
    const defaultYearIdx = bdYearList.length - 1
    const newValue = hasYear
      ? [defaultYearIdx, old[0], old[1]]   // 加年份列
      : [old[1], old[2]]                    // 去年份列
    const displayStr = this._bdDisplayStr(hasYear, newValue, bdYearList, bdMonthList, bdDayList)
    this.setData({ 'bdPicker.hasYear': hasYear, 'bdPicker.value': newValue, 'bdPicker.displayStr': displayStr })
  },

  confirmBirthday() {
    const { bdPicker, bdYearList } = this.data
    const { value, hasYear, isLunar } = bdPicker
    let year = 0, month, day
    if (hasYear) {
      year = parseInt(bdYearList[value[0]], 10)
      month = value[1] + 1
      day = value[2] + 1
    } else {
      month = value[0] + 1
      day = value[1] + 1
    }
    const dateStr = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    const birthdayDisplay = formatFuzzyDate(dateStr, isLunar)
    this.setData({
      'form.birthday': { date: dateStr, isLunar },
      birthdayDisplay,
      'bdPicker.show': false
    })
  },

  addImportantDate() {
    this.setData({
      'form.important_dates': [...this.data.form.important_dates, { label: '', date: '', isLunar: false }]
    })
  },

  onImportantDateChange(e) {
    const { index, field } = e.currentTarget.dataset
    this.setData({ [`form.important_dates[${index}].${field}`]: e.detail.value })
  },

  removeImportantDate(e) {
    const idx = e.currentTarget.dataset.index
    const dates = [...this.data.form.important_dates]
    dates.splice(idx, 1)
    this.setData({ 'form.important_dates': dates })
  },

  chooseAvatar() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempPath = res.tempFiles[0].tempFilePath
        const cloudPath = `avatars/${Date.now()}_${Math.random().toString(36).slice(2)}.jpg`
        this.setData({ avatarUploading: true })
        wx.cloud.uploadFile({
          cloudPath,
          filePath: tempPath,
          success: (r) => {
            this.setData({ avatar: r.fileID })
          },
          fail: () => {
            wx.showToast({ title: '头像上传失败', icon: 'none' })
          },
          complete: () => {
            this.setData({ avatarUploading: false })
          }
        })
      },
      fail: () => {
        wx.showToast({ title: '选择图片失败', icon: 'none' })
      }
    })
  },

  async save() {
    const { form, isEdit, contactId } = this.data
    if (!form.name.trim()) {
      wx.showToast({ title: '姓名不能为空', icon: 'none' })
      return
    }
    if (this.data.avatarUploading) {
      wx.showToast({ title: '头像上传中，请稍候', icon: 'none' })
      return
    }
    this.setData({ saving: true })
    try {
      if (isEdit) {
        await contacts.update(contactId, { ...form, avatar: this.data.avatar })
      } else {
        await contacts.create({
          ...form,
          avatar: this.data.avatar,
          photos: [],
          parent_id: null,
          last_interaction_at: null
        })
      }
      wx.navigateBack()
    } catch (e) {
      wx.showToast({ title: '保存失败', icon: 'none' })
    } finally {
      this.setData({ saving: false })
    }
  }
})

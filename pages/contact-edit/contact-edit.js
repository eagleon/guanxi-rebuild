// pages/contact-edit/contact-edit.js
const { contacts } = require('../../utils/db')

Page({
  data: {
    isEdit: false,
    contactId: null,
    form: {
      name: '',
      gender: 'unknown',
      relationship: '',
      tags: [],
      notes: [],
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
    saving: false
  },

  async onLoad(options) {
    if (options.id) {
      this.setData({ isEdit: true, contactId: options.id })
      try {
        const res = await contacts.get(options.id)
        const c = res.data
        this.setData({
          form: {
            name: c.name || '',
            gender: c.gender || 'unknown',
            relationship: c.relationship || '',
            tags: c.tags || [],
            notes: c.notes || [],
            birthday: c.birthday || { date: '', isLunar: false },
            important_dates: c.important_dates || [],
            care_interval_days: c.care_interval_days !== undefined ? c.care_interval_days : null,
            birth_order: c.birth_order || null
          }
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

  addNote() {
    this.setData({ 'form.notes': [...this.data.form.notes, { key: '', value: '' }] })
  },

  onNoteChange(e) {
    const { index, field } = e.currentTarget.dataset
    this.setData({ [`form.notes[${index}].${field}`]: e.detail.value })
  },

  removeNote(e) {
    const idx = e.currentTarget.dataset.index
    const notes = [...this.data.form.notes]
    notes.splice(idx, 1)
    this.setData({ 'form.notes': notes })
  },

  onBirthdayDateInput(e) {
    this.setData({ 'form.birthday.date': e.detail.value })
  },

  onBirthdayLunarChange(e) {
    this.setData({ 'form.birthday.isLunar': e.detail.value })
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

  async save() {
    const { form, isEdit, contactId } = this.data
    if (!form.name.trim()) {
      wx.showToast({ title: '姓名不能为空', icon: 'none' })
      return
    }
    this.setData({ saving: true })
    try {
      if (isEdit) {
        await contacts.update(contactId, form)
      } else {
        await contacts.create({
          ...form,
          avatar: '',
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

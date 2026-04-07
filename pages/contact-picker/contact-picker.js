const { contacts } = require('../../utils/db')
const { applyFamilyLink } = require('../../utils/family')
const { buildContactPickerSections } = require('../../utils/contact-picker')

Page({
  data: {
    list: [],
    sections: [],
    letters: [],
    loading: true,
    sourceId: '',
    relationType: '',
    excludedIds: [],
    keyword: '',
    scrollIntoView: ''
  },

  async onLoad(options) {
    this.setData({
      sourceId: options.sourceId || '',
      relationType: options.relationType || '',
      excludedIds: (decodeURIComponent(options.familyIds || '') || '').split(',').filter(Boolean)
    })
    wx.setNavigationBarTitle({ title: '选择联系人' })
    await this.loadContacts()
  },

  async onShow() {
    await this.loadContacts()
  },

  async loadContacts() {
    this.setData({ loading: true })
    const res = await contacts.list()
    const list = res.data || []
    this.setData({ list, loading: false })
    this.updateSections(list, this.data.keyword)
  },

  updateSections(list = this.data.list, keyword = this.data.keyword) {
    const sections = buildContactPickerSections({
      contacts: list,
      sourceId: this.data.sourceId,
      excludedIds: this.data.excludedIds,
      keyword
    })
    this.setData({
      keyword,
      sections,
      letters: sections.map(section => section.letter)
    })
  },

  onInput(e) {
    this.updateSections(this.data.list, e.detail.value)
  },

  onLetterTap(e) {
    const { letter } = e.currentTarget.dataset
    if (!letter) return
    this.setData({ scrollIntoView: `section-${letter}` })
  },

  goCreate() {
    wx.navigateTo({ url: '/pages/contact-edit/contact-edit' })
  },

  async pickContact(e) {
    const { id } = e.currentTarget.dataset
    if (!id || id === this.data.sourceId) {
      wx.showToast({ title: '不能选择当前联系人', icon: 'none' })
      return
    }
    try {
      await applyFamilyLink({
        sourceContactId: this.data.sourceId,
        targetContactId: id,
        relationType: this.data.relationType
      })
      wx.showToast({ title: '已添加家庭成员', icon: 'success' })
      setTimeout(() => wx.navigateBack(), 300)
    } catch (err) {
      wx.showToast({ title: '关联失败', icon: 'none' })
    }
  }
})

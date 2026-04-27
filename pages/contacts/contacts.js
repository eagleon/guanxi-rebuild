const { contacts } = require('../../utils/db')
const { applyFamilyLink } = require('../../utils/family')
const { buildContactAvatarState } = require('../../utils/contact-avatar')

Page({
  data: {
    list: [],
    loading: true,
    pickMode: '',
    sourceId: '',
    relationType: ''
  },

  async onLoad(options) {
    this.setData({
      pickMode: options.mode || '',
      sourceId: options.sourceId || '',
      relationType: options.relationType || ''
    })
    if (options.mode === 'pick-family') {
      wx.setNavigationBarTitle({ title: '选择联系人' })
    }
    await this.loadContacts()
  },

  async onShow() {
    await this.loadContacts()
  },

  async loadContacts() {
    this.setData({ loading: true })
    const res = await contacts.list()
    const list = (res.data || []).map(item => ({
      ...item,
      ...buildContactAvatarState(item)
    }))
    this.setData({ list, loading: false })
  },

  goCreate() {
    wx.navigateTo({ url: '/pages/contact-edit/contact-edit' })
  },

  async goDetail(e) {
    const { id } = e.currentTarget.dataset
    if (this.data.pickMode === 'pick-family') {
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
      return
    }
    wx.navigateTo({ url: `/pages/contact-detail/contact-detail?id=${id}` })
  }
})

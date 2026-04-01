const { contacts } = require('../../utils/db')

Page({
  data: {
    list: [],
    loading: true
  },

  async onLoad() {
    await this.loadContacts()
  },

  async onShow() {
    await this.loadContacts()
  },

  async loadContacts() {
    this.setData({ loading: true })
    const res = await contacts.list()
    this.setData({ list: res.data || [], loading: false })
  },

  goCreate() {
    wx.navigateTo({ url: '/pages/contact-edit/contact-edit' })
  },

  goDetail(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({ url: `/pages/contact-detail/contact-detail?id=${id}` })
  }
})

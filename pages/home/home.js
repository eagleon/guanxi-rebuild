// pages/home/home.js
const { contacts } = require('../../utils/db')
const { getCareReminders, getUpcomingReminders } = require('../../utils/date')

Page({
  data: {
    careList: [],
    upcomingList: [],
    loading: true
  },

  async onShow() {
    this.setData({ loading: true })
    try {
      const res = await contacts.list()
      const all = res.data || []
      // 预处理每个联系人的 nameInitial，供 WXML 使用
      const withInitial = all.map(c => ({
        ...c,
        nameInitial: c.name ? c.name[0] : '?'
      }))
      const careList = getCareReminders(withInitial)
      const upcomingList = getUpcomingReminders(withInitial, 30)
      this.setData({ careList, upcomingList, loading: false })
    } catch (e) {
      wx.showToast({ title: '加载失败', icon: 'none' })
      this.setData({ loading: false })
    }
  },

  goDetail(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({ url: `/pages/contact-detail/contact-detail?id=${id}` })
  },

  addInteraction(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({ url: `/pages/interaction-edit/interaction-edit?contactId=${id}` })
  },

  goSearch() {
    wx.navigateTo({ url: '/pages/search/search' })
  }
})

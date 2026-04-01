// pages/search/search.js
Page({
  data: {
    keyword: '',
    results: [],
    loading: false,
    empty: false
  },

  _timer: null,

  onInput(e) {
    const keyword = e.detail.value
    this.setData({ keyword })
    clearTimeout(this._timer)
    if (!keyword.trim()) {
      this.setData({ results: [], empty: false })
      return
    }
    this._timer = setTimeout(() => this.doSearch(keyword), 300)
  },

  async doSearch(keyword) {
    this.setData({ loading: true, empty: false })
    try {
      const res = await wx.cloud.callFunction({
        name: 'search',
        data: { keyword }
      })
      const contacts = (res.result.contacts || []).map(c => ({
        ...c,
        nameInitial: c.name ? c.name[0] : '?'
      }))
      this.setData({
        results: contacts,
        loading: false,
        empty: contacts.length === 0
      })
    } catch (e) {
      this.setData({ loading: false, empty: true })
    }
  },

  goDetail(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({ url: `/pages/contact-detail/contact-detail?id=${id}` })
  }
})

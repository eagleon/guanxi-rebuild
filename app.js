// app.js
App({
  async onLaunch() {
    wx.cloud.init({
      env: 'cloud1-3gmfs6kbb3912ad2', // 替换为实际云环境 ID
      traceUser: true
    })
    // 获取并缓存 openid（供搜索等功能备用）
    try {
      const res = await wx.cloud.callFunction({ name: 'login' })
      wx.setStorageSync('openid', res.result.openid)
    } catch (e) {
      console.warn('获取 openid 失败', e)
    }
  },
  globalData: {}
})

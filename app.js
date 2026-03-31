// app.js
App({
  onLaunch() {
    try {
      wx.cloud.init({
        env: 'YOUR_CLOUD_ENV_ID', // 替换为实际云环境 ID
        traceUser: true
      })
    } catch (err) {
      console.error('Cloud initialization failed:', err)
    }
  },
  globalData: {}
})

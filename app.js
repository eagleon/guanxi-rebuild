// app.js
App({
  onLaunch() {
    wx.cloud.init({
      env: 'YOUR_CLOUD_ENV_ID',   // 替换为实际云环境 ID
      traceUser: true
    })
  },
  globalData: {}
})

// pages/interaction-edit/interaction-edit.js
const { interactions } = require('../../utils/db')

Page({
  data: {
    contactId: '',
    content: '',
    happenedAt: '',
    saving: false
  },

  onLoad(options) {
    this.setData({ contactId: options.contactId })
    const today = new Date()
    const dateStr = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`
    this.setData({ happenedAt: dateStr })
  },

  onContentInput(e) {
    this.setData({ content: e.detail.value })
  },

  onDateChange(e) {
    this.setData({ happenedAt: e.detail.value })
  },

  async save() {
    const { contactId, content, happenedAt } = this.data
    if (!content.trim()) {
      wx.showToast({ title: '请输入内容', icon: 'none' })
      return
    }
    this.setData({ saving: true })
    try {
      await interactions.create({
        contact_id: contactId,
        content: content.trim(),
        happened_at: new Date(happenedAt)
      })
      // 异步触发云函数更新 last_interaction_at（不等待结果）
      wx.cloud.callFunction({
        name: 'syncLastInteraction',
        data: { contactId, happenedAt }
      })
      wx.navigateBack()
    } catch (e) {
      wx.showToast({ title: '保存失败', icon: 'none' })
    } finally {
      this.setData({ saving: false })
    }
  }
})

const {
  DEFAULT_FOLLOW_REMINDERS,
  buildFollowReminderOption,
  normalizeFollowReminderOptions
} = require('../../utils/follow-reminder')

const STORAGE_KEY = 'followReminderDates'

Page({
  data: {
    reminderOptions: [],
    reminderDaysInput: ''
  },

  onShow() {
    this.loadReminderOptions()
  },

  loadReminderOptions() {
    const stored = wx.getStorageSync(STORAGE_KEY)
    this.setData({
      reminderOptions: normalizeFollowReminderOptions(
        Array.isArray(stored) && stored.length ? stored : DEFAULT_FOLLOW_REMINDERS
      )
    })
  },

  onReminderDaysInput(e) {
    this.setData({ reminderDaysInput: e.detail.value })
  },

  saveReminderOptions(reminderOptions) {
    wx.setStorageSync(STORAGE_KEY, reminderOptions)
    this.setData({ reminderOptions })
  },

  addReminderOption() {
    const days = parseInt(this.data.reminderDaysInput, 10)
    if (Number.isNaN(days) || days < 0) {
      wx.showToast({ title: '请输入大于等于 0 的天数', icon: 'none' })
      return
    }

    const nextOptions = normalizeFollowReminderOptions([
      ...this.data.reminderOptions,
      buildFollowReminderOption(days)
    ])

    this.saveReminderOptions(nextOptions)
    this.setData({ reminderDaysInput: '' })
  },

  removeReminderOption(e) {
    const { value } = e.currentTarget.dataset
    const nextOptions = this.data.reminderOptions.filter(item => item.value !== value)
    if (!nextOptions.length) {
      wx.showToast({ title: '至少保留一个提醒间隔', icon: 'none' })
      return
    }
    this.saveReminderOptions(nextOptions)
  },

  resetReminderOptions() {
    this.saveReminderOptions(DEFAULT_FOLLOW_REMINDERS)
  }
})

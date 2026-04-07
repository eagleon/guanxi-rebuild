const DEFAULT_FOLLOW_REMINDERS = [
  { label: '当天提醒', value: 'today' },
  { label: '提前 3 天', value: '3d' },
  { label: '提前 7 天', value: '7d' }
]

function getFollowReminderLabel(options = [], value) {
  const found = options.find(option => option.value === value)
  return found ? found.label : ''
}

module.exports = {
  DEFAULT_FOLLOW_REMINDERS,
  getFollowReminderLabel
}

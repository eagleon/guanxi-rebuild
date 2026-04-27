const DEFAULT_FOLLOW_REMINDERS = [
  { label: '当天提醒', value: 'today', days: 0 },
  { label: '提前 3 天', value: '3d', days: 3 },
  { label: '提前 7 天', value: '7d', days: 7 }
]

function parseReminderDays(value) {
  if (value === 'today') return 0
  const matched = /^(\d+)d$/.exec(value || '')
  return matched ? parseInt(matched[1], 10) : null
}

function buildFollowReminderOption(days) {
  const safeDays = Math.max(0, parseInt(days, 10) || 0)
  if (safeDays === 0) {
    return { label: '当天提醒', value: 'today', days: 0 }
  }
  return {
    label: `提前 ${safeDays} 天`,
    value: `${safeDays}d`,
    days: safeDays
  }
}

function normalizeFollowReminderOptions(options = []) {
  const source = Array.isArray(options) && options.length ? options : DEFAULT_FOLLOW_REMINDERS
  const mapped = source
    .map(item => {
      if (!item || typeof item !== 'object') return null
      const days = Number.isInteger(item.days) ? item.days : parseReminderDays(item.value)
      if (days === null) return null
      return buildFollowReminderOption(days)
    })
    .filter(Boolean)

  const byValue = new Map()
  mapped.forEach(item => {
    byValue.set(item.value, item)
  })

  return Array.from(byValue.values()).sort((a, b) => a.days - b.days)
}

function normalizeFollowReminderValues(input) {
  if (Array.isArray(input)) {
    return input.filter(Boolean)
  }
  if (input && Array.isArray(input.follow_reminder_dates)) {
    return input.follow_reminder_dates.filter(Boolean)
  }
  if (input && input.follow_reminder_date) {
    return [input.follow_reminder_date]
  }
  return []
}

function getFollowReminderLabel(options = [], value) {
  const found = normalizeFollowReminderOptions(options).find(option => option.value === value)
  return found ? found.label : ''
}

function getFollowReminderLabels(options = [], values = []) {
  const list = normalizeFollowReminderValues(values)
  return list
    .map(value => getFollowReminderLabel(options, value))
    .filter(Boolean)
    .join('、')
}

function buildFollowReminderSelectionState(options = [], values = []) {
  const selectedValues = normalizeFollowReminderValues(values)
  const selectedMap = {}
  selectedValues.forEach(value => {
    if (value) selectedMap[value] = true
  })
  return {
    selectedValues,
    displayStr: getFollowReminderLabels(options, selectedValues),
    selectedMap
  }
}

function hasFollowReminderSelection(values = []) {
  return normalizeFollowReminderValues(values).length > 0
}

function serializeFollowReminderPayload(values = []) {
  const followReminderDates = normalizeFollowReminderValues(values)
  return {
    follow_reminder_dates: followReminderDates,
    follow_reminder_date: followReminderDates[0] || ''
  }
}

module.exports = {
  DEFAULT_FOLLOW_REMINDERS,
  buildFollowReminderOption,
  normalizeFollowReminderOptions,
  normalizeFollowReminderValues,
  getFollowReminderLabel,
  getFollowReminderLabels,
  buildFollowReminderSelectionState,
  hasFollowReminderSelection,
  serializeFollowReminderPayload
}

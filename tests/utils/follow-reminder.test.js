const {
  DEFAULT_FOLLOW_REMINDERS,
  buildFollowReminderOption,
  buildFollowReminderSelectionState,
  hasFollowReminderSelection,
  normalizeFollowReminderOptions,
  normalizeFollowReminderValues,
  getFollowReminderLabel,
  getFollowReminderLabels,
  serializeFollowReminderPayload
} = require('../../utils/follow-reminder')

describe('utils/follow-reminder', () => {
  it('returns the matching label for a known reminder value', () => {
    expect(getFollowReminderLabel(DEFAULT_FOLLOW_REMINDERS, '3d')).toBe('提前 3 天')
  })

  it('returns an empty string for an unknown reminder value', () => {
    expect(getFollowReminderLabel(DEFAULT_FOLLOW_REMINDERS, 'unknown')).toBe('')
  })

  it('normalizes stored options and sorts them by days', () => {
    const options = normalizeFollowReminderOptions([
      { label: '提前 10 天', value: '10d', days: 10 },
      { label: '当天提醒', value: 'today', days: 0 },
      { label: '提前 3 天', value: '3d', days: 3 }
    ])

    expect(options.map(item => item.value)).toEqual(['today', '3d', '10d'])
  })

  it('normalizes multiple values from new and legacy fields', () => {
    expect(normalizeFollowReminderValues({ follow_reminder_dates: ['7d', '3d'] })).toEqual(['7d', '3d'])
    expect(normalizeFollowReminderValues({ follow_reminder_date: '3d' })).toEqual(['3d'])
  })

  it('joins labels for multiple reminder values', () => {
    expect(getFollowReminderLabels(DEFAULT_FOLLOW_REMINDERS, ['today', '7d'])).toBe('当天提醒、提前 7 天')
  })

  it('builds selection state for multi-select reminder display', () => {
    expect(buildFollowReminderSelectionState(DEFAULT_FOLLOW_REMINDERS, ['today', '7d'])).toEqual({
      selectedValues: ['today', '7d'],
      displayStr: '当天提醒、提前 7 天',
      selectedMap: {
        today: true,
        '7d': true
      }
    })
  })

  it('returns whether any follow reminder is selected', () => {
    expect(hasFollowReminderSelection(['today'])).toBe(true)
    expect(hasFollowReminderSelection({ follow_reminder_dates: ['7d'] })).toBe(true)
    expect(hasFollowReminderSelection([])).toBe(false)
  })

  it('serializes multi-select payload with compatibility field', () => {
    expect(serializeFollowReminderPayload(['3d', '7d'])).toEqual({
      follow_reminder_dates: ['3d', '7d'],
      follow_reminder_date: '3d'
    })
  })

  it('builds a custom reminder option from days', () => {
    expect(buildFollowReminderOption(14)).toEqual({ label: '提前 14 天', value: '14d', days: 14 })
  })
})

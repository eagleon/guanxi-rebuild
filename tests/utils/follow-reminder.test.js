const {
  DEFAULT_FOLLOW_REMINDERS,
  getFollowReminderLabel
} = require('../../utils/follow-reminder')

describe('utils/follow-reminder', () => {
  it('returns the matching label for a known reminder value', () => {
    expect(getFollowReminderLabel(DEFAULT_FOLLOW_REMINDERS, '3d')).toBe('提前 3 天')
  })

  it('returns an empty string for an unknown reminder value', () => {
    expect(getFollowReminderLabel(DEFAULT_FOLLOW_REMINDERS, 'unknown')).toBe('')
  })
})

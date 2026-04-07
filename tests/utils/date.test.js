const { parseFuzzyDate, isReminderEligible, formatFuzzyDate } = require('../../utils/date')

describe('utils/date', () => {
  it('parses fuzzy dates with unknown year into null', () => {
    expect(parseFuzzyDate('0000-05-12')).toEqual({
      year: null,
      month: 5,
      day: 12
    })
  })

  it('treats dates with unknown day as not reminder eligible', () => {
    expect(isReminderEligible('0000-05-00')).toBe(false)
  })

  it('formats full solar dates for display', () => {
    expect(formatFuzzyDate('2020-05-12', false)).toBe('2020年5月12日')
  })

  it('formats lunar dates without unknown year', () => {
    expect(formatFuzzyDate('0000-05-12', true)).toBe('5月12日（农历）')
  })
})

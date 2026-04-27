const {
  parseFuzzyDate,
  isReminderEligible,
  formatFuzzyDate,
  getLunarMonthLabels,
  getLunarDayLabels,
  convertPickerDate
} = require('../../utils/date')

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

  it('builds chinese month and day labels for lunar picker', () => {
    expect(getLunarMonthLabels()).toEqual(['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月'])
    expect(getLunarDayLabels().slice(0, 5)).toEqual(['初一', '初二', '初三', '初四', '初五'])
    expect(getLunarDayLabels()[24]).toBe('廿五')
    expect(getLunarDayLabels()[29]).toBe('三十')
  })

  it('converts solar picker date into lunar picker date', () => {
    expect(convertPickerDate({
      year: 2026,
      month: 4,
      day: 12,
      isLunar: false,
      targetIsLunar: true
    })).toEqual({
      year: 2026,
      month: 2,
      day: 25
    })
  })

  it('uses current year fallback when converting picker date without a year', () => {
    expect(convertPickerDate({
      year: 0,
      month: 4,
      day: 12,
      isLunar: false,
      targetIsLunar: true,
      fallbackYear: 2026
    })).toEqual({
      year: 2026,
      month: 2,
      day: 25
    })
  })
})

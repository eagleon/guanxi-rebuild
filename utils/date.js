// utils/date.js
const { Lunar, Solar } = require('./lunar')

/**
 * 解析模糊日期字符串 "YYYY-MM-DD"（00 表示未知）
 * 返回 { year, month, day }，未知位为 null
 */
function parseFuzzyDate(str) {
  if (!str) return null
  const [y, m, d] = str.split('-').map(Number)
  return {
    year: y === 0 ? null : y,
    month: m === 0 ? null : m,
    day: d === 0 ? null : d
  }
}

/**
 * 判断模糊日期是否可参与年度提醒（月和日均已知）
 */
function isReminderEligible(fuzzyDate) {
  const p = parseFuzzyDate(fuzzyDate)
  return p !== null && p.month !== null && p.day !== null
}

/**
 * 将日期（模糊日期字符串）转换为今年的阳历日期
 * 仅当月日均已知时有效
 * @param {string} dateStr "YYYY-MM-DD" 格式
 * @param {boolean} isLunar
 * @returns {Date|null}
 */
function toThisYearSolar(dateStr, isLunar) {
  if (!isReminderEligible(dateStr)) return null
  const { year, month, day } = parseFuzzyDate(dateStr)
  const thisYear = new Date().getFullYear()
  try {
    if (isLunar) {
      const lunarYear = year || thisYear
      const lunar = Lunar.fromYmd(lunarYear, month, day)
      const solar = lunar.getSolar()
      return new Date(thisYear, solar.getMonth() - 1, solar.getDay())
    } else {
      return new Date(thisYear, month - 1, day)
    }
  } catch (e) {
    return null
  }
}

/**
 * 计算未来 N 天内到来的提醒列表
 * @param {Array} contacts - contacts 数组
 * @param {number} withinDays - 提前天数（默认 30）
 * @returns {Array} [{ contact, label, daysLeft }]
 */
function getUpcomingReminders(contacts, withinDays = 30) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const results = []

  contacts.forEach(contact => {
    const dates = []
    if (contact.birthday && contact.birthday.date) {
      dates.push({ label: '生日', date: contact.birthday.date, isLunar: contact.birthday.isLunar })
    }
    ;(contact.important_dates || []).forEach(d => {
      dates.push({ label: d.label, date: d.date, isLunar: d.isLunar })
    })

    dates.forEach(({ label, date, isLunar }) => {
      const solar = toThisYearSolar(date, isLunar)
      if (!solar) return

      let diff = Math.round((solar - today) / 86400000)
      if (diff < 0) {
        // 尝试明年
        solar.setFullYear(solar.getFullYear() + 1)
        diff = Math.round((solar - today) / 86400000)
      }
      if (diff >= 0 && diff <= withinDays) {
        results.push({ contact, label, daysLeft: diff, date: solar })
      }
    })
  })

  return results.sort((a, b) => a.daysLeft - b.daysLeft)
}

/**
 * 计算养护提醒列表
 * @param {Array} contacts
 * @returns {Array} [{ contact, overdueDays }]，按 overdueDays 降序
 */
function getCareReminders(contacts) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return contacts
    .filter(c => c.care_interval_days != null)
    .map(c => {
      const last = c.last_interaction_at ? new Date(c.last_interaction_at) : null
      const daysSince = last
        ? Math.floor((today - last) / 86400000)
        : Infinity
      return { contact: c, overdueDays: daysSince - c.care_interval_days }
    })
    .filter(r => r.overdueDays >= 0)
    .sort((a, b) => b.overdueDays - a.overdueDays)
}

/**
 * 格式化显示用日期（阳历/农历标注）
 */
function formatFuzzyDate(dateStr, isLunar) {
  if (!dateStr) return ''
  const parsed = parseFuzzyDate(dateStr)
  if (!parsed) return ''
  const { year, month, day } = parsed
  const parts = []
  if (year) parts.push(`${year}年`)
  if (month) parts.push(`${month}月`)
  if (day) parts.push(`${day}日`)
  return parts.join('') + (isLunar ? '（农历）' : '')
}

function getLunarMonthLabels() {
  return ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月']
}

function getLunarDayLabels() {
  return [
    '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
    '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
    '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'
  ]
}

function convertPickerDate({ year, month, day, isLunar, targetIsLunar, fallbackYear }) {
  if (!month || !day || isLunar === targetIsLunar) {
    return { year, month, day }
  }
  const actualYear = year || fallbackYear
  if (!actualYear) {
    return { year, month, day }
  }
  try {
    if (targetIsLunar) {
      const lunar = Solar.fromYmd(actualYear, month, day).getLunar()
      return {
        year: lunar.getYear(),
        month: Math.abs(lunar.getMonth()),
        day: lunar.getDay()
      }
    }
    const solar = Lunar.fromYmd(actualYear, month, day).getSolar()
    return {
      year: solar.getYear(),
      month: solar.getMonth(),
      day: solar.getDay()
    }
  } catch (e) {
    return { year, month, day }
  }
}

module.exports = {
  parseFuzzyDate,
  isReminderEligible,
  toThisYearSolar,
  getUpcomingReminders,
  getCareReminders,
  formatFuzzyDate,
  getLunarMonthLabels,
  getLunarDayLabels,
  convertPickerDate
}

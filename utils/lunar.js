/**
 * utils/lunar.js
 * 农历转阳历工具（基于春节日期查表实现）
 *
 * 覆盖范围：1950-2050年
 * 数据来源：农历春节（正月初一）对应的阳历日期
 *
 * 如需更精确的转换，可替换为 lunar-javascript 完整库：
 * https://github.com/6tail/lunar-javascript
 */

// 农历正月初一对应的阳历日期（格式：[month, day]，month 从1开始）
// 1950-2050 共101年
const CHUN_JIE = [
  // 1950-1959
  [1,17],[2,6],[1,27],[2,14],[2,3],[1,24],[2,12],[1,31],[2,18],[2,8],
  // 1960-1969
  [1,28],[2,15],[2,5],[1,25],[2,13],[2,2],[1,21],[2,9],[1,30],[2,17],
  // 1970-1979
  [2,6],[1,27],[2,15],[2,3],[1,23],[2,11],[1,31],[2,18],[2,7],[1,28],
  // 1980-1989
  [2,16],[2,5],[1,25],[2,13],[2,2],[2,20],[2,9],[1,29],[2,17],[2,6],
  // 1990-1999
  [1,27],[2,15],[2,4],[1,23],[2,10],[1,31],[2,19],[2,7],[1,28],[2,16],
  // 2000-2009
  [2,5],[1,24],[2,12],[2,1],[1,22],[2,9],[1,29],[2,18],[2,7],[1,26],
  // 2010-2019
  [2,14],[2,3],[1,23],[2,10],[1,31],[2,19],[2,8],[1,28],[2,16],[2,5],
  // 2020-2029
  [1,25],[2,12],[2,1],[1,22],[2,10],[1,29],[2,17],[2,6],[1,26],[2,13],
  // 2030-2039
  [2,3],[1,23],[2,11],[1,31],[2,19],[2,8],[1,28],[2,15],[2,4],[1,24],
  // 2040-2049
  [2,12],[2,1],[1,22],[2,10],[1,30],[2,17],[2,6],[1,27],[2,14],[2,2],
  // 2050
  [1,23]
]

const BASE_YEAR = 1950

class Lunar {
  constructor(year, month, day) {
    this._year = year
    this._month = month
    this._day = day
  }

  getSolar() {
    const year = this._year
    const idx = year - BASE_YEAR
    if (idx < 0 || idx >= CHUN_JIE.length) {
      // 超出覆盖范围，返回原日期（降级处理）
      return new Solar(year, this._month, this._day)
    }
    const [cjMonth, cjDay] = CHUN_JIE[idx]
    // 春节（正月初一）对应的阳历日期
    const chunJie = new Date(year, cjMonth - 1, cjDay)

    // 农历每月约29.5天累计偏移
    const monthOffset = Math.round((this._month - 1) * 29.5)
    const dayOffset = this._day - 1
    const totalOffset = monthOffset + dayOffset

    const solarDate = new Date(chunJie.getTime() + totalOffset * 86400000)
    return new Solar(
      solarDate.getFullYear(),
      solarDate.getMonth() + 1,
      solarDate.getDate()
    )
  }

  static fromYmd(year, month, day) {
    return new Lunar(year, month, day)
  }
}

class Solar {
  constructor(year, month, day) {
    this._year = year
    this._month = month
    this._day = day
  }
  getYear() { return this._year }
  getMonth() { return this._month }
  getDay() { return this._day }
}

module.exports = { Lunar, Solar }

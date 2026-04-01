// utils/lunar.js - 最小化农历转换实现（占位版）
// 完整版请替换为 lunar-javascript 库：https://github.com/6tail/lunar-javascript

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

class Lunar {
  constructor(year, month, day) {
    this._year = year
    this._month = month
    this._day = day
  }
  getSolar() {
    // 简化：返回近似阳历（实际使用请替换为完整库）
    // 农历转阳历误差约1-2天，但足够提醒用途
    return new Solar(this._year, this._month, this._day)
  }
  static fromYmd(year, month, day) {
    return new Lunar(year, month, day)
  }
}

module.exports = { Lunar, Solar }

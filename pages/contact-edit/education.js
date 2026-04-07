const DEGREE_OPTIONS = ['博士', '硕士', '本科', '大专', '中专', '高中', '初中', '小学', '幼儿园', '其他']
const CURRENT_YEAR = new Date().getFullYear()
const YEAR_OPTIONS = Array.from({ length: CURRENT_YEAR - 1900 + 1 }, (_, index) => `${CURRENT_YEAR - index}年`)

function getYearIndex(year) {
  if (year == null) return null
  const idx = YEAR_OPTIONS.indexOf(`${year}年`)
  return idx >= 0 ? idx : null
}

function normalizeEducationItem(item = {}) {
  const degree = item.degree || ''
  const degreeIndex = DEGREE_OPTIONS.indexOf(degree)
  return {
    school: item.school || '',
    degree,
    degreeIndex: degreeIndex >= 0 ? degreeIndex : null,
    yearStartIndex: getYearIndex(item.year_start),
    yearEndIndex: getYearIndex(item.year_end),
    year_start: item.year_start || null,
    year_end: item.year_end || null
  }
}

function normalizeEducationList(list = []) {
  return Array.isArray(list) ? list.map(item => normalizeEducationItem(item)) : []
}

function buildEducationPayload(list = []) {
  if (!Array.isArray(list)) return []
  return list.map(item => ({
    school: item.school || '',
    degree: item.degree || '',
    year_start: item.year_start || null,
    year_end: item.year_end || null
  }))
}

module.exports = {
  DEGREE_OPTIONS,
  YEAR_OPTIONS,
  normalizeEducationItem,
  normalizeEducationList,
  buildEducationPayload
}

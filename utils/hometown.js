const REGION_DATA = require('./china-area-data')
const OMIT_CITY_NAMES = new Set(['市辖区', '县', '省直辖县级行政区划', '自治区直辖县级行政区划'])

function formatHometownFromRegion(region = []) {
  const [province = '', city = '', district = ''] = region
  const normalizedCity = district && OMIT_CITY_NAMES.has(city) ? '' : city
  return [province, normalizedCity, district].filter(Boolean).join(' ').trim()
}

function parseHometownToRegion(hometown) {
  if (!hometown || typeof hometown !== 'string') return null
  const parts = hometown.split(/\s+/).filter(Boolean)
  if (parts.length < 1 || parts.length > 3) return null
  const looksLikeRegion = parts.every(part => /省|市|区|县|旗|特别行政区|自治区$/.test(part))
  if (!looksLikeRegion) return null

  const provinceOptions = getProvinceOptions()
  const province = parts[0]
  const provinceOption = provinceOptions.find(option => option.label === province)
  if (!provinceOption) return null

  if (parts.length === 1) return [province]

  const cityOptions = getCityOptions(provinceOption.value)
  const directCity = cityOptions.find(option => option.label === parts[1])
  if (parts.length === 2) {
    if (directCity) return [province, parts[1]]
    for (const cityOption of cityOptions) {
      if (!cityOption.value) continue
      const districtOptions = getDistrictOptions(cityOption.value)
      const district = districtOptions.find(option => option.label === parts[1])
      if (district) return [province, cityOption.label, parts[1]]
    }
    return null
  }

  const city = cityOptions.find(option => option.label === parts[1] && option.value)
  if (!city) return null
  const districtOptions = getDistrictOptions(city.value)
  const district = districtOptions.find(option => option.label === parts[2] && option.value)
  return district ? [province, parts[1], parts[2]] : null
}

function toOptions(map = {}, includeEmpty = false) {
  const options = Object.entries(map).map(([value, label]) => ({ value, label }))
  return includeEmpty ? [{ value: '', label: '不选择' }, ...options] : options
}

function getProvinceOptions() {
  return toOptions(REGION_DATA['86'])
}

function getCityOptions(provinceCode) {
  return toOptions(REGION_DATA[provinceCode] || {}, true)
}

function getDistrictOptions(cityCode) {
  if (!cityCode) return [{ value: '', label: '不选择' }]
  return toOptions(REGION_DATA[cityCode] || {}, true)
}

function buildHometownDisplay(provinceOptions = [], cityOptions = [], districtOptions = [], value = [0, 0, 0]) {
  const province = provinceOptions[value[0]] ? provinceOptions[value[0]].label : ''
  const city = cityOptions[value[1]] ? cityOptions[value[1]].label : ''
  const district = districtOptions[value[2]] ? districtOptions[value[2]].label : ''
  return formatHometownFromRegion([
    province,
    city === '不选择' ? '' : city,
    district === '不选择' ? '' : district
  ])
}

function buildHometownPickerState(hometown = '') {
  const parsed = parseHometownToRegion(hometown)
  const provinceOptions = getProvinceOptions()
  const provinceIndex = parsed ? provinceOptions.findIndex(option => option.label === parsed[0]) : 0
  const safeProvinceIndex = provinceIndex >= 0 ? provinceIndex : 0
  const provinceCode = provinceOptions[safeProvinceIndex] ? provinceOptions[safeProvinceIndex].value : ''
  const cityOptions = getCityOptions(provinceCode)
  const cityIndex = parsed && parsed[1] ? cityOptions.findIndex(option => option.label === parsed[1]) : 0
  const safeCityIndex = cityIndex >= 0 ? cityIndex : 0
  const cityCode = cityOptions[safeCityIndex] ? cityOptions[safeCityIndex].value : ''
  const districtOptions = getDistrictOptions(cityCode)
  const districtIndex = parsed && parsed[2] ? districtOptions.findIndex(option => option.label === parsed[2]) : 0
  const safeDistrictIndex = districtIndex >= 0 ? districtIndex : 0
  const value = [safeProvinceIndex, safeCityIndex, safeDistrictIndex]

  return {
    provinceOptions,
    cityOptions,
    districtOptions,
    value,
    displayStr: parsed ? buildHometownDisplay(provinceOptions, cityOptions, districtOptions, value) : (hometown || '')
  }
}

module.exports = {
  formatHometownFromRegion,
  parseHometownToRegion,
  getProvinceOptions,
  getCityOptions,
  getDistrictOptions,
  buildHometownDisplay,
  buildHometownPickerState
}

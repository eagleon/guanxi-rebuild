const {
  formatHometownFromRegion,
  parseHometownToRegion,
  buildHometownPickerState
} = require('../../utils/hometown')

describe('utils/hometown', () => {
  it('formats province-only selections', () => {
    expect(formatHometownFromRegion(['浙江省', '', ''])).toBe('浙江省')
  })

  it('formats province and city selections', () => {
    expect(formatHometownFromRegion(['浙江省', '杭州市', ''])).toBe('浙江省 杭州市')
  })

  it('formats province city district selections', () => {
    expect(formatHometownFromRegion(['浙江省', '杭州市', '西湖区'])).toBe('浙江省 杭州市 西湖区')
  })

  it('parses standard hometown strings back to region arrays', () => {
    expect(parseHometownToRegion('浙江省 杭州市 西湖区')).toEqual(['浙江省', '杭州市', '西湖区'])
  })

  it('keeps non-standard free text as not directly parsable', () => {
    expect(parseHometownToRegion('老家在杭州')).toBe(null)
  })

  it('builds picker state that can reflect a standard hometown selection', () => {
    const state = buildHometownPickerState('浙江省 杭州市 西湖区')
    expect(state.provinceOptions[state.value[0]].label).toBe('浙江省')
    expect(state.cityOptions[state.value[1]].label).toBe('杭州市')
    expect(state.districtOptions[state.value[2]].label).toBe('西湖区')
    expect(state.displayStr).toBe('浙江省 杭州市 西湖区')
  })
})

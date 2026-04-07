const {
  DEGREE_OPTIONS,
  YEAR_OPTIONS,
  normalizeEducationItem,
  normalizeEducationList,
  buildEducationPayload
} = require('../../../pages/contact-edit/education')

describe('pages/contact-edit/education', () => {
  it('assigns the correct picker index for standard degree options', () => {
    expect(normalizeEducationItem({ degree: '硕士' })).toEqual({
      school: '',
      degree: '硕士',
      degreeIndex: DEGREE_OPTIONS.indexOf('硕士'),
      yearStartIndex: null,
      yearEndIndex: null,
      year_start: null,
      year_end: null
    })
  })

  it('preserves custom degrees and leaves picker index empty', () => {
    expect(normalizeEducationItem({ degree: '自定义学历' })).toEqual({
      school: '',
      degree: '自定义学历',
      degreeIndex: null,
      yearStartIndex: null,
      yearEndIndex: null,
      year_start: null,
      year_end: null
    })
  })

  it('normalizes education arrays item by item', () => {
    expect(normalizeEducationList([{ school: '清华', degree: '博士' }])).toEqual([{
      school: '清华',
      degree: '博士',
      degreeIndex: DEGREE_OPTIONS.indexOf('博士'),
      yearStartIndex: null,
      yearEndIndex: null,
      year_start: null,
      year_end: null
    }])
  })

  it('assigns year picker indexes for in-range years', () => {
    expect(YEAR_OPTIONS[0]).toBe(`${new Date().getFullYear()}年`)
    expect(normalizeEducationItem({ year_start: 2012, year_end: 2016 })).toEqual({
      school: '',
      degree: '',
      degreeIndex: null,
      yearStartIndex: YEAR_OPTIONS.indexOf('2012年'),
      yearEndIndex: YEAR_OPTIONS.indexOf('2016年'),
      year_start: 2012,
      year_end: 2016
    })
  })

  it('preserves out-of-range years and leaves year indexes empty', () => {
    expect(normalizeEducationItem({ year_start: 1899, year_end: 2099 })).toEqual({
      school: '',
      degree: '',
      degreeIndex: null,
      yearStartIndex: null,
      yearEndIndex: null,
      year_start: 1899,
      year_end: 2099
    })
  })

  it('builds a payload without the UI-only degreeIndex field', () => {
    expect(buildEducationPayload([{
      school: '北大',
      degree: '本科',
      degreeIndex: DEGREE_OPTIONS.indexOf('本科'),
      year_start: 2012,
      year_end: 2016
    }])).toEqual([{
      school: '北大',
      degree: '本科',
      year_start: 2012,
      year_end: 2016
    }])
  })
})

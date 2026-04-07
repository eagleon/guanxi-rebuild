const {
  getContactIndexLetter,
  buildContactPickerSections
} = require('../../utils/contact-picker')

describe('utils/contact-picker', () => {
  it('derives latin index letters from chinese names', () => {
    expect(getContactIndexLetter('张三')).toBe('Z')
    expect(getContactIndexLetter('李四')).toBe('L')
  })

  it('derives uppercase index letters from latin names', () => {
    expect(getContactIndexLetter('alice')).toBe('A')
  })

  it('groups filtered contacts by index letter and excludes family ids', () => {
    const sections = buildContactPickerSections({
      contacts: [
        { _id: '1', name: '张三', relationship: '同事' },
        { _id: '2', name: '李四', relationship: '朋友' },
        { _id: '3', name: 'Alice', relationship: '客户' }
      ],
      sourceId: '1',
      excludedIds: ['2'],
      keyword: ''
    })

    expect(sections.map(section => section.letter)).toEqual(['A'])
    expect(sections[0].items.map(item => item._id)).toEqual(['3'])
  })

  it('filters contacts by keyword across name and relationship', () => {
    const sections = buildContactPickerSections({
      contacts: [
        { _id: '1', name: '张三', relationship: '同事' },
        { _id: '2', name: '王五', relationship: '大学同学' }
      ],
      sourceId: 'x',
      excludedIds: [],
      keyword: '大学'
    })

    expect(sections).toHaveLength(1)
    expect(sections[0].items.map(item => item._id)).toEqual(['2'])
  })
})

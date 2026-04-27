const { buildContactAvatarState } = require('../../utils/contact-avatar')

describe('utils/contact-avatar', () => {
  it('uses the surname as fallback text and assigns a stable tone', () => {
    expect(buildContactAvatarState({ name: '张三' })).toEqual({
      surnameInitial: '张',
      surnameTone: 'tone-4'
    })
  })

  it('falls back to question mark for empty names', () => {
    expect(buildContactAvatarState({ name: '' })).toEqual({
      surnameInitial: '?',
      surnameTone: 'tone-1'
    })
  })
})

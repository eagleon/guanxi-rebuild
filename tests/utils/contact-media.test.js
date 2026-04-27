const { buildContactGallery } = require('../../utils/contact-media')

describe('utils/contact-media', () => {
  it('places avatar at the front of the gallery and deduplicates photos', () => {
    expect(buildContactGallery({
      avatar: 'cloud://avatar-a',
      photos: ['cloud://photo-b', 'cloud://avatar-a', 'cloud://photo-c']
    })).toEqual([
      { src: 'cloud://avatar-a', isAvatar: true, photoIndex: -1 },
      { src: 'cloud://photo-b', isAvatar: false, photoIndex: 0 },
      { src: 'cloud://photo-c', isAvatar: false, photoIndex: 2 }
    ])
  })

  it('returns photos only when avatar is missing', () => {
    expect(buildContactGallery({
      avatar: '',
      photos: ['cloud://photo-a']
    })).toEqual([
      { src: 'cloud://photo-a', isAvatar: false, photoIndex: 0 }
    ])
  })
})

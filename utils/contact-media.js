function buildContactGallery(contact = {}) {
  const avatar = contact.avatar || ''
  const photos = Array.isArray(contact.photos) ? contact.photos : []
  const gallery = []
  const seen = new Set()

  if (avatar) {
    gallery.push({ src: avatar, isAvatar: true, photoIndex: -1 })
    seen.add(avatar)
  }

  photos.forEach((src, index) => {
    if (!src || seen.has(src)) return
    seen.add(src)
    gallery.push({ src, isAvatar: false, photoIndex: index })
  })

  return gallery
}

module.exports = {
  buildContactGallery
}

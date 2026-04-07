const pinyin = require('./tiny-pinyin/core')

function getContactIndexLetter(name = '') {
  if (!name) return '#'
  const trimmed = String(name).trim()
  if (!trimmed) return '#'
  const first = trimmed[0]
  if (/[A-Za-z]/.test(first)) return first.toUpperCase()
  try {
    const initial = pinyin.convertToPinyin(first, '', true).slice(0, 1).toUpperCase()
    return /^[A-Z]$/.test(initial) ? initial : '#'
  } catch (err) {
    return '#'
  }
}

function matchesKeyword(contact, keyword) {
  if (!keyword) return true
  const value = keyword.trim().toLowerCase()
  if (!value) return true
  const name = (contact.name || '').toLowerCase()
  const relationship = (contact.relationship || '').toLowerCase()
  return name.includes(value) || relationship.includes(value)
}

function buildContactPickerSections({ contacts = [], sourceId = '', excludedIds = [], keyword = '' }) {
  const excluded = new Set([sourceId, ...excludedIds].filter(Boolean))
  const buckets = new Map()

  contacts
    .filter(contact => contact && contact._id && !excluded.has(contact._id))
    .filter(contact => matchesKeyword(contact, keyword))
    .forEach(contact => {
      const letter = getContactIndexLetter(contact.name)
      const item = {
        ...contact,
        indexLetter: letter,
        nameInitial: contact.name ? contact.name[0] : '?'
      }
      if (!buckets.has(letter)) buckets.set(letter, [])
      buckets.get(letter).push(item)
    })

  return Array.from(buckets.entries())
    .sort((a, b) => {
      if (a[0] === '#') return 1
      if (b[0] === '#') return -1
      return a[0].localeCompare(b[0])
    })
    .map(([letter, items]) => ({
      letter,
      items: items.sort((a, b) => (a.name || '').localeCompare(b.name || '', 'zh-Hans-CN'))
    }))
}

module.exports = {
  getContactIndexLetter,
  buildContactPickerSections
}

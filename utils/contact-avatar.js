function getStableTone(text = '') {
  const source = text || '?'
  if (source === '?') return 'tone-1'
  const code = source.charCodeAt(0) || 0
  return `tone-${((code + 3) % 4) + 1}`
}

function buildContactAvatarState(contact = {}) {
  const name = (contact.name || '').trim()
  const surnameInitial = name ? name.slice(0, 1) : '?'
  return {
    surnameInitial,
    surnameTone: getStableTone(surnameInitial)
  }
}

module.exports = {
  buildContactAvatarState
}

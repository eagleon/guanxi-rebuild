// cloudfunctions/search/index.js
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event) => {
  const { keyword, skip = 0, limit = 20 } = event
  if (!keyword || keyword.trim().length === 0) return { contacts: [] }

  // 从 WX 上下文取 openid，比客户端传递更安全
  const { OPENID } = cloud.getWXContext()
  const reg = db.RegExp({ regexp: keyword.trim(), options: 'i' })

  try {
    // 并行搜索 contacts（name/tags/notes.value）和 interactions（content）
    const [contactsRes, interRes] = await Promise.all([
      db.collection('contacts')
        .where({
          _openid: OPENID,
          $or: [
            { name: reg },
            { tags: reg },
            { 'notes.value': reg }
          ]
        })
        .skip(skip)
        .limit(limit)
        .get(),
      db.collection('interactions')
        .where({ _openid: OPENID, content: reg })
        .limit(50)
        .get()
    ])

    // 找出只在互动中命中、尚未在联系人结果中的 contact_id
    const hitContactIds = [...new Set(interRes.data.map(i => i.contact_id))]
    const existingIds = new Set(contactsRes.data.map(c => c._id))
    const extraIds = hitContactIds.filter(id => !existingIds.has(id))

    let extraContacts = []
    if (extraIds.length > 0) {
      const extraRes = await db.collection('contacts')
        .where({ _id: db.command.in(extraIds), _openid: OPENID })
        .get()
      extraContacts = extraRes.data
    }

    const combined = [...contactsRes.data, ...extraContacts]

    // 为每个联系人附加命中的互动摘要（最多 2 条）
    const interByContact = {}
    interRes.data.forEach(i => {
      if (!interByContact[i.contact_id]) interByContact[i.contact_id] = []
      interByContact[i.contact_id].push(i.content)
    })
    combined.forEach(c => {
      c._matchedInteractions = (interByContact[c._id] || []).slice(0, 2)
    })

    return { contacts: combined.slice(0, limit) }
  } catch (e) {
    console.error('search error:', e)
    return { contacts: [] }
  }
}

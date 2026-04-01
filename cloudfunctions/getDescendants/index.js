// cloudfunctions/getDescendants/index.js
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

async function fetchChildren(parentId, depth) {
  if (depth > 10) return []
  const res = await db.collection('contacts')
    .where({ parent_id: parentId })
    .orderBy('birth_order', 'asc')
    .get()
  const children = res.data
  for (const child of children) {
    child.children = await fetchChildren(child._id, depth + 1)
    child.depth = depth
  }
  return children
}

exports.main = async (event) => {
  const { contactId } = event
  if (!contactId) return { descendants: [] }
  try {
    const descendants = await fetchChildren(contactId, 0)
    return { descendants }
  } catch (e) {
    console.error('getDescendants error:', e)
    return { descendants: [] }
  }
}

// cloudfunctions/syncLastInteraction/index.js
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event) => {
  const { contactId, happenedAt } = event
  const date = new Date(happenedAt)

  try {
    const doc = await db.collection('contacts').doc(contactId).get()
    const current = doc.data.last_interaction_at
    if (!current || date > new Date(current)) {
      await db.collection('contacts').doc(contactId).update({
        data: { last_interaction_at: date }
      })
    }
    return { updated: true }
  } catch (e) {
    return { updated: false, error: e.message }
  }
}

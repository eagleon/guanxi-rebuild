// utils/db.js
const db = wx.cloud.database()
const _ = db.command

const contacts = {
  col: () => db.collection('contacts'),

  list() {
    return this.col().orderBy('updated_at', 'desc').get()
  },

  get(id) {
    return this.col().doc(id).get()
  },

  create(data) {
    return this.col().add({
      data: {
        ...data,
        created_at: db.serverDate(),
        updated_at: db.serverDate()
      }
    })
  },

  update(id, data) {
    return this.col().doc(id).update({
      data: {
        ...data,
        updated_at: db.serverDate()
      }
    })
  },

  remove(id) {
    return this.col().doc(id).remove()
  },

  // 获取某父节点的所有直接子节点
  getChildren(parentId) {
    return this.col().where({ parent_id: parentId }).orderBy('birth_order', 'asc').get()
  }
}

const interactions = {
  col: () => db.collection('interactions'),

  listByContact(contactId) {
    return this.col()
      .where({ contact_id: contactId })
      .orderBy('happened_at', 'desc')
      .get()
  },

  create(data) {
    return this.col().add({
      data: {
        ...data,
        created_at: db.serverDate()
      }
    })
  },

  remove(id) {
    return this.col().doc(id).remove()
  }
}

const relationships = {
  col: () => db.collection('relationships'),

  // 获取某联系人的所有关系（双向）
  async listByContact(contactId) {
    const [fromRes, toRes] = await Promise.all([
      this.col().where({ from_id: contactId }).get(),
      this.col().where({ to_id: contactId }).get()
    ])
    return [...fromRes.data, ...toRes.data]
  },

  create(data) {
    return this.col().add({ data })
  },

  remove(id) {
    return this.col().doc(id).remove()
  }
}

module.exports = { db, _, contacts, interactions, relationships }

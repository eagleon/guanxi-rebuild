const FAMILY_RELATION_OPTIONS = [
  { label: '父亲', value: 'father' },
  { label: '母亲', value: 'mother' },
  { label: '配偶', value: 'spouse' },
  { label: '兄弟姐妹', value: 'sibling' },
  { label: '子女', value: 'child' }
]

const FAMILY_ACTION_OPTIONS = [
  { label: '新建联系人', value: 'create_new' },
  { label: '关联现有联系人', value: 'link_existing' }
]

function buildFamilyLinkPlan(sourceContact, targetContact, relationType) {
  switch (relationType) {
    case 'father':
      return {
        sourceUpdates: sourceContact.parent_id ? null : { parent_id: targetContact._id },
        targetUpdates: null,
        relationships: [{ from_id: sourceContact._id, to_id: targetContact._id, label: '父亲' }]
      }
    case 'mother':
      return {
        sourceUpdates: sourceContact.parent_id ? null : { parent_id: targetContact._id },
        targetUpdates: null,
        relationships: [{ from_id: sourceContact._id, to_id: targetContact._id, label: '母亲' }]
      }
    case 'spouse':
      return {
        sourceUpdates: null,
        targetUpdates: null,
        relationships: [{ from_id: sourceContact._id, to_id: targetContact._id, label: '配偶' }]
      }
    case 'sibling': {
      const sharedParentId = sourceContact.parent_id || targetContact.parent_id || null
      if (sharedParentId) {
        return {
          sourceUpdates: sourceContact.parent_id === sharedParentId ? null : { parent_id: sharedParentId },
          targetUpdates: targetContact.parent_id === sharedParentId ? null : { parent_id: sharedParentId },
          relationships: []
        }
      }
      return {
        sourceUpdates: null,
        targetUpdates: null,
        relationships: [{ from_id: sourceContact._id, to_id: targetContact._id, label: '兄弟姐妹' }]
      }
    }
    case 'child':
      return {
        sourceUpdates: null,
        targetUpdates: targetContact.parent_id === sourceContact._id ? null : { parent_id: sourceContact._id },
        relationships: []
      }
    default:
      throw new Error(`Unsupported family relation type: ${relationType}`)
  }
}

async function ensureRelationship(fromId, toId, label) {
  const { relationships } = require('./db')
  const existing = await relationships.listByContact(fromId)
  const matched = existing.find(item =>
    item.from_id === fromId && item.to_id === toId && item.label === label
  )
  if (!matched) {
    await relationships.create({ from_id: fromId, to_id: toId, label })
  }
}

async function applyFamilyLink({ sourceContactId, targetContactId, relationType }) {
  const { contacts } = require('./db')
  if (!sourceContactId || !targetContactId || sourceContactId === targetContactId) {
    throw new Error('Invalid family link target')
  }

  const [sourceRes, targetRes] = await Promise.all([
    contacts.get(sourceContactId),
    contacts.get(targetContactId)
  ])
  const sourceContact = sourceRes.data
  const targetContact = targetRes.data

  if (!sourceContact || !targetContact) {
    throw new Error('Contact not found')
  }

  const plan = buildFamilyLinkPlan(sourceContact, targetContact, relationType)

  if (plan.sourceUpdates) {
    await contacts.update(sourceContactId, plan.sourceUpdates)
  }
  if (plan.targetUpdates) {
    await contacts.update(targetContactId, plan.targetUpdates)
  }
  for (const item of plan.relationships) {
    await ensureRelationship(item.from_id, item.to_id, item.label)
  }
}

module.exports = {
  FAMILY_RELATION_OPTIONS,
  FAMILY_ACTION_OPTIONS,
  buildFamilyLinkPlan,
  applyFamilyLink
}

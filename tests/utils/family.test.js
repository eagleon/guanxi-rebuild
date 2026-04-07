const {
  FAMILY_RELATION_OPTIONS,
  FAMILY_ACTION_OPTIONS,
  buildFamilyLinkPlan
} = require('../../utils/family')

describe('utils/family', () => {
  it('exposes family relation options for the detail page', () => {
    expect(FAMILY_RELATION_OPTIONS.map(item => item.value)).toEqual([
      'father',
      'mother',
      'spouse',
      'sibling',
      'child'
    ])
  })

  it('exposes family action options for add-family flow', () => {
    expect(FAMILY_ACTION_OPTIONS.map(item => item.value)).toEqual([
      'create_new',
      'link_existing'
    ])
  })

  it('builds a father link plan with a parent relationship record', () => {
    expect(buildFamilyLinkPlan(
      { _id: 'child-1', parent_id: null },
      { _id: 'father-1', parent_id: null },
      'father'
    )).toEqual({
      sourceUpdates: { parent_id: 'father-1' },
      targetUpdates: null,
      relationships: [{ from_id: 'child-1', to_id: 'father-1', label: '父亲' }]
    })
  })

  it('builds a sibling plan by sharing existing parent_id when possible', () => {
    expect(buildFamilyLinkPlan(
      { _id: 'a', parent_id: 'parent-1' },
      { _id: 'b', parent_id: null },
      'sibling'
    )).toEqual({
      sourceUpdates: null,
      targetUpdates: { parent_id: 'parent-1' },
      relationships: []
    })
  })

  it('falls back to a sibling relationship when no shared parent_id exists', () => {
    expect(buildFamilyLinkPlan(
      { _id: 'a', parent_id: null },
      { _id: 'b', parent_id: null },
      'sibling'
    )).toEqual({
      sourceUpdates: null,
      targetUpdates: null,
      relationships: [{ from_id: 'a', to_id: 'b', label: '兄弟姐妹' }]
    })
  })

  it('builds a child plan by assigning parent_id to the child', () => {
    expect(buildFamilyLinkPlan(
      { _id: 'parent-1', parent_id: null },
      { _id: 'child-1', parent_id: null },
      'child'
    )).toEqual({
      sourceUpdates: null,
      targetUpdates: { parent_id: 'parent-1' },
      relationships: []
    })
  })
})

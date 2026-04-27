const fs = require('fs')
const path = require('path')

describe('app.json navigation config', () => {
  it('uses home, contacts, graph, and me as tab pages', () => {
    const config = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'app.json'), 'utf8'))
    expect(config.tabBar.list.map(item => item.pagePath)).toEqual([
      'pages/home/home',
      'pages/contacts/contacts',
      'pages/graph/graph',
      'pages/me/me'
    ])
  })

  it('keeps search as a registered page and adds settings page', () => {
    const config = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'app.json'), 'utf8'))
    expect(config.pages).toContain('pages/search/search')
    expect(config.pages).toContain('pages/me/me')
    expect(config.pages).toContain('pages/settings/settings')
  })
})

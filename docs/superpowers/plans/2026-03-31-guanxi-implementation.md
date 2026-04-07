# 「关系」微信小程序 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建「关系」微信小程序 MVP，包含联系人管理、关系图（Canvas 树形）、全景搜索、关系养护四大功能。

**Architecture:** 原生微信小程序 + 微信云开发（云数据库/云存储/云函数）。关系图使用 Canvas 2D API 自绘，Reingold-Tilford 树布局算法。数据隔离通过 `_openid` 字段实现。

**Tech Stack:** 原生 WXML/WXSS/JS、微信云开发 SDK、lunar-javascript（农历转换）、Canvas 2D API

---

## 文件结构总览

```
/app.js、app.json、app.wxss、project.config.json
/utils/db.js、date.js、graph-renderer.js、lunar.js
/pages/home/、contacts/、graph/、search/、contact-detail/、contact-edit/、interaction-edit/
/cloudfunctions/syncLastInteraction/、search/、getDescendants/
```

---

## Task 1: 项目脚手架与云开发初始化

**Files:**
- Create: `app.js`
- Create: `app.json`
- Create: `app.wxss`
- Create: `project.config.json`
- Create: `pages/home/home.js`
- Create: `pages/home/home.json`
- Create: `pages/home/home.wxml`
- Create: `pages/home/home.wxss`
- Create: `pages/contacts/contacts.js`
- Create: `pages/contacts/contacts.json`
- Create: `pages/contacts/contacts.wxml`
- Create: `pages/contacts/contacts.wxss`
- Create: `pages/graph/graph.js`
- Create: `pages/graph/graph.json`
- Create: `pages/graph/graph.wxml`
- Create: `pages/graph/graph.wxss`
- Create: `pages/search/search.js`
- Create: `pages/search/search.json`
- Create: `pages/search/search.wxml`
- Create: `pages/search/search.wxss`

- [ ] **Step 1: 创建 `app.json`（全局配置 + TabBar）**

```json
{
  "pages": [
    "pages/home/home",
    "pages/contacts/contacts",
    "pages/graph/graph",
    "pages/search/search",
    "pages/contact-detail/contact-detail",
    "pages/contact-edit/contact-edit",
    "pages/interaction-edit/interaction-edit"
  ],
  "window": {
    "backgroundTextStyle": "light",
    "navigationBarBackgroundColor": "#ffffff",
    "navigationBarTitleText": "关系",
    "navigationBarTextStyle": "black"
  },
  "tabBar": {
    "color": "#999999",
    "selectedColor": "#1a1a1a",
    "borderStyle": "white",
    "list": [
      { "pagePath": "pages/home/home", "text": "首页" },
      { "pagePath": "pages/contacts/contacts", "text": "联系人" },
      { "pagePath": "pages/graph/graph", "text": "关系图" },
      { "pagePath": "pages/search/search", "text": "搜索" }
    ]
  },
  "cloud": true,
  "sitemapLocation": "sitemap.json"
}
```

- [ ] **Step 2: 创建 `app.js`（初始化云开发）**

```js
// app.js
App({
  onLaunch() {
    wx.cloud.init({
      env: 'YOUR_CLOUD_ENV_ID',   // 替换为实际云环境 ID
      traceUser: true
    })
  },
  globalData: {}
})
```

- [ ] **Step 3: 创建 `app.wxss`（全局 CSS 变量）**

```css
/* app.wxss */
page {
  --color-primary: #1a1a1a;
  --color-secondary: #666666;
  --color-placeholder: #999999;
  --color-border: #f0f0f0;
  --color-bg: #f8f8f8;
  --color-accent: #2563eb;
  --color-male: #3b82f6;
  --color-female: #ec4899;
  --radius-card: 12rpx;
  --spacing-page: 32rpx;
  font-family: -apple-system, 'PingFang SC', sans-serif;
  color: var(--color-primary);
  background: var(--color-bg);
}
```

- [ ] **Step 4: 创建 4 个 Tab 页的空壳文件**

每个页面创建 `.js`（Page 框架）、`.json`（空 `{}`）、`.wxml`（占位文本）、`.wxss`（空文件）。

`pages/home/home.js`:
```js
Page({ data: {} })
```
`pages/home/home.wxml`:
```xml
<view>首页</view>
```

对 `contacts`、`graph`、`search` 三个目录重复同样结构。

- [ ] **Step 5: 在微信开发者工具中打开项目，验证 TabBar 正常渲染，4 个 Tab 可切换**

- [ ] **Step 6: 在云开发控制台创建数据库集合**

依次创建以下集合，权限均设为「仅创建者可读写」：
- `contacts`
- `interactions`
- `relationships`

为 `contacts` 集合添加索引：`_openid`、`parent_id`、`last_interaction_at`
为 `interactions` 添加索引：`_openid`、`contact_id`、`happened_at`
为 `relationships` 添加索引：`_openid`、`from_id`、`to_id`

- [ ] **Step 7: Commit**

```bash
git init
git add .
git commit -m "feat: scaffold mini-program with 4-tab layout and cloud init"
```

---

## Task 2: 数据库工具函数 `utils/db.js`

**Files:**
- Create: `utils/db.js`

- [ ] **Step 1: 创建 `utils/db.js`**

```js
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
```

- [ ] **Step 2: 在开发者工具控制台验证**

在任一页面的 `.js` 中临时引入并调用 `contacts.list()`，确认返回 `{ data: [] }` 无报错，然后删除临时代码。

- [ ] **Step 3: Commit**

```bash
git add utils/db.js
git commit -m "feat: add db utility with contacts/interactions/relationships CRUD"
```

---

## Task 3: 日期工具函数 `utils/date.js`

**Files:**
- Create: `utils/date.js`
- Create: `utils/lunar.js`（从 lunar-javascript 提取，见步骤 1）

- [ ] **Step 1: 引入 lunar-javascript**

从 https://github.com/6tail/lunar-javascript 下载 `lunar.js` 单文件版，放入 `utils/lunar.js`。

- [ ] **Step 2: 创建 `utils/date.js`**

```js
// utils/date.js
const { Lunar, Solar } = require('./lunar')

/**
 * 解析模糊日期字符串 "YYYY-MM-DD"（00 表示未知）
 * 返回 { year, month, day }，未知位为 null
 */
function parseFuzzyDate(str) {
  if (!str) return null
  const [y, m, d] = str.split('-').map(Number)
  return {
    year: y === 0 ? null : y,
    month: m === 0 ? null : m,
    day: d === 0 ? null : d
  }
}

/**
 * 判断模糊日期是否可参与年度提醒（月和日均已知）
 */
function isReminderEligible(fuzzyDate) {
  const p = parseFuzzyDate(fuzzyDate)
  return p !== null && p.month !== null && p.day !== null
}

/**
 * 将农历日期（模糊日期字符串）转换为今年的阳历日期
 * 仅当月日均已知时有效
 * @param {string} dateStr "YYYY-MM-DD" 格式
 * @param {boolean} isLunar
 * @returns {Date|null}
 */
function toThisYearSolar(dateStr, isLunar) {
  if (!isReminderEligible(dateStr)) return null
  const { year, month, day } = parseFuzzyDate(dateStr)
  const thisYear = new Date().getFullYear()
  try {
    if (isLunar) {
      // 使用农历年份或今年
      const lunarYear = year || thisYear
      const solar = Lunar.fromYmd(lunarYear, month, day).getSolar()
      // 修正为今年
      return new Date(thisYear, solar.getMonth() - 1, solar.getDay())
    } else {
      return new Date(thisYear, month - 1, day)
    }
  } catch (e) {
    return null
  }
}

/**
 * 计算未来 N 天内到来的提醒列表
 * @param {Array} contacts - contacts 数组
 * @param {number} withinDays - 提前天数（默认 30）
 * @returns {Array} [{ contact, label, daysLeft }]
 */
function getUpcomingReminders(contacts, withinDays = 30) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const results = []

  contacts.forEach(contact => {
    const dates = []
    if (contact.birthday && contact.birthday.date) {
      dates.push({ label: '生日', ...contact.birthday })
    }
    ;(contact.important_dates || []).forEach(d => {
      dates.push({ label: d.label, date: d.date, isLunar: d.isLunar })
    })

    dates.forEach(({ label, date, isLunar }) => {
      const solar = toThisYearSolar(date, isLunar)
      if (!solar) return

      let diff = Math.round((solar - today) / 86400000)
      if (diff < 0) {
        // 尝试明年
        solar.setFullYear(solar.getFullYear() + 1)
        diff = Math.round((solar - today) / 86400000)
      }
      if (diff >= 0 && diff <= withinDays) {
        results.push({ contact, label, daysLeft: diff, date: solar })
      }
    })
  })

  return results.sort((a, b) => a.daysLeft - b.daysLeft)
}

/**
 * 计算养护提醒列表
 * @param {Array} contacts
 * @returns {Array} [{ contact, overdueDays }]，按 overdueDays 降序
 */
function getCareReminders(contacts) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return contacts
    .filter(c => c.care_interval_days != null)
    .map(c => {
      const last = c.last_interaction_at ? new Date(c.last_interaction_at) : null
      const daysSince = last
        ? Math.floor((today - last) / 86400000)
        : Infinity
      return { contact: c, overdueDays: daysSince - c.care_interval_days }
    })
    .filter(r => r.overdueDays >= 0)
    .sort((a, b) => b.overdueDays - a.overdueDays)
}

/**
 * 格式化显示用日期（阳历/农历标注）
 */
function formatFuzzyDate(dateStr, isLunar) {
  if (!dateStr) return ''
  const { year, month, day } = parseFuzzyDate(dateStr)
  const parts = []
  if (year) parts.push(`${year}年`)
  if (month) parts.push(`${month}月`)
  if (day) parts.push(`${day}日`)
  return parts.join('') + (isLunar ? '（农历）' : '')
}

module.exports = {
  parseFuzzyDate,
  isReminderEligible,
  toThisYearSolar,
  getUpcomingReminders,
  getCareReminders,
  formatFuzzyDate
}
```

- [ ] **Step 3: 在开发者工具控制台验证核心逻辑**

在任一页面 `.js` 的 `onLoad` 中临时引入并输出：

```js
const date = require('../../utils/date')

// 验证模糊日期解析
console.log(date.parseFuzzyDate('1990-06-00'))   // { year: 1990, month: 6, day: null }
console.log(date.parseFuzzyDate('0000-06-01'))   // { year: null, month: 6, day: 1 }
console.log(date.isReminderEligible('0000-06-01'))  // true
console.log(date.isReminderEligible('1990-06-00'))  // false

// 验证 upcoming（用今天日期 + 30天内的生日测试）
const mockContacts = [{
  _id: '1', name: '测试',
  birthday: { date: `0000-${String(new Date().getMonth()+1).padStart(2,'0')}-${String(new Date().getDate()+3).padStart(2,'0')}`, isLunar: false },
  important_dates: []
}]
console.log(date.getUpcomingReminders(mockContacts))  // 应返回 daysLeft: 3
```

验证完毕后删除临时代码。

- [ ] **Step 4: Commit**

```bash
git add utils/date.js utils/lunar.js
git commit -m "feat: add fuzzy date parsing, lunar conversion, and reminder calculation utils"
```

---

## Task 4: 联系人列表页

**Files:**
- Modify: `pages/contacts/contacts.js`
- Modify: `pages/contacts/contacts.wxml`
- Modify: `pages/contacts/contacts.wxss`
- Modify: `pages/contacts/contacts.json`

- [ ] **Step 1: 实现 `contacts.js`**

```js
// pages/contacts/contacts.js
const { contacts } = require('../../utils/db')

Page({
  data: {
    list: [],
    loading: true
  },

  async onLoad() {
    await this.loadContacts()
  },

  async onShow() {
    // 每次回到此页刷新（编辑后更新）
    await this.loadContacts()
  },

  async loadContacts() {
    this.setData({ loading: true })
    const res = await contacts.list()
    this.setData({ list: res.data, loading: false })
  },

  goCreate() {
    wx.navigateTo({ url: '/pages/contact-edit/contact-edit' })
  },

  goDetail(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({ url: `/pages/contact-detail/contact-detail?id=${id}` })
  },

  getAvatarLabel(name) {
    return name ? name.slice(0, 1) : '?'
  }
})
```

- [ ] **Step 2: 实现 `contacts.wxml`**

```xml
<!-- pages/contacts/contacts.wxml -->
<view class="page">
  <view class="header">
    <text class="title">联系人</text>
    <view class="add-btn" bindtap="goCreate">＋</view>
  </view>

  <view wx:if="{{loading}}" class="loading">加载中…</view>

  <view wx:elif="{{list.length === 0}}" class="empty">
    <text>还没有联系人</text>
    <view class="empty-btn" bindtap="goCreate">添加第一个</view>
  </view>

  <scroll-view wx:else scroll-y class="list">
    <view
      wx:for="{{list}}"
      wx:key="_id"
      class="item"
      data-id="{{item._id}}"
      bindtap="goDetail"
    >
      <view class="avatar {{item.gender === 'male' ? 'male' : item.gender === 'female' ? 'female' : ''}}">
        <image wx:if="{{item.avatar}}" src="{{item.avatar}}" mode="aspectFill" />
        <text wx:else>{{item.name.slice(0,1)}}</text>
      </view>
      <view class="info">
        <text class="name">{{item.name}}</text>
        <text class="relation">{{item.relationship}}</text>
      </view>
      <view class="arrow">›</view>
    </view>
  </scroll-view>
</view>
```

- [ ] **Step 3: 实现 `contacts.wxss`**

```css
/* pages/contacts/contacts.wxss */
.page { display: flex; flex-direction: column; height: 100vh; }

.header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 32rpx var(--spacing-page);
  background: #fff;
}
.title { font-size: 40rpx; font-weight: 700; }
.add-btn {
  width: 72rpx; height: 72rpx; border-radius: 50%;
  background: var(--color-accent); color: #fff;
  display: flex; align-items: center; justify-content: center;
  font-size: 40rpx; line-height: 1;
}

.list { flex: 1; }
.item {
  display: flex; align-items: center;
  padding: 24rpx var(--spacing-page);
  background: #fff; border-bottom: 1rpx solid var(--color-border);
}

.avatar {
  width: 88rpx; height: 88rpx; border-radius: 50%;
  border: 4rpx solid var(--color-border);
  background: var(--color-bg);
  display: flex; align-items: center; justify-content: center;
  font-size: 36rpx; font-weight: 600; flex-shrink: 0; overflow: hidden;
}
.avatar.male { border-color: var(--color-male); }
.avatar.female { border-color: var(--color-female); }
.avatar image { width: 100%; height: 100%; }

.info { flex: 1; margin-left: 24rpx; }
.name { font-size: 32rpx; font-weight: 600; display: block; }
.relation { font-size: 26rpx; color: var(--color-secondary); margin-top: 4rpx; display: block; }

.arrow { color: var(--color-placeholder); font-size: 40rpx; }

.empty { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 32rpx; }
.empty-btn { padding: 20rpx 48rpx; background: var(--color-accent); color: #fff; border-radius: 48rpx; font-size: 28rpx; }
.loading { flex: 1; display: flex; align-items: center; justify-content: center; color: var(--color-placeholder); }
```

- [ ] **Step 4: 在开发者工具预览，确认空态 + 加载态正常显示**

- [ ] **Step 5: Commit**

```bash
git add pages/contacts/
git commit -m "feat: contacts list page with avatar, gender border, empty state"
```

---

## Task 5: 新建 / 编辑联系人页

**Files:**
- Create: `pages/contact-edit/contact-edit.js`
- Create: `pages/contact-edit/contact-edit.json`
- Create: `pages/contact-edit/contact-edit.wxml`
- Create: `pages/contact-edit/contact-edit.wxss`

- [ ] **Step 1: 创建 `contact-edit.js`**

```js
// pages/contact-edit/contact-edit.js
const { contacts } = require('../../utils/db')
const { formatFuzzyDate } = require('../../utils/date')

Page({
  data: {
    isEdit: false,
    contactId: null,
    form: {
      name: '',
      gender: 'unknown',
      relationship: '',
      tags: [],               // string[]
      notes: [],              // { key, value }[]
      birthday: { date: '', isLunar: false },
      important_dates: [],    // { label, date, isLunar }[]
      care_interval_days: null,
      birth_order: null
    },
    tagInput: '',
    genderOptions: ['未知', '男', '女'],
    genderValues: ['unknown', 'male', 'female'],
    careOptions: ['不提醒', '7天', '14天', '30天', '90天', '180天'],
    careValues: [null, 7, 14, 30, 90, 180],
    saving: false
  },

  async onLoad(options) {
    if (options.id) {
      this.setData({ isEdit: true, contactId: options.id })
      const res = await contacts.get(options.id)
      const c = res.data
      this.setData({
        form: {
          name: c.name || '',
          gender: c.gender || 'unknown',
          relationship: c.relationship || '',
          tags: c.tags || [],
          notes: c.notes || [],
          birthday: c.birthday || { date: '', isLunar: false },
          important_dates: c.important_dates || [],
          care_interval_days: c.care_interval_days || null,
          birth_order: c.birth_order || null
        }
      })
      wx.setNavigationBarTitle({ title: '编辑联系人' })
    } else {
      wx.setNavigationBarTitle({ title: '新建联系人' })
    }
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field
    this.setData({ [`form.${field}`]: e.detail.value })
  },

  onGenderChange(e) {
    const val = this.data.genderValues[e.detail.value]
    this.setData({ 'form.gender': val })
  },

  onCareChange(e) {
    const val = this.data.careValues[e.detail.value]
    this.setData({ 'form.care_interval_days': val })
  },

  onTagInput(e) {
    this.setData({ tagInput: e.detail.value })
  },

  addTag() {
    const tag = this.data.tagInput.trim()
    if (!tag || this.data.form.tags.includes(tag)) return
    this.setData({
      'form.tags': [...this.data.form.tags, tag],
      tagInput: ''
    })
  },

  removeTag(e) {
    const idx = e.currentTarget.dataset.index
    const tags = [...this.data.form.tags]
    tags.splice(idx, 1)
    this.setData({ 'form.tags': tags })
  },

  addNote() {
    this.setData({ 'form.notes': [...this.data.form.notes, { key: '', value: '' }] })
  },

  onNoteChange(e) {
    const { index, field } = e.currentTarget.dataset
    this.setData({ [`form.notes[${index}].${field}`]: e.detail.value })
  },

  removeNote(e) {
    const idx = e.currentTarget.dataset.index
    const notes = [...this.data.form.notes]
    notes.splice(idx, 1)
    this.setData({ 'form.notes': notes })
  },

  onBirthdayDateInput(e) {
    this.setData({ 'form.birthday.date': e.detail.value })
  },

  onBirthdayLunarChange(e) {
    this.setData({ 'form.birthday.isLunar': e.detail.value })
  },

  addImportantDate() {
    this.setData({
      'form.important_dates': [...this.data.form.important_dates, { label: '', date: '', isLunar: false }]
    })
  },

  onImportantDateChange(e) {
    const { index, field } = e.currentTarget.dataset
    this.setData({ [`form.important_dates[${index}].${field}`]: e.detail.value })
  },

  removeImportantDate(e) {
    const idx = e.currentTarget.dataset.index
    const dates = [...this.data.form.important_dates]
    dates.splice(idx, 1)
    this.setData({ 'form.important_dates': dates })
  },

  async save() {
    const { form, isEdit, contactId } = this.data
    if (!form.name.trim()) {
      wx.showToast({ title: '姓名不能为空', icon: 'none' })
      return
    }
    this.setData({ saving: true })
    try {
      if (isEdit) {
        await contacts.update(contactId, form)
      } else {
        await contacts.create({
          ...form,
          avatar: '',
          photos: [],
          parent_id: null,
          last_interaction_at: null
        })
      }
      wx.navigateBack()
    } catch (e) {
      wx.showToast({ title: '保存失败', icon: 'none' })
    } finally {
      this.setData({ saving: false })
    }
  }
})
```

- [ ] **Step 2: 创建 `contact-edit.json`**

```json
{
  "navigationBarTitleText": "新建联系人",
  "usingComponents": {}
}
```

- [ ] **Step 3: 创建 `contact-edit.wxml`**

```xml
<!-- pages/contact-edit/contact-edit.wxml -->
<scroll-view scroll-y class="page">
  <!-- 姓名（必填）-->
  <view class="section">
    <view class="section-title">基本信息</view>
    <view class="field">
      <text class="label">姓名 <text class="required">*</text></text>
      <input class="input" placeholder="请输入姓名" value="{{form.name}}" data-field="name" bindinput="onInput" />
    </view>
    <view class="field">
      <text class="label">性别</text>
      <picker range="{{genderOptions}}" bindchange="onGenderChange">
        <view class="picker-val">{{genderOptions[genderValues.indexOf(form.gender)]}}</view>
      </picker>
    </view>
    <view class="field">
      <text class="label">与我的关系</text>
      <input class="input" placeholder="如：大学最好的朋友" value="{{form.relationship}}" data-field="relationship" bindinput="onInput" />
    </view>
    <view class="field">
      <text class="label">排行</text>
      <input class="input" type="number" placeholder="兄弟姐妹中的排行，1=最大" value="{{form.birth_order}}" data-field="birth_order" bindinput="onInput" />
    </view>
  </view>

  <!-- 标签 -->
  <view class="section">
    <view class="section-title">标签</view>
    <view class="tags">
      <view wx:for="{{form.tags}}" wx:key="*this" class="tag">
        <text>{{item}}</text>
        <text class="tag-remove" data-index="{{index}}" bindtap="removeTag">×</text>
      </view>
    </view>
    <view class="field row">
      <input class="input flex" placeholder="输入标签后按添加" value="{{tagInput}}" bindinput="onTagInput" />
      <view class="btn-sm" bindtap="addTag">添加</view>
    </view>
  </view>

  <!-- 生日 -->
  <view class="section">
    <view class="section-title">生日</view>
    <view class="field">
      <text class="label">日期（YYYY-MM-DD，00 为未知）</text>
      <input class="input" placeholder="如 1990-06-00" value="{{form.birthday.date}}" bindinput="onBirthdayDateInput" />
    </view>
    <view class="field row">
      <text class="label">农历</text>
      <switch checked="{{form.birthday.isLunar}}" bindchange="onBirthdayLunarChange" />
    </view>
  </view>

  <!-- 重要日期 -->
  <view class="section">
    <view class="section-title">重要日期</view>
    <view wx:for="{{form.important_dates}}" wx:key="index" class="important-date">
      <view class="field">
        <input class="input" placeholder="日期名称" value="{{item.label}}" data-index="{{index}}" data-field="label" bindinput="onImportantDateChange" />
      </view>
      <view class="field">
        <input class="input" placeholder="YYYY-MM-DD" value="{{item.date}}" data-index="{{index}}" data-field="date" bindinput="onImportantDateChange" />
      </view>
      <view class="field row">
        <text class="label">农历</text>
        <switch checked="{{item.isLunar}}" data-index="{{index}}" data-field="isLunar" bindchange="onImportantDateChange" />
        <view class="btn-sm danger" data-index="{{index}}" bindtap="removeImportantDate">删除</view>
      </view>
    </view>
    <view class="btn-outline" bindtap="addImportantDate">＋ 添加重要日期</view>
  </view>

  <!-- 自定义备注 -->
  <view class="section">
    <view class="section-title">备注</view>
    <view wx:for="{{form.notes}}" wx:key="index" class="note-row">
      <input class="input flex" placeholder="项目" value="{{item.key}}" data-index="{{index}}" data-field="key" bindinput="onNoteChange" />
      <input class="input flex" placeholder="内容" value="{{item.value}}" data-index="{{index}}" data-field="value" bindinput="onNoteChange" />
      <text class="remove" data-index="{{index}}" bindtap="removeNote">×</text>
    </view>
    <view class="btn-outline" bindtap="addNote">＋ 添加备注</view>
  </view>

  <!-- 关系养护 -->
  <view class="section">
    <view class="section-title">关系养护</view>
    <view class="field">
      <text class="label">联系提醒间隔</text>
      <picker range="{{careOptions}}" bindchange="onCareChange">
        <view class="picker-val">
          {{careOptions[careValues.indexOf(form.care_interval_days)]}}
        </view>
      </picker>
    </view>
  </view>

  <view class="save-btn {{saving ? 'disabled' : ''}}" bindtap="save">
    {{saving ? '保存中…' : '保存'}}
  </view>
</scroll-view>
```

- [ ] **Step 4: 创建 `contact-edit.wxss`**

```css
/* pages/contact-edit/contact-edit.wxss */
.page { padding-bottom: 60rpx; }

.section {
  background: #fff; margin: 24rpx 0; padding: 0 var(--spacing-page);
}
.section-title {
  font-size: 24rpx; color: var(--color-placeholder);
  padding: 24rpx 0 16rpx; text-transform: uppercase; letter-spacing: 2rpx;
}
.field { padding: 20rpx 0; border-bottom: 1rpx solid var(--color-border); }
.field.row { display: flex; align-items: center; gap: 16rpx; }
.label { font-size: 28rpx; color: var(--color-secondary); margin-bottom: 8rpx; display: block; }
.required { color: #ef4444; }
.input { font-size: 32rpx; color: var(--color-primary); width: 100%; }
.input.flex { flex: 1; }
.picker-val { font-size: 32rpx; color: var(--color-primary); padding: 8rpx 0; }

.tags { display: flex; flex-wrap: wrap; gap: 12rpx; padding: 12rpx 0; }
.tag {
  display: flex; align-items: center; gap: 8rpx;
  padding: 8rpx 20rpx; background: var(--color-bg);
  border-radius: 32rpx; font-size: 26rpx;
}
.tag-remove { color: var(--color-placeholder); }

.btn-sm {
  padding: 12rpx 28rpx; background: var(--color-accent); color: #fff;
  border-radius: 8rpx; font-size: 26rpx; flex-shrink: 0;
}
.btn-sm.danger { background: #ef4444; }
.btn-outline {
  margin: 20rpx 0; padding: 20rpx;
  border: 1rpx solid var(--color-border); border-radius: var(--radius-card);
  text-align: center; font-size: 28rpx; color: var(--color-accent);
}

.note-row { display: flex; align-items: center; gap: 12rpx; padding: 16rpx 0; border-bottom: 1rpx solid var(--color-border); }
.remove { color: var(--color-placeholder); font-size: 40rpx; padding: 0 8rpx; }

.important-date { border-bottom: 2rpx solid var(--color-bg); margin-bottom: 8rpx; }

.save-btn {
  margin: 48rpx var(--spacing-page) 32rpx;
  padding: 32rpx; background: var(--color-accent); color: #fff;
  border-radius: var(--radius-card); text-align: center;
  font-size: 32rpx; font-weight: 600;
}
.save-btn.disabled { opacity: 0.6; }
```

- [ ] **Step 5: 验证流程**

在开发者工具中：
1. 点击联系人列表右上角「＋」，进入新建页
2. 输入姓名「张三」，点击保存
3. 返回列表，确认「张三」出现在列表中
4. 点击「张三」→ 进入详情页（当前为空）→ 点右上角编辑 → 进入编辑页
5. 修改关系描述，保存后返回验证更新

- [ ] **Step 6: Commit**

```bash
git add pages/contact-edit/
git commit -m "feat: contact create/edit page with all fields"
```

---

## Task 6: 联系人详情页（基本信息 + 图片）

**Files:**
- Create: `pages/contact-detail/contact-detail.js`
- Create: `pages/contact-detail/contact-detail.json`
- Create: `pages/contact-detail/contact-detail.wxml`
- Create: `pages/contact-detail/contact-detail.wxss`

- [ ] **Step 1: 创建 `contact-detail.js`**

```js
// pages/contact-detail/contact-detail.js
const { contacts, interactions } = require('../../utils/db')
const { formatFuzzyDate } = require('../../utils/date')

Page({
  data: {
    contact: null,
    interactionList: [],
    loading: true
  },

  async onLoad(options) {
    this.contactId = options.id
    await this.loadData()
  },

  async onShow() {
    if (this.contactId) await this.loadData()
  },

  async loadData() {
    this.setData({ loading: true })
    const [cRes, iRes] = await Promise.all([
      contacts.get(this.contactId),
      interactions.listByContact(this.contactId)
    ])
    const c = cRes.data
    // 格式化日期用于展示
    if (c.birthday && c.birthday.date) {
      c.birthdayDisplay = formatFuzzyDate(c.birthday.date, c.birthday.isLunar)
    }
    ;(c.important_dates || []).forEach(d => {
      d.display = formatFuzzyDate(d.date, d.isLunar)
    })
    this.setData({ contact: c, interactionList: iRes.data, loading: false })
  },

  goEdit() {
    wx.navigateTo({ url: `/pages/contact-edit/contact-edit?id=${this.contactId}` })
  },

  addInteraction() {
    wx.navigateTo({ url: `/pages/interaction-edit/interaction-edit?contactId=${this.contactId}` })
  },

  previewPhoto(e) {
    const { src } = e.currentTarget.dataset
    const urls = this.data.contact.photos || []
    wx.previewImage({ current: src, urls: urls.length ? urls : [src] })
  },

  previewAvatar() {
    const url = this.data.contact.avatar
    if (url) wx.previewImage({ current: url, urls: [url] })
  },

  async uploadPhotos() {
    const res = await wx.chooseMedia({
      count: 9,
      mediaType: ['image'],
      sourceType: ['album', 'camera']
    })
    const tasks = res.tempFiles.map(f =>
      wx.cloud.uploadFile({
        cloudPath: `contacts/${this.contactId}/${Date.now()}_${Math.random().toString(36).slice(2)}.jpg`,
        filePath: f.tempFilePath
      })
    )
    wx.showLoading({ title: '上传中…' })
    try {
      const results = await Promise.all(tasks)
      const newFileIds = results.map(r => r.fileID)
      const current = this.data.contact.photos || []
      const merged = [...current, ...newFileIds]
      await contacts.update(this.contactId, { photos: merged })
      await this.loadData()
    } finally {
      wx.hideLoading()
    }
  },

  async longPressPhoto(e) {
    const { index } = e.currentTarget.dataset
    const photos = [...(this.data.contact.photos || [])]
    const actions = ['设为主头像', '删除']
    const res = await wx.showActionSheet({ itemList: actions })
    if (res.tapIndex === 0) {
      await contacts.update(this.contactId, { avatar: photos[index] })
    } else if (res.tapIndex === 1) {
      photos.splice(index, 1)
      await contacts.update(this.contactId, { photos })
    }
    await this.loadData()
  },

  formatDate(ts) {
    if (!ts) return ''
    const d = new Date(ts)
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
  }
})
```

- [ ] **Step 2: 创建 `contact-detail.json`**

```json
{
  "navigationBarTitleText": "联系人详情",
  "usingComponents": {}
}
```

- [ ] **Step 3: 创建 `contact-detail.wxml`**

```xml
<!-- pages/contact-detail/contact-detail.wxml -->
<view wx:if="{{loading}}" class="loading">加载中…</view>

<scroll-view wx:elif="{{contact}}" scroll-y class="page">
  <!-- 头部 -->
  <view class="hero">
    <view class="avatar-wrap {{contact.gender === 'male' ? 'male' : contact.gender === 'female' ? 'female' : ''}}" bindtap="previewAvatar">
      <image wx:if="{{contact.avatar}}" src="{{contact.avatar}}" mode="aspectFill" class="avatar-img" />
      <text wx:else class="avatar-text">{{contact.name.slice(0,1)}}</text>
    </view>
    <text class="hero-name">{{contact.name}}</text>
    <text class="hero-relation">{{contact.relationship}}</text>
    <view class="edit-btn" bindtap="goEdit">编辑</view>
  </view>

  <!-- 标签 -->
  <view class="section" wx:if="{{contact.tags.length}}">
    <scroll-view scroll-x class="tags">
      <view wx:for="{{contact.tags}}" wx:key="*this" class="tag">{{item}}</view>
    </scroll-view>
  </view>

  <!-- 基本信息 -->
  <view class="section">
    <view class="section-title">基本信息</view>
    <view class="row-item" wx:if="{{contact.birthdayDisplay}}">
      <text class="row-label">生日</text>
      <text class="row-val">{{contact.birthdayDisplay}}</text>
    </view>
    <view wx:for="{{contact.important_dates}}" wx:key="label" class="row-item">
      <text class="row-label">{{item.label}}</text>
      <text class="row-val">{{item.display}}</text>
    </view>
    <view wx:for="{{contact.notes}}" wx:key="key" class="row-item">
      <text class="row-label">{{item.key}}</text>
      <text class="row-val">{{item.value}}</text>
    </view>
  </view>

  <!-- 图片 -->
  <view class="section">
    <view class="section-title">图片</view>
    <view class="photo-grid">
      <view
        wx:for="{{contact.photos}}"
        wx:key="*this"
        class="photo-item"
        data-index="{{index}}"
        data-src="{{item}}"
        bindtap="previewPhoto"
        bindlongpress="longPressPhoto"
      >
        <image src="{{item}}" mode="aspectFill" class="photo-img" />
      </view>
      <view class="photo-add" bindtap="uploadPhotos">＋</view>
    </view>
  </view>

  <!-- 互动记录 -->
  <view class="section">
    <view class="section-title">互动记录</view>
    <view wx:if="{{interactionList.length === 0}}" class="empty-hint">暂无互动记录</view>
    <view wx:for="{{interactionList}}" wx:key="_id" class="timeline-item">
      <view class="timeline-dot"></view>
      <view class="timeline-body">
        <text class="timeline-date">{{formatDate(item.happened_at)}}</text>
        <text class="timeline-content">{{item.content}}</text>
      </view>
    </view>
    <view class="btn-outline" bindtap="addInteraction">＋ 添加互动记录</view>
  </view>
</scroll-view>
```

- [ ] **Step 4: 创建 `contact-detail.wxss`**

```css
/* pages/contact-detail/contact-detail.wxss */
.loading { display: flex; align-items: center; justify-content: center; height: 100vh; color: var(--color-placeholder); }

.page { padding-bottom: 60rpx; }

.hero {
  display: flex; flex-direction: column; align-items: center;
  padding: 60rpx var(--spacing-page) 40rpx;
  background: #fff; position: relative;
}
.avatar-wrap {
  width: 160rpx; height: 160rpx; border-radius: 50%;
  border: 6rpx solid var(--color-border);
  display: flex; align-items: center; justify-content: center;
  overflow: hidden; background: var(--color-bg);
}
.avatar-wrap.male { border-color: var(--color-male); }
.avatar-wrap.female { border-color: var(--color-female); }
.avatar-img { width: 100%; height: 100%; }
.avatar-text { font-size: 64rpx; font-weight: 700; }
.hero-name { font-size: 44rpx; font-weight: 700; margin-top: 24rpx; }
.hero-relation { font-size: 28rpx; color: var(--color-secondary); margin-top: 8rpx; }
.edit-btn {
  position: absolute; right: 32rpx; top: 32rpx;
  padding: 12rpx 28rpx; border: 1rpx solid var(--color-border);
  border-radius: 32rpx; font-size: 26rpx;
}

.section { background: #fff; margin-top: 20rpx; padding: 0 var(--spacing-page); }
.section-title { font-size: 24rpx; color: var(--color-placeholder); padding: 24rpx 0 12rpx; text-transform: uppercase; letter-spacing: 2rpx; }

.tags { display: flex; white-space: nowrap; padding: 16rpx 0; }
.tag { display: inline-flex; padding: 8rpx 20rpx; background: var(--color-bg); border-radius: 32rpx; font-size: 26rpx; margin-right: 12rpx; }

.row-item { display: flex; justify-content: space-between; padding: 20rpx 0; border-bottom: 1rpx solid var(--color-border); }
.row-label { font-size: 28rpx; color: var(--color-secondary); }
.row-val { font-size: 28rpx; color: var(--color-primary); max-width: 60%; text-align: right; }

.photo-grid { display: flex; flex-wrap: wrap; gap: 12rpx; padding: 16rpx 0; }
.photo-item { width: 200rpx; height: 200rpx; border-radius: var(--radius-card); overflow: hidden; }
.photo-img { width: 100%; height: 100%; }
.photo-add {
  width: 200rpx; height: 200rpx; border-radius: var(--radius-card);
  border: 2rpx dashed var(--color-border);
  display: flex; align-items: center; justify-content: center;
  font-size: 60rpx; color: var(--color-placeholder);
}

.empty-hint { padding: 20rpx 0; font-size: 28rpx; color: var(--color-placeholder); }
.timeline-item { display: flex; gap: 20rpx; padding: 20rpx 0; border-bottom: 1rpx solid var(--color-border); }
.timeline-dot { width: 16rpx; height: 16rpx; border-radius: 50%; background: var(--color-accent); margin-top: 10rpx; flex-shrink: 0; }
.timeline-body { flex: 1; }
.timeline-date { font-size: 24rpx; color: var(--color-placeholder); display: block; }
.timeline-content { font-size: 30rpx; margin-top: 8rpx; display: block; }

.btn-outline {
  margin: 20rpx 0; padding: 20rpx;
  border: 1rpx solid var(--color-border); border-radius: var(--radius-card);
  text-align: center; font-size: 28rpx; color: var(--color-accent);
}
```

- [ ] **Step 5: 验证**

从联系人列表点击进入详情页，确认：
- 头像、姓名、关系描述正确显示
- 编辑按钮跳转到编辑页
- 图片区「＋」可选图并上传

- [ ] **Step 6: Commit**

```bash
git add pages/contact-detail/
git commit -m "feat: contact detail page with photos, basic info, interaction timeline"
```

---

## Task 7: 互动记录编辑页 + syncLastInteraction 云函数

**Files:**
- Create: `pages/interaction-edit/interaction-edit.js`
- Create: `pages/interaction-edit/interaction-edit.json`
- Create: `pages/interaction-edit/interaction-edit.wxml`
- Create: `pages/interaction-edit/interaction-edit.wxss`
- Create: `cloudfunctions/syncLastInteraction/index.js`
- Create: `cloudfunctions/syncLastInteraction/package.json`

- [ ] **Step 1: 创建 `interaction-edit.js`**

```js
// pages/interaction-edit/interaction-edit.js
const { interactions } = require('../../utils/db')

Page({
  data: {
    contactId: '',
    content: '',
    happenedAt: '',
    saving: false
  },

  onLoad(options) {
    this.setData({ contactId: options.contactId })
    const today = new Date()
    const dateStr = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`
    this.setData({ happenedAt: dateStr })
  },

  onContentInput(e) {
    this.setData({ content: e.detail.value })
  },

  onDateChange(e) {
    this.setData({ happenedAt: e.detail.value })
  },

  async save() {
    const { contactId, content, happenedAt } = this.data
    if (!content.trim()) {
      wx.showToast({ title: '请输入内容', icon: 'none' })
      return
    }
    this.setData({ saving: true })
    try {
      await interactions.create({
        contact_id: contactId,
        content: content.trim(),
        happened_at: new Date(happenedAt)
      })
      // 触发云函数更新 last_interaction_at
      wx.cloud.callFunction({
        name: 'syncLastInteraction',
        data: { contactId, happenedAt }
      })
      wx.navigateBack()
    } catch (e) {
      wx.showToast({ title: '保存失败', icon: 'none' })
    } finally {
      this.setData({ saving: false })
    }
  }
})
```

- [ ] **Step 2: 创建 `interaction-edit.json`、`interaction-edit.wxml`、`interaction-edit.wxss`**

`interaction-edit.json`:
```json
{ "navigationBarTitleText": "添加互动记录" }
```

`interaction-edit.wxml`:
```xml
<view class="page">
  <view class="section">
    <view class="field">
      <text class="label">日期</text>
      <picker mode="date" value="{{happenedAt}}" bindchange="onDateChange">
        <view class="picker-val">{{happenedAt}}</view>
      </picker>
    </view>
    <view class="field">
      <text class="label">内容</text>
      <textarea
        class="textarea"
        placeholder="记录这次互动的内容…"
        value="{{content}}"
        bindinput="onContentInput"
        auto-height
      />
    </view>
  </view>
  <view class="save-btn {{saving ? 'disabled' : ''}}" bindtap="save">
    {{saving ? '保存中…' : '保存'}}
  </view>
</view>
```

`interaction-edit.wxss`:
```css
.page { padding: var(--spacing-page); }
.section { background: #fff; border-radius: var(--radius-card); padding: 0 var(--spacing-page); }
.field { padding: 24rpx 0; border-bottom: 1rpx solid var(--color-border); }
.label { font-size: 26rpx; color: var(--color-secondary); display: block; margin-bottom: 12rpx; }
.picker-val { font-size: 32rpx; }
.textarea { font-size: 32rpx; width: 100%; min-height: 200rpx; }
.save-btn {
  margin-top: 40rpx; padding: 32rpx; background: var(--color-accent);
  color: #fff; border-radius: var(--radius-card); text-align: center;
  font-size: 32rpx; font-weight: 600;
}
.save-btn.disabled { opacity: 0.6; }
```

- [ ] **Step 3: 创建 `cloudfunctions/syncLastInteraction/package.json`**

```json
{
  "name": "syncLastInteraction",
  "version": "1.0.0",
  "main": "index.js"
}
```

- [ ] **Step 4: 创建 `cloudfunctions/syncLastInteraction/index.js`**

```js
// cloudfunctions/syncLastInteraction/index.js
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event) => {
  const { contactId, happenedAt } = event
  const date = new Date(happenedAt)

  // 查当前记录的 last_interaction_at，只在更新的时候写入
  const doc = await db.collection('contacts').doc(contactId).get()
  const current = doc.data.last_interaction_at
  if (!current || date > new Date(current)) {
    await db.collection('contacts').doc(contactId).update({
      data: { last_interaction_at: date }
    })
  }
  return { updated: true }
}
```

- [ ] **Step 5: 在开发者工具中上传并部署 `syncLastInteraction` 云函数**

右键点击 `cloudfunctions/syncLastInteraction` → 「上传并部署：云端安装依赖」

- [ ] **Step 6: 验证**

进入联系人详情 → 「添加互动记录」→ 输入内容并保存 → 返回详情页确认时间线出现该记录。在云开发控制台检查 `contacts` 文档的 `last_interaction_at` 已更新。

- [ ] **Step 7: Commit**

```bash
git add pages/interaction-edit/ cloudfunctions/syncLastInteraction/
git commit -m "feat: interaction edit page and syncLastInteraction cloud function"
```

---

## Task 8: 联系人间关系管理（relationships）

**Files:**
- Modify: `pages/contact-detail/contact-detail.js`
- Modify: `pages/contact-detail/contact-detail.wxml`
- Modify: `pages/contact-detail/contact-detail.wxss`
- Create: `cloudfunctions/getDescendants/index.js`
- Create: `cloudfunctions/getDescendants/package.json`

- [ ] **Step 1: 创建 `getDescendants` 云函数**

`cloudfunctions/getDescendants/package.json`:
```json
{ "name": "getDescendants", "version": "1.0.0", "main": "index.js" }
```

`cloudfunctions/getDescendants/index.js`:
```js
// cloudfunctions/getDescendants/index.js
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

async function fetchChildren(parentId, depth = 0) {
  if (depth > 10) return []  // 防止无限递归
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
  const descendants = await fetchChildren(contactId)
  return { descendants }
}
```

- [ ] **Step 2: 部署 `getDescendants` 云函数**

右键 `cloudfunctions/getDescendants` → 「上传并部署：云端安装依赖」

- [ ] **Step 3: 在 `contact-detail.js` 中增加关系区块逻辑**

在 `loadData()` 方法中补充：

```js
async loadData() {
  this.setData({ loading: true })
  const [cRes, iRes, relRes, descRes] = await Promise.all([
    contacts.get(this.contactId),
    interactions.listByContact(this.contactId),
    relationships.listByContact(this.contactId),
    wx.cloud.callFunction({ name: 'getDescendants', data: { contactId: this.contactId } })
  ])
  const c = cRes.data

  // 格式化日期
  if (c.birthday && c.birthday.date) {
    c.birthdayDisplay = formatFuzzyDate(c.birthday.date, c.birthday.isLunar)
  }
  ;(c.important_dates || []).forEach(d => { d.display = formatFuzzyDate(d.date, d.isLunar) })

  // 解析关系
  const rels = relRes
  const parentRels = rels.filter(r =>
    (r.from_id === this.contactId && ['父亲','母亲'].includes(r.label)) ||
    (r.to_id === this.contactId && ['父亲','母亲'].includes(r.label))
  )
  // 获取兄弟姐妹（同 parent_id）
  let siblings = []
  if (c.parent_id) {
    const sibRes = await contacts.getChildren(c.parent_id)
    siblings = sibRes.data.filter(s => s._id !== this.contactId)
  }

  // 获取父母联系人详情
  const parentContactIds = parentRels.map(r => r.from_id === this.contactId ? r.to_id : r.from_id)
  const parentDetails = await Promise.all(parentContactIds.map(id => contacts.get(id)))

  this.setData({
    contact: c,
    interactionList: iRes.data,
    parents: parentDetails.map(r => r.data),
    siblings,
    descendants: descRes.result.descendants,
    relationships: rels.filter(r => !['父亲','母亲'].includes(r.label)),
    loading: false
  })
},
```

同时在 `data` 中初始化新字段：
```js
data: {
  contact: null,
  interactionList: [],
  parents: [],
  siblings: [],
  descendants: [],
  relationships: [],
  loading: true
}
```

- [ ] **Step 4: 在 `contact-detail.wxml` 中添加「家庭关系」区块**

在互动记录区块之前插入：

```xml
<!-- 家庭关系 -->
<view class="section" wx:if="{{parents.length || siblings.length || descendants.length}}">
  <view class="section-title">家庭关系</view>

  <view wx:if="{{parents.length}}">
    <text class="sub-title">父母</text>
    <view wx:for="{{parents}}" wx:key="_id" class="relation-item">
      <view class="mini-avatar {{item.gender === 'male' ? 'male' : item.gender === 'female' ? 'female' : ''}}">
        <image wx:if="{{item.avatar}}" src="{{item.avatar}}" mode="aspectFill" />
        <text wx:else>{{item.name.slice(0,1)}}</text>
      </view>
      <text class="relation-name">{{item.name}}</text>
      <text class="relation-gender">{{item.gender === 'male' ? '♂' : item.gender === 'female' ? '♀' : ''}}</text>
    </view>
  </view>

  <view wx:if="{{siblings.length}}">
    <text class="sub-title">兄弟姐妹</text>
    <view wx:for="{{siblings}}" wx:key="_id" class="relation-item">
      <view class="mini-avatar {{item.gender === 'male' ? 'male' : item.gender === 'female' ? 'female' : ''}}">
        <image wx:if="{{item.avatar}}" src="{{item.avatar}}" mode="aspectFill" />
        <text wx:else>{{item.name.slice(0,1)}}</text>
      </view>
      <text class="relation-name">{{item.name}}</text>
      <text class="relation-gender">{{item.gender === 'male' ? '♂' : item.gender === 'female' ? '♀' : ''}}</text>
      <text class="relation-order" wx:if="{{item.birth_order}}">排行第{{item.birth_order}}</text>
    </view>
  </view>

  <view wx:if="{{descendants.length}}">
    <text class="sub-title">后代</text>
    <view wx:for="{{descendants}}" wx:key="_id">
      <view class="relation-item" style="padding-left: {{item.depth * 32}}rpx">
        <view class="mini-avatar {{item.gender === 'male' ? 'male' : item.gender === 'female' ? 'female' : ''}}">
          <image wx:if="{{item.avatar}}" src="{{item.avatar}}" mode="aspectFill" />
          <text wx:else>{{item.name.slice(0,1)}}</text>
        </view>
        <text class="relation-name">{{item.name}}</text>
        <text class="relation-gender">{{item.gender === 'male' ? '♂' : item.gender === 'female' ? '♀' : ''}}</text>
      </view>
    </view>
  </view>
</view>
```

- [ ] **Step 5: 在 `contact-detail.wxss` 中添加样式**

```css
.sub-title { font-size: 26rpx; color: var(--color-secondary); padding: 16rpx 0 8rpx; display: block; }
.relation-item { display: flex; align-items: center; gap: 16rpx; padding: 16rpx 0; border-bottom: 1rpx solid var(--color-border); }
.mini-avatar {
  width: 64rpx; height: 64rpx; border-radius: 50%; flex-shrink: 0;
  border: 3rpx solid var(--color-border);
  display: flex; align-items: center; justify-content: center;
  font-size: 24rpx; overflow: hidden; background: var(--color-bg);
}
.mini-avatar.male { border-color: var(--color-male); }
.mini-avatar.female { border-color: var(--color-female); }
.mini-avatar image { width: 100%; height: 100%; }
.relation-name { font-size: 28rpx; flex: 1; }
.relation-gender { font-size: 28rpx; }
.relation-order { font-size: 24rpx; color: var(--color-placeholder); }
```

- [ ] **Step 6: 验证**

创建 3 个联系人 A（父亲）、B（子，parent_id=A）、C（子，parent_id=A）。在 A 和 B 之间添加 relationships（父亲）。进入 B 的详情页，验证父母显示 A，兄弟姐妹显示 C。

- [ ] **Step 7: Commit**

```bash
git add pages/contact-detail/ cloudfunctions/getDescendants/
git commit -m "feat: family relations section with parents, siblings, descendants"
```

---

## Task 9: 关系图（Canvas 树形图）

**Files:**
- Create: `utils/graph-renderer.js`
- Modify: `pages/graph/graph.js`
- Modify: `pages/graph/graph.wxml`
- Modify: `pages/graph/graph.wxss`
- Modify: `pages/graph/graph.json`

- [ ] **Step 1: 创建 `utils/graph-renderer.js`（RT布局 + Canvas绘制）**

```js
// utils/graph-renderer.js

const NODE_RADIUS = 36       // rpx → px 在外部转换
const NODE_V_GAP = 120       // 层级间垂直距离（px）
const NODE_H_GAP = 90        // 兄弟节点间水平距离（px）

/**
 * 构建树结构
 * @param {Array} contactList - 所有联系人
 * @returns {Object} 根节点（虚拟"我"节点）
 */
function buildTree(contactList) {
  const map = {}
  contactList.forEach(c => { map[c._id] = { ...c, children: [] } })

  const roots = []
  contactList.forEach(c => {
    if (c.parent_id && map[c.parent_id]) {
      map[c.parent_id].children.push(map[c._id])
    } else {
      roots.push(map[c._id])
    }
  })

  // 对每层按 birth_order 排序
  function sortChildren(node) {
    node.children.sort((a, b) => (a.birth_order || 999) - (b.birth_order || 999))
    node.children.forEach(sortChildren)
  }

  const virtualRoot = {
    _id: '__root__',
    name: '我',
    gender: 'unknown',
    avatar: '',
    isRoot: true,
    children: roots
  }
  sortChildren(virtualRoot)
  return virtualRoot
}

/**
 * Reingold-Tilford 树布局
 * 第一遍（后序）：计算初始 x 和子树偏移
 * 第二遍（前序）：修正绝对 x 坐标
 */
function layoutTree(root) {
  let nodeCount = 0

  function firstWalk(node, depth) {
    node.depth = depth
    if (node.children.length === 0) {
      node.x = nodeCount * NODE_H_GAP
      nodeCount++
    } else {
      node.children.forEach(c => firstWalk(c, depth + 1))
      const leftmost = node.children[0].x
      const rightmost = node.children[node.children.length - 1].x
      node.x = (leftmost + rightmost) / 2
    }
    node.y = depth * NODE_V_GAP
  }

  firstWalk(root, 0)
  return root
}

/**
 * 收集所有节点为平铺数组
 */
function flattenTree(root) {
  const nodes = []
  function walk(node) {
    nodes.push(node)
    node.children.forEach(walk)
  }
  walk(root)
  return nodes
}

/**
 * 在 Canvas 上绘制树形图
 * @param {CanvasRenderingContext2D} ctx
 * @param {Object} root - 已布局的树根节点
 * @param {Object} options - { scale, offsetX, offsetY, r, avatarCache }
 */
function draw(ctx, root, options) {
  const { scale = 1, offsetX = 0, offsetY = 60, r = NODE_RADIUS, avatarCache = {} } = options
  const nodes = flattenTree(root)
  ctx.clearRect(0, 0, 9999, 9999)

  // 画连线
  ctx.strokeStyle = '#e0e0e0'
  ctx.lineWidth = 2
  nodes.forEach(node => {
    node.children.forEach(child => {
      const px = node.x * scale + offsetX
      const py = node.y * scale + offsetY
      const cx = child.x * scale + offsetX
      const cy = child.y * scale + offsetY
      const midY = (py + cy) / 2
      ctx.beginPath()
      ctx.moveTo(px, py + r * scale)
      ctx.lineTo(px, midY)
      ctx.lineTo(cx, midY)
      ctx.lineTo(cx, cy - r * scale)
      ctx.stroke()
    })
  })

  // 画节点
  nodes.forEach(node => {
    const cx = node.x * scale + offsetX
    const cy = node.y * scale + offsetY
    const nr = r * scale

    // 圆形背景
    ctx.beginPath()
    ctx.arc(cx, cy, nr, 0, Math.PI * 2)
    ctx.fillStyle = node.isRoot ? '#2563eb' : '#ffffff'
    ctx.fill()

    // 边框（性别颜色）
    ctx.beginPath()
    ctx.arc(cx, cy, nr, 0, Math.PI * 2)
    ctx.strokeStyle = node.isRoot
      ? '#1d4ed8'
      : node.gender === 'male' ? '#3b82f6'
      : node.gender === 'female' ? '#ec4899'
      : '#e0e0e0'
    ctx.lineWidth = 3
    ctx.stroke()

    // 头像或文字
    if (avatarCache[node._id]) {
      ctx.save()
      ctx.beginPath()
      ctx.arc(cx, cy, nr - 3, 0, Math.PI * 2)
      ctx.clip()
      ctx.drawImage(avatarCache[node._id], cx - nr + 3, cy - nr + 3, (nr - 3) * 2, (nr - 3) * 2)
      ctx.restore()
    } else {
      ctx.fillStyle = node.isRoot ? '#ffffff' : '#1a1a1a'
      ctx.font = `${Math.max(12, nr * 0.6)}px PingFang SC`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(node.name ? node.name.slice(0, 1) : '?', cx, cy)
    }

    // 名字标签
    ctx.fillStyle = '#1a1a1a'
    ctx.font = `${Math.max(10, 13 * scale)}px PingFang SC`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.fillText(node.name || '我', cx, cy + nr + 6)
  })
}

module.exports = { buildTree, layoutTree, flattenTree, draw }
```

- [ ] **Step 2: 实现 `graph.js`**

```js
// pages/graph/graph.js
const { contacts } = require('../../utils/db')
const { buildTree, layoutTree, flattenTree, draw } = require('../../utils/graph-renderer')

Page({
  data: {
    loading: true,
    selectedContact: null,
    showCard: false
  },

  _canvas: null,
  _ctx: null,
  _root: null,
  _nodes: [],
  _scale: 1,
  _offsetX: 0,
  _offsetY: 80,
  _lastDistance: 0,
  _lastX: 0,
  _lastY: 0,

  async onLoad() {
    const res = await contacts.list()
    const root = buildTree(res.data)
    layoutTree(root)
    this._root = root
    this._nodes = flattenTree(root)
    this.setData({ loading: false })
    // 等 Canvas 渲染完毕
    setTimeout(() => this.initCanvas(), 100)
  },

  initCanvas() {
    const query = wx.createSelectorQuery()
    query.select('#graph-canvas')
      .fields({ node: true, size: true })
      .exec(res => {
        const canvas = res[0].node
        const ctx = canvas.getContext('2d')
        const dpr = wx.getWindowInfo().pixelRatio
        canvas.width = res[0].width * dpr
        canvas.height = res[0].height * dpr
        ctx.scale(dpr, dpr)
        this._canvas = canvas
        this._ctx = ctx
        this._canvasWidth = res[0].width
        this._canvasHeight = res[0].height
        // 初始居中
        this._offsetX = this._canvasWidth / 2
        this.redraw()
      })
  },

  redraw() {
    if (!this._ctx || !this._root) return
    draw(this._ctx, this._root, {
      scale: this._scale,
      offsetX: this._offsetX,
      offsetY: this._offsetY,
      r: 36
    })
  },

  onTouchStart(e) {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX
      const dy = e.touches[0].clientY - e.touches[1].clientY
      this._lastDistance = Math.sqrt(dx*dx + dy*dy)
    } else {
      this._lastX = e.touches[0].clientX
      this._lastY = e.touches[0].clientY
    }
  },

  onTouchMove(e) {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX
      const dy = e.touches[0].clientY - e.touches[1].clientY
      const dist = Math.sqrt(dx*dx + dy*dy)
      const ratio = dist / this._lastDistance
      this._scale = Math.min(2, Math.max(0.3, this._scale * ratio))
      this._lastDistance = dist
    } else {
      const moveX = e.touches[0].clientX - this._lastX
      const moveY = e.touches[0].clientY - this._lastY
      this._offsetX += moveX
      this._offsetY += moveY
      this._lastX = e.touches[0].clientX
      this._lastY = e.touches[0].clientY
    }
    this.redraw()
  },

  onTouchEnd(e) {
    // 单击节点检测（touchStart→touchEnd 位移 < 10px）
    if (e.changedTouches.length === 1) {
      const tx = e.changedTouches[0].clientX
      const ty = e.changedTouches[0].clientY
      if (Math.abs(tx - this._lastX) < 10 && Math.abs(ty - this._lastY) < 10) {
        this.hitTest(tx, ty)
      }
    }
  },

  hitTest(tx, ty) {
    const r = 36 * this._scale
    for (const node of this._nodes) {
      const cx = node.x * this._scale + this._offsetX
      const cy = node.y * this._scale + this._offsetY
      const dist = Math.sqrt((tx - cx) ** 2 + (ty - cy) ** 2)
      if (dist <= r) {
        if (!node.isRoot) {
          this.setData({ selectedContact: node, showCard: true })
        }
        return
      }
    }
    this.setData({ showCard: false })
  },

  closeCard() {
    this.setData({ showCard: false })
  },

  goDetail() {
    const id = this.data.selectedContact._id
    this.setData({ showCard: false })
    wx.navigateTo({ url: `/pages/contact-detail/contact-detail?id=${id}` })
  }
})
```

- [ ] **Step 3: 实现 `graph.wxml`**

```xml
<!-- pages/graph/graph.wxml -->
<view class="page">
  <view wx:if="{{loading}}" class="loading">加载中…</view>

  <view wx:else class="canvas-wrap"
    bindtouchstart="onTouchStart"
    bindtouchmove="onTouchMove"
    bindtouchend="onTouchEnd"
  >
    <canvas type="2d" id="graph-canvas" class="canvas" />
  </view>

  <!-- 节点简卡 -->
  <view wx:if="{{showCard}}" class="card-mask" bindtap="closeCard">
    <view class="card" catchtap="">
      <view class="card-avatar {{selectedContact.gender === 'male' ? 'male' : selectedContact.gender === 'female' ? 'female' : ''}}">
        <text>{{selectedContact.name.slice(0,1)}}</text>
      </view>
      <view class="card-info">
        <text class="card-name">{{selectedContact.name}}</text>
        <text class="card-relation">{{selectedContact.relationship}}</text>
      </view>
      <view class="card-btn" bindtap="goDetail">查看详情 ›</view>
    </view>
  </view>
</view>
```

- [ ] **Step 4: 实现 `graph.wxss`**

```css
/* pages/graph/graph.wxss */
.page { width: 100vw; height: 100vh; position: relative; overflow: hidden; background: var(--color-bg); }
.loading { display: flex; align-items: center; justify-content: center; height: 100vh; color: var(--color-placeholder); }
.canvas-wrap { width: 100%; height: 100%; }
.canvas { width: 100%; height: 100%; }

.card-mask {
  position: fixed; bottom: 0; left: 0; right: 0; top: 0;
  display: flex; align-items: flex-end;
}
.card {
  width: 100%; background: #fff; border-radius: 24rpx 24rpx 0 0;
  padding: 40rpx var(--spacing-page);
  display: flex; align-items: center; gap: 24rpx;
}
.card-avatar {
  width: 96rpx; height: 96rpx; border-radius: 50%;
  border: 4rpx solid var(--color-border);
  display: flex; align-items: center; justify-content: center;
  font-size: 40rpx; font-weight: 700; flex-shrink: 0;
}
.card-avatar.male { border-color: var(--color-male); }
.card-avatar.female { border-color: var(--color-female); }
.card-info { flex: 1; }
.card-name { font-size: 34rpx; font-weight: 700; display: block; }
.card-relation { font-size: 26rpx; color: var(--color-secondary); margin-top: 4rpx; display: block; }
.card-btn { font-size: 28rpx; color: var(--color-accent); }
```

- [ ] **Step 5: 修改 `graph.json`**

```json
{ "navigationBarTitleText": "关系图" }
```

- [ ] **Step 6: 验证**

在开发者工具中进入「关系图」Tab：
1. 确认树形图正确渲染，节点圆圈 + 姓名标签 + 连线均显示
2. 双指缩放（模拟器可用鼠标中键）和单指平移正常工作
3. 单击节点弹出简卡，点击「查看详情」跳转详情页

- [ ] **Step 7: Commit**

```bash
git add utils/graph-renderer.js pages/graph/
git commit -m "feat: canvas tree graph with RT layout, pinch-zoom, tap-to-preview"
```

---

## Task 10: 首页（养护提醒 + 即将到来）

**Files:**
- Modify: `pages/home/home.js`
- Modify: `pages/home/home.wxml`
- Modify: `pages/home/home.wxss`
- Modify: `pages/home/home.json`

- [ ] **Step 1: 实现 `home.js`**

```js
// pages/home/home.js
const { contacts } = require('../../utils/db')
const { getCareReminders, getUpcomingReminders } = require('../../utils/date')

Page({
  data: {
    careList: [],
    upcomingList: [],
    loading: true
  },

  async onShow() {
    this.setData({ loading: true })
    const res = await contacts.list()
    const all = res.data
    const careList = getCareReminders(all)
    const upcomingList = getUpcomingReminders(all, 30)
    this.setData({ careList, upcomingList, loading: false })
  },

  goDetail(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({ url: `/pages/contact-detail/contact-detail?id=${id}` })
  },

  addInteraction(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({ url: `/pages/interaction-edit/interaction-edit?contactId=${id}` })
  }
})
```

- [ ] **Step 2: 实现 `home.wxml`**

```xml
<!-- pages/home/home.wxml -->
<scroll-view scroll-y class="page">
  <view class="header">
    <text class="title">关系</text>
  </view>

  <view wx:if="{{loading}}" class="loading">加载中…</view>

  <view wx:else>
    <!-- 养护提醒 -->
    <view class="section" wx:if="{{careList.length}}">
      <view class="section-title">待维护</view>
      <view
        wx:for="{{careList}}"
        wx:key="contact._id"
        class="care-item"
      >
        <view
          class="avatar-sm {{item.contact.gender === 'male' ? 'male' : item.contact.gender === 'female' ? 'female' : ''}}"
          data-id="{{item.contact._id}}"
          bindtap="goDetail"
        >
          <image wx:if="{{item.contact.avatar}}" src="{{item.contact.avatar}}" mode="aspectFill" />
          <text wx:else>{{item.contact.name.slice(0,1)}}</text>
        </view>
        <view class="care-info" data-id="{{item.contact._id}}" bindtap="goDetail">
          <text class="care-name">{{item.contact.name}}</text>
          <text class="care-hint">已 {{item.overdueDays + item.contact.care_interval_days}} 天未联系</text>
        </view>
        <view class="care-action" data-id="{{item.contact._id}}" bindtap="addInteraction">
          记录互动
        </view>
      </view>
    </view>

    <!-- 即将到来 -->
    <view class="section" wx:if="{{upcomingList.length}}">
      <view class="section-title">即将到来</view>
      <view
        wx:for="{{upcomingList}}"
        wx:key="index"
        class="upcoming-item"
        data-id="{{item.contact._id}}"
        bindtap="goDetail"
      >
        <view class="avatar-sm {{item.contact.gender === 'male' ? 'male' : item.contact.gender === 'female' ? 'female' : ''}}">
          <image wx:if="{{item.contact.avatar}}" src="{{item.contact.avatar}}" mode="aspectFill" />
          <text wx:else>{{item.contact.name.slice(0,1)}}</text>
        </view>
        <view class="upcoming-info">
          <text class="upcoming-name">{{item.contact.name}}</text>
          <text class="upcoming-label">{{item.label}}</text>
        </view>
        <text class="upcoming-days">{{item.daysLeft === 0 ? '今天' : '还有 ' + item.daysLeft + ' 天'}}</text>
      </view>
    </view>

    <!-- 全空状态 -->
    <view class="empty" wx:if="{{!careList.length && !upcomingList.length}}">
      <text>暂无提醒</text>
      <text class="empty-hint">在联系人中设置养护提醒或生日，即可在这里看到</text>
    </view>
  </view>
</scroll-view>
```

- [ ] **Step 3: 实现 `home.wxss`**

```css
/* pages/home/home.wxss */
.page { min-height: 100vh; }
.header { padding: 60rpx var(--spacing-page) 32rpx; background: #fff; }
.title { font-size: 48rpx; font-weight: 800; }
.loading { display: flex; align-items: center; justify-content: center; padding: 100rpx; color: var(--color-placeholder); }

.section { background: #fff; margin-top: 20rpx; }
.section-title { font-size: 24rpx; color: var(--color-placeholder); padding: 24rpx var(--spacing-page) 12rpx; text-transform: uppercase; letter-spacing: 2rpx; }

.avatar-sm {
  width: 80rpx; height: 80rpx; border-radius: 50%; flex-shrink: 0;
  border: 3rpx solid var(--color-border);
  display: flex; align-items: center; justify-content: center;
  font-size: 32rpx; font-weight: 600; overflow: hidden; background: var(--color-bg);
}
.avatar-sm.male { border-color: var(--color-male); }
.avatar-sm.female { border-color: var(--color-female); }
.avatar-sm image { width: 100%; height: 100%; }

.care-item { display: flex; align-items: center; gap: 20rpx; padding: 20rpx var(--spacing-page); border-bottom: 1rpx solid var(--color-border); }
.care-info { flex: 1; }
.care-name { font-size: 30rpx; font-weight: 600; display: block; }
.care-hint { font-size: 24rpx; color: #ef4444; margin-top: 4rpx; display: block; }
.care-action { padding: 12rpx 24rpx; background: var(--color-accent); color: #fff; border-radius: 32rpx; font-size: 24rpx; flex-shrink: 0; }

.upcoming-item { display: flex; align-items: center; gap: 20rpx; padding: 20rpx var(--spacing-page); border-bottom: 1rpx solid var(--color-border); }
.upcoming-info { flex: 1; }
.upcoming-name { font-size: 30rpx; font-weight: 600; display: block; }
.upcoming-label { font-size: 24rpx; color: var(--color-secondary); margin-top: 4rpx; display: block; }
.upcoming-days { font-size: 26rpx; color: var(--color-accent); flex-shrink: 0; }

.empty { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 120rpx var(--spacing-page); gap: 20rpx; }
.empty text { font-size: 32rpx; color: var(--color-secondary); }
.empty-hint { font-size: 26rpx; color: var(--color-placeholder); text-align: center; }
```

- [ ] **Step 4: 修改 `home.json`**

```json
{ "navigationBarTitleText": "关系" }
```

- [ ] **Step 5: 验证**

1. 为联系人设置养护间隔为 7 天，将 `last_interaction_at` 在云数据库中手动设为 8 天前
2. 刷新首页，确认「待维护」区块出现该联系人
3. 为联系人设置 3 天后的生日（月日为今日+3），确认「即将到来」出现

- [ ] **Step 6: Commit**

```bash
git add pages/home/
git commit -m "feat: home page with care reminders and upcoming birthdays"
```

---

## Task 11: 全景搜索

**Files:**
- Create: `cloudfunctions/search/index.js`
- Create: `cloudfunctions/search/package.json`
- Modify: `pages/search/search.js`
- Modify: `pages/search/search.wxml`
- Modify: `pages/search/search.wxss`
- Modify: `pages/search/search.json`

- [ ] **Step 1: 创建 `cloudfunctions/search/package.json`**

```json
{ "name": "search", "version": "1.0.0", "main": "index.js" }
```

- [ ] **Step 2: 创建 `cloudfunctions/search/index.js`**

```js
// cloudfunctions/search/index.js
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event) => {
  const { keyword, openid, skip = 0, limit = 20 } = event
  if (!keyword || keyword.trim().length === 0) return { contacts: [], total: 0 }

  const reg = db.RegExp({ regexp: keyword.trim(), options: 'i' })

  // 搜索 contacts：name、tags、notes.value
  const contactsRes = await db.collection('contacts')
    .where({
      _openid: openid,
      $or: [
        { name: reg },
        { tags: reg },
        { 'notes.value': reg }
      ]
    })
    .skip(skip)
    .limit(limit)
    .get()

  // 搜索 interactions：content
  const interRes = await db.collection('interactions')
    .where({ _openid: openid, content: reg })
    .limit(50)
    .get()

  // 按 contact_id 聚合互动结果，合并到联系人
  const hitContactIds = [...new Set(interRes.data.map(i => i.contact_id))]
  const existingIds = new Set(contactsRes.data.map(c => c._id))
  const extraIds = hitContactIds.filter(id => !existingIds.has(id))

  let extraContacts = []
  if (extraIds.length > 0) {
    // 批量获取命中互动的联系人（云数据库单次 in 最多 100 条）
    const extraRes = await db.collection('contacts')
      .where({ _id: db.command.in(extraIds), _openid: openid })
      .get()
    extraContacts = extraRes.data
  }

  const combined = [...contactsRes.data, ...extraContacts]

  // 构建 snippets（命中摘要）
  const interByContact = {}
  interRes.data.forEach(i => {
    if (!interByContact[i.contact_id]) interByContact[i.contact_id] = []
    interByContact[i.contact_id].push(i.content)
  })

  combined.forEach(c => {
    c._matchedInteractions = (interByContact[c._id] || []).slice(0, 2)
  })

  return { contacts: combined.slice(0, limit) }
}
```

- [ ] **Step 3: 部署 `search` 云函数**

右键 `cloudfunctions/search` → 「上传并部署：云端安装依赖」

- [ ] **Step 4: 实现 `search.js`**

```js
// pages/search/search.js
Page({
  data: {
    keyword: '',
    results: [],
    recentIds: [],
    loading: false,
    empty: false
  },

  _timer: null,

  onInput(e) {
    const keyword = e.detail.value
    this.setData({ keyword })
    clearTimeout(this._timer)
    if (!keyword.trim()) {
      this.setData({ results: [], empty: false })
      return
    }
    this._timer = setTimeout(() => this.doSearch(keyword), 300)
  },

  async doSearch(keyword) {
    this.setData({ loading: true, empty: false })
    const info = wx.getStorageSync('openid') || ''
    const res = await wx.cloud.callFunction({
      name: 'search',
      data: { keyword, openid: info }
    })
    const contacts = res.result.contacts || []
    this.setData({
      results: contacts,
      loading: false,
      empty: contacts.length === 0
    })
  },

  goDetail(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({ url: `/pages/contact-detail/contact-detail?id=${id}` })
  },

  highlight(text, keyword) {
    if (!text || !keyword) return text
    return text.replace(new RegExp(keyword, 'gi'), `**$&**`)
  }
})
```

- [ ] **Step 5: 实现 `search.wxml`**

```xml
<!-- pages/search/search.wxml -->
<view class="page">
  <view class="search-bar">
    <input
      class="search-input"
      placeholder="搜索姓名、标签、备注、互动记录…"
      value="{{keyword}}"
      bindinput="onInput"
      focus
    />
  </view>

  <view wx:if="{{loading}}" class="loading">搜索中…</view>

  <scroll-view wx:elif="{{results.length}}" scroll-y class="list">
    <view
      wx:for="{{results}}"
      wx:key="_id"
      class="item"
      data-id="{{item._id}}"
      bindtap="goDetail"
    >
      <view class="avatar {{item.gender === 'male' ? 'male' : item.gender === 'female' ? 'female' : ''}}">
        <image wx:if="{{item.avatar}}" src="{{item.avatar}}" mode="aspectFill" />
        <text wx:else>{{item.name.slice(0,1)}}</text>
      </view>
      <view class="info">
        <text class="name">{{item.name}}</text>
        <text class="relation">{{item.relationship}}</text>
        <view wx:if="{{item._matchedInteractions.length}}" class="snippet">
          <text wx:for="{{item._matchedInteractions}}" wx:key="*this" class="snippet-line">「{{item}}」</text>
        </view>
      </view>
    </view>
  </scroll-view>

  <view wx:elif="{{empty}}" class="empty">未找到匹配的联系人</view>

  <view wx:elif="{{!keyword}}" class="hint">输入关键词开始搜索</view>
</view>
```

- [ ] **Step 6: 实现 `search.wxss`**

```css
/* pages/search/search.wxss */
.page { display: flex; flex-direction: column; height: 100vh; }

.search-bar { padding: 20rpx var(--spacing-page); background: #fff; }
.search-input {
  background: var(--color-bg); border-radius: 48rpx;
  padding: 20rpx 32rpx; font-size: 30rpx; width: 100%;
}

.loading, .empty, .hint { flex: 1; display: flex; align-items: center; justify-content: center; color: var(--color-placeholder); font-size: 28rpx; }

.list { flex: 1; }
.item { display: flex; gap: 20rpx; padding: 20rpx var(--spacing-page); border-bottom: 1rpx solid var(--color-border); background: #fff; align-items: flex-start; }

.avatar {
  width: 80rpx; height: 80rpx; border-radius: 50%; flex-shrink: 0;
  border: 3rpx solid var(--color-border);
  display: flex; align-items: center; justify-content: center;
  font-size: 32rpx; font-weight: 600; overflow: hidden; background: var(--color-bg);
}
.avatar.male { border-color: var(--color-male); }
.avatar.female { border-color: var(--color-female); }
.avatar image { width: 100%; height: 100%; }

.info { flex: 1; }
.name { font-size: 30rpx; font-weight: 600; display: block; }
.relation { font-size: 26rpx; color: var(--color-secondary); margin-top: 4rpx; display: block; }
.snippet { margin-top: 8rpx; }
.snippet-line { font-size: 24rpx; color: var(--color-placeholder); display: block; }
```

- [ ] **Step 7: 修改 `search.json`**

```json
{ "navigationBarTitleText": "搜索" }
```

- [ ] **Step 8: 验证**

1. 进入搜索 Tab，输入已存在联系人的姓名，确认搜索结果显示
2. 输入一个联系人的互动记录内容关键词，确认该联系人出现在结果中
3. 输入不存在的词，确认显示「未找到匹配的联系人」

- [ ] **Step 9: Commit**

```bash
git add pages/search/ cloudfunctions/search/
git commit -m "feat: panoramic search with cloud function across contacts and interactions"
```

---

## Task 12: 收尾与端到端验证

**Files:**
- Modify: `app.js`（获取 openid 并缓存）

- [ ] **Step 1: 在 `app.js` 中缓存 openid（供搜索云函数使用）**

```js
// app.js
App({
  async onLaunch() {
    wx.cloud.init({
      env: 'YOUR_CLOUD_ENV_ID',
      traceUser: true
    })
    // 获取并缓存 openid
    try {
      const res = await wx.cloud.callFunction({ name: 'login' })
      wx.setStorageSync('openid', res.result.openid)
    } catch (e) {
      console.warn('获取 openid 失败', e)
    }
  },
  globalData: {}
})
```

> **注意：** `login` 是微信云开发内置云函数，调用后返回当前用户 openid。在开发者工具「云开发控制台」→「云函数」中确认 `login` 已存在，若无则新建并部署：
>
> ```js
> // cloudfunctions/login/index.js
> const cloud = require('wx-server-sdk')
> cloud.init()
> exports.main = async () => {
>   const { OPENID } = cloud.getWXContext()
>   return { openid: OPENID }
> }
> ```

- [ ] **Step 2: 端到端流程验证清单**

在开发者工具中逐项验证：

- [ ] 新建联系人「张三」（男，生日 0000-06-15，养护30天）
- [ ] 新建联系人「李四」（女，parent_id=张三，birth_order=1）
- [ ] 新建联系人「王五」（男，parent_id=张三，birth_order=2）
- [ ] 为张三和李四之间添加 relationship（父亲）
- [ ] 进入张三详情页：确认后代显示李四、王五
- [ ] 进入李四详情页：确认父母显示张三，兄弟显示王五
- [ ] 进入关系图：确认张三、李四、王五正确渲染，点击张三弹出简卡
- [ ] 搜索「张三」：确认搜索结果出现
- [ ] 为张三添加互动记录，首页养护提醒消失（last_interaction_at 更新）
- [ ] 设置李四生日为当月后10天内，首页「即将到来」出现

- [ ] **Step 3: 最终 Commit**

```bash
git add .
git commit -m "feat: complete MVP - contacts, graph, search, care reminders"
```

---

## 自查结果

| Spec 要求 | 覆盖任务 |
|-----------|---------|
| 联系人仅姓名必填 | Task 5（save 校验） |
| 模糊日期 + 阴阳历 | Task 3（date.js） |
| 自定义标签 | Task 5（tags） |
| 自定义备注键值对 | Task 5（notes） |
| 多张图片 | Task 6（photos） |
| 树形关系图 Canvas | Task 9（graph-renderer.js） |
| 缩放 / 平移 / 点击节点 | Task 9（onTouchMove / hitTest） |
| 性别颜色边框 | Task 4、9 |
| 排行（birth_order） | Task 5、8 |
| 父母（relationships） | Task 8（getDescendants + relations） |
| 兄弟姐妹 | Task 8（getChildren by parent_id） |
| 后代递归 | Task 8（getDescendants 云函数） |
| 全景搜索（4个字段） | Task 11（search 云函数） |
| 搜索防抖 300ms | Task 11（search.js） |
| 养护提醒（应用内） | Task 10（getCareReminders） |
| 即将到来（30天） | Task 10（getUpcomingReminders） |
| 农历提醒转换 | Task 3（toThisYearSolar） |
| syncLastInteraction | Task 7 |
| getDescendants | Task 8 |
| search 云函数 | Task 11 |
| 数据库索引 | Task 1（Step 6） |

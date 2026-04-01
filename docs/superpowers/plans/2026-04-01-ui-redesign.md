# UI 重设计：暖靛系现代卡片风 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将「关系」小程序视觉风格升级为暖靛系现代卡片风——新配色令牌、三级阴影系统、卡片式信息层次、渐变英雄区。

**Architecture:** 所有改动限于 WXSS 样式文件和 app.json（TabBar 颜色）。不修改任何 JS 逻辑或 WXML 结构。以 app.wxss 全局令牌为锚点，各页面 WXSS 引用全局变量，保证视觉一致性。

**Tech Stack:** 原生微信小程序 WXSS（CSS 变量、rpx 单位）、app.json

---

## 文件改动总览

| 文件 | 改动类型 | 核心变更 |
|------|---------|---------|
| `app.wxss` | 修改 | 色板重定义、新增阴影变量、圆角升级 |
| `app.json` | 修改 | TabBar selectedColor 改为靛蓝 |
| `pages/home/home.wxss` | 修改 | 卡片容器、左侧 accent 竖线 |
| `pages/contacts/contacts.wxss` | 修改 | 列表项卡片化、FAB 阴影 |
| `pages/contact-detail/contact-detail.wxss` | 修改 | 渐变英雄区、section 卡片化、时间线升级 |
| `pages/contact-edit/contact-edit.wxss` | 修改 | section 卡片化、渐变保存按钮 |
| `pages/search/search.wxss` | 修改 | 搜索框阴影、结果卡片化 |
| `pages/graph/graph.wxss` | 修改 | 底部卡片阴影升级 |

---

## Task 1: 全局设计令牌（app.wxss + app.json）

**Files:**
- Modify: `app.wxss`
- Modify: `app.json`

- [ ] **Step 1: 更新 `app.wxss` 全部内容**

将 `app.wxss` 改为：

```css
/* app.wxss */
page {
  /* 文字色系 */
  --color-primary: #18181b;
  --color-secondary: #71717a;
  --color-placeholder: #a1a1aa;

  /* 界面结构色 */
  --color-border: #e4e4e7;
  --color-bg: #fafaf9;
  --color-surface: #ffffff;

  /* 品牌色 */
  --color-accent: #6366f1;
  --color-accent-dark: #4f46e5;
  --color-accent-light: #e0e7ff;

  /* 性别标识色 */
  --color-male: #3b82f6;
  --color-female: #f43f5e;

  /* 阴影系统 */
  --shadow-micro: 0 1px 2px rgba(0,0,0,0.05);
  --shadow-card: 0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04);
  --shadow-elevated: 0 4px 6px rgba(0,0,0,0.07), 0 2px 4px rgba(0,0,0,0.04);

  /* 间距与圆角 */
  --radius-card: 16rpx;
  --spacing-page: 32rpx;

  font-family: -apple-system, 'PingFang SC', sans-serif;
  color: var(--color-primary);
  background: var(--color-bg);
}
```

- [ ] **Step 2: 更新 `app.json` 中 TabBar 颜色**

将 `app.json` 中的 `tabBar` 对象改为：

```json
"tabBar": {
  "color": "#a1a1aa",
  "selectedColor": "#6366f1",
  "backgroundColor": "#ffffff",
  "borderStyle": "white",
  "list": [
    { "pagePath": "pages/home/home", "text": "首页" },
    { "pagePath": "pages/contacts/contacts", "text": "联系人" },
    { "pagePath": "pages/graph/graph", "text": "关系图" },
    { "pagePath": "pages/search/search", "text": "搜索" }
  ]
}
```

- [ ] **Step 3: 验证**

在微信开发者工具中：
- 所有页面底色变为暖米白 `#fafaf9`（而非原来的 `#f8f8f8`）
- TabBar 选中态由深灰变为靛蓝 `#6366f1`

- [ ] **Step 4: Commit**

```bash
git add app.wxss app.json
git commit -m "style: update global design tokens - warm indigo palette + shadow system"
```

---

## Task 2: 首页（home.wxss）

**Files:**
- Modify: `pages/home/home.wxss`

- [ ] **Step 1: 将 `home.wxss` 改为以下内容**

```css
/* pages/home/home.wxss */
.page { min-height: 100vh; background: var(--color-bg); }

.header {
  padding: 60rpx var(--spacing-page) 32rpx;
  background: var(--color-surface);
  border-bottom: 1rpx solid var(--color-border);
}
.title { font-size: 48rpx; font-weight: 800; }

.loading {
  display: flex; align-items: center; justify-content: center;
  padding: 100rpx; color: var(--color-placeholder);
}

/* 卡片式区块 */
.section {
  background: var(--color-surface);
  margin: 24rpx var(--spacing-page) 0;
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-card);
  overflow: hidden;
}
.section-title {
  font-size: 22rpx; color: var(--color-placeholder);
  padding: 20rpx var(--spacing-page) 8rpx;
  text-transform: uppercase; letter-spacing: 2rpx;
}

/* 头像 */
.avatar-sm {
  width: 80rpx; height: 80rpx; border-radius: 50%; flex-shrink: 0;
  box-shadow: var(--shadow-micro);
  display: flex; align-items: center; justify-content: center;
  font-size: 32rpx; font-weight: 600; overflow: hidden;
  background: var(--color-accent-light); color: var(--color-accent);
}
.avatar-sm.male {
  background: #eff6ff; color: var(--color-male);
}
.avatar-sm.female {
  background: #fff1f2; color: var(--color-female);
}
.avatar-sm image { width: 100%; height: 100%; }

/* 待维护条目 */
.care-item {
  display: flex; align-items: center; gap: 20rpx;
  padding: 20rpx var(--spacing-page);
  border-bottom: 1rpx solid var(--color-border);
  border-left: 6rpx solid #ef4444;
}
.care-info { flex: 1; }
.care-name { font-size: 30rpx; font-weight: 600; display: block; }
.care-hint { font-size: 24rpx; color: #ef4444; margin-top: 4rpx; display: block; }
.care-action {
  padding: 12rpx 24rpx;
  background: var(--color-accent); color: #fff;
  border-radius: 32rpx; font-size: 24rpx; flex-shrink: 0;
}

/* 即将到来条目 */
.upcoming-item {
  display: flex; align-items: center; gap: 20rpx;
  padding: 20rpx var(--spacing-page);
  border-bottom: 1rpx solid var(--color-border);
  border-left: 6rpx solid var(--color-accent);
}
.upcoming-info { flex: 1; }
.upcoming-name { font-size: 30rpx; font-weight: 600; display: block; }
.upcoming-label { font-size: 24rpx; color: var(--color-secondary); margin-top: 4rpx; display: block; }
.upcoming-days { font-size: 26rpx; color: var(--color-accent); flex-shrink: 0; font-weight: 600; }

/* 空状态 */
.empty {
  display: flex; flex-direction: column; align-items: center;
  justify-content: center; padding: 120rpx var(--spacing-page); gap: 20rpx;
}
.empty text { font-size: 32rpx; color: var(--color-secondary); }
.empty-hint { font-size: 26rpx; color: var(--color-placeholder); text-align: center; }
```

- [ ] **Step 2: 验证**

进入首页：
- 页面底色为暖米白，区块为白色卡片浮起，有圆角和阴影
- 待维护条目左侧有红色竖线（6rpx），即将到来条目左侧有靛蓝竖线
- 头像改为彩色浅色背景+深色文字（无边框，有微阴影）

- [ ] **Step 3: Commit**

```bash
git add pages/home/home.wxss
git commit -m "style: home page - card sections with accent side lines"
```

---

## Task 3: 联系人列表（contacts.wxss）

**Files:**
- Modify: `pages/contacts/contacts.wxss`

- [ ] **Step 1: 将 `contacts.wxss` 改为以下内容**

```css
/* pages/contacts/contacts.wxss */
.page { display: flex; flex-direction: column; height: 100vh; background: var(--color-bg); }

.header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 32rpx var(--spacing-page);
  background: var(--color-surface);
  border-bottom: 1rpx solid var(--color-border);
}
.title { font-size: 40rpx; font-weight: 700; }
.add-btn {
  width: 72rpx; height: 72rpx; border-radius: 50%;
  background: var(--color-accent); color: #fff;
  display: flex; align-items: center; justify-content: center;
  font-size: 40rpx; line-height: 1;
  box-shadow: var(--shadow-elevated);
}

.list { flex: 1; padding: 16rpx var(--spacing-page) 0; }
.item {
  display: flex; align-items: center;
  padding: 24rpx;
  background: var(--color-surface);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-card);
  margin-bottom: 16rpx;
}

.avatar {
  width: 88rpx; height: 88rpx; border-radius: 50%;
  box-shadow: var(--shadow-micro);
  background: var(--color-accent-light);
  display: flex; align-items: center; justify-content: center;
  font-size: 36rpx; font-weight: 600; flex-shrink: 0; overflow: hidden;
  color: var(--color-accent);
}
.avatar.male { background: #eff6ff; color: var(--color-male); }
.avatar.female { background: #fff1f2; color: var(--color-female); }
.avatar image { width: 100%; height: 100%; }

.info { flex: 1; margin-left: 24rpx; }
.name { font-size: 32rpx; font-weight: 600; display: block; }
.relation { font-size: 26rpx; color: var(--color-secondary); margin-top: 4rpx; display: block; }

.arrow { color: var(--color-placeholder); font-size: 40rpx; }

.empty { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 32rpx; }
.empty-btn {
  padding: 20rpx 48rpx; background: var(--color-accent);
  color: #fff; border-radius: 48rpx; font-size: 28rpx;
  box-shadow: var(--shadow-elevated);
}
.loading { flex: 1; display: flex; align-items: center; justify-content: center; color: var(--color-placeholder); }
```

- [ ] **Step 2: 验证**

进入联系人列表：
- 列表项为独立白色卡片（圆角 16rpx，有阴影，间距 16rpx）
- 头像无边框，改为彩色浅底（男蓝、女玫、未知靛浅）
- 添加按钮（右上角 +）有 elevated 阴影
- 页面底色米白，卡片浮于其上

- [ ] **Step 3: Commit**

```bash
git add pages/contacts/contacts.wxss
git commit -m "style: contacts list - card items with colored avatar backgrounds"
```

---

## Task 4: 联系人详情（contact-detail.wxss）

**Files:**
- Modify: `pages/contact-detail/contact-detail.wxss`

- [ ] **Step 1: 将 `contact-detail.wxss` 改为以下内容**

```css
/* pages/contact-detail/contact-detail.wxss */
.loading { display: flex; align-items: center; justify-content: center; height: 100vh; color: var(--color-placeholder); }

.page { padding-bottom: 60rpx; background: var(--color-bg); }

/* 渐变英雄区 */
.hero {
  display: flex; flex-direction: column; align-items: center;
  padding: 80rpx var(--spacing-page) 48rpx;
  background: linear-gradient(160deg, #6366f1 0%, #4f46e5 100%);
  position: relative;
}
.avatar-wrap {
  width: 160rpx; height: 160rpx; border-radius: 50%;
  box-shadow: 0 0 0 6rpx rgba(255,255,255,0.25), var(--shadow-elevated);
  display: flex; align-items: center; justify-content: center;
  overflow: hidden;
  background: rgba(255,255,255,0.2);
}
.avatar-wrap.male { box-shadow: 0 0 0 6rpx rgba(59,130,246,0.4), var(--shadow-elevated); }
.avatar-wrap.female { box-shadow: 0 0 0 6rpx rgba(244,63,94,0.4), var(--shadow-elevated); }
.avatar-img { width: 100%; height: 100%; }
.avatar-text { font-size: 64rpx; font-weight: 700; color: #ffffff; }
.hero-name { font-size: 44rpx; font-weight: 700; margin-top: 24rpx; color: #ffffff; }
.hero-relation { font-size: 28rpx; color: rgba(255,255,255,0.75); margin-top: 8rpx; }
.edit-btn {
  position: absolute; right: 32rpx; top: 32rpx;
  padding: 10rpx 28rpx;
  background: rgba(255,255,255,0.2);
  border: 1rpx solid rgba(255,255,255,0.4);
  border-radius: 32rpx; font-size: 26rpx;
  color: #ffffff;
}

/* 卡片式区块 */
.section {
  background: var(--color-surface);
  margin: 24rpx var(--spacing-page) 0;
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-card);
  padding: 0 var(--spacing-page);
  overflow: hidden;
}
.section-title {
  font-size: 22rpx; color: var(--color-placeholder);
  padding: 20rpx 0 10rpx;
  text-transform: uppercase; letter-spacing: 2rpx;
}

/* 标签 */
.tags { display: flex; white-space: nowrap; padding: 16rpx 0; }
.tag {
  display: inline-flex; padding: 8rpx 20rpx;
  background: var(--color-accent-light); color: var(--color-accent);
  border-radius: 32rpx; font-size: 26rpx; margin-right: 12rpx; flex-shrink: 0;
  font-weight: 500;
}

/* 行数据 */
.row-item {
  display: flex; justify-content: space-between;
  padding: 20rpx 0; border-bottom: 1rpx solid var(--color-border);
}
.row-label { font-size: 28rpx; color: var(--color-secondary); }
.row-val { font-size: 28rpx; color: var(--color-primary); max-width: 60%; text-align: right; }

/* 图片网格 */
.photo-grid { display: flex; flex-wrap: wrap; gap: 12rpx; padding: 16rpx 0; }
.photo-item { width: 200rpx; height: 200rpx; border-radius: var(--radius-card); overflow: hidden; box-shadow: var(--shadow-micro); }
.photo-img { width: 100%; height: 100%; }
.photo-add {
  width: 200rpx; height: 200rpx; border-radius: var(--radius-card);
  border: 2rpx dashed var(--color-border);
  display: flex; align-items: center; justify-content: center;
  font-size: 60rpx; color: var(--color-placeholder);
}

/* 时间线 */
.empty-hint { padding: 20rpx 0; font-size: 28rpx; color: var(--color-placeholder); }
.timeline-item {
  display: flex; gap: 20rpx;
  padding: 20rpx 0; border-bottom: 1rpx solid var(--color-border);
}
.timeline-dot {
  width: 16rpx; height: 16rpx; border-radius: 50%;
  background: var(--color-accent);
  margin-top: 10rpx; flex-shrink: 0;
  box-shadow: 0 0 0 4rpx var(--color-accent-light);
}
.timeline-body { flex: 1; }
.timeline-date { font-size: 24rpx; color: var(--color-placeholder); display: block; }
.timeline-content { font-size: 30rpx; margin-top: 8rpx; display: block; }

.btn-outline {
  margin: 20rpx 0; padding: 20rpx;
  border: 1rpx solid var(--color-accent-light);
  background: var(--color-accent-light);
  border-radius: var(--radius-card);
  text-align: center; font-size: 28rpx; color: var(--color-accent); font-weight: 500;
}

/* 家庭关系 */
.sub-title { font-size: 26rpx; color: var(--color-secondary); padding: 16rpx 0 8rpx; display: block; }
.relation-item {
  display: flex; align-items: center; gap: 16rpx;
  padding: 16rpx 0; border-bottom: 1rpx solid var(--color-border);
}
.mini-avatar {
  width: 64rpx; height: 64rpx; border-radius: 50%; flex-shrink: 0;
  box-shadow: var(--shadow-micro);
  display: flex; align-items: center; justify-content: center;
  font-size: 24rpx; overflow: hidden;
  background: var(--color-accent-light); color: var(--color-accent);
}
.mini-avatar.male { background: #eff6ff; color: var(--color-male); }
.mini-avatar.female { background: #fff1f2; color: var(--color-female); }
.mini-avatar image { width: 100%; height: 100%; }
.relation-name { font-size: 28rpx; flex: 1; }
.relation-gender { font-size: 28rpx; }
.relation-order { font-size: 24rpx; color: var(--color-placeholder); }
```

- [ ] **Step 2: 验证**

进入任意联系人详情页：
- 顶部英雄区为靛蓝渐变（深靛 → 靛紫），姓名、关系文字为白色
- 编辑按钮为右上角磨砂白胶囊（白色半透明背景+白色文字）
- 各信息区块为白色卡片（圆角+阴影），浮于米白底色
- 标签改为靛蓝浅底（`#e0e7ff`）+ 靛蓝文字
- 时间线节点为靛蓝实心圆点 + 靛蓝浅色光晕
- 「添加互动记录」按钮为靛蓝浅底按钮（非描边）

- [ ] **Step 3: Commit**

```bash
git add pages/contact-detail/contact-detail.wxss
git commit -m "style: contact-detail - gradient hero, card sections, indigo timeline"
```

---

## Task 5: 联系人编辑（contact-edit.wxss）

**Files:**
- Modify: `pages/contact-edit/contact-edit.wxss`

- [ ] **Step 1: 将 `contact-edit.wxss` 改为以下内容**

```css
/* pages/contact-edit/contact-edit.wxss */
.page { padding-bottom: 60rpx; background: var(--color-bg); }

/* 卡片式表单段落 */
.section {
  background: var(--color-surface);
  margin: 24rpx var(--spacing-page) 0;
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-card);
  padding: 0 var(--spacing-page);
  overflow: hidden;
}
.section-title {
  font-size: 22rpx; color: var(--color-placeholder);
  padding: 20rpx 0 8rpx;
  text-transform: uppercase; letter-spacing: 2rpx;
}
.field { padding: 20rpx 0; border-bottom: 1rpx solid var(--color-border); }
.field.row { display: flex; align-items: center; gap: 16rpx; }
.label { font-size: 28rpx; color: var(--color-secondary); margin-bottom: 8rpx; display: block; }
.label.flex { flex: 1; }
.required { color: #ef4444; }
.input { font-size: 32rpx; color: var(--color-primary); width: 100%; }
.input.flex { flex: 1; }
.picker-val { font-size: 32rpx; color: var(--color-primary); padding: 8rpx 0; }

/* 标签 */
.tags { display: flex; flex-wrap: wrap; gap: 12rpx; padding: 12rpx 0; }
.tag {
  display: flex; align-items: center; gap: 8rpx;
  padding: 8rpx 20rpx;
  background: var(--color-accent-light); color: var(--color-accent);
  border-radius: 32rpx; font-size: 26rpx; font-weight: 500;
}
.tag-remove { color: var(--color-accent); opacity: 0.6; }

/* 小按钮 */
.btn-sm {
  padding: 12rpx 28rpx; background: var(--color-accent); color: #fff;
  border-radius: 8rpx; font-size: 26rpx; flex-shrink: 0;
}
.btn-sm.danger { background: #ef4444; }

/* 轮廓按钮（添加） */
.btn-outline {
  margin: 16rpx 0; padding: 20rpx;
  background: var(--color-accent-light);
  border-radius: var(--radius-card);
  text-align: center; font-size: 28rpx; color: var(--color-accent); font-weight: 500;
}

.note-row { display: flex; align-items: center; gap: 12rpx; padding: 16rpx 0; border-bottom: 1rpx solid var(--color-border); }
.remove { color: var(--color-placeholder); font-size: 40rpx; padding: 0 8rpx; }
.important-date { border-bottom: 2rpx solid var(--color-bg); margin-bottom: 8rpx; }

/* 渐变保存按钮 */
.save-btn {
  margin: 48rpx var(--spacing-page) 32rpx;
  padding: 32rpx;
  background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);
  color: #fff;
  border-radius: var(--radius-card);
  text-align: center;
  font-size: 32rpx; font-weight: 700;
  box-shadow: var(--shadow-elevated);
  letter-spacing: 2rpx;
}
.save-btn.disabled { opacity: 0.6; box-shadow: none; }
```

- [ ] **Step 2: 验证**

进入新建/编辑联系人页面：
- 各表单段落为白色卡片（圆角+阴影）
- 标签改为靛蓝浅底（`#e0e7ff`）+ 靛蓝文字
- 「添加」类按钮（重要日期、备注）改为靛蓝浅底按钮
- 保存按钮为渐变靛蓝（带 elevated 阴影），更有分量感

- [ ] **Step 3: Commit**

```bash
git add pages/contact-edit/contact-edit.wxss
git commit -m "style: contact-edit - card form sections, gradient save button"
```

---

## Task 6: 搜索页 + 关系图（search.wxss + graph.wxss）

**Files:**
- Modify: `pages/search/search.wxss`
- Modify: `pages/graph/graph.wxss`

- [ ] **Step 1: 将 `search.wxss` 改为以下内容**

```css
/* pages/search/search.wxss */
.page { display: flex; flex-direction: column; height: 100vh; background: var(--color-bg); }

.search-bar {
  padding: 20rpx var(--spacing-page);
  background: var(--color-surface);
  border-bottom: 1rpx solid var(--color-border);
}
.search-input {
  background: var(--color-bg);
  border-radius: 48rpx;
  padding: 20rpx 32rpx;
  font-size: 30rpx; width: 100%;
  box-shadow: var(--shadow-card);
}

.loading, .empty, .hint {
  flex: 1; display: flex; align-items: center; justify-content: center;
  color: var(--color-placeholder); font-size: 28rpx;
}

.list { flex: 1; padding: 16rpx var(--spacing-page) 0; }
.item {
  display: flex; gap: 20rpx;
  padding: 20rpx;
  background: var(--color-surface);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-card);
  margin-bottom: 16rpx;
  align-items: flex-start;
}

.avatar {
  width: 80rpx; height: 80rpx; border-radius: 50%; flex-shrink: 0;
  box-shadow: var(--shadow-micro);
  display: flex; align-items: center; justify-content: center;
  font-size: 32rpx; font-weight: 600; overflow: hidden;
  background: var(--color-accent-light); color: var(--color-accent);
}
.avatar.male { background: #eff6ff; color: var(--color-male); }
.avatar.female { background: #fff1f2; color: var(--color-female); }
.avatar image { width: 100%; height: 100%; }

.info { flex: 1; }
.name { font-size: 30rpx; font-weight: 600; display: block; }
.relation { font-size: 26rpx; color: var(--color-secondary); margin-top: 4rpx; display: block; }
.snippet { margin-top: 8rpx; }
.snippet-line { font-size: 24rpx; color: var(--color-placeholder); display: block; }
```

- [ ] **Step 2: 将 `graph.wxss` 改为以下内容**

```css
/* pages/graph/graph.wxss */
.page { width: 100vw; height: 100vh; position: relative; overflow: hidden; background: var(--color-bg); }
.loading { display: flex; align-items: center; justify-content: center; height: 100vh; color: var(--color-placeholder); }
.canvas-wrap { width: 100%; height: 100%; }
.canvas { width: 100%; height: 100%; }

.card-mask {
  position: fixed; bottom: 0; left: 0; right: 0; top: 0;
  display: flex; align-items: flex-end;
  background: rgba(0,0,0,0.15);
}
.card {
  width: 100%;
  background: var(--color-surface);
  border-radius: 24rpx 24rpx 0 0;
  padding: 40rpx var(--spacing-page) 60rpx;
  display: flex; align-items: center; gap: 24rpx;
  box-shadow: var(--shadow-elevated);
}
.card-avatar {
  width: 96rpx; height: 96rpx; border-radius: 50%;
  box-shadow: var(--shadow-micro);
  display: flex; align-items: center; justify-content: center;
  font-size: 40rpx; font-weight: 700; flex-shrink: 0;
  background: var(--color-accent-light); color: var(--color-accent);
}
.card-avatar.male { background: #eff6ff; color: var(--color-male); }
.card-avatar.female { background: #fff1f2; color: var(--color-female); }
.card-info { flex: 1; }
.card-name { font-size: 34rpx; font-weight: 700; display: block; }
.card-relation { font-size: 26rpx; color: var(--color-secondary); margin-top: 4rpx; display: block; }
.card-btn { font-size: 28rpx; color: var(--color-accent); font-weight: 600; }
```

- [ ] **Step 3: 验证**

**搜索页：**
- 搜索框为米白底 + 卡片阴影，去掉灰色背景色
- 结果条目为独立白色卡片（同联系人列表风格）

**关系图：**
- Canvas 底色为暖米白（`#fafaf9`）
- 点击节点弹出的底部卡片有 `elevated` 阴影，背景有半透明遮罩
- 卡片头像改为彩色浅底

- [ ] **Step 4: Commit**

```bash
git add pages/search/search.wxss pages/graph/graph.wxss
git commit -m "style: search card items + graph bottom sheet upgrade"
```

---

## 自检清单（Self-Review）

**规格覆盖：**
- [x] app.wxss 色板全部更新 → Task 1
- [x] TabBar 靛蓝 → Task 1
- [x] 首页卡片 + accent 竖线 → Task 2
- [x] 联系人列表卡片化 + FAB 阴影 → Task 3
- [x] 详情页渐变英雄 + 卡片区块 + 靛蓝时间线 → Task 4
- [x] 编辑页卡片表单 + 渐变保存按钮 → Task 5
- [x] 搜索卡片 → Task 6
- [x] 关系图底部卡片升级 → Task 6

**无占位符扫描：** 所有 CSS 代码均为完整实现，无 TBD/TODO。

**一致性检查：** 所有页面统一使用 `var(--color-accent-light)` 作为无图头像背景色，`var(--shadow-card)` 作为列表卡片阴影，`var(--radius-card)` 作为圆角。

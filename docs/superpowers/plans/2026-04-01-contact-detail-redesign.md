# Contact-Detail 重设计实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将联系人详情页从「暖靛渐变卡片风」重设计为「全平铺列表·柔和单色调」风格，并新增昵称、教育经历、配偶关系、简介字段。

**Architecture:** 三层改动——样式（wxss）全量替换为 iOS 设置页风格分组列表；结构（wxml）按新版页面结构重写；逻辑（js）新增字段读取与配偶过滤。编辑页（contact-edit）同步新增昵称、教育经历、简介输入。不触碰云函数。

**Tech Stack:** 原生微信小程序（WXML / WXSS / JS），微信开发者工具预览调试。

---

## 文件清单

| 文件 | 动作 | 说明 |
|---|---|---|
| `app.wxss` | 修改 | 新增 `--color-border-group`，更新 `--color-border` 为更淡值 |
| `pages/contact-detail/contact-detail.wxss` | 全量重写 | 平铺列表风格，零彩色 |
| `pages/contact-detail/contact-detail.wxml` | 全量重写 | 新版页面结构 |
| `pages/contact-detail/contact-detail.js` | 修改 | 新增 spouses/nickname/educationList/notesText |
| `pages/contact-edit/contact-edit.js` | 修改 | 新增 nickname/education/bio 字段 |
| `pages/contact-edit/contact-edit.wxml` | 修改 | 新增昵称输入、教育经历 section、bio textarea |
| `pages/contact-edit/contact-edit.wxss` | 修改 | 新增教育经历样式，保存按钮去渐变 |

---

## Task 1：app.wxss 新增颜色 token

**Files:**
- Modify: `app.wxss`

- [ ] **Step 1：在 app.wxss 的 `--color-border` 行后添加新 token**

找到当前内容（第 9 行）：
```css
  --color-border: #e4e4e7;
```
替换为：
```css
  --color-border: #f0f0f0;
  --color-border-group: #e8e8e8;
```

- [ ] **Step 2：提交**

```bash
git add app.wxss
git commit -m "style: add --color-border-group token, lighten --color-border"
```

---

## Task 2：contact-detail.wxss 全量重写

**Files:**
- Modify: `pages/contact-detail/contact-detail.wxss`

- [ ] **Step 1：将文件内容完整替换为以下代码**

```css
/* pages/contact-detail/contact-detail.wxss */
.loading {
  display: flex; align-items: center; justify-content: center;
  height: 100vh; color: var(--color-placeholder);
}

.page { height: 100vh; padding-bottom: 60rpx; background: var(--color-bg); }

/* ── 头部行 ── */
.header {
  background: #fff;
  padding: 24rpx var(--spacing-page);
  display: flex; align-items: center; gap: 20rpx;
  border-bottom: 1rpx solid var(--color-border-group);
}
.avatar-wrap {
  width: 96rpx; height: 96rpx; border-radius: 50%;
  background: #e8e8e8;
  display: flex; align-items: center; justify-content: center;
  font-size: 36rpx; font-weight: 700; color: #777;
  flex-shrink: 0; overflow: hidden;
}
.avatar-img { width: 100%; height: 100%; }
.avatar-text { font-size: 36rpx; font-weight: 700; color: #777; }
.header-info { flex: 1; min-width: 0; }
.header-name { font-size: 34rpx; font-weight: 700; color: var(--color-primary); display: block; }
.header-rel  { font-size: 24rpx; color: var(--color-secondary); margin-top: 4rpx; display: block; }
.header-tags { display: flex; gap: 8rpx; margin-top: 8rpx; flex-wrap: wrap; }
.header-tag  {
  font-size: 22rpx; color: var(--color-secondary);
  background: #efefef; padding: 4rpx 12rpx; border-radius: 8rpx;
}
.header-edit {
  font-size: 26rpx; color: var(--color-secondary);
  padding: 8rpx 0 8rpx 16rpx; flex-shrink: 0;
}

/* ── 分组结构 ── */
.group-title {
  font-size: 22rpx; color: var(--color-placeholder);
  padding: 24rpx var(--spacing-page) 8rpx;
  text-transform: uppercase; letter-spacing: 1rpx;
}
.group {
  background: var(--color-surface);
  border-top: 1rpx solid var(--color-border-group);
  border-bottom: 1rpx solid var(--color-border-group);
}

/* ── 普通 cell（label + value 横向） ── */
.cell {
  display: flex; justify-content: space-between; align-items: center;
  padding: 24rpx var(--spacing-page);
  border-bottom: 1rpx solid var(--color-border);
}
.cell:last-child { border-bottom: none; }
.cell-label { font-size: 28rpx; color: var(--color-secondary); }
.cell-val   { font-size: 28rpx; color: var(--color-primary); text-align: right; max-width: 60%; }

/* ── 简介文本 ── */
.bio-text {
  padding: 24rpx var(--spacing-page);
  font-size: 28rpx; color: var(--color-primary);
  line-height: 1.7;
}

/* ── 图片网格 ── */
.photo-grid { display: flex; flex-wrap: wrap; gap: 12rpx; padding: 16rpx var(--spacing-page); }
.photo-item { width: 200rpx; height: 200rpx; border-radius: var(--radius-card); overflow: hidden; }
.photo-img  { width: 100%; height: 100%; }
.photo-add  {
  width: 200rpx; height: 200rpx; border-radius: var(--radius-card);
  border: 2rpx dashed var(--color-border-group);
  display: flex; align-items: center; justify-content: center;
  font-size: 60rpx; color: var(--color-placeholder);
}

/* ── 教育经历 ── */
.edu-item {
  padding: 20rpx var(--spacing-page);
  border-bottom: 1rpx solid var(--color-border);
}
.edu-item:last-child { border-bottom: none; }
.edu-school { font-size: 30rpx; font-weight: 600; color: var(--color-primary); display: block; }
.edu-meta   { font-size: 24rpx; color: var(--color-secondary); margin-top: 4rpx; display: block; }

/* ── 家庭关系 chip ── */
.rel-section {
  padding: 16rpx var(--spacing-page);
  border-bottom: 1rpx solid var(--color-border);
}
.rel-section:last-child { border-bottom: none; }
.rel-label  { font-size: 22rpx; color: var(--color-placeholder); display: block; margin-bottom: 10rpx; }
.chip-row   { display: flex; flex-wrap: wrap; gap: 12rpx; }
.chip {
  font-size: 26rpx; color: var(--color-primary);
  background: #f0f0f0; padding: 10rpx 20rpx;
  border-radius: 8rpx;
}

/* ── 时间线 ── */
.tl-item {
  display: flex; gap: 16rpx;
  padding: 20rpx var(--spacing-page);
  border-bottom: 1rpx solid var(--color-border);
}
.tl-item:last-child { border-bottom: none; }
.tl-left { display: flex; flex-direction: column; align-items: center; }
.tl-dot  { width: 10rpx; height: 10rpx; border-radius: 50%; background: #cccccc; margin-top: 8rpx; flex-shrink: 0; }
.tl-line { width: 1rpx; flex: 1; background: #e8e8e8; margin-top: 6rpx; }
.tl-body { flex: 1; }
.tl-date    { font-size: 24rpx; color: var(--color-placeholder); display: block; }
.tl-content { font-size: 28rpx; color: var(--color-primary); margin-top: 6rpx; display: block; }
.tl-add {
  padding: 24rpx var(--spacing-page);
  font-size: 28rpx; color: var(--color-secondary);
  text-align: center;
}
.tl-empty {
  padding: 24rpx var(--spacing-page);
  font-size: 28rpx; color: var(--color-placeholder);
}
```

- [ ] **Step 2：在微信开发者工具预览**

打开联系人详情页，确认：
- 头部为白底横排，无靛蓝渐变
- 分组间有灰色上下边框线
- 全页无彩色

- [ ] **Step 3：提交**

```bash
git add pages/contact-detail/contact-detail.wxss
git commit -m "style(contact-detail): flat list monochromatic redesign"
```

---

## Task 3：contact-detail.wxml 全量重写

**Files:**
- Modify: `pages/contact-detail/contact-detail.wxml`

- [ ] **Step 1：将文件内容完整替换为以下代码**

```xml
<!-- pages/contact-detail/contact-detail.wxml -->
<view wx:if="{{loading}}" class="loading">加载中…</view>

<scroll-view wx:elif="{{contact}}" scroll-y class="page">

  <!-- 头部行 -->
  <view class="header">
    <view class="avatar-wrap" bindtap="previewAvatar">
      <image wx:if="{{contact.avatar}}" src="{{contact.avatar}}" mode="aspectFill" class="avatar-img" />
      <text wx:else class="avatar-text">{{contact.avatarInitial}}</text>
    </view>
    <view class="header-info">
      <text class="header-name">{{contact.name}}</text>
      <text class="header-rel" wx:if="{{contact.relationship}}">{{contact.relationship}}</text>
      <view class="header-tags" wx:if="{{contact.tags && contact.tags.length}}">
        <text wx:for="{{contact.tags}}" wx:key="*this" class="header-tag">{{item}}</text>
      </view>
    </view>
    <text class="header-edit" bindtap="goEdit">编辑</text>
  </view>

  <!-- [组] 基本信息 -->
  <view class="group-title">基本信息</view>
  <view class="group">
    <view class="cell" wx:if="{{contact.nickname}}">
      <text class="cell-label">昵称</text>
      <text class="cell-val">{{contact.nickname}}</text>
    </view>
    <view class="cell" wx:if="{{contact.birthdayDisplay}}">
      <text class="cell-label">生日</text>
      <text class="cell-val">{{contact.birthdayDisplay}}</text>
    </view>
    <view class="cell" wx:if="{{contact.gender && contact.gender !== 'unknown'}}">
      <text class="cell-label">性别</text>
      <text class="cell-val">{{contact.gender === 'male' ? '男' : '女'}}</text>
    </view>
    <view class="cell" wx:if="{{contact.birth_order}}">
      <text class="cell-label">排行</text>
      <text class="cell-val">第{{contact.birth_order}}</text>
    </view>
  </view>

  <!-- [组] 简介（有内容时显示） -->
  <block wx:if="{{contact.notesText}}">
    <view class="group-title">简介</view>
    <view class="group">
      <text class="bio-text">{{contact.notesText}}</text>
    </view>
  </block>

  <!-- [组] 图片 -->
  <view class="group-title">图片</view>
  <view class="group">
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

  <!-- [组] 教育经历（有数据时显示） -->
  <block wx:if="{{educationList.length}}">
    <view class="group-title">教育经历</view>
    <view class="group">
      <view wx:for="{{educationList}}" wx:key="index" class="edu-item">
        <text class="edu-school">{{item.school}}</text>
        <text class="edu-meta" wx:if="{{item.meta}}">{{item.meta}}</text>
      </view>
    </view>
  </block>

  <!-- [组] 家庭关系（有数据时显示） -->
  <block wx:if="{{parents.length || spouses.length || siblings.length || descendants.length}}">
    <view class="group-title">家庭关系</view>
    <view class="group">
      <view wx:if="{{parents.length}}" class="rel-section">
        <text class="rel-label">父母</text>
        <view class="chip-row">
          <view wx:for="{{parents}}" wx:key="_id" class="chip" bindtap="goContact" data-id="{{item._id}}">{{item.name}}</view>
        </view>
      </view>
      <view wx:if="{{spouses.length}}" class="rel-section">
        <text class="rel-label">配偶</text>
        <view class="chip-row">
          <view wx:for="{{spouses}}" wx:key="_id" class="chip" bindtap="goContact" data-id="{{item._id}}">{{item.name}}</view>
        </view>
      </view>
      <view wx:if="{{siblings.length}}" class="rel-section">
        <text class="rel-label">兄弟姐妹</text>
        <view class="chip-row">
          <view wx:for="{{siblings}}" wx:key="_id" class="chip" bindtap="goContact" data-id="{{item._id}}">{{item.name}}</view>
        </view>
      </view>
      <view wx:if="{{descendants.length}}" class="rel-section">
        <text class="rel-label">后代</text>
        <view class="chip-row">
          <view wx:for="{{descendants}}" wx:key="_id" class="chip" bindtap="goContact" data-id="{{item._id}}">{{item.name}}</view>
        </view>
      </view>
    </view>
  </block>

  <!-- [组] 互动记录 -->
  <view class="group-title">互动记录</view>
  <view class="group">
    <view wx:if="{{interactionList.length === 0}}" class="tl-empty">暂无互动记录</view>
    <view wx:for="{{interactionList}}" wx:key="_id" class="tl-item">
      <view class="tl-left">
        <view class="tl-dot"></view>
        <view class="tl-line" wx:if="{{index < interactionList.length - 1}}"></view>
      </view>
      <view class="tl-body">
        <text class="tl-date">{{item.dateStr}}</text>
        <text class="tl-content">{{item.content}}</text>
      </view>
    </view>
    <view class="tl-add" bindtap="addInteraction">＋ 添加互动记录</view>
  </view>

</scroll-view>
```

- [ ] **Step 2：在微信开发者工具预览**

确认：
- 头像 + 姓名 + 关系横排展示
- 分组标题（灰色小字）+ 白色分组内容块
- 家庭关系 chip 均为灰底无彩色
- 时间线有竖连接线

- [ ] **Step 3：提交**

```bash
git add pages/contact-detail/contact-detail.wxml
git commit -m "feat(contact-detail): rewrite wxml with flat list structure"
```

---

## Task 4：contact-detail.js 新增字段逻辑

**Files:**
- Modify: `pages/contact-detail/contact-detail.js`

- [ ] **Step 1：更新 `data` 初始值，新增字段**

将文件第 6-14 行的 `data` 对象替换为：

```js
  data: {
    contact: null,
    interactionList: [],
    parents: [],
    spouses: [],
    siblings: [],
    descendants: [],
    relationships: [],
    educationList: [],
    loading: true
  },
```

- [ ] **Step 2：在 `loadData` 中更新联系人字段处理**

找到 `loadData` 中处理联系人数据的部分（当前第 35-44 行），将整段替换为：

```js
      const c = cRes.data
      if (!c) throw new Error('contact not found')
      c.avatarInitial = c.name ? c.name[0] : '?'
      if (c.birthday && c.birthday.date) {
        c.birthdayDisplay = formatFuzzyDate(c.birthday.date, c.birthday.isLunar)
      }
      c.important_dates = (c.important_dates || [])
        .map(d => ({ ...d, display: formatFuzzyDate(d.date, d.isLunar) }))
        .filter(d => d.display)

      // bio / notes 兼容处理
      let notesText = ''
      if (typeof c.bio === 'string') {
        notesText = c.bio
      } else if (Array.isArray(c.notes)) {
        notesText = c.notes.map(n => n.key + '：' + n.value).join('\n')
      }

      // 教育经历格式化
      const educationList = (c.education || []).map(edu => {
        const parts = []
        if (edu.degree) parts.push(edu.degree)
        const yearFrom = edu.year_start || ''
        const yearTo = edu.year_end || '至今'
        if (yearFrom) parts.push(`${yearFrom}–${yearTo}`)
        return { ...edu, meta: parts.join(' · ') }
      })
```

- [ ] **Step 3：在 `loadData` 中新增 spouses 过滤**

找到 PARENT_LABELS 过滤逻辑（当前约第 56-68 行），在 `const parents = ...` 赋值完毕后，紧接着加入配偶逻辑：

```js
      // 找出配偶关系
      const SPOUSE_LABELS = ['配偶', '妻子', '丈夫', '伴侣']
      const spouseRels = rels.filter(r =>
        (r.from_id === this.contactId && SPOUSE_LABELS.includes(r.label)) ||
        (r.to_id === this.contactId && SPOUSE_LABELS.includes(r.label))
      )
      const spouseIds = spouseRels.map(r =>
        r.from_id === this.contactId ? r.to_id : r.from_id
      )
      const spouseDetails = await Promise.all(spouseIds.map(id => contacts.get(id)))
      const spouses = spouseDetails
        .map(r => r.data)
        .filter(Boolean)
        .map(p => ({ ...p, avatarInitial: p.name ? p.name[0] : '?' }))
```

- [ ] **Step 4：在 `setData` 中加入新字段**

找到 `this.setData({ contact: c, ... })` 调用（当前约第 96-104 行），将整段替换为：

```js
      this.setData({
        contact: { ...c, notesText },
        interactionList: processedInteractions,
        parents,
        spouses,
        siblings,
        descendants,
        relationships: otherRels,
        educationList,
        loading: false
      })
```

- [ ] **Step 5：在微信开发者工具预览**

打开有教育经历、简介、配偶数据的联系人，确认：
- 简介分组显示文本内容
- 教育经历分组显示学校名和 meta
- 配偶 chip 显示正确

- [ ] **Step 6：提交**

```bash
git add pages/contact-detail/contact-detail.js
git commit -m "feat(contact-detail): add spouses, nickname, education, bio fields"
```

---

## Task 5：contact-edit.js 新增字段

**Files:**
- Modify: `pages/contact-edit/contact-edit.js`

- [ ] **Step 1：在 `data.form` 中新增字段**

找到 `form` 对象（第 9-19 行），将其替换为：

```js
    form: {
      name: '',
      nickname: '',
      gender: 'unknown',
      relationship: '',
      tags: [],
      bio: '',
      education: [],
      birthday: { date: '', isLunar: false },
      important_dates: [],
      care_interval_days: null,
      birth_order: null
    },
```

- [ ] **Step 2：在 `onLoad` 的编辑模式中加载新字段**

找到 `onLoad` 中的 `this.setData({ form: { ... } })` 调用（当前约第 40-53 行），将 `form` 对象替换为：

```js
          form: {
            name: c.name || '',
            nickname: c.nickname || '',
            gender: c.gender || 'unknown',
            relationship: c.relationship || '',
            tags: c.tags || [],
            bio: typeof c.bio === 'string' ? c.bio
              : Array.isArray(c.notes) ? c.notes.map(n => n.key + '：' + n.value).join('\n')
              : '',
            education: c.education || [],
            birthday: bd,
            important_dates: c.important_dates || [],
            care_interval_days: c.care_interval_days !== undefined ? c.care_interval_days : null,
            birth_order: c.birth_order || null
          },
```

- [ ] **Step 3：新增教育经历操作方法**

在文件末尾 `save()` 方法前，插入以下三个方法：

```js
  addEducation() {
    this.setData({
      'form.education': [...this.data.form.education, { school: '', degree: '', year_start: null, year_end: null }]
    })
  },

  onEducationChange(e) {
    const { index, field } = e.currentTarget.dataset
    let value = e.detail.value
    if (field === 'year_start' || field === 'year_end') {
      value = value ? parseInt(value, 10) : null
    }
    this.setData({ [`form.education[${index}].${field}`]: value })
  },

  removeEducation(e) {
    const idx = e.currentTarget.dataset.index
    const education = [...this.data.form.education]
    education.splice(idx, 1)
    this.setData({ 'form.education': education })
  },
```

- [ ] **Step 4：移除旧的 notes 相关方法**

删除以下三个方法（约第 103-117 行）：
- `addNote()`
- `onNoteChange(e)`
- `removeNote(e)`

- [ ] **Step 5：提交**

```bash
git add pages/contact-edit/contact-edit.js
git commit -m "feat(contact-edit): add nickname, education, bio fields; remove notes"
```

---

## Task 6：contact-edit.wxml 新增字段输入

**Files:**
- Modify: `pages/contact-edit/contact-edit.wxml`

- [ ] **Step 1：在「姓名」字段后添加昵称输入框**

找到姓名输入框（第 8-9 行）：
```xml
      <input class="input" placeholder="请输入姓名" value="{{form.name}}" data-field="name" bindinput="onInput" />
    </view>
```
在 `</view>` 之后（第 10 行），紧接着添加昵称字段：
```xml
    <view class="field">
      <text class="label">昵称</text>
      <input class="input" placeholder="留空表示无昵称" value="{{form.nickname}}" data-field="nickname" bindinput="onInput" />
    </view>
```

- [ ] **Step 2：将「备注」section 替换为「简介」textarea**

找到整个备注 section（第 75-84 行）：
```xml
  <!-- 自定义备注 -->
  <view class="section">
    <view class="section-title">备注</view>
    <view wx:for="{{form.notes}}" wx:key="index" class="note-row">
      <input class="input flex" placeholder="项目名" value="{{item.key}}" data-index="{{index}}" data-field="key" bindinput="onNoteChange" />
      <input class="input flex" placeholder="内容" value="{{item.value}}" data-index="{{index}}" data-field="value" bindinput="onNoteChange" />
      <text class="remove" data-index="{{index}}" bindtap="removeNote">×</text>
    </view>
    <view class="btn-outline" bindtap="addNote">＋ 添加备注</view>
  </view>
```
替换为：
```xml
  <!-- 简介 -->
  <view class="section">
    <view class="section-title">简介</view>
    <view class="field">
      <textarea
        class="input bio-input"
        placeholder="记录关于 TA 的一切…"
        value="{{form.bio}}"
        data-field="bio"
        bindinput="onInput"
        auto-height
        maxlength="-1"
      />
    </view>
  </view>
```

- [ ] **Step 3：在简介 section 之后添加教育经历 section**

在上一步替换后的 `</view>` 后，插入：
```xml
  <!-- 教育经历 -->
  <view class="section">
    <view class="section-title">教育经历</view>
    <view wx:for="{{form.education}}" wx:key="index" class="edu-entry">
      <view class="field">
        <input class="input" placeholder="学校名称" value="{{item.school}}" data-index="{{index}}" data-field="school" bindinput="onEducationChange" />
      </view>
      <view class="field">
        <input class="input" placeholder="学历/阶段（如：本科、高中）" value="{{item.degree}}" data-index="{{index}}" data-field="degree" bindinput="onEducationChange" />
      </view>
      <view class="field row">
        <input class="input flex" type="number" placeholder="入学年份" value="{{item.year_start}}" data-index="{{index}}" data-field="year_start" bindinput="onEducationChange" />
        <text style="color:var(--color-placeholder);padding:0 8rpx;">–</text>
        <input class="input flex" type="number" placeholder="毕业年份" value="{{item.year_end}}" data-index="{{index}}" data-field="year_end" bindinput="onEducationChange" />
        <view class="btn-sm danger" data-index="{{index}}" bindtap="removeEducation">删除</view>
      </view>
    </view>
    <view class="btn-outline" bindtap="addEducation">＋ 添加教育经历</view>
  </view>
```

- [ ] **Step 4：在微信开发者工具预览编辑页**

确认：
- 基本信息 section 有「昵称」输入框
- 简介 section 为多行 textarea
- 教育经历 section 可添加/删除条目

- [ ] **Step 5：提交**

```bash
git add pages/contact-edit/contact-edit.wxml
git commit -m "feat(contact-edit): add nickname input, bio textarea, education section"
```

---

## Task 7：contact-edit.wxss 新增样式

**Files:**
- Modify: `pages/contact-edit/contact-edit.wxss`

- [ ] **Step 1：在文件末尾（`.bd-confirm` 后）追加以下样式**

```css
/* bio textarea */
.bio-input {
  width: 100%;
  min-height: 120rpx;
  font-size: 32rpx;
  color: var(--color-primary);
  line-height: 1.7;
}

/* 教育经历条目 */
.edu-entry {
  border-bottom: 2rpx solid var(--color-bg);
  margin-bottom: 8rpx;
}
```

- [ ] **Step 2：去掉保存按钮渐变，改为纯色**

找到 `.save-btn` 规则（第 62-71 行）：
```css
.save-btn {
  margin: 48rpx var(--spacing-page) 32rpx;
  padding: 32rpx;
  background: linear-gradient(135deg, var(--color-accent) 0%, var(--color-accent-dark) 100%);
  color: #fff;
  border-radius: var(--radius-card);
  text-align: center;
  font-size: 32rpx; font-weight: 700;
  box-shadow: var(--shadow-elevated);
  letter-spacing: 2rpx;
}
```
替换为：
```css
.save-btn {
  margin: 48rpx var(--spacing-page) 32rpx;
  padding: 32rpx;
  background: #1a1a1a;
  color: #fff;
  border-radius: var(--radius-card);
  text-align: center;
  font-size: 32rpx; font-weight: 700;
  letter-spacing: 2rpx;
}
```

- [ ] **Step 3：提交**

```bash
git add pages/contact-edit/contact-edit.wxss
git commit -m "style(contact-edit): add bio/education styles, flatten save button"
```

---

## 自检清单

完成所有 Task 后，在微信开发者工具中逐一验证：

- [ ] 详情页头部：白底横排、头像圆形灰底、姓名粗体、关系灰色小字、编辑按钮右侧
- [ ] 详情页基本信息：昵称/生日/性别/排行各占一 cell，无数据时不显示该行
- [ ] 简介：有内容时显示分组，无内容时隐藏整组
- [ ] 教育经历：有数据时显示，学校粗体 + meta 灰色
- [ ] 家庭关系：配偶行正确显示；chip 为灰底无彩色
- [ ] 时间线：灰点 + 竖线，＋按钮在末尾
- [ ] 编辑页：昵称输入框在姓名下方
- [ ] 编辑页：简介为多行 textarea
- [ ] 编辑页：教育经历可添加/删除多条
- [ ] 旧数据兼容：有 `notes` 数组的旧联系人，详情页和编辑页均能正确转换显示

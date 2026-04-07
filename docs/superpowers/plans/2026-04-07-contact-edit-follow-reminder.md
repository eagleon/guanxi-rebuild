# Contact Edit Follow Reminder Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 从联系人编辑页移除“关系养护”区域及重要日期，改为在顶部提供“关注”按钮，用户点击后可选择一个在设置中配置的提醒日期。

**Architecture:** 直接修改现有 contact-edit 页面；在 JS 中删除 `important_dates` 逻辑，新增 `followReminderDate` 字段与提醒选项加载函数，从本地 storage（`followReminderDates`）读取，缺省回退到固定数组。点击关注按钮通过 `wx.showActionSheet` 让用户选择提醒日期，并同步更新 `form.follow_reminder_date`。WXML 中移除旧 section 并在英雄区加入按钮，WXSS 增加新样式。

**Tech Stack:** 原生微信小程序（WXML/WXSS/JS）、`wx.showActionSheet`、`wx.getStorageSync`

---

## 文件结构

| 文件 | 说明 |
|------|------|
| `pages/contact-edit/contact-edit.js` | 页面逻辑：清理重要日期/关系养护字段，新增关注按钮状态与提醒日期选择逻辑 |
| `pages/contact-edit/contact-edit.wxml` | 模板：移除重要日期 & 关系养护 section，添加关注按钮与显示当前提醒文字 |
| `pages/contact-edit/contact-edit.wxss` | 样式：关注按钮样式、英雄区布局微调 |

---

### Task 1: 更新 contact-edit.js 数据结构与逻辑

**Files:**
- Modify: `pages/contact-edit/contact-edit.js`

- [ ] **Step 1：移除 `important_dates` 与 `care_interval_days` 默认字段，并新增 `followReminderDate`**

```js
data: {
  form: {
    name: '',
    nickname: '',
    gender: 'unknown',
    relationship: '',
    hometown: '',
    tags: [],
    bio: '',
    education: [],
    birthday: { date: '', isLunar: false },
    follow_reminder_date: '',   // 新字段
    birth_order: null
  },
  // ...
  followReminderOptions: [],
  followReminderLoading: false
}
```

- [ ] **Step 2：在 `onLoad` 读取联系人数据时同步 `follow_reminder_date`**

```js
this.setData({
  form: {
    // ...
    birthday: bd,
    follow_reminder_date: c.follow_reminder_date || '',
    birth_order: c.birth_order || null
  },
  // ...
})
```

- [ ] **Step 3：新增默认提醒日期常量与加载函数**

```js
const DEFAULT_FOLLOW_REMINDERS = [
  { label: '当天提醒', value: 'today' },
  { label: '提前 3 天', value: '3d' },
  { label: '提前 7 天', value: '7d' }
]

loadFollowReminderOptions() {
  const stored = wx.getStorageSync('followReminderDates')
  if (Array.isArray(stored) && stored.length) {
    this.setData({ followReminderOptions: stored })
  } else {
    this.setData({ followReminderOptions: DEFAULT_FOLLOW_REMINDERS })
  }
}
```

在 `onLoad`/`onShow` 里调用 `this.loadFollowReminderOptions()`。

- [ ] **Step 4：新增关注按钮逻辑**

```js
async onFocusTap() {
  const options = this.data.followReminderOptions
  if (!options || !options.length) return
  const itemList = options.map(opt => opt.label)
  let res
  try {
    res = await wx.showActionSheet({ itemList })
  } catch (err) {
    return
  }
  const picked = options[res.tapIndex]
  this.setData({
    'form.follow_reminder_date': picked.value
  })
}
```

- [ ] **Step 5：保存时移除旧字段，保证 `follow_reminder_date` 写入**

```js
const payload = {
  ...form,
  follow_reminder_date: form.follow_reminder_date,
  avatar: this.data.avatar,
  photos: form.photos || []
}
delete payload.important_dates
delete payload.care_interval_days
```

在 `contacts.update/create` 时传入 `payload`。

- [ ] **Step 6：提交保存后验证**

在微信开发者工具打开联系人编辑页：
1. 点击关注按钮，选择一项，输入姓名并保存。
2. 重新进入编辑页，确认按钮下展示的提醒文字与存储一致（`wx.getStorageSync` 可手动设置自定义数组验证）。

---

### Task 2: 更新 contact-edit.wxml 模板

**Files:**
- Modify: `pages/contact-edit/contact-edit.wxml`

- [ ] **Step 1：在英雄区添加关注按钮与提醒展示**

```xml
<view class="hero-actions">
  <view class="focus-btn" bindtap="onFocusTap">
    <text>关注</text>
    <text class="focus-reminder" wx:if="{{form.follow_reminder_date}}">
      {{getReminderLabel(form.follow_reminder_date)}}
    </text>
  </view>
</view>
```

- [ ] **Step 2：移除重要日期 section 与关系养护 section**

删除原 `<view class="section">` 块中关于“重要日期”与“关系养护”的全部 WXML。

- [ ] **Step 3：提供当前选中提醒标签的显示 helper**

在 WXML 中使用 `getReminderLabel`（在 JS 内实现）：

```js
getReminderLabel(value) {
  const found = this.data.followReminderOptions.find(opt => opt.value === value)
  return found ? found.label : ''
}
```

- [ ] **Step 4：验证**

在编辑页顶部应出现“关注”按钮，点击弹出 ActionSheet，选择后按钮下方显示对应文案，页面不再出现“重要日期/关系养护”区块。

---

### Task 3: 更新 contact-edit.wxss 样式

**Files:**
- Modify: `pages/contact-edit/contact-edit.wxss`

- [ ] **Step 1：为关注按钮增加样式并微调英雄区**

```css
.hero-actions {
  position: absolute;
  top: 24rpx;
  right: 32rpx;
  display: flex;
}
.focus-btn {
  padding: 12rpx 28rpx;
  background: rgba(0,0,0,0.5);
  color: #fff;
  border-radius: 999rpx;
  font-size: 28rpx;
  display: flex;
  align-items: center;
  gap: 12rpx;
}
.focus-reminder {
  font-size: 22rpx;
  opacity: 0.8;
}
```

- [ ] **Step 2：移除与重要日期、关系养护相关的样式**

删除 `.important-date`、`#关系养护` 等样式块，确保页面无多余空白。

- [ ] **Step 3：验证**

预览编辑页：关注按钮在顶部显示，按钮背景半透明，文字对比度足够；页面无残留旧样式。

---

## 自检

1. **规格覆盖**：移除重要日期/关系养护、添加关注按钮、从设置读取提醒列表、下拉选择并显示。上述任务全部覆盖。
2. **占位符检查**：所有步骤均提供具体代码和命令，无 TBD/模糊描述。
3. **命名一致性**：字段统一使用 `follow_reminder_date`，helper 名称 `getReminderLabel` 在 JS/WXML 保持一致。

---

计划已保存至 `docs/superpowers/plans/2026-04-07-contact-edit-follow-reminder.md`。接下来有两种执行方式：

1. **Subagent-Driven（推荐）**：我将按任务依次派发子代理并在每步后复查。
2. **Inline Execution**：在当前会话直接按计划批量执行。

请选择执行方式。***

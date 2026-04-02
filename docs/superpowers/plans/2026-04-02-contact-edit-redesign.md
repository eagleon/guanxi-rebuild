# Contact-Edit 重设计实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将联系人编辑页升级为暖米白英雄区风格，新增籍贯字段和头像上传功能，与详情页视觉完全统一。

**Architecture:** 三文件全量替换——JS 新增 `hometown` 字段和 `chooseAvatar()` 方法；WXSS 删除旧 CSS 变量体系，重写为与详情页一致的暖米白硬编码样式；WXML 用英雄区替换旧头部，所有字段改用新 class 名。

**Tech Stack:** 原生微信小程序（WXML / WXSS / JS），微信云开发（`wx.cloud.uploadFile`），微信开发者工具预览调试，无自动化测试。

---

## 文件清单

| 文件 | 动作 |
|---|---|
| `pages/contact-edit/contact-edit.js` | 修改：新增 hometown、chooseAvatar，更新 onLoad/save |
| `pages/contact-edit/contact-edit.wxss` | 全量重写 |
| `pages/contact-edit/contact-edit.wxml` | 全量重写 |

---

## Task 1：contact-edit.js — 新增 hometown 字段与 chooseAvatar 方法

**Files:**
- Modify: `pages/contact-edit/contact-edit.js`

- [ ] **Step 1：在 `data.form` 中加入 `hometown: ''`**

找到第 9–21 行的 `form` 对象，在 `birth_order: null` 前加入新字段：

```js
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
  important_dates: [],
  care_interval_days: null,
  birth_order: null
},
```

- [ ] **Step 2：在 `onLoad` 的 `form` setData 中加入 `hometown`**

找到第 44–58 行的 `form:` 对象，在 `birth_order: c.birth_order || null` 后加入：

```js
hometown: c.hometown || '',
```

完整 form 对象应为：
```js
form: {
  name: c.name || '',
  nickname: c.nickname || '',
  gender: c.gender || 'unknown',
  relationship: c.relationship || '',
  hometown: c.hometown || '',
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

- [ ] **Step 3：更新 `save()` 中新建联系人时的 avatar 字段**

找到第 257–263 行的 `contacts.create({...})` 调用，将 `avatar: ''` 改为 `avatar: this.data.avatar`：

```js
await contacts.create({
  ...form,
  avatar: this.data.avatar,
  photos: [],
  parent_id: null,
  last_interaction_at: null
})
```

- [ ] **Step 4：在 `save()` 上方添加 `chooseAvatar()` 方法**

在第 246 行（`async save()` 前）插入：

```js
chooseAvatar() {
  wx.chooseMedia({
    count: 1,
    mediaType: ['image'],
    sourceType: ['album', 'camera'],
    success: (res) => {
      const tempPath = res.tempFiles[0].tempFilePath
      const cloudPath = `avatars/${Date.now()}_${Math.random().toString(36).slice(2)}.jpg`
      wx.cloud.uploadFile({
        cloudPath,
        filePath: tempPath,
        success: (r) => {
          this.setData({ avatar: r.fileID })
        },
        fail: () => {
          wx.showToast({ title: '头像上传失败', icon: 'none' })
        }
      })
    }
  })
},
```

- [ ] **Step 5：提交**

```bash
git add pages/contact-edit/contact-edit.js
git commit -m "feat(contact-edit): add hometown field and chooseAvatar method"
```

---

## Task 2：contact-edit.wxss — 全量重写

**Files:**
- Modify: `pages/contact-edit/contact-edit.wxss`

- [ ] **Step 1：将文件完整替换为以下内容**

```css
/* pages/contact-edit/contact-edit.wxss */

.page { background: #fdfaf5; padding-bottom: 60rpx; }

/* ══════════════════════════
   英雄区
══════════════════════════ */
.hero {
  width: 100%; height: 240rpx;
  position: relative; overflow: hidden;
  flex-shrink: 0;
}
.hero-img { width: 100%; height: 100%; display: block; }

.hero-texture {
  width: 100%; height: 100%;
  background: linear-gradient(145deg, #ede5d8 0%, #e0d5c5 40%, #d4c8b5 100%);
  position: relative;
}
.tex-ring {
  position: absolute; border-radius: 50%;
  border: 2rpx solid rgba(255,255,255,0.22);
}
.tex-ring-1 { width: 400rpx; height: 400rpx; top: -100rpx; right: -100rpx; }
.tex-ring-2 { width: 220rpx; height: 220rpx; top: 30rpx;  right: 30rpx; }
.tex-ring-3 { width: 110rpx; height: 110rpx; bottom: 70rpx; left: 44rpx; }
.tex-ring-4 { width: 160rpx; height: 160rpx; bottom: -20rpx; left: -20rpx; }

.tex-initial-wrap {
  position: absolute; top: 50%; left: 50%;
  transform: translate(-50%, -60%);
  display: inline-block;
}
.tex-initial {
  font-size: 160rpx; font-weight: 900;
  color: rgba(255,255,255,0.28);
  letter-spacing: -6rpx; line-height: 1;
  display: block;
}

/* 头像上传徽章（无头像时，挂在首字右下角） */
.avatar-badge {
  position: absolute; bottom: 0; right: -24rpx;
  width: 48rpx; height: 48rpx; border-radius: 50%;
  background: rgba(0,0,0,0.45);
  border: 3rpx solid rgba(255,255,255,0.5);
  display: flex; align-items: center; justify-content: center;
  font-size: 28rpx; color: #fff;
}
/* 有头像时，徽章固定在英雄区右下 */
.avatar-badge-photo {
  position: absolute; bottom: 24rpx; right: 32rpx;
}

.hero-gradient {
  position: absolute; inset: 0;
  background: linear-gradient(to bottom,
    transparent 0%,
    transparent 32%,
    rgba(253,250,245,0.50) 62%,
    rgba(253,250,245,0.96) 88%,
    #fdfaf5 100%
  );
}

.hero-info {
  position: absolute; bottom: 24rpx; left: 32rpx; right: 32rpx;
}
.hi-name {
  font-size: 44rpx; font-weight: 800; color: #111;
  letter-spacing: -1rpx; display: block;
}
.hi-name-ph { color: #ccc; }
.hi-rel { font-size: 24rpx; color: #666; margin-top: 6rpx; display: block; }

/* ══════════════════════════
   内容区
══════════════════════════ */
.sec-title {
  display: block;
  font-size: 22rpx; color: #c0bab2;
  letter-spacing: 3rpx; text-transform: uppercase;
  padding: 24rpx 32rpx 8rpx;
}

.group-card {
  background: #ffffff;
  border-radius: 16rpx;
  border: 1rpx solid #ede9e4;
  margin: 0 24rpx 16rpx;
  overflow: hidden;
}

/* 上下型字段 */
.ef-row {
  padding: 20rpx 24rpx;
  border-bottom: 1rpx solid #f5f1ec;
}
.ef-row:last-child { border-bottom: none; }
.ef-label { font-size: 22rpx; color: #c0bab2; display: block; margin-bottom: 8rpx; }
.ef-required { color: #e07070; }
.ef-input { font-size: 30rpx; color: #1a1a1a; width: 100%; }
.ef-textarea {
  width: 100%; min-height: 120rpx;
  font-size: 30rpx; color: #1a1a1a; line-height: 1.7;
}

/* 横排型字段 */
.ef-cell {
  display: flex; justify-content: space-between; align-items: center;
  padding: 28rpx 24rpx;
  border-bottom: 1rpx solid #f5f1ec;
}
.ef-cell:last-child { border-bottom: none; }
.ef-cell-label { font-size: 30rpx; color: #1a1a1a; flex: 1; }
.ef-cell-right { display: flex; align-items: center; gap: 8rpx; }
.ef-cell-val  { font-size: 30rpx; color: #bbb; }
.ef-cell-ph   { color: #ccc; }
.ef-cell-arrow { font-size: 34rpx; color: #bbb; line-height: 1; }

/* 标签 */
.tag-chips {
  display: flex; flex-wrap: wrap; gap: 10rpx;
  padding: 16rpx 24rpx 0;
}
.tag-chip {
  display: flex; align-items: center; gap: 8rpx;
  font-size: 26rpx; color: #555;
  background: rgba(0,0,0,0.07); padding: 6rpx 18rpx; border-radius: 40rpx;
}
.tag-chip-remove { color: #999; font-size: 28rpx; }
.tag-input-row {
  display: flex; align-items: center; gap: 16rpx;
  padding: 16rpx 24rpx;
}
.tag-input { flex: 1; }
.tag-add-btn {
  padding: 12rpx 28rpx; background: #1a1a1a; color: #fff;
  border-radius: 8rpx; font-size: 26rpx; flex-shrink: 0;
}

/* 条目分隔（重要日期 / 教育经历）
   entry-sep 之间以 2rpx 线分隔；
   最后一条与 btn-outline 的间距靠 entry-sep 自身 border-bottom 实现，
   btn-outline 不加 border-top 避免双线 */
.entry-sep { border-bottom: 2rpx solid #f5f1ec; }

/* ＋ 添加按钮 */
.btn-outline {
  padding: 22rpx 24rpx;
  text-align: center; font-size: 28rpx; color: #c0bab2;
}

/* 删除按钮 */
.btn-danger {
  font-size: 26rpx; color: #d4756b;
  background: transparent; flex-shrink: 0; padding: 4rpx 0;
}

/* 保存按钮 */
.save-btn {
  margin: 48rpx 24rpx 32rpx;
  padding: 32rpx;
  background: #1a1a1a; color: #fff;
  border-radius: 48rpx;
  text-align: center;
  font-size: 32rpx; font-weight: 700; letter-spacing: 2rpx;
}
.save-btn.disabled { opacity: 0.6; }

/* 生日选择器底部弹出 */
.bd-mask {
  position: fixed; top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.4);
  display: flex; align-items: flex-end;
  z-index: 999;
}
.bd-sheet {
  width: 100%;
  background: #fdfaf5;
  border-radius: 32rpx 32rpx 0 0;
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
}
.bd-header { padding: 40rpx 32rpx 0; text-align: center; }
.bd-title   { font-size: 34rpx; font-weight: 700; color: #1a1a1a; display: block; }
.bd-subtitle { font-size: 28rpx; color: #c0bab2; display: block; margin-top: 8rpx; }
.bd-picker  { height: 440rpx; width: 100%; }
.bd-item    { line-height: 88rpx; text-align: center; font-size: 34rpx; color: #555; }
.bd-indicator {
  border-top: 1rpx solid #ede9e4;
  border-bottom: 1rpx solid #ede9e4;
}
.bd-toggles { margin: 0 32rpx; border-top: 1rpx solid #ede9e4; }
.bd-toggle-row {
  display: flex; justify-content: space-between; align-items: center;
  padding: 24rpx 0; border-bottom: 1rpx solid #ede9e4;
}
.bd-toggle-label { font-size: 30rpx; color: #1a1a1a; }
.bd-actions { display: flex; gap: 16rpx; padding: 24rpx 32rpx 32rpx; }
.bd-cancel {
  flex: 1; text-align: center; padding: 28rpx;
  background: #f3efe9; border-radius: 48rpx;
  font-size: 30rpx; color: #555;
}
.bd-confirm {
  flex: 2; text-align: center; padding: 28rpx;
  background: #1a1a1a; border-radius: 48rpx;
  font-size: 30rpx; color: #fff; font-weight: 600;
}
```

- [ ] **Step 2：提交**

```bash
git add pages/contact-edit/contact-edit.wxss
git commit -m "style(contact-edit): full rewrite - warm cream hero palette"
```

---

## Task 3：contact-edit.wxml — 全量重写

**Files:**
- Modify: `pages/contact-edit/contact-edit.wxml`

- [ ] **Step 1：将文件完整替换为以下内容**

```xml
<!-- pages/contact-edit/contact-edit.wxml -->
<scroll-view scroll-y class="page">

  <!-- ── 英雄区 ── -->
  <view class="hero">
    <!-- 有头像：全铺 -->
    <image wx:if="{{avatar}}" src="{{avatar}}" mode="aspectFill" class="hero-img" />
    <!-- 无头像：纹理占位 -->
    <view wx:else class="hero-texture">
      <view class="tex-ring tex-ring-1"></view>
      <view class="tex-ring tex-ring-2"></view>
      <view class="tex-ring tex-ring-3"></view>
      <view class="tex-ring tex-ring-4"></view>
      <view class="tex-initial-wrap">
        <text class="tex-initial">{{form.name ? form.name[0] : '?'}}</text>
        <view class="avatar-badge" bindtap="chooseAvatar">＋</view>
      </view>
    </view>
    <!-- 渐变叠层 -->
    <view class="hero-gradient"></view>
    <!-- 有头像时的上传徽章（固定右下角） -->
    <view wx:if="{{avatar}}" class="avatar-badge avatar-badge-photo" bindtap="chooseAvatar">＋</view>
    <!-- 信息叠层 -->
    <view class="hero-info">
      <text class="hi-name {{form.name ? '' : 'hi-name-ph'}}">{{form.name || '未填写姓名'}}</text>
      <text class="hi-rel" wx:if="{{form.relationship}}">{{form.relationship}}</text>
    </view>
  </view>

  <!-- ── 基本信息 ── -->
  <text class="sec-title">基本信息</text>
  <view class="group-card">
    <view class="ef-row">
      <text class="ef-label">姓名 <text class="ef-required">*</text></text>
      <input class="ef-input" placeholder="请输入姓名" value="{{form.name}}" data-field="name" bindinput="onInput" />
    </view>
    <view class="ef-row">
      <text class="ef-label">昵称</text>
      <input class="ef-input" placeholder="留空表示无昵称" value="{{form.nickname}}" data-field="nickname" bindinput="onInput" />
    </view>
    <view class="ef-cell">
      <text class="ef-cell-label">性别</text>
      <picker range="{{genderOptions}}" bindchange="onGenderChange">
        <view class="ef-cell-right">
          <text class="ef-cell-val">{{genderOptions[genderValues.indexOf(form.gender)]}}</text>
          <text class="ef-cell-arrow">›</text>
        </view>
      </picker>
    </view>
    <view class="ef-row">
      <text class="ef-label">与我的关系</text>
      <input class="ef-input" placeholder="如：大学最好的朋友" value="{{form.relationship}}" data-field="relationship" bindinput="onInput" />
    </view>
    <view class="ef-row">
      <text class="ef-label">籍贯</text>
      <input class="ef-input" placeholder="如：北京" value="{{form.hometown}}" data-field="hometown" bindinput="onInput" />
    </view>
    <view class="ef-row">
      <text class="ef-label">排行（兄弟姐妹中，1=最大）</text>
      <input class="ef-input" type="number" placeholder="留空表示未设置" value="{{form.birth_order}}" data-field="birth_order" bindinput="onInput" />
    </view>
  </view>

  <!-- ── 标签 ── -->
  <text class="sec-title">标签</text>
  <view class="group-card">
    <view class="tag-chips" wx:if="{{form.tags.length}}">
      <view wx:for="{{form.tags}}" wx:key="*this" class="tag-chip">
        <text>{{item}}</text>
        <text class="tag-chip-remove" data-index="{{index}}" bindtap="removeTag">×</text>
      </view>
    </view>
    <view class="tag-input-row">
      <input class="ef-input tag-input" placeholder="输入标签后点添加" value="{{tagInput}}" bindinput="onTagInput" />
      <view class="tag-add-btn" bindtap="addTag">添加</view>
    </view>
  </view>

  <!-- ── 生日 ── -->
  <text class="sec-title">生日</text>
  <view class="group-card">
    <view class="ef-cell" bindtap="openBirthdayPicker">
      <text class="ef-cell-label">生日日期</text>
      <view class="ef-cell-right">
        <text class="ef-cell-val {{birthdayDisplay ? '' : 'ef-cell-ph'}}">{{birthdayDisplay || '点击选择'}}</text>
        <text class="ef-cell-arrow">›</text>
      </view>
    </view>
  </view>

  <!-- ── 重要日期 ── -->
  <text class="sec-title">重要日期</text>
  <view class="group-card">
    <view wx:for="{{form.important_dates}}" wx:key="index" class="entry-sep">
      <view class="ef-row">
        <text class="ef-label">日期名称</text>
        <input class="ef-input" placeholder="如：结婚纪念日" value="{{item.label}}" data-index="{{index}}" data-field="label" bindinput="onImportantDateChange" />
      </view>
      <view class="ef-row">
        <text class="ef-label">日期</text>
        <input class="ef-input" placeholder="YYYY-MM-DD" value="{{item.date}}" data-index="{{index}}" data-field="date" bindinput="onImportantDateChange" />
      </view>
      <view class="ef-cell">
        <text class="ef-cell-label">农历</text>
        <view class="ef-cell-right">
          <switch checked="{{item.isLunar}}" data-index="{{index}}" data-field="isLunar" bindchange="onImportantDateChange" color="#1a1a1a" />
          <view class="btn-danger" data-index="{{index}}" bindtap="removeImportantDate">删除</view>
        </view>
      </view>
    </view>
    <view class="btn-outline" bindtap="addImportantDate">＋ 添加重要日期</view>
  </view>

  <!-- ── 简介 ── -->
  <text class="sec-title">简介</text>
  <view class="group-card">
    <view class="ef-row" style="border-bottom:none">
      <textarea
        class="ef-input ef-textarea"
        placeholder="记录关于 TA 的一切…"
        value="{{form.bio}}"
        data-field="bio"
        bindinput="onInput"
        auto-height
        maxlength="-1"
      />
    </view>
  </view>

  <!-- ── 教育经历 ── -->
  <text class="sec-title">教育经历</text>
  <view class="group-card">
    <view wx:for="{{form.education}}" wx:key="index" class="entry-sep">
      <view class="ef-row">
        <text class="ef-label">学校名称</text>
        <input class="ef-input" placeholder="学校名称" value="{{item.school}}" data-index="{{index}}" data-field="school" bindinput="onEducationChange" />
      </view>
      <view class="ef-row">
        <text class="ef-label">学历/阶段</text>
        <input class="ef-input" placeholder="如：本科、高中" value="{{item.degree}}" data-index="{{index}}" data-field="degree" bindinput="onEducationChange" />
      </view>
      <view class="ef-cell">
        <view style="display:flex;align-items:center;gap:12rpx;flex:1">
          <input class="ef-input" style="width:120rpx" type="number" placeholder="入学年份" value="{{item.year_start}}" data-index="{{index}}" data-field="year_start" bindinput="onEducationChange" />
          <text style="color:#c0bab2">–</text>
          <input class="ef-input" style="width:120rpx" type="number" placeholder="毕业年份" value="{{item.year_end}}" data-index="{{index}}" data-field="year_end" bindinput="onEducationChange" />
        </view>
        <view class="btn-danger" data-index="{{index}}" bindtap="removeEducation">删除</view>
      </view>
    </view>
    <view class="btn-outline" bindtap="addEducation">＋ 添加教育经历</view>
  </view>

  <!-- ── 关系养护 ── -->
  <text class="sec-title">关系养护</text>
  <view class="group-card">
    <view class="ef-cell">
      <text class="ef-cell-label">联系提醒间隔</text>
      <picker range="{{careOptions}}" bindchange="onCareChange">
        <view class="ef-cell-right">
          <text class="ef-cell-val">{{careOptions[careValues.indexOf(form.care_interval_days)]}}</text>
          <text class="ef-cell-arrow">›</text>
        </view>
      </picker>
    </view>
  </view>

  <view class="save-btn {{saving ? 'disabled' : ''}}" bindtap="save">
    {{saving ? '保存中…' : '保存'}}
  </view>

</scroll-view>

<!-- 生日滚轮选择器（fixed 层，在 scroll-view 外） -->
<view wx:if="{{bdPicker.show}}" class="bd-mask" bindtap="closeBirthdayPicker">
  <view class="bd-sheet" catchtap>
    <view class="bd-header">
      <text class="bd-title">选择日期</text>
      <text class="bd-subtitle">{{bdPicker.displayStr}}</text>
    </view>
    <picker-view
      class="bd-picker"
      value="{{bdPicker.value}}"
      bindchange="onBdPickerChange"
      indicator-class="bd-indicator"
    >
      <picker-view-column wx:if="{{bdPicker.hasYear}}">
        <view wx:for="{{bdYearList}}" wx:key="*this" class="bd-item">{{item}}</view>
      </picker-view-column>
      <picker-view-column>
        <view wx:for="{{bdMonthList}}" wx:key="*this" class="bd-item">{{item}}</view>
      </picker-view-column>
      <picker-view-column>
        <view wx:for="{{bdDayList}}" wx:key="*this" class="bd-item">{{item}}</view>
      </picker-view-column>
    </picker-view>
    <view class="bd-toggles">
      <view class="bd-toggle-row">
        <text class="bd-toggle-label">农历</text>
        <switch checked="{{bdPicker.isLunar}}" bindchange="onBdLunarChange" color="#1a1a1a" />
      </view>
      <view class="bd-toggle-row">
        <text class="bd-toggle-label">输入年份</text>
        <switch checked="{{bdPicker.hasYear}}" bindchange="onBdHasYearChange" color="#1a1a1a" />
      </view>
    </view>
    <view class="bd-actions">
      <view class="bd-cancel" bindtap="closeBirthdayPicker">取消</view>
      <view class="bd-confirm" bindtap="confirmBirthday">确定</view>
    </view>
  </view>
</view>
```

- [ ] **Step 2：提交**

```bash
git add pages/contact-edit/contact-edit.wxml
git commit -m "feat(contact-edit): hero redesign with avatar badge and hometown field"
```

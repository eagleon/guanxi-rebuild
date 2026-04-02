# Contact-Detail Hero 重设计实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将联系人详情页头部升级为全屏英雄区：有照片时全铺首图，无照片时显示暖色纹理+首字水印，整体采用暖米白调性。

**Architecture:** 三个文件全量替换——JS 新增 `heroImage` 字段；WXSS 删除旧头部/分组样式，新增英雄区+暖色卡片样式；WXML 用新英雄区替换旧 header，其余内容结构保持但类名更新。

**Tech Stack:** 原生微信小程序（WXML/WXSS/JS），微信开发者工具预览调试，无自动化测试。

---

## 文件清单

| 文件 | 动作 |
|---|---|
| `pages/contact-detail/contact-detail.js` | 修改：`data` 加 `heroImage`，`loadData` 中计算并写入 |
| `pages/contact-detail/contact-detail.wxss` | 全量重写 |
| `pages/contact-detail/contact-detail.wxml` | 全量重写 |

---

## Task 1：contact-detail.js 新增 heroImage

**Files:**
- Modify: `pages/contact-detail/contact-detail.js`

- [ ] **Step 1：在 `data` 对象中加入 `heroImage: ''`**

找到第 6-16 行的 `data` 对象，将 `loading: true` 前一行加入新字段：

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
  heroImage: '',
  loading: true
},
```

- [ ] **Step 2：在 `loadData` 中计算 heroImage**

找到以下这行（约第 63 行 educationList 定义结束后）：
```js
      // 预处理互动记录日期，WXML 不支持直接调用 Page 方法
```

在该行**上方**插入：
```js
      // 英雄图：取 photos[0]，无图时为空字符串
      const heroImage = (c.photos && c.photos.length) ? c.photos[0] : ''
```

- [ ] **Step 3：在 `setData` 调用中加入 `heroImage`**

找到 `this.setData({` 调用（约第 130 行），在 `loading: false` 前加入：
```js
        heroImage,
```

完整 setData 应为：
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
        heroImage,
        loading: false
      })
```

- [ ] **Step 4：提交**

```bash
git add pages/contact-detail/contact-detail.js
git commit -m "feat(contact-detail): add heroImage field from first photo"
```

---

## Task 2：contact-detail.wxss 全量重写

**Files:**
- Modify: `pages/contact-detail/contact-detail.wxss`

- [ ] **Step 1：将文件完整替换为以下内容**

```css
/* pages/contact-detail/contact-detail.wxss */

.loading {
  display: flex; align-items: center; justify-content: center;
  height: 100vh; color: #c0bab2;
}

.page { height: 100vh; background: #fdfaf5; }

/* ══════════════════════════
   英雄区
══════════════════════════ */
.hero {
  width: 100%; height: 420rpx;
  position: relative; overflow: hidden;
  flex-shrink: 0;
}

/* 有照片：全铺图 */
.hero-img {
  width: 100%; height: 100%;
  display: block;
}

/* 无照片：纹理背景 */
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
.tex-initial {
  position: absolute; top: 50%; left: 50%;
  transform: translate(-50%, -60%);
  font-size: 160rpx; font-weight: 900;
  color: rgba(255,255,255,0.28);
  letter-spacing: -6rpx; line-height: 1;
}

/* 底部渐变叠层（有图/无图均用） */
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

/* 编辑按钮 */
.hero-edit {
  position: absolute; top: 24rpx; right: 32rpx;
  width: 56rpx; height: 56rpx; border-radius: 50%;
  background: rgba(255,255,255,0.65);
  display: flex; align-items: center; justify-content: center;
  font-size: 28rpx; color: #444; letter-spacing: 4rpx; line-height: 1;
}

/* 信息叠层 */
.hero-info {
  position: absolute; bottom: 24rpx; left: 32rpx; right: 32rpx;
}
.hi-name {
  font-size: 44rpx; font-weight: 800; color: #111;
  letter-spacing: -1rpx; display: block;
}
.hi-rel {
  font-size: 24rpx; color: #666; margin-top: 6rpx; display: block;
}
.hi-tags { display: flex; gap: 8rpx; margin-top: 10rpx; flex-wrap: wrap; }
.hi-tag {
  font-size: 22rpx; color: #555;
  background: rgba(0,0,0,0.07); padding: 4rpx 16rpx; border-radius: 40rpx;
}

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

/* 基本信息行 */
.g-row {
  display: flex; justify-content: space-between; align-items: center;
  padding: 22rpx 24rpx;
  border-bottom: 1rpx solid #f5f1ec;
}
.g-row:last-child { border-bottom: none; }
.g-label { font-size: 26rpx; color: #bbb; }
.g-val   { font-size: 26rpx; color: #1a1a1a; font-weight: 500; text-align: right; max-width: 60%; }

/* 简介 */
.bio-text {
  display: block;
  font-size: 26rpx; color: #555; line-height: 1.7;
  padding: 22rpx 24rpx;
}

/* 图片网格 */
.photo-grid { display: flex; flex-wrap: wrap; gap: 10rpx; padding: 16rpx 24rpx; }
.photo-item { width: 110rpx; height: 110rpx; border-radius: 12rpx; overflow: hidden; }
.photo-img  { width: 100%; height: 100%; }
.photo-add  {
  width: 110rpx; height: 110rpx; border-radius: 12rpx;
  border: 2rpx dashed #ddd;
  display: flex; align-items: center; justify-content: center;
  font-size: 48rpx; color: #ccc;
}

/* 教育经历 */
.edu-item { padding: 20rpx 24rpx; border-bottom: 1rpx solid #f5f1ec; }
.edu-item:last-child { border-bottom: none; }
.edu-school { font-size: 28rpx; font-weight: 600; color: #1a1a1a; display: block; }
.edu-meta   { font-size: 22rpx; color: #bbb; margin-top: 4rpx; display: block; }

/* 家庭关系 */
.rel-section { padding: 16rpx 24rpx; border-bottom: 1rpx solid #f5f1ec; }
.rel-section:last-child { border-bottom: none; }
.rel-label { font-size: 20rpx; color: #c0bab2; letter-spacing: 2rpx; display: block; margin-bottom: 12rpx; }
.chip-row  { display: flex; flex-wrap: wrap; gap: 10rpx; }
.chip {
  font-size: 26rpx; color: #444;
  background: #f3efe9; padding: 8rpx 20rpx; border-radius: 40rpx;
}

/* 时间线 */
.tl-item {
  display: flex; gap: 16rpx;
  padding: 20rpx 24rpx;
  border-bottom: 1rpx solid #f5f1ec;
}
.tl-item:last-child { border-bottom: none; }
.tl-left { display: flex; flex-direction: column; align-items: center; }
.tl-dot  { width: 12rpx; height: 12rpx; border-radius: 50%; background: #d5cfc8; margin-top: 4rpx; flex-shrink: 0; }
.tl-line { width: 2rpx; flex: 1; background: #ede9e4; margin-top: 6rpx; }
.tl-body { flex: 1; }
.tl-date    { font-size: 22rpx; color: #c0bab2; display: block; }
.tl-content { font-size: 26rpx; color: #333; margin-top: 4rpx; display: block; line-height: 1.5; }
.tl-add {
  padding: 22rpx 24rpx;
  font-size: 26rpx; color: #c0bab2; text-align: center;
}
.tl-empty {
  padding: 22rpx 24rpx;
  font-size: 26rpx; color: #c0bab2;
}
```

- [ ] **Step 2：在微信开发者工具确认样式编译无报错**

在开发者工具 → WXML 面板确认无红色错误提示。

- [ ] **Step 3：提交**

```bash
git add pages/contact-detail/contact-detail.wxss
git commit -m "style(contact-detail): hero redesign - warm cream palette"
```

---

## Task 3：contact-detail.wxml 全量重写

**Files:**
- Modify: `pages/contact-detail/contact-detail.wxml`

- [ ] **Step 1：将文件完整替换为以下内容**

```xml
<!-- pages/contact-detail/contact-detail.wxml -->
<view wx:if="{{loading}}" class="loading">加载中…</view>

<scroll-view wx:elif="{{contact}}" scroll-y class="page">

  <!-- ── 英雄区 ── -->
  <view class="hero">
    <!-- 有照片：全铺首图 -->
    <image wx:if="{{heroImage}}" src="{{heroImage}}" mode="aspectFill" class="hero-img" />
    <!-- 无照片：纹理占位 -->
    <view wx:else class="hero-texture">
      <view class="tex-ring tex-ring-1"></view>
      <view class="tex-ring tex-ring-2"></view>
      <view class="tex-ring tex-ring-3"></view>
      <view class="tex-ring tex-ring-4"></view>
      <text class="tex-initial">{{contact.avatarInitial}}</text>
    </view>
    <!-- 底部渐变叠层 -->
    <view class="hero-gradient"></view>
    <!-- 编辑按钮 -->
    <view class="hero-edit" bindtap="goEdit">···</view>
    <!-- 信息叠层 -->
    <view class="hero-info">
      <text class="hi-name">{{contact.name}}</text>
      <text class="hi-rel" wx:if="{{contact.relationship}}">{{contact.relationship}}</text>
      <view class="hi-tags" wx:if="{{contact.tags && contact.tags.length}}">
        <text wx:for="{{contact.tags}}" wx:key="*this" class="hi-tag">{{item}}</text>
      </view>
    </view>
  </view>

  <!-- ── 基本信息 ── -->
  <text class="sec-title">基本信息</text>
  <view class="group-card">
    <view class="g-row" wx:if="{{contact.nickname}}">
      <text class="g-label">昵称</text>
      <text class="g-val">{{contact.nickname}}</text>
    </view>
    <view class="g-row" wx:if="{{contact.birthdayDisplay}}">
      <text class="g-label">生日</text>
      <text class="g-val">{{contact.birthdayDisplay}}</text>
    </view>
    <view class="g-row" wx:if="{{contact.gender && contact.gender !== 'unknown'}}">
      <text class="g-label">性别</text>
      <text class="g-val">{{contact.gender === 'male' ? '男' : '女'}}</text>
    </view>
    <view class="g-row" wx:if="{{contact.birth_order}}">
      <text class="g-label">排行</text>
      <text class="g-val">第{{contact.birth_order}}</text>
    </view>
  </view>

  <!-- ── 简介（有内容时显示） ── -->
  <block wx:if="{{contact.notesText}}">
    <text class="sec-title">简介</text>
    <view class="group-card">
      <text class="bio-text">{{contact.notesText}}</text>
    </view>
  </block>

  <!-- ── 图片 ── -->
  <text class="sec-title">图片</text>
  <view class="group-card">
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

  <!-- ── 教育经历（有数据时显示） ── -->
  <block wx:if="{{educationList.length}}">
    <text class="sec-title">教育经历</text>
    <view class="group-card">
      <view wx:for="{{educationList}}" wx:key="index" class="edu-item">
        <text class="edu-school">{{item.school}}</text>
        <text class="edu-meta" wx:if="{{item.meta}}">{{item.meta}}</text>
      </view>
    </view>
  </block>

  <!-- ── 家庭关系（有数据时显示） ── -->
  <block wx:if="{{parents.length || spouses.length || siblings.length || descendants.length}}">
    <text class="sec-title">家庭关系</text>
    <view class="group-card">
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

  <!-- ── 互动记录 ── -->
  <text class="sec-title">互动记录</text>
  <view class="group-card">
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

打开联系人详情页，确认：
- 有照片的联系人：顶部显示全屏英雄图，底部渐变至奶白，姓名/关系叠层
- 无照片的联系人：纹理背景 + 圆环 + 首字水印，相同信息叠层
- 「···」按钮右上角显示
- 内容区白色圆角卡片，背景暖米白
- 时间线竖线连接，末尾 ＋ 按钮

- [ ] **Step 3：提交**

```bash
git add pages/contact-detail/contact-detail.wxml
git commit -m "feat(contact-detail): hero full-bleed image with warm cream content"
```

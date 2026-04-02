# 联系人详情页英雄重设计

## 目标

将联系人详情页头部从「横排头像行」升级为「全屏英雄区」，有照片时全铺首图，无照片时展示暖色纹理占位，整体风格保持暖米白调性。不改动任何云函数或数据模型。

---

## 设计规格

### 英雄区（Hero）

**有照片时：**
- 取 `contact.photos[0]` 作为英雄图，`mode="aspectFill"` 全铺
- 高度：`420rpx`
- 底部渐变叠层（绝对定位覆盖）：
  ```
  linear-gradient(to bottom,
    transparent 0%,
    transparent 32%,
    rgba(253,250,245,0.5) 62%,
    rgba(253,250,245,0.96) 88%,
    #fdfaf5 100%
  )
  ```
- 信息叠层（绝对定位，底部）：姓名 + 关系 + 标签

**无照片时（纹理占位）：**
- 背景：`linear-gradient(145deg, #ede5d8 0%, #e0d5c5 40%, #d4c8b5 100%)`
- 装饰圆环：4 个绝对定位圆形，`border: 1rpx solid rgba(255,255,255,0.22)`，大小分别为 400/220/110/160rpx，分布于右上和左下角
- 首字水印：联系人姓名第一个字，`font-size: 160rpx`，`color: rgba(255,255,255,0.28)`，居中偏上
- 底部相同渐变叠层
- 信息叠层与有图版完全相同

**信息叠层（hero-info）：**
- 位置：`bottom: 24rpx; left: 32rpx; right: 32rpx`
- 姓名：`font-size: 44rpx; font-weight: 800; color: #111; letter-spacing: -1rpx`
- 关系：`font-size: 24rpx; color: #666; margin-top: 6rpx`（无关系时隐藏）
- 标签 chips：`font-size: 22rpx; color: #555; background: rgba(0,0,0,0.07); padding: 4rpx 16rpx; border-radius: 40rpx`（无标签时隐藏）

**编辑按钮（"···"）：**
- 位置：`top: 24rpx; right: 32rpx`（绝对定位，浮于英雄区上方）
- 样式：`width: 56rpx; height: 56rpx; border-radius: 50%; background: rgba(255,255,255,0.65)`
- 文字：`font-size: 28rpx; color: #444; letter-spacing: 4rpx`
- `bindtap="goEdit"`

---

### 内容区

背景色：`#fdfaf5`（页面级，hero 渐变的延续色）

**分组标题（section title）：**
```css
font-size: 22rpx; color: #c0bab2;
letter-spacing: 3rpx; text-transform: uppercase;
padding: 24rpx 32rpx 8rpx;
```

**卡片（group card）：**
```css
background: #ffffff;
border-radius: 16rpx;
border: 1rpx solid #ede9e4;
margin: 0 24rpx 16rpx;
overflow: hidden;
```

**行（row cell）：**
```css
display: flex; justify-content: space-between; align-items: center;
padding: 22rpx 24rpx;
border-bottom: 1rpx solid #f5f1ec;
```
最后一行无底部边框。

**标签（label）：** `font-size: 26rpx; color: #bbb`
**值（value）：** `font-size: 26rpx; color: #1a1a1a; font-weight: 500`

**简介文本：**
```css
font-size: 26rpx; color: #555; line-height: 1.7; padding: 22rpx 24rpx;
```

**图片网格（card 内）：**
- 内边距 `16rpx 24rpx`
- 每张缩略图 `110rpx × 110rpx`，`border-radius: 12rpx`
- 上传按钮同尺寸，`border: 2rpx dashed #ddd`

**家庭关系 chip 行（card 内）：**
- `rel-label`：`font-size: 20rpx; color: #c0bab2; letter-spacing: 2rpx; text-transform: uppercase; display: block; margin-bottom: 12rpx`
- `chip`：`font-size: 26rpx; color: #444; background: #f3efe9; padding: 8rpx 20rpx; border-radius: 40rpx`

**时间线（card 内）：**
- `tl-dot`：`width: 12rpx; height: 12rpx; border-radius: 50%; background: #d5cfc8`
- `tl-line`：`width: 2rpx; flex: 1; background: #ede9e4; margin-top: 6rpx`（最后一项隐藏）
- `tl-date`：`font-size: 22rpx; color: #c0bab2`
- `tl-content`：`font-size: 26rpx; color: #333; margin-top: 4rpx; line-height: 1.5`
- ＋ 按钮：`font-size: 26rpx; color: #c0bab2; text-align: center; padding: 22rpx`

---

## WXML 结构

```
<scroll-view scroll-y class="page">

  <!-- 英雄区 -->
  <view class="hero">
    <!-- 有照片 -->
    <image wx:if="{{heroImage}}" src="{{heroImage}}" mode="aspectFill" class="hero-img" />
    <!-- 无照片：纹理 -->
    <view wx:else class="hero-texture">
      <view class="tex-ring tex-ring-1" />
      <view class="tex-ring tex-ring-2" />
      <view class="tex-ring tex-ring-3" />
      <view class="tex-ring tex-ring-4" />
      <text class="tex-initial">{{contact.avatarInitial}}</text>
    </view>
    <!-- 渐变叠层 -->
    <view class="hero-gradient" />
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

  <!-- 基本信息 -->
  <text class="sec-title">基本信息</text>
  <view class="group-card">
    <!-- 昵称（wx:if contact.nickname）、生日（wx:if birthdayDisplay）、
         性别（wx:if gender !== 'unknown'）、排行（wx:if birth_order）
         每行结构：<view class="g-row"><text class="g-label">X</text><text class="g-val">Y</text></view> -->
  </view>

  <!-- 简介（有内容时） -->
  <!-- 图片 -->
  <!-- 教育经历（有数据时） -->
  <!-- 家庭关系（有数据时） -->
  <!-- 互动记录 -->

</scroll-view>
```

---

## JS 变更（contact-detail.js）

### 新增 `data` 字段
```js
heroImage: ''   // contact.photos[0] 或 ''
```

### `loadData` 中新增
```js
const heroImage = (c.photos && c.photos.length) ? c.photos[0] : ''
```

### `setData` 中加入
```js
heroImage,
```

---

## WXSS 变更（contact-detail.wxss）

### 移除
- 所有旧 `.header`、`.avatar-wrap`、`.header-info`、`.header-name`、`.header-rel`、`.header-tags`、`.header-tag`、`.header-edit` 样式
- 旧 `.group`（border-top/bottom 分组）、`.group-title`、`.cell`、`.cell-label`、`.cell-val` 样式
- 旧 `.section`（如有残留）

### 新增
- `.hero`、`.hero-img`、`.hero-texture`、`.tex-ring`（×4 变体）、`.tex-initial`
- `.hero-gradient`、`.hero-edit`、`.hero-info`、`.hi-name`、`.hi-rel`、`.hi-tags`、`.hi-tag`
- `.sec-title`、`.group-card`、`.g-row`、`.g-label`、`.g-val`、`.bio-text`
- `.photo-grid`、`.photo-item`、`.photo-img`、`.photo-add`
- `.rel-section`、`.rel-label`、`.chip-row`、`.chip`（更新值）
- `.tl-item`、`.tl-left`、`.tl-dot`、`.tl-line`、`.tl-body`、`.tl-date`、`.tl-content`、`.tl-add`、`.tl-empty`

---

## 不改动项

- 云函数
- 数据模型
- contact-edit 页面
- 其他页面

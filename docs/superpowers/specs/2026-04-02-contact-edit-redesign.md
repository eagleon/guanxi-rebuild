# 联系人编辑页重设计

## 目标

将 `pages/contact-edit` 的视觉风格与详情页完全对齐：暖米白调性、紧凑英雄区预览头像、白色圆角卡片表单、统一的分区标题样式。同时新增**籍贯**字段和**头像上传**功能。

---

## 设计规格

### 顶部英雄区（Hero）

高度：`240rpx`，与详情页共用纹理/图片结构，但作为可交互的头像预览区。

**无头像时：**
- 纹理背景：`linear-gradient(145deg, #ede5d8 0%, #e0d5c5 40%, #d4c8b5 100%)`
- 装饰圆环：4 个，与详情页规格相同（400/220/110/160rpx）
- 首字水印：`font-size: 160rpx; font-weight: 900; color: rgba(255,255,255,0.28)`，居中偏上
- 右下角挂载头像上传徽章（见下）

**有头像时：**
- 头像图全铺：`mode="aspectFill"`，`class="hero-img"`
- 徽章依然显示于图片右下角

**底部渐变叠层（有图/无图均有）：**
```
linear-gradient(to bottom,
  transparent 0%,
  transparent 32%,
  rgba(253,250,245,0.50) 62%,
  rgba(253,250,245,0.96) 88%,
  #fdfaf5 100%
)
```

**信息叠层（底部）：**
- 位置：`bottom: 24rpx; left: 32rpx; right: 32rpx`
- 姓名：`font-size: 44rpx; font-weight: 800; color: #111; letter-spacing: -1rpx`（实时跟随 `form.name`，空时显示"未填写姓名"，色 `#ccc`）
- 关系：`font-size: 24rpx; color: #666; margin-top: 6rpx`（`form.relationship` 非空时显示）

**头像上传徽章：**

无头像时，`.tex-initial` 改为内层容器包裹写法，使徽章能相对首字定位：
```xml
<view class="tex-initial-wrap">
  <text class="tex-initial">{{form.name[0]}}</text>
  <view class="avatar-badge" bindtap="chooseAvatar">＋</view>
</view>
```
- `.tex-initial-wrap`：`position: absolute; top: 50%; left: 50%; transform: translate(-50%, -60%); display: inline-block`
- `.tex-initial`：`font-size: 160rpx; font-weight: 900; color: rgba(255,255,255,0.28); letter-spacing: -6rpx; line-height: 1`（不再单独 absolute）
- `.avatar-badge`：`position: absolute; bottom: 0; right: -24rpx; width: 48rpx; height: 48rpx; border-radius: 50%; background: rgba(0,0,0,0.45); border: 3rpx solid rgba(255,255,255,0.5); display: flex; align-items: center; justify-content: center; font-size: 28rpx; color: #fff`

有头像时，徽章直接 absolute 定位于 `.hero` 内：`bottom: 24rpx; right: 32rpx`，样式相同。

---

### 内容区表单

页面背景：`#fdfaf5`

**分区标题（sec-title）：**
```css
font-size: 22rpx; color: #c0bab2;
letter-spacing: 3rpx; text-transform: uppercase;
padding: 24rpx 32rpx 8rpx;
```

**卡片（group-card）：**
```css
background: #ffffff;
border-radius: 16rpx;
border: 1rpx solid #ede9e4;
margin: 0 24rpx 16rpx;
overflow: hidden;
```

#### 字段布局 A：上下型（文本输入）

```
.ef-row（padding: 20rpx 24rpx; border-bottom: 1rpx solid #f5f1ec）
  .ef-label（font-size: 22rpx; color: #c0bab2; display: block; margin-bottom: 8rpx）
  input.ef-input（font-size: 30rpx; color: #1a1a1a; width: 100%）
```

`.ef-required`：`color: #e07070`（姓名字段 label 后的 `*`）

最后一行无底部边框（`:last-child { border-bottom: none }`）。

#### 字段布局 B：横排型（Picker / Switch）

```
.ef-cell（display: flex; justify-content: space-between; align-items: center;
          padding: 28rpx 24rpx; border-bottom: 1rpx solid #f5f1ec）
  .ef-cell-label（font-size: 30rpx; color: #1a1a1a）
  .ef-cell-right（display: flex; align-items: center; gap: 8rpx）
    .ef-cell-val（font-size: 30rpx; color: #bbb）
    .ef-cell-arrow（font-size: 34rpx; color: #bbb）
```

---

### 分区与字段清单

#### 基本信息（group-card）

| 字段 | 类型 | 备注 |
|---|---|---|
| 姓名 * | 上下型 input | 必填，label 后接红色 `*` |
| 昵称 | 上下型 input | 选填 |
| 性别 | 横排 picker | 未知 / 男 / 女 |
| 与我的关系 | 上下型 input | |
| 籍贯 | 上下型 input | **新增**，placeholder "如：北京" |
| 排行 | 上下型 input number | 兄弟姐妹中，1=最大 |

#### 标签（group-card）

- chip 行：已有标签以 chip 展示（`background: rgba(0,0,0,0.07); color: #555; border-radius: 40rpx`），右侧 `×` 删除
- 输入行：input + 添加按钮（`background: #1a1a1a; color: #fff; border-radius: 8rpx`）

#### 生日（group-card）

- 横排型，点击打开现有底部弹出生日选择器
- 选择器配色：背景 `#fdfaf5`，确认按钮 `#1a1a1a`

#### 重要日期（group-card）

- 每条：名称（上下型 input）+ 日期（上下型 input）+ 农历开关（横排）+ 删除按钮
- 条目间用 `border-bottom: 2rpx solid #f5f1ec` 分隔
- ＋ 按钮：`.btn-outline`（`margin: 16rpx 0; padding: 20rpx; background: #f3efe9; color: #555; border-radius: 12rpx; text-align: center; font-size: 28rpx`）
- 删除按钮：`.btn-danger`（`font-size: 26rpx; color: #d4756b; background: transparent; flex-shrink: 0`）

#### 简介（group-card）

- 全宽 textarea，`auto-height`，`line-height: 1.7`，`color: #555`

#### 教育经历（group-card）

- 每条：学校名（上下型）+ 学历（上下型）+ 入学/毕业年份（横排两个 input）+ 删除按钮
- 条目间分隔同重要日期
- ＋ 按钮同上

#### 关系养护（group-card）

- 横排 picker：联系提醒间隔（不提醒 / 7天 / 14天 / 30天 / 90天 / 180天）

---

### 保存按钮

```css
margin: 48rpx 24rpx 32rpx;
padding: 32rpx;
background: #1a1a1a; color: #fff;
border-radius: 48rpx;
font-size: 32rpx; font-weight: 700; letter-spacing: 2rpx;
text-align: center;
```

`saving` 状态时 `opacity: 0.6`，文字改为"保存中…"

---

## JS 变更

### 新增 data 字段
```js
hometown: ''   // 籍贯，对应 form.hometown
```

### 新增方法
```js
chooseAvatar()   // 调用 wx.chooseMedia，上传图片后写入 this.data.avatar 并 setData
```

### loadData 变更
```js
hometown: c.hometown || '',
```

加入 `form` 对象，并在 `setData` 中同步到 `form.hometown`。

### save() 变更

在保存的数据对象中加入 `hometown: this.data.form.hometown`。

---

## WXSS 变更

### 移除
- 所有旧 `.edit-header`、`.avatar-wrap`、`.avatar-img`、`.avatar-text`、`.header-info`、`.header-name`、`.header-rel` 样式
- 旧 `.section`、`.section-title`、`.field`、`.label`、`.input`（与详情页 class 名冲突的）
- 旧 `.cell-row`、`.cell-label`、`.cell-right`、`.cell-val`、`.cell-ph`、`.cell-arrow`

### 新增
- 英雄区：`.hero`、`.hero-img`、`.hero-texture`、`.tex-ring`（×4 变体）、`.tex-initial`、`.hero-gradient`、`.hero-info`、`.hi-name`、`.hi-rel`
- 头像徽章：`.avatar-badge`
- 分区标题：`.sec-title`
- 卡片：`.group-card`
- 字段 A（上下型）：`.ef-row`、`.ef-label`、`.ef-input`、`.ef-required`
- 字段 B（横排型）：`.ef-cell`、`.ef-cell-label`、`.ef-cell-right`、`.ef-cell-val`、`.ef-cell-arrow`
- 标签：`.tag-chips`、`.tag-chip`、`.tag-chip-remove`、`.tag-input-row`、`.tag-add-btn`
- 重要日期/教育经历条目分隔：`.entry-sep`
- 添加按钮：`.btn-outline`（更新配色为 `#f3efe9 / #555`）
- 删除按钮：`.btn-danger`（`background: transparent; color: #d4756b; font-size: 26rpx`）
- 保存按钮：`.save-btn`、`.save-btn.disabled`
- 生日选择器：保留现有 `.bd-*` class，仅更新颜色变量

---

## 不改动项

- 云函数 / 数据模型（`hometown` 直接写入现有 contact document）
- 详情页（`contact-detail`）
- 其他页面
- 生日选择器交互逻辑（JS 不变，只改 WXSS 配色）

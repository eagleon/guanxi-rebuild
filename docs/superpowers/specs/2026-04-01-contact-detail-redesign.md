# 联系人详情页重设计

## 目标

将联系人详情页（contact-detail）从「暖靛渐变卡片风」重设计为「全平铺列表·柔和单色调」风格，同时新增昵称字段、教育经历模块、配偶关系展示，备注改为自由文本。

---

## 设计原则

- **零彩色**：无靛蓝渐变、无彩色 chip、无阴影。全页仅黑白灰。
- **平铺列表**：iOS 设置页风格，白色分组 + 灰色组标题 + 细分隔线，无卡片 box-shadow。
- **改 WXSS + WXML + JS**：样式、结构、数据三层均需调整。不触碰云函数。

---

## 色彩令牌（新增到 app.wxss）

| 变量 | 值 | 用途 |
|---|---|---|
| `--color-bg` | `#f7f7f5` | 页面背景（已有，值不变） |
| `--color-surface` | `#ffffff` | 分组背景（已有） |
| `--color-primary` | `#1a1a1a` | 主文字 |
| `--color-secondary` | `#6b6b6b` | 次要文字、标签 |
| `--color-placeholder` | `#aaaaaa` | 组标题、占位 |
| `--color-border` | `#f0f0f0` | 组内分隔线（更新为更淡） |
| `--color-border-group` | `#e8e8e8` | 分组上下边缘线（新增） |

头像、chip、时间线节点全部使用灰色系，不再按性别区分颜色。

---

## 数据模型变更

### 新增字段（contacts 集合）

```js
nickname: ''           // 昵称，字符串
education: [           // 教育经历
  {
    school: '',        // 学校名称
    degree: '',        // 学历/阶段（如：本科、高中）
    year_start: null,  // 入学年份
    year_end: null     // 毕业年份（null 表示至今）
  }
]
```

### 变更字段

```js
// 旧：notes: [{ key: string, value: string }]
// 新：bio: string  （简介，自由文本，单个字符串，字段名由 notes 改为 bio）
bio: ''
```

> 旧格式兼容：contact-detail.js 读取时，若旧字段 `notes` 为数组则转为字符串（`arr.map(n => n.key + '：' + n.value).join('\n')`）写入 `bio`。

### 配偶关系

从 `relationships` 集合中过滤 label 属于 `['配偶', '妻子', '丈夫', '伴侣']` 的记录，与父母处理逻辑一致，结果存入 `spouses` 数组。

---

## 页面结构（contact-detail.wxml）

```
导航栏（原生）
│
├── 头部行（白底）
│   ├── 头像圆形（56rpx，灰底首字母）
│   ├── 姓名（34rpx bold）
│   ├── 关系（24rpx 灰色）
│   └── 标签 chips（小灰底）
│
├── [组] 基本信息
│   ├── 昵称  ·  值
│   ├── 生日  ·  值
│   ├── 性别  ·  值
│   └── 排行  ·  值（仅有值时显示，如「第2」）
│
├── [组] 简介（仅有内容时显示）
│   └── 自由文本段落
│
├── [组] 图片
│   └── 网格（含 ＋ 上传按钮）
│
├── [组] 教育经历（仅有数据时显示）
│   └── 每条：学校名（粗）+ 学历 · 年份（灰）
│
├── [组] 家庭关系（仅有数据时显示）
│   ├── 父母 chip 行
│   ├── 配偶 chip 行
│   ├── 兄弟姐妹 chip 行
│   └── 后代 chip 行
│
└── [组] 互动记录
    ├── 时间线列表（灰点 + 竖线）
    └── ＋ 添加互动记录
```

---

## 样式规格（contact-detail.wxss）

### 头部

编辑按钮位于头部行最右侧（灰色小字，替代原英雄区绝对定位按钮）。

```css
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
  flex-shrink: 0;
}
.header-info { flex: 1; }
.header-name { font-size: 34rpx; font-weight: 700; color: var(--color-primary); }
.header-rel  { font-size: 24rpx; color: var(--color-secondary); margin-top: 4rpx; }
.header-tags { display: flex; gap: 8rpx; margin-top: 8rpx; flex-wrap: wrap; }
.header-tag  { font-size: 22rpx; color: var(--color-secondary); background: #efefef; padding: 4rpx 12rpx; border-radius: 8rpx; }
.header-edit { font-size: 26rpx; color: var(--color-secondary); padding: 8rpx 0 8rpx 16rpx; flex-shrink: 0; }
```

### 分组

```css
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
.cell {
  display: flex; justify-content: space-between; align-items: center;
  padding: 24rpx var(--spacing-page);
  border-bottom: 1rpx solid var(--color-border);
}
.cell:last-child { border-bottom: none; }
.cell-label { font-size: 28rpx; color: var(--color-secondary); }
.cell-val   { font-size: 28rpx; color: var(--color-primary); text-align: right; max-width: 60%; }
```

### 备注

```css
.notes-text {
  padding: 24rpx var(--spacing-page);
  font-size: 28rpx; color: var(--color-primary);
  line-height: 1.7;
}
```

### 教育经历

```css
.edu-item {
  padding: 20rpx var(--spacing-page);
  border-bottom: 1rpx solid var(--color-border);
}
.edu-item:last-child { border-bottom: none; }
.edu-school { font-size: 30rpx; font-weight: 600; color: var(--color-primary); display: block; }
.edu-meta   { font-size: 24rpx; color: var(--color-secondary); margin-top: 4rpx; display: block; }
```

### 家庭关系 chip

```css
.rel-section { padding: 16rpx var(--spacing-page); border-bottom: 1rpx solid var(--color-border); }
.rel-section:last-child { border-bottom: none; }
.rel-label { font-size: 22rpx; color: var(--color-placeholder); display: block; margin-bottom: 10rpx; }
.chip-row { display: flex; flex-wrap: wrap; gap: 12rpx; }
.chip {
  font-size: 26rpx; color: var(--color-primary);
  background: #f0f0f0; padding: 10rpx 20rpx;
  border-radius: 8rpx;
}
```

### 时间线

```css
.tl-item {
  display: flex; gap: 16rpx;
  padding: 20rpx var(--spacing-page);
  border-bottom: 1rpx solid var(--color-border);
}
.tl-left { display: flex; flex-direction: column; align-items: center; }
.tl-dot  { width: 10rpx; height: 10rpx; border-radius: 50%; background: #cccccc; margin-top: 8rpx; flex-shrink: 0; }
.tl-line { width: 1rpx; flex: 1; background: #e8e8e8; margin-top: 6rpx; }
.tl-date    { font-size: 24rpx; color: var(--color-placeholder); display: block; }
.tl-content { font-size: 28rpx; color: var(--color-primary); margin-top: 6rpx; display: block; }
.tl-add {
  padding: 24rpx var(--spacing-page);
  font-size: 28rpx; color: var(--color-secondary);
  text-align: center;
}
```

---

## 编辑页变更（contact-edit）

### 新增字段

- **昵称**：`基本信息` section 内，姓名下方，普通文本输入框
- **教育经历**：新增 section，每条含：学校、学历、入学年、毕业年，可多条，可删除，底部有「＋ 添加教育经历」按钮

### 简介变更（原备注）

- 字段名：`bio`（原为 `notes` 数组，新为字符串）
- 编辑页：单个 `textarea`，自适应高度（最少 4 行），placeholder：「记录关于 TA 的一切…」
- 旧数据兼容：`onLoad` 时若 `notes` 为数组，转换为字符串写入 `bio` 输入框

---

## JS 变更（contact-detail.js）

1. `data` 新增：`spouses: [], nickname: '', notesText: '', educationList: []`
2. `loadData` 新增：
   - 过滤 spouses（label in `['配偶','妻子','丈夫','伴侣']`）
   - 读取 `c.nickname`
   - 读取 `c.education || []` → `educationList`，格式化每条的 meta 字符串（`学历 · 年份`）
   - 读取 `c.notes`：若为数组转字符串，若为字符串直接用 → `notesText`

---

## 不改动项

- 所有云函数
- `relationships`、`interactions`、`contacts` 的 DB schema（仅新增字段，向后兼容）
- `app.wxss` 中已有的 shadow / radius 变量（保留但本页不使用）

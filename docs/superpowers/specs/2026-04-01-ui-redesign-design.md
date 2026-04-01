# UI 重设计：暖靛系现代卡片风

## 目标

将「关系」小程序的视觉风格从功能导向的扁平设计升级为现代卡片风格，通过暖靛配色、卡片阴影系统和精细化间距，传达「可信赖的私人关系助理」品质感。

## 设计原则

- **暖而不艳**：靛蓝主色比纯蓝更有温度，米白底比纯灰更有质感
- **层次即信息**：阴影系统替代边框线，用物理深度区分信息优先级
- **改 WXSS 不改 JS**：所有改动限于样式层，不触碰任何业务逻辑

---

## 设计令牌（Design Tokens）

### 颜色

| 变量 | 新值 | 旧值 | 用途 |
|------|------|------|------|
| `--color-primary` | `#6366f1` | `#2563eb` | 主色·靛蓝 |
| `--color-primary-dark` | `#4f46e5` | — | 主色深·按压态 |
| `--color-primary-light` | `#e0e7ff` | — | 主色浅·高亮背景 |
| `--color-secondary` | `#71717a` | 同 | 次要文字 |
| `--color-placeholder` | `#a1a1aa` | 同 | 占位/禁用 |
| `--color-border` | `#e4e4e7` | 同 | 分割线 |
| `--color-bg` | `#fafaf9` | `#f5f5f5`类 | 页面底色·暖米白 |
| `--color-surface` | `#ffffff` | — | 卡片表面 |
| `--color-accent` | `#6366f1` | `#2563eb` | 强调色 |
| `--color-male` | `#3b82f6` | 同 | 男性标识 |
| `--color-female` | `#f43f5e` | `#ec4899` | 女性标识·玫瑰 |

### 阴影

| 变量 | 值 | 用途 |
|------|-----|------|
| `--shadow-micro` | `0 1px 2px rgba(0,0,0,0.05)` | 头像、小按钮 |
| `--shadow-card` | `0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)` | 列表卡片 |
| `--shadow-elevated` | `0 4px 6px rgba(0,0,0,0.07), 0 2px 4px rgba(0,0,0,0.04)` | 底部浮层、FAB |

### 圆角 & 间距

| 变量 | 新值 | 旧值 |
|------|------|------|
| `--radius-card` | `16rpx` | `12rpx` |
| `--spacing-page` | `32rpx` | 同 |

---

## 各页面改动规格

### app.wxss（全局）
- 更新所有颜色变量
- 新增 `--color-primary-dark`、`--color-primary-light`、`--color-surface`
- 新增三级阴影变量
- 更新 `--radius-card`

### TabBar（app.json）
- `selectedColor`: `#6366f1`
- `color`: `#a1a1aa`
- `backgroundColor`: `#ffffff`
- `borderStyle`: `white`

### 首页（home.wxss）
- 页面背景：`var(--color-bg)`（米白）
- 两个区块改为卡片：`background: var(--color-surface); border-radius: var(--radius-card); box-shadow: var(--shadow-card); margin: 0 32rpx 24rpx;`
- 待维护条目：左侧 4rpx `#ef4444` accent 竖线
- 即将到来条目：左侧 4rpx `var(--color-primary)` accent 竖线
- 头部加底部分割线 `border-bottom: 1rpx solid var(--color-border)`

### 联系人列表（contacts.wxss + wxml）
- 列表容器：`padding: 16rpx 32rpx`
- 每个联系人条目变为独立卡片：白底 + `--shadow-card` + `--radius-card` + `margin-bottom: 16rpx`
- 去掉 border-bottom 分割线，改用卡片间距分隔
- 头像去掉 border，改用 `--shadow-micro`
- FAB：`box-shadow: var(--shadow-elevated)` + 背景改为 `var(--color-primary)`

### 联系人详情（contact-detail.wxss + wxml）
- 顶部英雄区背景：靛蓝渐变 `linear-gradient(160deg, #6366f1 0%, #4f46e5 100%)`，高度 280rpx
- 头像：`box-shadow: 0 0 0 6rpx rgba(255,255,255,0.3)`（白色光晕）
- 姓名、关系文字颜色：`#ffffff`（在渐变背景上）
- 编辑按钮：靛蓝胶囊，移至右上角，`background: rgba(255,255,255,0.2); color: #fff`
- 各信息区块（基本信息/备注/家庭关系/图片/互动记录）：独立白色卡片，`margin: 0 32rpx 24rpx; border-radius: var(--radius-card); box-shadow: var(--shadow-card)`
- 互动时间线：竖线改为 `var(--color-primary)` 细线（2rpx），节点改为靛蓝实心圆点（16rpx）

### 编辑页（contact-edit.wxss + wxml）
- 表单各分段改为白色卡片，同上卡片规格
- 输入框：去掉灰色底，改为 `border-bottom: 2rpx solid var(--color-border)` 下划线样式
- 保存按钮：全宽，`background: linear-gradient(135deg, #6366f1, #4f46e5); height: 96rpx; border-radius: var(--radius-card); color: #fff; font-weight: 700`

### 关系图（graph.wxss）
- 底部卡片：`box-shadow: var(--shadow-elevated)`
- Canvas 背景：`#fafaf9`（暖米白）

### 搜索页（search.wxss）
- 搜索框：`background: var(--color-surface); box-shadow: var(--shadow-card); border-radius: 48rpx`（去掉灰色背景）
- 结果条目：卡片式，同联系人列表

---

## 不改动项

- 所有 JS 文件
- 所有 WXML 结构（仅 class 名称不变，不新增节点）
- 云函数
- 数据模型

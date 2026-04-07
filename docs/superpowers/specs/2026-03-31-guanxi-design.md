# 「关系」微信小程序 设计文档

**日期：** 2026-03-31  
**版本：** v1.0  
**范围：** MVP 全量功能

---

## 一、产品定位

「关系」是一款面向个人自用的人际关系管理微信小程序。核心价值：将碎片化的社交信息聚合为结构化的关系知识库，帮助用户对抗社交遗忘。

---

## 二、MVP 功能范围

1. 联系人管理（建档、编辑、图片、标签、备注）
2. 关系网络图（Canvas 树形图，可交互）
3. 全景搜索（跨字段聚合搜索）
4. 关系养护（应用内提醒列表）

---

## 三、技术选型

| 维度 | 选择 |
|------|------|
| 框架 | 原生微信小程序（WXML / WXSS / JS） |
| 数据存储 | 微信云开发（云数据库 + 云存储 + 云函数） |
| 关系图渲染 | 微信 Canvas 2D API，自实现 Reingold-Tilford 树布局 |
| 农历转换 | `lunar-javascript`（~30KB，本地引入） |

---

## 四、页面结构与导航

### TabBar（底部固定，4 个 Tab）

| Tab | 路径 |
|-----|------|
| 首页 | `/pages/home/home` |
| 联系人 | `/pages/contacts/contacts` |
| 关系图 | `/pages/graph/graph` |
| 搜索 | `/pages/search/search` |

### 子页面（非 Tab）

| 页面 | 路径 |
|------|------|
| 联系人详情 | `/pages/contact-detail/contact-detail` |
| 新建/编辑联系人 | `/pages/contact-edit/contact-edit` |
| 互动记录编辑 | `/pages/interaction-edit/interaction-edit` |

---

## 五、数据模型

### 5.1 `contacts`（联系人）

```js
{
  _id: string,
  _openid: string,             // 用户隔离

  // 基本信息
  name: string,                // 必填
  gender: 'male' | 'female' | 'unknown',
  avatar: string,              // 主头像，云存储 fileID
  photos: string[],            // 多张图片，云存储 fileID 数组
  relationship: string,        // 与我的关系描述，如"大学最好的朋友"
  tags: string[],              // 自定义标签数组
  notes: [                     // 自定义备注键值对
    { key: string, value: string }
  ],

  // 日期
  birthday: {
    date: string,              // "YYYY-MM-DD"，00 表示未知位，如"1990-06-00"
    isLunar: boolean
  },
  important_dates: [
    {
      label: string,           // 如"结婚纪念日"
      date: string,            // 同上格式
      isLunar: boolean
    }
  ],

  // 关系图布局
  parent_id: string | null,    // 树形图父节点 ID，null 表示直接连接"我"
  birth_order: number | null,  // 同父母下的排行，1 = 最大，null = 未设置

  // 关系养护
  care_interval_days: number | null,   // 养护间隔天数，null 表示不提醒
  last_interaction_at: Date | null,    // 最近互动时间（冗余字段）

  created_at: Date,
  updated_at: Date
}
```

### 5.2 `interactions`（互动记录）

```js
{
  _id: string,
  _openid: string,
  contact_id: string,
  happened_at: Date,           // 互动发生时间
  content: string,             // 记录内容
  created_at: Date
}
```

### 5.3 `relationships`（联系人间关系）

```js
{
  _id: string,
  _openid: string,
  from_id: string,             // 联系人 A 的 _id
  to_id: string,               // 联系人 B 的 _id
  label: string                // 如"夫妻"、"父亲"、"母亲"、"兄弟"
}
```

**说明：**
- `parent_id` 用于树形图布局定位（指向主要家长节点）
- 父母的语义关系（谁是父亲、谁是母亲）通过 `relationships` 存储
- 查询某联系人关系时，同时匹配 `from_id` 和 `to_id` 双向匹配
- `last_interaction_at` 由云函数在写入 `interactions` 后同步更新

### 5.4 模糊日期规范

| 示例 | 含义 |
|------|------|
| `1965-00-00` | 1965 年，月日未知 |
| `0000-06-01` | 每年 6 月 1 日，年份未知 |
| `1990-06-00` | 1990 年 6 月，日未知 |

- 月日均已知（年可未知）：参与「即将到来」区块的年度提醒
- 日未知（无论月是否已知）：不参与计算
- 年月日均未知（`0000-00-00`）：不参与计算

### 5.5 数据库索引

```
contacts:      _openid, parent_id, last_interaction_at
interactions:  _openid, contact_id, happened_at
relationships: _openid, from_id, to_id
```

---

## 六、关系图（Canvas 树形图）

### 渲染方案
微信 Canvas 2D API，封装 `GraphRenderer` 工具类。

### 布局算法：Reingold-Tilford 树布局
1. **后序遍历**：计算每个子树宽度，分配 x 偏移
2. **前序遍历**：结合父节点坐标，确定绝对坐标

### 交互
| 手势 | 行为 |
|------|------|
| 双指捏合 | 缩放（0.3x ～ 2x） |
| 单指拖拽 | 平移画布 |
| 单击节点 | 底部弹出联系人简卡 |

简卡内容：头像 + 姓名 + 关系描述 + 「查看详情」按钮

### 节点渲染
- 圆形头像（有头像用图，无头像用姓名首字）
- 节点下方显示姓名
- 节点边框颜色区分性别（男 / 女 / 未知）
- 父子连线为直角折线

### 数据加载
- 进入关系图页时，一次性拉取当前用户所有 `contacts`
- 本地构建 `parent_id → children[]` 映射，构建树结构
- 「我」作为虚拟根节点插入树顶

---

## 七、全景搜索

### 触发方式
底部 Tab「搜索」，进入即聚焦输入框。

### 搜索策略
输入防抖 300ms 后，并发查询：

```
搜索词 → 正则匹配以下字段
├── contacts.name
├── contacts.tags[]
├── contacts.notes[].value
└── interactions.content（通过云函数聚合后关联 contact）
```

### 结果展示
- 以联系人为单位聚合
- 每条：头像、姓名、关系描述、命中字段摘要（高亮关键词）
- 单次限制 20 条，支持加载更多
- 点击跳转联系人详情页

### 空状态
- 未输入：展示最近访问的 5 个联系人
- 无结果：展示「未找到匹配的联系人」

---

## 八、关系养护

### 提醒计算逻辑
每次打开首页时，客户端计算：

```
需要提醒条件：
contact.care_interval_days != null
AND (今天 - last_interaction_at) >= care_interval_days
```

### 首页两个区块

**养护提醒**
- 按逾期天数倒序（最久未联系排最前）
- 每条：头像、姓名、「已 N 天未联系」、「记录互动」快捷按钮
- 点击「记录互动」→ 跳转互动记录编辑页，保存后更新 `last_interaction_at`

**即将到来**
- 范围：未来 30 天内的生日 + 重要日期
- 农历日期本地转换为阳历后比较（`lunar-javascript`）
- 模糊日期处理：年未知或日未知的不参与计算
- 每条：头像、姓名、日期标签（「生日」或自定义）、「还有 N 天」

### 养护间隔设置
联系人编辑页底部「关系养护」区块，选项：7 / 14 / 30 / 90 / 180 天，或「不提醒」。

---

## 九、联系人详情页

### 页面布局（从上到下）

```
头像（可点击全屏预览）+ 姓名 + 关系描述
────────────────────────────────────────
基本信息
  生日（阴/阳历标注）
  重要日期列表
  标签（横向滚动 chips）
  自定义备注键值对

────────────────────────────────────────
图片
  九宫格缩略图（横向滚动）
  点击 → 全屏预览，支持左右滑动
  长按 → 菜单（设为主头像 / 删除）
  「+」→ 多选上传

────────────────────────────────────────
家庭关系
  父母（头像 + 姓名 + 性别）
  兄弟姐妹（按 birth_order 排序，标注性别和排行）
  后代（递归展示，缩进层级，标注性别）

────────────────────────────────────────
互动记录（时间线，按时间倒序）
  每条：日期 + 内容
  「+ 添加互动记录」

────────────────────────────────────────
关系养护设置
  养护间隔选择器
```

### 操作入口
- 右上角「编辑」→ 跳转编辑页
- 主头像点击 → 全屏预览

### 图片上传
- 云存储路径：`contacts/{openid}/{contact_id}/{timestamp}.jpg`
- 上传后将 fileID push 进 `photos` 数组并更新云数据库

---

## 十、云函数

| 云函数 | 触发时机 | 职责 |
|--------|---------|------|
| `syncLastInteraction` | 写入 `interactions` 后 | 更新 `contact.last_interaction_at` |
| `search` | 搜索请求 | 聚合查询 contacts + interactions |
| `getDescendants` | 打开联系人详情 | 递归查询某联系人所有后代节点 |

其余 CRUD 操作直接通过小程序端 SDK 操作云数据库，无需云函数中转。

---

## 十一、家庭关系聚合逻辑（详情页）

| 区块 | 查询方式 |
|------|---------|
| 父母 | 查 `relationships`，`from_id = 当前联系人`，label 属于父母类型 |
| 兄弟姐妹 | 查 `contacts`，`parent_id = 当前联系人的 parent_id`，排除自身，按 `birth_order` 排序 |
| 后代 | 云函数 `getDescendants` 递归查询，按层级 + `birth_order` 排序 |

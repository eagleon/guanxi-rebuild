// utils/graph-renderer.js

const NODE_RADIUS = 36       // px（外部传入 scale 后乘）
const NODE_V_GAP = 120       // 层级间垂直距离（px）
const NODE_H_GAP = 90        // 兄弟节点间水平距离（px）

/**
 * 构建树结构
 * @param {Array} contactList - 所有联系人
 * @returns {Object} 根节点（虚拟"我"节点）
 */
function buildTree(contactList) {
  const map = {}
  contactList.forEach(c => { map[c._id] = { ...c, children: [] } })

  const roots = []
  contactList.forEach(c => {
    if (c.parent_id && map[c.parent_id]) {
      map[c.parent_id].children.push(map[c._id])
    } else {
      roots.push(map[c._id])
    }
  })

  function sortChildren(node) {
    node.children.sort((a, b) => (a.birth_order || 999) - (b.birth_order || 999))
    node.children.forEach(sortChildren)
  }

  const virtualRoot = {
    _id: '__root__',
    name: '我',
    gender: 'unknown',
    avatar: '',
    isRoot: true,
    children: roots
  }
  sortChildren(virtualRoot)
  return virtualRoot
}

/**
 * 简化 RT 树布局（叶节点按序递增 x，父节点取子节点中点）
 */
function layoutTree(root) {
  let nodeCount = 0

  function firstWalk(node, depth) {
    node.depth = depth
    if (node.children.length === 0) {
      node.x = nodeCount * NODE_H_GAP
      nodeCount++
    } else {
      node.children.forEach(c => firstWalk(c, depth + 1))
      const leftmost = node.children[0].x
      const rightmost = node.children[node.children.length - 1].x
      node.x = (leftmost + rightmost) / 2
    }
    node.y = depth * NODE_V_GAP
  }

  firstWalk(root, 0)
  return root
}

/**
 * 收集所有节点为平铺数组
 */
function flattenTree(root) {
  const nodes = []
  function walk(node) {
    nodes.push(node)
    node.children.forEach(walk)
  }
  walk(root)
  return nodes
}

/**
 * 在 Canvas 上绘制树形图
 */
function draw(ctx, root, options) {
  const { scale = 1, offsetX = 0, offsetY = 60, r = NODE_RADIUS, canvasWidth = 9999, canvasHeight = 9999 } = options
  const nodes = flattenTree(root)
  ctx.clearRect(0, 0, canvasWidth, canvasHeight)

  // 画连线
  ctx.strokeStyle = '#e0e0e0'
  ctx.lineWidth = 2
  nodes.forEach(node => {
    node.children.forEach(child => {
      const px = node.x * scale + offsetX
      const py = node.y * scale + offsetY
      const cx = child.x * scale + offsetX
      const cy = child.y * scale + offsetY
      const midY = (py + cy) / 2
      ctx.beginPath()
      ctx.moveTo(px, py + r * scale)
      ctx.lineTo(px, midY)
      ctx.lineTo(cx, midY)
      ctx.lineTo(cx, cy - r * scale)
      ctx.stroke()
    })
  })

  // 画节点
  nodes.forEach(node => {
    const cx = node.x * scale + offsetX
    const cy = node.y * scale + offsetY
    const nr = r * scale

    // 圆形背景
    ctx.beginPath()
    ctx.arc(cx, cy, nr, 0, Math.PI * 2)
    ctx.fillStyle = node.isRoot ? '#2563eb' : '#ffffff'
    ctx.fill()

    // 边框（性别颜色）
    ctx.beginPath()
    ctx.arc(cx, cy, nr, 0, Math.PI * 2)
    ctx.strokeStyle = node.isRoot
      ? '#1d4ed8'
      : node.gender === 'male' ? '#3b82f6'
      : node.gender === 'female' ? '#ec4899'
      : '#e0e0e0'
    ctx.lineWidth = 3
    ctx.stroke()

    // 文字（姓名首字）
    ctx.fillStyle = node.isRoot ? '#ffffff' : '#1a1a1a'
    ctx.font = `${Math.max(12, nr * 0.6)}px PingFang SC`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(node.name ? node.name[0] : '?', cx, cy)

    // 名字标签
    ctx.fillStyle = '#1a1a1a'
    ctx.font = `${Math.max(10, 13 * scale)}px PingFang SC`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.fillText(node.name || '我', cx, cy + nr + 6)
  })
}

module.exports = { buildTree, layoutTree, flattenTree, draw }

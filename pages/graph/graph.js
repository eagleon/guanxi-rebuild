// pages/graph/graph.js
const { contacts } = require('../../utils/db')
const { buildTree, layoutTree, flattenTree, draw } = require('../../utils/graph-renderer')

Page({
  data: {
    loading: true,
    selectedContact: null,
    showCard: false
  },

  _canvas: null,
  _ctx: null,
  _root: null,
  _nodes: [],
  _scale: 1,
  _offsetX: 0,
  _offsetY: 80,
  _lastDistance: 0,
  _lastX: 0,
  _lastY: 0,
  _isPinching: false,

  async onLoad() {
    try {
      const res = await contacts.list()
      const root = buildTree(res.data || [])
      layoutTree(root)
      this._root = root
      this._nodes = flattenTree(root)
    } catch (e) {
      wx.showToast({ title: '加载失败', icon: 'none' })
    }
    this.setData({ loading: false })
    setTimeout(() => this.initCanvas(), 100)
  },

  onReady() {
    if (!this._canvas) {
      this.initCanvas()
    }
  },

  initCanvas() {
    const query = wx.createSelectorQuery()
    query.select('#graph-canvas')
      .fields({ node: true, size: true })
      .exec(res => {
        if (this._canvas) return  // 防止重复初始化
        if (!res[0]) return
        const canvas = res[0].node
        const ctx = canvas.getContext('2d')
        const dpr = wx.getWindowInfo().pixelRatio
        canvas.width = res[0].width * dpr
        canvas.height = res[0].height * dpr
        ctx.scale(dpr, dpr)
        this._canvas = canvas
        this._ctx = ctx
        this._canvasWidth = res[0].width
        this._canvasHeight = res[0].height
        this._offsetX = this._canvasWidth / 2
        this.redraw()
      })
  },

  redraw() {
    if (!this._ctx || !this._root) return
    draw(this._ctx, this._root, {
      scale: this._scale,
      offsetX: this._offsetX,
      offsetY: this._offsetY,
      r: 36,
      canvasWidth: this._canvas.width,
      canvasHeight: this._canvas.height
    })
  },

  onTouchStart(e) {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX
      const dy = e.touches[0].clientY - e.touches[1].clientY
      this._lastDistance = Math.sqrt(dx * dx + dy * dy)
      this._isPinching = true
    } else {
      this._lastX = e.touches[0].clientX
      this._lastY = e.touches[0].clientY
      this._lastDistance = 0
    }
  },

  onTouchMove(e) {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX
      const dy = e.touches[0].clientY - e.touches[1].clientY
      const dist = Math.sqrt(dx * dx + dy * dy)
      if (this._lastDistance > 0) {
        const ratio = dist / this._lastDistance
        this._scale = Math.min(2, Math.max(0.3, this._scale * ratio))
      }
      this._lastDistance = dist
    } else {
      const moveX = e.touches[0].clientX - this._lastX
      const moveY = e.touches[0].clientY - this._lastY
      this._offsetX += moveX
      this._offsetY += moveY
      this._lastX = e.touches[0].clientX
      this._lastY = e.touches[0].clientY
    }
    this.redraw()
  },

  onTouchEnd(e) {
    if (e.touches.length === 0) {
      this._isPinching = false
    }
    if (!this._isPinching && e.changedTouches.length === 1) {
      const tx = e.changedTouches[0].clientX
      const ty = e.changedTouches[0].clientY
      if (Math.abs(tx - this._lastX) < 10 && Math.abs(ty - this._lastY) < 10) {
        this.hitTest(tx, ty)
      }
    }
  },

  hitTest(tx, ty) {
    const r = 36 * this._scale
    for (const node of this._nodes) {
      const cx = node.x * this._scale + this._offsetX
      const cy = node.y * this._scale + this._offsetY
      const dist = Math.sqrt((tx - cx) ** 2 + (ty - cy) ** 2)
      if (dist <= r) {
        if (!node.isRoot) {
          this.setData({
            selectedContact: { ...node, nameInitial: node.name ? node.name[0] : '?' },
            showCard: true
          })
        } else {
          this.setData({ showCard: false })
        }
        return
      }
    }
    this.setData({ showCard: false })
  },

  closeCard() {
    this.setData({ showCard: false })
  },

  goDetail() {
    if (!this.data.selectedContact) return
    const id = this.data.selectedContact._id
    this.setData({ showCard: false })
    wx.navigateTo({ url: `/pages/contact-detail/contact-detail?id=${id}` })
  },

  noop() {}
})

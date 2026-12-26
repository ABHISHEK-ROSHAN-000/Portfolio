import { DataTexture, FloatType, LinearFilter, RGBAFormat } from 'three'
import { Z } from './context.js'

export class DistortionTexture {
  constructor({ dom = null, settings = {}, externalTracking = false } = {}) {
    this.dom = dom
    this.externalTracking = externalTracking
    this.settings = { grid: 30, mouse: 4, strength: 0.08, relaxation: 0.85, ...settings }
    this.mouse = { current: { x: 0, y: 0 }, prev: { x: 0, y: 0 } }
    this.dataTexture = null
    this.rect = null
    this._isActive = false
    this.cacheRect()
    if (!externalTracking) {
      this.onMove = this.onMove.bind(this)
      Z.emitter.on('mousemove', this.onMove)
    }
    this.createTexture()
  }

  get texture() {
    return this.dataTexture
  }

  cacheRect() {
    if (this.dom) {
      const e = this.dom.getBoundingClientRect()
      this.rect = { left: e.left, top: e.top + window.scrollY, width: e.width, height: e.height }
    } else {
      this.rect = { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight }
    }
  }

  track(x, y) {
    this.mouse.prev.x = x - this.mouse.current.x
    this.mouse.prev.y = y - this.mouse.current.y
    this.mouse.current.x = x
    this.mouse.current.y = y
    if (this.mouse.prev.x !== 0 || this.mouse.prev.y !== 0) this._isActive = true
  }

  onMove(e) {
    if (Z.isMobile) return
    const x = (e.clientX - this.rect.left) / this.rect.width
    const y = (e.clientY + window.scrollY - this.rect.top) / this.rect.height
    this.track(x, y)
  }

  createTexture() {
    const r = this.rect
    let grid = this.settings.grid
    if (this.settings.cells) grid = Math.max(r.width, r.height) / this.settings.cells
    this.gridWidth = Math.max(1, Math.ceil(r.width / grid))
    this.gridHeight = Math.max(1, Math.ceil(r.height / grid))
    const data = new Float32Array(4 * this.gridWidth * this.gridHeight)
    if (this.dataTexture) this.dataTexture.dispose()
    this.dataTexture = new DataTexture(data, this.gridWidth, this.gridHeight, RGBAFormat, FloatType)
    this.dataTexture.magFilter = LinearFilter
    this.dataTexture.minFilter = LinearFilter
    this.dataTexture.needsUpdate = true
  }

  update() {
    if (Z.isMobile || !this._isActive) return
    const data = this.dataTexture.image.data
    let max = 0
    for (let i = 0; i < data.length; i += 4) {
      data[i] *= this.settings.relaxation
      data[i + 1] *= this.settings.relaxation
      if (Math.abs(data[i]) > max) max = Math.abs(data[i])
      if (Math.abs(data[i + 1]) > max) max = Math.abs(data[i + 1])
    }
    const gx = this.gridWidth * this.mouse.current.x
    const gy = this.gridHeight * (1 - this.mouse.current.y)
    const R = this.settings.mouse
    const aspect = this.gridHeight / this.gridWidth
    for (let i = 0; i < this.gridWidth; i++) {
      for (let j = 0; j < this.gridHeight; j++) {
        const d = (gx - i) ** 2 / aspect + (gy - j) ** 2
        if (d < R ** 2) {
          const k = 4 * (i + this.gridWidth * j)
          const weight = Math.min(R / Math.sqrt(d), 10)
          data[k] += 100 * this.settings.strength * this.mouse.prev.x * weight
          data[k + 1] -= 100 * this.settings.strength * this.mouse.prev.y * weight
          if (Math.abs(data[k]) > max) max = Math.abs(data[k])
          if (Math.abs(data[k + 1]) > max) max = Math.abs(data[k + 1])
        }
      }
    }
    this.mouse.prev.x = 0
    this.mouse.prev.y = 0
    this._isActive = max > 0.001
    this.dataTexture.needsUpdate = true
  }

  resize() {
    this.cacheRect()
    this.createTexture()
  }

  destroy() {
    if (!this.externalTracking) Z.emitter.off('mousemove', this.onMove)
    if (this.dataTexture) {
      this.dataTexture.dispose()
      this.dataTexture = null
    }
  }
}

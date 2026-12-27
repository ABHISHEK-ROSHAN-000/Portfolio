import {
  LinearFilter,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  TextureLoader,
  Vector2,
  VideoTexture,
} from 'three'
import { Z, gsap } from './context.js'
import { DistortionTexture } from './DistortionTexture.js'
import { asset } from '../asset.js'
import planeFrag from './shaders/media-plane.frag?raw'

const PLANE_VERT = `varying vec2 vUv;
void main() {
  vUv = uv;
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vec4 mvPosition = viewMatrix * worldPos;
  gl_Position = projectionMatrix * mvPosition;
}`

export class MediaPlane {
  constructor({ dom, ascii, gl }) {
    this.dom = dom
    this.gl = gl
    this.ascii = ascii
    this.textures = []
    this._videos = []
    this._pending = new Map()
    this.isLoaded = false
    this.canScroll = false
    this.initialScrollY = window.scrollY
    this.stickyOffset = 0
    this.mode = dom.dataset.mode ? Number(dom.dataset.mode) : 0
    this.image = asset(dom.dataset.image)
    this.video = asset(dom.dataset.video)
    this.name = dom.dataset.name || null
    this.isSticky = dom.dataset.sticky
    this.parent = dom.parentElement.parentElement
    this.pixels = [0.01, 5, 10, 25, 30, 35, 40, 45, 50, 55, 60]
    this.onMove = this.onMove.bind(this)

    this.createMesh()
    this.setData()
    this.distortion = new DistortionTexture({
      dom: this.dom,
      settings: { grid: 13, mouse: 10, strength: 0.08, relaxation: 0.85 },
      externalTracking: true,
    })
    this.material.uniforms.uDataTexture.value = this.distortion.texture
    Z.emitter.on('mousemove', this.onMove)

    this.isInView = true
    this.mesh.visible = this.isInView
    this.initLoadTrigger()
    this.initTrigger()
    if (this.isSticky) this.initStickyTrigger()
  }

  createMesh() {
    const rect = this.dom.getBoundingClientRect()
    const chars = this.ascii?.chars.length || 15
    this.material = new ShaderMaterial({
      vertexShader: PLANE_VERT,
      fragmentShader: planeFrag,
      transparent: true,
      uniforms: {
        uPixels: { value: this.pixels },
        uPixelsLength: { value: this.pixels.length - 1 },
        uTime: { value: 0 },
        uTexture: { value: null },
        uTexture2: { value: null },
        uResolution: { value: new Vector2(Z.w.w, Z.w.h) },
        uImageSize: { value: new Vector2(0, 0) },
        uImageSize2: { value: new Vector2(0, 0) },
        uMeshSize: { value: new Vector2(rect.width, rect.height) },
        uProgress: { value: 0 },
        uAsciiTexture: { value: this.ascii?.texture || null },
        uCharCount: { value: new Vector2(chars, 1) },
        uPixelSize: { value: this.ascii?.pixelSize || 13 },
        uAsciiPixelSize: { value: 13 },
        uRevealDelay: { value: 0.1 },
        uRevealHeight: { value: 0.3 },
        uBlueWhiteMode: { value: false },
        uShowAsciiOnly: { value: false },
        uPixelationEnabled: { value: false },
        uPixelationEnabled2: { value: false },
        uMode: { value: this.mode },
        uAlpha: { value: 1 },
        uDataTexture: { value: null },
        uDisablePixel: { value: 1 },
      },
    })
    this.geometry = new PlaneGeometry(1, 1, 1, 1)
    this.mesh = new Mesh(this.geometry, this.material)
    this.mesh.layers.set(0)
    this.gl.scene.add(this.mesh)
  }

  getBounds() {
    const rect = this.dom.getBoundingClientRect()
    const scroll = window.scrollY
    const top = rect.top + window.scrollY - Z.w.h
    const bottom = Math.min(top, 0) + rect.height + Z.w.h
    const add = Math.max(top, 0)
    this.bounds = {
      dom: rect,
      gl: {
        top,
        bottom: bottom + add,
        x: rect.left - Z.w.w / 2 + rect.width / 2,
        y: -rect.top + Z.w.h / 2 - rect.height / 2 - scroll,
        w: rect.width,
        h: rect.height,
      },
    }
    if (this.parent) this.bounds.parent = this.parent.getBoundingClientRect()
    return this.bounds
  }

  setData() {
    this.getBounds()
    this.material.uniforms.uMeshSize.value.set(this.bounds.dom.width, this.bounds.dom.height)
    this.mesh.position.set(this.bounds.gl.x, this.bounds.gl.y, 0)
    this.mesh.scale.set(this.bounds.dom.width, this.bounds.dom.height, 1)
  }

  loadTexture(url, uniform = 'uTexture', setUniform = true) {
    const key = asset(url)
    const cached = Z.textureCache.get(key)
    if (cached) {
      if (setUniform) {
        this.material.uniforms[uniform].value = cached.tex
        this.material.uniforms[uniform === 'uTexture' ? 'uImageSize' : 'uImageSize2'].value.set(cached.size.w, cached.size.h)
      }
      return Promise.resolve({ tex: cached.tex, size: cached.size })
    }
    return new Promise(resolve => {
      new TextureLoader().load(key, tex => {
        tex.minFilter = LinearFilter
        tex.magFilter = LinearFilter
        tex.generateMipmaps = false
        const size = { w: tex.image.naturalWidth || tex.image.width, h: tex.image.naturalHeight || tex.image.height }
        Z.textureCache.set(key, { tex, size })
        if (setUniform) {
          this.material.uniforms[uniform].value = tex
          this.material.uniforms[uniform === 'uTexture' ? 'uImageSize' : 'uImageSize2'].value.set(size.w, size.h)
        }
        this.isLoaded = true
        resolve({ tex, size })
      })
    })
  }

  loadVideo(url, uniform = 'uTexture') {
    const key = asset(url)
    const video = document.createElement('video')
    video.muted = true
    video.playsInline = true
    video.loop = true
    video.preload = 'auto'
    this._videos.push(video)
    const p = new Promise(resolve => {
      video.onloadeddata = () => {
        const size = { w: video.videoWidth, h: video.videoHeight }
        const tex = new VideoTexture(video)
        tex.minFilter = LinearFilter
        tex.magFilter = LinearFilter
        tex.generateMipmaps = false
        tex.needsUpdate = true
        this.isLoaded = true
        resolve({ dom: video, tex, size })
      }
      video.onerror = () => resolve(null)
      video.src = key
      video.load()
    })
    return p
  }

  async swapVideo(url) {
    const key = asset(url)
    if (!this._videoCache) this._videoCache = new Map()
    let entry = this._videoCache.get(key)
    if (!entry) {
      entry = await this.loadVideo(key)
      if (entry) this._videoCache.set(key, entry)
    }
    if (!entry) return null
    this._videoCache.forEach((v, k) => { if (k !== key) v.dom?.pause() })
    entry.dom.play().catch(() => {})
    this.material.uniforms.uTexture.value = entry.tex
    this.material.uniforms.uImageSize.value.set(entry.size.w, entry.size.h)
    return entry
  }

  // Resolve with the still; videos are loaded on demand via ensureVideo() to avoid
  // opening 5 large streams at once (Chrome headless serializes them).
  addTexture(media, index) {
    if (this.textures[index]) return Promise.resolve(this.textures[index])
    if (this._pending.has(index)) return this._pending.get(index)
    const image = asset(media.image)
    if (!image) return Promise.resolve(null)
    const p = this.loadTexture(image, 'uTexture', false).then(img => {
      this.textures[index] = img
      return img
    })
    this._pending.set(index, p)
    p.then(() => this._pending.delete(index))
    return p
  }

  ensureVideo(index, media, active = false) {
    if (!media?.video) return
    const entry = this.textures[index]
    if (!entry) return
    if (entry.dom) {
      if (active && entry.dom.paused) entry.dom.play().catch(() => {})
      else if (!active && !entry.dom.paused) entry.dom.pause()
      return
    }
    if (this._videos[index]) {
      if (entry.dom) {
        if (active && entry.dom.paused) entry.dom.play().catch(() => {})
        else if (!active && !entry.dom.paused) entry.dom.pause()
      }
      return
    }
    const url = asset(media.video)
    this._videos[index] = true
    this.loadVideo(url, 'uTexture').then(vid => {
      if (!vid) {
        this._videos[index] = null
        return
      }
      this.textures[index] = vid
      if (this.currentTextureIndex === index && this.isInView) {
        this.material.uniforms.uTexture2.value = vid.tex
        this.material.uniforms.uImageSize2.value.set(vid.size.w, vid.size.h)
      }
      if (active) vid.dom.play().catch(() => {})
      else vid.dom.pause()
    })
  }

  initLoadTrigger() {
    if (this.loadST) this.loadST.kill()
    if (this.isLoaded) return
    const trigger = Z.scrollTrigger.create({
      trigger: this.dom,
      start: 'top 200%',
      once: true,
      onEnter: () => this._triggerLoad(),
    })
    const rect = this.dom.getBoundingClientRect()
    if (rect.top < window.innerHeight * 2) {
      trigger.kill()
      this._triggerLoad()
    } else this.loadST = trigger
  }

  _triggerLoad() {
    const done = () => {
      this.canScroll = true
      this.isLoaded = true
    }
    if (this.image) {
      this.loadTexture(this.image, 'uTexture').then(img => {
        this.textures[0] = img
        if (this.isInView) this.ensureVideo(0, { video: this.video }, true)
        else if (this.video) this.ensureVideo(0, { video: this.video }, false)
        done()
      })
    } else if (this.video) {
      this.loadVideo(this.video).then(vid => {
        if (vid) {
          this.textures[0] = vid
          this.material.uniforms.uTexture.value = vid.tex
          this.material.uniforms.uImageSize.value.set(vid.size.w, vid.size.h)
        }
        done()
      })
    } else done()
  }

  initStickyTrigger() {
    if (this.stickyST) this.stickyST.kill()
    if (Z.isMobile) return
    const stickyValue = this.parent.getBoundingClientRect().height - this.bounds.dom.height
    this.stickyST = Z.scrollTrigger.create({
      trigger: this.parent,
      start: 'top top',
      end: 'bottom bottom',
      onEnter: () => {
        this.canScroll = false
        this.mesh.position.y = this.bounds.gl.y + this.bounds.parent.top + this.initialScrollY
      },
      onEnterBack: () => {
        this.canScroll = false
        this.stickyOffset = 0
        this.mesh.position.y = this.bounds.gl.y + this.bounds.parent.top + this.initialScrollY
      },
      onUpdate: e => {
        this.stickyOffset = stickyValue * e.progress
      },
      onLeave: () => {
        this.canScroll = true
      },
      onLeaveBack: () => {
        this.stickyOffset = 0
        this.canScroll = true
      },
    })
  }

  initTrigger() {
    this.sT = Z.scrollTrigger.create({
      trigger: this.parent || this.dom,
      onEnter: () => this.onEnterView(),
      onEnterBack: () => this.onEnterView(),
      onLeave: () => this.onLeaveView(),
      onLeaveBack: () => this.onLeaveView(),
    })
  }

  onEnterView() {
    this.isInView = true
    this.mesh.visible = true
  }
  onLeaveView() {
    this.isInView = false
    this.mesh.visible = false
  }

  onMove(e) {
    const shift = this.isSticky ? this.bounds.parent.top - this.bounds.dom.top : 0
    const animated = Z.smoothScroll ? Z.smoothScroll.animatedScroll : window.scrollY
    const map = (a, b, c, d, v) => c + ((v - a) / (b - a)) * (d - c)
    const x = map(this.bounds.dom.left, this.bounds.dom.right, 0, 1, e.clientX)
    const y = map(
      this.bounds.dom.top,
      this.bounds.dom.bottom,
      0,
      1,
      e.clientY - shift + animated - this.initialScrollY - this.stickyOffset,
    )
    this.distortion.track(x, y)
  }

  resize() {
    this.initialScrollY = window.scrollY
    this.setData()
    this.distortion.resize()
    this.material.uniforms.uDataTexture.value = this.distortion.texture
    if (this.isSticky) this.initStickyTrigger()
    this.initLoadTrigger()
  }

  update() {
    if (this.isInView) this.distortion.update()
    if (this.isInView) {
      const animated = Z.smoothScroll ? Z.smoothScroll.animatedScroll : window.scrollY
      this.mesh.position.y = this.bounds.gl.y + animated - this.stickyOffset
    }
    if (this.isInView) this.material.uniforms.uTime.value += 0.01
  }

  destroy() {
    Z.emitter.off('mousemove', this.onMove)
    this.distortion.destroy()
    this.loadST?.kill()
    this.sT?.kill()
    this.stickyST?.kill()
    this.textures.forEach(t => {
      t.dom?.pause()
      t.tex?.dispose()
    })
    this.textures = []
    this.material.dispose()
    this.geometry.dispose()
    this.gl.scene.remove(this.mesh)
  }
}

export { gsap }

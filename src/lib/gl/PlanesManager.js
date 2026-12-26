import {
  Group,
  LinearFilter,
  Mesh,
  PlaneGeometry,
  Quaternion,
  ShaderMaterial,
  Vector2,
  Vector3,
} from 'three'
import { Z, gsap } from './context.js'
import { DistortionTexture } from './DistortionTexture.js'
import { asset } from '../asset.js'
import gridFrag from './shaders/grid-plane.frag?raw'

const VERT = `varying vec2 vUv;
void main() {
  vUv = uv;
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vec4 mvPosition = viewMatrix * worldPos;
  gl_Position = projectionMatrix * mvPosition;
}`

class GridPlane {
  constructor({ dom, gl }) {
    this.dom = dom
    this.gl = gl
    this.image = asset(dom.dataset.image)
    const rect = dom.getBoundingClientRect()
    this.material = new ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: gridFrag,
      transparent: true,
      uniforms: {
        uAlpha: { value: 1 },
        uScale: { value: 1.2 },
        uDarkness: { value: 0 },
        uParallax: { value: 0 },
        uVideoEnabled: { value: 0 },
        uLoopEnabled: { value: 0 },
        uResolution: { value: new Vector2(Z.w.w, Z.w.h) },
        uMeshSize: { value: new Vector2(rect.width, rect.height) },
        uImageSize: { value: new Vector2(0, 0) },
        uVideoSize: { value: new Vector2(0, 0) },
        uLoopSize: { value: new Vector2(0, 0) },
        uTexture: { value: null },
        uVideoTexture: { value: null },
        uLoopTexture: { value: null },
        uDataTexture: { value: null },
        uTime: { value: 0 },
      },
    })
    this.geometry = new PlaneGeometry(1, 1, 1, 1)
    this.mesh = new Mesh(this.geometry, this.material)
    this.mesh.visible = false
    this.distortion = new DistortionTexture({
      settings: { grid: 13, mouse: 10, strength: 0.08, relaxation: 0.85 },
      externalTracking: true,
    })
    this.material.uniforms.uDataTexture.value = this.distortion.texture
    this.setData()
  }

  getBounds() {
    const dom = this.dom.getBoundingClientRect()
    const scroll = window.scrollY
    const top = dom.top + window.scrollY - Z.w.h
    const bottom = Math.min(top, 0) + dom.height + Z.w.h
    const add = Math.max(top, 0)
    this.bounds = {
      dom,
      gl: {
        top,
        bottom: bottom + add,
        x: dom.left - Z.w.w / 2 + dom.width / 2,
        y: -dom.top + Z.w.h / 2 - dom.height / 2 - scroll,
        w: dom.width,
        h: dom.height,
      },
    }
  }

  setData() {
    this.getBounds()
    this.material.uniforms.uMeshSize.value.set(this.bounds.dom.width, this.bounds.dom.height)
    this.mesh.scale.set(this.bounds.dom.width, this.bounds.dom.height, 1)
  }

  load() {
    if (!this.image) return Promise.resolve()
    const cached = Z.textureCache.get(this.image)
    if (cached) {
      this.material.uniforms.uTexture.value = cached.tex
      this.material.uniforms.uImageSize.value.set(cached.size.w, cached.size.h)
      return Promise.resolve()
    }
    return new Promise(resolve => {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => {
        const texture = new (this.gl.textureCtor)(img)
        texture.minFilter = LinearFilter
        texture.magFilter = LinearFilter
        texture.generateMipmaps = false
        texture.needsUpdate = true
        const size = { w: img.naturalWidth, h: img.naturalHeight }
        Z.textureCache.set(this.image, { tex: texture, size })
        this.material.uniforms.uTexture.value = texture
        this.material.uniforms.uImageSize.value.set(size.w, size.h)
        resolve()
      }
      img.onerror = () => resolve()
      img.src = this.image
    })
  }

  resize() {
    this.setData()
    this.distortion.resize()
    this.material.uniforms.uDataTexture.value = this.distortion.texture
  }

  destroy() {
    this.distortion.destroy()
    this.material.dispose()
    this.geometry.dispose()
    this.gl.scene.remove(this.mesh)
  }
}

export class PlanesManager {
  constructor({ gl, textureCtor }) {
    this.gl = gl
    this.gl.textureCtor = textureCtor
    this.group = null
    this.planes = []
    if (!Z.isMobile) this.init()
  }

  init() {
    this.destroy()
    const els = [...document.querySelectorAll('.grid-work')]
    this.planes = els.map(dom => new GridPlane({ dom, gl: this.gl }))
    this.group = new Group()
    this.group.name = 'grid'
    const n = this.planes.length
    if (!n) return
    const inc = Math.PI * (3 - Math.sqrt(5))
    const off = 2 / n
    const dirs = []
    for (let k = 0; k < n; k++) {
      let y = k * off - 1 + off / 2
      const r = Math.sqrt(1 - y * y)
      const phi = k * inc
      let x = Math.cos(phi) * r
      let z = Math.sin(phi) * r
      x += (Math.random() * 2 - 1) * 0.15
      y += (Math.random() * 2 - 1) * 0.15
      z += (Math.random() * 2 - 1) * 0.15
      const l = Math.hypot(x, y, z)
      dirs.push({ x: x / l, y: y / l, z: z / l, lon: Math.atan2(z, x) })
    }
    dirs.sort((a, b) => b.lon - a.lon)
    this.radiusX = 0.6 * Z.w.w
    this.radiusY = 0.4 * Z.w.w
    this.radiusZ = 0.55 * Z.w.w
    this.planes.forEach((plane, i) => {
      const d = dirs[i]
      const pos = new Vector3(d.x * this.radiusX, d.y * this.radiusY, d.z * this.radiusZ)
      plane.mesh.position.copy(pos)
      this.group.add(plane.mesh)
    })
    this.gl.scene.add(this.group)
    this.group.visible = false // Home page: sphere hidden (live site hides it unless on a work page)
    Promise.all(this.planes.map(p => p.load())).then(() => {
      this.planes.forEach(p => (p.mesh.visible = false))
    })
  }

  destroy() {
    this.planes.forEach(p => p.destroy())
    this.planes = []
    if (this.group) this.gl.scene.remove(this.group)
    this.group = null
  }

  resize() {
    if (!this.group) return
    this.destroy()
    this.init()
  }

  update() {
    // Planes hidden on the home page; update distortion only if ever made visible
    if (!this.group?.visible) return
    const camQuat = this.gl.camera.getWorldQuaternion(new Quaternion())
    const groupQuat = this.group.getWorldQuaternion(new Quaternion())
    const inv = groupQuat.invert().multiply(camQuat)
    this.planes.forEach(p => {
      p.mesh.quaternion.copy(inv)
      p.distortion.update()
    })
  }
}

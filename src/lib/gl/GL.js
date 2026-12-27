import {
  CanvasTexture,
  NearestFilter,
  PerspectiveCamera,
  Scene,
  Texture,
  TextureLoader,
  WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
import { Z, gsap, ScrollTrigger } from './context.js'
import { Artefakt } from './Artefakt.js'
import { Noise } from './Noise.js'
import { MediaPlane } from './MediaPlane.js'
import { PlanesManager } from './PlanesManager.js'
import { asset } from '../asset.js'

export class GL {
  constructor() {
    if (Z.GL) return Z.GL
    Z.GL = this
    window.GL = this
    this.asciiChars = ' .:-=+*#%@4RT3F'
    this.textureCache = Z.textureCache
    this.createCanvas()
    this.createLoaders()
    this.scene = new Scene()
    this.scene.name = 'mainScene'
    this.createAsciiTexture()
    this.setPerspectiveCamera()
    this.setRenderer()
  }

  createCanvas() {
    this.canvas = document.createElement('canvas')
    this.canvas.id = 'gl'
    document.getElementById('app').appendChild(this.canvas)
  }

  createLoaders() {
    this.textureLoader = new TextureLoader()
    this.gltfLoader = new GLTFLoader()
    const draco = new DRACOLoader()
    draco.setDecoderPath(asset('/about/draco/'))
    this.gltfLoader.setDRACOLoader(draco)
    this.dracoLoader = draco
  }

  createAsciiTexture() {
    const size = 13
    const c = document.createElement('canvas')
    const ctx = c.getContext('2d')
    c.width = size * this.asciiChars.length
    c.height = size
    ctx.fillStyle = 'black'
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.fillStyle = 'white'
    ctx.font = '13px monospace'
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'center'
    this.asciiChars.split('').forEach((ch, i) => ctx.fillText(ch, (i + 0.5) * size, 6.5))
    this.asciiTexture = new CanvasTexture(c)
    this.asciiTexture.minFilter = NearestFilter
    this.asciiTexture.magFilter = NearestFilter
    this.ascii = { texture: this.asciiTexture, chars: this.asciiChars, pixelSize: size }
  }

  setPerspectiveCamera() {
    const { w, h } = Z.w
    const z = h / 2 / Math.tan((45 * Math.PI) / 360)
    this.camera = new PerspectiveCamera(45, w / h, 1, z + 4000)
    this.camera.position.set(0, 0, z)
    this.scene.add(this.camera)
  }

  setRenderer() {
    this.renderer = {
      instance: new WebGLRenderer({
        canvas: this.canvas,
        alpha: true,
        antialias: !Z.isMobile,
        stencil: false,
        depth: false,
      }),
    }
    if (Z.isMobile) Z.w.pR = Math.min(Z.w.pR, 1)
    this.renderer.instance.toneMapping = 0
    this.renderer.instance.setSize(Z.w.w, Z.w.h)
    this.renderer.instance.setPixelRatio(Z.w.pR)
  }

  async loadResources() {
    const paths = Z.isMobile
      ? [asset('/about/models/a.glb'), asset('/about/models/a-low-poly.glb')]
      : [asset('/portfolio/abhishek.glb'), asset('/portfolio/abhishek-low-poly.glb')]
    const [logo, logoLowPoly] = await Promise.all(paths.map(p => this.gltfLoader.loadAsync(p)))
    this.sources = { logo, logoLowPoly }
    this.artefakt = new Artefakt(this, this.sources)
    this.artefakt.resize()
    if (!Z.isMobile) this.noise = new Noise(this)
    this.planesManager = new PlanesManager({ gl: this, textureCtor: Texture })
    const worksDom = document.querySelector('.plane[data-name="works"]')
    if (!Z.isMobile && worksDom) {
      this.worksPlane = new MediaPlane({ dom: worksDom, ascii: this.ascii, gl: this })
    }
    this.start()
  }

  start() {
    let running = true
    const loop = () => {
      if (!running) return
      requestAnimationFrame(loop)
      const { w, h } = Z.w
      const z = h / 2 / Math.tan((45 * Math.PI) / 360)
      this.camera.aspect = w / h
      this.camera.position.z = z
      this.camera.updateProjectionMatrix()
      this.planesManager?.update()
      this.noise?.update()
      this.worksPlane?.update()
      if (this.artefakt && this.artefakt.group.visible) {
        this.artefakt.update()
      } else if (!Z.renderToBuffer) {
        this.renderer.instance.render(this.scene, this.camera)
      }
    }
    loop()
    this.stop = () => (running = false)
  }

  getPlane(name) {
    return this.planesManager?.planes?.find(p => p.dom.dataset.name === name)
  }

  resize() {
    const { w, h, pR } = Z.w
    this.renderer.instance.setSize(w, h)
    this.renderer.instance.setPixelRatio(pR)
    this.camera.aspect = w / h
    this.camera.position.z = h / 2 / Math.tan((45 * Math.PI) / 360)
    this.camera.updateProjectionMatrix()
    this.artefakt?.resize()
    this.noise?.resize()
    this.worksPlane?.resize()
    this.planesManager?.resize()
    ScrollTrigger.refresh()
  }
}

export { gsap }

import {
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Clock,
  DirectionalLight,
  Euler,
  Group,
  LinearFilter,
  Mesh,
  MeshBasicMaterial,
  NearestFilter,
  Points,
  Raycaster,
  Scene,
  ShaderMaterial,
  Uniform,
  Vector2,
  Vector3,
} from 'three'
import { GPUComputationRenderer } from 'three/examples/jsm/misc/GPUComputationRenderer.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { Z } from './context.js'

import gpgpuFrag from './shaders/gpgpu.frag?raw'
import asciiPassFrag from './shaders/ascii-pass.frag?raw'

const PARTICLES_VERT = `uniform vec2 uResolution;
uniform float uSize;
uniform float uVisibility;

uniform sampler2D uParticlesTexture;
uniform sampler2D uNormalsTexture;

attribute vec2 aParticlesUv;
attribute float aSize;

varying vec3 vColor;
varying float vAlpha;
varying vec3 vNormal;
varying float vLight;
varying float vDelay;
varying vec3 vPos;

uniform vec3 uLightDir;

#define PI 3.141592653589793

float hash1(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
}

void main() {
    vec4 particle = texture(uParticlesTexture, aParticlesUv);

    vec4 modelPosition = modelMatrix * vec4(particle.xyz, 1.0);
    vec4 viewPosition = viewMatrix * modelPosition;
    vec4 projectedPosition = projectionMatrix * viewPosition;

    vPos = modelPosition.xyz;
    vDelay = hash1(vPos);

    vec3 normalFromTex = texture(uNormalsTexture, aParticlesUv).xyz;

    float sizeIn = smoothstep(0., 0.1, particle.a);
    float sizeOut = 1. - smoothstep(0.7, 1., particle.a);
    float size = min(sizeIn, sizeOut);

    gl_Position = projectedPosition;
    gl_PointSize = size * aSize * uSize * uResolution.y;
    gl_PointSize *= (1.0 / - viewPosition.z);

    vColor = vec3(1.0);
    vAlpha = uVisibility;
    vNormal = normalize(normalMatrix * normalFromTex);
    vLight = max(dot(vNormal, uLightDir), 0.);
}`

const PARTICLES_FRAG = `varying vec3 vColor;
varying vec3 vPos;
varying float vAlpha;
varying float vDelay;
varying float vLight;
uniform float uProgress;
void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    float alpha = 1.0 - smoothstep(0.4, 0.5, d);
    float fadeDuration = 0.15;
    float localProgress = (vAlpha - vDelay) / fadeDuration;
    float appear = smoothstep(0.0, 1.0, localProgress);
    alpha *= appear;
    alpha *= vLight;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(vColor, alpha);
}`

const PASS_VERT = `varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`

export class Artefakt {
  constructor(gl, sources) {
    this.gl = gl
    this.renderer = gl.renderer.instance
    this.scene = gl.scene
    this.camera = gl.camera
    this.previousTime = 0
    this.basePositionY = 0
    this.mouse = new Vector2(-1, 1)
    this.mouseLerp = new Vector2(0, 0)
    this.prevMouse = new Vector3(0, 0, 0)
    this.mouseSpeed = 0
    this.clock = new Clock()
    this.effect = 0
    this.asciiChars = ' .:-=+*#%@4RT3F'
    this.group = new Group()
    this.group.visible = false
    this.group.name = 'objectGroup'
    this.defaultLightDir = new Vector3(0.03, 0.19, 0.21)
    this.objects = Z.isMobile
      ? {
          a: {
            name: 'a',
            model: sources.logo.scene.children[0],
            detectionModel: sources.logoLowPoly.scene.children[0],
            config: {
              scale: 0.4 * Z.w.w,
              rotation: new Euler(0, -0.15 * Math.PI, 0),
            },
            uniforms: {
              uLightDir: { value: new Vector3(-0.36, 0.27, 0.98).normalize() },
              uSize: { value: 4 },
              uMouseStrength: { value: 0.04 },
              uFlowFieldInfluence: { value: 0.43 },
              uFlowFieldStrength: { value: 1.09 },
              uFlowFieldFrequency: { value: 0.53 },
            },
          },
        }
      : {
          artefakt: {
            name: 'artefakt',
            model: sources.logo.scene.children[0],
            detectionModel: sources.logoLowPoly.scene.children[0],
            config: {
              scale: 0.07 * Z.w.w,
              rotation: new Euler(0, 0, 0),
            },
            uniforms: {
              uLightDir: { value: new Vector3(0.1, 1, 1).normalize() },
              uSize: { value: 4 },
              uMouseStrength: { value: 0.1 },
              uFlowFieldInfluence: { value: 0.35 },
              uFlowFieldStrength: { value: 0.62 },
              uFlowFieldFrequency: { value: 0.53 },
            },
          },
        }
    this.currentObject = Z.isMobile ? 'a' : 'artefakt'
    this.faces = []
    this.models = Z.isMobile ? [this.objects.a] : [this.objects.artefakt]
    this.onMouseMove = this.onMouseMove.bind(this)
    window.addEventListener('mousemove', this.onMouseMove)
    this.createAsciiTexture()
    this.createLights()
    this.createParticles()
    this.setupPostProcessing()
    this.initRaycaster()
    const model = this.getModelByName(this.currentObject)
    this.setUniforms(model)
    this.scene.add(this.group)
  }

  setVisible(visible, baseY) {
    this.group.visible = visible
    this.gl.renderToBuffer = visible
    Z.renderToBuffer = visible
    if (baseY !== undefined) this.basePositionY = baseY
  }

  onMouseMove(e) {
    this.mouse.x = (e.clientX / Z.w.w) * 2 - 1
    this.mouse.y = (-e.clientY / Z.w.h) * 2 + 1
  }

  getModelByName(name) {
    return this.models.find(m => m.name === name)
  }

  registerObject(name, config) {
    this.objects[name] = { name, ...config }
    this.models.push(this.objects[name])
  }

  registerFace(config) {
    this.faces.push(config)
    this.models.push(config)
  }

  swapObject(name) {
    const model = this.getModelByName(name)
    if (name === this.currentObject || !model) return
    this.currentObject = name
    const base = this.createBaseTextureFromGeometry(model.model.geometry)
    const normals = this.createNormalsTextureFromGeometry(model.model.geometry)
    this.mesh.geometry = model.detectionModel.geometry
    this.gpgpu.particlesVariable.material.uniforms.uBase.value = base.texture
    this.gpgpu.particlesVariable.material.uniforms.uBaseNormals.value = normals.texture
    const target = this.gpgpu.computation.getCurrentRenderTarget(this.gpgpu.particlesVariable)
    this.renderer.setRenderTarget(target)
    this.renderer.clear()
    this.renderer.copyTextureToTexture(base.texture, target.texture)
    this.renderer.setRenderTarget(null)
    this.particles.geometry.setDrawRange(0, base.count)
    this.particles.material.uniforms.uNormalsTexture.value = normals.texture
    const sc = new Vector3(model.config.scale, model.config.scale, 200)
    this.particles.points.scale.copy(sc)
    this.mesh.scale.copy(sc)
    const rot = model.config.rotation || new Euler(0, 0, 0)
    this.particles.points.rotation.copy(rot)
    this.mesh.rotation.copy(rot)
    this.setUniforms(model)
  }

  setUniforms(model) {
    if (!model?.uniforms) return
    const u = model.uniforms
    this.particles.material.uniforms.uLightDir.value = u.uLightDir ? u.uLightDir.value : this.defaultLightDir
    if (u.uSize) this.particles.material.uniforms.uSize.value = u.uSize.value
    const gpu = this.gpgpu.particlesVariable.material.uniforms
    if (u.uMouseStrength) gpu.uMouseStrength.value = u.uMouseStrength.value
    if (u.uFlowFieldInfluence) gpu.uFlowFieldInfluence.value = u.uFlowFieldInfluence.value
    if (u.uFlowFieldStrength) gpu.uFlowFieldStrength.value = u.uFlowFieldStrength.value
    if (u.uFlowFieldFrequency) gpu.uFlowFieldFrequency.value = u.uFlowFieldFrequency.value
  }

  initRaycaster() {
    this.raycaster = new Raycaster()
    const origin = new Vector3(-3, 0, 0)
    const dir = new Vector3(10, 0, 0).normalize()
    this.raycaster.set(origin, dir)
  }

  createAsciiTexture() {
    this.asciiTexture?.dispose()
    const c = document.createElement('canvas')
    const ctx = c.getContext('2d')
    c.width = 16 * this.asciiChars.length
    c.height = 16
    ctx.fillStyle = 'black'
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.fillStyle = 'white'
    ctx.font = '16px monospace'
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'center'
    this.asciiChars.split('').forEach((ch, i) => ctx.fillText(ch, 16 * (i + 0.5), 8))
    this.asciiTexture = new CanvasTexture(c)
    this.asciiTexture.minFilter = NearestFilter
    this.asciiTexture.magFilter = NearestFilter
  }

  createLights() {
    this.lights = [
      { name: 'main', intensity: 10, position: new Vector3(0, 0, 5) },
      { name: 'fillLeft', intensity: 0.5, position: new Vector3(-5, 0, -5) },
      { name: 'fillRight', intensity: 0.5, position: new Vector3(5, 0, -5) },
    ]
    this.lights.forEach(l => {
      const light = new DirectionalLight(0xffffff, l.intensity)
      light.position.copy(l.position)
      l.instance = light
      this.scene.add(light)
    })
    this.scene.add(new AmbientLight(0xffffff, 0.3))
  }

  createBaseTextureFromGeometry(geometry) {
    const count = geometry.attributes.position.count
    const texture = this.gpgpu.computation.createTexture()
    for (let i = 0; i < count; i++) {
      const p = 3 * i
      const q = 4 * i
      texture.image.data[q + 0] = geometry.attributes.position.array[p + 0]
      texture.image.data[q + 1] = geometry.attributes.position.array[p + 1]
      texture.image.data[q + 2] = geometry.attributes.position.array[p + 2]
      texture.image.data[q + 3] = Math.random() < 0.01 ? 0 : Math.random()
    }
    return { texture, count }
  }

  createNormalsTextureFromGeometry(geometry) {
    const count = geometry.attributes.position.count
    const texture = this.gpgpu.computation.createTexture()
    const data = texture.image.data
    if (!geometry.attributes.normal) geometry.computeVertexNormals()
    const normal = geometry.attributes.normal
    for (let i = 0; i < count; i++) {
      const p = 3 * i
      const q = 4 * i
      data[q + 0] = normal.array[p + 0]
      data[q + 1] = normal.array[p + 1]
      data[q + 2] = normal.array[p + 2]
      data[q + 3] = 1
    }
    return { texture, count }
  }

  createParticles() {
    const model = this.objects[this.currentObject]
    const geometry = model.model.geometry
    const count = geometry.attributes.position.count
    this.gpgpu = {}
    this.gpgpu.size = Math.max(256, Math.ceil(Math.sqrt(count)))
    this.gpgpu.computation = new GPUComputationRenderer(this.gpgpu.size, this.gpgpu.size, this.renderer)
    const base = this.createBaseTextureFromGeometry(geometry)
    const normals = this.createNormalsTextureFromGeometry(geometry)
    this.gpgpu.particlesVariable = this.gpgpu.computation.addVariable('uParticles', gpgpuFrag, base.texture)
    this.gpgpu.computation.setVariableDependencies(this.gpgpu.particlesVariable, [this.gpgpu.particlesVariable])
    const u = this.gpgpu.particlesVariable.material.uniforms
    u.uTime = new Uniform(0)
    u.uDeltaTime = new Uniform(0)
    u.uBase = new Uniform(base.texture)
    u.uBaseNormals = new Uniform(normals.texture)
    u.uFlowFieldInfluence = new Uniform(0.35)
    u.uFlowFieldStrength = new Uniform(0.62)
    u.uFlowFieldFrequency = new Uniform(0.53)
    u.uVisibility = new Uniform(1)
    u.uMouse = new Uniform(new Vector3(0, 0, 0))
    u.uMouseRadius = { value: 0.5 }
    u.uMouseStrength = { value: 0.072 }
    u.uMouseSpeed = { value: 0 }
    u.uOrbiterEnabled = new Uniform(1)
    u.uOrbiterRadius = new Uniform(0)
    u.uOrbiterSpread = new Uniform(10)
    u.uOrbiterSpeed = new Uniform(0.2)
    u.uOrbiterVertical = new Uniform(0.26)
    u.uOrbiterJitter = new Uniform(0)
    u.uOrbiterCenter = new Uniform(new Vector3(0, 0, 0))
    u.uOrbiterBlend = new Uniform(1)
    const err = this.gpgpu.computation.init()
    if (err) console.warn('[gpgpu]', err)

    this.particles = { group: new Group() }
    this.particles.group.name = 'particlesGroup'
    const uvs = new Float32Array(2 * base.count)
    const sizes = new Float32Array(base.count)
    for (let cy = 0; cy < this.gpgpu.size; cy++) {
      for (let cx = 0; cx < this.gpgpu.size; cx++) {
        const i = cy * this.gpgpu.size + cx
        uvs[2 * i] = (cx + 0.5) / this.gpgpu.size
        uvs[2 * i + 1] = (cy + 0.5) / this.gpgpu.size
        sizes[i] = Math.random()
      }
    }
    this.particles.geometry = new BufferGeometry()
    this.particles.geometry.setDrawRange(0, base.count)
    this.particles.geometry.setAttribute('position', new BufferAttribute(new Float32Array(3 * base.count), 3))
    this.particles.geometry.setAttribute('aParticlesUv', new BufferAttribute(uvs, 2))
    this.particles.geometry.setAttribute('aSize', new BufferAttribute(sizes, 1))
    this.particles.material = new ShaderMaterial({
      vertexShader: PARTICLES_VERT,
      fragmentShader: PARTICLES_FRAG,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uSize: { value: 30 },
        uProgress: { value: 0 },
        uLightDir: { value: new Vector3(0, 0.19, 0.21).normalize() },
        uResolution: { value: new Vector2(Z.w.w, Z.w.h) },
        uParticlesTexture: new Uniform(),
        uNormalsTexture: new Uniform(normals.texture),
        uVisibility: { value: 0 },
      },
    })
    this.particles.points = new Points(this.particles.geometry, this.particles.material)
    this.particles.points.name = 'particles'
    this.particles.points.scale.set(model.config.scale, model.config.scale, 200)
    this.particles.points.frustumCulled = false
    this.mesh = new Mesh(
      model.detectionModel.geometry,
      new MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    )
    this.mesh.renderOrder = 0
    this.mesh.name = 'lowPolyModel'
    this.mesh.scale.set(model.config.scale, model.config.scale, 200)
    this.particles.group.add(this.mesh)
    this.particles.group.add(this.particles.points)
    this.group.add(this.particles.group)
  }

  setupPostProcessing() {
    this.particlesLayer = 1
    this.objectLayer = 0
    this.particles.points.layers.set(this.particlesLayer)
    this.mesh.layers.set(this.objectLayer)
    const scale = Z.isMobile ? 0.9 : 0.3
    const pixelSize = (Z.w.w * scale) / (Z.isMobile ? 110 : 180)
    this.composer = new EffectComposer(this.renderer)
    this.composer.setSize(Z.w.w * scale, Z.w.h * scale)
    this.composer.addPass(new RenderPass(this.scene, this.camera))
    this.shaderPass = new ShaderPass({
      uniforms: {
        tDiffuse: { value: null },
        uResolution: { value: new Vector2(Z.w.w * scale, Z.w.h * scale) },
        uAsciiTexture: { value: this.asciiTexture },
        uCharCount: { value: new Vector2(this.asciiChars.length, 1) },
        uAsciiPixelSize: { value: pixelSize },
        uAsciiBrightness: { value: 0 },
        uAsciiContrast: { value: 1.09 },
        uAsciiMin: { value: 0 },
        uAsciiMax: { value: 1 },
      },
      vertexShader: PASS_VERT,
      fragmentShader: asciiPassFrag,
    })
    this.composer.addPass(this.shaderPass)
  }

  resize() {
    if (this.objects.artefakt) this.objects.artefakt.config.scale = 0.07 * Z.w.w
    if (this.objects.a) this.objects.a.config.scale = Z.isMobile ? 0.4 * Z.w.w : 0.2 * Z.w.w
    this.faces.forEach(f => { f.config.scale = Z.isMobile ? 0.2 * Z.w.w : 0.085 * Z.w.w })
    const model = this.getModelByName(this.currentObject)
    const sc = new Vector3(model.config.scale, model.config.scale, 200)
    this.particles.points.scale.copy(sc)
    this.mesh.scale.copy(sc)
    const scale = Z.isMobile ? 0.9 : 0.3
    this.composer.setSize(Z.w.w * scale, Z.w.h * scale)
    this.shaderPass.uniforms.uResolution.value.set(Z.w.w * scale, Z.w.h * scale)
    this.shaderPass.uniforms.uAsciiPixelSize.value = (Z.w.w * scale) / (Z.isMobile ? 110 : 145)
    this.particles.material.uniforms.uResolution.value.set(Z.w.w, Z.w.h)
  }

  appear() {
    if (this._appeared) {
      this.setVisible(true, 0)
      return
    }
    this._appeared = true
    const u = this.gpgpu.particlesVariable.material.uniforms.uVisibility
    const u2 = this.particles.material.uniforms.uVisibility
    this.setVisible(true, 0)
    Z.gsap.fromTo([u, u2], { value: 0 }, { value: 1, duration: 2, delay: 0.1 })
  }

  update() {
    const elapsed = this.clock.getElapsedTime()
    const dt = elapsed - this.previousTime
    this.previousTime = elapsed
    if (this.particles && this.effect === 0) {
      const u = this.gpgpu.particlesVariable.material.uniforms
      u.uTime.value = elapsed
      u.uDeltaTime.value = dt
      this.gpgpu.computation.compute()
      this.particles.material.uniforms.uParticlesTexture.value =
        this.gpgpu.computation.getCurrentRenderTarget(this.gpgpu.particlesVariable).texture
      if (this.mesh && !Z.isMobile) {
        this.raycaster.setFromCamera(this.mouse, this.camera)
        const hits = this.raycaster.intersectObjects([this.mesh])
        if (hits.length > 0) {
          const local = this.mesh.worldToLocal(hits[0].point.clone())
          u.uMouseSpeed.value = Z.lerp(u.uMouseSpeed.value, 500 * this.mouseSpeed, 0.15)
          this.mouseSpeed = local.distanceTo(this.prevMouse)
          this.prevMouse.copy(local)
          u.uMouse.value = local
        } else u.uMouseSpeed.value *= 0.9
      }
    }
    if (this.composer && Z.renderToBuffer) {
      this.camera.layers.set(1)
      this.renderer.autoClear = true
      this.composer.render()
      this.renderer.clearDepth()
      this.camera.layers.set(0)
      this.renderer.autoClear = false
      this.renderer.render(this.scene, this.camera)
      this.renderer.autoClear = true
    }
    this.group.position.y = this.basePositionY + (Z.smoothScroll ? Z.smoothScroll.animatedScroll : window.scrollY)
    this.mouseLerp.x = Z.lerp(this.mouseLerp.x, this.mouse.x, 0.09)
    this.mouseLerp.y = Z.lerp(this.mouseLerp.y, this.mouse.y, 0.09)
    this.group.rotation.x = -1 * this.mouseLerp.y * 0.2
    this.group.rotation.y = 0.05 * this.mouseLerp.x
  }
}

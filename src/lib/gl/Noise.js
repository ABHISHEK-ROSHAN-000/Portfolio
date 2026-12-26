import { Mesh, PlaneGeometry, ShaderMaterial, Vector2 } from 'three'
import { Z } from './context.js'
import noiseFrag from './shaders/noise.frag?raw'

const VERT = `varying vec2 vUv;
void main() {
  vUv = uv;
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vec4 mvPosition = viewMatrix * worldPos;
  gl_Position = projectionMatrix * mvPosition;
}`

export class Noise {
  constructor(gl) {
    this.gl = gl
    this.scene = gl.scene
    this.lastTime = performance.now()
    this.createMesh()
  }

  _asciiPixelSize() {
    return Z.w.w / (Z.isMobile ? 100 : 180)
  }

  createMesh() {
    const ascii = this.gl.ascii
    const material = new ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: noiseFrag,
      transparent: true,
      depthTest: false,
      uniforms: {
        uFlickerSpeed: { value: 8.5 },
        uBlackIntensity: { value: 0.5 },
        uProgress: { value: 1 },
        uTime: { value: 0 },
        uScale: { value: 29 },
        uOpacity: { value: 1 },
        uDensity: { value: 0.001 },
        uSpeed: { value: 0.3 },
        uMin: { value: 0.1 },
        uMax: { value: 1.1 },
        uScrollY: { value: 0 },
        uResolution: { value: new Vector2(Z.w.w, Z.w.h) },
        uAsciiTexture: { value: ascii.texture },
        uCharCount: { value: new Vector2(ascii.chars.length, 1) },
        uAsciiPixelSize: { value: this._asciiPixelSize() },
      },
    })
    this.mesh = new Mesh(new PlaneGeometry(1, 1, 1, 1), material)
    this.mesh.name = 'Noise'
    this.mesh.depthTest = false
    this.mesh.depthWrite = false
    this.mesh.renderOrder = -1
    this.mesh.scale.set(Z.w.w, Z.w.h, 1)
    this.mesh.layers.set(0)
    this.scene.add(this.mesh)
  }

  resize() {
    this.mesh.scale.set(Z.w.w, Z.w.h, 1)
    this.mesh.material.uniforms.uResolution.value.set(Z.w.w, Z.w.h)
    this.mesh.material.uniforms.uAsciiPixelSize.value = this._asciiPixelSize()
  }

  destroy() {
    this.scene.remove(this.mesh)
    this.mesh.geometry.dispose()
    this.mesh.material.dispose()
  }

  update() {
    const now = performance.now()
    const dt = now - this.lastTime
    this.lastTime = now
    this.mesh.material.uniforms.uTime.value += (dt / 16.667) * 0.01
    this.mesh.material.uniforms.uScrollY.value = Z.smoothScroll ? Z.smoothScroll.animatedScroll : window.scrollY
  }
}

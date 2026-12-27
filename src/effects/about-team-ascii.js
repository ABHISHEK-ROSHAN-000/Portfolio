import { CanvasTexture, NearestFilter } from 'three'
import { Z } from '../lib/gl/context.js'

const CHARS = ' .-:+=T*F34%R#@'
let teamTex = null
let saved = null
let ours = null

function makeTexture() {
  const S = 16
  const c = document.createElement('canvas')
  const x = c.getContext('2d')
  c.width = S * CHARS.length
  c.height = S
  x.fillStyle = 'black'
  x.fillRect(0, 0, c.width, c.height)
  x.fillStyle = 'white'
  x.font = S + 'px monospace'
  x.textBaseline = 'middle'
  x.textAlign = 'center'
  CHARS.split('').forEach((ch, i) => x.fillText(ch, (i + 0.5) * S, S / 2))
  const t = new CanvasTexture(c)
  t.minFilter = NearestFilter
  t.magFilter = NearestFilter
  return t
}

export function teamAscii(on) {
  const a = Z.GL?.artefakt
  if (!a?.shaderPass) return
  const u = a.shaderPass.uniforms
  const cells = () => (window.innerWidth < 1200 ? 110 : 220)
  if (on) {
    if (!saved) {
      teamTex = teamTex || makeTexture()
      saved = { tex: u.uAsciiTexture.value, count: u.uCharCount.value.x, px: u.uAsciiPixelSize.value }
    }
    if (u.uAsciiTexture.value !== teamTex) saved.tex = u.uAsciiTexture.value
    if (u.uCharCount.value.x !== CHARS.length) saved.count = u.uCharCount.value.x
    if (ours !== null && u.uAsciiPixelSize.value !== ours) saved.px = u.uAsciiPixelSize.value
    ours = u.uResolution.value.x / cells()
    u.uAsciiTexture.value = teamTex
    u.uCharCount.value.x = CHARS.length
    u.uAsciiPixelSize.value = ours
  } else if (saved) {
    if (u.uAsciiPixelSize.value !== ours) saved.px = u.uAsciiPixelSize.value
    u.uAsciiTexture.value = saved.tex
    u.uCharCount.value.x = saved.count
    u.uAsciiPixelSize.value = saved.px
    saved = null
    ours = null
  }
}

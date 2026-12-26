import fs from 'fs'
const lines = fs.readFileSync('reference/app.js', 'utf8').split(/\r?\n/)
const out = {
  'media-plane.frag': 38276,
  'gpgpu.frag': 37488,
  'noise.frag': 38460,
  'ascii-pass.frag': 37409,
  'noise.vert': 38461,
  'ascii-pass.vert': 37406,
}
fs.mkdirSync('src/lib/gl/shaders', { recursive: true })
for (const [name, lineNo] of Object.entries(out)) {
  const raw = lines[lineNo - 1].trim().replace(/,\s*$/, '')
  try {
    fs.writeFileSync('src/lib/gl/shaders/' + name, JSON.parse(raw))
    console.log(name, 'ok')
  } catch (e) {
    console.log(name, 'FAIL', e.message, raw.slice(0, 80))
  }
}

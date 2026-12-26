import fs from 'fs'
const lines = fs.readFileSync('reference/app.js', 'utf8').split(/\r?\n/)
function dump(lineNo, out) {
  const raw = lines[lineNo - 1].trim()
  const s = JSON.parse(raw.replace(/,\s*$/, ''))
  fs.writeFileSync(out, s)
  console.log(out, s.length)
}
dump(38276, 'reference/shader-media-plane.frag')
dump(37488, 'reference/shader-gpgpu.frag')

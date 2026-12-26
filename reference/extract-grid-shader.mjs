import fs from 'fs'
const line = fs.readFileSync('reference/chunks/Grid-DyoGlvI6.js', 'utf8').split(/\r?\n/)[77]
const raw = line.trim().replace(/,\s*$/, '')
fs.writeFileSync('src/lib/gl/shaders/grid-plane.frag', JSON.parse(raw))
console.log('grid-plane.frag', fs.statSync('src/lib/gl/shaders/grid-plane.frag').size)

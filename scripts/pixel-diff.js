#!/usr/bin/env node
/* Pixel-diff clone-<label>.png vs real-<label>.png.
   Usage: node pixel-diff.js [--dir comparison] [--threshold 0.12]
*/
import fs from 'node:fs'
import path from 'node:path'
import { PNG } from 'pngjs'
import pixelmatch from 'pixelmatch'

const argv = process.argv.slice(2)
const arg = (flag, def) => {
  const i = argv.indexOf(flag)
  return i >= 0 ? argv[i + 1] : def
}
const DIR = arg('--dir', 'comparison')
const THRESHOLD = Number(arg('--threshold', 0.12))

const labels = fs.readdirSync(DIR)
  .filter((f) => f.startsWith('clone-') && f.endsWith('.png'))
  .map((f) => f.slice(6, -4))
  .filter((l) => fs.existsSync(path.join(DIR, `real-${l}.png`)))

if (!labels.length) {
  console.error(`No clone-*/real-* PNG pairs found in ${DIR}`)
  process.exit(1)
}

const read = (f) => PNG.sync.read(fs.readFileSync(path.join(DIR, f)))
const results = []
for (const label of labels) {
  const a = read(`clone-${label}.png`)
  const b = read(`real-${label}.png`)
  if (a.width !== b.width || a.height !== b.height) {
    results.push({ label, note: `size differs: ${a.width}x${a.height} vs ${b.width}x${b.height}` })
    continue
  }
  const diff = new PNG({ width: a.width, height: a.height })
  const changed = pixelmatch(a.data, b.data, diff.data, a.width, a.height, {
    threshold: THRESHOLD,
    includeAA: false,
  })
  const pct = Number(((changed / (a.width * a.height)) * 100).toFixed(2))
  fs.writeFileSync(path.join(DIR, `diff-${label}.png`), PNG.sync.write(diff))
  results.push({ label, pct, changed })
}

console.log('label            mismatch%   changed-px')
for (const r of results) {
  if (r.note) console.log(`${r.label.padEnd(16)} ${r.note}`)
  else {
    const bar = '#'.repeat(Math.min(40, Math.round(r.pct)))
    console.log(`${r.label.padEnd(16)} ${String(r.pct).padStart(6)}%   ${String(r.changed).padStart(7)}  ${bar}`)
  }
}
const vals = results.filter((r) => r.pct !== undefined).map((r) => r.pct)
if (vals.length)
  console.log(`\nAverage mismatch: ${(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2)}%`)

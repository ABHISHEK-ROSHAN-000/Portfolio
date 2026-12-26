#!/usr/bin/env node
/* Compare computed tokens, geometry, counts and fonts between clone and real.
   Usage:
     node dom-audit.js --clone http://localhost:5173/ --real https://example.com/page
                       [--selector .root] [--tokens --margin,--header,--s-3]
                       [--width 1440] [--height 900]
*/
import { chromium } from 'playwright-core'
import fs from 'node:fs'

const argv = process.argv.slice(2)
const arg = (flag, def = null) => {
  const i = argv.indexOf(flag)
  return i >= 0 ? argv[i + 1] : def
}
const clone = arg('--clone', 'http://localhost:5173/')
const real = arg('--real')
if (!real) {
  console.error('Required: --real <url>')
  process.exit(1)
}
const rootSel = arg('--selector', '.bh')
const extraTokens = (arg('--tokens', '') || '').split(',').filter(Boolean)
const W = Number(arg('--width', 1440))
const H = Number(arg('--height', 900))
const CHROME = arg(
  '--chrome',
  process.platform === 'win32'
    ? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
    : process.platform === 'darwin'
      ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
      : '/usr/bin/google-chrome',
)

const audit = (rootSel, extraTokens) => {
  const q = (s) => document.querySelector(s)
  const qa = (s) => [...document.querySelectorAll(s)]
  const box = (el) =>
    el
      ? (({ x, y, width, height }) => ({
          x: Math.round(x), y: Math.round(y), w: Math.round(width), h: Math.round(height),
        }))(el.getBoundingClientRect())
      : null
  const cs = (el, p) => (el ? getComputedStyle(el).getPropertyValue(p).trim() : null)
  const root = q(rootSel) ?? document.body

  const defaultTokens = [
    '--margin', '--header', '--dock-top', '--s-1', '--s-2', '--s-3', '--s-4', '--s-5', '--s-6', '--s-7',
    '--section', '--block', '--t-xl', '--t-l', '--t-m', '--t-s', '--t-xs', '--r', '--r-s',
    '--dur-fast', '--dur-slow', '--ease-settle', '--glass-blur',
    '--font-sans', '--font-serif', '--font-mono', '--color-bg', '--color-fg',
  ]
  const tokens = {}
  for (const name of [...new Set([...defaultTokens, ...extraTokens])]) {
    const v = cs(root, name)
    if (v) tokens[name] = v
  }

  // Discover section-like landmarks generically
  const landmarks = qa('main section[id], main > section, section[id]')
    .map((e) => e.id)
    .filter(Boolean)
  const uniqueLandmarks = [...new Set(landmarks)]

  return {
    rootClass: root.className?.baseVal ? root.className.baseVal.slice(0, 120) : String(root.className).slice(0, 120),
    tokens,
    landmarks: uniqueLandmarks,
    landmarkCount: uniqueLandmarks.length,
    bodyFont: cs(document.body, 'font-family').slice(0, 90),
    rootFont: cs(root, 'font-family').slice(0, 90),
    bodySize: cs(document.body, 'font-size'),
    firstH1: q('h1')?.textContent?.replace(/\s+/g, ' ').trim().slice(0, 80),
    firstH2Style: q('h2')
      ? { size: cs(q('h2'), 'font-size'), family: cs(q('h2'), 'font-family').slice(0, 60), weight: cs(q('h2'), 'font-weight'), stretch: cs(q('h2'), 'font-stretch') }
      : null,
    counts: {
      sections: qa('section').length,
      svg: qa('svg').length,
      imgs: qa('img').length,
      links: qa('a').length,
      buttons: qa('button').length,
      inputs: qa('input').length,
      canvas: qa('canvas').length,
      video: qa('video').length,
    },
    docH: document.documentElement.scrollHeight,
    docW: document.documentElement.scrollWidth,
  }
}

const browser = await chromium.launch({ executablePath: CHROME, headless: true })
const out = {}
for (const [name, url] of [['clone', clone], ['real', real]]) {
  const page = await browser.newPage({ viewport: { width: W, height: H } })
  try { await page.goto(url, { waitUntil: 'load', timeout: 45000 }) } catch {}
  await page.waitForTimeout(4000)
  out[name] = await page.evaluate(audit, rootSel, extraTokens)
  await page.close()
}
await browser.close()

console.log('=== TOKEN COMPARISON')
const keys = new Set([...Object.keys(out.clone.tokens), ...Object.keys(out.real.tokens)])
for (const k of [...keys].sort()) {
  const c = out.clone.tokens[k] ?? '(unset)'
  const r = out.real.tokens[k] ?? '(unset)'
  console.log(`${k.padEnd(28)} clone: ${c.padEnd(48)} real: ${r} ${c === r ? 'OK' : '<-- DIFF'}`)
}

console.log('\n=== STRUCTURE')
for (const k of ['landmarkCount', 'bodySize', 'rootFont', 'firstH1', 'docH', 'docW']) {
  const c = JSON.stringify(out.clone[k])
  const r = JSON.stringify(out.real[k])
  console.log(`${k.padEnd(28)} clone: ${c.slice(0, 60).padEnd(62)} real: ${r.slice(0, 80)} ${c === r ? 'OK' : '<-- DIFF'}`)
}
console.log('\n=== FIRST H2')
console.log('clone:', JSON.stringify(out.clone.firstH2Style))
console.log('real: ', JSON.stringify(out.real.firstH2Style))
console.log('\n=== COUNTS (note: production SPAs may render 2x DOM)')
for (const k of Object.keys(out.clone.counts)) {
  const c = out.clone.counts[k]
  const r = out.real.counts[k]
  console.log(`${k.padEnd(28)} clone: ${String(c).padEnd(10)} real: ${String(r).padEnd(10)} ratio: ${c ? (r / c).toFixed(2) : 'n/a'}`)
}
console.log('\n=== LANDMARKS')
console.log('clone:', out.clone.landmarks.join(', '))
console.log('real: ', out.real.landmarks.join(', '))

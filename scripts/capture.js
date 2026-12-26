#!/usr/bin/env node
/* Dual-site headless capture + console-error collection.
   Usage:
     node capture.js --clone http://localhost:5173/ --real https://example.com/page [--out comparison]
                     [--width 1440] [--height 900] [--settle 3500] [--stops hero,#id1,#id2]
*/
import { chromium } from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'

const argv = process.argv.slice(2)
const arg = (flag, def = null) => {
  const i = argv.indexOf(flag)
  return i >= 0 ? argv[i + 1] : def
}
const clone = arg('--clone', 'http://localhost:5173/')
const real = arg('--real')
const OUT = arg('--out', 'comparison')
const W = Number(arg('--width', 1440))
const H = Number(arg('--height', 900))
const SETTLE = Number(arg('--settle', 3500))
const customStops = arg('--stops')
const customYs = arg('--ys')

if (!real) {
  console.error('Required: --real <url>')
  process.exit(1)
}
fs.mkdirSync(OUT, { recursive: true })

const CHROME_CANDIDATES = process.platform === 'win32'
  ? [
      'C:/Program Files/Google/Chrome/Application/chrome.exe',
      'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
      'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
      'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    ]
  : process.platform === 'darwin'
    ? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']
    : ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser']
const executablePath = CHROME_CANDIDATES.find((p) => fs.existsSync(p))
if (!executablePath) {
  console.error('No Chrome/Chromium executable found. Pass one via --chrome <path>.')
  process.exit(1)
}

// Default stops: hero + all major landmark IDs discovered on the real page + footer
const defaultStops = [
  { label: 'hero', y: 0 },
  { label: 'index', sel: '#index' },
  { label: 'principles', sel: '#principles' },
  { label: 'symbol', sel: '#symbol' },
  { label: 'logos', sel: '#logos' },
  { label: 'typography', sel: '#typography' },
  { label: 'type-tester', sel: '#type-tester' },
  { label: 'color', sel: '#color' },
  { label: 'art-direction', sel: '#art-direction' },
  { label: 'in-use', sel: '#in-use' },
  { label: 'teammate', sel: '#teammate' },
  { label: 'downloads', sel: '#downloads' },
  { label: 'skills', sel: '#skills' },
  { label: 'help', sel: '#help' },
  { label: 'footer', sel: '#end' },
]
const STOPS = customYs
  ? customYs.split(',').map(y => ({ label: 'y' + y, y: Number(y) }))
  : customStops
    ? customStops.split(',').map((s) => (s === 'hero' ? { label: 'hero', y: 0 } : { label: s.replace(/^#/, ''), sel: s.startsWith('#') ? s : '#' + s }))
    : defaultStops

const browser = await chromium.launch({
  executablePath,
  headless: true,
  args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})

for (const [name, url] of [['clone', clone], ['real', real]]) {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
  const errors = []
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', (e) => errors.push(String(e)))

  console.log(`\n=== ${name}: ${url}`)
  try {
    await page.goto(url, { waitUntil: 'load', timeout: 60000 })
  } catch (e) {
    console.log('  goto warning:', e.message.slice(0, 140))
  }
  await page.waitForTimeout(SETTLE)

  for (const stop of STOPS) {
    try {
      if (stop.sel) {
        const exists = await page.locator(stop.sel).count().catch(() => 0)
        if (!exists) { console.log(`  [${stop.label}] missing — skip`); continue }
        await page.evaluate((sel) => {
          document.querySelector(sel)?.scrollIntoView({ behavior: 'instant', block: 'start' })
        }, stop.sel)
      } else {
        await page.evaluate((y) => {
          if (window.lenis && typeof window.lenis.scrollTo === 'function') {
            window.lenis.scrollTo(y, { immediate: true, force: true })
          } else window.scrollTo(0, y)
        }, stop.y)
      }
      await page.waitForTimeout(1200)
      await page.screenshot({ path: path.join(OUT, `${name}-${stop.label}.png`) })
      console.log(`  [${stop.label}] saved`)
    } catch (e) {
      console.log(`  [${stop.label}] FAILED: ${e.message.slice(0, 120)}`)
    }
  }

  if (errors.length) {
    console.log(`  console errors (${errors.length}):`)
    errors.slice(0, 12).forEach((e) => console.log('   x', e.slice(0, 260)))
    fs.writeFileSync(path.join(OUT, `${name}-errors.txt`), errors.join('\n'))
  } else console.log('  no console errors OK')
  await page.close()
}

await browser.close()
console.log(`\nDone. Screenshots in ${OUT}`)

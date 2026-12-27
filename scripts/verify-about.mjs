import { chromium } from 'playwright-core'
import fs from 'node:fs'

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
const url = process.argv[2] || 'http://localhost:5173/about/'
const outDir = process.argv[3] || 'comparison/about-clone'
fs.mkdirSync(outDir, { recursive: true })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
const errs = []
page.on('console', m => { if (m.type() === 'error') errs.push(m.text()) })
page.on('pageerror', e => errs.push(String(e)))
await page.goto(url, { waitUntil: 'load' })
await page.waitForTimeout(url.includes('artefakt.mov') ? 6000 : 4000)
await page.evaluate(() => {
  document.querySelector('.loader')?.style.setProperty('display', 'none', 'important')
  document.querySelector('.fade')?.style.setProperty('display', 'none', 'important')
})
await page.waitForTimeout(500)
const height = await page.evaluate(() => document.body.scrollHeight)
console.log('HEIGHT', height)
const sels = ['c-about-hero', 'c-about', 'c-about-services', 'c-team', 'c-studios', '.contact', 'footer']
const boxes = await page.evaluate(sels => sels.map(s => {
  const e = document.querySelector(s)
  if (!e) return { s, missing: true }
  const r = e.getBoundingClientRect()
  return { s, top: Math.round(r.top + scrollY), h: Math.round(r.height), w: Math.round(r.width) }
}), sels)
console.log('BOXES', JSON.stringify(boxes))
const stops = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]
for (let i = 0; i < stops.length; i++) {
  const y = Math.round((height - 900) * stops[i])
  await page.evaluate(y => { if (window.lenis) window.lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y) }, y)
  await page.waitForTimeout(800)
  await page.screenshot({ path: `${outDir}/${String(i).padStart(2, '0')}.png` })
}
console.log('ERRORS', errs.length, errs.slice(0, 8))
await browser.close()

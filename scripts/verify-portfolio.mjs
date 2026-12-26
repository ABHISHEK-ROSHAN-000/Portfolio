import { chromium } from 'playwright-core'
import fs from 'node:fs'
const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
const W = Number(process.env.W || 1440), H = Number(process.env.H || 900)
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
const errors = []
const failed = []
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
page.on('pageerror', e => errors.push('PAGEERROR ' + (e.stack || String(e)).split('\n').slice(0, 3).join(' | ')))
page.on('response', r => { if (r.status() >= 400) failed.push(r.status() + ' ' + r.url()) })
await page.goto('http://localhost:5173/', { waitUntil: 'load', timeout: 60000 })
await page.waitForTimeout(7000)
const info = await page.evaluate(() => ({
  title: document.title,
  bodyH: document.body.scrollHeight,
  gl: !!window.GL?.artefakt,
  particleCount: window.GL?.artefakt?.objects?.artefakt?.model?.geometry?.attributes?.position?.count,
  worksCount: document.querySelectorAll('.works-card').length,
  gridCount: document.querySelectorAll('.grid-work').length,
  font: getComputedStyle(document.querySelector('c-title.about-title')).fontFamily,
  heroTitle: document.querySelector('.hero-title')?.textContent,
  worksTitle: document.querySelector('.works-title')?.textContent,
  footerEmail: document.querySelector('footer a[href^="mailto:"]')?.textContent,
}))
console.log(JSON.stringify(info, null, 2))
console.log('ERRORS', errors.length, errors.slice(0, 10))
console.log('FAILED', failed.length, failed.slice(0, 10))
fs.mkdirSync('comparison/portfolio' + (W < 600 ? '-mobile' : ''), { recursive: true })
const outDir = 'comparison/portfolio' + (W < 600 ? '-mobile' : '')
for (const y of [0, 900, 1800, 2700, 6300, 7300, 8000, 9200]) {
  await page.evaluate(y => window.lenis?.scrollTo(y, { immediate: true, force: true }), y)
  await page.waitForTimeout(700)
  await page.screenshot({ path: `${outDir}/y${y}.png` })
}
await browser.close()

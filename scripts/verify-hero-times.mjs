import { chromium } from 'playwright-core'
const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
const errs = []
page.on('console', m => { if (m.type() === 'error') errs.push(m.text()) })
await page.goto('http://localhost:5173/', { waitUntil: 'load' })
let t = 0
for (const target of [3000, 6000, 9000, 12000, 16000]) {
  await page.waitForTimeout(target - t)
  t = target
  await page.screenshot({ path: `comparison/portfolio/hero-t${target}.png` })
}
console.log('ERRORS', errs.length, errs.slice(0, 5))
await browser.close()

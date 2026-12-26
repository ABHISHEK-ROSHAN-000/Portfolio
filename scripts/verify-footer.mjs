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
await page.waitForTimeout(4000)
const y = await page.evaluate(() => document.body.scrollHeight - window.innerHeight)
await page.evaluate(y => window.lenis?.scrollTo(y, { immediate: true, force: true }), y)
await page.waitForTimeout(2500)
await page.screenshot({ path: 'comparison/portfolio/footer-final.png' })
console.log('ERRORS', errs.length, errs.slice(0, 5))
await browser.close()

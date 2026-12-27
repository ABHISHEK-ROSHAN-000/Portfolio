import { chromium } from 'playwright-core'
const b = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-http2'],
})
for (let i = 0; i < 3; i++) {
  const p = await b.newPage({ viewport: { width: 390, height: 844 } })
  const errs = []
  p.on('pageerror', e => errs.push(String(e)))
  await p.goto('https://abhishek-roshan-000.github.io/Portfolio/about/', { waitUntil: 'load' })
  await p.waitForTimeout(4000)
  const subs = await p.evaluate(() => [...document.querySelectorAll('.about-services-subservices')].map(e => getComputedStyle(e).opacity))
  if (subs.length === 4) {
    console.log('LIVE MOBILE SUBS', subs, 'ERR', errs.length)
    await p.evaluate(() => {
      const e = document.querySelector('c-about-services')
      window.lenis?.scrollTo(e.offsetTop - 80, { immediate: true, force: true })
    })
    await p.waitForTimeout(600)
    await p.screenshot({ path: 'comparison/about-portfolio/live-mobile-services-fixed.png' })
    await p.close()
    break
  }
  console.log('RETRY', i)
  await p.close()
}
await b.close()

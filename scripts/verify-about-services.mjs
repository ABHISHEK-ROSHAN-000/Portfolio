import { chromium } from 'playwright-core'
const b = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-http2'],
})
for (const [vp, label] of [[{ width: 1600, height: 900 }, 'desktop'], [{ width: 390, height: 844 }, 'mobile']]) {
  const p = await b.newPage({ viewport: vp })
  const errs = []
  p.on('pageerror', e => errs.push(String(e)))
  await p.goto('http://127.0.0.1:5174/Portfolio/about/', { waitUntil: 'load' })
  await p.waitForTimeout(4000)
  const y = await p.evaluate(() => document.querySelector('c-about-services').getBoundingClientRect().top + window.scrollY - 80)
  await p.evaluate(y => window.lenis?.scrollTo(y, { immediate: true, force: true }), y)
  await p.waitForTimeout(600)
  const st = await p.evaluate(() => ({
    activeBg: getComputedStyle(document.querySelector('c-about-services .about-services-title.a')).backgroundColor,
    activeWidth: Math.round(document.querySelector('c-about-services .about-services-title.a').getBoundingClientRect().width),
    bullets: [...document.querySelectorAll('c-about-services .about-services-subservices')].map(e => getComputedStyle(e).opacity),
    sw: document.body.scrollWidth,
  }))
  console.log(label, JSON.stringify(st), 'ERR', errs.length)
  await p.screenshot({ path: `comparison/about-portfolio/${label}-about-services.png` })
  await p.close()
}
await b.close()

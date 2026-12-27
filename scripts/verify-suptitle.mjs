import { chromium } from 'playwright-core'
const b = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-http2'],
})
for (const [vp, label] of [[{ width: 1600, height: 900 }, 'desktop'], [{ width: 390, height: 844 }, 'mobile']]) {
  for (const path of ['/Portfolio/', '/Portfolio/about/']) {
    const p = await b.newPage({ viewport: vp })
    const errs = []
    p.on('pageerror', e => errs.push(String(e)))
    await p.goto('http://127.0.0.1:5173' + path, { waitUntil: 'load' })
    await p.waitForTimeout(3500)
    const bars = await p.evaluate(() => [...document.querySelectorAll('c-suptitle')].map(e => {
      const r = e.getBoundingClientRect()
      const s = getComputedStyle(e)
      return { bg: s.backgroundColor, color: s.color, left: Math.round(r.left), right: Math.round(r.right), square: getComputedStyle(e.querySelector('.square')).backgroundColor }
    }))
    console.log(label, path, JSON.stringify(bars), 'ERR', errs.length)
    const pageName = path.includes('about') ? 'about' : 'home'
    await p.evaluate(() => {
      const e = document.querySelector('c-suptitle')
      window.lenis?.scrollTo(e.getBoundingClientRect().top + window.scrollY - 90, { immediate: true, force: true })
    })
    await p.waitForTimeout(600)
    await p.screenshot({ path: `comparison/about-portfolio/${label}-suptitle-${pageName}.png` })
    await p.close()
  }
}
await b.close()

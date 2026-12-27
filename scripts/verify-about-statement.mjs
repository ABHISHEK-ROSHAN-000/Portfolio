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
  const info = await p.evaluate(() => {
    const c = document.querySelector('c-about')
    const h2 = c?.querySelector('h2')
    const r = h2?.getBoundingClientRect()
    return {
      aboutBarInSection: !!c?.querySelector('c-suptitle'),
      indices: [...document.querySelectorAll('c-suptitle .suptitle-middle')].map(e => e.textContent.trim()),
      align: h2 && getComputedStyle(h2).textAlign,
      x: r && Math.round(r.x),
      w: r && Math.round(r.width),
      sw: document.body.scrollWidth,
    }
  })
  console.log(label, JSON.stringify(info), 'ERR', errs.length)
  await p.evaluate(() => {
    const e = document.querySelector('c-about')
    window.lenis?.scrollTo(e.getBoundingClientRect().top + window.scrollY - 60, { immediate: true, force: true })
  })
  await p.waitForTimeout(600)
  await p.screenshot({ path: `comparison/about-portfolio/${label}-about-statement.png` })
  await p.close()
}
await b.close()

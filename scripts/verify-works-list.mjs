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
  await p.goto('http://127.0.0.1:5173/Portfolio/', { waitUntil: 'load' })
  await p.waitForTimeout(4000)
  await p.evaluate(() => {
    const el = document.querySelector('c-works')
    window.lenis?.scrollTo(el.offsetTop - 90, { immediate: true, force: true })
  })
  await p.waitForTimeout(700)
  const rows = await p.evaluate(() => [...document.querySelectorAll('.works-row')].map(r => ({
    text: r.querySelector('.works-row-title').textContent.trim(),
    height: Math.round(r.getBoundingClientRect().height),
    color: getComputedStyle(r).color,
  })))
  const hrefs = await p.evaluate(() => [...document.querySelectorAll('.works-row')].map(r => r.getAttribute('href')))
  const seeAll = await p.evaluate(() => [...document.querySelectorAll('a')].some(a => (a.getAttribute('href') || '').includes('work.html')))
  console.log(label, 'ROWS', JSON.stringify(rows), 'HREFS', JSON.stringify(hrefs), 'SEEALL', seeAll, 'ERR', errs.length)
  await p.screenshot({ path: `comparison/about-portfolio/${label}-works-list.png` })
  const row = p.locator('.works-row').nth(1)
  await row.hover()
  await p.waitForTimeout(900)
  const hoverState = await p.evaluate(() => {
    const r = document.querySelectorAll('.works-row')[1]
    return {
      height: Math.round(r.getBoundingClientRect().height),
      color: getComputedStyle(r).color,
      thumbOp: getComputedStyle(r.querySelector('.works-row-thumb')).opacity,
      titleX: getComputedStyle(r.querySelector('.works-row-title')).transform,
    }
  })
  console.log(label, 'HOVER', JSON.stringify(hoverState), 'ERR', errs.length)
  await p.screenshot({ path: `comparison/about-portfolio/${label}-works-hover.png` })
  await p.close()
}
await b.close()

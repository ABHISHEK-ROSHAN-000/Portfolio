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
  const st = await p.evaluate(() => ({
    bars: [...document.querySelectorAll('c-suptitle')].map(e => ({
      left: e.querySelector('.suptitle-left').textContent.trim(),
      middle: e.querySelector('.suptitle-middle').textContent.trim(),
      width: Math.round(e.querySelector('.suptitle-left').getBoundingClientRect().width),
      bg: getComputedStyle(e).backgroundColor,
    })),
    teamLogo: !!document.querySelector('c-team c-logo'),
    rows: document.querySelectorAll('.team-item').length,
    sw: document.body.scrollWidth,
  }))
  console.log(label, JSON.stringify(st), 'ERR', errs.length)
  const y = await p.evaluate(() => document.querySelector('c-team').getBoundingClientRect().top + window.scrollY - 80)
  await p.evaluate(y => window.lenis?.scrollTo(y, { immediate: true, force: true }), y)
  await p.waitForTimeout(700)
  console.log(label, 'GL', JSON.stringify(await p.evaluate(() => ({ cur: window.GL?.artefakt?.currentObject, vis: window.GL?.artefakt?.group.visible }))))
  await p.screenshot({ path: `comparison/about-portfolio/${label}-about-team.png` })
  await p.close()
}
await b.close()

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
  await p.goto('http://127.0.0.1:5174/Portfolio/', { waitUntil: 'load' })
  await p.waitForTimeout(3500)
  const footTop = await p.evaluate(() => document.querySelector('footer').getBoundingClientRect().top + window.scrollY)
  const readHands = () => p.evaluate(() => ({
    left: getComputedStyle(document.querySelector('.footer-hand-left')).transform,
    right: getComputedStyle(document.querySelector('.footer-hand-right')).transform,
  }))
  await p.evaluate(y => window.lenis?.scrollTo(y - window.innerHeight, { immediate: true, force: true }), footTop)
  await p.waitForTimeout(500)
  console.log(label, 'BEFORE', JSON.stringify(await readHands()))
  await p.evaluate(y => window.lenis?.scrollTo(y - window.innerHeight * 0.45, { immediate: true, force: true }), footTop)
  await p.waitForTimeout(600)
  console.log(label, 'MID', JSON.stringify(await readHands()))
  await p.screenshot({ path: `comparison/about-portfolio/${label}-footer-mid.png` })
  await p.evaluate(y => window.lenis?.scrollTo(y, { immediate: true, force: true }), footTop + 100)
  await p.waitForTimeout(800)
  console.log(label, 'AT', JSON.stringify(await readHands()), 'STATE', JSON.stringify(await p.evaluate(() => ({
    sw: document.body.scrollWidth,
    bar: getComputedStyle(document.querySelector('footer c-suptitle')).backgroundColor,
    headline: document.querySelector('.footer-headline').getBoundingClientRect().width,
    headlineFS: getComputedStyle(document.querySelector('.footer-headline')).fontSize,
    imgs: [...document.querySelectorAll('.footer-hand img')].map(i => i.naturalWidth),
  }))), 'ERR', errs.length)
  await p.screenshot({ path: `comparison/about-portfolio/${label}-footer-final.png` })
  await p.close()
}
await b.close()

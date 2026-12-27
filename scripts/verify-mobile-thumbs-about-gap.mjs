import { chromium } from 'playwright-core'
const b = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-http2'],
})

// Mobile Selected Works thumbnails
{
  const p = await b.newPage({ viewport: { width: 390, height: 844 } })
  const errs = []
  p.on('pageerror', e => errs.push(String(e)))
  await p.goto('http://127.0.0.1:5174/Portfolio/', { waitUntil: 'load' })
  await p.waitForTimeout(3500)
  const y = await p.evaluate(() => document.querySelector('c-works').getBoundingClientRect().top + window.scrollY - 80)
  await p.evaluate(y => window.lenis?.scrollTo(y, { immediate: true, force: true }), y)
  await p.waitForTimeout(600)
  console.log('MOBILE WORKS', JSON.stringify(await p.evaluate(() => ({
    thumbs: [...document.querySelectorAll('.works-row-thumb')].map(e => ({
      vis: getComputedStyle(e).visibility,
      op: getComputedStyle(e).opacity,
      radius: getComputedStyle(e.querySelector('.works-row-thumb-box')).borderRadius,
      imgW: Math.round(e.querySelector('img').getBoundingClientRect().width),
      imgH: Math.round(e.querySelector('img').getBoundingClientRect().height),
      natW: e.querySelector('img').naturalWidth,
      natH: e.querySelector('img').naturalHeight,
    })),
    sw: document.body.scrollWidth,
  }))), 'ERR', errs.length)
  await p.screenshot({ path: 'comparison/about-portfolio/mobile-works-thumbs.png' })
  await p.close()
}

// Desktop Selected Works unchanged
{
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } })
  const errs = []
  p.on('pageerror', e => errs.push(String(e)))
  await p.goto('http://127.0.0.1:5174/Portfolio/', { waitUntil: 'load' })
  await p.waitForTimeout(3500)
  const y = await p.evaluate(() => document.querySelector('c-works').getBoundingClientRect().top + window.scrollY - 80)
  await p.evaluate(y => window.lenis?.scrollTo(y, { immediate: true, force: true }), y)
  await p.waitForTimeout(600)
  console.log('DESKTOP WORKS', JSON.stringify(await p.evaluate(() => ({
    thumbVis: getComputedStyle(document.querySelector('.works-row-thumb')).visibility,
    rowH: Math.round(document.querySelector('.works-row').getBoundingClientRect().height),
  }))), 'ERR', errs.length)
  await p.close()
}

// About gap before GET IN TOUCH
for (const [vp, label] of [[{ width: 1600, height: 900 }, 'desktop'], [{ width: 390, height: 844 }, 'mobile']]) {
  const p = await b.newPage({ viewport: vp })
  const errs = []
  p.on('pageerror', e => errs.push(String(e)))
  await p.goto('http://127.0.0.1:5174/Portfolio/about/', { waitUntil: 'load' })
  await p.waitForTimeout(3500)
  const y = await p.evaluate(() => {
    const t = document.querySelector('c-team')
    return t.getBoundingClientRect().bottom + window.scrollY - window.innerHeight * 0.75
  })
  await p.evaluate(y => window.lenis?.scrollTo(y, { immediate: true, force: true }), y)
  await p.waitForTimeout(600)
  console.log('ABOUT GAP', label, JSON.stringify(await p.evaluate(() => {
    const t = document.querySelector('c-team')
    const f = document.querySelector('footer')
    return {
      teamPB: getComputedStyle(t).paddingBottom,
      footMT: getComputedStyle(f).marginTop,
      gap: Math.round(f.getBoundingClientRect().top - t.getBoundingClientRect().bottom),
      sw: document.body.scrollWidth,
    }
  })), 'ERR', errs.length)
  await p.screenshot({ path: `comparison/about-portfolio/${label}-about-gap.png` })
  await p.close()
}
await b.close()

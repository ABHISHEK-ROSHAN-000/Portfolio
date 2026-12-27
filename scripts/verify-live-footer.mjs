import { chromium } from 'playwright-core'
const b = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-http2'],
})
for (const path of ['/Portfolio/', '/Portfolio/about/']) {
  for (let i = 0; i < 3; i++) {
    const p = await b.newPage({ viewport: { width: 1600, height: 900 } })
    const errs = []
    p.on('pageerror', e => errs.push(String(e)))
    await p.goto('https://abhishek-roshan-000.github.io' + path, { waitUntil: 'load' })
    await p.waitForTimeout(4000)
    await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await p.waitForTimeout(1500)
    const st = await p.evaluate(() => ({
      bar: !!document.querySelector('footer c-suptitle'),
      hands: document.querySelectorAll('.footer-hand img').length,
      imgs: [...document.querySelectorAll('.footer-hand img')].map(img => img.naturalWidth),
      sw: document.body.scrollWidth,
    }))
    if (st.hands === 2 && st.imgs.every(w => w > 0)) {
      console.log('LIVE', path, st, 'ERR', errs.length)
      await p.close()
      break
    }
    console.log('RETRY', path, i)
    await p.close()
  }
}
await b.close()

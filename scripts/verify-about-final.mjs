import { chromium } from 'playwright-core'
const b = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-http2'],
})
for (const path of ['/Portfolio/', '/Portfolio/about/']) {
  for (const [vp, label] of [[{ width: 1600, height: 900 }, 'desktop'], [{ width: 390, height: 844 }, 'mobile']]) {
    const p = await b.newPage({ viewport: vp })
    const errs = []
    p.on('pageerror', e => errs.push(String(e)))
    await p.goto('http://127.0.0.1:5174' + path, { waitUntil: 'load' })
    await p.waitForTimeout(3500)
    const st = await p.evaluate(() => ({
      bars: [...document.querySelectorAll('c-suptitle')].map(e => ({
        left: e.querySelector('.suptitle-left').textContent.trim(),
        middle: e.querySelector('.suptitle-middle').textContent.trim(),
      })),
      sw: document.body.scrollWidth,
    }))
    console.log(path, label, JSON.stringify(st), 'ERR', errs.length)
    await p.close()
  }
}
await b.close()

import { chromium } from 'playwright-core'
const b = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-http2'],
})
for (const [vp, label] of [[{ width: 1600, height: 900 }, 'desktop-1600'], [{ width: 1920, height: 1080 }, 'desktop-1920'], [{ width: 390, height: 844 }, 'mobile']]) {
  const p = await b.newPage({ viewport: vp })
  const errs = []
  p.on('pageerror', e => errs.push(String(e)))
  await p.goto('http://127.0.0.1:5173/Portfolio/', { waitUntil: 'load' })
  await p.waitForTimeout(5000)
  const st = await p.evaluate(() => ({
    noise: !!window.GL?.noise,
    header: [...document.querySelectorAll('header .header-item')].map(e => ({
      text: e.textContent.trim(),
      y: Math.round(e.getBoundingClientRect().y),
    })),
    cur: window.GL?.artefakt?.currentObject,
    sw: document.body.scrollWidth,
  }))
  console.log(label, JSON.stringify(st), 'ERR', errs.length)
  await p.screenshot({ path: `comparison/about-portfolio/${label}-header-noise.png` })
  await p.close()
}
await b.close()

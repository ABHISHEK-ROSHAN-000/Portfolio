import { chromium } from 'playwright-core'
const b = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
const dump = async url => {
  await p.goto(url, { waitUntil: 'load' })
  await p.waitForTimeout(3500)
  return await p.evaluate(() => {
    const r = document.querySelector('c-about-services .grid-w > :nth-child(2)')
    return [...r.children].map(e => {
      const c = getComputedStyle(e), box = e.getBoundingClientRect()
      return {
        cls: e.className.slice(0, 70), h: Math.round(box.height), pos: c.position,
        children: [...e.children].map(k => ({ h: Math.round(k.getBoundingClientRect().height), vis: getComputedStyle(k).visibility })),
      }
    })
  })
}
console.log('CLONE', JSON.stringify(await dump('http://localhost:5173/about/'), null, 1))
console.log('REAL', JSON.stringify(await dump('https://artefakt.mov/about/'), null, 1))
await b.close()

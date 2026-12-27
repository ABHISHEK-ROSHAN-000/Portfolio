import { chromium } from 'playwright-core'
const b = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
const errs = []
p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) })
p.on('pageerror', e => errs.push(String(e)))
await p.goto('http://localhost:5173/about/', { waitUntil: 'load' })
await p.waitForTimeout(4000)
await p.evaluate(() => window.lenis?.scrollTo(2700, { immediate: true, force: true }))
await p.waitForTimeout(800)
const rows = p.locator('c-team .team-item')
for (let i = 0; i < 4; i++) {
  await rows.nth(i).hover()
  await p.waitForTimeout(400)
  console.log('ROW', i, await p.evaluate(() => {
    const a = window.GL.artefakt
    return { model: a.currentObject, vis: a.gpgpu.particlesVariable.material.uniforms.uVisibility.value, group: a.group.visible }
  }))
}
await p.screenshot({ path: 'comparison/about-portfolio/skills-hover.png' })
console.log('ERRORS', errs.length, errs.slice(0, 5))
await b.close()

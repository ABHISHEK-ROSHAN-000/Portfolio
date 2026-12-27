import { useEffect } from 'react'
import { gsap, ScrollTrigger, Z } from '../lib/gl/context.js'

function vis(gl) {
  return [gl.artefakt.gpgpu.particlesVariable.material.uniforms.uVisibility, gl.artefakt.particles.material.uniforms.uVisibility]
}

export function useLogo(ref, id, model) {
  useEffect(() => {
    const el = ref.current
    if (!el || Z.isMobile) return
    const triggers = []
    let tweens = []
    let alive = true

    const basePositionY = () => {
      const rect = el.getBoundingClientRect()
      return -rect.top + Z.w.h / 2 - rect.height / 2 - (Z.smoothScroll?.animatedScroll || window.scrollY)
    }

    const setup = () => {
      if (!alive) return false
      const gl = Z.GL
      if (!gl?.artefakt || !gl.artefakt.getModelByName(model)) return false
      const show = () => {
        gl.artefakt.swapObject(model)
        gl.artefakt.setVisible(true, basePositionY())
      }
      const hide = () => gl.artefakt.setVisible(false)
      const u = vis(gl)

      if (id === 'aboutHero') {
        triggers.push(
          ScrollTrigger.create({
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            onEnter: () => {
              show()
              tweens.push(gsap.fromTo(u, { value: 0 }, { value: 1, duration: 2, delay: 0.4 }))
            },
            onEnterBack: () => {
              show()
              gsap.set(u, { value: 1 })
            },
            onLeave: () => {
              gsap.set(u, { value: 0 })
              hide()
            },
            onLeaveBack: hide,
          }),
        )
      } else if (id === 'team') {
        const tl = gsap.timeline({ defaults: { ease: 'none' }, paused: true })
        tl.fromTo(u, { value: 0 }, { value: 1, duration: 1 })
        triggers.push(
          ScrollTrigger.create({
            trigger: el,
            start: 'top 50%',
            end: 'top 10%',
            scrub: true,
            animation: tl,
            onEnter: show,
            onEnterBack: show,
            onLeave: hide,
            onLeaveBack: hide,
          }),
        )
        const contact = document.querySelector('.contact')
        if (contact) {
          const out = gsap.timeline({ defaults: { ease: 'none' }, paused: true })
          out.fromTo(u, { value: 1 }, { value: 0, duration: 1 })
          triggers.push(
            ScrollTrigger.create({
              trigger: el,
              start: 'bottom bottom',
              end: () => `bottom+=${Math.min(480, contact.offsetHeight)} bottom`,
              scrub: true,
              animation: out,
            }),
          )
        }
      }
      ScrollTrigger.refresh()
      return true
    }

    if (!setup()) {
      const onReady = () => setup()
      window.addEventListener('gl:ready', onReady)
      return () => {
        alive = false
        window.removeEventListener('gl:ready', onReady)
        triggers.forEach(t => t.kill())
        tweens.forEach(t => t.kill())
      }
    }
    return () => {
      alive = false
      triggers.forEach(t => t.kill())
      tweens.forEach(t => t.kill())
    }
  }, [ref, id, model])
}

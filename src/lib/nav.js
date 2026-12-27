import { gsap } from './gl/context.js'

export function fadeNavigate(e, href) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return
  if (!href || /^(mailto:|https?:|#)/.test(href)) return
  e.preventDefault()
  const fade = document.querySelector('.fade')
  if (!fade) {
    window.location.href = href
    return
  }
  gsap.to(fade, { autoAlpha: 1, duration: 0.35, onComplete: () => { window.location.href = href } })
}

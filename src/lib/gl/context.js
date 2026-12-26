import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { CustomEase } from 'gsap/CustomEase'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger, CustomEase)
CustomEase.create('alpha', '.25, .46, .45, .9')
CustomEase.create(
  'gl.quicky',
  'M0,0 C0.094,0.026 0.124,0.127 0.157,0.29 0.197,0.486 0.245,0.831 0.348,0.906 0.431,0.966 0.374,1 1,1 ',
)
CustomEase.create(
  'gl.fastInOut',
  'M0,0 C0.094,0.026 0.124,0.127 0.157,0.29 0.197,0.486 0.254,0.8 0.348,0.884 0.42,0.949 0.374,1 1,1',
)
CustomEase.create('gl.inOut', 'M0,0 C0.2,0 0,1 1,1')
gsap.defaults({ ease: 'none' })

function mitt() {
  const all = new Map()
  return {
    on(type, fn) {
      const arr = all.get(type)
      arr ? arr.push(fn) : all.set(type, [fn])
    },
    off(type, fn) {
      const arr = all.get(type)
      if (arr) fn ? arr.splice(arr.indexOf(fn) >>> 0, 1) : all.set(type, [])
    },
    emit(type, evt) {
      const arr = all.get(type)
      arr && arr.slice().map(fn => fn(evt))
      const any = all.get('*')
      any && any.slice().map(fn => fn(type, evt))
    },
  }
}

export const Z = {
  w: { w: window.innerWidth, h: window.innerHeight, pR: Math.min(window.devicePixelRatio || 1, 1.5) },
  isMobile: window.innerWidth < 1200,
  isLoaded: false,
  renderToBuffer: false,
  emitter: mitt(),
  textureCache: new Map(),
  scrollTrigger: ScrollTrigger,
  gsap,
  lerp: (a, b, t) => a + (b - a) * t,
}

export function setViewportVars() {
  const root = document.documentElement
  root.style.setProperty('--vw', `${document.body.offsetWidth || window.innerWidth}px`)
  root.style.setProperty('--vh-initial', `${window.innerHeight / 100}px`)
  root.style.setProperty('--vh-initial-dynamic', `${window.innerHeight / 100}px`)
  Z.w = { w: window.innerWidth, h: window.innerHeight, pR: Math.min(window.devicePixelRatio || 1, 1.5) }
  Z.isMobile = Z.w.w < 1200
}

export function initSmoothScroll() {
  Z.smoothScroll = new Lenis({
    easing: t => (Z.isMobile ? Math.min(1, 1.001 - Math.pow(2, -10 * t)) : 1 - Math.pow(1 - t, 5)),
    wheelEventsTarget: document.body,
    syncTouch: true,
  })
  window.lenis = Z.smoothScroll
  ScrollTrigger.scrollerProxy(document.body, {
    getBoundingClientRect: () => ({ top: 0, left: 0, width: window.innerWidth, height: window.innerHeight }),
    scrollTop: () => Z.smoothScroll.scroll,
  })
  ScrollTrigger.defaults({ scroller: document.body })
  Z.smoothScroll.on('scroll', () => ScrollTrigger.update())
  gsap.ticker.add(time => Z.smoothScroll.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)
}

export { gsap, ScrollTrigger }

// Ported from the reference page's gl-studios inline script
(function () {
  if (customElements.get('c-studios')) return
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches
  const fmtCache = new Map()
  function clockFmt(tz) {
    if (!fmtCache.has(tz)) {
      fmtCache.set(tz, new Intl.DateTimeFormat('en-GB', {
        timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit',
        hour12: false, timeZoneName: 'short',
      }))
    }
    return fmtCache.get(tz)
  }
  function hav(a, b) {
    const r = Math.PI / 180, dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r
    const s = Math.pow(Math.sin(dLat / 2), 2) + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.pow(Math.sin(dLon / 2), 2)
    return 2 * 6371 * Math.asin(Math.sqrt(s))
  }
  const KM = Math.round(hav([50.1109, 8.6821], [52.52, 13.405]))
  function ease(p) { return 1 - Math.pow(1 - p, 3) }

  class Studios extends HTMLElement {
    connectedCallback() {
      if (this._on) return
      this._on = true
      const self = this
      this.slots = [].slice.call(this.querySelectorAll('.st-slot')).map(s => ({
        el: s, frame: s.querySelector('.st-img'), marks: s.querySelector('.st-marks'),
        dx: +s.dataset.dx || 0, dy: +s.dataset.dy || 0,
      }))
      this.clocks = [].slice.call(this.querySelectorAll('.st-clock'))
      this.route = this.querySelector('.st-route-line')
      this.ch = 0
      const tickClock = () => {
        const now = new Date()
        self.clocks.forEach(c => {
          const tz = c.dataset.tz || 'Europe/Berlin'
          c.textContent = clockFmt(tz).format(now).replace('GMT+1', 'CET').replace('GMT+2', 'CEST').replace('GMT+5:30', 'IST')
        })
      }
      tickClock()
      this.timer = setInterval(tickClock, 1000)
      this.visible = false
      this.io = new IntersectionObserver(es => {
        self.visible = es[0].isIntersecting
        if (self.visible && !self.raf) self.raf = requestAnimationFrame(self.frame.bind(self))
      }, { rootMargin: '200px 0px' })
      this.io.observe(this)
      const imgs = [].slice.call(this.querySelectorAll('.st-img img'))
      const eager = () => imgs.forEach(im => { if (im.loading === 'lazy') im.loading = 'eager' })
      const idle = () => (window.requestIdleCallback || setTimeout)(eager, { timeout: 1500 })
      if (document.readyState === 'complete') idle()
      else addEventListener('load', idle, { once: true })
      this.onResize = () => { self.ch = 0 }
      addEventListener('resize', this.onResize)
    }
    frame(now) {
      if (!this.visible || !this.isConnected) { this.raf = 0; return }
      this.raf = requestAnimationFrame(this.frame.bind(this))
      const vh = innerHeight
      let i, s
      if (this.route && !this.ch) {
        const probe = document.createElement('span')
        probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre'
        probe.textContent = '··········'
        this.route.appendChild(probe)
        this.ch = probe.getBoundingClientRect().width / 10 || 7
        probe.remove()
        const box = this.route.parentElement, cs = getComputedStyle(box)
        this.cols = Math.max(20, Math.floor((box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) / this.ch) - 1)
      }
      const tops = []
      for (i = 0; i < this.slots.length; i++) tops.push(this.slots[i].el.getBoundingClientRect().top)
      for (i = 0; i < this.slots.length; i++) {
        s = this.slots[i]
        const p = REDUCE ? 1 : Math.min(1, Math.max(0, (vh * 0.98 - tops[i]) / (vh * 0.58)))
        const e = ease(p), k = 1 - e
        const tf = k > 0.001 ? 'translate3d(' + (s.dx * k).toFixed(2) + '%,' + (s.dy * k).toFixed(2) + '%,0) scale(' + (1 + 0.16 * k).toFixed(4) + ')' : ''
        const op = (0.18 + 0.72 * k).toFixed(3)
        if (tf !== s.tf) { s.frame.style.transform = tf; s.tf = tf }
        if (op !== s.op) { s.marks.style.opacity = op; s.op = op }
      }
      if (this.route) {
        const cols = this.cols
        const km = this.dataset.km
        const mid = km === 'none' ? '' : ' ' + (km || KM) + ' KM '
        const from = this.dataset.from || 'FFM', to = this.dataset.to || 'BER'
        const side = Math.max(2, Math.floor((cols - 2 - from.length - to.length - mid.length) / 2))
        const chars = (from + ' ' + Array(side).join('·') + mid + Array(side).join('·') + ' ' + to).split('')
        if (!REDUCE) {
          const pos = (from.length + 1) + Math.floor(((now / 1000 * 0.06) % 1) * (chars.length - 8))
          if (chars[pos] === '·') chars[pos] = '●'
        }
        const txt = chars.join('')
        if (txt !== this.routeTxt) { this.route.textContent = txt; this.routeTxt = txt }
      }
    }
    disconnectedCallback() {
      this._on = false
      clearInterval(this.timer)
      if (this.io) this.io.disconnect()
      cancelAnimationFrame(this.raf)
      this.raf = 0
      removeEventListener('resize', this.onResize)
    }
  }
  customElements.define('c-studios', Studios)
})()

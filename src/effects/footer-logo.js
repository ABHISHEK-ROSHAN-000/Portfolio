import { WORDMARK_PATH } from '../data/svg.js';

(function () {
  if (!window.customElements || customElements.get('c-ascii-logo')) return;
  var CHARS = ' .:-=+*#%@4RT3F', GLYPH = 13;
  var CALM = window.matchMedia('(prefers-reduced-motion: reduce)');

  // the glyph atlas of the site: one row, 13 px monospace, white on black, nearest filtering
  function atlas() {
    var c = document.createElement('canvas'); c.width = GLYPH * CHARS.length; c.height = GLYPH;
    var x = c.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = '#fff'; x.font = GLYPH + 'px monospace'; x.textBaseline = 'middle'; x.textAlign = 'center';
    for (var i = 0; i < CHARS.length; i++) x.fillText(CHARS[i], (i + .5) * GLYPH, GLYPH / 2);
    return c;
  }
  // the wordmark white on transparent, 1660 x 240 like the reference
  function wordmark() {
    var c = document.createElement('canvas'); c.width = 1660; c.height = 240;
    var x = c.getContext('2d');
    x.fillStyle = '#fff';
    x.scale(1660 / 166, 240 / 24);
    x.fill(new Path2D(WORDMARK_PATH));
    return c;
  }

  var VS = '#version 300 es\nin vec2 p; out vec2 vUv; void main() { vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }';
  var FS = '#version 300 es\nprecision highp float;\n' +
    'uniform sampler2D uLogo; uniform sampler2D uAscii; uniform float uCount; uniform float uCell; uniform float uTime; uniform float uAppear;\n' +
    'uniform vec2 uMeshSize; uniform vec2 uMeshOffset; in vec2 vUv; out vec4 o;\n' +
    'float random(vec2 st) { return fract(sin(dot(st, vec2(12.9898, 78.233))) * 43758.5453123); }\n' +
    'void main() {\n' +
    '  vec2 screenPos = vUv * uMeshSize + uMeshOffset;\n' +
    '  vec2 cell = floor(screenPos / uCell), cellUV = fract(screenPos / uCell);\n' +
    '  vec2 cc = ((cell + .5) * uCell - uMeshOffset) / uMeshSize;\n' +
    '  float a = (cc.x < 0. || cc.x > 1. || cc.y < 0. || cc.y > 1.) ? 0. : texture(uLogo, cc).a;\n' +
    '  float inside = step(.5, a);\n' +
    // a few cells re-roll their character every "frame", like the site's flicker
    '  float frame = floor(uTime * 8.5);\n' +
    '  float pick = step(.94, random(cell * .37 + frame * .113));\n' +
    '  float jitter = pick * (random(cell + frame * 1.7) - .5) * .4;\n' +
    // flat graphic: the character variety comes from a slow per-cell roll
    '  float vary = 1. - .72 * random(cell * .71 + floor(uTime * 2.) * .37);\n' +
    '  float level = mix(.3, 1., clamp(vary + jitter, 0., 1.)) * inside;\n' +
    '  float ci = clamp(floor(level * (uCount - 1.) + .5), 0., uCount - 1.);\n' +
    '  float glyph = texture(uAscii, vec2((ci + clamp(cellUV.x, .03, .97)) / uCount, cellUV.y)).r * inside;\n' +
    '  float bright = mix(.4, 1., max(level, .72));\n' +
    // scroll-scrubbed build-up: cells switch on in random order
    '  float on = uAppear >= 1. ? 1. : step(random(cell * .913 + 3.17), uAppear);\n' +
    '  float v = glyph * bright * on;\n' +
    '  o = vec4(vec3(v), v);\n' +
    '}';

  function AsciiLogo() { return Reflect.construct(HTMLElement, [], AsciiLogo); }
  AsciiLogo.prototype = Object.create(HTMLElement.prototype);
  AsciiLogo.prototype.constructor = AsciiLogo;
  Object.setPrototypeOf(AsciiLogo, HTMLElement);

  // 2026-12-01 (perf): ONE WebGL context for the whole visit, made only when a footer first comes near the
  // viewport. Before, every page (and every Taxi page change) built a new context + shader in connectedCallback.
  // The shared canvas moves into whichever footer is on screen; it is never thrown away.
  var S = null; // { cvs, gl, U, ok }
  function shared() {
    if (S) return S;
    var cvs = document.createElement('canvas'); cvs.className = 'fl-cvs';
    var gl = null, U = {}, ok = false;
    try { gl = cvs.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false }); } catch (e) {}
    if (gl) {
      var sh = function (t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
      var pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
      if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
        ok = true;
        gl.useProgram(pr);
        var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        var ap = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
        ['uCount', 'uCell', 'uTime', 'uAppear', 'uMeshSize', 'uMeshOffset'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
        var tex = function (unit, src, filter) {
          var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        };
        tex(0, wordmark(), gl.LINEAR); tex(1, atlas(), gl.NEAREST);
        gl.uniform1i(gl.getUniformLocation(pr, 'uLogo'), 0); gl.uniform1i(gl.getUniformLocation(pr, 'uAscii'), 1);
        gl.uniform1f(U.uCount, CHARS.length);
      }
    }
    S = { cvs: cvs, gl: gl, U: U, ok: ok };
    return S;
  }

  AsciiLogo.prototype.connectedCallback = function () {
    if (this._on) return;
    this._on = true;
    var self = this, flat = this.querySelector('.fl-flat');
    var footer = this.closest('footer') || this;
    var s = null, cvs = null;

    var vis = false, raf = 0, last = 0, lastKey = '', t0 = performance.now();
    function appear() {
      var h = window.innerHeight || 1, top = footer.getBoundingClientRect().top;
      if (CALM.matches) return top < h * .9 ? 1 : 0;
      return Math.max(0, Math.min(1, (.5 * h - top) / (.4 * h)));
    }
    // the footer is near: take the shared canvas (built now on the very first time)
    function attach() {
      s = shared();
      if (!s.ok) { self.classList.add('is-flat'); return; }
      var own = self.querySelector('.fl-cvs');
      if (own !== s.cvs) {
        if (own) own.replaceWith(s.cvs); else self.querySelector('.fl-box').prepend(s.cvs);
        lastKey = '';
      }
      cvs = s.cvs;
    }
    function frame(now) {
      raf = 0;
      if (!vis || !self._on) return;
      if (!s || (s.ok && cvs.parentNode !== self.querySelector('.fl-box'))) attach();
      var ap = appear();
      if (!s.ok) { flat.style.opacity = ap; raf = requestAnimationFrame(frame); return; }
      var gl = s.gl, U = s.U;
      var r = cvs.getBoundingClientRect();
      var key = ap.toFixed(3) + '|' + Math.round(r.left) + '|' + Math.round(r.top) + '|' + Math.round(r.width);
      // the flicker runs at ~10 fps, scrolling and the build-up draw at once
      if (r.width > 2 && (key !== lastKey || now - last > 100)) {
        lastKey = key; last = now;
        var dpr = Math.min(2, window.devicePixelRatio || 1), cw = Math.round(r.width * dpr), ch = Math.round(r.height * dpr);
        if (cvs.width !== cw || cvs.height !== ch) { cvs.width = cw; cvs.height = ch; }
        var w = window.innerWidth || document.documentElement.clientWidth;
        gl.viewport(0, 0, cw, ch);
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        if (ap > 0) {
          gl.uniform1f(U.uCell, w >= 1200 ? w / 180 : w / 78);
          gl.uniform1f(U.uTime, (now - t0) / 1000);
          gl.uniform1f(U.uAppear, ap);
          gl.uniform2f(U.uMeshSize, r.width, r.height);
          gl.uniform2f(U.uMeshOffset, r.left, (window.innerHeight || 0) - r.bottom);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      }
      raf = requestAnimationFrame(frame);
    }
    this._io = new IntersectionObserver(function (es) {
      vis = es[es.length - 1].isIntersecting;
      if (vis && !raf) raf = requestAnimationFrame(frame);
    }, { rootMargin: '300px 0px' });
    this._io.observe(this);
    this._stop = function () {
      cancelAnimationFrame(raf); raf = 0; vis = false;
      self._io && self._io.disconnect();
      // the shared context stays alive for the next footer
    };
  };
  AsciiLogo.prototype.disconnectedCallback = function () { this._on = false; this._stop && this._stop(); };
  customElements.define('c-ascii-logo', AsciiLogo);
})();

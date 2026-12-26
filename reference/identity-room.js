import * as e from "/wp-content/themes/gl/public/vendor/three-r180-9c30efaec0.js";
function t(t, n = {}) {
  let r = n.base || `/`,
    i = n.v ? `?v=` + encodeURIComponent(n.v) : ``,
    a = !!n.debug,
    o = !1,
    s = (e, n) => {
      let r = t.querySelector(`.` + e);
      return (
        r ||
          ((r = document.createElement(n)),
          (r.className = e),
          t.appendChild(r)),
        r
      );
    },
    c = s(`t-net`, `canvas`),
    l = s(`t-credit`, `div`),
    u = c.getContext(`2d`),
    d = new AbortController(),
    f = (e, t, n) => e.addEventListener(t, n, { signal: d.signal }),
    ee = matchMedia(`(prefers-reduced-motion: reduce)`).matches,
    p = matchMedia(`(pointer: coarse)`).matches,
    m = p ? [4.6, 6.3] : [4.4, 5.9, 7.6],
    h = [
      [0, 0],
      [0.5, 0.5],
      [0, 0.5],
    ],
    g = { x: 0.6, y: 0.47 },
    te = p ? 0.86 : 0.8,
    ne = 0.6,
    _ = 1.6,
    v = p ? 80 : 150,
    y = p ? 4 : 6,
    b = { x: 4, y: 1.4 },
    x = !p,
    S = [0.15, 0.6],
    re = { yaw: 0, pitch: 0 },
    C = 2.4,
    ie = 6.5,
    ae = 3.1,
    oe = 0.28,
    w = 0.95,
    T = p ? [3, 2] : [5, 4, 3],
    E = p ? 40 : 90,
    se = [2.4, 6],
    D = p ? 3 : 8,
    O = { xy: 0.11, z: 0.2, rot: 0 },
    ce = 0,
    le = (e) => String(e).padStart(3, `0`),
    ue = (e) => String(e).padStart(2, `0`),
    k = (e, t, n) => Math.min(n, Math.max(t, e)),
    de = (e, t) => ((e % t) + t) % t,
    fe = (e, t, n) => {
      let r = k((n - e) / (t - e), 0, 1);
      return r * r * (3 - 2 * r);
    },
    A = Math.tan(e.MathUtils.degToRad(25));
  function pe(e, t, n, r) {
    let i =
      Math.imul(e | 0, 668265261) ^
      Math.imul(t | 0, 374761393) ^
      Math.imul(n | 0, 2654435761) ^
      Math.imul((r | 0) + 1, 2246822507);
    return (
      (i ^= i >>> 15),
      (i = Math.imul(i, 739982445)),
      (i ^= i >>> 12),
      (i = Math.imul(i, 695872825)),
      (i ^= i >>> 15),
      (i >>> 0) / 4294967296
    );
  }
  let j;
  try {
    j = new e.WebGLRenderer({
      antialias: !0,
      alpha: !0,
      powerPreference: `high-performance`,
    });
  } catch {
    return () => {};
  }
  let me = Math.min(window.devicePixelRatio || 1, p ? 1.75 : 2),
    he = p ? 2e6 : 26e5,
    ge = me,
    _e = (e, t) => k(Math.sqrt(he / Math.max(1, e * t)), 1, me),
    ve = (e, t) => Math.min(ge, _e(e, t)),
    M = (() => {
      let e = t.getBoundingClientRect();
      return ve(e.width || innerWidth, e.height || innerHeight * 0.8);
    })();
  (j.setPixelRatio(M),
    j.setClearColor(0, 0),
    (j.outputColorSpace = e.SRGBColorSpace),
    (j.domElement.className = `t-gl`),
    t.prepend(j.domElement));
  let ye = Math.min(8, j.capabilities.getMaxAnisotropy()),
    be = p ? { w: 64, h: 56 } : { w: 96, h: 80 },
    xe = document.createElement(`canvas`);
  ((xe.className = `t-amb`),
    (xe.width = be.w),
    (xe.height = be.h),
    (n.ambientHost || t.parentElement).insertBefore(
      xe,
      n.ambientHost ? null : t,
    ));
  let N = xe.getContext(`2d`);
  function Se() {
    ((N.globalCompositeOperation = `destination-out`),
      (N.globalAlpha = 0.18),
      (N.fillStyle = `#000`),
      N.fillRect(0, 0, be.w, be.h),
      (N.globalCompositeOperation = `source-over`),
      (N.globalAlpha = 0.22),
      (N.filter = `blur(4px)`),
      N.drawImage(j.domElement, 0, 0, be.w, be.h),
      (N.filter = `none`),
      (N.globalAlpha = 1));
  }
  let Ce = new e.Scene(),
    P = new e.PerspectiveCamera(50, 16 / 9, 0.05, 15);
  P.rotation.order = `YXZ`;
  let we = new e.Matrix4(),
    Te = new e.PlaneGeometry(1, 1),
    Ee = new e.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
  Ee.needsUpdate = !0;
  let De = { value: new e.Vector2(4, 13) },
    Oe = { value: new e.Vector2(ne, _) },
    ke = { value: 0.7 },
    Ae = `
  uniform sampler2D map;
  uniform float uHas;
  uniform float uLight;
  uniform float uAlpha;
  uniform vec4 uBlobs[16]; // uv rects (min.xy, max.xy)
  uniform float uBlobN;
  uniform float uColor; // 1 = full colour (the opened photo)
  uniform vec2 uFog;
  uniform vec2 uNear;
  uniform float uBlur;
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    float fogT = smoothstep(uFog.x, uFog.y, vDepth);
    float fog = 1.0 - 0.6 * pow(fogT, 1.4);
    vec3 tex = texture2D(map, vUv, fogT * uBlur).rgb;
    // colour only inside the tracked blobs, black and white everywhere else
    vec2 aa = fwidth(vUv) * 0.75;
    float mask = 0.0;
    for (int i = 0; i < 16; i++) {
      if (float(i) >= uBlobN) break;
      vec4 r = uBlobs[i];
      vec2 lo = smoothstep(r.xy - aa, r.xy + aa, vUv);
      vec2 hi = 1.0 - smoothstep(r.zw - aa, r.zw + aa, vUv);
      mask = max(mask, lo.x * lo.y * hi.x * hi.y);
    }
    mask = max(mask, uColor);
    // v7: the photos are in colour, a little muted; inside the tracker boxes full colour and a touch brighter
    float lum = dot(tex, vec3(0.2126, 0.7152, 0.0722));
    vec3 muted = mix(vec3(lum), tex, ${(0.72).toFixed(2)});
    vec3 c = mix(muted, min(tex * 1.07, vec3(1.0)), mask);
    // distance runs out into transparency (into the dot raster behind), not into black
    vec3 col = c * uLight * (1.0 - 0.2 * fogT);
    gl_FragColor = vec4(col, smoothstep(uNear.x, uNear.y, vDepth) * uAlpha * uHas * fog);
    #include <colorspace_fragment>
  }`;
  function je() {
    let t = [];
    for (let n = 0; n < 16; n++) t.push(new e.Vector4());
    let n = new e.ShaderMaterial({
        uniforms: {
          map: { value: Ee },
          uHas: { value: 0 },
          uLight: { value: w },
          uAlpha: { value: 1 },
          uBlobs: { value: t },
          uBlobN: { value: 0 },
          uColor: { value: 0 },
          uFog: De,
          uNear: Oe,
          uBlur: ke,
        },
        vertexShader: `
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }`,
        fragmentShader: Ae,
        transparent: !0,
        depthWrite: !1,
      }),
      r = new e.Mesh(Te, n);
    return (
      (r.userData = {
        ph: null,
        blobs: [],
        w: 1,
        h: 1,
        has: 0,
        hover: 0,
        light: w,
        alpha: 1,
        s: !1,
        m: !1,
        box: 0,
        base: new e.Vector3(),
        seed: /* @__PURE__ */ new Float32Array(12),
        driftK: 1,
        color: 0,
        serial: 0,
        ids: [],
        lost: [],
        idsFor: -1,
        tx: 0,
        ty: 0,
      }),
      r
    );
  }
  let Me = [],
    Ne = [],
    Pe = {},
    Fe = /* @__PURE__ */ new Map(),
    F = /* @__PURE__ */ new Set(),
    Ie = [],
    I = /* @__PURE__ */ new Map(),
    L = [],
    Le = 0,
    R = new e.Vector3(),
    z = new e.Vector3(),
    B = new e.Vector3(),
    V = new e.Vector2(),
    Re = new e.Vector3(),
    ze = new e.Vector2(),
    Be = new e.Vector2(),
    Ve = new e.Vector2(),
    He = 1,
    H = ie,
    Ue = 0,
    U = null,
    We = new e.Vector3(),
    W = null,
    Ge = 16 / 9,
    G = 1,
    K = 1,
    Ke = new e.Vector3(1e9, 0, 0),
    qe = 0,
    Je = 1,
    Ye = 1;
  function Xe(e, t, n) {
    let r = (r) => pe(t, n, e, r);
    if (r(0) > te) return [];
    let i = m[e],
      a = Me[Ne[de(t + 9 * n + 53 * e, ce)]],
      o = a.w / a.h,
      s = 0.68 * A * i * (0.9 + 0.2 * r(1));
    o > 1.25 && (s *= 0.86);
    let c = g.x * i,
      l = g.y * i;
    return [
      {
        ph: a,
        w: s * o,
        h: s,
        x: (t + h[e][0] + 0.5 + (r(2) - 0.5) * 0.26) * c,
        y: (n + h[e][1] + 0.5 + (r(3) - 0.5) * 0.26) * l,
        z: -i + (r(4) - 0.5) * 0.3,
      },
    ];
  }
  function Ze(e, t, n, r) {
    let i = [];
    for (let e of Xe(t, n, r)) {
      let a = Ie.pop() || je();
      a.parent || Ce.add(a);
      let o = a.userData;
      ((o.ph = e.ph),
        (o.blobs = Pe[e.ph.n] || []),
        (o.good = []),
        o.blobs.forEach(([, , e, t], n) => {
          e * t >= 0.002 &&
            e * t <= 0.2 &&
            e > 0.03 &&
            t > 0.03 &&
            o.good.push(n);
        }),
        o.good.length < 6 && (o.good = o.blobs.map((e, t) => t)),
        (o.slots = T[t]),
        (o.w = e.w),
        (o.h = e.h),
        (o.hover = 0),
        (o.light = w),
        (o.alpha = 1),
        (o.box = 0),
        (o.serial = Ye++),
        (o.idsFor = -1),
        (o.driftK = 1),
        (o.color = 0),
        (o.tx = o.ty = 0),
        o.base.set(e.x, e.y, e.z));
      for (let e = 0; e < 12; e++)
        o.seed[e] = pe(n, r, t, 200 + i.length * 16 + e);
      let s = a.material.uniforms;
      ((s.uColor.value = 0),
        (s.uBlobN.value = 0),
        (s.uAlpha.value = 1),
        a.position.copy(o.base),
        a.scale.set(e.w, e.h, 1),
        a.rotation.set(0, 0, 0));
      let c = I.get(e.ph.n);
      (c && c.up
        ? ((s.map.value = c.t), (o.s = !0), (o.has = 1))
        : ((s.map.value = Ee), (o.s = !1), (o.has = 0)),
        (o.m = !1),
        (s.uHas.value = o.has),
        (a.visible = !0),
        F.add(a),
        i.push(a));
    }
    Fe.set(e, i);
  }
  function Qe(e) {
    for (let t of Fe.get(e))
      (t === U && dt(!0),
        t === W && ct(null),
        (t.visible = !1),
        (t.material.uniforms.map.value = Ee),
        (t.userData.ph = null),
        F.delete(t),
        Ie.push(t));
    Fe.delete(e);
  }
  function $e() {
    let e = /* @__PURE__ */ new Set();
    m.forEach((t, n) => {
      let r = g.x * t,
        i = g.y * t,
        a = Math.max(0.5, R.z + t),
        o = a * A * Ge * 1.3 + r,
        s = a * A * 1.3 + i,
        c = Math.floor((R.x - o) / r - h[n][0]),
        l = Math.ceil((R.x + o) / r - h[n][0]),
        u = Math.floor((R.y - s) / i - h[n][1]),
        d = Math.ceil((R.y + s) / i - h[n][1]);
      for (let t = u; t <= d; t++)
        for (let r = c; r <= l; r++) {
          let i = n + `,` + r + `,` + t;
          (e.add(i), Fe.has(i) || Ze(i, n, r, t));
        }
    });
    for (let t of [...Fe.keys()]) e.has(t) || Qe(t);
    Ke.copy(R);
  }
  let et = new e.TextureLoader(),
    tt = navigator.userAgent,
    nt =
      typeof createImageBitmap == `function` &&
      !/iPhone|iPad|iPod/.test(tt) &&
      /Chrome\/|Chromium|Firefox\//.test(tt);
  function rt(t, n, r) {
    nt
      ? fetch(t)
          .then((e) => {
            if (!e.ok) throw Error(e.status);
            return e.blob();
          })
          .then((e) =>
            createImageBitmap(e, {
              imageOrientation: `flipY`,
              premultiplyAlpha: `none`,
              colorSpaceConversion: `none`,
            }),
          )
          .then((t) => {
            let r = new e.Texture(t);
            ((r.flipY = !1),
              (r.needsUpdate = !0),
              r.addEventListener(`dispose`, () => t.close && t.close()),
              n(r));
          }, r)
      : et.load(
          t,
          (e) => {
            let t = () => n(e);
            e.image && e.image.decode ? e.image.decode().then(t, t) : t();
          },
          void 0,
          r,
        );
  }
  function it(t) {
    return (
      (t.colorSpace = e.SRGBColorSpace),
      (t.generateMipmaps = !0),
      (t.minFilter = e.LinearMipmapLinearFilter),
      (t.magFilter = e.LinearFilter),
      (t.anisotropy = ye),
      (t.wrapS = t.wrapT = e.ClampToEdgeWrapping),
      t
    );
  }
  function at(e) {
    let t = { t: null, loading: !0, up: !1, failed: !1 };
    (I.set(e, t),
      Le++,
      rt(
        `${r}media/set/s/${le(e)}.webp`,
        (n) => {
          if ((Le--, o || I.get(e) !== t)) return n.dispose();
          ((t.t = it(n)), (t.loading = !1), L.push(e));
        },
        () => {
          (Le--, (t.loading = !1), (t.failed = !0));
        },
      ));
  }
  function ot(e, t) {
    for (let n of F) {
      let r = n.userData;
      r.ph &&
        r.ph.n === e &&
        !r.s &&
        !r.m &&
        ((n.material.uniforms.map.value = t.t), (r.s = !0));
    }
  }
  function st() {
    let e = /* @__PURE__ */ new Map();
    for (let t of F) {
      let n = R.z - t.position.z;
      if (n < -0.5 || n > 14) continue;
      let r = Math.max(n, 0.5),
        i =
          n +
          2.5 *
            (Math.max(
              0,
              Math.abs(t.position.x - R.x) - r * A * Ge - t.userData.w / 2,
            ) +
              Math.max(
                0,
                Math.abs(t.position.y - R.y) - r * A - t.userData.h / 2,
              )),
        a = t.userData.ph.n;
      (!e.has(a) || i < e.get(a)) && e.set(a, i);
    }
    let t = [...e.entries()]
        .sort((e, t) => e[1] - t[1])
        .slice(0, v)
        .map((e) => e[0]),
      n = new Set(t);
    for (let e of t) {
      if (Le >= y) break;
      I.has(e) || at(e);
    }
    if (I.size > v)
      for (let [e, t] of I) {
        if (I.size <= v) break;
        if (!(n.has(e) || t.loading)) {
          (I.delete(e), t.t && t.t.dispose());
          for (let t of F) {
            let n = t.userData;
            n.ph &&
              n.ph.n === e &&
              n.s &&
              ((t.material.uniforms.map.value = Ee), (n.s = !1), (n.has = 0));
          }
        }
      }
  }
  function ct(e) {
    e !== W && ((W = e), t.classList.toggle(`is-hover`, !!e && !U), e && ht());
  }
  function lt(e) {
    U = e;
    let n = e.userData,
      r = n.ph.h * Math.min(1, 1600 / Math.max(n.ph.w, n.ph.h)),
      i = Math.min(0.74, r / (K * M)),
      a = Math.min(0.8, (r * (n.ph.w / n.ph.h)) / (G * M)),
      o = Math.max(n.h / (2 * A * i), n.w / (2 * A * Ge * a));
    (We.set(n.base.x, n.base.y, n.base.z + o),
      V.set(0, 0),
      (H = ae),
      (Ue = 2.2),
      ct(null),
      t.classList.add(`is-open`),
      (l.innerHTML = `${n.ph.p} <span>· ${n.ph.sub}</span>`),
      ht());
  }
  function ut(e) {
    if (!e.userData.ph) return;
    let t = I.get(e.userData.ph.n);
    ((e.userData.m = !1),
      t && t.up
        ? ((e.material.uniforms.map.value = t.t), (e.userData.s = !0))
        : ((e.material.uniforms.map.value = Ee),
          (e.userData.s = !1),
          (e.userData.has = 0)));
  }
  function dt(e = !1) {
    U &&
      ((U = null),
      t.classList.remove(`is-open`),
      e ? (B.set(R.x, R.y, R.z), (H = ie), (Ue = 0)) : ((H = ae), (Ue = 2.2)));
  }
  let q = /* @__PURE__ */ new Map(),
    ft = 0,
    pt = [];
  function mt(e) {
    return e.h >= e.w ? 520 : (520 * e.h) / e.w;
  }
  function ht() {
    let e = K * M,
      t = /* @__PURE__ */ new Map(),
      n = (e, n) => {
        (!t.has(e) || n > t.get(e)) && t.set(e, n);
      };
    for (let t of F) {
      let r = t.userData;
      if (!r.ph) continue;
      let i = R.z - t.position.z;
      if (
        (t === U ? n(r.ph.n, 1e9) : t === W && n(r.ph.n, 1e6),
        i < _ * 0.8 ||
          Math.abs(t.position.x - R.x) > i * A * Ge + r.w ||
          Math.abs(t.position.y - R.y) > i * A + r.h)
      )
        continue;
      let a = ((r.h / (2 * A * i)) * e) / mt(r.ph);
      a > 1.1 && n(r.ph.n, a);
    }
    let i = new Set(
      [...t.entries()]
        .sort((e, t) => t[1] - e[1])
        .slice(0, D + +!!U + +!!W)
        .map((e) => e[0]),
    );
    for (let e of i) {
      if (q.has(e) || ft) continue;
      let t = { t: null, loading: !0, up: !1 };
      (q.set(e, t),
        ft++,
        rt(
          `${r}media/set/m/${le(e)}.webp`,
          (n) => {
            if ((ft--, o || q.get(e) !== t)) return n.dispose();
            ((t.t = it(n)), (t.loading = !1), pt.push(e));
          },
          () => {
            (ft--, q.delete(e));
          },
        ));
      break;
    }
    for (let [e, t] of q)
      if (!(i.has(e) || t.loading)) {
        q.delete(e);
        for (let t of F)
          t.userData.ph && t.userData.ph.n === e && t.userData.m && ut(t);
        t.t && t.t.dispose();
      }
  }
  function gt() {
    for (let e of F) {
      let t = e.userData;
      if (!t.ph || t.m) continue;
      let n = q.get(t.ph.n);
      n &&
        n.up &&
        ((e.material.uniforms.map.value = n.t),
        (t.m = !0),
        (t.has = Math.max(t.has, 0.999)));
    }
  }
  let _t = new e.Raycaster(),
    vt = new e.Vector2();
  function yt(e, n) {
    let r = t.getBoundingClientRect();
    (vt.set(
      ((e - r.left) / r.width) * 2 - 1,
      -((n - r.top) / r.height) * 2 + 1,
    ),
      _t.setFromCamera(vt, P));
    let i = _t.intersectObjects([...F], !1);
    for (let e of i)
      if (
        !(e.distance < _ || e.distance > 9.36) &&
        !(e.object.userData.alpha < 0.5)
      )
        return e.object;
    return null;
  }
  let J = null,
    Y = null,
    bt = -1e9,
    xt = 0,
    St = 0,
    Ct = null,
    wt = () => (12 * A) / K;
  function Tt() {
    ((bt = performance.now()), (St = 0));
  }
  (f(t, `pointerdown`, (e) => {
    (Tt(),
      (e.pointerType === `mouse` && e.button !== 0) ||
        J ||
        ((J = {
          id: e.pointerId,
          x0: e.clientX,
          y0: e.clientY,
          x: e.clientX,
          y: e.clientY,
          t0: e.timeStamp,
          t: e.timeStamp,
          moved: !1,
        }),
        V.set(0, 0),
        e.pointerType === `mouse`
          ? (t.setPointerCapture(e.pointerId), e.preventDefault())
          : (Ct = { x: e.clientX, y: e.clientY })));
  }),
    f(
      window,
      `pointermove`,
      (e) => {
        e.pointerType === `mouse` && Tt();
      },
      { passive: !0 },
    ),
    f(t, `pointermove`, (e) => {
      if (e.pointerType === `mouse`) {
        if (Y && !J && !U && !ee) {
          let t = 1.25 * wt(),
            n = k(e.clientX - Y.x, -120, 120),
            r = k(e.clientY - Y.y, -120, 120);
          ((B.x += n * t * 0.75),
            (B.y -= r * t * 0.75),
            (V.x += n * t * 0.25 * C),
            (V.y -= r * t * 0.25 * C));
          let i = V.length();
          i > 10 && V.multiplyScalar(10 / i);
        }
        Y = { x: e.clientX, y: e.clientY };
      }
      if (!J || e.pointerId !== J.id) return;
      e.pointerType !== `mouse` && (Ct = { x: e.clientX, y: e.clientY });
      let n = e.clientX - J.x,
        r = e.clientY - J.y;
      if (
        (!J.moved &&
          Math.hypot(e.clientX - J.x0, e.clientY - J.y0) > 6 &&
          ((J.moved = !0), t.classList.add(`is-drag`), ct(null), U && dt(!0)),
        J.moved)
      ) {
        let t = wt();
        ((B.x -= n * t), (B.y += r * t));
        let i = Math.max(1, e.timeStamp - J.t) / 1e3,
          a = Math.min(1, i * 18);
        ((V.x += ((-n * t) / i - V.x) * a), (V.y += ((r * t) / i - V.y) * a));
      }
      ((J.x = e.clientX), (J.y = e.clientY), (J.t = e.timeStamp));
    }));
  function Et(e, n) {
    if (!J || e.pointerId !== J.id) return;
    let r = J;
    if (((J = null), (Ct = null), t.classList.remove(`is-drag`), n)) {
      V.set(0, 0);
      return;
    }
    if (!r.moved && e.timeStamp - r.t0 < 450) {
      Dt(e.clientX, e.clientY);
      return;
    }
    e.timeStamp - r.t > 90 && V.set(0, 0);
    let i = V.length();
    i > 9 && V.multiplyScalar(9 / i);
  }
  (f(t, `pointerup`, (e) => Et(e, !1)),
    f(t, `pointercancel`, (e) => Et(e, !0)),
    f(t, `pointerleave`, (e) => {
      e.pointerType === `mouse` && ((Y = null), ct(null));
    }));
  function Dt(e, t) {
    if (U) {
      dt(!1);
      return;
    }
    let n = yt(e, t);
    n && lt(n);
  }
  f(window, `keydown`, (e) => {
    e.key === `Escape` && U && dt(!1);
  });
  function Ot() {
    let e = t.getBoundingClientRect();
    ((G = Math.max(1, e.width)), (K = Math.max(1, e.height)), (Ge = G / K));
    let n = ve(G, K);
    (M > n + 0.01 && ((M = n), j.setPixelRatio(M), Me.length && qt()),
      j.setSize(G, K, !1),
      (c.width = Math.round(G * M)),
      (c.height = Math.round(K * M)),
      (P.aspect = Ge),
      P.updateProjectionMatrix(),
      Ke.set(1e9, 0, 0),
      (St = 0));
  }
  let kt = new ResizeObserver(Ot);
  (kt.observe(t), Ot());
  let At = !1,
    jt = 0,
    Mt = 0;
  function Nt() {
    !o &&
      At &&
      t.isConnected &&
      !document.hidden &&
      !jt &&
      Me.length &&
      ((Mt = performance.now()), (St = 0), (jt = requestAnimationFrame(yn)));
  }
  let Pt = new IntersectionObserver(
    ([e]) => {
      ((At = e.isIntersecting), !At && U && dt(!0), Nt());
    },
    { rootMargin: `120px 0px` },
  );
  (Pt.observe(t), f(document, `visibilitychange`, Nt));
  let Ft = new e.Matrix4(),
    X = [],
    It = Array.from({ length: 8 }, () => []),
    Lt = Array.from({ length: 8 }, () => []),
    Rt = [],
    Z = [],
    zt = 0,
    Bt = 0,
    Vt = 0,
    Ht = (e) => `${Math.round(e * M)}px TronicaMono, ui-monospace, monospace`,
    Ut = Ht(8),
    Wt = document.createElement(`canvas`),
    Gt = Wt.getContext(`2d`),
    Kt = { w: 1, h: 1, asc: 1 };
  function qt() {
    Ut = Ht(8);
    let e = Ht(9);
    Gt.font = e;
    let t =
        Math.ceil(
          Math.max(
            Gt.measureText(`00`).width,
            Gt.measureText(`ME`).width,
            Gt.measureText(`88`).width,
          ),
        ) + 2,
      n = Math.ceil(9 * M * 1.05),
      r = n + Math.ceil(9 * M * 0.35);
    ((Wt.width = t * 101),
      (Wt.height = r),
      (Gt.font = e),
      (Gt.fillStyle = `#fff`),
      (Gt.textBaseline = `alphabetic`));
    for (let e = 0; e < 101; e++)
      Gt.fillText(e === 100 ? `ME` : ue(e), e * t, n);
    Kt = { w: t, h: r, asc: n };
  }
  qt();
  let Jt = (e) => Math.min(7, Math.max(0, Math.floor(e * 8))),
    Q = /* @__PURE__ */ new Float64Array(4);
  function Yt(e, t, n, r, i, a, o) {
    let s = 1e9,
      c = 1e9,
      l = -1e9,
      u = -1e9;
    for (let d = 0; d < 4; d++) {
      let f = t + (d & 1 ? r : 0) - 0.5,
        ee = 0.5 - (n + (d & 2 ? i : 0)),
        p = e[3] * f + e[7] * ee + e[15];
      if (p < 0.05) return !1;
      let m = ((e[0] * f + e[4] * ee + e[12]) / p) * 0.5 + 0.5,
        h = 0.5 - ((e[1] * f + e[5] * ee + e[13]) / p) * 0.5;
      ((s = Math.min(s, m * a)),
        (l = Math.max(l, m * a)),
        (c = Math.min(c, h * o)),
        (u = Math.max(u, h * o)));
    }
    return ((Q[0] = s), (Q[1] = c), (Q[2] = l), (Q[3] = u), !0);
  }
  function Xt(e) {
    e.material.uniforms.uBlobN.value = 0;
  }
  function Zt(e, t) {
    let n = /* @__PURE__ */ new Set();
    for (let r = 0; r < e.tr.length; r++) r !== t && n.add(e.tr[r].tgt);
    let r = e.good.filter((r) => !n.has(r) && r !== e.tr[t].tgt);
    if (!r.length)
      return e.tr[t].tgt >= 0
        ? e.tr[t].tgt
        : e.good[Math.floor(Math.random() * e.good.length)];
    if (Math.random() < 0.35) return r[Math.floor(Math.random() * r.length)];
    let i = e.tr[t].r,
      a = i[0] + i[2] / 2,
      o = i[1] + i[3] / 2;
    return (
      r.sort((t, n) => {
        let r = e.blobs[t],
          i = e.blobs[n];
        return (
          (r[0] + r[2] / 2 - a) ** 2 +
          (r[1] + r[3] / 2 - o) ** 2 -
          ((i[0] + i[2] / 2 - a) ** 2 + (i[1] + i[3] / 2 - o) ** 2)
        );
      }),
      r[Math.floor(Math.random() * Math.min(4, r.length))]
    );
  }
  let Qt = /* @__PURE__ */ new Map(),
    $t = /* @__PURE__ */ new Map(),
    en = [],
    tn = 0,
    nn = [],
    rn = [],
    an = 0,
    on = {
      inTree: /* @__PURE__ */ new Uint8Array(),
      best: /* @__PURE__ */ new Float64Array(),
      from: /* @__PURE__ */ new Int32Array(),
    };
  function sn(e) {
    return (
      on.inTree.length < e &&
        ((on.inTree = new Uint8Array(e * 2)),
        (on.best = new Float64Array(e * 2)),
        (on.from = new Int32Array(e * 2))),
      on.inTree.fill(0, 0, e),
      on.best.fill(1 / 0, 0, e),
      on.from.fill(-1, 0, e),
      on
    );
  }
  function cn(e, n, r) {
    let i = c.width,
      a = c.height;
    (u.clearRect(0, 0, i, a),
      (X.length = 0),
      (Rt.length = 0),
      (Z.length = 0),
      $t.clear());
    for (let e of It) e.length = 0;
    for (let e of Lt) e.length = 0;
    (we.multiplyMatrices(P.projectionMatrix, P.matrixWorldInverse), (tn = 0));
    let o = 1 - Math.exp(-e * 2.2),
      s = 1 - Math.exp(-e * 3.5);
    for (let e of F) {
      let t = e.userData,
        n = R.z - e.position.z,
        r = +(!U && n > ne && n < 12 && t.alpha > 0.05);
      t.box += (r - t.box) * (r ? o : s);
      let i = en[tn] || (en[tn] = { d: 0, m: null, tracked: !1 });
      (tn++,
        (i.d = n),
        (i.m = e),
        (i.tracked = t.box >= 0.02),
        i.tracked || (t.idsFor !== -1 && Xt(e), (t.idsFor = -1)));
    }
    let l = en;
    if (l.length > tn) for (let e = tn; e < l.length; e++) l[e].d = 1 / 0;
    l.sort((e, t) => e.d - t.d);
    let d = Math.max(1, Math.round(M)),
      f = (d % 2) / 2,
      p = 1 - Math.exp(-n * 2.4),
      h = 1 - Math.exp(-e * 1.6),
      g = 7 * M,
      te = E;
    an = 0;
    let v = () => {
      ((rn[an] || (rn[an] = /* @__PURE__ */ new Float64Array(4))).set(Q), an++);
    };
    for (let e = 0; e < tn; e++) {
      let { d: t, m: n, tracked: o } = l[e],
        s = n.userData;
      Ft.multiplyMatrices(we, n.matrixWorld);
      let c = fe(ne, _, t) * s.alpha * s.has > 0.6,
        u = !1,
        d = 0,
        y = 0,
        b = 0,
        x = 0;
      c &&
        Yt(Ft.elements, 0, 0, 1, 1, i, a) &&
        ((u = !0), (d = Q[0]), (y = Q[1]), (b = Q[2]), (x = Q[3]));
      let S = () => {
        u && ((Q[0] = d), (Q[1] = y), (Q[2] = b), (Q[3] = x), v());
      };
      if (!o || te <= 0 || !s.good || !s.good.length) {
        S();
        continue;
      }
      if (s.idsFor !== s.serial) {
        s.tr = [];
        let e = Math.min(s.slots, s.good.length);
        for (let t = 0; t < e; t++) {
          let e = {
            tgt: -1,
            r: [0, 0, 0, 0],
            next: r + 0.8 + Math.random() * se[1],
            id: Je++,
            a: 0,
          };
          (s.tr.push(e), (e.tgt = Zt(s, t)));
          let n = s.blobs[e.tgt];
          e.r = [n[0], n[1], n[2], n[3]];
        }
        s.idsFor = s.serial;
      }
      let re = n.material.uniforms,
        C =
          (1 - 0.2 * fe(m[0], m[m.length - 1], t)) *
          fe(1.2000000000000002, 2.3, t) *
          s.box *
          Math.max(s.alpha, 0) *
          (0.9 + 0.1 * s.hover);
      if (C < 0.03) {
        S();
        continue;
      }
      let ie = Ft.elements,
        ae = an;
      re.uBlobN.value = Math.min(16, s.tr.length);
      for (let e = 0; e < s.tr.length; e++) {
        let t = s.tr[e];
        if (t.tgt < 0) {
          t.tgt = Zt(s, e);
          let n = s.blobs[t.tgt];
          if (n) for (let e = 0; e < 4; e++) t.r[e] = n[e];
        } else
          !ee &&
            r > t.next &&
            ((t.tgt = Zt(s, e)),
            (t.next = r + se[0] + Math.random() * (se[1] - se[0])),
            Math.random() < 0.2 && (t.id = Je++));
        let n = s.blobs[t.tgt];
        if (!n) continue;
        for (let e = 0; e < 4; e++) t.r[e] += (n[e] - t.r[e]) * p;
        t.a += (1 - t.a) * h;
        let o = t.r,
          c = o[0],
          l = o[1],
          u = o[2],
          d = o[3];
        if (
          (e < 16 && re.uBlobs.value[e].set(c, 1 - l - d, c + u, 1 - l),
          te <= 0 || !Yt(ie, c, l, u, d, i, a))
        )
          continue;
        let m = Q[0],
          ne = Q[1],
          _ = Q[2],
          v = Q[3];
        if (_ < 0 || v < 0 || m > i || ne > a) continue;
        let y = _ - m,
          b = v - ne;
        if (y < 6 * M || b < 6 * M) continue;
        let x = (m + _) / 2,
          S = (ne + v) / 2;
        te--;
        let oe = !1;
        for (let e = 0; e < ae; e++) {
          let t = rn[e];
          if (x > t[0] && x < t[2] && S > t[1] && S < t[3]) {
            oe = !0;
            break;
          }
        }
        let w = (oe ? C * 0.3 : C) * t.a,
          T = Math.round(m) + f,
          E = Math.round(ne) + f,
          D = Math.round(_) + f,
          O = Math.round(v) + f;
        It[Jt(w * 0.6)].push(0, T, E, D - T, O - E);
        let ce = Math.min(g, y / 3),
          le = Math.min(g, b / 3),
          ue = Lt[Jt(w)];
        (ue.push(T, E + le, T, E, T, E, T + ce, E),
          ue.push(D - ce, E, D, E, D, E, D, E + le),
          ue.push(T, O - le, T, O, T, O, T + ce, O),
          ue.push(D - ce, O, D, O, D, O, D, O - le));
        let k = nn[X.length] || (nn[X.length] = { x: 0, y: 0, a: 0, key: 0 });
        ((k.x = x),
          (k.y = S),
          (k.a = w),
          (k.key = s.serial * 32 + e),
          X.push(k),
          $t.set(k.key, k),
          Z.push(t.id % 100, T, E - 4 * M, w),
          !oe &&
            y > 110 * M &&
            b > 40 * M &&
            Rt.push([
              `${(x / i).toFixed(3)} ${(S / a).toFixed(3)}`,
              T,
              O + 11 * M,
              w * 0.7,
            ]));
      }
      S();
    }
    zt = X.length;
    let y = t.getBoundingClientRect(),
      b = Y || Ct;
    Vt += ((b && !U ? 1 : 0) - Vt) * (1 - Math.exp(-e * 4));
    let x = null;
    if (b && Vt > 0.02) {
      let e = (b.x - y.left) * M,
        t = (b.y - y.top) * M;
      if (e >= 0 && t >= 0 && e <= i && t <= a) {
        ((x = { x: e, y: t, a: Vt, key: -1 }), $t.set(-1, x));
        let n = 26 * M;
        (It[Jt(Vt * 0.8)].push(
          0,
          Math.round(e - n / 2) + f,
          Math.round(t - n / 2) + f,
          Math.round(n),
          Math.round(n),
        ),
          Z.push(
            100,
            Math.round(e - n / 2),
            Math.round(t - n / 2) - 5 * M,
            Vt * 0.9,
          ));
      }
    }
    let S = X.length,
      re = /* @__PURE__ */ new Set(),
      C = (e, t) => {
        let n = e.key < t.key ? e.key : t.key,
          r = e.key < t.key ? t.key : e.key,
          i = n + `|` + r;
        (re.add(i), Qt.has(i) || Qt.set(i, { v: 0, a: n, b: r }));
      };
    if (S > 1) {
      let e = (0.3 * a) ** 2,
        { inTree: t, best: n, from: r } = sn(S);
      n[0] = 0;
      for (let i = 0; i < S; i++) {
        let i = -1,
          a = 1 / 0;
        for (let e = 0; e < S; e++) !t[e] && n[e] < a && ((a = n[e]), (i = e));
        if (i < 0) break;
        t[i] = 1;
        let o = X[i];
        r[i] >= 0 && a <= e && C(X[r[i]], o);
        for (let e = 0; e < S; e++) {
          if (t[e]) continue;
          let a = X[e].x - o.x,
            s = X[e].y - o.y,
            c = a * a + s * s;
          c < n[e] && ((n[e] = c), (r[e] = i));
        }
      }
    }
    if (x && S) {
      let e = -1,
        t = -1,
        n = 1 / 0,
        r = 1 / 0;
      for (let i = 0; i < S; i++) {
        let a = (X[i].x - x.x) ** 2 + (X[i].y - x.y) ** 2;
        a < n
          ? ((r = n), (t = e), (n = a), (e = i))
          : a < r && ((r = a), (t = i));
      }
      (e >= 0 && C(x, X[e]), t >= 0 && C(x, X[t]));
    }
    let ie = 1 - Math.exp(-e * 3);
    Bt = 0;
    for (let [e, t] of Qt) {
      let n = +!!re.has(e),
        r = t.v + (n - t.v) * ie,
        i = t.a,
        a = t.b,
        o = $t.get(i),
        s = $t.get(a);
      if ((r < 0.01 && !n) || !o || !s) {
        Qt.delete(e);
        continue;
      }
      t.v = r;
      let c = r * Math.min(o.a, s.a) * (i === -1 || a === -1 ? 0.85 : 0.62);
      c < 0.02 || (Lt[Jt(c)].push(o.x, o.y, s.x, s.y), Bt++);
    }
    ((u.strokeStyle = `#fff`), (u.lineWidth = d));
    for (let e = 0; e < 8; e++) {
      let t = Lt[e];
      if (t.length) {
        ((u.globalAlpha = (e + 0.5) / 8), u.beginPath());
        for (let e = 0; e < t.length; e += 4)
          (u.moveTo(t[e], t[e + 1]), u.lineTo(t[e + 2], t[e + 3]));
        u.stroke();
      }
    }
    for (let e = 0; e < 8; e++) {
      let t = It[e];
      if (t.length) {
        ((u.globalAlpha = (e + 0.5) / 8), u.beginPath());
        for (let e = 0; e < t.length; e += 5)
          u.rect(t[e + 1], t[e + 2], t[e + 3], t[e + 4]);
        u.stroke();
      }
    }
    let { w: ae, h: oe, asc: w } = Kt;
    for (let e = 0; e < Z.length; e += 4) {
      let t = Math.min(1, Z[e + 3]);
      t <= 0.002 ||
        ((u.globalAlpha = t),
        u.drawImage(
          Wt,
          Z[e] * ae,
          0,
          ae,
          oe,
          Math.round(Z[e + 1]),
          Math.round(Z[e + 2] - w),
          ae,
          oe,
        ));
    }
    if (Rt.length) {
      ((u.fillStyle = `#fff`), (u.textBaseline = `alphabetic`), (u.font = Ut));
      for (let [e, t, n, r] of Rt)
        ((u.globalAlpha = Math.min(1, r)), u.fillText(e, t, n));
    }
    u.globalAlpha = 1;
  }
  let $ = { sum: 0, n: 0, fast: 0 };
  function ln(e, t) {
    (t && (ge = Math.min(ge, M - 0.01)),
      ($.fast = 0),
      Math.abs(e - M) < 0.01 || ((M = e), j.setPixelRatio(M), Ot(), qt()));
  }
  let un = { n: 0, t: 0, fps: 0 },
    dn = 0,
    fn = !1,
    pn = !1,
    mn = performance.now(),
    hn = !1;
  function gn(e) {
    if (o || jt) return;
    let t = I.size;
    (st(), ht());
    let n = () => (e && e.timeRemaining ? e.timeRemaining() > 8 : !0),
      r = 0;
    for (; (L.length || pt.length) && n() && r < 3;) {
      if (L.length) {
        let e = L.shift(),
          t = I.get(e);
        if (t && t.t) {
          (j.initTexture(t.t), (t.up = !0), ot(e, t), dn++);
          for (let t of F)
            t.userData.ph &&
              t.userData.ph.n === e &&
              t.userData.s &&
              (t.userData.has = 1);
        }
      } else {
        let e = pt.shift(),
          t = q.get(e);
        t && t.t && (j.initTexture(t.t), (t.up = !0));
      }
      r++;
    }
    let i = ft > 0 || L.length > 0 || pt.length > 0 || I.size > t;
    if (!i) {
      for (let e of I.values())
        if (e.loading) {
          i = !0;
          break;
        }
    }
    if (
      (a &&
        (window.__identityWarm = {
          tex: I.size,
          up: dn,
          m: q.size,
          loading: i,
        }),
      !i && !hn && r)
    )
      i = !0;
    else if (!i && !hn) {
      hn = !0;
      try {
        (P.position.copy(R), P.updateMatrixWorld(), j.render(Ce, P));
      } catch {}
    }
    i &&
      (window.requestIdleCallback
        ? requestIdleCallback(gn, { timeout: 1500 })
        : setTimeout(gn, 50));
  }
  let _n = new e.Vector3(),
    vn = new e.Vector3();
  function yn(e) {
    if (o || !At || !t.isConnected || document.hidden) {
      jt = 0;
      return;
    }
    jt = requestAnimationFrame(yn);
    let n = Math.min(0.05, Math.max(0.001, (e - Mt) / 1e3));
    ((Mt = e), qe++);
    let r = t.getBoundingClientRect(),
      i = x ? 1 - fe(S[0], S[1], (e - bt) / 1e3) : 1,
      s = n * i;
    xt += s;
    let c = xt,
      l = +!ee,
      u = 0,
      d = 0;
    if (!U) {
      if (Y && !(J && J.moved)) {
        let e = k(((Y.x - r.left) / G - 0.5) * 2, -1, 1),
          t = k(((Y.y - r.top) / K - 0.5) * 2, -1, 1),
          n = (e, t) => Math.sign(e) * fe(t, 1, Math.abs(e)) ** 1.35;
        ((u = n(e, 0.1) * b.x * i),
          (d = -n(t, 0.2) * b.y * i),
          Math.abs(u) > 0.05 && (He = Math.sign(u)),
          W && ((u *= 0.7), (d *= 0.7)));
      } else
        J ||
          ((u = x ? 0 : l * 0.22 * He),
          (d = x ? 0 : l * 0.05 * Math.sin(c * 0.07)));
    }
    let f = x ? 1 - i : 0,
      m = 1 - Math.exp(-n * ((Y && !U ? 2.5 : 0.8) + f * 5));
    ((Ve.x += (u - Ve.x) * m),
      (Ve.y += (d - Ve.y) * m),
      U || ((B.x += Ve.x * n), (B.y += Ve.y * n)),
      J ||
        ((B.x += V.x * n),
        (B.y += V.y * n),
        V.multiplyScalar(Math.exp(-(C + f * 4) * n))),
      U ? Re.copy(We) : Re.set(B.x, B.y, B.z + l * 0.22 * Math.sin(c * 0.13)),
      Ue > 0 && ((Ue -= n), Ue <= 0 && !U && (H = ie)));
    let h = n > 0.02 ? 2 : 1,
      g = n / h;
    for (let e = 0; e < h; e++)
      ((z.x += (H * H * (Re.x - R.x) - 2 * H * z.x) * g),
        (z.y += (H * H * (Re.y - R.y) - 2 * H * z.y) * g),
        (z.z += (H * H * (Re.z - R.z) - 2 * H * z.z) * g),
        R.addScaledVector(z, g));
    let te = U ? 0 : k(-z.x * re.yaw, -0.09, 0.09),
      ne = U ? 0 : k(z.y * re.pitch, -0.05, 0.05),
      _ = 1 - Math.exp(-n * 2);
    ((Be.x += (te - Be.x) * _),
      (Be.y += (ne - Be.y) * _),
      P.position.copy(R),
      P.rotation.set(Be.y, Be.x, 0),
      P.updateMatrixWorld(),
      vn.subVectors(R, _n).divideScalar(n),
      _n.copy(R),
      (R.distanceToSquared(Ke) > 0.16 || qe % 30 == 0) && $e(),
      qe % 8 == 0 && st(),
      qe % 10 == 5 && ht());
    for (let e = 0; e < 2 && L.length; e++) {
      let e = L.shift(),
        t = I.get(e);
      t && t.t && (j.initTexture(t.t), (t.up = !0), ot(e, t), dn++);
    }
    if (
      (!fn &&
        (dn >= (p ? 10 : 18) || e - mn > 3e3) &&
        ((fn = !0), t.classList.add(`is-live`)),
      pt.length)
    ) {
      let e = pt.shift(),
        t = q.get(e);
      t && t.t && (j.initTexture(t.t), (t.up = !0));
    }
    (gt(), Y && !(J && J.moved) && !U ? ct(yt(Y.x, Y.y)) : W && ct(null));
    let v = +!ee,
      y = 1 - Math.exp(-n * 7);
    ((ze.x += (k(vn.x * 0 * v, -0.28, oe) - ze.x) * y),
      (ze.y += (k(-vn.y * 0 * v, -0.28, oe) - ze.y) * y));
    let ae = 1 - Math.exp(-n * 9),
      T = 1 - Math.exp(-n * 5),
      E = 1 - Math.exp(-n * 3),
      se = 1 - Math.exp(-n * 2.2),
      D = 1 - Math.exp(-n * 1.6);
    for (let e of F) {
      let t = e.userData,
        n = e === U;
      ((t.hover += ((e === W || n ? 1 : 0) - t.hover) * ae),
        (t.light += ((U ? (n ? 1 : 0.55) : e === W ? 1 : w) - t.light) * T));
      let r = U && !n ? (t.base.z > U.userData.base.z + 0.05 ? 0 : 0.2) : 1;
      ((t.alpha += (r - t.alpha) * T),
        (t.s || t.m) && (t.has += (1 - t.has) * E),
        (t.color += (+!!n - t.color) * se),
        (t.driftK += ((n ? 0 : l) - t.driftK) * D));
      let i = t.seed,
        a = t.driftK,
        o = (e) => 0.07 + 0.15 * i[e];
      e.position.set(
        t.base.x + a * O.xy * Math.sin(c * o(0) + i[1] * 6.283),
        t.base.y + a * O.xy * Math.sin(c * o(2) + i[3] * 6.283),
        t.base.z + a * O.z * Math.sin(c * o(4) + i[5] * 6.283),
      );
      let s = +!n;
      ((t.tx += (ze.x * s - t.tx) * y),
        (t.ty += (ze.y * s - t.ty) * y),
        e.rotation.set(
          t.ty + a * O.rot * Math.sin(c * o(6) + i[7] * 6.283),
          t.tx + a * O.rot * 1.2 * Math.sin(c * o(8) + i[9] * 6.283),
          a * O.rot * 0.5 * Math.sin(c * o(10) + i[11] * 6.283),
        ));
      let u = e.material.uniforms;
      ((u.uLight.value = t.light),
        (u.uHas.value = t.has),
        (u.uAlpha.value = t.alpha),
        (u.uColor.value = t.color),
        (e.visible = t.alpha > 0.003));
      let d = 1 + 0.03 * t.hover * !n;
      e.scale.set(t.w * d, t.h * d, 1);
    }
    if (
      ((St =
        x &&
        i < 0.001 &&
        !J &&
        Ue <= 0 &&
        z.lengthSq() < 1e-6 &&
        V.lengthSq() < 1e-6 &&
        Ve.lengthSq() < 1e-6 &&
        !L.length &&
        !pt.length &&
        fn
          ? St + n
          : 0),
      !(St > 3))
    ) {
      (j.render(Ce, P), qe % (p ? 4 : 2) == 0 && Se());
      try {
        cn(n, s, c);
      } catch (e) {
        (pn || console.error(e), (pn = !0));
      }
      if (
        (e - mn > 4e3 && !L.length && !pt.length && (($.sum += n), $.n++),
        $.n >= 90)
      ) {
        let e = ($.sum / $.n) * 1e3;
        (($.sum = 0),
          ($.n = 0),
          e > 20.5 && M > 1
            ? ln(Math.max(1, M - 0.25), !0)
            : e < 17.6 && M < ve(G, K) - 0.01
              ? ($.fast++, $.fast >= 4 && ln(Math.min(ve(G, K), M + 0.25), !1))
              : ($.fast = 0));
      }
      if ((un.n++, e - un.t > 1e3)) {
        ((un.fps = Math.round((un.n * 1e3) / (e - un.t))),
          (un.n = 0),
          (un.t = e));
        let t = 0;
        for (let e of F) e.userData.m && t++;
        a &&
          (window.__identityRoom = {
            dpr: M,
            fps: un.fps,
            planes: F.size,
            tex: I.size,
            boxes: zt,
            edges: Bt,
            z: +R.z.toFixed(2),
            walk: +Ve.x.toFixed(2),
            x: +R.x.toFixed(2),
            y: +R.y.toFixed(2),
            focused: U ? U.userData.ph.n : null,
            mFiles: q.size,
            mOn: t,
            focusedM: U ? U.userData.m : null,
            focusedColor: U ? +U.userData.color.toFixed(2) : null,
          });
      }
    }
  }
  return (
    (async () => {
      let e, t;
      try {
        [e, t] = await Promise.all([
          fetch(r + `media/set/set.json` + i).then((e) => e.json()),
          fetch(r + `media/set/blobs.json` + i).then((e) => e.json()),
          document.fonts.load(`10px TronicaMono`).catch(() => null),
        ]);
      } catch {
        return;
      }
      if (o) return;
      (qt(), (Me = e), (Pe = t), (ce = Me.length));
      let n = 20261114,
        a = () => {
          n = (n + 1831565813) | 0;
          let e = Math.imul(n ^ (n >>> 15), 1 | n);
          return (
            (e = (e + Math.imul(e ^ (e >>> 7), 61 | e)) ^ e),
            ((e ^ (e >>> 14)) >>> 0) / 4294967296
          );
        };
      Ne = Me.map((e, t) => t);
      for (let e = Ne.length - 1; e > 0; e--) {
        let t = Math.floor(a() * (e + 1));
        [Ne[e], Ne[t]] = [Ne[t], Ne[e]];
      }
      (B.set(0, 0, 0), R.copy(B), _n.copy(R), $e(), st());
      try {
        await j.compileAsync(Ce, P);
      } catch {}
      o ||
        (Nt(),
        jt ||
          (window.requestIdleCallback
            ? requestIdleCallback(gn, { timeout: 1500 })
            : setTimeout(gn, 50)));
    })(),
    function () {
      if (!o) {
        ((o = !0),
          cancelAnimationFrame(jt),
          (jt = 0),
          Pt.disconnect(),
          kt.disconnect(),
          d.abort());
        for (let e of [...F, ...Ie]) e.material.dispose();
        (Te.dispose(), Ee.dispose());
        for (let e of I.values()) e.t && e.t.dispose();
        for (let e of q.values()) e.t && e.t.dispose();
        (I.clear(),
          q.clear(),
          j.dispose(),
          j.forceContextLoss(),
          j.domElement.remove(),
          xe.remove(),
          t.classList.remove(`is-live`, `is-open`, `is-hover`, `is-drag`));
      }
    }
  );
}
export { t as mount };

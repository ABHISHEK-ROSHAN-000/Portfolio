import * as e from "/wp-content/themes/gl/public/vendor/three-r180-9c30efaec0.js";
async function t(t, n = {}) {
  let r = n.base || `/`,
    i = n.v ? `?v=` + encodeURIComponent(n.v) : ``,
    a = !!n.debug,
    o =
      typeof n.works == `string` && n.works
        ? new Set(n.works.split(`,`))
        : null,
    s = !0,
    c = !1,
    l = new AbortController(),
    u = (e, t, n, r) =>
      e.addEventListener(t, n, Object.assign({ signal: l.signal }, r || {})),
    d = t.closest(`c-services`) || t.closest(`section`) || t.parentElement,
    f = t,
    p = d.querySelector(`.services-wrapper`),
    m = Object.assign(document.createElement(`div`), { className: `kg-wrap` }),
    h = m.appendChild(
      Object.assign(document.createElement(`div`), { className: `kg-hit` }),
    ),
    g = h.appendChild(
      Object.assign(document.createElement(`div`), { className: `kg-caption` }),
    );
  g.innerHTML = `<span data-cap="l"></span><a data-cap="r" href="#">↳ View project</a>`;
  let _ = {
      l: g.querySelector(`[data-cap="l"]`),
      r: g.querySelector(`[data-cap="r"]`),
    },
    ee = {
      l: { want: ``, shown: ``, timer: 0, run: 0 },
      r: { want: ``, shown: ``, timer: 0, run: 0 },
    };
  ((_.r.style.opacity = `0`), (_.r.style.pointerEvents = `none`));
  function te(e, t) {
    let n = ee[e],
      r = _[e],
      i = ++n.run;
    if (((n.shown = t), e === `r`)) {
      ((r.style.opacity = t ? `1` : `0`),
        (r.style.pointerEvents = t ? `auto` : `none`));
      return;
    }
    if (!t) {
      ((r.style.opacity = `0`),
        setTimeout(() => {
          n.run === i && (r.textContent = ``);
        }, 220));
      return;
    }
    if (((r.style.opacity = `1`), re)) {
      r.textContent = t;
      return;
    }
    let a = [...t],
      o = performance.now(),
      s = Math.min(18, 420 / a.length),
      c = () => {
        if (n.run !== i) return;
        let e = performance.now() - o,
          t = ``,
          l = !0;
        for (let n = 0; n < a.length; n++) {
          let r = e - n * s,
            i = a[n];
          r < 0
            ? ((t += ` `), (l = !1))
            : r < 96 && i !== ` ` && i !== `·`
              ? ((t += `abcdefghijklmnopqrstuvwxyz!@#$%^&*-_+=;:<>,`[
                  Math.floor(Math.random() * 43)
                ]),
                (l = !1))
              : (t += i);
        }
        ((r.textContent = t), l || setTimeout(c, 32));
      };
    c();
  }
  function v(e, t) {
    for (let [n, r] of [
      [`l`, e],
      [`r`, t],
    ]) {
      if (r === void 0) continue;
      let e = ee[n];
      ((e.want = r),
        clearTimeout(e.timer),
        e.shown !== r &&
          (e.timer = setTimeout(
            () => {
              e.want !== e.shown && te(n, e.want);
            },
            r ? 90 : 260,
          )));
    }
  }
  let ne = p ? [...p.children] : [],
    y = matchMedia(`(hover: none), (pointer: coarse)`).matches,
    re = matchMedia(`(prefers-reduced-motion: reduce)`).matches,
    ie = !!n.still,
    b,
    ae,
    x;
  try {
    [b, ae] = await Promise.all([
      fetch(r + `media/works.json` + i).then((e) => e.json()),
      fetch(r + `media/atlas.json` + i).then((e) => e.json()),
    ]);
    let t = r + `media/atlas-${y ? `lo` : `hi`}.webp` + i,
      n = navigator.userAgent;
    if (
      typeof createImageBitmap == `function` &&
      !/iPhone|iPad|iPod/.test(n) &&
      /Chrome\/|Chromium|Firefox\//.test(n)
    )
      try {
        let n = await (await fetch(t)).blob(),
          r = await createImageBitmap(n, {
            imageOrientation: `flipY`,
            premultiplyAlpha: `none`,
            colorSpaceConversion: `none`,
          });
        ((x = new e.Texture(r)), (x.flipY = !1), (x.needsUpdate = !0));
      } catch {
        x = null;
      }
    x ||
      ((x = await new e.TextureLoader().loadAsync(t)),
      x.image && x.image.decode && (await x.image.decode().catch(() => {})));
  } catch {
    return null;
  }
  if (c || !t.isConnected) return (x.dispose(), null);
  ((x.colorSpace = e.NoColorSpace),
    (x.minFilter = e.LinearMipmapLinearFilter),
    (x.magFilter = e.LinearFilter),
    (x.anisotropy = 8));
  let oe = b.length,
    se = Math.min(devicePixelRatio || 1, y ? 1.75 : 2),
    S = se,
    C = () =>
      new Promise((e) =>
        window.requestIdleCallback
          ? requestIdleCallback(() => e(), { timeout: 250 })
          : setTimeout(e, 16),
      ),
    w = (e) => performance.mark && performance.mark(`kg-` + e);
  if ((w(`fetched`), await C(), w(`renderer`), c || !t.isConnected))
    return (x.dispose(), null);
  let T;
  try {
    T = new e.WebGLRenderer({
      antialias: !0,
      alpha: !0,
      premultipliedAlpha: !0,
      powerPreference: `high-performance`,
    });
  } catch {
    return (x.dispose(), null);
  }
  (d.classList.add(`has-globe`),
    d.appendChild(m),
    T.setPixelRatio(S),
    T.setClearColor(0, 0),
    (T.outputColorSpace = e.LinearSRGBColorSpace),
    (T.domElement.className = `kg-gl`),
    m.prepend(T.domElement),
    w(`ctx`),
    await C());
  let E = new e.Scene(),
    ce = Math.tan(e.MathUtils.degToRad(35 / 2)),
    D = new e.PerspectiveCamera(35, 0.885, 0.05, 40),
    O = new e.Group();
  E.add(O);
  let le = 1.02,
    ue = y ? 7 : 9,
    de = 0.2,
    fe = (Math.PI - 2 * de) / ue,
    pe = fe * 0.8,
    me = (16 / 9) * pe,
    he = pe * 0.22,
    ge = 1611,
    _e = () => ((ge = (ge * 16807) % 2147483647) - 1) / 2147483646,
    k = [],
    ve = [],
    ye = [],
    be = [],
    xe = [],
    Se = [],
    Ce = [],
    we = [],
    Te = [],
    A = [...Array(oe).keys()];
  for (let e = A.length - 1; e > 0; e--) {
    let t = Math.floor(_e() * (e + 1));
    [A[e], A[t]] = [A[t], A[e]];
  }
  let Ee = [];
  for (let e = 0; e < ue; e++) {
    let t = -Math.PI / 2 + de + fe * (e + 0.5),
      n = Math.min(Math.PI / 2, Math.abs(t) + pe / 2),
      r = 2 * Math.PI * Math.cos(n),
      i = Math.max(3, Math.floor(r / (me + he))),
      a = (e % 2) * 0.5 + _e() * 0.3;
    for (let e = 0; e < i; e++)
      Ee.push({
        lat: t,
        lon: ((e + a) / i) * Math.PI * 2,
        wScale: Math.min(1, (r / i - he) / me),
      });
  }
  let De = Ee.length;
  for (let t = 0; t < De; t++) {
    let { lat: n, lon: r, wScale: i } = Ee[t],
      a = new e.Vector3(
        Math.cos(n) * Math.cos(r),
        Math.sin(n),
        Math.cos(n) * Math.sin(r),
      ),
      o = new e.Vector3(Math.sin(r), 0, -Math.cos(r)).normalize(),
      s = new e.Vector3(
        -Math.sin(n) * Math.cos(r),
        Math.cos(n),
        -Math.sin(n) * Math.sin(r),
      ).normalize(),
      c = le,
      l = A[t % oe],
      u = Math.floor(_e() * ae.cols),
      d = l * ae.cols + u;
    k.push({ n: a, east: o, north: s, r: c, work: l, cell: d, ws: i });
    let f = ve.length / 3;
    for (let l = 0; l <= 5; l++)
      for (let u = 0; u <= 8; u++) {
        let f = u / 8,
          p = l / 5,
          m = r - ((f - 0.5) * me * i) / Math.cos(n),
          h = n + (p - 0.5) * pe,
          g = new e.Vector3(
            Math.cos(h) * Math.cos(m),
            Math.sin(h),
            Math.cos(h) * Math.sin(m),
          ).multiplyScalar(c);
        ve.push(g.x, g.y, g.z);
        let _ = a
          .clone()
          .multiplyScalar(c)
          .addScaledVector(o, (f - 0.5) * me * i * c)
          .addScaledVector(s, (p - 0.5) * pe * c);
        (Se.push(_.x, _.y, _.z),
          Ce.push(a.x, a.y, a.z),
          ye.push(f, p),
          be.push(t),
          xe.push(d));
      }
    for (let e = 0; e < 5; e++)
      for (let n = 0; n < 8; n++) {
        let r = f + e * 9 + n,
          i = r + 1,
          a = r + 8 + 1,
          o = a + 1;
        (we.push(r, i, a, i, o, a), Te.push(t, t));
      }
  }
  let j = 4.2;
  function Oe() {
    let e = (R / B) * ce;
    j = 1.032 / Math.sin(Math.atan(e));
  }
  (w(`tiles`), await C());
  let M = new e.BufferGeometry();
  (M.setAttribute(`position`, new e.Float32BufferAttribute(ve, 3)),
    M.setAttribute(`uv`, new e.Float32BufferAttribute(ye, 2)),
    M.setAttribute(`aTile`, new e.Float32BufferAttribute(be, 1)),
    M.setAttribute(`aCell`, new e.Float32BufferAttribute(xe, 1)),
    M.setAttribute(`aFlat`, new e.Float32BufferAttribute(Se, 3)),
    M.setAttribute(`aN`, new e.Float32BufferAttribute(Ce, 3)),
    M.setIndex(we),
    M.computeBoundingSphere());
  let N = {
      uAtlas: { value: x },
      uGrid: { value: new e.Vector2(ae.cols, ae.rows) },
      uHover: { value: -1 },
      uHoverK: { value: 0 },
      uDive: { value: -1 },
      uDiveK: { value: 0 },
      uDiveN: { value: new e.Vector3(0, 0, 1) },
      uFlat: { value: 0 },
      uVidTex: { value: null },
      uVidMix: { value: 0 },
      uVidCover: { value: new e.Vector2(1, 1) },
      uFeather: { value: 0 },
    },
    ke = new e.ShaderMaterial({
      uniforms: N,
      vertexShader: `
    attribute float aTile; attribute float aCell; attribute vec3 aFlat; attribute vec3 aN;
    uniform float uDive, uFlat; uniform vec3 uDiveN;
    varying vec2 vUv; varying float vTile; varying float vCell; varying float vFacing; varying float vDist;
    void main(){
      vUv = uv; vTile = aTile; vCell = aCell;
      float isD = step(abs(aTile - uDive), .5);
      vDist = acos(clamp(dot(aN, uDiveN), -1., 1.)); // angular distance to the target card
      vec3 pos = mix(position, aFlat, isD * uFlat);
      vec4 wp = modelMatrix * vec4(pos, 1.);
      vec3 n = normalize(mat3(modelMatrix) * mix(position, aN, isD * uFlat));
      vFacing = dot(n, normalize(cameraPosition - wp.xyz));
      gl_Position = projectionMatrix * viewMatrix * wp;
    }`,
      fragmentShader: `
    precision highp float;
    uniform sampler2D uAtlas; uniform vec2 uGrid;
    uniform float uHover, uHoverK, uDive, uDiveK, uVidMix, uFeather;
    uniform sampler2D uVidTex; uniform vec2 uVidCover;
    varying vec2 vUv; varying float vTile; varying float vCell; varying float vFacing; varying float vDist;
    void main(){
      float isD = step(abs(vTile - uDive), .5);
      // rounded 16:9 card; the target card's edges feather softly into the page as it becomes the film
      vec2 p = (vUv - .5) * vec2(16. / 9., 1.);
      vec2 hs = vec2(8. / 9., .5);
      float rad = .07; // v6: the film keeps the card's crisp rounded corners
      float d = length(max(abs(p) - hs + rad, 0.)) - rad;
      float aa = fwidth(d) * 1.2;
      float fe = aa; // v6: no feathered/blurred edge on the film, crisp like every card
      float alpha = 1. - smoothstep(-fe, aa, d);
      // the others fade with the flight, the far ones first: in the end only the film is left
      float fade = smoothstep(0., 1., uDiveK * (1.15 + vDist * 1.8));
      alpha *= mix(1., 1. - fade, 1. - isD);
      if (alpha < .02) discard;
      float x = mod(vCell, uGrid.x); float y = floor(vCell / uGrid.x);
      vec2 cuv = mix(vec2(.012), vec2(.988), vUv);
      vec3 col = texture2D(uAtlas, (vec2(x, uGrid.y - 1. - y) + cuv) / uGrid).rgb;
      // the card itself turns into the running film (same geometry, no other element)
      if (isD > .5 && uVidMix > .001) {
        vec3 v = texture2D(uVidTex, (vUv - .5) * uVidCover + .5).rgb;
        col = mix(col, v, uVidMix);
      }
      // the limb falls into darkness, the front is lit
      float shade = mix(mix(.06, 1., smoothstep(.05, .75, vFacing)), 1., isD * uDiveK);
      float isH = step(abs(vTile - uHover), .5) * uHoverK;
      float dim = mix(1., .7, uHoverK) + isH * (.3 + .14);
      dim = mix(dim, mix(.55, 1., isD), uDiveK);
      col *= shade * dim * 1.04;
      // soft inner edge so the cards read as objects, black corners blend into the gaps
      col *= mix(mix(.72, 1., smoothstep(0., .035, -d)), 1., isD * uDiveK);
      col *= alpha;
      gl_FragColor = vec4(col, alpha);
    }`,
    }),
    Ae = new e.Mesh(M, ke);
  O.add(Ae);
  let je = new e.Mesh(
    new e.SphereGeometry(1, 48, 32),
    new e.MeshBasicMaterial({ colorWrite: !1 }),
  );
  ((je.renderOrder = -1), O.add(je), w(`mesh`), await C());
  let Me = new e.WebGLRenderTarget(4, 4, { samples: y ? 0 : 4 }),
    P = Object.assign(document.createElement(`video`), {
      muted: !0,
      loop: !0,
      playsInline: !0,
      preload: `auto`,
      crossOrigin: `anonymous`,
    });
  (P.setAttribute(`playsinline`, ``), P.setAttribute(`muted`, ``));
  let Ne = new e.VideoTexture(P);
  ((Ne.colorSpace = e.NoColorSpace),
    (Ne.minFilter = e.LinearFilter),
    (N.uVidTex.value = Ne));
  let Pe = new e.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
  Pe.needsUpdate = !0;
  let F = {
      tScene: { value: Me.texture },
      tVid: { value: Pe },
      uVid: { value: 0 },
      uVidCover: { value: new e.Vector2(1, 1) },
      uVel: { value: new e.Vector2() },
      uZoom: { value: 0 },
      uTaps: { value: y ? 6 : 10 },
      uRes: { value: new e.Vector2(1, 1) },
      uC: { value: new e.Vector2() },
      uFilm: { value: new e.Vector2() },
      uFeather: { value: 20 },
    },
    Fe = new e.Scene(),
    Ie = new e.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  (Fe.add(
    new e.Mesh(
      new e.PlaneGeometry(2, 2),
      new e.ShaderMaterial({
        uniforms: F,
        depthTest: !1,
        depthWrite: !1,
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
        fragmentShader: `
        precision highp float;
        uniform sampler2D tScene, tVid; uniform float uVid, uZoom, uTaps, uFeather; uniform vec2 uVel, uVidCover, uRes, uC, uFilm;
        varying vec2 vUv;
        void main(){
          // motion blur along the spin + zoom blur from the globe centre (premultiplied rgba)
          vec2 cuv = uC / uRes;
          vec2 dir = uVel + (vUv - cuv) * uZoom;
          vec4 acc = vec4(0.); float wsum = 0.;
          for (int i = 0; i < 12; i++) {
            if (float(i) >= uTaps) break;
            float t = float(i) / max(uTaps - 1., 1.) - .5;
            float w = 1. - abs(t) * 1.2;
            acc += texture2D(tScene, vUv + dir * t) * w; wsum += w;
          }
          vec4 col = acc / wsum;
          // never a visible canvas edge: everything runs out softly well inside the canvas
          float rr = length(vUv * uRes - uC);
          col *= 1. - smoothstep(uFilm.x, uFilm.y, rr);
          if (false) {
            vec2 p = vUv * uRes - uC;
            float rad = min(uFilm.x, uFilm.y) * .18;
            vec2 q = abs(p) - uFilm + rad;
            float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - rad;
            float m = smoothstep(0., uFeather, -d) * uVid;
            vec2 fuv = p / (2. * uFilm) + .5;
            vec2 vuv = (fuv - .5) * uVidCover + .5;
            vec3 v = texture2D(tVid, vuv).rgb;
            col = mix(col, vec4(v, 1.), m);
          }
          gl_FragColor = col;
        }`,
      }),
    ),
  ),
    w(`post`),
    await C());
  let I = 1,
    L = 1,
    R = 300,
    z = new e.Vector2(),
    B = 600,
    Le = matchMedia(`(max-width: 767px)`);
  function Re() {
    if (c) return;
    let e = d.getBoundingClientRect(),
      t = -e.left,
      n = -e.top,
      r = f.getBoundingClientRect(),
      i = document.documentElement.clientWidth,
      a,
      o;
    if (Le.matches)
      ((R = r.width),
        (a = r.left + r.width / 2 + t),
        (o = r.top + r.height / 2 + n));
    else {
      let e = p ? p.getBoundingClientRect() : r,
        s = Math.max(24, i * 0.02),
        c = e.right + s,
        l = r.right;
      ((R = Math.max(160, Math.min(e.height - 46, l - c))),
        (a = (c + l) / 2 + t),
        (o = e.top + R / 2 + n));
    }
    let s = R * 0.34,
      l = Math.max(t, a - R / 2 - s),
      u = Math.min(i + t, a + R / 2 + s),
      g = o - R / 2 - s,
      _ = o + R / 2 + s;
    ((I = Math.max(1, u - l)),
      (L = Math.max(1, _ - g)),
      Object.assign(m.style, {
        left: l + `px`,
        top: g + `px`,
        width: I + `px`,
        height: L + `px`,
      }),
      z.set(a - l, o - g),
      Object.assign(h.style, {
        left: z.x - R / 2 + `px`,
        top: z.y - R / 2 + `px`,
        width: R + `px`,
        height: R + `px`,
      }),
      T.setSize(I, L, !1),
      Me.setSize(Math.round(I * S), Math.round(L * S)),
      (B = 2 * Math.max(z.x, I - z.x, z.y, L - z.y)),
      (D.aspect = 1),
      D.setViewOffset(B, B, B / 2 - z.x, B / 2 - z.y, I, L),
      D.updateProjectionMatrix(),
      F.uRes.value.set(I, L),
      F.uC.value.set(z.x, L - z.y),
      (F.uFeather.value = R * 0.07),
      Oe(),
      ze());
  }
  function ze() {
    let e = P.videoWidth ? P.videoWidth / P.videoHeight : 16 / 9,
      t = 16 / 9;
    (F.uVidCover.value.set(e > t ? t / e : 1, e > t ? 1 : e / t),
      N.uVidCover.value.copy(F.uVidCover.value));
  }
  P.addEventListener(`loadedmetadata`, ze);
  let Be = new ResizeObserver(() => Re());
  (Be.observe(f),
    p && Be.observe(p),
    Be.observe(d),
    u(window, `resize`, Re),
    document.fonts && document.fonts.ready.then(Re),
    Re());
  try {
    (w(`built`),
      await C(),
      w(`upload`),
      T.initTexture(x),
      w(`uploaded`),
      await C(),
      w(`compile`),
      await T.compileAsync(E, D),
      await T.compileAsync(Fe, Ie),
      w(`compiled`),
      await C(),
      T.setRenderTarget(Me),
      T.render(E, D),
      T.setRenderTarget(null),
      T.render(Fe, Ie),
      await C(),
      T.render(E, D),
      w(`warm`));
  } catch {}
  let Ve = !1,
    He = new IntersectionObserver(
      ([e]) => {
        ((Ve = e.isIntersecting),
          Ve ? U === `hold` && P.play().catch(() => {}) : P.pause(),
          Mt());
      },
      { rootMargin: `100px 0px` },
    );
  (He.observe(m), u(document, `visibilitychange`, () => Mt()));
  let V = (e) => (e < 0.5 ? 4 * e * e * e : 1 - (-2 * e + 2) ** 3 / 2),
    H = j + 0.8,
    Ue = j,
    We = 0,
    U = `orbit`,
    W = 0,
    Ge = !1,
    Ke = -10,
    qe = 0,
    Je = 0,
    Ye = 0,
    G = -1,
    K = -1,
    Xe = 0,
    Ze = 0,
    Qe = new e.Quaternion(),
    $e = new e.Quaternion(),
    et = new e.Vector2(0.11, 0),
    q = new e.Vector2(),
    tt = new e.Quaternion(),
    J = new e.Vector2(),
    nt = 0,
    Y = j,
    rt = 1.3,
    it = 0,
    X = 0,
    at = new e.Vector3(),
    ot = new e.Vector3(0, 0, 1);
  function st(e) {
    return at.copy(k[e].n).applyQuaternion(O.quaternion).dot(ot);
  }
  function ct(t, n) {
    let r = k[t],
      i = new e.Matrix4().makeBasis(r.east, r.north, r.n);
    return n.setFromRotationMatrix(i).invert();
  }
  function lt(e) {
    let t = -1,
      n = -2;
    for (let r = 0; r < De; r++)
      if (k[r].work === e) {
        let e = st(r);
        e > n && ((n = e), (t = r));
      }
    return t;
  }
  function ut(e, t) {
    let n = b[e];
    return Le.matches ? n.title : `${n.title} · ${n.client} · ${n.year}`;
  }
  function dt(e) {
    return r + `media/${String(e).padStart(2, `0`)}${y ? `-m` : ``}.mp4` + i;
  }
  function ft(e) {
    let t = dt(e);
    (P.dataset.w !== String(e) &&
      ((P.dataset.w = String(e)), (P.src = t), P.load()),
      (F.tVid.value = Ne));
  }
  function pt(e, t) {
    if (e < 0) return;
    ((G = e),
      (Ge = t),
      (U = `dive`),
      (W = 0),
      Qe.copy(O.quaternion),
      ct(e, $e),
      (Y = H));
    let n = me * k[e].ws * le;
    ((rt = le + (n * B) / (2 * ce * R)),
      N.uDiveN.value.copy(k[e].n),
      q.set(0, 0),
      ft(k[e].work),
      (P.currentTime = 0),
      P.play().catch(() => {}),
      (N.uDive.value = e),
      (xt.href = St(k[e].work)),
      (s = !o || o.has(b[k[e].work].slug)),
      v(ut(k[e].work, !0), ``));
  }
  function mt() {
    (U === `dive` || U === `hold`) &&
      (P.pause(),
      (U = `pull`),
      (W = 0),
      (Y = H),
      h.classList.remove(`is-open`));
  }
  function ht(t) {
    t < 0 ||
      ((U = `steer`),
      (W = 0),
      Qe.copy(O.quaternion),
      ct(t, $e),
      $e.premultiply(
        new e.Quaternion().setFromAxisAngle(new e.Vector3(0, 1, 0), -0.18),
      ),
      (K = t),
      v(ut(k[t].work), ``));
  }
  let gt = new e.Raycaster(),
    _t = new e.Vector2(),
    vt = null,
    Z = null;
  function yt(e, t) {
    let n = T.domElement.getBoundingClientRect();
    (_t.set(
      ((e - n.left) / n.width) * 2 - 1,
      -((t - n.top) / n.height) * 2 + 1,
    ),
      gt.setFromCamera(_t, D));
    let r = gt.intersectObjects([Ae, je], !1)[0];
    if (!r) return -1;
    if (r.object === Ae) return Te[r.faceIndex];
    let i = O.worldToLocal(r.point.clone()).normalize(),
      a = -1,
      o = -2;
    for (let e = 0; e < De; e++) {
      let t = k[e].n.dot(i);
      t > o && ((o = t), (a = e));
    }
    return a;
  }
  (u(h, `pointerdown`, (e) => {
    (e.pointerType !== `mouse` || e.button === 0) &&
      ((Z = {
        id: e.pointerId,
        x0: e.clientX,
        y0: e.clientY,
        x: e.clientX,
        y: e.clientY,
        t0: e.timeStamp,
        t: e.timeStamp,
        moved: !1,
      }),
      e.pointerType === `mouse` && h.setPointerCapture(e.pointerId));
  }),
    u(h, `pointermove`, (e) => {
      if (
        (e.pointerType === `mouse` && (vt = { x: e.clientX, y: e.clientY }),
        !Z || Z.id !== e.pointerId)
      )
        return;
      let t = e.clientX - Z.x,
        n = e.clientY - Z.y;
      if (
        (!Z.moved &&
          Math.hypot(e.clientX - Z.x0, e.clientY - Z.y0) > 6 &&
          ((Z.moved = !0),
          h.classList.add(`is-grabbing`),
          (U === `dive` || U === `hold`) && mt(),
          U === `steer` && (U = `orbit`)),
        Z.moved)
      ) {
        let r = 2.6 / R;
        Dt(t * r, n * r);
        let i = Math.max(1, e.timeStamp - Z.t) / 1e3,
          a = Math.min(1, i * 14);
        ((q.x += ((t * r) / i - q.x) * a),
          (q.y += ((n * r) / i - q.y) * a),
          (Ke = performance.now() / 1e3));
      }
      ((Z.x = e.clientX), (Z.y = e.clientY), (Z.t = e.timeStamp));
    }));
  function bt(e, t) {
    if (!Z || Z.id !== e.pointerId) return;
    let n = Z;
    if (((Z = null), h.classList.remove(`is-grabbing`), t)) return q.set(0, 0);
    (e.timeStamp - n.t > 90 && q.set(0, 0),
      q.clampLength(0, 6),
      n.moved || Ct(e.clientX, e.clientY, e.pointerType));
  }
  (u(h, `pointerup`, (e) => bt(e, !1)),
    u(h, `pointercancel`, (e) => bt(e, !0)),
    u(h, `pointerleave`, (e) => {
      e.pointerType === `mouse` && (vt = null);
    }));
  let xt = h.querySelector(`[data-cap="r"]`);
  (u(xt, `pointerdown`, (e) => e.stopPropagation()),
    u(xt, `pointerup`, (e) => e.stopPropagation()),
    u(xt, `click`, (e) => {
      ((U === `hold` || U === `dive`) &&
        G >= 0 &&
        s &&
        xt.style.opacity !== `0`) ||
        e.preventDefault();
    }));
  let St = (e) => {
    try {
      return new URL(b[e].url, location.origin).pathname;
    } catch {
      return `/works/`;
    }
  };
  function Ct(e, t, n) {
    if (((Ke = performance.now() / 1e3), U === `hold` || U === `dive`)) {
      mt();
      return;
    }
    let r = yt(e, t);
    r >= 0 && pt(r, !0);
  }
  (u(window, `keydown`, (e) => {
    e.key === `Escape` && mt();
  }),
    u(document, `pointerdown`, (e) => {
      h.contains(e.target) || (U !== `hold` && U !== `dive`) || mt();
    }));
  let wt = new e.Quaternion(),
    Tt = new e.Vector3(0, 1, 0),
    Et = new e.Vector3(1, 0, 0);
  function Dt(e, t) {
    (wt.setFromAxisAngle(Tt, e),
      O.quaternion.premultiply(wt),
      wt.setFromAxisAngle(Et, t),
      O.quaternion.premultiply(wt));
  }
  let Ot = performance.now(),
    Q = { sum: 0, n: 0, fast: 0, cap: se };
  function kt(e, t) {
    (t && (Q.cap = Math.min(Q.cap, S - 0.01)),
      (Q.fast = 0),
      Math.abs(e - S) < 0.01 || ((S = e), T.setPixelRatio(S), Re()));
  }
  let At = 0,
    jt = 0,
    $ = { n: 0, t: 0, v: 0 };
  function Mt() {
    !c &&
      Ve &&
      !document.hidden &&
      !At &&
      ((jt = performance.now()), (At = requestAnimationFrame(Nt)));
  }
  function Nt(t) {
    if (c || !Ve || document.hidden) {
      At = 0;
      return;
    }
    At = requestAnimationFrame(Nt);
    let n = Math.min(0.05, (t - jt) / 1e3);
    jt = t;
    let r = t / 1e3;
    if (((W += n), tt.copy(O.quaternion), U === `orbit`)) {
      let e = !Z && r - Ke > 2.5;
      if (
        (Z ||
          (Dt(
            (re ? 0.25 : 1) * et.x * n + q.x * n,
            (re ? 0 : 0.05 * Math.sin(r * 0.21)) * n + q.y * n,
          ),
          q.multiplyScalar(Math.exp(-2.2 * n))),
        (Ue = j),
        e && !re && !ie)
      ) {
        if (((qe += n), qe > (Je === 0 ? 8 : 7))) {
          ((qe = 0), Je++);
          let e = A[Ye++ % oe];
          Je % 3 == 0 ? pt(lt(e), !1) : ht(lt(e));
        }
      } else qe = 0;
      if (!y && vt && !Z) {
        let e = yt(vt.x, vt.y);
        (e !== K && ((K = e), v(e >= 0 ? ut(k[e].work) : ``, ``)),
          h.classList.toggle(`is-hover`, e >= 0));
      } else
        K !== -1 &&
          !vt &&
          ((K = -1), v(``, ``), h.classList.remove(`is-hover`));
    } else if (U === `steer`)
      (W < 1.2
        ? O.quaternion.slerpQuaternions(Qe, $e, V(W / 1.2))
        : Dt(et.x * n * Math.min(1, (W - 1.2) / 1.2), 0),
        (Ue = j),
        W > 3 && (U = `orbit`));
    else if (U === `dive`) {
      let e = Math.min(1, W / 2.3);
      (O.quaternion.slerpQuaternions(Qe, $e, V(Math.min(1, e * 1.6))),
        (H = Y + (rt - Y) * V(Math.max(0, (e - 0.18) / 0.82))),
        (X = V(Math.max(0, (e - 0.18) / 0.82))),
        (We = 0),
        e >= 1 &&
          ((U = `hold`),
          (W = 0),
          h.classList.add(`is-open`),
          v(ut(k[G].work, !0), s ? `↳ View project` : ``)));
    } else if (U === `hold`)
      ((H = rt + 0.004 * Math.sin(r * 0.8)), (X = 1), !Ge && W > 2.6 && mt());
    else if (U === `pull`) {
      let e = Math.min(1, W / 2);
      ((H = Y + (j - Y) * V(e)),
        (X = 1 - V(e)),
        Dt(et.x * n * V(e), 0),
        e >= 1 &&
          ((U = `orbit`),
          (G = -1),
          (N.uDive.value = -1),
          v(``, ``),
          (qe = 0),
          P.pause()));
    }
    if (U === `orbit` || U === `steer`) {
      let e = 2.2;
      ((We += (e * e * (Ue - H) - 2 * e * We) * n), (H += We * n));
    }
    (D.position.set(0, 0, H), D.lookAt(0, 0, 0));
    let i = +((U === `hold` || U === `dive`) && X > 0.7);
    (P.readyState < 2
      ? (it += (0 - it) * (1 - Math.exp(-n * 8)))
      : (it += (i - it) * (1 - Math.exp(-n * (i ? 4.5 : 6)))),
      (N.uVidMix.value = it),
      (N.uFlat.value = V(Math.min(1, X * 1.15))),
      (N.uFeather.value = 0),
      (F.uVid.value = 0));
    let o = Math.min(z.x, I - z.x, z.y, L - z.y) * 0.98;
    (F.uFilm.value.set(Math.min(R * 0.62, o * 0.86), o),
      (Ze = X),
      (N.uDiveK.value = Ze),
      (Xe +=
        ((U === `orbit` || U === `steer`) && K >= 0 ? 1 - Xe : -Xe) *
        (1 - Math.exp(-n * 8))),
      (N.uHover.value = K),
      (N.uHoverK.value = Xe));
    let l = tt.clone().invert().premultiply(O.quaternion),
      u = 2 * Math.acos(Math.min(1, Math.abs(l.w))),
      d = new e.Vector3(l.x, l.y, l.z);
    if (d.lengthSq() > 1e-12 && u > 1e-6) {
      d.normalize();
      let t = d.multiplyScalar(u).cross(new e.Vector3(0, 0, 1.03)),
        n = B / (2 * Math.max(0.2, H - 1.03) * ce);
      J.lerp(
        new e.Vector2((-t.x * n) / I, (-t.y * n) / L).multiplyScalar(
          re ? 0 : 2.2,
        ),
        0.35,
      );
    } else J.multiplyScalar(0.6);
    (J.clampLength(0, 0.045), F.uVel.value.copy(J));
    let f =
      (U === `dive` || U === `pull`) && D.userData.lastZ
        ? Math.abs(H - D.userData.lastZ) / Math.max(0.3, H - 1)
        : 0;
    ((D.userData.lastZ = H),
      (nt += (Math.min(0.12, f * 1.6) - nt) * 0.3),
      (F.uZoom.value = re ? 0 : nt));
    let p = Math.hypot(J.x * I, J.y * L),
      m =
        (U === `orbit` || U === `steer`) &&
        X < 0.001 &&
        p < 1 &&
        nt < 0.002 &&
        R * 0.53 <= F.uFilm.value.x;
    if (
      (m
        ? (T.setRenderTarget(null), T.render(E, D))
        : (T.setRenderTarget(Me),
          T.render(E, D),
          T.setRenderTarget(null),
          T.render(Fe, Ie)),
      t - Ot > 4e3 && ((Q.sum += n), Q.n++),
      Q.n >= 90)
    ) {
      let e = (Q.sum / Q.n) * 1e3;
      ((Q.sum = 0),
        (Q.n = 0),
        e > 20.5 && S > 1
          ? kt(Math.max(1, S - 0.25), !0)
          : e < 17.6 && S < Q.cap
            ? (Q.fast++, Q.fast >= 4 && kt(Math.min(Q.cap, S + 0.25), !1))
            : (Q.fast = 0));
    }
    ($.n++,
      t - $.t > 1e3 &&
        (($.v = Math.round(($.n * 1e3) / (t - $.t))),
        ($.n = 0),
        ($.t = t),
        a &&
          (window.__expertiseGlobe = {
            dpr: S,
            direct: m,
            camZ: +H.toFixed(2),
            D: +j.toFixed(2),
            gd: Math.round(R),
            canvas: [Math.round(I), Math.round(L)],
            filmK: +X.toFixed(2),
            fps: $.v,
            tiles: De,
            works: oe,
            state: U,
            dive: G >= 0 ? b[k[G].work].slug : null,
            video: it > 0.5,
            hover: K >= 0 ? b[k[K].work].slug : null,
          })));
  }
  return (
    a &&
      ((window.__expertiseGlobeDive = (e) =>
        pt(lt(b.findIndex((t) => t.slug === e)), !0)),
      (window.__expertiseGlobePull = () => mt()),
      (window.__expertiseGlobeQ = () =>
        O.quaternion.toArray().map((e) => +e.toFixed(5))),
      (window.__expertiseGlobePick = (e, t) => yt(e, t))),
    t.querySelectorAll(`.eg-fallback video`).forEach((e) => {
      (e.pause(),
        e.removeAttribute(`src`),
        e.removeAttribute(`data-src`),
        e.load());
    }),
    t.querySelectorAll(`.eg-fallback`).forEach((e) => e.remove()),
    Mt(),
    function () {
      c ||
        ((c = !0),
        cancelAnimationFrame(At),
        (At = 0),
        l.abort(),
        He.disconnect(),
        Be.disconnect(),
        P.pause(),
        P.removeAttribute(`src`),
        P.load(),
        M.dispose(),
        ke.dispose(),
        je.geometry.dispose(),
        je.material.dispose(),
        Fe.traverse((e) => {
          (e.geometry && e.geometry.dispose(),
            e.material && e.material.dispose());
        }),
        x.dispose(),
        x.image && x.image.close && x.image.close(),
        Ne.dispose(),
        Pe.dispose(),
        Me.dispose(),
        T.dispose(),
        T.forceContextLoss(),
        m.remove(),
        d.classList.remove(`has-globe`),
        ne.forEach((e) => e.classList.remove(`is-focus`)),
        p && p.classList.remove(`has-focus`));
    }
  );
}
export { t as mount };

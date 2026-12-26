(function () {
  var PERIOD = 200;
  function noise() { return window.GL && window.GL.noise && window.GL.noise.mesh ? window.GL.noise : null; }
  function wrap() {
    try {
      var n = noise(); if (!n) return;
      var u = n.mesh.material.uniforms.uTime;
      if (u.value >= PERIOD) u.value = u.value % PERIOD;
    } catch (e) {}
  }
  setInterval(wrap, 1000);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) return;
    try { var n = noise(); if (n) n.lastTime = performance.now(); } catch (e) {}
    wrap();
  });
})();

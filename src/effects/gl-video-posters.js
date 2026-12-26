(function () {
  if (window.__glVideoPlayRetry) return;
  window.__glVideoPlayRetry = true;
  var P = HTMLMediaElement.prototype, play = P.play, pause = P.pause;
  function card(el) { return el && el.classList && el.classList.contains('works-card-video'); }
  function retry(el) {
    if (el.__glRetry) return;
    el.__glRetry = true;
    var go = function () {
      el.removeEventListener('canplay', go);
      el.removeEventListener('loadeddata', go);
      el.__glRetry = false;
      if (el.__glWant && el.paused) {
        var p = play.call(el);
        if (p && p.catch) p.catch(function () {});
      }
    };
    el.addEventListener('canplay', go);
    el.addEventListener('loadeddata', go);
    if (el.readyState >= 2) go();
  }
  P.play = function () {
    if (!card(this)) return play.apply(this, arguments);
    var el = this;
    el.__glWant = true;
    var p = play.apply(el, arguments);
    if (!p || !p.catch) return p;
    return p.catch(function (e) {
      if (el.__glWant && (!e || e.name !== 'NotAllowedError')) retry(el);
    });
  };
  P.pause = function () {
    if (card(this)) this.__glWant = false;
    return pause.apply(this, arguments);
  };

  // 2026-11-30 (Daniel, iPhone: "fast scrolling, no films loaded, not even poster frames"): below 1200 px the
  // cards are DOM videos one screen high, and vanilla-lazyload set poster + src only 300 px before a card.
  // Now every card gets its poster (~50 KB webp, fetched early with low priority), and once the loader is gone
  // each film starts loading 1.5 screens ahead.
  // A video handled here is marked like lazyload marks it (data-ll-status="loaded"), so lazyload skips it.
  var MOBILE = window.matchMedia('(max-width: 1199px)');
  var io = null;
  function ahead(v) {
    if (v.getAttribute('data-ll-status') || !v.dataset.src) return;
    v.setAttribute('data-ll-status', 'loaded');
    v.classList.add('entered', 'loaded');
    v.preload = 'auto';
    v.src = v.dataset.src;
    try { v.load(); } catch (e) {}
  }
  function prime() {
    if (!MOBILE.matches) return;
    var vids = document.querySelectorAll('video.works-card-video[data-src]');
    if (!vids.length) return;
    if (!io && window.IntersectionObserver) {
      io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); ahead(e.target); } });
      }, { rootMargin: '150% 0px 150% 0px' });
    }
    for (var i = 0; i < vids.length; i++) {
      var v = vids[i];
      if (v.__glPrimed) continue;
      v.__glPrimed = true;
      if (v.dataset.poster && !v.getAttribute('poster')) v.setAttribute('poster', v.dataset.poster);
      if (io) io.observe(v);
    }
  }
  // only after the site's loader is gone: on a slow phone connection two films loading at the start held the
  // loader (and the page's own files) back by several seconds. Posters are fetched early but with low priority.
  function loaderGone() {
    var l = document.querySelector('.loader');
    if (!l) return true;
    var cs = getComputedStyle(l);
    return cs.visibility === 'hidden' || +cs.opacity === 0;
  }
  function warmPosters() {
    if (!MOBILE.matches) return;
    var vids = document.querySelectorAll('video.works-card-video[data-poster]');
    for (var i = 0; i < vids.length; i++) {
      var im = new Image();
      try { im.fetchPriority = 'low'; } catch (e) {}
      im.src = vids[i].dataset.poster;
    }
  }
  function watch() {
    var started = false;
    var go = function () {
      if (started) return;
      started = true;
      prime();
      var wrap = document.querySelector('[data-taxi]');
      // a page change (Taxi) brings new cards
      if (wrap && window.MutationObserver) new MutationObserver(function () { prime(); }).observe(wrap, { childList: true });
    };
    warmPosters();
    if (loaderGone()) return go();
    var l = document.querySelector('.loader');
    var mo = window.MutationObserver && new MutationObserver(function () { if (loaderGone()) { mo.disconnect(); setTimeout(go, 300); } });
    if (mo) mo.observe(l, { attributes: true, attributeFilter: ['style', 'class'] });
    setTimeout(go, 15000); // fallback
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
})();

/* Sleeping rhino card: the illustration taken apart into layers (rhino + straps + rope, clouds, birds, "zzz").
   The rhino sways gently on its rope, the Z's float in one by one, clouds and birds drift. */
(function () {
  'use strict';
  var DIR = 'assets/rhino/', CW = 4101, CH = 3679;
  var META = {"asm":[1242,0,1875,2870],"z_top":[1460,1588,85,85],"z_mid":[1552,1661,73,79],"z_small":[1491,1784,73,68],"birds":[436,621,965,2137],"marks":[964,450,2931,2376],"clouds":[0,0,4101,3679]};
  var NAMES = ['clouds', 'birds', 'marks', 'asm', 'z_small', 'z_mid', 'z_top'];
  var PIVOT = [3700, -1400];                 /* where the rope is tied (above the picture) */
  var SWAY = 1.9, PERIOD = 3.6;              /* degrees, seconds */
  var Z = { z_small: [.5, 1.7], z_mid: [2.3, 1.7], z_top: [4.1, 1.7] }, ZCYCLE = 9.4, ZFADE = [7.4, 8.2];
  var PI = Math.PI;
  function ease(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return 1 - Math.pow(1 - x, 3); }
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }

  function Player(host) {
    var cv = document.createElement('canvas'); cv.className = 'rh-cv'; host.appendChild(cv);
    var ctx = cv.getContext('2d'), imgs = null, k = 1, raf = 0, t = 0, prev = 0, running = false;
    function size() {
      var w = host.clientWidth || 1, d = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(w * d); cv.height = Math.round(w * CH / CW * d); k = cv.width / CW;
    }
    function draw(n, a, e, sc, tx, ty, rotDeg, around) {
      /* a = alpha; transform order: rotate about `around`, then translate; sc scales about the layer's own centre */
      var m = META[n]; ctx.globalAlpha = a;
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.translate(tx, ty);
      if (rotDeg) { ctx.translate(around[0], around[1]); ctx.rotate(rotDeg * PI / 180); ctx.translate(-around[0], -around[1]); }
      if (sc !== 1) { var cx = m[0] + m[2] / 2, cy = m[1] + m[3] / 2; ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.translate(-cx, -cy); }
      ctx.drawImage(imgs[n], m[0], m[1], m[2], m[3]);
    }
    function paint(tt) {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
      var th = SWAY * Math.sin(2 * PI * tt / PERIOD), vel = Math.abs(Math.cos(2 * PI * tt / PERIOD));
      draw('clouds', 1, 0, 1, 36 * Math.sin(2 * PI * tt / 21), 0, 0);
      draw('birds', 1, 0, 1, 0, 14 * Math.sin(2 * PI * tt / 8), 0);
      draw('marks', Math.pow(vel, 3), 0, 1, 0, 0, th, PIVOT);
      draw('asm', 1, 0, 1, 0, 0, th, PIVOT);
      var c = tt % ZCYCLE, fade = 1 - clamp((c - ZFADE[0]) / (ZFADE[1] - ZFADE[0]));
      var i = 0;
      ['z_small', 'z_mid', 'z_top'].forEach(function (n) {
        var z = Z[n], p = ease((c - z[0]) / z[1]), a = p * fade;
        if (a > .003) {
          var bob = -10 * Math.sin(2 * PI * (tt + i * 1.1) / 3.4), rise = (1 - p) * 70;
          draw(n, a, 0, .55 + .45 * p, 0, bob + rise, th * .6, PIVOT);
        }
        i++;
      });
      ctx.globalAlpha = 1;
    }
    function frame(now) {
      if (!running) return;
      t += Math.min(.1, (now - prev) / 1000); prev = now; paint(t);
      raf = requestAnimationFrame(frame);
    }
    this.load = function () {
      var out = {}, left = NAMES.length;
      return new Promise(function (res) {
        NAMES.forEach(function (n) { var im = new Image(); im.decoding = 'async'; im.onload = im.onerror = function () { out[n] = im; if (--left === 0) { imgs = out; res(); } }; im.src = DIR + n + '.webp?v=2'; });
      });
    };
    this.start = function () { size(); host.classList.add('on'); if (running) return; running = true; prev = performance.now(); raf = requestAnimationFrame(frame); };
    this.pause = function () { running = false; cancelAnimationFrame(raf); };
    if ('ResizeObserver' in window) new ResizeObserver(function () { if (imgs) { size(); paint(t); } }).observe(host);
  }

  function initCard() {
    var card = document.querySelector('[data-anim="rhino"]'); if (!card) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var media = card.querySelector('.card__media'), fall = media.querySelector('img');
    var host = document.createElement('div'); host.className = 'rh-host'; media.insertBefore(host, media.firstChild);
    var pl = new Player(host), ready = false, visible = false, mounted = false;
    function sync() {
      if (!ready) return;
      if (visible) { if (!mounted) { mounted = true; if (fall) setTimeout(function () { fall.classList.add('off'); }, 60); } pl.start(); } else pl.pause();
    }
    function load() { pl.load().then(function () { ready = true; sync(); }); }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { o.disconnect(); load(); } }, { rootMargin: '900px 0px' }).observe(card);
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; sync(); }, { threshold: .3 }).observe(media);
    } else { visible = true; load(); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initCard); else initCard();
})();

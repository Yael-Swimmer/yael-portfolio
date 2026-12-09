/* Sleeping rhino spread: the rhino (with its rope and straps), the "Z"s and the little motion marks are lifted off the
   infographic page and animated in place - the rhino sways on its rope, the Z's float in one by one. Works in the card and the lightbox. */
(function () {
  'use strict';
  var DIR = 'assets/rhino/', CW = 2370, CH = 2289;
  var CROP = [330, 400, 1810, 1480];            /* the part of the mock-up that is shown (the book, with a little margin) */
  var PAGE = [526, 541, 1479, 1203];            /* the printed page inside the mock-up: layers are clipped to it */
  var META = {"asm":[989,537,612,920],"marks":[901,654,972,787],"z_top":[1063,1024,35,35],"z_mid":[1093,1048,32,34],"z_small":[1072,1088,32,31]};
  var NAMES = ['page', 'marks', 'asm', 'z_small', 'z_mid', 'z_top'];
  var PIVOT = [1586, 541];                      /* where the rope leaves the top of the page */
  var SWAY = 5, PERIOD = 3;                 /* degrees, seconds */
  var Z = { z_small: [.6, 1.7], z_mid: [2.4, 1.7], z_top: [4.2, 1.7] }, ZCYCLE = 9.6, ZFADE = [7.6, 8.4];
  var PI = Math.PI;
  function ease(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return 1 - Math.pow(1 - x, 3); }
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }

  function Player(host) {
    var cv = document.createElement('canvas'); cv.className = 'rh-cv'; host.appendChild(cv);
    var ctx = cv.getContext('2d'), imgs = null, k = 1, raf = 0, t = 0, prev = 0, running = false;
    function size() {
      var w = host.clientWidth || 1, d = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(w * d); cv.height = Math.round(w * CROP[3] / CROP[2] * d); k = cv.width / CROP[2];
    }
    function layer(n, a, sc, ty, rotDeg) {
      var m = META[n]; ctx.save();
      ctx.setTransform(k, 0, 0, k, -CROP[0] * k, -CROP[1] * k);
      ctx.beginPath(); ctx.rect(PAGE[0], PAGE[1], PAGE[2], PAGE[3]); ctx.clip();
      ctx.globalAlpha = a;
      ctx.translate(0, ty);
      if (rotDeg) { ctx.translate(PIVOT[0], PIVOT[1]); ctx.rotate(rotDeg * PI / 180); ctx.translate(-PIVOT[0], -PIVOT[1]); }
      if (sc !== 1) { var cx = m[0] + m[2] / 2, cy = m[1] + m[3] / 2; ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.translate(-cx, -cy); }
      ctx.drawImage(imgs[n], m[0], m[1], m[2], m[3]);
      ctx.restore();
    }
    function paint(tt) {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.setTransform(k, 0, 0, k, -CROP[0] * k, -CROP[1] * k); ctx.drawImage(imgs.page, 0, 0, CW, CH);
      var th = SWAY * Math.sin(2 * PI * tt / PERIOD), vel = Math.abs(Math.cos(2 * PI * tt / PERIOD));
      layer('marks', Math.pow(vel, 3), 1, 0, th);
      layer('asm', 1, 1, 0, th);
      var c = tt % ZCYCLE, fade = 1 - clamp((c - ZFADE[0]) / (ZFADE[1] - ZFADE[0])), i = 0;
      ['z_small', 'z_mid', 'z_top'].forEach(function (n) {
        var z = Z[n], p = ease((c - z[0]) / z[1]), a = p * fade;
        if (a > .003) layer(n, a, 1.6 * (.4 + .6 * p), -9 * Math.sin(2 * PI * (tt + i * 1.1) / 3.4) + (1 - p) * 55, th * .6);
        i++;
      });
    }
    function frame(now) {
      if (!running) return;
      t += Math.min(.1, (now - prev) / 1000); prev = now;
      try { paint(t); } catch (e) { running = false; return; }
      raf = requestAnimationFrame(frame);
    }
    this.load = function () {
      if (imgs) return Promise.resolve();
      var out = {}, left = NAMES.length;
      return new Promise(function (res) {
        NAMES.forEach(function (n) { var im = new Image(); im.decoding = 'async'; im.onload = im.onerror = function () { out[n] = im; if (--left === 0) { var ok = NAMES.every(function (k) { return out[k].naturalWidth > 0; }); if (ok) { imgs = out; res(); } } }; im.src = DIR + n + '.webp?v=5'; });
      });
    };
    this.start = function () { size(); host.classList.add('on'); if (running) return; running = true; prev = performance.now(); raf = requestAnimationFrame(frame); };
    this.pause = function () { running = false; cancelAnimationFrame(raf); };
    this.restart = function () { t = 0; };
    this.fit = function () { if (imgs) { size(); paint(t); } };
    if ('ResizeObserver' in window) new ResizeObserver(function () { if (imgs) { size(); paint(t); } }).observe(host);
  }
  window.RhinoAnim = { Player: Player };

  function initCard() {
    var card = document.querySelector('[data-anim="rhino"]'); if (!card) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var media = card.querySelector('.card__media'), fall = media.querySelector('img');
    var host = document.createElement('div'); host.className = 'rh-host'; media.insertBefore(host, media.firstChild);
    var pl = new Player(host), ready = false, visible = false, mounted = false;
    function sync() {
      if (!ready) return;
      if (visible) { if (!mounted) { mounted = true; if (fall) setTimeout(function () { fall.classList.add('off'); }, 80); } pl.start(); } else pl.pause();
    }
    function load() { pl.load().then(function () { ready = true; sync(); }); }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { o.disconnect(); load(); } }, { rootMargin: '900px 0px' }).observe(card);
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; sync(); }, { threshold: .3 }).observe(media);
    } else { visible = true; load(); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initCard); else initCard();
})();

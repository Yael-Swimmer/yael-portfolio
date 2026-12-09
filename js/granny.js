/* Survivor Grandma card: the paper-cutout illustration taken apart into pieces and animated like stop-motion
   (12 fps): pieces pop in, the glasses appear suddenly, the hoop drops from above and keeps spinning round her waist. */
(function () {
  'use strict';
  var DIR = 'assets/granny/', CW = 1138, CH = 1054, OX = 813, OY = 192;
  var META = {"hoop_back":[487,449,535,158],"skirt":[540,469,393,338],"footL":[471,794,159,174],"footR":[800,770,161,181],"blouse":[521,198,456,307],"handL":[475,205,116,121],"handR":[920,120,94,121],"head":[626,86,195,219],"scarf":[643,230,167,180],"glasses":[629,147,123,83],"hoop_front":[470,465,568,191],"sh_hoop":[460,448,609,284],"sh_skirt":[507,479,557,404],"sh_blouse":[514,197,480,294],"sh_handL":[463,65,123,256],"sh_handR":[918,104,101,136],"sh_head":[626,71,207,251],"sh_footL":[415,782,290,101],"sh_footR":[728,771,341,112],"sh_hoopskirt":[561,486,365,311]};
  var SHAD = ['sh_hoop', 'sh_skirt', 'sh_blouse', 'sh_handL', 'sh_handR', 'sh_head', 'sh_footL', 'sh_footR'];
  var SHOF = { sh_hoop: 'hoop_front', sh_skirt: 'skirt', sh_blouse: 'blouse', sh_handL: 'handL', sh_handR: 'handR', sh_head: 'head', sh_footL: 'footL', sh_footR: 'footR', sh_hoopskirt: 'hoop_front' };
  var ORDER = SHAD.concat(['hoop_back', 'skirt', 'sh_hoopskirt', 'footL', 'footR', 'blouse', 'handL', 'handR', 'head', 'scarf', 'glasses', 'hoop_front']);
  var PARENT = { skirt: 'root', footL: 'root', footR: 'root', blouse: 'root', handL: 'blouse', handR: 'blouse', head: 'blouse', scarf: 'blouse', glasses: 'head', hoop_back: 'hoop', hoop_front: 'hoop' };
  function pv(x, y) { return [x - OX, y - OY]; }
  var PIV = { skirt: pv(1565, 690), footL: pv(1395, 990), footR: pv(1667, 985), blouse: pv(1565, 690), handL: pv(1365, 478), handR: pv(1775, 400), head: pv(1520, 500), scarf: pv(1550, 520), glasses: pv(1500, 378), hoop: pv(1560, 745) };
  var T0 = -0.25;
  var ENTER = { skirt: .40, footL: .62, footR: .76, blouse: 1.0, handL: 1.3, handR: 1.42, head: 1.75, scarf: 2.0, glasses: 2.95 };
  Object.keys(ENTER).forEach(function (k) { ENTER[k] += T0; });
  var HOOP_T0 = 3.55 + T0, SPIN_T0 = 4.35 + T0, A = 72, PERIOD = .78;
  var FALL = [-900, -620, -380, -190, -60, 22, -8, 10, 0], FALLROT = [-12, 9, -7, 5, -4, 3, -2, 1, 0];
  var SEQ = [[.5, -9, -70], [1.14, 5, 10], [.95, -3, -4], [1.03, 1, 2], [1, 0, 0]];
  var SEQG = [[1.9, -14, -60], [.8, 9, 20], [1.25, -6, -8], [.95, 4, 4], [1.05, -2, 0], [1, 0, 0]];
  var PI = Math.PI;
  function ease(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function rng(name, f) {
    var h = 2166136261; for (var i = 0; i < name.length; i++) { h ^= name.charCodeAt(i); h = Math.imul(h, 16777619); }
    var a = (h ^ Math.imul(f + 1, 2654435761)) >>> 0;
    return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  /* 2x3 affine matrices as [a,b,c,d,e,f] */
  function mul(m, n) { return [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]]; }
  function tr(x, y) { return [1, 0, 0, 1, x, y]; }
  function rot(deg, cx, cy, sc, sy) {
    var a = deg * PI / 180, c = Math.cos(a), s = Math.sin(a);
    return mul(mul(mul(tr(cx, cy), [c, s, -s, c, 0, 0]), [sc, 0, 0, sc * sy, 0, 0]), tr(-cx, -cy));
  }
  function local(name, t, f) {
    var r = rng(name, f), jx = (r() * 2 - 1) * 1.6, jy = (r() * 2 - 1) * 1.6, jr = (r() * 2 - 1) * .7;
    var vis = true, tx = 0, ty = 0, rt = 0, sc = 1, sy = 1;
    if (ENTER[name] !== undefined) {
      if (t < ENTER[name]) vis = false;
      else { var k = Math.floor((t - ENTER[name]) * 12), q = (name === 'glasses' ? SEQG : SEQ)[Math.min(k, (name === 'glasses' ? SEQG : SEQ).length - 1)]; sc = q[0]; rt = q[1]; ty = q[2]; }
    }
    var spinning = t >= SPIN_T0, ph = 2 * PI * (t - SPIN_T0) / PERIOD, kk = spinning ? ease((t - SPIN_T0) / .5) : 0;
    if (name === 'hoop_back' || name === 'hoop_front') {
      if (t < HOOP_T0) vis = false;
      else {
        var i = Math.floor((t - HOOP_T0) * 12);
        if (i < FALL.length) { ty = FALL[i]; rt = FALLROT[i]; }
        else { tx = A * kk * Math.cos(ph); ty = 7 * kk * Math.sin(ph); rt = 4.5 * kk * Math.sin(ph + .6); sc = 1 + .012 * kk * Math.sin(ph); sy = 1 + .11 * kk * Math.sin(ph + 1.4); }
      }
    }
    if (spinning) {
      if (name === 'skirt') { tx += -A * .30 * kk * Math.cos(ph + .5); rt += 1.6 * kk * Math.sin(ph); }
      if (name === 'blouse') { tx += -A * .13 * kk * Math.cos(ph + .9); rt += 1.2 * kk * Math.sin(ph + 1); }
      if (name === 'head') { rt += 2.6 * Math.sin(2 * PI * 1.25 * t); ty += 2.5 * Math.sin(2 * PI * 2.5 * t); }
      if (name === 'footL') rt += .7 * Math.sin(2 * PI * 1.3 * t);
      if (name === 'footR') rt += .7 * Math.sin(2 * PI * 1.3 * t + PI);
    }
    if ((name === 'handL' || name === 'handR') && t >= ENTER[name] + .4) {
      rt += (t < SPIN_T0 ? 1.2 : 2.2) * Math.sin(2 * PI * 1.7 * t + (name === 'handL' ? 0 : PI));
    }
    if (name === 'glasses' && t >= ENTER.glasses + .6) rt += .8 * Math.sin(2 * PI * 5 * t);
    return { tx: tx + jx, ty: ty + jy, rot: rt + jr, sc: sc, sy: sy, vis: vis };
  }
  function world(name, t, f) {
    var base = name.indexOf('hoop') === 0 ? 'hoop' : name, lc = local(name, t, f);
    var p = PIV[base], M = mul(tr(lc.tx, lc.ty), rot(lc.rot, p[0], p[1], lc.sc, lc.sy)), par = PARENT[name];
    if (!par || par === 'root') return { m: M, vis: lc.vis };
    var w = world(par, t, f);
    return { m: mul(w.m, M), vis: lc.vis && (par === 'hoop' ? true : w.vis) };
  }

  function Player(host) {
    var cv = document.createElement('canvas'); cv.className = 'gr-cv'; host.appendChild(cv);
    var ctx = cv.getContext('2d'), tcv = document.createElement('canvas'), tx = tcv.getContext('2d'), imgs = null, k = 1, last = -1, raf = 0, t = 0, prev = 0, running = false;
    function size() {
      var w = host.clientWidth || 1, d = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = tcv.width = Math.round(w * d); cv.height = tcv.height = Math.round(w * CH / CW * d); k = cv.width / CW; last = -1;
    }
    function paint(f) {
      var tt = f / 12 + .0001;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.drawImage(imgs.plate, 0, 0, cv.width, cv.height);
      for (var i = 0; i < ORDER.length; i++) {
        var n = ORDER[i], src = SHOF[n] || n, isH = src.indexOf('hoop') === 0;
        var w = world(src, tt, f), vis = isH ? local(src, tt, f).vis : w.vis;
        if (!vis) continue;
        var m = w.m, g = META[n];
        if (n === 'sh_hoopskirt') {       /* hoop's shadow on the skirt: follows the hoop, clipped to the skirt */
          var ws = world('skirt', tt, f); if (!ws.vis) continue;
          tx.setTransform(1, 0, 0, 1, 0, 0); tx.globalCompositeOperation = 'source-over'; tx.clearRect(0, 0, tcv.width, tcv.height);
          tx.setTransform(k * m[0], k * m[1], k * m[2], k * m[3], k * m[4], k * m[5]); tx.drawImage(imgs[n], g[0], g[1], g[2], g[3]);
          var gs = META.skirt, mm = ws.m; tx.globalCompositeOperation = 'destination-in';
          tx.setTransform(k * mm[0], k * mm[1], k * mm[2], k * mm[3], k * mm[4], k * mm[5]); tx.drawImage(imgs.skirt, gs[0], gs[1], gs[2], gs[3]);
          ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(tcv, 0, 0); continue;
        }
        ctx.setTransform(k * m[0], k * m[1], k * m[2], k * m[3], k * m[4], k * m[5]);
        ctx.drawImage(imgs[n], g[0], g[1], g[2], g[3]);
      }
    }
    function frame(now) {
      if (!running) return;
      t += Math.min(.1, (now - prev) / 1000); prev = now;
      var f = Math.floor(t * 12);
      if (f !== last) { last = f; paint(f); }
      raf = requestAnimationFrame(frame);
    }
    this.load = function () {
      var names = ['plate'].concat(ORDER.filter(function (n, i, a) { return a.indexOf(n) === i; })), out = {}, left = names.length;
      return new Promise(function (res) {
        names.forEach(function (n) { var im = new Image(); im.decoding = 'async'; im.onload = im.onerror = function () { out[n] = im; if (--left === 0) { imgs = out; res(); } }; im.src = DIR + n + '.webp?v=3'; });
      });
    };
    this.start = function () { size(); host.classList.add('on'); if (running) return; running = true; prev = performance.now(); raf = requestAnimationFrame(frame); };
    this.pause = function () { running = false; cancelAnimationFrame(raf); };
    if ('ResizeObserver' in window) new ResizeObserver(function () { if (imgs) { size(); paint(Math.max(0, last)); } }).observe(host);
  }

  function initCard() {
    var card = document.querySelector('[data-anim="granny"]'); if (!card) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var media = card.querySelector('.card__media'), fall = media.querySelector('img');
    var host = document.createElement('div'); host.className = 'gr-host'; media.insertBefore(host, media.firstChild);
    var pl = new Player(host), ready = false, visible = false, mounted = false;
    function sync() {
      if (!ready) return;
      if (visible) { if (!mounted) { mounted = true; if (fall) fall.classList.add('off'); } pl.start(); } else pl.pause();
    }
    function load() { pl.load().then(function () { ready = true; sync(); }); }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { o.disconnect(); load(); } }, { rootMargin: '900px 0px' }).observe(card);
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; sync(); }, { threshold: .35 }).observe(media);
    } else { visible = true; load(); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initCard); else initCard();
})();

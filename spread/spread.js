/* "Name change" spread — deterministic timeline: seek(t) paints the frame at time t (seconds). */
(function () {
  var D = window.SPREAD, W = D.W, H = D.H;
  var stage = document.getElementById('stage'), cam = document.getElementById('cam');
  var TOTAL = 10.2, K = .9;

  /* ---------- easings ---------- */
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var E = {
    lin: function (t) { return t; },
    outCubic: function (t) { return 1 - Math.pow(1 - t, 3); },
    outQuart: function (t) { return 1 - Math.pow(1 - t, 4); },
    inOut: function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
    outBack: function (t, s) { s = s || 1.70158; var c = t - 1; return 1 + (s + 1) * c * c * c + s * c * c; },
    outBounce: function (t) {
      var n = 7.5625, d = 2.75;
      if (t < 1 / d) return n * t * t;
      if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75;
      if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375;
      return n * (t -= 2.625 / d) * t + .984375;
    }
  };

  /* ---------- timeline: name, start, duration, effect, params ---------- */
  var TL = [
    ['ast_y',        .45, .70, 'spin',  { r: -200 }],
    ['title_y',      .70, .80, 'wipe',  { dir: 'r', dx: .02 }],
    ['title_w',      1.00, .90, 'pop',  { s0: .25, r0: -14 }],
    ['worker_caulk', 1.35, .90, 'slide', { dx: -.13, dy: .05, back: 1 }],
    ['worker_grind', 1.60, .80, 'slide', { dx: 0, dy: .07, back: 1 }],
    ['tag',          1.85, .80, 'drop',  { dy: -.12, r0: -18 }],
    ['painter',      2.05, .80, 'slide', { dx: .03, dy: -.16, back: 1 }],
    ['tag_deco',     2.45, .40, 'flick', {}],
    ['title_deco',   2.20, .45, 'flick', {}],
    ['tl_lines',     2.35, .45, 'wipe',  { dir: 'b' }],
    ['intro',        2.60, .90, 'wipe',  { dir: 'r' }],
    ['arrow_l',      3.00, .90, 'wipe',  { dir: 't' }],
    ['cup',          3.20, 1.00, 'slide', { dx: .16, dy: .02, back: 1, r0: 6 }],
    ['cup_spark',    4.00, .40, 'flick', {}],
    ['dunkin',       3.90, .50, 'slap',  { r0: -8, s0: 1.7 }],
    ['dunkin_txt',   4.20, .80, 'wipe',  { dir: 'r' }],
    ['google',       4.60, .75, 'slide', { dx: .12, dy: 0, back: 1 }],
    ['google_txt',   5.05, .85, 'wipe',  { dir: 'r' }],
    ['spiral',       5.30, .60, 'wipe',  { dir: 't' }],
    ['ast_b',        5.20, .85, 'spin',  { r: 240 }],
    ['why_txt',      5.60, .85, 'wipe',  { dir: 'r' }],
    /* left page */
    ['disc',         5.85, .75, 'pop',   { s0: 0, r0: 0 }],
    ['circle_line',  6.05, 1.00, 'conic', {}],
    ['pepsi',        6.25, 1.05, 'roll', { dx: -.10, dy: .12, r0: -160 }],
    ['pepsi_stickers', 6.95, .50, 'slap', { r0: 10, s0: 1.7 }],
    ['pepsi_txt',    7.25, .85, 'wipe',  { dir: 'r' }],
    ['kfc',          7.30, 1.00, 'drop', { dy: -.20, r0: 0, bounce: 1 }],
    ['kfc_arrow',    8.00, .55, 'wipe',  { dir: 't' }],
    ['kfc_sticker',  8.20, .50, 'slap',  { r0: -9, s0: 1.7 }],
    ['kfc_txt',      8.50, .85, 'wipe',  { dir: 'r' }],
    ['imac',         7.85, .70, 'pop',   { s0: .3, r0: 6 }],
    ['imac_txt',     8.45, .80, 'wipe',  { dir: 'r' }],
    ['apple_sticker', 8.75, .50, 'slap', { r0: 8, s0: 1.7 }],
    ['jeans',        8.65, .85, 'slide', { dx: -.12, dy: .04, back: 1, r0: -8 }],
    ['jeans_deco',   9.25, .40, 'flick', {}],
    ['ast_l',        9.05, .70, 'spin',  { r: -200 }],
    ['nike_arrow',   9.35, .55, 'wipe',  { dir: 't' }],
    ['nike_sticker', 9.55, .50, 'slap',  { r0: -7, s0: 1.7 }],
    ['nike_txt',     9.80, .80, 'wipe',  { dir: 'r' }],
    ['another_txt',  9.95, .85, 'wipe',  { dir: 'r' }],
    ['sparkle_r',    10.25, .40, 'flick', {}],
    ['byline',       10.10, .60, 'fade', {}],
    ['footer',       10.40, .60, 'fade', {}]
  ];

  TL.forEach(function (r) { r[1] *= K; r[2] *= K; });

  /* ---------- build DOM ---------- */
  var nodes = {};
  Object.keys(D.el).sort(function (a, b) { return D.el[a].z - D.el[b].z; }).forEach(function (n) {
    var e = D.el[n], img = new Image();
    img.src = 'img/' + n + '.webp'; img.alt = ''; img.draggable = false; img.className = 'el';
    img.style.left = (e.x / W * 100) + '%'; img.style.top = (e.y / H * 100) + '%';
    img.style.width = (e.w / W * 100) + '%'; img.style.height = (e.h / H * 100) + '%';
    img.style.visibility = 'hidden';
    cam.appendChild(img); nodes[n] = img;
  });

  /* ---------- effects: return {o,tx,ty,s,r,clip,mask} for eased progress ---------- */
  var FX = {
    pop: function (p, a) { var k = E.outBack(p, 1.9); return { o: Math.min(1, p * 8), s: lerp(a.s0 == null ? .3 : a.s0, 1, k), r: (a.r0 || 0) * (1 - E.outCubic(p)) }; },
    spin: function (p, a) { var k = E.outBack(p, 1.5); return { o: Math.min(1, p * 6), s: k, r: a.r * (1 - E.outCubic(p)) }; },
    slap: function (p, a) { var k = E.outBack(p, 2.2); return { o: Math.min(1, p * 10), s: lerp(a.s0 || 1.6, 1, k), r: (a.r0 || 0) * (1 - E.outCubic(p)) }; },
    flick: function (p) { var k = E.outBack(p, 2.4); var blink = p < .35 ? (p % .12 < .06 ? .35 : 1) : 1; return { o: Math.min(1, p * 5) * blink, s: lerp(.5, 1, k) }; },
    fade: function (p) { return { o: E.outCubic(p) }; },
    slide: function (p, a) {
      var k = a.back ? E.outBack(p, 1.25) : E.outCubic(p);
      return { o: Math.min(1, p * 5), tx: (a.dx || 0) * (1 - k) * W, ty: (a.dy || 0) * (1 - k) * W, r: (a.r0 || 0) * (1 - E.outCubic(p)) };
    },
    roll: function (p, a) {
      var k = E.outBack(p, 1.1);
      return { o: Math.min(1, p * 6), tx: (a.dx || 0) * (1 - E.outCubic(p)) * W, ty: (a.dy || 0) * (1 - E.outCubic(p)) * W, r: a.r0 * (1 - E.outQuart(p)), s: lerp(.55, 1, k) };
    },
    drop: function (p, a) {
      var k = a.bounce ? E.outBounce(p) : E.outBack(p, 1.6);
      return { o: Math.min(1, p * 8), ty: (a.dy || 0) * (1 - k) * W, r: (a.r0 || 0) * (1 - E.outCubic(p)) };
    },
    wipe: function (p, a) {
      var k = E.inOut(p) * .15 + E.outCubic(p) * .85, c = (1 - k) * 100, ins;
      if (a.dir === 'r') ins = 'inset(0 0 0 ' + c + '%)';
      else if (a.dir === 'l') ins = 'inset(0 ' + c + '% 0 0)';
      else if (a.dir === 't') ins = 'inset(0 0 ' + c + '% 0)';
      else ins = 'inset(' + c + '% 0 0 0)';
      /* dir names say where the reveal STARTS: r = from right, l = from left, t = from top, b = from bottom */
      if (a.dir === 't') ins = 'inset(0 0 ' + c + '% 0)';
      if (a.dir === 'b') ins = 'inset(' + c + '% 0 0 0)';
      return { o: 1, clip: ins, tx: (a.dx || 0) * (1 - k) * W };
    },
    conic: function (p) {
      var k = E.inOut(p) * .3 + E.outCubic(p) * .7;
      return { o: 1, mask: k };
    }
  };

  var stageW = stage.clientWidth || 1600;
  function seek(t) {
    for (var i = 0; i < TL.length; i++) {
      var n = TL[i][0], t0 = TL[i][1], d = TL[i][2], fx = TL[i][3], a = TL[i][4], el = nodes[n];
      if (!el) continue;
      var raw = (t - t0) / d;
      if (raw <= 0) { el.style.visibility = 'hidden'; continue; }
      var p = clamp(raw, 0, 1), f = FX[fx](p, a), sc = stageW / W;
      el.style.visibility = 'visible';
      el.style.opacity = f.o == null ? 1 : f.o;
      el.style.transform = p >= 1 ? 'none' :
        'translate3d(' + ((f.tx || 0) * sc).toFixed(2) + 'px,' + ((f.ty || 0) * sc).toFixed(2) + 'px,0) rotate(' + (f.r || 0).toFixed(2) + 'deg) scale(' + (f.s == null ? 1 : f.s).toFixed(4) + ')';
      el.style.clipPath = f.clip || 'none';
      if (f.mask != null) {
        var m = f.mask >= 1 ? 'none' : 'conic-gradient(from 0deg at 50% 50%, #000 ' + (f.mask * 360).toFixed(1) + 'deg, transparent 0)';
        el.style.webkitMaskImage = m; el.style.maskImage = m;
      }
    }
    var c = clamp(t / TOTAL, 0, 1);
    cam.style.transform = 'scale(' + (1 + .035 * (1 - E.inOut(c))).toFixed(5) + ')';
  }

  /* ---------- playback ---------- */
  var raf = 0, t0 = 0, playing = false;
  function frame(now) {
    var t = (now - t0) / 1000;
    seek(t);
    if (t < TOTAL) raf = requestAnimationFrame(frame); else { playing = false; document.body.classList.add('done'); }
  }
  function play() {
    cancelAnimationFrame(raf); document.body.classList.remove('done');
    stageW = stage.clientWidth; playing = true; t0 = performance.now() + 250; raf = requestAnimationFrame(frame);
  }
  window.addEventListener('resize', function () { stageW = stage.clientWidth; });
  window.__seek = function (t) { cancelAnimationFrame(raf); stageW = stage.clientWidth; seek(t); };
  window.__total = TOTAL;
  var btn = document.getElementById('replay'); if (btn) btn.addEventListener('click', play);

  var bg = document.getElementById('bg'), pending = Object.keys(nodes).length + 1;
  function ready() { if (--pending === 0) { window.__ready = true; if (!/[?&]manual/.test(location.search)) play(); else seek(0); } }
  [bg].concat(Object.keys(nodes).map(function (n) { return nodes[n]; })).forEach(function (im) {
    if (im.complete && im.naturalWidth) ready(); else { im.addEventListener('load', ready); im.addEventListener('error', ready); }
  });
  seek(0);
})();

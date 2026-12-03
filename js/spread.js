/* Focus-page spread: layers rebuilt from the print file, animated on top of the magazine mock-up.
   Deterministic timeline: Mock.seek(t) paints the frame at time t (seconds). */
(function () {
  'use strict';
  var D = {"PW":1191,"PH":1574,"root":[4734,3206],"mL":[1.63795,0.00018,0.00018,1.63938,356.33287,328.92076],"mR":[1.68973,-0.00079,-0.00042,1.63195,2297.43848,332.54371],"el":{"title_y":["R",604,283,433,224,22,"title_y"],"title_w":["R",0,211,639,632,50,"title_w"],"title_deco":["R",257,177,730,610,118,"title_deco"],"ast_y":["R",88,202,76,76,29,"ast_y"],"ast_b":["R",957,1008,187,188,31,"ast_b"],"disc_R":["R",0,829,34,234,30,"disc"],"disc_L":["L",781,724,410,444,7,"disc"],"circle_line_R":["R",0,792,57,311,126,"circle_line"],"circle_line_L":["L",767,707,424,481,78,"circle_line"],"tl_lines":["R",0,232,73,100,141,"tl_lines"],"worker_caulk":["R",42,260,305,366,65,"worker_caulk"],"worker_grind":["R",429,126,322,167,93,"worker_grind"],"tag":["R",909,39,255,126,13,"tag"],"painter":["R",920,40,159,295,167,"painter"],"intro":["R",654,534,384,140,58,"intro"],"cup":["R",574,622,593,532,138,"cup"],"cup_spark":["R",844,807,114,125,98,"cup_spark"],"dunkin":["R",308,854,349,92,46,"dunkin"],"dunkin_txt":["R",284,941,321,81,42,"dunkin_txt"],"arrow_l":["R",84,690,164,275,125,"arrow_l"],"google":["R",80,1159,571,103,48,"google"],"google_txt":["R",113,1263,491,109,102,"google_txt"],"spiral":["R",617,1199,60,154,161,"spiral"],"why_txt":["R",777,1209,294,183,33,"why_txt"],"byline":["R",652,93,237,20,27,"byline"],"kfc":["L",117,141,521,526,27,"kfc"],"kfc_arrow":["L",187,356,72,297,60,"kfc_arrow"],"kfc_sticker":["L",96,659,311,97,47,"kfc_sticker"],"kfc_txt":["L",105,761,304,151,17,"kfc_txt"],"imac":["L",730,224,395,320,4,"imac"],"imac_txt":["L",777,313,287,111,96,"imac_txt"],"apple_sticker":["L",849,217,182,98,93,"apple_sticker"],"pepsi":["L",443,532,549,611,79,"pepsi"],"pepsi_stickers":["L",776,775,400,172,41,"pepsi_stickers"],"pepsi_txt":["L",915,925,241,170,68,"pepsi_txt"],"sparkle_r":["L",1050,208,141,87,88,"sparkle_r"],"jeans":["L",50,914,432,366,8,"jeans"],"jeans_deco":["L",140,1172,107,139,52,"jeans_deco"],"nike_sticker":["L",293,1176,226,79,109,"nike_sticker"],"nike_txt":["L",125,1331,356,72,9,"nike_txt"],"nike_arrow":["L",488,1235,76,137,65,"nike_arrow"],"ast_l":["L",586,1279,135,135,28,"ast_l"],"another_txt":["L",677,1224,401,182,30,"another_txt"],"footer_R":["R",909,1505,231,13,1,"footer"],"footer_L":["L",37,145,243,1373,120,"footer"],"tag_deco":["R",902,31,258,41,117,"tag_deco"]}};
  var DIR = window.SPREAD_DIR || 'assets/spread/', TOTAL = 10.2, K = .9, SW = D.PW * 2;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var E = {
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

  /* name, start, duration, effect, params */
  var TL = [
    ['ast_y', .45, .70, 'spin', { r: -200 }],
    ['title_y', .70, .80, 'wipe', { dir: 'r', dx: .02 }],
    ['title_w', 1.00, .90, 'pop', { s0: .25, r0: -14 }],
    ['worker_caulk', 1.35, .90, 'slide', { dx: -.13, dy: .05, back: 1 }],
    ['worker_grind', 1.60, .80, 'slide', { dx: 0, dy: .07, back: 1 }],
    ['tag', 1.85, .80, 'drop', { dy: -.12, r0: -18 }],
    ['painter', 2.05, .80, 'slide', { dx: .03, dy: -.16, back: 1 }],
    ['tag_deco', 2.45, .40, 'flick', {}],
    ['title_deco', 2.20, .45, 'flick', {}],
    ['tl_lines', 2.35, .45, 'wipe', { dir: 'b' }],
    ['intro', 2.60, .90, 'wipe', { dir: 'r' }],
    ['arrow_l', 3.00, .90, 'wipe', { dir: 't' }],
    ['cup', 3.20, 1.00, 'slide', { dx: .16, dy: .02, back: 1, r0: 6 }],
    ['cup_spark', 4.00, .40, 'flick', {}],
    ['dunkin', 3.90, .50, 'slap', { r0: -8, s0: 1.7 }],
    ['dunkin_txt', 4.20, .80, 'wipe', { dir: 'r' }],
    ['google', 4.60, .75, 'slide', { dx: .12, dy: 0, back: 1 }],
    ['google_txt', 5.05, .85, 'wipe', { dir: 'r' }],
    ['spiral', 5.30, .60, 'wipe', { dir: 't' }],
    ['ast_b', 5.20, .85, 'spin', { r: 240 }],
    ['why_txt', 5.60, .85, 'wipe', { dir: 'r' }],
    ['disc', 5.85, .75, 'pop', { s0: 0, r0: 0 }],
    ['circle_line', 6.05, 1.00, 'conic', {}],
    ['pepsi', 6.25, 1.05, 'roll', { dx: -.10, dy: .12, r0: -160 }],
    ['pepsi_stickers', 6.95, .50, 'slap', { r0: 10, s0: 1.7 }],
    ['pepsi_txt', 7.25, .85, 'wipe', { dir: 'r' }],
    ['kfc', 7.30, 1.00, 'drop', { dy: -.20, r0: 0, bounce: 1 }],
    ['kfc_arrow', 8.00, .55, 'wipe', { dir: 't' }],
    ['kfc_sticker', 8.20, .50, 'slap', { r0: -9, s0: 1.7 }],
    ['kfc_txt', 8.50, .85, 'wipe', { dir: 'r' }],
    ['imac', 7.85, .70, 'pop', { s0: .3, r0: 6 }],
    ['imac_txt', 8.45, .80, 'wipe', { dir: 'r' }],
    ['apple_sticker', 8.75, .50, 'slap', { r0: 8, s0: 1.7 }],
    ['jeans', 8.65, .85, 'slide', { dx: -.12, dy: .04, back: 1, r0: -8 }],
    ['jeans_deco', 9.25, .40, 'flick', {}],
    ['ast_l', 9.05, .70, 'spin', { r: -200 }],
    ['nike_arrow', 9.35, .55, 'wipe', { dir: 't' }],
    ['nike_sticker', 9.55, .50, 'slap', { r0: -7, s0: 1.7 }],
    ['nike_txt', 9.80, .80, 'wipe', { dir: 'r' }],
    ['another_txt', 9.95, .85, 'wipe', { dir: 'r' }],
    ['sparkle_r', 10.25, .40, 'flick', {}],
    ['byline', 10.10, .60, 'fade', {}],
    ['footer', 10.40, .60, 'fade', {}]
  ];
  /* entrances start sooner (KS), but each element keeps its own pace (durations x K) */
  var KS = .62;
  TL.forEach(function (r) { r[1] = .4 + (r[1] - .45) * KS; r[2] *= K; });
  TOTAL = .4 + (11.0 - .45) * KS + .15;
  /* centre of the black circle (spread px) so its outline can be drawn clockwise */
  var CC = [671.5 * 1.5, 631 * 1.5];

  var FX = {
    pop: function (p, a) { var k = E.outBack(p, 1.9); return { o: Math.min(1, p * 8), s: lerp(a.s0 == null ? .3 : a.s0, 1, k), r: (a.r0 || 0) * (1 - E.outCubic(p)) }; },
    spin: function (p, a) { var k = E.outBack(p, 1.5); return { o: Math.min(1, p * 6), s: k, r: a.r * (1 - E.outCubic(p)) }; },
    slap: function (p, a) { var k = E.outBack(p, 2.2); return { o: Math.min(1, p * 10), s: lerp(a.s0 || 1.6, 1, k), r: (a.r0 || 0) * (1 - E.outCubic(p)) }; },
    flick: function (p) { var k = E.outBack(p, 2.4); var blink = p < .35 ? (p % .12 < .06 ? .35 : 1) : 1; return { o: Math.min(1, p * 5) * blink, s: lerp(.5, 1, k) }; },
    fade: function (p) { return { o: E.outCubic(p) }; },
    slide: function (p, a) {
      var k = a.back ? E.outBack(p, 1.25) : E.outCubic(p);
      return { o: Math.min(1, p * 5), tx: (a.dx || 0) * (1 - k) * SW, ty: (a.dy || 0) * (1 - k) * SW, r: (a.r0 || 0) * (1 - E.outCubic(p)) };
    },
    roll: function (p, a) {
      var k = E.outBack(p, 1.1), q = E.outCubic(p);
      return { o: Math.min(1, p * 6), tx: (a.dx || 0) * (1 - q) * SW, ty: (a.dy || 0) * (1 - q) * SW, r: a.r0 * (1 - E.outQuart(p)), s: lerp(.55, 1, k) };
    },
    drop: function (p, a) {
      var k = a.bounce ? E.outBounce(p) : E.outBack(p, 1.6);
      return { o: Math.min(1, p * 8), ty: (a.dy || 0) * (1 - k) * SW, r: (a.r0 || 0) * (1 - E.outCubic(p)) };
    },
    wipe: function (p, a) {
      var k = E.inOut(p) * .15 + E.outCubic(p) * .85, c = (1 - k) * 100, ins;
      if (a.dir === 'r') ins = 'inset(0 0 0 ' + c + '%)';
      else if (a.dir === 'l') ins = 'inset(0 ' + c + '% 0 0)';
      else if (a.dir === 't') ins = 'inset(0 0 ' + c + '% 0)';
      else ins = 'inset(' + c + '% 0 0 0)';
      return { o: 1, clip: ins, tx: (a.dx || 0) * (1 - k) * SW };
    },
    conic: function (p) { return { o: 1, mask: E.inOut(p) * .3 + E.outCubic(p) * .7 }; }
  };

  var urls = null;
  function allUrls() {
    if (urls) return urls;
    urls = [DIR + 'mk_base.webp', DIR + 'bg_L.webp', DIR + 'bg_R.webp'];
    Object.keys(D.el).forEach(function (k) { urls.push(DIR + k + '.webp'); });
    return urls;
  }
  var loadP = null;
  function preload() {
    if (loadP) return loadP;
    loadP = Promise.all(allUrls().map(function (u) {
      return new Promise(function (res) { var i = new Image(); i.onload = i.onerror = function () { res(); }; i.src = u; });
    }));
    return loadP;
  }

  function Mock(host) {
    var self = this, mm = function (m) { return 'matrix(' + m.join(',') + ')'; };
    this.host = host; this.raf = 0; this.parts = {}; this.nodes = [];
    host.setAttribute('role', 'img'); host.setAttribute('aria-label', 'Animated spread from the Focus page of Diukan magazine');
    host.classList.add('mk');
    var root = this.root = document.createElement('div'); root.className = 'mk__root';
    root.style.width = D.root[0] + 'px'; root.style.height = D.root[1] + 'px';
    var base = document.createElement('div'); base.className = 'mk__base'; base.style.backgroundImage = 'url(' + DIR + 'mk_base.webp)';
    root.appendChild(base);
    var pg = { L: null, R: null };
    ['L', 'R'].forEach(function (s) {
      var d = document.createElement('div'); d.className = 'mk__pg';
      d.style.width = D.PW + 'px'; d.style.height = D.PH + 'px'; d.style.transform = mm(s === 'L' ? D.mL : D.mR);
      var bg = document.createElement('div'); bg.className = 'mk__bg'; bg.style.backgroundImage = 'url(' + DIR + 'bg_' + s + '.webp)';
      d.appendChild(bg); root.appendChild(d); pg[s] = d;
    });
    Object.keys(D.el).sort(function (a, b) { return D.el[a][5] - D.el[b][5]; }).forEach(function (k) {
      var e = D.el[k], n = document.createElement('div');
      n.className = 'mk__e'; n.style.backgroundImage = 'url(' + DIR + k + '.webp)';
      n.style.left = e[1] + 'px'; n.style.top = e[2] + 'px'; n.style.width = e[3] + 'px'; n.style.height = e[4] + 'px';
      n.style.visibility = 'hidden';
      pg[e[0]].appendChild(n);
      (self.parts[e[6]] = self.parts[e[6]] || []).push({ n: n, page: e[0], x: e[1], y: e[2], w: e[3], h: e[4] });
    });
    host.appendChild(root);
    this.fit();
    if (window.ResizeObserver) { this.ro = new ResizeObserver(function () { self.fit(); }); this.ro.observe(host); }
    this.seek(0);
  }
  Mock.prototype.fit = function () {
    var w = this.host.clientWidth; if (!w) return;
    this.root.style.transform = 'scale(' + (w / D.root[0]).toFixed(5) + ')';
  };
  Mock.prototype.seek = function (t) {
    for (var i = 0; i < TL.length; i++) {
      var r = TL[i], list = this.parts[r[0]]; if (!list) continue;
      var raw = (t - r[1]) / r[2], vis = raw > 0, p = clamp(raw, 0, 1), f = vis ? FX[r[3]](p, r[4]) : null;
      for (var j = 0; j < list.length; j++) {
        var q = list[j], el = q.n;
        if (!vis) { el.style.visibility = 'hidden'; continue; }
        el.style.visibility = 'visible';
        el.style.opacity = f.o == null ? 1 : f.o;
        el.style.transform = p >= 1 ? 'none' :
          'translate3d(' + (f.tx || 0).toFixed(1) + 'px,' + (f.ty || 0).toFixed(1) + 'px,0) rotate(' + (f.r || 0).toFixed(2) + 'deg) scale(' + (f.s == null ? 1 : f.s).toFixed(4) + ')';
        el.style.clipPath = f.clip || 'none';
        if (f.mask != null) {
          var cx = (CC[0] - (q.x + (q.page === 'R' ? D.PW : 0))) / q.w * 100, cy = (CC[1] - q.y) / q.h * 100;
          var m = f.mask >= 1 ? 'none' : 'conic-gradient(from 0deg at ' + cx.toFixed(2) + '% ' + cy.toFixed(2) + '%, #000 ' + (f.mask * 360).toFixed(1) + 'deg, transparent 0)';
          el.style.webkitMaskImage = m; el.style.maskImage = m;
        }
      }
    }
  };
  Mock.prototype.stop = function () { cancelAnimationFrame(this.raf); this.host.classList.remove('is-playing'); };
  Mock.prototype.play = function (delay, done) {
    var self = this, t0 = performance.now() + (delay || 0);
    this.stop(); this.host.classList.remove('is-done'); this.host.classList.add('is-playing'); this.seek(0);
    (function frame(now) {
      var t = (now - t0) / 1000;
      self.seek(Math.max(t, 0));
      if (t < TOTAL) self.raf = requestAnimationFrame(frame);
      else { self.seek(TOTAL); self.host.classList.remove('is-playing'); self.host.classList.add('is-done'); if (done) done(); }
    })(performance.now());
  };
  Mock.prototype.finish = function () { this.stop(); this.seek(TOTAL); this.host.classList.add('is-done'); };
  Mock.prototype.destroy = function () { this.stop(); if (this.ro) this.ro.disconnect(); this.host.innerHTML = ''; this.host.classList.remove('mk', 'is-done', 'is-playing'); };

  window.SpreadMock = { Mock: Mock, preload: preload, TOTAL: TOTAL };

  /* ---------- the portfolio card ---------- */
  function initCard() {
    var card = document.querySelector('[data-anim="spread"]'); if (!card) return;
    var media = card.querySelector('.card__media'), fall = media.querySelector('img');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var host = document.createElement('div'); host.className = 'mk-host'; media.insertBefore(host, media.firstChild);
    var mock = null, ready = false, played = false, visible = false;
    function mount() {
      if (mock) return; mock = new Mock(host);
      if (reduce) mock.finish();
      host.classList.add('on'); if (fall) fall.classList.add('off');
    }
    function tryPlay() {
      if (!ready || !visible || played) return;
      played = true; mount();
      if (!reduce) mock.play(350);
    }
    function load() { preload().then(function () { ready = true; mount(); tryPlay(); }); }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { o.disconnect(); load(); } }, { rootMargin: '900px 0px' }).observe(card);
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; tryPlay(); }, { threshold: .4 }).observe(media);
    } else { visible = true; load(); }
    card._spread = { replay: function () { if (mock) mock.play(0); } };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initCard); else initCard();
})();

(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* ---------- 1) count-up numbers (all devices) ---------- */
  var stats = document.getElementById('heroStats');
  if (stats && !reduce) {
    var nums = [].slice.call(stats.querySelectorAll('.hero__stat b')).map(function (b) {
      var m = b.textContent.match(/^(\d+)(.*)$/);
      var o = { el: b, n: m ? +m[1] : 0, suf: m ? m[2] : '' };
      b.textContent = '0' + o.suf;
      return o;
    });
    var counted = false;
    (function watch() {
      if (counted) return;
      if (parseFloat(getComputedStyle(stats).opacity) > 0.35) {
        counted = true;
        var t0 = performance.now();
        (function tick(now) {
          var live = false;
          nums.forEach(function (o, i) {
            var p = clamp((now - t0 - i * 140) / 1300, 0, 1), e = 1 - Math.pow(1 - p, 3);
            o.el.textContent = Math.round(o.n * e) + o.suf;
            if (p < 1) live = true;
          });
          if (live) requestAnimationFrame(tick);
        })(t0);
        return;
      }
      setTimeout(watch, 150);
    })();
  }

  /* ---------- 4) paper grain + hero print marks + project index + palette (all devices) ---------- */
  var noise = document.createElement('div'); noise.className = 'fx-noise'; noise.setAttribute('aria-hidden', 'true'); document.body.appendChild(noise);

  var hero = document.querySelector('.hero');
  var regs = [];
  if (hero) {
    var marks = document.createElement('div'); marks.className = 'fx-marks'; marks.setAttribute('aria-hidden', 'true');
    var reg = '<svg viewBox="0 0 28 28" fill="none" stroke="rgba(255,255,255,.62)" stroke-width="1"><circle cx="14" cy="14" r="7"/><path d="M14 1v26M1 14h26"/><circle cx="14" cy="14" r="2.2" fill="rgba(255,255,255,.62)" stroke="none"/></svg>';
    marks.innerHTML = '<i class="cm tl"></i><i class="cm tr"></i><i class="cm bl"></i><i class="cm br"></i>' +
      '<div class="cbar"><b style="background:#00AEEF"></b><b style="background:#EC008C"></b><b style="background:#FFF200"></b><b style="background:#111"></b><b style="background:rgba(255,255,255,.85)"></b><b style="background:rgba(255,255,255,.45)"></b></div>' +
      '<div class="rg rg--l">' + reg + '</div><div class="rg rg--r">' + reg + '</div>';
    hero.insertBefore(marks, hero.firstChild);
    regs = [].slice.call(marks.querySelectorAll('.rg svg'));
  }

  var list = document.getElementById('fxIndex');
  var peekData = [];
  if (list) {
    [].slice.call(document.querySelectorAll('#grid .card')).forEach(function (card, i) {
      var title = (card.querySelector('.card__title') || {}).textContent || 'Project';
      var tag = (card.querySelector('.card__tag') || {}).textContent || '';
      var im = card.querySelector('img');
      var src = im ? (im.currentSrc || im.src) : '';
      var a = document.createElement('a'); a.className = 'fx-row'; a.href = card.getAttribute('href') || '#'; a.style.setProperty('--rd', (i % 6) * 0.06 + 's');
      a.innerHTML = '<b>' + String(i + 1).padStart(2, '0') + '</b><span class="t"></span><em></em>';
      a.querySelector('.t').textContent = title; a.querySelector('em').textContent = tag;
      if (card.hasAttribute('data-lightbox')) a.addEventListener('click', function (e) { e.preventDefault(); card.click(); });
      var li = document.createElement('li'); li.appendChild(a); list.appendChild(li);
      peekData.push({ el: a, src: src });
    });
    if ('IntersectionObserver' in window) {
      var rio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } }); }, { threshold: 0.2 });
      [].slice.call(list.querySelectorAll('.fx-row')).forEach(function (r) { rio.observe(r); });
    } else { [].slice.call(list.querySelectorAll('.fx-row')).forEach(function (r) { r.classList.add('in'); }); }
  }

  var toast = document.createElement('div'); toast.className = 'fx-toast'; toast.setAttribute('role', 'status'); document.body.appendChild(toast);
  var toastT;
  [].slice.call(document.querySelectorAll('.fx-chip')).forEach(function (chip) {
    chip.addEventListener('click', function () {
      var hex = chip.getAttribute('data-hex');
      var done = function () { toast.textContent = 'Copied ' + hex + ' \u2665'; toast.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { toast.classList.remove('on'); }, 1600); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(hex).then(done, done); else done();
    });
  });

  /* scroll velocity -> marquee skew, registration marks turn with the page */
  if (!reduce) {
    var lastY = window.scrollY, sk = 0;
    (function sloop() {
      var y = window.scrollY, v = y - lastY; lastY = y;
      sk += (Math.max(-9, Math.min(9, v * 0.2)) - sk) * 0.12;
      if (Math.abs(sk) < 0.02) sk = 0;
      document.documentElement.style.setProperty('--sk', sk.toFixed(2) + 'deg');
      for (var i = 0; i < regs.length; i++) regs[i].style.transform = 'rotate(' + ((i ? -1 : 1) * y * 0.12).toFixed(1) + 'deg)';
      requestAnimationFrame(sloop);
    })();
  }

  if (!fine || reduce) return;

  /* ---------- 2) custom cursor ---------- */
  var cur = document.createElement('div');
  cur.className = 'fxc'; cur.setAttribute('aria-hidden', 'true');
  cur.innerHTML = '<div class="fxc__dot"></div><span class="fxc__t"></span><svg class="fxc__h" viewBox="0 0 40 40"><path d="M20 31 L9.7 20.96 A6.2 6.2 0 1 1 20 14.94 A6.2 6.2 0 1 1 30.3 20.96 Z"/></svg>';
  document.body.appendChild(cur);
  var label = cur.querySelector('.fxc__t');
  var mx = -100, my = -100, cx = -100, cy = -100, shown = false, mode = '';
  function setMode(m, text) {
    if (m === mode) return;
    cur.classList.remove('is-view', 'is-drag', 'is-link');
    if (m) cur.classList.add('is-' + m);
    if (text) label.textContent = text;
    mode = m;
  }
  function modeFor(t) {
    if (!t || !t.closest) return [''];
    if (t.closest('.card__media')) return ['view', 'View'];   /* only over the project artwork */
    if (t.closest('.card__body')) return [''];
    if (t.closest('.strip')) return ['drag', 'Drag'];
    if (t.closest('a, button, [role="button"], .badge')) return ['link'];
    return [''];
  }
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    mx = e.clientX; my = e.clientY;
    if (!shown) { shown = true; cx = mx; cy = my; document.documentElement.classList.add('fx-on'); }
    cur.classList.remove('is-out');
    var m = modeFor(e.target); setMode(m[0], m[1]);
  }, { passive: true });
  /* when the page scrolls under a still cursor, re-check what it is over, so "View" never gets stuck */
  var scrQ = false;
  addEventListener('scroll', function () {
    if (!shown || scrQ) return; scrQ = true;
    requestAnimationFrame(function () { scrQ = false; var m = modeFor(document.elementFromPoint(mx, my)); setMode(m[0], m[1]); });
  }, { passive: true });
  document.addEventListener('pointerdown', function () { cur.classList.add('is-down'); });
  document.addEventListener('pointerup', function () { cur.classList.remove('is-down'); });
  document.documentElement.addEventListener('mouseleave', function () { cur.classList.add('is-out'); });
  (function loop() {
    cx += (mx - cx) * 0.22; cy += (my - cy) * 0.22;
    cur.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
    requestAnimationFrame(loop);
  })();

  /* ---------- 3) cards: 3D tilt, inner parallax, glare ---------- */
  [].slice.call(document.querySelectorAll('.card')).forEach(function (card) {
    var media = card.querySelector('.card__media');
    if (!media) return;
    card.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      var r = media.getBoundingClientRect();
      var x = clamp((e.clientX - r.left) / r.width, 0, 1), y = clamp((e.clientY - r.top) / r.height, 0, 1);
      card.classList.add('fx-hot');
      media.style.setProperty('--ry', ((x - .5) * 9).toFixed(2) + 'deg');
      media.style.setProperty('--rx', ((.5 - y) * 9).toFixed(2) + 'deg');
      media.style.setProperty('--tx', ((.5 - x) * 16).toFixed(1) + 'px');
      media.style.setProperty('--ty', ((.5 - y) * 16).toFixed(1) + 'px');
      media.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      media.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    });
    card.addEventListener('pointerleave', function () {
      card.classList.remove('fx-hot');
      ['--rx', '--ry', '--tx', '--ty'].forEach(function (k) { media.style.removeProperty(k); });
    });
  });

  /* ---------- 5) HUD (Tel Aviv time, scroll %, cursor X/Y), grid overlay, index hover peek ---------- */
  var hud = document.createElement('div'); hud.className = 'fx-hud'; hud.setAttribute('aria-hidden', 'true');
  hud.innerHTML = '<span>Tel Aviv <b class="h-time" style="font-weight:500">--:--:--</b></span><i>/</i><span>Scroll <b class="h-sc" style="font-weight:500">000</b>%</span><i>/</i><span>X <b class="h-x" style="font-weight:500">0000</b> Y <b class="h-y" style="font-weight:500">0000</b></span><button type="button" aria-pressed="false">Grid &middot; G</button>';
  document.body.appendChild(hud);
  var hT = hud.querySelector('.h-time'), hS = hud.querySelector('.h-sc'), hX = hud.querySelector('.h-x'), hY = hud.querySelector('.h-y'), gBtn = hud.querySelector('button');
  var fmt; try { fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jerusalem', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }); } catch (e) { fmt = null; }
  function tick() { hT.textContent = fmt ? fmt.format(new Date()) : '--:--:--'; }
  tick(); setInterval(tick, 1000);
  var pmx = 0, pmy = 0, hq = false;
  document.addEventListener('pointermove', function (e) { pmx = e.clientX; pmy = e.clientY; if (!hq) { hq = true; requestAnimationFrame(function () { hq = false; hX.textContent = String(Math.round(pmx)).padStart(4, '0'); hY.textContent = String(Math.round(pmy)).padStart(4, '0'); }); } }, { passive: true });
  function scrollPct() { var m = document.documentElement.scrollHeight - innerHeight; hS.textContent = String(Math.round(m > 0 ? clamp(scrollY / m, 0, 1) * 100 : 0)).padStart(3, '0'); }
  addEventListener('scroll', scrollPct, { passive: true }); scrollPct();
  var contactEl = document.getElementById('contact');
  function hudAway() { var off = scrollY < innerHeight * 0.75 || (contactEl && contactEl.getBoundingClientRect().top < innerHeight * 0.6); hud.classList.toggle('away', !!off); }
  addEventListener('scroll', hudAway, { passive: true }); hudAway();

  var grid = document.createElement('div'); grid.className = 'fx-grid'; grid.setAttribute('aria-hidden', 'true');
  for (var gi = 0; gi < 12; gi++) grid.appendChild(document.createElement('span'));
  document.body.appendChild(grid);
  function toggleGrid() { var on = grid.classList.toggle('on'); gBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  gBtn.addEventListener('click', toggleGrid);
  document.addEventListener('keydown', function (e) { if ((e.key === 'g' || e.key === 'G') && !e.metaKey && !e.ctrlKey && !e.altKey && !/input|textarea|select/i.test((e.target.tagName || ''))) toggleGrid(); });

  var peek = document.createElement('div'); peek.className = 'fx-peek'; peek.setAttribute('aria-hidden', 'true'); peek.innerHTML = '<img alt="">';
  document.body.appendChild(peek);
  var pimg = peek.querySelector('img'), px = 0, py = 0, tx = 0, ty = 0, prevX = 0, rot = 0, peekOn = false;
  peekData.forEach(function (d) {
    d.el.addEventListener('pointerenter', function () { if (d.src) { pimg.src = d.src; peek.classList.add('on'); peekOn = true; } });
    d.el.addEventListener('pointerleave', function () { peek.classList.remove('on'); peekOn = false; });
  });
  document.addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; }, { passive: true });
  (function ploop() {
    if (peekOn) {
      px += (tx - px) * 0.16; py += (ty - py) * 0.16;
      var vx = px - prevX; prevX = px; rot += (clamp(vx * 0.35, -14, 14) - rot) * 0.14;
      peek.style.transform = 'translate3d(' + (px + 26).toFixed(1) + 'px,' + (py - 70).toFixed(1) + 'px,0) rotate(' + rot.toFixed(2) + 'deg)';
    } else { px = tx; py = ty; prevX = px; }
    requestAnimationFrame(ploop);
  })();
})();

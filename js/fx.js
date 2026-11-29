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
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    mx = e.clientX; my = e.clientY;
    if (!shown) { shown = true; cx = mx; cy = my; document.documentElement.classList.add('fx-on'); }
    cur.classList.remove('is-out');
    var t = e.target;
    if (t.closest('.card')) setMode('view', 'View');
    else if (t.closest('.strip')) setMode('drag', 'Drag');
    else if (t.closest('a, button, [role="button"], .badge')) setMode('link');
    else setMode('');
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
})();

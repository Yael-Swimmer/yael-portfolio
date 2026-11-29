(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* ---------- (4) featured stack: previous cards recede as the next one slides over ---------- */
  var sc = $$('.fx-sc');
  if (sc.length && !reduce) {
    var ticking = false;
    var upd = function () {
      ticking = false;
      for (var i = 0; i < sc.length - 1; i++) {
        var cur = sc[i], next = sc[i + 1];
        var top = parseFloat(getComputedStyle(cur).top) || 0, h = cur.offsetHeight;
        var nt = next.getBoundingClientRect().top;
        var p = clamp(1 - (nt - top) / (h * 0.9), 0, 1);
        cur.style.setProperty('--p', p.toFixed(3));
      }
    };
    var req = function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } };
    addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); upd();
  }
  $$('.fx-sc video').forEach(function (v) {
    if (!('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } else v.pause(); }); }, { threshold: 0.3 }).observe(v);
  });

  /* ---------- (7) colour wash that slowly changes hue as you scroll ---------- */
  var after = document.querySelector('.after');
  if (after && !reduce) {
    var wash = document.createElement('div'); wash.className = 'fx-wash'; wash.setAttribute('aria-hidden', 'true');
    wash.innerHTML = '<i></i><i></i><i></i>'; after.insertBefore(wash, after.firstChild);
    var blobs = $$('i', wash);
    var pal = [[255, 123, 192], [143, 224, 184], [255, 216, 74], [185, 166, 255], [255, 154, 208]];
    var mix = function (t) { var n = pal.length - 1, f = clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(f)), k = f - i, a = pal[i], b = pal[i + 1]; return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * k) + ',' + Math.round(a[1] + (b[1] - a[1]) * k) + ',' + Math.round(a[2] + (b[2] - a[2]) * k) + ')'; };
    var wy = -1, wx = 0, wxT = 0;
    if (fine) addEventListener('pointermove', function (e) { wxT = (e.clientX / innerWidth - .5); }, { passive: true });
    (function wl() {
      var m = document.documentElement.scrollHeight - innerHeight, y = scrollY, t = m > 0 ? y / m : 0;
      wx += (wxT - wx) * 0.04;
      var key = Math.round(y / 6) + ':' + Math.round(wx * 100);
      if (key !== wy) {
        wy = key;
        wash.style.setProperty('--wc', mix(t));
        blobs[0].style.transform = 'translate3d(' + (wx * 6 + Math.sin(t * 9) * 8).toFixed(1) + 'vmax,' + (y * 0.05).toFixed(0) + 'px,0)';
        blobs[1].style.transform = 'translate3d(' + (-wx * 8 + Math.cos(t * 7) * 8).toFixed(1) + 'vmax,' + (-y * 0.04).toFixed(0) + 'px,0)';
        blobs[2].style.transform = 'translate3d(' + (wx * 10 + Math.sin(t * 5) * 10).toFixed(1) + 'vmax,' + (y * 0.03).toFixed(0) + 'px,0)';
      }
      requestAnimationFrame(wl);
    })();
  }

  /* ---------- (8) contact card ---------- */
  var badge = document.querySelector('.badge');
  var bc = document.createElement('div');
  bc.className = 'fx-bc'; bc.setAttribute('role', 'dialog'); bc.setAttribute('aria-modal', 'true'); bc.setAttribute('aria-label', 'Contact card');
  bc.innerHTML =
    '<div class="fx-bc__veil"></div>' +
    '<button class="fx-bc__x" type="button" aria-label="Close">&times;</button>' +
    '<div class="fx-bc__stage">' +
      '<div class="fx-bc__card" id="fxCard">' +
        '<div class="fx-bc__face fx-bc__front">' +
          '<div class="fx-bc__top"><svg class="fx-bc__logo" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#fff"/><circle cx="14" cy="16.2" r="2.5" fill="#2A0A1E"/><path d="M23 16.8 Q26.3 13 29.6 16.8" fill="none" stroke="#2A0A1E" stroke-width="2.6" stroke-linecap="round"/><path d="M11.5 23.2 Q20 32.2 28.5 23.2" fill="none" stroke="#2A0A1E" stroke-width="2.6" stroke-linecap="round"/></svg><div class="fx-bc__role">Marketing &amp;<br>Creative Designer</div></div>' +
          '<div class="fx-bc__name">Yael<br>Swimmer</div>' +
          '<div class="fx-bc__rows">' +
            '<div class="fx-bc__row"><a href="mailto:yaelyaels@gmail.com">yaelyaels@gmail.com</a><button class="fx-bc__copy" type="button" data-copy="yaelyaels@gmail.com">Copy</button></div>' +
            '<div class="fx-bc__row"><a href="tel:+972525557663">052-555-7663</a><button class="fx-bc__copy" type="button" data-copy="052-555-7663">Copy</button></div>' +
          '</div>' +
        '</div>' +
        '<div class="fx-bc__face fx-bc__back">' +
          '<img class="fx-bc__qr" src="assets/instagram-qr.webp" alt="Instagram QR code for @yaelyaels" width="520" height="633">' +
          '<div class="fx-bc__ig"><b>@yaelyaels</b><span>Scan, or tap to follow<br>on Instagram</span><a href="https://www.instagram.com/yaelyaels/" target="_blank" rel="noopener">Open Instagram &#8599;</a></div>' +
        '</div>' +
      '</div>' +
      '<p class="fx-bc__hint">Tap the card to flip it</p>' +
      '<a class="fx-bc__more" href="#contact">All contact details &darr;</a>' +
    '</div>' +
    '<div class="fx-bc__toast" role="status"></div>';
  document.body.appendChild(bc);
  var card = bc.querySelector('#fxCard'), toastEl = bc.querySelector('.fx-bc__toast'), closeBtn = bc.querySelector('.fx-bc__x'), toastT, lastFocus = null;
  function openCard(e) {
    if (e) e.preventDefault();
    lastFocus = document.activeElement;
    card.classList.remove('flipped');
    bc.classList.add('open'); document.documentElement.classList.add('fx-bc-open');
    setTimeout(function () { closeBtn.focus(); }, 60);
  }
  function closeCard() {
    bc.classList.remove('open'); document.documentElement.classList.remove('fx-bc-open');
    card.style.removeProperty('--rx'); card.style.removeProperty('--ry');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (badge) badge.addEventListener('click', openCard);
  closeBtn.addEventListener('click', closeCard);
  bc.querySelector('.fx-bc__veil').addEventListener('click', closeCard);
  bc.querySelector('.fx-bc__more').addEventListener('click', function () { closeCard(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && bc.classList.contains('open')) closeCard(); });
  card.addEventListener('click', function (e) {
    var copy = e.target.closest('.fx-bc__copy'), link = e.target.closest('a');
    if (copy) {
      var val = copy.getAttribute('data-copy');
      var done = function () { toastEl.textContent = 'Copied ' + val + ' ♥'; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 1600); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(val).then(done, done); else done();
      return;
    }
    if (link) return;
    card.classList.toggle('flipped');
  });
  if (fine && !reduce) {
    var stage = bc.querySelector('.fx-bc__stage'), tt;
    stage.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      var x = clamp((e.clientX - (r.left + r.width / 2)) / (innerWidth / 2), -1, 1), y = clamp((e.clientY - (r.top + r.height / 2)) / (innerHeight / 2), -1, 1);
      card.classList.add('is-tilting');
      card.style.setProperty('--ry', (x * 12).toFixed(1) + 'deg'); card.style.setProperty('--rx', (-y * 10).toFixed(1) + 'deg');
      clearTimeout(tt); tt = setTimeout(function () { card.classList.remove('is-tilting'); }, 160);
    });
  }

  if (!fine || reduce) return;

  /* ---------- (3) headline words drift away from the cursor ---------- */
  var words = $$('.scrub-hero .w');
  var heroEl = document.querySelector('.hero');
  if (words.length && heroEl) {
    var st = words.map(function () { return { x: 0, y: 0, s: 1 }; });
    var mx = -9999, my = -9999, active = false, R = 190, MAXD = 38;
    document.addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; if (!active) { active = true; requestAnimationFrame(step); } }, { passive: true });
    document.addEventListener('mouseleave', function () { mx = my = -9999; });
    function step() {
      var inHero = scrollY < innerHeight * 1.1, moving = false;
      for (var i = 0; i < words.length; i++) {
        var s = st[i], r = words[i].getBoundingClientRect();
        var cx = r.left + r.width / 2 - s.x, cy = r.top + r.height / 2 - s.y;
        var tx = 0, ty = 0, ts = 1;
        if (inHero) {
          var dx = cx - mx, dy = cy - my, d = Math.sqrt(dx * dx + dy * dy);
          if (d < R && d > 0.01) { var f = Math.pow(1 - d / R, 2); tx = dx / d * f * MAXD; ty = dy / d * f * MAXD * 0.6; ts = 1 + f * 0.05; }
        }
        s.x += (tx - s.x) * 0.13; s.y += (ty - s.y) * 0.13; s.s += (ts - s.s) * 0.13;
        if (Math.abs(s.x) < 0.04 && Math.abs(tx) < 0.04) s.x = 0;
        if (Math.abs(s.y) < 0.04 && Math.abs(ty) < 0.04) s.y = 0;
        words[i].style.transform = (s.x || s.y || Math.abs(s.s - 1) > 0.001) ? 'translate3d(' + s.x.toFixed(2) + 'px,' + s.y.toFixed(2) + 'px,0) scale(' + s.s.toFixed(3) + ')' : '';
        if (s.x || s.y || Math.abs(s.s - 1) > 0.001 || tx || ty) moving = true;
      }
      if (moving || inHero) requestAnimationFrame(step); else active = false;
    }
  }

  /* ---------- (6) illustration tiles: 3D tilt + parallax + glare ---------- */
  $$('.tile').forEach(function (tile) {
    var m = tile.querySelector('.tile__img');
    if (!m) return;
    tile.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      var r = m.getBoundingClientRect();
      var x = clamp((e.clientX - r.left) / r.width, 0, 1), y = clamp((e.clientY - r.top) / r.height, 0, 1);
      tile.classList.add('fx-hot');
      m.style.setProperty('--ry', ((x - .5) * 10).toFixed(2) + 'deg'); m.style.setProperty('--rx', ((.5 - y) * 10).toFixed(2) + 'deg');
      m.style.setProperty('--tx', ((.5 - x) * 18).toFixed(1) + 'px'); m.style.setProperty('--ty', ((.5 - y) * 18).toFixed(1) + 'px');
      m.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); m.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    });
    tile.addEventListener('pointerleave', function () {
      tile.classList.remove('fx-hot');
      ['--rx', '--ry', '--tx', '--ty'].forEach(function (k) { m.style.removeProperty(k); });
    });
  });
})();

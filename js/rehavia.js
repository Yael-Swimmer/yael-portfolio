/* Rehavia cover: starts the build-up when the card is on screen (the animation itself is CSS, see css/rehavia.css) */
(function () {
  'use strict';
  function init() {
    var stage = document.querySelector('[data-anim="rehavia"] .reh-stage');
    if (!stage || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    stage.classList.add('armed');
    if (!('IntersectionObserver' in window)) { stage.classList.add('play'); return; }
    var io = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { stage.classList.add('play'); io.disconnect(); }
    }, { threshold: .45 });
    io.observe(stage);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

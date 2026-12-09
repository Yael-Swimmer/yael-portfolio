/* Sleeping rhino: the animation itself is pure CSS (css/rhino.css). This only pauses it while the card is off screen. */
(function () {
  'use strict';
  function init() {
    var stage = document.querySelector('[data-anim="rhino"] .rh-stage'); if (!stage || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (es) { stage.classList.toggle('paused', !es[0].isIntersecting); }, { threshold: .05 }).observe(stage);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

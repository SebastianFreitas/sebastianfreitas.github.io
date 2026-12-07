/* G.Round's game tile strip (.xp-games): the prev/next buttons scroll the snap row by one tile and wrap around at the ends; the row also steps itself on a slow timer (see start()). */
(function () {
  'use strict';
  var box = document.querySelector('.xp-games');
  if (!box) return;
  var row = box.querySelector('.xg-row');
  var prev = box.querySelector('.xg-prev');
  var next = box.querySelector('.xg-next');
  if (!row || !prev || !next) return;

  function step() {
    var t = row.querySelector('li');
    if (!t) return row.clientWidth;
    var gap = parseFloat(getComputedStyle(row).columnGap) || 0;
    return t.offsetWidth + gap;
  }
  /* loops: next at the end goes back to the start, prev at the start to the end, so both buttons always show (hidden only when every tile fits).
     Auto-steps every 4.5 s while on screen, tab visible, not hovered/focused, no reduced motion; a click or swipe restarts the wait. One timer, nothing per frame. */
  var timer = 0, onScreen = false, held = false;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  function max() { return row.scrollWidth - row.clientWidth; }
  function sync() { prev.disabled = next.disabled = max() <= 1; }
  function go(dir) {
    var m = max();
    if (dir > 0 && row.scrollLeft >= m - 1) row.scrollTo({ left: 0, behavior: 'smooth' });
    else if (dir < 0 && row.scrollLeft <= 1) row.scrollTo({ left: m, behavior: 'smooth' });
    else row.scrollBy({ left: dir * step(), behavior: 'smooth' });
  }
  function start() {
    if (timer) { clearInterval(timer); timer = 0; }
    if (onScreen && !held && !document.hidden && !still.matches && max() > 1) timer = setInterval(function () { go(1); }, 4500);
  }
  function hold(on) { held = on; start(); }

  prev.addEventListener('click', function () { go(-1); start(); });
  next.addEventListener('click', function () { go(1); start(); });
  box.addEventListener('mouseenter', function () { hold(true); });
  box.addEventListener('mouseleave', function () { hold(box.contains(document.activeElement)); });
  box.addEventListener('focusin', function () { hold(true); });
  box.addEventListener('focusout', function (e) { if (!box.contains(e.relatedTarget)) hold(box.matches(':hover')); });
  row.addEventListener('touchstart', function () { hold(true); }, { passive: true });
  row.addEventListener('touchend', function () { hold(false); }, { passive: true });
  document.addEventListener('visibilitychange', start);
  still.addEventListener('change', start);
  new IntersectionObserver(function (es) { onScreen = es[es.length - 1].isIntersecting; start(); }).observe(box);
  window.addEventListener('resize', function () { sync(); start(); }, { passive: true });
  sync();
  window.XpGames = { sync: sync };
})();

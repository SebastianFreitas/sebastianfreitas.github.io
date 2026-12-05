/* game-page.js — boots the inline stages of a game page from markup: each figure.gp-stage[data-toy] runs its registered toy (Play.stage). Loads last, deferred. */
window.GamePage = (function () {
  function boot() {
    if (!window.Play) return;
    document.querySelectorAll("figure.gp-stage[data-toy]").forEach(el => Play.stage(el, el.dataset.toy));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  return { boot };
})();

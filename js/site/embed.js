/* Click-to-load itch.io Unity embeds. src stays off the iframe
   until someone asks to play, so the WebGL build is not fetched
   on every visit. Delegated, so shells injected later (bridge
   depth nodes) work too; Embed.reset() puts a shell back. A running
   shell is also reset by its Stop button, 30 s fully out of view,
   and pagehide, so the cross-origin game is freed. */
(function () {
  let io = null;
  const running = new Set();
  function watch(shell) {
    if (!("IntersectionObserver" in window)) return;
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          const shell = en.target;
          clearTimeout(shell._idle); shell._idle = null;
          if (!en.isIntersecting) shell._idle = setTimeout(function () { reset(shell); }, 30000);
        });
      }, { threshold: 0 });
    }
    io.observe(shell);
  }
  document.addEventListener("click", function (e) {
    const stop = e.target.closest && e.target.closest(".embed-stop");
    if (stop) {
      const sh = stop.closest(".embed-shell");
      if (sh) reset(sh);
      return;
    }
    const btn = e.target.closest && e.target.closest(".embed-play");
    if (!btn) return;
    const shell = btn.closest(".embed-shell[data-src]");
    if (!shell) return;
    shell._restore = shell.innerHTML;
    shell._src = shell.getAttribute("data-src");
    const iframe = document.createElement("iframe");
    iframe.src = shell._src;
    iframe.title = shell.getAttribute("data-title") || "Play in your browser";
    iframe.allowFullscreen = true;
    const stopBtn = document.createElement("button");
    stopBtn.type = "button";
    stopBtn.className = "embed-stop";
    stopBtn.textContent = "Stop";
    shell.innerHTML = "";
    shell.appendChild(iframe);
    shell.appendChild(stopBtn);
    shell.removeAttribute("data-src");
    running.add(shell);
    watch(shell);
  });
  function reset(root) {
    const all = root && root.classList && root.classList.contains("embed-shell") ? [root] : (root || document).querySelectorAll(".embed-shell");
    Array.prototype.forEach.call(all, function (shell) {
      if (shell._src == null) return;
      clearTimeout(shell._idle); shell._idle = null;
      if (io) io.unobserve(shell);
      running.delete(shell);
      shell.innerHTML = shell._restore;
      shell.setAttribute("data-src", shell._src);
      shell._src = null; shell._restore = null;
    });
  }
  window.addEventListener("pagehide", function () {
    Array.from(running).forEach(function (shell) { reset(shell); });
  });
  window.Embed = { reset: reset };
})();

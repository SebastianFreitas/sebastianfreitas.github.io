/* play.js — the stage layer of the game pages: Play.register(spec) stores a toy,
   Play.stage(figureEl, name) runs it on the figure's own small canvas (only on
   screen, a slow tick at rest). Play.sprite and Play.blit are a tiny pixel-art
   cache, Play.bracket draws the cream corner marks. */
(function () {
  "use strict";
  const U = window.Util;
  if (!U) return;

  const toys = {};       // name -> { spec }

  // toys register a spec; Play.stage runs it
  function register(spec) {
    if (!toys[spec.name]) toys[spec.name] = { spec };
    return null;
  }

  // pixel sprite at scale S (default 2x), cached per scale on the def object; def = {w, h, ox, oy, px}, px = w*h letters
  function sprite(pal, def, scale) {
    const S = scale || 2;
    const key = "_s" + S;
    if (def[key]) return def[key];
    if (def.px.length !== def.w * def.h) {
      console.warn("play sprite " + def.w + "x" + def.h + " has " + def.px.length + " px");
      return def[key] = null;
    }
    const cv = document.createElement("canvas");
    cv.width = def.w * S;
    cv.height = def.h * S;
    const g = cv.getContext("2d");
    for (let y = 0; y < def.h; y++) {
      let x = 0;
      while (x < def.w) {
        const c = def.px[y * def.w + x];
        if (c === ".") { x++; continue; }
        let run = 1;
        while (x + run < def.w && def.px[y * def.w + x + run] === c) run++;
        g.fillStyle = pal[c.charCodeAt(0) - 97];
        g.fillRect(x * S, y * S, run * S, S);
        x += run;
      }
    }
    return def[key] = { cv, w: def.w * S, h: def.h * S, ox: def.ox * S, oy: def.oy * S, scale: S };
  }

  // draw a cached sprite with its top-left at (x, y), mirrored horizontally when flip
  function blit(ctx, s, x, y, flip) {
    if (!s) return;
    if (!flip) { ctx.drawImage(s.cv, Math.round(x), Math.round(y)); return; }
    ctx.save();
    ctx.translate(Math.round(x) + s.w, Math.round(y));
    ctx.scale(-1, 1);
    ctx.drawImage(s.cv, 0, 0);
    ctx.restore();
  }

  // four cream corner marks around the box l, t, r, b; opts.len is each arm's length, opts.thick its width
  function bracket(ctx, l, t, r, b, opts) {
    const L = opts && opts.len || 9, T = opts && opts.thick || 2;
    ctx.fillStyle = "#f1ecd8";
    for (const [x, y, dx, dy] of [[l, t, 1, 1], [r, t, -1, 1], [l, b, 1, -1], [r, b, -1, -1]]) {
      ctx.fillRect(dx > 0 ? x : x - L, dy > 0 ? y : y - T, L, T);
      ctx.fillRect(dx > 0 ? x : x - T, dy > 0 ? y : y - L, T, L);
    }
  }

  // an inline 16:9 stage inside a game page's text (figure.gp-stage > canvas): a registered spec
  // runs on its own small canvas, only on screen, and at rest only a slow tick (spec.tick ms)
  const REPORTS = { "vs-bench": "VoidBench", "vs-map": "VoidMapgen", conclusus: "PlayConclusus" };   // toy -> the global whose report() lists its targets
  const stages = new WeakMap();   // stageEl -> V; touch shows the hover on pointerdown and acts on pointerup unless pointercancel came (no width gate)
  function stage(stageEl, name) {
    if (!stageEl) return null;
    if (stages.get(stageEl)) return stages.get(stageEl);
    const canvas = stageEl.querySelector("canvas");
    const toy = toys[name];
    if (!canvas || !toy) return null;
    const spec = toy.spec;

    const reduced = U.reduced();
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const box = stageEl.querySelector(".gp-stage-box") || canvas;
    const statusEl = stageEl.querySelector(".gp-stage-status");
    const tickMs = spec.tick || 250;
    let cursorOn = false;
    let shown = false, resting = false, timer = 0, lastAt = performance.now();
    let pacer = null;
    const V = {
      W: 0, H: 0, dpr: 1, t: 0, dt: 0, rnd: U.mulberry(spec.seed || 1),
      pointer: { x: -1, y: -1, down: false, has: false },
      reduced, canvas, ctx, el: stageEl,
      wake() { wakeUp(); },
      cursor(on) { if (on !== cursorOn) { cursorOn = on; canvas.style.cursor = on ? "pointer" : ""; } },
      status(text) { if (statusEl && statusEl.textContent !== text) statusEl.textContent = text; },
    };
    stages.set(stageEl, V);

    // click-to-play cover: the toy looks like a picture, so it starts under a veil that names the action; one click lifts it for good
    const coverTitle = stageEl.dataset.cover;
    if (coverTitle) {
      V.covered = true;
      const title = "Click to " + coverTitle;
      const cover = document.createElement("button");
      cover.type = "button"; cover.className = "gp-stage-cover"; cover.setAttribute("aria-label", title);
      const inner = document.createElement("span"); inner.className = "gp-cv-in";
      for (let i = 0; i < 4; i++) inner.appendChild(document.createElement("s"));
      for (const [cls, text] of [["gp-cv-k", null], ["gp-cv-t", title], ["gp-cv-s", stageEl.dataset.coverSub || ""]]) {
        const sp = document.createElement("span"); sp.className = cls;
        if (text === null) { sp.appendChild(document.createElement("i")); sp.appendChild(document.createTextNode("Interactive")); }
        else sp.textContent = text;
        inner.appendChild(sp);
      }
      cover.appendChild(inner);
      box.appendChild(cover);
      cover.addEventListener("click", () => {
        V.covered = false;
        cover.style.pointerEvents = "none";
        if (reduced) cover.remove();
        else { cover.addEventListener("transitionend", e => { if (e.propertyName === "opacity") cover.remove(); }); cover.style.opacity = "0"; }
        canvas.tabIndex = 0;
        canvas.focus({ preventScroll: true });
        wakeUp();
      });
    }

    // true when the box has a size and it (or dpr) changed; the backing store follows
    function size() {
      const w = box.clientWidth, h = box.clientHeight;
      if (!w || !h) return false;
      const dpr = Math.min(2, devicePixelRatio || 1);
      if (w === V.W && h === V.H && dpr === V.dpr) return false;
      V.W = w; V.H = h; V.dpr = dpr;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      return true;
    }

    function paint(dt) {
      lastAt = performance.now();
      V.dt = dt; V.t += dt;
      spec.step && spec.step(dt, V);
      ctx.clearRect(0, 0, V.W, V.H);
      spec.draw(ctx, V);
    }

    function stopTimer() { if (timer) { clearTimeout(timer); timer = 0; } }
    function live() { return shown && !document.hidden; }

    // after a frame: at rest -> one slow timer; otherwise the Pacer chain runs
    function settle() {
      if (!live()) return;
      if (spec.atRest && spec.atRest(V)) {
        resting = true;
        if (!timer) timer = setTimeout(tick, tickMs);
      } else {
        resting = false;
        pacer.start();
      }
    }

    function tick() {
      timer = 0;
      if (!live()) return;
      paint(Math.min((performance.now() - lastAt) / 1000, 1));
      settle();
    }

    // reduced motion, or no Pacer / IntersectionObserver: no loop; input paints one frame per event
    const still = reduced || !window.Pacer || !window.IntersectionObserver;
    function wakeUp() {
      if (still) { paint(1 / 60); return; }
      if (!live()) return;
      stopTimer();
      resting = false;
      pacer.start();
    }

    // enter the screen / tab visible again: one frame at once, then run or tick
    function resume() {
      if (!live()) return;
      stopTimer();
      paint(0);
      settle();
    }

    if (!size()) { V.W = box.clientWidth || 1; V.H = box.clientHeight || 1; }
    spec.setup && spec.setup(V);
    paint(0);

    function refit() {
      if (!size()) return;
      spec.resize && spec.resize(V);
      if (reduced || live()) paint(0);
    }
    if (window.ResizeObserver) new ResizeObserver(refit).observe(box);
    else addEventListener("resize", refit);

    if (!still) {
    pacer = Pacer.create({
      paint: dt => {
        paint(Math.min(Math.max(dt, 0), 1 / 20));
        if (spec.atRest && spec.atRest(V)) {
          resting = true;
          if (live() && !timer) timer = setTimeout(tick, tickMs);
        }
      },
      atRest: () => false,
      alive: () => shown && !document.hidden && !resting,
      scrollWake: false,
    });

    new IntersectionObserver(es => {
      const now = es[es.length - 1].isIntersecting;
      if (now === shown) return;
      shown = now;
      if (shown) resume(); else stopTimer();
    }, { threshold: 0 }).observe(stageEl);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopTimer(); else resume();
    });
    }

    function local(e) {
      const r = canvas.getBoundingClientRect();
      V.pointer.x = e.clientX - r.left; V.pointer.y = e.clientY - r.top; V.pointer.has = true;
    }
    // a stage handler that returns false changed nothing the stage draws: no wake, no paint.
    // Any other return value wakes the stage and paints as before.
    // touch (D7): down shows the hover state, up acts, a pointercancel (the page scrolled) acts on nothing
    canvas.addEventListener("pointerdown", e => {
      if (e.button !== 0) return;
      if (e.pointerType === "touch") {
        local(e);
        if (spec.move && spec.move(V.pointer.x, V.pointer.y, V) === false) return;
        wakeUp();
        return;
      }
      local(e); V.pointer.down = true;
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      const r = spec.press && spec.press(V.pointer.x, V.pointer.y, V);
      if (r !== false) wakeUp();
      if (r) e.preventDefault();
    });
    // keyboard: Enter or Space presses the first point of the toy's report().targets, like a pointer press
    canvas.tabIndex = V.covered ? -1 : 0;
    canvas.addEventListener("keydown", e => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const T = REPORTS[name], rep = T && window[T] && window[T].report();
      const t = rep && rep.targets && Object.values(rep.targets).find(q => q && typeof q.x === "number");
      if (!t) return;
      e.preventDefault();
      const r = canvas.getBoundingClientRect();
      V.pointer.x = t.x - r.left; V.pointer.y = t.y - r.top; V.pointer.has = true;
      if (spec.press && spec.press(V.pointer.x, V.pointer.y, V) === false) return;
      wakeUp();
    });
    canvas.addEventListener("pointermove", e => {
      local(e);
      if (spec.move && spec.move(V.pointer.x, V.pointer.y, V) === false) return;
      wakeUp();
    }, { passive: true });
    canvas.addEventListener("pointerup", e => {
      local(e);
      if (e.pointerType === "touch") {
        const r = spec.press && spec.press(V.pointer.x, V.pointer.y, V);
        if (r !== false) wakeUp();
        return;
      }
      V.pointer.down = false;
      if (spec.release && spec.release(V.pointer.x, V.pointer.y, V) === false) return;
      wakeUp();
    });
    canvas.addEventListener("pointerleave", () => {
      V.pointer.x = -1; V.pointer.y = -1; V.pointer.has = false;
      if (spec.move && spec.move(-1, -1, V) === false) return;
      wakeUp();
    });
    canvas.addEventListener("pointercancel", () => {
      V.pointer.x = -1; V.pointer.y = -1; V.pointer.down = false; V.pointer.has = false;
      if (spec.release && spec.release(-1, -1, V) === false) return;
      wakeUp();
    });
    return V;
  }

  window.Play = { register, stage, sprite, blit, bracket };
})();

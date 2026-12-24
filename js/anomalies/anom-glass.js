/* anomalies: glass family. 26 Phantom Pin: the HUD span line comes apart near a second "you" pin, which steps along the slipped pieces. */
(function () {
  "use strict";

  const A = window.Anomalies;
  const COLD = "220,230,238", STEPS = 6;   // cold white (hud-c25.js C_TOP); STEPS: the walk without a pattern
  const CLEAR = 48, MIN_RUN = 6;           // px: a stop's least distance from the real pin; shorter pieces are dropped
  const STRETCHES = 4, TRIES = 24;         // pieces of unequal length a sighting wants, in at most this many rolls
  const EDGE = 9;                          // px of the span's ends left whole, so a pin on the last piece stays inside
  const LABEL = '600 12px "IBM Plex Mono", monospace';

  /* the ship's place on the span line, 0..1 */
  function real(v) {
    const B = window.Bridge;
    return B && B.CAM ? Math.max(0, Math.min(1, (v.camX - B.CAM.min) / (B.CAM.max - B.CAM.min))) : 0.5;
  }

  // the pattern, from art/anom next to this script's js/ folder
  const src = new URL("../../art/anom/glass.png", document.currentScript.src).href;
  let img = null, loading = false;   // img: null until the load ends, false when it failed

  function load() {
    if (loading) return;
    loading = true;
    const im = new Image();
    im.onload = () => { img = im; };
    im.onerror = () => { img = false; console.warn("anom-glass: no pattern " + im.src); };
    im.src = src;
  }

  const roll = (R, a, b) => a + (b - a) * R();

  /* one row of the pattern, read once: the pieces of the line that slip, far to near, and the pin's stops on them */
  function cut(S, b) {
    const R = A.kit.rng(S.seed ^ 0x26C1A55), L = b.x1 - b.x0, side = S.side;
    const d0 = S.away * L, xr = b.x0 + S.p * L;
    const n = img.naturalWidth, c = document.createElement("canvas");
    c.width = n; c.height = 1;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(img, 0, Math.floor(R() * img.naturalHeight), n, 1, 0, 0, n, 1);
    const px = g.getImageData(0, 0, n, 1).data;
    const vals = [];
    for (let i = 0; i < n; i++) vals.push(px[i * 4]);
    const sorted = vals.slice().sort((q, r) => r - q);

    let runs;
    for (let tries = 0; tries < TRIES; tries++) {   // again until enough of the lengths differ
      const wid = roll(R, 0.12, 0.35) * L, near = roll(R, Math.max(CLEAR, d0 - wid), d0);
      const e0 = xr + side * near, e1 = xr + side * (near + wid);
      const lo = Math.round(Math.max(b.x0 + EDGE, Math.min(e0, e1))), hi = Math.round(Math.min(b.x1 - EDGE, Math.max(e0, e1)));
      const sx = Math.floor(R() * n), k = roll(R, 1.5, 3), over = sorted[Math.round(roll(R, 0.35, 0.55) * n)];
      runs = [];
      let from = -1;
      for (let i = 0, x = lo; ; i++, x = Math.round(lo + i * k)) {
        const on = x < hi && vals[(sx + i) % n] > over;
        if (on && from < 0) from = x;
        if (!on && from >= 0) {
          const to = Math.min(x, hi);
          const dy = (R() < 0.5 ? -1 : 1) * roll(R, 3, 5);   // rounded away from the line, so never nearer than rolled
          if (to - from >= MIN_RUN) runs.push({ x: from, w: to - from, y: (dy < 0 ? Math.floor : Math.ceil)(b.y + dy), style: `rgba(${COLD},${roll(R, 0.25, 0.5).toFixed(3)})` });
          from = -1;
        }
        if (x >= hi) break;
      }
      if (new Set(runs.map(q => q.w)).size >= STRETCHES) break;
    }
    S.runs = runs;
    if (!runs.length) return;
    if (side < 0) runs.reverse();   // far from the real pin first

    /* the pin's stops: a rolled number of the pieces, in a rolled order */
    const want = Math.min(4 + Math.floor(R() * 5), runs.length), order = runs.map((q, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(R() * (i + 1)), q = order[i];
      order[i] = order[j]; order[j] = q;
    }
    S.stops = order.slice(0, want);
    S.fade = roll(R, 0.1, 0.2);
    const gaps = [];
    for (let j = 1; j < want; j++) gaps.push(0.35 + R());
    const all = gaps.reduce((t, q) => t + q, 0) + 0.35 + R();
    let sum = 0;
    S.times = gaps.map(q => S.fade + (0.82 - S.fade) * (sum += q) / all);
  }

  /* the second pin, its point at x, y, with its own "you" */
  function pin(ctx, x, y) {
    ctx.fillStyle = `rgba(${COLD},0.95)`;
    ctx.strokeStyle = `rgba(${COLD},0.95)`;
    ctx.lineWidth = 1.5;
    /* a pin under the line, point on it */
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 7, y + 11);
    ctx.lineTo(x, y + 18);
    ctx.lineTo(x - 7, y + 11);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x, y - 9);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.font = LABEL;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText("you", x, y + 21);
  }

  /* the slipped pieces, coming in one after another and going the same way, then the pin on its own */
  function slipped(ctx, S, v, b) {
    const u = v.still ? 0.5 : v.u, runs = S.runs, len = runs.length;
    /* the real pin and its "you" stay clear, also when the ship flies into the window */
    const xr = b.x0 + real(v) * (b.x1 - b.x0), l = Math.floor(xr - 10), r = Math.ceil(xr + 36);
    for (let i = 0; i < len; i++) {
      if (u < S.fade * i / len || u >= 1 - S.fade + S.fade * (i + 1) / len) continue;
      const q = runs[i], end = q.x + q.w;
      ctx.fillStyle = q.style;
      if (q.x < l) ctx.fillRect(q.x, q.y, Math.min(end, l) - q.x, 1);
      if (end > r) ctx.fillRect(Math.max(q.x, r), q.y, end - Math.max(q.x, r), 1);
    }
    let j = 0;
    while (j < S.times.length && u >= S.times[j]) j++;
    const at = S.stops[j], q = runs[at], x = Math.round(q.x + q.w / 2);
    if (u >= S.fade * at / len && (x + 11 <= l || x - 11 >= r)) pin(ctx, x, q.y);
  }

  A.reg({
    n: 26, name: "Phantom Pin", fam: "glass", layer: "hud", cost: 1, life: [5, 7], inst: "drift",
    line: () => "position fix returns two answers · 31 km apart · both ours",
    start(S, v) {
      const p = real(v);
      S.p = p;
      S.side = p > 0.5 ? -1 : 1;
      S.away = roll(A.kit.rng(S.seed), 0.18, 0.42);
      S.from = p + S.side * S.away;
      S.span = undefined;   // S is reused between sightings
      S.runs = S.stops = S.times = null;
      load();
    },
    hud(ctx, S, v) {
      /* the line itself; the span box would include the text under it */
      if (S.span === undefined) S.span = window.HudC25 ? window.HudC25.report().span : null;
      const b = S.span;
      if (!b || img === null) return;
      if (img && !S.runs) cut(S, b);
      ctx.save();
      ctx.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
      ctx.globalAlpha = v.a;
      if (S.runs && S.runs.length) slipped(ctx, S, v, b);
      else {   // no pattern: one pin walks to the real one
        const k = Math.floor(Math.min(1, v.u / 0.82) * STEPS) / STEPS;
        const p = S.from + (real(v) - S.from) * k;
        pin(ctx, Math.round(b.x0 + p * (b.x1 - b.x0)), b.y);
      }
      ctx.restore();
    },
  });
})();

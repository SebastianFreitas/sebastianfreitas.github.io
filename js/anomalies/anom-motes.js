/* anomalies: motes family. */
(function () {
  "use strict";

  const A = window.Anomalies;
  const GONE = 0.92, TRIES = 60, FEWEST = 20, TONES = 4;
  /* per form: how often it is rolled, and what the hit's scale is grown by */
  const WEIGHT = { ribbon: 3, scatter: 3, patch: 2, veil: 2, edge: 2 };
  const GROW = { veil: 0.9, edge: 1.4, ribbon: 0.9, patch: 1, scatter: 1.5 };
  /* per grain: from x, from y, loose x, loose y, home x, home y, step, size, delay, second home x, y */
  const F = 11;
  let g = new Float32Array(0), count = 0;

  const clamp = q => Math.max(0, Math.min(1, q));

  function pick(r) {
    const names = Object.keys(WEIGHT);
    let q = r() * names.reduce((s, n) => s + WEIGHT[n], 0);
    for (const n of names) {
      q -= WEIGHT[n];
      if (q < 0) return n;
    }
    return names[names.length - 1];
  }

  function start(S, v) {
    const B = window.Bridge, r = v.kit.rng(S.seed);
    const dir = B && B.ship && B.ship.face < 0 ? -1 : 1;
    const phone = !!(B && B.phone);
    S.few = phone ? 250 : 500;
    S.most = phone ? 600 : 1400;
    if (g.length < S.most * F) g = new Float32Array(S.most * F);
    count = S.few;
    S.in = 0.2 + r() * 0.1;
    S.snap = 0.28 + r() * 0.08;
    S.formed = Math.min(0.46, S.snap + 0.08 + r() * 0.06);
    S.steps = 3 + Math.floor(r() * 4);
    S.burst = 0.66 + r() * 0.1;
    S.per = (70 + r() * 60) * (v.H / 900) ** 2;
    S.tone = [];
    for (let i = 0; i < TONES; i++) S.tone.push(0.2 + (i + r()) * 0.3 / TONES);
    const form = pick(r), scale = (0.8 + r() * 0.4) * GROW[form];
    S.rand = r;
    S.placed = S.shape = false;
    const M = S.M = v.kit.foot.make(S, "motes", v, {
      form, scale, cell: 3, k: [1.2, 2.5], gain: 1.5, eat: [1, 1.8], stages: 1, thick: 2.5, maxW: 0.45 * v.W, maxH: 0.55 * v.H,
    });
    /* the loose grains: a stream from the entry edge to the shape, wider at the edge */
    const edge = dir > 0 ? v.W : 0, cx = M.x + M.w / 2, cy = M.y + M.h / 2;
    const tilt = (r() - 0.5) * v.H * 0.4, wide = 0.15 + r() * 0.15;
    for (let i = 0; i < S.most; i++) {
      const o = i * F, k = r();
      g[o + 2] = cx + (edge - cx) * k;
      g[o + 3] = cy + tilt * k + (r() + r() - 1) * v.H * wide * (0.3 + k);
      g[o] = dir > 0 ? v.W * (1.02 + r() * 0.5) : -v.W * (0.02 + r() * 0.5);
      g[o + 1] = g[o + 3] + tilt * 0.5 + (r() - 0.5) * v.H * 0.06;
      g[o + 7] = 1 + Math.floor(r() * 4);
      g[o + 8] = r() * 0.35;
    }
  }

  /* once, when the mask is ready: a home, a step and a second home for every grain */
  function place(S, v) {
    const M = S.M, r = S.rand, when = v.kit.foot.when, homes = [];
    S.placed = true;
    count = M.rec.marks = Math.round(Math.max(S.few, Math.min(S.most, M.cov * v.W * v.H / S.per)));
    /* the core comes in first and is kept most: packed there, thin at the rim */
    for (let t = 0; t < TRIES * count && homes.length < count; t++) {
      const x = M.x + r() * M.w, y = M.y + r() * M.h, at = when(M, x, y);
      if (at >= 0 && r() < 1 - 0.6 * at) homes.push([x, y, at]);
    }
    const found = homes.length;
    if (found < FEWEST) return;
    S.shape = true;
    for (let i = 0; i < count; i++) {
      const o = i * F, h = homes[i % found];
      let x = h[0], y = h[1], at = h[2];
      if (i >= found) {
        x += (r() - 0.5) * 12;
        y += (r() - 0.5) * 12;
        const near = when(M, x, y);
        if (near >= 0) at = near;
      }
      g[o + 4] = g[o + 9] = x;
      g[o + 5] = g[o + 10] = y;
      g[o + 6] = Math.ceil(at * S.steps);
      for (let t = 0; t < 12; t++) {
        const a = r() * 6.283, d = (0.3 + r() * 0.7) * 0.03 * v.H;
        const bx = x + Math.cos(a) * d, by = y + Math.sin(a) * d;
        if (when(M, bx, by) < 0) continue;
        g[o + 9] = bx;
        g[o + 10] = by;
        break;
      }
    }
  }

  function under(ctx, S, v) {
    const u = v.u, M = S.M;
    if (u >= GONE) return;
    if (!S.placed && M.ok) place(S, v);
    const step = u < S.snap ? -1 : Math.floor(clamp((u - S.snap) / (S.formed - S.snap)) * S.steps);
    const out = clamp((u - S.burst) / (GONE - S.burst)), push = 1 - (1 - out) * (1 - out);
    const moved = !v.still && u >= S.formed && u < S.burst ? Math.floor(v.t * 2) % 8 : -1;
    const cx = M.x + M.w / 2, cy = M.y + M.h / 2;
    ctx.fillStyle = v.kit.COL.pale;
    /* one tone at a time: grain i has tone i % TONES */
    for (let n = 0; n < TONES; n++) {
      ctx.globalAlpha = S.tone[n] * v.a * (1 - out * out);
      for (let i = n; i < count; i += TONES) {
        const o = i * F, size = g[o + 7];
        const p = clamp((u / S.in - g[o + 8]) / (1 - g[o + 8])), e = 1 - (1 - p) * (1 - p);
        let x = g[o] + (g[o + 2] - g[o]) * e, y = g[o + 1] + (g[o + 3] - g[o + 1]) * e;
        if (S.shape && step >= g[o + 6]) {
          const h = i % 8 === moved ? 9 : 4;
          x = g[o + h];
          y = g[o + h + 1];
        }
        if (out > 0) {
          const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1, far = push * v.W * (0.3 + g[o + 8] * 1.5);
          x += dx / d * far;
          y += dy / d * far;
        }
        ctx.fillRect(x - size / 2, y - size / 2, size, size);
      }
    }
    ctx.globalAlpha = 1;
  }

  A.reg({
    n: 38, name: "Gathering", fam: "motes", layer: "under", cost: 1, life: [7, 9], phone: true, still: true, inst: "g",
    line: () => count + " grains agree on a shape · shape not on file · shape is waiting",
    start, under,
  });
})();

/* anomalies: weather family. 36 Held Rain: rain falls, stops dead, hangs, then falls sideways.
   37 Standing Bolt: a crack grows in steps, stands, then drops to pieces. */
(function () {
  "use strict";

  const A = window.Anomalies;
  const COL = () => A.kit.COL;

  /* ---- 36 Held Rain ---- */
  const GONE = 0.92, TRIES = 8;
  /* per depth, back to front: fall speed in screen heights a second, alpha of pale (0: solid lift) */
  const FALL = [1.4, 1.8, 2.3], PALE = [0, 0.22, 0.4];
  /* the footprint's forms; per form: growth on top of the hit's scale, widest and
     tallest as shares of the screen, how hard the pattern eats */
  const WEIGHT = { veil: 3, edge: 2, scatter: 2, ribbon: 1, patch: 1 };
  const SHAPE = {
    veil: { grow: 1.8, w: 0.43, h: 0.72, eat: [0.5, 0.9] },
    edge: { grow: 4, w: 2.1, h: 0.67, eat: [0.15, 0.45] },
    ribbon: { grow: 1.1, w: 0.83, h: 0.78, eat: [0.25, 0.6] },
    patch: { grow: 2.6, w: 0.42, h: 0.61, eat: [0.35, 0.75] },
    scatter: { grow: 4, w: 0.76, h: 0.72, eat: [0.1, 0.35] },
  };

  const roll = (R, a, b) => a + (b - a) * R();

  function pick(R, weight) {
    const names = Object.keys(weight);
    let q = R() * names.reduce((s, n) => s + weight[n], 0);
    for (const n of names) {
      q -= weight[n];
      if (q < 0) return n;
    }
    return names[0];
  }

  /* the share of the screen the mask covers inside the clear view (under the top bar, over the instruments) */
  function seen(M, v) {
    const step = 8;
    let n = 0;
    for (let y = v.H * 100 / 900; y < v.H * 680 / 900; y += step) {
      for (let x = v.W * 190 / 1440; x < v.W * 1390 / 1440; x += step) if (A.kit.foot.when(M, x, y) >= 0) n++;
    }
    return n * step * step / (v.W * v.H);
  }

  /* slides the box into the clear view, which takes its pattern with it. A side cut by the
     screen's edge stays there, or the straight cut would show */
  function fit(M, v) {
    const slide = (at, size, full, lo, hi) => at <= 0 || at + size >= full - 0.5 ? at :
      Math.max(Math.min(lo, hi - size), Math.min(Math.max(lo, hi - size), at));
    M.x = M.rec.box[0] = slide(M.x, M.w, v.W, v.W * 190 / 1440, v.W * 1390 / 1440);
    M.y = M.rec.box[1] = slide(M.y, M.h, v.H, v.H * 100 / 900, v.H * 680 / 900);
  }

  /* judges the newest mask; while less than 3 or more than 12% of the screen shows in the
     clear view, places the rolled form again from the same stream, one build a frame. The
     nearest one is left in S.M; true once it is settled */
  function settle(S, v, fresh) {
    const M = S.next;
    if (!M.ok) return false;
    fit(M, v);
    const c = seen(M, v), miss = Math.max(0, 0.032 - c, c - 0.116);
    if (miss < S.off) { S.off = miss; S.M = M; }
    if (!miss || S.tries >= TRIES) return true;
    if (!fresh) {
      S.tries++;
      S.next = A.kit.foot.make(S, "rain", v, Object.assign({ seed: Math.floor(S.R() * 4294967296) }, S.opts));
    }
    return false;
  }

  /* drops at rolled places in the mask, each with the slanted run [y0, y1] of kept mask through it */
  function place(S, v) {
    const M = S.M, R = S.R, step = M.cell;
    const count = Math.round(Math.max(40, Math.min(160, M.cov * v.W * v.H / S.area)));
    const inside = (x, y, py) => A.kit.foot.when(M, x + S.slant * (y - py), y) >= 0;
    S.drops = [];
    for (let i = 0; i < 8000 && S.drops.length < count; i++) {
      const px = M.x + R() * M.w, py = M.y + R() * M.h, g = A.kit.foot.when(M, px, py);
      if (g < 0) continue;
      let y0 = py, y1 = py;
      while (inside(px, y0 - step, py)) y0 -= step;
      while (inside(px, y1 + step, py)) y1 += step;
      const run = y1 - y0;
      if (run < 0.035 * v.H) continue;
      const d = S.drops.length % 3, len = Math.min((0.05 + d * 0.035 + R() * 0.04) * v.H, run / 2);
      /* home: where it hangs, the whole strand inside the run */
      const y = y0 + len + (py - y0) / run * (run - len);
      S.drops.push({ d, g, y0, y1, len, y, x: px + S.slant * (y - py) });
    }
    M.rec.marks = S.drops.length;
  }

  A.reg({
    n: 36, name: "Held Rain", fam: "weather", layer: "under", cost: 1, life: [6, 8], phone: true, still: true, inst: "drift",
    line: () => "rain at 90 m · no cloud, no ground · holding position",
    start(S, v) {
      const R = S.R = A.kit.rng(S.seed);
      S.slant = roll(R, -0.32, 0.32);
      S.area = roll(R, 1300, 2600) * (v.H / 900) * (v.H / 900);
      S.halt = roll(R, 0.24, 0.38);
      S.turn = roll(R, 0.55, 0.68);
      S.grow = roll(R, 0.08, 0.2);
      S.side = R() < 0.5 ? -1 : 1;
      S.speed = roll(R, 0.8, 1.25);
      const form = pick(R, WEIGHT), a = -Math.atan(S.slant);   // strands lie along the fall
      S.drops = null;
      const q = SHAPE[form];
      S.opts = { form, scale: roll(R, 1, 1.5) * q.grow, cell: 4, k: [1, 2.2], eat: q.eat, gain: form === "scatter" ? 1.8 : 1.6, stages: 1, thick: 8, maxW: q.w * v.W, maxH: q.h * v.H, turn: [a - 0.03, a + 0.03] };
      S.M = S.next = A.kit.foot.make(S, "rain", v, S.opts);
      S.tries = 1; S.off = Infinity; S.fresh = true; S.settled = false;
    },
    under(ctx, S, v) {
      const fresh = S.fresh;   // start built a mask in this frame
      S.fresh = false;
      if (v.u <= 0) return;
      if (!S.settled) { S.settled = settle(S, v, fresh); return; }
      if (!S.drops) place(S, v);
      const dur = v.t / v.u, halt = S.halt * dur, t = Math.min(v.t, halt), grown = v.u / S.grow;
      const q = Math.max(0, (v.u - S.turn) / (GONE - S.turn)), k = Math.hypot(S.slant, 1), ux = S.slant / k, uy = 1 / k;
      ctx.save();
      for (let d = 0; d < 3; d++) {
        const speed = FALL[d] * S.speed * v.H, side = S.side * (v.W * 1.1 + v.H * 0.2) * q * q * (1 + d * 0.25);
        ctx.globalAlpha = v.a * (PALE[d] || 1);
        ctx.fillStyle = PALE[d] ? COL().pale : COL().lift;
        ctx.beginPath();
        for (let i = d; i < S.drops.length; i += 3) {
          const p = S.drops[i];
          if (grown < p.g) continue;
          const len = p.len, per = p.y1 - p.y0 - len, top = p.y0 + len;
          const y = top + ((p.y - top - speed * (halt - t)) % per + per) % per;
          const x = p.x + S.slant * (y - p.y) + side;
          const w = len * 0.028 + 0.5, bx = x - ux * len * 0.16, by = y - uy * len * 0.16;
          ctx.moveTo(x - ux * len, y - uy * len);
          ctx.lineTo(bx + uy * w, by - ux * w);
          ctx.lineTo(x, y);
          ctx.lineTo(bx - uy * w, by + ux * w);
          ctx.closePath();
        }
        ctx.fill();
      }
      ctx.restore();
    },
  });

  /* ---- 37 Standing Bolt ---- */
  const BLACK = "#05070a", DROP = 0.09, BREAKS = 10;   // the pieces let go in this many groups
  /* as SHAPE above, for the bolt */
  const FORKS = { ribbon: 3, veil: 3, edge: 2, scatter: 1, patch: 1 };
  const LIMB = {
    veil: { grow: 1.8, w: 0.56, h: 0.87, eat: [0.3, 0.7] },
    edge: { grow: 4, w: 2.1, h: 0.78, eat: [0.05, 0.3] },
    ribbon: { grow: 1.2, w: 0.9, h: 0.89, eat: [0.1, 0.35] },
    patch: { grow: 2.6, w: 0.56, h: 0.83, eat: [0.3, 0.7] },
    scatter: { grow: 6, w: 0.9, h: 0.83, eat: [0, 0.2] },
  };

  /* a jagged run from (x0, y0) to (x1, y1) as n pieces, width w0 to w1; d0 is the
     distance from the corner at its root. n2 = (nx, ny) points to its left side */
  function chain(R, out, x0, y0, x1, y1, n, jag, w0, w1, d0) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (nx > 0) { nx = -nx; ny = -ny; }
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const end = i === 0 || i === n, f = end ? i / n : (i + (R() - 0.5) * 0.6) / n;
      const o = end ? 0 : (i % 2 ? 1 : -1) * (0.3 + R() * 0.7) * jag;
      pts.push({ x: x0 + (x1 - x0) * f + nx * o, y: y0 + (y1 - y0) * f + ny * o, w: w0 + (w1 - w0) * i / n, d: d0 + len * f });
    }
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[i + 1];
      out.push({ a, b, nx, ny, d: a.d, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, spin: (R() - 0.5) * 1.6, at: 0 });
    }
    return pts;
  }

  /* one corner of a falling or still piece: turned by (c, s) about its centre, dropped by dy */
  function corner(ctx, p, x, y, c, s, dy, first) {
    const u = x - p.cx, w = y - p.cy, px = p.cx + u * c - w * s, py = p.cy + dy + u * s + w * c;
    if (first) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }

  /* adds to the path the part of every showing piece, standing or falling, from f0 to f1 across
     its width, 0.5 being the left edge. All wind one way, so overlaps do not cancel */
  function trace(ctx, S, v, step, f0, f1, falling) {
    ctx.beginPath();
    for (let i = 0; i < S.parts.length; i++) {
      const p = S.parts[i], q = Math.max(0, (v.u - p.at) / DROP);
      if (p.d >= step || q >= 1 || q > 0 !== falling) continue;
      const a = p.a, b = p.b, x = p.nx, y = p.ny, g0 = p.flip ? f1 : f0, g1 = p.flip ? f0 : f1;
      const c = q ? Math.cos(p.spin * q) : 1, s = q ? Math.sin(p.spin * q) : 0, dy = v.H * 1.3 * q * q;
      corner(ctx, p, a.x + x * a.w * g1, a.y + y * a.w * g1, c, s, dy, true);
      corner(ctx, p, b.x + x * b.w * g1, b.y + y * b.w * g1, c, s, dy);
      corner(ctx, p, b.x + x * b.w * g0, b.y + y * b.w * g0, c, s, dy);
      corner(ctx, p, a.x + x * a.w * g0, a.y + y * a.w * g0, c, s, dy);
      ctx.closePath();
    }
  }

  /* the black pieces and their pale side */
  function paint(ctx, S, v, step, a, falling) {
    ctx.globalAlpha = a;
    ctx.fillStyle = BLACK;
    trace(ctx, S, v, step, -0.5, 0.5, falling);
    ctx.fill();
    ctx.globalAlpha = a * 0.45;
    ctx.fillStyle = COL().pale;
    trace(ctx, S, v, step, 0.08, 0.5, falling);
    ctx.fill();
  }

  /* the cache, cropped to the whole tree on screen, on whole device px */
  function crop(S, v) {
    let l = v.W, t = v.H, r = 0, b = 0;
    for (const p of S.parts) {
      for (const q of [p.a, p.b]) {
        const h = q.w / 2 + 1;
        l = Math.min(l, q.x - h); r = Math.max(r, q.x + h);
        t = Math.min(t, q.y - h); b = Math.max(b, q.y + h);
      }
    }
    const d = v.dpr, x = Math.floor(Math.max(0, l) * d), y = Math.floor(Math.max(0, t) * d);
    const c = S.cache || (S.cache = document.createElement("canvas"));
    c.width = Math.max(1, Math.ceil(Math.min(v.W, r) * d) - x);
    c.height = Math.max(1, Math.ceil(Math.min(v.H, b) * d) - y);
    S.cx = x / d; S.cy = y / d;
    S.drawn = -1;
  }

  /* points of the footprint joined into a tree from its core outwards, then cut into pieces */
  function grow(S, v) {
    const M = S.M, R = S.R, when = A.kit.foot.when;
    const most = window.Bridge && window.Bridge.phone ? 90 : 160;
    let pitch = S.pitch, nodes;
    for (;;) {
      nodes = [];
      for (let y = M.y; y < M.y + M.h; y += pitch) {
        for (let x = M.x; x < M.x + M.w; x += pitch) {
          const px = x + R() * pitch, py = y + R() * pitch, g = when(M, px, py);
          if (g >= 0) nodes.push({ x: px, y: py, g, s: 0, w: 0, ux: 0, uy: 0, up: null, kids: 0 });
        }
      }
      if (nodes.length > most) pitch *= 1.25;
      else if (nodes.length < 50 && pitch === S.pitch && S.pitch > 0.025 * v.H) pitch = S.pitch *= 0.85;   // a thin roll is sampled finer
      else break;
    }
    /* points that arrive together are taken outwards from the middle of the earliest */
    let low = 2, mx = 0, my = 0, k = 0;
    for (const p of nodes) low = Math.min(low, p.g);
    for (const p of nodes) if (p.g === low) { mx += p.x; my += p.y; k++; }
    mx /= k; my /= k;
    nodes.sort((a, b) => a.g - b.g || Math.hypot(a.x - mx, a.y - my) - Math.hypot(b.x - mx, b.y - my));

    for (let i = 1; i < nodes.length; i++) {
      const c = nodes[i];
      let best = Infinity;
      for (let j = 0; j < i; j++) {
        const p = nodes[j], dx = c.x - p.x, dy = c.y - p.y, d = Math.hypot(dx, dy);
        if (d > 5 * pitch) continue;
        /* a sharp turn back counts as farther away, and so does a jump over a hole */
        const hole = when(M, (p.x + c.x) / 2, (p.y + c.y) / 2) < 0 ? 1.4 : 1;
        const score = d * hole * (p.up ? 1 + 0.7 * (1 - (dx * p.ux + dy * p.uy) / d) : 1);
        if (score < best) { best = score; c.up = p; c.ux = dx / d; c.uy = dy / d; }
      }
      if (c.up) c.up.kids++;
    }

    for (const p of nodes) p.w = p.kids ? S.root + (S.tip - S.root) * p.g : 0;
    const links = nodes.filter(p => p.up);
    let spare = 220 - links.length;    // long links take a second piece while there is room
    S.parts = [];
    for (const c of links) {
      const p = c.up, len = Math.hypot(c.x - p.x, c.y - p.y);
      c.s = Math.max(p.s, Math.min(S.steps - 1, Math.floor(c.g * S.steps)));
      const out = [];
      if (len > pitch && spare > 0) {
        const jag = (R() < 0.5 ? -1 : 1) * S.jag * len;
        for (let side = 1; side >= -1 && !out.length; side -= 2) {
          chain(R, out, p.x, p.y, c.x, c.y, 2, jag * side, p.w, c.w, 0);
          if (out.some(q => when(M, q.cx, q.cy) < 0)) out.length = 0;
        }
        if (out.length) spare--;
      }
      if (!out.length) chain(R, out, p.x, p.y, c.x, c.y, 1, 0, p.w, c.w, 0);
      for (const q of out) {
        q.d = c.s;
        q.flip = (q.b.x - q.a.x) * q.ny - (q.b.y - q.a.y) * q.nx < 0;
        S.parts.push(q);
      }
    }

    const order = S.parts.map((p, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(R() * (i + 1)), x = order[i];
      order[i] = order[j]; order[j] = x;
    }
    /* tips first: the pieces that arrived last go first */
    if (S.tips) order.sort((a, b) => S.parts[b].d - S.parts[a].d);
    for (let i = 0; i < order.length; i++) S.parts[order[i]].at = S.brk + S.spread * Math.floor(i * BREAKS / order.length) / (BREAKS - 1);
    M.rec.marks = S.parts.length;
  }

  A.reg({
    n: 37, name: "Standing Bolt", fam: "weather", layer: "under", cost: 1, life: [6, 8], phone: true, still: true, inst: "rad",
    bend: { glare: 0.5 },
    line: () => "discharge 9 km long · duration does not end · no sound yet",
    start(S, v) {
      const R = S.R = A.kit.rng(S.seed), W = v.W, H = v.H;
      S.pitch = roll(R, 0.045, 0.075) * H;
      S.jag = roll(R, 0.12, 0.3);
      S.root = roll(R, 0.014, 0.024) * H;
      S.tip = roll(R, 0.004, 0.007) * H;
      S.steps = 4 + Math.floor(R() * 4);
      S.grown = roll(R, 0.25, 0.4);
      S.brk = roll(R, 0.58, 0.68);
      S.spread = roll(R, 0.15, 0.22);
      S.tips = R() < 0.5;
      S.parts = null;
      S.fresh = true;
      const form = pick(R, FORKS), q = LIMB[form];
      S.M = A.kit.foot.make(S, "bolt", v, { form, scale: q.grow, cell: 8, k: [0.8, 1.8], gain: 2, eat: q.eat, stages: 1, maxW: q.w * W, maxH: q.h * H, thick: 12 });
    },
    under(ctx, S, v) {
      const fresh = S.fresh;   // one heavy step a frame: the mask, then the tree
      S.fresh = false;
      if (fresh || !S.M.ok) return;
      if (!S.parts) { grow(S, v); crop(S, v); return; }
      const step = Math.min(S.steps, Math.floor(v.u / S.grown * S.steps + 1e-6));
      let gone = 0;
      for (let i = 0; i < S.parts.length; i++) if (v.u > S.parts[i].at) gone++;
      const state = step * 1000 + gone, c = S.cache;
      if (state !== S.drawn) {
        const g = c.getContext("2d");
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, c.width, c.height);
        g.setTransform(v.dpr, 0, 0, v.dpr, -S.cx * v.dpr, -S.cy * v.dpr);
        paint(g, S, v, step, 1, false);
        S.drawn = state;
      }
      ctx.save();
      ctx.globalAlpha = v.a;
      if (step && gone < S.parts.length) ctx.drawImage(c, S.cx, S.cy, c.width / v.dpr, c.height / v.dpr);
      if (gone) paint(ctx, S, v, step, v.a, true);
      ctx.restore();
    },
    end(S) {
      if (S.cache) S.cache.width = S.cache.height = 1;
    },
  });
})();

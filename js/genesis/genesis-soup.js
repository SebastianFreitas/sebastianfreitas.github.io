/* genesis-soup.js — the "soup" beat: inside the flesh womb, a primordial
   soup of dots, mostly red, some blue; red eats the blue in held steps.
   Flat fills only, light from the left, no gradients, no smooth motion. */
window.GenSoup = (function () {
  "use strict";

  const PAL = {
    deep: "#2a0a10",
    wall: "#4a141c",
    mid: "#6b2029",
    lit: "#8e3037",
    rose: "#b8525a",
    blue: "#3f6f9a",
    blueLit: "#7fb0d6",
    gap: "#1a0407",
    back: "#2e0c11",
    roseShade: "#9c3b46",
  };

  const N_RED = 90;
  const N_BLUE = 14;
  const N_EXTRA = 56;
  const N_HUNT = 12;

  /* the last drift pose: soup ends on it and the eye beat starts from it */
  const FINAL_K = 13;

  function hash(i) {
    const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  }

  /* appear time of dot i: one of 0, 0.15 .. 0.60 s */
  function appear(i) {
    return Math.min(4, Math.floor(hash(i * 13 + 5000) * 5)) * 0.15;
  }

  /* radius factor while a dot appears: hidden, half, full */
  function appearScale(ta, t, reduced) {
    if (reduced || t >= ta + 0.15) return 1;
    return t >= ta ? 0.5 : 0;
  }

  let cacheKey = "";
  let reds = [];
  let blues = [];
  let extras = [];
  let hunters = [];
  let curW = 0;
  let curH = 0;

  function build(W, H) {
    const m = Math.min(W, H);
    reds = [];
    blues = [];
    extras = [];
    hunters = [];
    for (let i = 0; i < N_RED; i++) {
      const x = (0.12 + hash(i * 3 + 1) * 0.76) * W;
      const y = (0.18 + hash(i * 3 + 2) * 0.64) * H;
      const r = m * (0.006 + hash(i * 3 + 3) * 0.008);
      reds.push({ x, y, r, r0: r, eats: 0, ta: appear(i) });
    }
    for (let j = 0; j < N_BLUE; j++) {
      const i = N_RED + j;
      const x = (0.12 + hash(i * 3 + 1) * 0.76) * W;
      const y = (0.18 + hash(i * 3 + 2) * 0.64) * H;
      const r = m * (0.006 + hash(i * 3 + 3) * 0.008);
      /* nearest red dot is this blue dot's eater */
      let best = 0, bestD = Infinity;
      for (let k = 0; k < reds.length; k++) {
        const dx = reds[k].x - x, dy = reds[k].y - y;
        const d = dx * dx + dy * dy;
        if (d < bestD) { bestD = d; best = k; }
      }
      blues.push({ x, y, r, eater: best, nearRed: best, bestD, alive: false, te: 0, ta: appear(i) });
    }
    /* the 4 blues farthest from their nearest red survive the beat; ties
       go to the lower index */
    const order = blues.map((b, j) => j).sort((a, b) => blues[b].bestD - blues[a].bestD);
    const survivors = order.slice(0, 4);
    for (let s = 0; s < survivors.length; s++) {
      const b = blues[survivors[s]];
      b.alive = true;
      b.eater = -1;
      b.te = Infinity;
    }
    for (let j = 0; j < blues.length; j++) blues[j].i = N_RED + j;

    /* extra blues, their own list: same region and radii, kept clear of the
       survivors' final spots; all of them are eaten */
    const surv = calcFinalBlues(m);
    const meals = [];
    for (let j = 0; j < blues.length; j++) if (!blues[j].alive) meals.push(blues[j]);
    extras = [];
    for (let i = N_RED + N_BLUE; extras.length < N_EXTRA; i++) {
      const x = (0.12 + hash(i * 3 + 1) * 0.76) * W;
      const y = (0.18 + hash(i * 3 + 2) * 0.64) * H;
      const r = m * (0.006 + hash(i * 3 + 3) * 0.008);
      let clear = true;
      for (let s = 0; s < surv.length; s++) {
        if (Math.hypot(x - surv[s].x, y - surv[s].y) < 0.08 * m) clear = false;
      }
      if (!clear) continue;
      const e = { x, y, r, i, alive: false, te: 0, ta: appear(i) };
      extras.push(e);
      meals.push(e);
    }

    /* hunters: one per cell of a 4x3 grid over the dots' area, the red
       nearest each cell centre (rows 0.26 / 0.5 / 0.74 H) */
    hunters = [];
    const picked = [];
    for (let c = 0; c < N_HUNT; c++) {
      /* two cells (top row col 1, bottom row col 2) sit on the middle column */
      const gx = (c === 1 || c === 10 ? 0.5 : 0.12 + 0.76 * ((c % 4) + 0.5) / 4) * W;
      const gy = (0.18 + 0.64 * (Math.floor(c / 4) + 0.5) / 3) * H;
      let near = -1, nearD = Infinity;
      for (let i = 0; i < reds.length; i++) {
        if (picked.indexOf(i) >= 0) continue;
        const d = Math.hypot(reds[i].x - gx, reds[i].y - gy);
        if (d < nearD) { nearD = d; near = i; }
      }
      picked.push(near);
    }
    for (let h = 0; h < picked.length; h++) {
      const hr = reds[picked[h]];
      hr.hunter = true;
      hr.ta = 0;
      hr.r0 = hr.r = Math.max(hr.r0, 0.010 * m);
      hunters.push({ ri: picked[h], meals: [], shiftX: 0, shiftY: 0 });
    }
    /* each hunter eats at most ceil(meals / hunters); meals go nearest-first
       (by distance to the nearest hunter) to the nearest hunter with room */
    const cap = Math.ceil(meals.length / hunters.length);
    const mealD = (q, h) => Math.hypot(reds[hunters[h].ri].x - meals[q].x, reds[hunters[h].ri].y - meals[q].y);
    const mealNear = meals.map((e, q) => {
      let d = Infinity;
      for (let h = 0; h < hunters.length; h++) d = Math.min(d, mealD(q, h));
      return d;
    });
    const mealOrder = meals.map((e, q) => q).sort((a, b) => mealNear[a] - mealNear[b] || a - b);
    for (let o = 0; o < mealOrder.length; o++) {
      const q = mealOrder[o];
      let best = -1, bestD = Infinity;
      for (let h = 0; h < hunters.length; h++) {
        if (hunters[h].meals.length >= cap) continue;
        const d = mealD(q, h);
        if (d < bestD) { bestD = d; best = h; }
      }
      hunters[best].meals.push(meals[q]);
    }
    /* greedy chain nearest-first, then meals spread evenly over 1.0..6.3 s,
       each hunter on its own stagger */
    for (let h = 0; h < hunters.length; h++) {
      const hu = hunters[h];
      let cx = reds[hu.ri].x, cy = reds[hu.ri].y;
      const left = hu.meals.slice();
      const chain = [];
      while (left.length) {
        let bi = 0, bd = Infinity;
        for (let q = 0; q < left.length; q++) {
          const d = Math.hypot(left[q].x - cx, left[q].y - cy);
          if (d < bd) { bd = d; bi = q; }
        }
        const nx = left.splice(bi, 1)[0];
        chain.push(nx);
        cx = nx.x; cy = nx.y;
      }
      /* walk the chain home-last: the hunter ends near its own grid cell */
      chain.reverse();
      hu.meals = chain;
      const lo = 1.0 + 0.04 * h;
      const hi = 6.3 - 0.04 * ((h * 5) % 12);
      for (let q = 0; q < chain.length; q++) {
        chain[q].te = chain.length === 1 ? (lo + hi) / 2 : lo + (hi - lo) * q / (chain.length - 1);
      }
    }
    curW = W; curH = H;
  }

  function growth(r0, eats) {
    return r0 * Math.pow(1.3, Math.min(eats, 6));
  }

  function jitter(i, k, m) {
    return [(hash(i * 7 + k) - 0.5) * m * 0.012, (hash(i * 7 + k + 1000) - 0.5) * m * 0.012];
  }

  /* where a hunter stands at time t and how big: home, beside the blue,
     covering it, then on its spot one step bigger; stays there after */
  function hunterState(hu, t, k, m) {
    const d = reds[hu.ri];
    let eats = 0, cur = -1;
    for (let q = 0; q < hu.meals.length; q++) {
      if (t >= hu.meals[q].te) eats++;
      if (t >= hu.meals[q].te - 0.5) cur = q;
    }
    const jr = jitter(hu.ri, k, m);
    if (cur < 0) return { x: d.x + jr[0], y: d.y + jr[1], r: growth(d.r0, 0) };
    const b = hu.meals[cur];
    const jb = jitter(b.i, k, m);
    const bx = b.x + jb[0], by = b.y + jb[1];
    if (t >= b.te) {
      const last = cur === hu.meals.length - 1;
      return {
        x: bx + (last ? hu.shiftX : 0),
        y: by + (last ? hu.shiftY : 0),
        r: growth(d.r0, eats),
      };
    }
    const r = growth(d.r0, eats);
    if (t >= b.te - 0.25) return { x: bx + 0.2 * b.r - r, y: by, r };
    return { x: bx - b.r - r, y: by, r };
  }

  /* where survivor b stands at time t: its jitter, then pushed away from its
     nearest red in two held steps */
  function survivorAt(b, t, k, m, reduced) {
    const jb = jitter(b.i, k, m);
    let x = b.x + jb[0], y = b.y + jb[1];
    const steps = reduced ? 2 : (t >= 6.0 ? 1 : 0) + (t >= 6.5 ? 1 : 0);
    if (steps > 0) {
      const red = reds[b.nearRed];
      let dx = b.x - red.x, dy = b.y - red.y;
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      x += dx / len * 0.02 * m * steps;
      y += dy / len * 0.02 * m * steps;
    }
    return { x, y, r: b.r };
  }

  /* all hunter discs at time t, pushed apart until no two overlap and none
     covers a survivor (0.003 m margin), kept inside the frame */
  function hunterLayout(t, k, m, reduced) {
    const sts = hunters.map((hu) => hunterState(hu, t, k, m));
    const sv = [];
    for (let j = 0; j < blues.length; j++) if (blues[j].alive) sv.push(survivorAt(blues[j], t, k, m, reduced));
    const gap = 0.003 * m;
    for (let pass = 0; pass < 300; pass++) {
      let moved = false;
      for (let h = 0; h < sts.length; h++) {
        const a = sts[h];
        for (let s = 0; s < sv.length; s++) {
          const dx = a.x - sv[s].x, dy = a.y - sv[s].y;
          const d = Math.hypot(dx, dy) || 1e-6;
          const need = a.r + sv[s].r + gap;
          if (d < need) {
            a.x += dx / d * (need - d) * 1.01; a.y += dy / d * (need - d) * 1.01;
            moved = true;
          }
        }
        for (let g = h + 1; g < sts.length; g++) {
          const c = sts[g];
          const dx = a.x - c.x, dy = a.y - c.y;
          const d = Math.hypot(dx, dy) || 1e-6;
          const need = a.r + c.r + gap;
          if (d < need) {
            const e = (need - d) / 2 * 1.01;
            a.x += dx / d * e; a.y += dy / d * e;
            c.x -= dx / d * e; c.y -= dy / d * e;
            moved = true;
          }
        }
      }
      if (!moved) break;
      for (let h = 0; h < sts.length; h++) {
        const a = sts[h];
        a.x = Math.min(0.94 * curW - a.r, Math.max(0.06 * curW + a.r, a.x));
        a.y = Math.min(curH - a.r, Math.max(a.r, a.y));
      }
    }
    return sts;
  }

  function drawShaded(ctx, x, y, r, fill, shade, m) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.arc(x + r * 0.35, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function ensure(W, H) {
    const key = W + "x" + H;
    if (key !== cacheKey) {
      cacheKey = key;
      build(W, H);
    }
  }

  function drawBackdrop(ctx, W, H) {
    /* backdrop: a cavity wall seen through two sheets of flesh with openings */
    const items = backdropItems(W, H);
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it.layer) {
        ctx.beginPath();
        for (let j = 0; j < it.holes.length; j++) addPoly(ctx, it.holes[j]);
        addPoly(ctx, it.frame);
        ctx.fillStyle = it.fill;
        ctx.fill("evenodd");
        ctx.save();
        ctx.clip("evenodd");
        ctx.fillStyle = it.faceFill;
        for (let j = 0; j < it.holes.length; j++) {
          const h = it.holes[j];
          ctx.beginPath();
          ctx.moveTo(h[0][0] + it.dx, h[0][1] + it.dy);
          for (let k = 1; k < h.length; k++) ctx.lineTo(h[k][0] + it.dx, h[k][1] + it.dy);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      } else {
        ctx.beginPath();
        addPoly(ctx, it.pts);
        ctx.fillStyle = it.fill;
        ctx.fill();
      }
    }
  }

  /* clip to one sheet's holes ("near" or "far"): what is drawn next shows only through them.
     The holes as drawBackdrop cuts them, not shifted by dx/dy: the shifted copy is only the lit lip painted on the sheet. */
  function clipHoles(ctx, W, H, layer) {
    const items = backdropItems(W, H);
    const it = items[layer === "far" ? 3 : 4];
    ctx.beginPath();
    for (let j = 0; j < it.holes.length; j++) addPoly(ctx, it.holes[j]);
    ctx.clip();
  }

  function addPoly(ctx, pts) {
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
  }

  /* the cavity: far wall and two perforated sheets, built once per (W, H) */
  let bdKey = "";
  let bdItems = [];

  /* cx, cy, a, b, n, seed, lean (x shift at the top and bottom, in W): uneven on purpose, two small ones */
  const FAR_HOLES = [
    [0.060, 0.470, 0.105, 0.400, 3.0, 700, 0.015],
    [0.262, 0.570, 0.058, 0.290, 2.6, 710, -0.015],
    [0.258, 0.175, 0.044, 0.068, 2.4, 715, 0],
    [0.472, 0.500, 0.128, 0.420, 3.4, 720, 0.020],
    [0.705, 0.440, 0.050, 0.330, 2.8, 730, -0.018],
    [0.708, 0.872, 0.038, 0.054, 2.4, 735, 0],
    [0.900, 0.520, 0.118, 0.400, 3.2, 740, -0.015],
  ];
  const NEAR_HOLES = [
    [0.022, 0.52, 0.056, 0.40, 3.0, 800, 56, 2, 3, 5, 0.5, 0.012],
    [0.515, 0.49, 0.385, 0.455, 3.6, 810, 120, 4, 7, 11, 0.2, 0],
    [0.985, 0.47, 0.045, 0.43, 3.0, 820, 56, 2, 3, 5, 0.5, -0.010],
  ];

  function backdropItems(W, H) {
    const key = W + "x" + H;
    if (key === bdKey) return bdItems;
    bdKey = key;
    const TAU = Math.PI * 2;
    const sg = (v) => (v < 0 ? -1 : 1);
    function hole(cx, cy, a, b, n, seed, N, f1, f2, f3, xk, lean) {
      const p1 = hash(seed) * TAU, p2 = hash(seed + 1) * TAU, p3 = hash(seed + 2) * TAU;
      const pts = [];
      for (let i = 0; i < N; i++) {
        const t = (TAU * i) / N, c = Math.cos(t), s = Math.sin(t);
        const ux = sg(c) * Math.pow(Math.abs(c), 2 / n);
        const uy = sg(s) * Math.pow(Math.abs(s), 2 / n);
        const k = 1 + 0.05 * Math.sin(f1 * t + p1) + 0.035 * Math.sin(f2 * t + p2) + 0.02 * Math.sin(f3 * t + p3);
        pts.push([W * (cx + a * (1 + (k - 1) * xk) * ux + (lean || 0) * k * uy), H * (cy + b * k * uy)]);
      }
      return pts;
    }
    const frame = [[0, 0], [W, 0], [W, H], [0, H]];
    const lit = [[0, 0]], deep = [[W, 0]];
    for (let i = 0; i <= 40; i++) {
      const y = i / 40;
      const ql = Math.max(0, 1 - Math.pow((y - 0.5) / 0.6, 2));
      const qd = Math.max(0, 1 - Math.pow((y - 0.5) / 0.7, 2));
      lit.push([W * (0.27 + 0.2 * Math.sqrt(ql)), H * y]);
      deep.push([W * (0.9 - 0.17 * Math.sqrt(qd)), H * y]);
    }
    lit.push([0, H]);
    deep.push([W, H]);

    const items = [
      { pts: frame, fill: "#5f1c25" },
      { pts: lit, fill: "#70232d" },
      { pts: deep, fill: "#54181f" },
    ];
    const far = FAR_HOLES.map((h) => hole(h[0], h[1], h[2], h[3], h[4], h[5], 56, 2, 3, 5, 0.5, h[6]));
    items.push({ layer: true, frame, holes: far, fill: "#3c1017", faceFill: "#4a141c", dx: 0.013 * W, dy: 0.005 * W });
    const near = NEAR_HOLES.map((h) => hole(h[0], h[1], h[2], h[3], h[4], h[5], h[6], h[7], h[8], h[9], h[10], h[11]));
    items.push({ layer: true, frame, holes: near, fill: "#26080d", faceFill: "#330b11", dx: 0.018 * W, dy: 0.006 * W });

    bdItems = items;
    return items;
  }

  function finalReds(W, H) {
    ensure(W, H);
    const m = Math.min(W, H);
    const k = FINAL_K;
    const out = [];
    for (let i = 0; i < reds.length; i++) {
      const d = reds[i];
      const x = d.x + (hash(i * 7 + k) - 0.5) * m * 0.012;
      const y = d.y + (hash(i * 7 + k + 1000) - 0.5) * m * 0.012;
      out.push({ x, y, r: d.r0 });
    }
    const sts = hunterLayout(Infinity, k, m, false);
    for (let h = 0; h < hunters.length; h++) {
      const st = sts[h];
      out[hunters[h].ri] = { x: st.x, y: st.y, r: st.r };
    }
    return out;
  }

  function calcFinalBlues(m) {
    const k = FINAL_K;
    const out = [];
    for (let j = 0; j < blues.length; j++) {
      const b = blues[j];
      if (!b.alive) continue;
      const i = reds.length + j;
      let x = b.x + (hash(i * 7 + k) - 0.5) * m * 0.012;
      let y = b.y + (hash(i * 7 + k + 1000) - 0.5) * m * 0.012;
      const red = reds[b.nearRed];
      let dx = b.x - red.x, dy = b.y - red.y;
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      dx /= len; dy /= len;
      x += dx * 0.02 * m * 2;
      y += dy * 0.02 * m * 2;
      out.push({ x, y, r: b.r });
    }
    return out;
  }

  function finalBlues(W, H) {
    ensure(W, H);
    return calcFinalBlues(Math.min(W, H));
  }

  function draw(ctx, W, H, t, reduced) {
    if (!W || !H) return;
    if (t < 0) t = 0;

    const m = Math.min(W, H);
    ensure(W, H);

    drawBackdrop(ctx, W, H);

    /* drift: held steps, a new pose every 0.5 s (frozen past t=6.5 or reduced) */
    const tDrift = Math.min(t, FINAL_K / 2);
    const k = reduced ? 0 : Math.floor(tDrift * 2);

    /* draw the reds that never eat */
    for (let i = 0; i < reds.length; i++) {
      const d = reds[i];
      if (d.hunter) continue;
      const jr = jitter(i, k, m);
      const sc = appearScale(d.ta, t, reduced);
      if (!sc) continue;
      drawShaded(ctx, d.x + jr[0], d.y + jr[1], d.r0 * sc, PAL.rose, PAL.roseShade, m);
    }

    /* draw remaining blues, old and extra */
    const all = blues.concat(extras);
    for (let j = 0; j < all.length; j++) {
      const b = all[j];
      if (!b.alive && t >= b.te) continue;
      const sc = appearScale(b.ta, t, reduced);
      if (!sc) continue;
      const jb = jitter(b.i, k, m);
      let x = b.x + jb[0], y = b.y + jb[1];
      if (b.alive) {
        /* cornered: two held steps push the survivor further from its
           nearest red, away in a straight line */
        const steps = reduced ? 2 : (t >= 6.0 ? 1 : 0) + (t >= 6.5 ? 1 : 0);
        if (steps > 0) {
          const red = reds[b.nearRed];
          let dx = b.x - red.x, dy = b.y - red.y;
          const len = Math.sqrt(dx * dx + dy * dy) || 1;
          dx /= len; dy /= len;
          x += dx * 0.02 * m * steps;
          y += dy * 0.02 * m * steps;
        }
      }
      drawShaded(ctx, x, y, b.r * sc, PAL.blueLit, PAL.blue, m);
    }

    /* hunters on top */
    const sts = hunterLayout(t, k, m, reduced);
    for (let h = 0; h < hunters.length; h++) {
      const st = sts[h];
      const sc = appearScale(0, t, reduced);
      drawShaded(ctx, st.x, st.y, st.r * sc, PAL.rose, PAL.roseShade, m);
    }
  }

  return { draw, drawBackdrop, finalReds, finalBlues, clipHoles, shaded: drawShaded, PAL };
})();

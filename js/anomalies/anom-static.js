/* anomalies: static family. 34 Static Front: patches of TV static, shaped like things that grow in nature, come up, hang or drift, and leave. */
(function () {
  "use strict";

  const A = window.Anomalies;
  const CELL = 3, SIDE = 128, TILES = 4, HZ = 12, EDGE_HZ = 4;
  /* dark to pale, and the share of cells up to each: the palest is 15% */
  const TONES = [[11, 14, 17], [35, 44, 51], [74, 86, 95], [138, 151, 159]], UPTO = [0.32, 0.62, 0.85, 1];
  const PICKS = 32, VARS = 8, THIN = 8;
  const FORMS = { veil: 3, edge: 3, ribbon: 3, scatter: 2, patch: 1 };
  const COVER = 0.45, TILT = 0.07;      /* all boxes of a hit, of the screen; radians off level */

  function tile(v, i, r) {
    const c = v.kit.scratch(340 + i, SIDE, SIDE), g = c.getContext("2d");
    const img = g.createImageData(SIDE, SIDE), px = img.data;
    for (let j = 0; j < px.length; j += 4) {
      const q = r();
      let n = 0;
      while (q >= UPTO[n]) n++;
      px[j] = TONES[n][0]; px[j + 1] = TONES[n][1]; px[j + 2] = TONES[n][2]; px[j + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return g.createPattern(c, "repeat");
  }

  function start(S, v) {
    const r = v.kit.rng(S.seed);
    S.pats = [];
    for (let i = 0; i < TILES; i++) S.pats.push(tile(v, i, r));
    S.picks = [];
    for (let i = 0; i < PICKS; i++) S.picks.push({ t: i % TILES, x: Math.floor(r() * SIDE), y: Math.floor(r() * SIDE) });
    const q = r(), count = q < 0.6 ? 1 : q < 0.9 ? 2 : 3;
    /* each mask gets an equal share of the cover, wider than tall */
    const share = COVER / count, wide = Math.min(0.95, Math.sqrt(share * 2));
    S.masks = [];
    for (let i = 0; i < count; i++) {
      const seed = (r() * 4294967296) >>> 0, flip = r() < 0.5 ? 0 : Math.PI;
      const M = v.kit.foot.make(S, "static", v, {
        seed, cell: CELL, forms: FORMS, scale: 1 + 0.7 * r(), turn: [flip - TILT, flip + TILT],
        eat: [0.2, 0.8], maxW: v.W * wide, maxH: v.H * share / wide,
      });
      S.masks.push({
        M, alpha: 0.7 + 0.3 * r(), cap: Math.max(0, r() * 150 - 30), dx: 0, ph: Math.floor(r() * VARS),
        grow: 0.15 + 0.25 * r(), out: 0.6 + 0.25 * r(), recede: r() < 0.6,
      });
    }
    S.rows = [];
    const n = 5 + Math.floor(r() * 4);
    for (let i = 0; i < n; i++)
      S.rows.push({ y: (i + 0.2 + 0.6 * r()) / n - 0.5, h: 2 + 4 * r(), x: r() - 0.5, len: 0.9 + 0.9 * r() });
  }

  /* how far a mask is grown: in over its first stretch, and back out if it recedes */
  function growth(m, u) {
    if (m.recede && u > m.out) return (1 - u) / (1 - m.out);
    return u / m.grow;
  }

  /* the mask's left edge now: its drift, and a tear that steps 0 to 2 cells at EDGE_HZ */
  function left(m, v) {
    if (v.still) return m.M.x;
    const k = Math.floor(v.t * EDGE_HZ) + m.ph;
    return m.M.x + m.dx + ((k * 5) % VARS) % 3 * m.M.cell;
  }

  /* the mask's covered texels [x, y, w, h], one texel wider all round: all that needs blitting */
  function bounds(mask) {
    const W = mask.width, H = mask.height, c = document.createElement("canvas");
    c.width = W; c.height = H;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(mask, 0, 0);
    const d = g.getImageData(0, 0, W, H).data;
    let l = W, t = H, r = -1, b = -1;
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++)
        if (d[(y * W + x) * 4 + 3]) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = y; }
    if (r < 0) return [0, 0, W, H];
    l = Math.max(0, l - 1); t = Math.max(0, t - 1);
    return [l, t, Math.min(W, r + 2) - l, Math.min(H, b + 2) - t];
  }

  /* this instant's grain, one texel a cell, cut to the mask and blown up to its box;
     the canvas is redrawn only when the grain or the growth steps on */
  function patch(ctx, S, v, m, i) {
    const M = m.M, grown = Math.min(1, growth(m, v.u)), mask = v.kit.foot.at(M, grown);
    if (!mask) return;
    const [l, t, w, h] = m.crop || (m.crop = bounds(M.stages[M.n - 1]));
    const step = Math.floor(v.t * HZ), c = v.kit.scratch(340 + TILES + i, M.tw, M.th);
    if (step !== m.step || grown !== m.grown) {
      m.step = step; m.grown = grown;
      const p = S.picks[step % PICKS], g = c.getContext("2d");
      g.save();
      g.clearRect(0, 0, c.width, c.height);
      g.translate(-p.x, -p.y);
      g.fillStyle = S.pats[p.t];
      g.fillRect(p.x + l, p.y + t, w, h);
      g.translate(p.x, p.y);
      g.globalCompositeOperation = "destination-in";
      g.drawImage(mask, 0, 0);
      g.restore();
    }
    ctx.globalAlpha = v.a * m.alpha;
    ctx.drawImage(c, l, t, w, h, left(m, v) + l * M.cell, M.y + t * M.cell, w * M.cell, h * M.cell);
  }

  /* fill the current path with this instant's tile, cells at CELL px */
  function noise(ctx, S, v) {
    const p = S.picks[Math.floor(v.t * HZ) % PICKS];
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = v.a;
    ctx.translate(-p.x * CELL, -p.y * CELL);
    ctx.scale(CELL, CELL);
    ctx.fillStyle = S.pats[p.t];
    ctx.fill();
  }

  A.reg({
    n: 34, name: "Static Front", fam: "static", layer: "under+over", cost: 1, life: [5, 7],
    phone: true, still: true, inst: "rad", bend: { glare: 0.6 },
    line: () => "no signal on any band · static has mass · 40 t and closing",
    start,
    under(ctx, S, v) {
      if (!S.masks) return;
      for (const m of S.masks) m.dx += v.kit.flow(v, m.cap) * v.dt;
      if (v.a <= 0) return;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      S.masks.forEach((m, i) => patch(ctx, S, v, m, i));
      ctx.restore();
    },
    over(ctx, S, v) {
      if (v.a <= 0 || !S.masks || !S.masks.some(m => {
        const x = left(m, v), y = v.ship.y - m.M.y;
        return m.M.ok && growth(m, v.u) > 0 && v.ship.x >= x && v.ship.x <= x + m.M.w && y >= 0 && y <= m.M.h;
      })) return;
      const k = Math.floor(v.t * EDGE_HZ) % VARS, r = v.ship.r;
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < Math.min(THIN, S.rows.length); i++) {
        const q = S.rows[i], len = q.len * r;
        const slip = (((k + i) * 5) % VARS / VARS - 0.5) * 0.3 * r;
        ctx.rect(v.ship.x + q.x * r + slip - len / 2, Math.round(v.ship.y + q.y * r * 0.8), len, Math.round(q.h));
      }
      noise(ctx, S, v);
      ctx.restore();
    },
  });
})();

/* anomalies: hull family. */
(function () {
  "use strict";

  const A = window.Anomalies;

  /* ---- 42 Swell: blisters of the ship and the space round it are fat, then thin ---- */
  const now = { x: 1, y: 1 };
  const AREA = 110000 / (1440 * 900);   // the box of one hit, as a share of the screen
  const roll = (r, a, b) => a + (b - a) * r();

  const smooth = p => { p = Math.max(0, Math.min(1, p)); return p * p * (3 - 2 * p); };

  /* the hull's stretch at this moment, into now */
  function swell(S, v) {
    const u = v.u, FAT = S.fat, THIN = S.thin;
    let x = 1, y = 1;
    if (u < S.snap) {
      const p = smooth((u - 0.08) / 0.12);
      const q = u > 0.2 ? 1 + 0.03 * Math.sin(v.t * S.rate) : 1;
      x = (1 + (FAT.x - 1) * p) * q;
      y = (1 + (FAT.y - 1) * p) * q;
    } else if (u < 0.8) {
      const k = Math.min(3, 1 + Math.floor((u - S.snap) / 0.03)) / 3;
      x = FAT.x + (THIN.x - FAT.x) * k;
      y = FAT.y + (THIN.y - FAT.y) * k;
    } else if (u < 0.92) {
      const p = (u - 0.8) / 0.12;
      const f = (1 - p) * Math.cos(p * Math.PI * 1.5);   // one overshoot
      x = 1 + (THIN.x - 1) * f;
      y = 1 + (THIN.y - 1) * f;
    }
    now.x = 1 + (x - 1) * v.a;
    now.y = 1 + (y - 1) * v.a;
  }

  /* the mask and its place from the ship's centre; rolled again while its box touches a screen side */
  function start(S, v) {
    const r = v.kit.rng(S.seed), W = v.W, H = v.H;
    const R = v.ship.r * 95 / 48;   // half the drawn hull: the prow reaches well past the ship's r
    S.fat = { x: roll(r, 0.88, 0.92), y: roll(r, 1.22, 1.38) };
    S.thin = { x: roll(r, 1.25, 1.45), y: roll(r, 0.45, 0.6) };
    S.snap = roll(r, 0.5, 0.6);
    S.rate = roll(r, 38, 55);
    for (let i = 0; i < 3; i++) {
      const seed = (S.seed + i) >>> 0, q = v.kit.rng(seed);
      const M = v.kit.foot.make(S, "swell", v, {
        seed, forms: { patch: 1, scatter: 0, ribbon: 0, edge: 0, veil: 0 }, stages: 3, cell: 3, k: [0.5, 1.1], gain: 2.5, eat: [0.1, 0.4],
        maxW: Math.min(0.34 * W, 2.6 * R), maxH: Math.min(0.4 * H, 1.8 * R),
      });
      const s = Math.min(1, Math.sqrt(AREA * W * H / (M.tw * M.th)) / M.cell), w = M.tw * M.cell * s, h = M.th * M.cell * s;
      S.M = M;
      S.box = { x: roll(q, -0.35, 0.35) * R - w / 2, y: roll(q, -0.2, 0.2) * R - h / 2, w, h };
      const x = v.ship.x + S.box.x, y = v.ship.y + S.box.y;
      if (x > 0 && y > 0 && x + w < W && y + h < H) break;
    }
  }

  A.reg({
    n: 42, name: "Swell", fam: "hull", layer: "over", cost: 2, life: [5, 7], phone: true, still: true,
    inst: "str", bend: { sway: 0.5 },
    start,
    line: S => "beam reads " + S.fat.y.toFixed(1) + " of itself · mass unchanged · crew reports no change",
    over(ctx, S, v) {
      swell(S, v);
      if (now.x === 1 && now.y === 1) return;
      const u = v.u, g = u < 0.08 ? 0 : u < 0.13 ? 1 / 3 : u < 0.18 ? 2 / 3 : 1;
      const mask = v.kit.foot.at(S.M, g);
      if (!mask) return;
      const B = window.Bridge, cv = B && B.ctx ? B.ctx.canvas : ctx.canvas, k = v.dpr;
      const cx = v.ship.x * k, cy = v.ship.y * k;
      const x = Math.round(cx + S.box.x * k), y = Math.round(cy + S.box.y * k);
      const w = Math.round(S.box.w * k), h = Math.round(S.box.h * k);
      const src = v.kit.scratch(420, w, h), c = src.getContext("2d");
      c.save();
      c.imageSmoothingEnabled = false;
      c.clearRect(0, 0, w, h);
      c.drawImage(cv, cx + (x - cx) / now.x, cy + (y - cy) / now.y, w / now.x, h / now.y, 0, 0, w, h);
      c.globalCompositeOperation = "destination-in";
      c.drawImage(mask, 0, 0, w, h);
      c.restore();
      v.kit.put(ctx, src, x, y);
    },
  });
})();

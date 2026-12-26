/* genesis-figures.js — flat silhouettes for the cutscene's cast. Every
   painter takes screen coordinates: `y` is the FOOT line (hem/feet) and
   `h` the figure's full height in px. Lit left third, hard shade right.
   genesis-titans.js adds drawTitan and drawHound to the same object. */
window.GenFig = window.GenFig || {}; window.GenFig.velMove = window.GenFig.velMove || "pulse"; /* velMove: 'pulse' (Velindra's travel pose, wind and bloom), read each draw */
(function (F) {
  const G = window.Gen;
  const { clamp, mix, smooth } = Util;
  const { litShade, circle } = Paint;
  const { flatGlow, mixHex } = GenPaint;

  function tracePoly(ctx, pts) {
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
  }
  function fillPoly(ctx, pts, fill) {
    ctx.beginPath(); tracePoly(ctx, pts);
    ctx.fillStyle = fill; ctx.fill();
  }
  function shadedPoly(ctx, pts, xSplit, lit, shade) {
    litShade(ctx, () => { ctx.beginPath(); tracePoly(ctx, pts); }, xSplit, lit, shade);
  }
  function quad(ax, ay, bx, by, w) {
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len * w / 2, ny = dx / len * w / 2;
    return [[ax - nx, ay - ny], [ax + nx, ay + ny], [bx + nx, by + ny], [bx - nx, by - ny]];
  }
  function withTilt(ctx, x, y, ang, fn) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.translate(-x, -y);
    fn();
    ctx.restore();
  }
  F.fillPoly = fillPoly; F.shadedPoly = shadedPoly; F.quad = quad; F.withTilt = withTilt;
  F.cadFlo = { FB: 0.08, FA: 0.032, FT: 5.6 }; /* Cadmus's float in h: base, amplitude, period (s); the one clock, every beat */
  F.cadNum = null; /* Cadmus's numbers for cshot --dump, filled only while F.cadWant is set */
  F.mdNum = null; /* Mordrial's turn numbers for cshot --dump, filled only while F.cadWant is set */

  /* [value, ly] points, ly falling, sampled every step in ly on a monotone cubic (PCHIP): through every point, never past it */
  function soft(pts, step) {
    const n = pts.length - 1, len = [], d = [];
    for (let i = 0; i < n; i++) { len.push(pts[i + 1][1] - pts[i][1]); d.push((pts[i + 1][0] - pts[i][0]) / len[i]); }
    const m = pts.map((p, i) => {
      if (i === 0 || i === n) return d[i ? n - 1 : 0];
      if (d[i - 1] * d[i] <= 0) return 0;
      const w1 = 2 * len[i] + len[i - 1], w2 = len[i] + 2 * len[i - 1];
      return (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
    });
    const out = [];
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[i + 1], L = len[i], k = Math.max(1, Math.ceil(-L / step));
      out.push(a);
      for (let j = 1; j < k; j++) {
        const t = j / k, u = 1 - t;
        out.push([a[0] * u * u * (1 + 2 * t) + m[i] * L * t * u * u + b[0] * t * t * (3 - 2 * t) - m[i + 1] * L * t * t * u, a[1] + L * t]);
      }
    }
    out.push(pts[n]);
    return out;
  }
  /* Cadmus's hood: the back edge of the black face opening, and how far it travels, [lx or how far, ly] */
  const BK = [[0.0507, 1.3459], ...soft([[0.0372, 1.3398], [0.0075, 1.2568], [-0.0006, 1.1745], [0.0163, 1.0725], [0.0271, 1.0584]], 0.008)];
  const BKA = soft([[0.004, 1.346], [0.012, 1.29], [0.017, 1.25], [0.021, 1.195], [0.0165, 1.12], [0.0095, 1.085], [0, 1.0584]], 0.008);

  /* ---- gods: light spill, optional wings, robe, arms (one may reach
     toward a target), head, optional crown ---- */
  F.drawGod = function drawGod(ctx, x, y, h, style, o) {
    o = o || {};
    /* a named god has its own painter (genesis-gods.js); the robed
       figure below is the fallback */
    const own = o.kind && F.GOD_PAINT && F.GOD_PAINT[o.kind];
    if (own) { own(ctx, x, y, h, style, o); return; }
    const a = o.a ?? 1, f = o.face || 1, ph = o.ph || 0, tilt = o.tilt || 0;
    if (a < 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    withTilt(ctx, x, y, tilt * f, () => {
      flatGlow(ctx, x, y - 0.25 * h, 0.36 * h, style.glow, 0.22);

      if (o.wings) {
        ctx.globalAlpha = a * 0.75;
        for (const s of [-1, 1]) {
          const flap = 0.05 * h * Math.sin(G.t * 2.2 + ph);
          fillPoly(ctx, [
            [x + s * 0.18 * h, y - 0.66 * h],
            [x + s * 0.55 * h, y - 0.95 * h + flap],
            [x + s * 0.66 * h, y - 0.70 * h + flap * 0.5],
            [x + s * 0.50 * h, y - 0.48 * h],
          ], style.shade);
        }
        ctx.globalAlpha = a;
      }

      const sw = 0.02 * h * Math.sin(G.t * 1.3 + ph);
      shadedPoly(ctx, [
        [x - 0.31 * h + sw, y], [x - 0.22 * h, y - 0.30 * h], [x - 0.18 * h, y - 0.66 * h],
        [x - 0.07 * h, y - 0.74 * h], [x + 0.07 * h, y - 0.74 * h], [x + 0.18 * h, y - 0.66 * h],
        [x + 0.22 * h, y - 0.30 * h], [x + 0.31 * h + sw, y],
        [x + 0.16 * h, y - 0.035 * h], [x, y], [x - 0.16 * h, y - 0.035 * h],
      ], x - 0.09 * h, style.lit, style.shade);

      const shL = [x - 0.18 * h, y - 0.66 * h], shR = [x + 0.18 * h, y - 0.66 * h];
      let hL = [x - 0.28 * h, y - 0.34 * h], hR = [x + 0.28 * h, y - 0.34 * h];
      let reachHand = null, reachAmt = 0;
      if (o.reach && o.reach.amt > 0) {
        reachAmt = o.reach.amt;
        const sh = f === 1 ? shR : shL, rest = f === 1 ? hR : hL;
        const dx = o.reach.x - sh[0], dy = o.reach.y - sh[1], len = Math.hypot(dx, dy) || 1;
        const tx = sh[0] + dx / len * 0.44 * h, ty = sh[1] + dy / len * 0.44 * h;
        reachHand = [mix(rest[0], tx, reachAmt), mix(rest[1], ty, reachAmt)];
        if (f === 1) hR = reachHand; else hL = reachHand;
      }
      fillPoly(ctx, quad(shL[0], shL[1], hL[0], hL[1], 0.075 * h), style.lit);
      fillPoly(ctx, quad(shR[0], shR[1], hR[0], hR[1], 0.075 * h), style.shade);
      if (reachHand) {
        flatGlow(ctx, reachHand[0], reachHand[1], 0.07 * h, style.glow, reachAmt);
        ctx.globalAlpha = reachAmt * a;
        circle(ctx, reachHand[0], reachHand[1], 0.025 * h, style.core);
        ctx.globalAlpha = a;
      }

      const hx = x, hy = y - 0.86 * h;
      flatGlow(ctx, hx, hy, 0.44 * h, style.glow, 0.85);
      litShade(ctx, () => { ctx.beginPath(); ctx.arc(hx, hy, 0.11 * h, 0, Math.PI * 2); },
        x + 0.02 * h, style.core, mixHex(style.core, style.lit, 0.35));

      if (o.crown) {
        ctx.globalAlpha = 0.9 * a;
        if (o.crown === "bars") {
          const sway = (3 * Math.PI / 180) * Math.sin(G.t * 0.9 + ph);
          for (const d of [-52, -26, 0, 26, 52]) {
            const ang = -Math.PI / 2 + d * Math.PI / 180 + sway;
            fillPoly(ctx, quad(
              hx + Math.cos(ang) * 0.15 * h, hy + Math.sin(ang) * 0.15 * h,
              hx + Math.cos(ang) * 0.31 * h, hy + Math.sin(ang) * 0.31 * h, 0.02 * h
            ), style.core);
          }
        } else if (o.crown === "rings") {
          const breathe = 1 + 0.25 * Math.sin(G.t * 1.1 + ph);
          ctx.globalAlpha = 0.6 * a;
          ctx.strokeStyle = style.core; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.ellipse(hx, hy, 0.20 * h, 0.06 * h * breathe, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(hx, hy, 0.29 * h, 0.09 * h * breathe, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.globalAlpha = 0.9 * a;
        } else if (o.crown === "orbit") {
          const base = G.t * 1.6 + ph;
          for (let k = 0; k < 3; k++) {
            const ang = base + k * (Math.PI * 2 / 3);
            circle(ctx, hx + Math.cos(ang) * 0.21 * h, hy + Math.sin(ang) * 0.21 * h, 0.022 * h, style.core);
          }
        } else if (o.crown === "clock") {
          ctx.globalAlpha = 0.7 * a;
          ctx.strokeStyle = style.core; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(hx, hy, 0.21 * h, 0, Math.PI * 2); ctx.stroke();
          ctx.globalAlpha = 0.9 * a;
          const hAng = G.t * 2.4;
          ctx.beginPath(); ctx.moveTo(hx, hy);
          ctx.lineTo(hx + Math.cos(hAng) * 0.19 * h, hy + Math.sin(hAng) * 0.19 * h);
          ctx.stroke();
        } else if (o.crown === "petals") {
          for (let k = 0; k < 6; k++) {
            const ang = k * (Math.PI * 2 / 6) + G.t * 0.3;
            const bx = hx + Math.cos(ang) * 0.15 * h, by = hy + Math.sin(ang) * 0.15 * h;
            const tx = hx + Math.cos(ang) * 0.30 * h, ty = hy + Math.sin(ang) * 0.30 * h;
            const px = -Math.sin(ang) * 0.02 * h, py = Math.cos(ang) * 0.02 * h;
            fillPoly(ctx, [[bx - px, by - py], [bx + px, by + py], [tx, ty]], style.core);
          }
        } else if (o.crown === "spikes") {
          for (let k = 0; k < 7; k++) {
            const ang = -Math.PI / 2 - (200 * Math.PI / 180) / 2 + (200 * Math.PI / 180) * (k / 6);
            const len = mix(0.09 * h, 0.16 * h, k / 6) * (0.8 + 0.2 * Math.sin(G.t * 9 + k));
            const bx = hx + Math.cos(ang) * 0.12 * h, by = hy + Math.sin(ang) * 0.12 * h;
            const tx = hx + Math.cos(ang) * (0.12 * h + len), ty = hy + Math.sin(ang) * (0.12 * h + len);
            const px = -Math.sin(ang) * 0.025 * h, py = Math.cos(ang) * 0.025 * h;
            fillPoly(ctx, [[bx - px, by - py], [bx + px, by + py], [tx, ty]], k % 2 === 0 ? style.core : style.lit);
          }
        }
      }
    });
    ctx.restore();
  };
  /* jump squash for a warlock: tt = seconds from lift-off (negative before), tl = seconds from touch-down
     (null for none). Crouch 0.18 s before, stretch easing out over 0.2 s, landing squash with one small overshoot over 0.25 s. */
  F.jumpSquash = function jumpSquash(tt, tl) {
    if (tt >= -0.18 && tt < 0) { const k = smooth((tt + 0.18) / 0.18); return [1 + 0.10 * k, 1 - 0.15 * k]; }
    if (tt >= 0 && tt < 0.2) { const k = smooth(1 - tt / 0.2); return [1 - 0.05 * k, 1 + 0.08 * k]; }
    if (tl != null && tl >= 0 && tl < 0.25) {
      const u = tl / 0.25;
      let d = (1 - u) * Math.cos(u * 1.5 * Math.PI);
      if (d < 0) d *= 0.35;
      return [1 + 0.12 * d, 1 - 0.18 * d];
    }
    return null;
  };
  /* vel35 (owner 2026-12-18, "the leg tentacles look weird"): Velindra's four leg tips as steel claws, not strands: a shin out of the hem,
     a dark diamond knuckle, a needle bent in under her; one flat steel per leg (far pair dark, near pair lit: her cast legs' steels), fanned */
  const velClaws = () => {
    const seg = (p, q, w0, w1) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
      return [[p[0] + nx * w0, p[1] + ny * w0], [q[0] + nx * w1, q[1] + ny * w1], [q[0] - nx * w1, q[1] - ny * w1], [p[0] - nx * w0, p[1] - ny * w0]]; };
    const out = [];
    /* [root (hidden in the cloak), knuckle, needle tip, steel], far pair first */
    [[[-0.040, 0.33], [-0.030, 0.130], [-0.060, 0.030], "#5d6379"], [[-0.090, 0.31], [-0.105, 0.085], [-0.085, 0.020], "#5d6379"],
     [[-0.0125, 0.39], [0.035, 0.200], [-0.020, 0.100], "#aab0c4"], [[-0.096, 0.35], [-0.185, 0.165], [-0.150, 0.045], "#aab0c4"]].forEach(([r, k, t, c]) => {
      out.push([c, seg(r, k, 0.017, 0.015)], [c, seg(k, t, 0.013, 0)], ["#18141f", [[k[0], k[1] + 0.02], [k[0] + 0.018, k[1]], [k[0], k[1] - 0.02], [k[0] - 0.018, k[1]]]]);
    });
    return out;
  };
  /* warlock looks: one caricature silhouette each, in figure space
     ([across toward the facing side, up], units of h; a third value marks a
     hem point that sways and lifts). robe + hood fill as one lit/shade
     shape; marks sit on it, in order: [fill, shape] with fill "lit",
     "shade", "core", "void", "fold", "glow", "steel" (a point list painted
     through the body's lit/shade split in steel), a [lit, shade] colour pair (a point
     list painted through the same split in those two colours) or a colour, and shape a point
     list, {e:[cx,cy,rx,ry]}, {c:[cx,cy,r]} or {r:[cx,cy,rx,ry,w]} (a stroked ring, line width w in units of h).
     rigid: true = the figure is never scaled (no slump squash): it only moves and turns. xsOut: true = the xsFace split sits outside the body, so each pair paints only its showing colour.
     back: an optional list of marks drawn behind the body; backRigid: [P, Q] = they ride point P as one rigid piece, turning (late) as the line Q-P turns. xs: optional, where the light split sits, in h from the centre (default -0.07).
     xsFace: xs flips with the facing; past the figure's width it picks the first colour of every pair facing right, the second facing left.
     noStaff: optional, true draws no shaft and no gem (the figure hangs without a staff). */
  F.WARLOCK_LOOKS = {
    /* Mordrial: a square-shouldered hooded cloak in a breeze. The five hem points below are the input of drawWarlock's breeze warp, which draws them as straight sides, one soft wavy hem and two crisp corners (the front one lowest), leaning back from the shoulders away from his facing, more in flight. Shade passes on the outer wedges, the hanging cloth and the point folds; the cloak hangs below his feet, the body lifted 0.1745 h. One line from the hood peak through the middle of the black face splits it white on the screen left, red on the screen right whichever way he faces (every body fill is a pair; facing left the pair's second colour shows). No eyes, hands, arms or staff.
       Cast: two seals. xsOut: every pair paints only its showing colour. hover: a slow idle bob (h units). */

    mordrial: {

      xs: 0.6, xsFace: true, xsOut: true, lit: "#c8bcac", shade: "#c8bcac",

      rigid: true, hover: 0.036, trail: 0.5,
      /* the shade folds, entry coordinates: rate the wave (a second), len its length, start its phase; each [x at the top, x at the hem, width, top, lag]; hood: the centre line of its fold on each side */
      folds: { rate: 0.95, len: 0.62, start: 0.37, table: [[-0.070, -0.062, 0.048, 1.08, 0], [-0.145, -0.130, 0.036, 1.02, 0.6], [0.110, 0.078, 0.050, 1.08, 2.2], [0.180, 0.135, 0.034, 1.00, 2.8]],
        hood: [[[0.01, 1.47], [-0.02, 1.42], [-0.04, 1.365], [-0.045, 1.30], [-0.042, 1.245], [-0.058, 1.18]], [[0.06, 1.46], [0.09, 1.41], [0.112, 1.36], [0.121, 1.30], [0.119, 1.245], [0.12, 1.18]]] },

      /* r5d hem data for the shading (entry coordinates, h units): F the slit foot, side lines x = side.x0 +- side.k (y - side.y0), cx the slit centre line at F, waist y, w(y) the sway weight of a point at y (multiply hs and hemLift by it; the points carry it as their third value) */
      hem: { F: 0.424, side: { x0: 0.16, k: 0.125, y0: 0.519 }, cx: 0.029, waist: 0.985, w: (y) => (y >= 0.424 ? 0 : 2 * (0.424 - y) / 0.349) },

      robe: [[0.027, 1.514], [-0.027, 1.46], [-0.066, 1.381], [-0.073, 1.308], [-0.075, 1.269], [-0.152, 1.245], [-0.214, 1.204], [-0.236, 1.136], [-0.221, 1.037], [-0.2, 0.899], [-0.16, 0.519], [-0.119, 0.189, 1.347], [-0.0745, 0.259, 0.946], [-0.0503, 0.129, 1.691], [-0.0055, 0.199, 1.289], [0.0187, 0.075, 2.0], [0.052, 0.204, 1.261], [0.0647, 0.134, 1.662], [0.0972, 0.263, 0.923], [0.1091, 0.194, 1.318], [0.16, 0.519], [0.18, 0.679], [0.2, 0.799], [0.205, 0.908], [0.241, 1.041], [0.256, 1.136], [0.236, 1.202], [0.175, 1.243], [0.145, 1.269], [0.145, 1.308], [0.137, 1.381], [0.092, 1.454]],

      hood: [[0.027, 1.514], [-0.027, 1.46], [-0.066, 1.381], [-0.073, 1.308], [-0.075, 1.269], [-0.01, 1.215], [0.045, 1.187], [0.1, 1.209], [0.145, 1.269], [0.145, 1.308], [0.137, 1.381], [0.092, 1.454]],

      marks: [

        [["#ece2d4", "#5c0810"], [[0.027, 1.514], [-0.027, 1.46], [-0.066, 1.381], [-0.073, 1.308], [-0.075, 1.269], [-0.152, 1.245], [-0.214, 1.204], [-0.236, 1.136], [-0.221, 1.037], [-0.2, 0.899], [-0.16, 0.519], [-0.119, 0.189, 1.347], [-0.0745, 0.259, 0.946], [-0.0503, 0.129, 1.691], [-0.0055, 0.199, 1.289], [0.0187, 0.075, 2.0], [0.029, 0.1149, 1.771], [0.029, 0.424], [0.029, 0.469], [0.023, 0.549], [0.02, 0.649], [0.015, 0.849], [0.027, 1.049], [0.045, 1.187], [0.043, 1.349], [0.04, 1.417]]],

        [["#5c0810", "#ece2d4"], [[0.045, 1.187], [0.043, 1.349], [0.04, 1.417], [0.027, 1.514], [0.092, 1.454], [0.137, 1.381], [0.145, 1.308], [0.145, 1.269], [0.175, 1.243], [0.236, 1.202], [0.256, 1.136], [0.241, 1.041], [0.205, 0.908], [0.2, 0.799], [0.18, 0.679], [0.16, 0.519], [0.1091, 0.194, 1.318], [0.0972, 0.263, 0.923], [0.0647, 0.134, 1.662], [0.052, 0.204, 1.261], [0.029, 0.1149, 1.771], [0.029, 0.424], [0.029, 0.469], [0.039, 0.549], [0.05, 0.649], [0.065, 0.849], [0.057, 1.049]]],

        [["#ece2d4", "#801019"], [[0.027, 1.514], [0.03, 1.489], [0.037, 1.449], [0.042, 1.381], [0.043, 1.308], [0.044, 1.269], [0.045, 1.187], [0.027, 1.049], [0.015, 0.849], [0.02, 0.649], [0.023, 0.549], [0.029, 0.469], [0.029, 0.424], [0.029, 0.1149, 1.771], [0.0187, 0.075, 2.0], [-0.0055, 0.199, 1.289], [-0.0503, 0.129, 1.691], [-0.0745, 0.259, 0.946], [-0.119, 0.189, 1.347], [-0.15, 0.609], [-0.139, 0.649], [-0.143, 0.849], [-0.157, 1.049], [-0.15, 1.189], [-0.044, 1.269], [-0.043, 1.308], [-0.038, 1.381], [-0.014, 1.449], [0.009, 1.489], [0.027, 1.514]]],

        [["#801019", "#ece2d4"], [[0.027, 1.514], [0.03, 1.489], [0.037, 1.449], [0.042, 1.381], [0.043, 1.308], [0.044, 1.269], [0.045, 1.187], [0.057, 1.049], [0.065, 0.849], [0.05, 0.649], [0.039, 0.549], [0.029, 0.469], [0.029, 0.424], [0.029, 0.1149, 1.771], [0.052, 0.204, 1.261], [0.0647, 0.134, 1.662], [0.0972, 0.263, 0.923], [0.1091, 0.194, 1.318], [0.14, 0.609], [0.161, 0.649], [0.167, 0.849], [0.194, 1.049], [0.189, 1.189], [0.119, 1.269], [0.118, 1.308], [0.112, 1.381], [0.08, 1.449], [0.048, 1.489], [0.027, 1.514]]],

        [["#ece2d4", "#a3101c"], [[0.027, 1.514], [0.03, 1.489], [0.037, 1.449], [0.042, 1.381], [0.043, 1.308], [0.044, 1.269], [0.045, 1.187], [0.027, 1.049], [0.015, 0.849], [0.02, 0.649], [0.023, 0.549], [0.029, 0.469], [0.029, 0.424], [0.029, 0.1149, 1.771], [0.0187, 0.075, 2.0], [-0.0055, 0.199, 1.289], [-0.0503, 0.129, 1.691], [-0.0745, 0.259, 0.946], [-0.1163, 0.1932, 1.322], [-0.092, 0.649], [-0.096, 0.849], [-0.102, 1.049], [-0.092, 1.189], [-0.018, 1.269], [-0.017, 1.308], [-0.014, 1.381], [0.001, 1.449], [0.016, 1.489], [0.027, 1.514]]],

        [["#a3101c", "#ece2d4"], [[0.027, 1.514], [0.03, 1.489], [0.037, 1.449], [0.042, 1.381], [0.043, 1.308], [0.044, 1.269], [0.045, 1.187], [0.057, 1.049], [0.065, 0.849], [0.05, 0.649], [0.039, 0.549], [0.029, 0.469], [0.029, 0.424], [0.029, 0.154, 1.547], [0.1, 0.509], [0.128, 0.649], [0.137, 0.849], [0.153, 1.049], [0.146, 1.189], [0.097, 1.269], [0.096, 1.308], [0.091, 1.381], [0.067, 1.449], [0.043, 1.489], [0.027, 1.514]]],

        [["#c4b7a8", "#a3101c"], [[0.027, 1.514], [0.03, 1.489], [0.037, 1.449], [0.042, 1.381], [0.043, 1.308], [0.044, 1.269], [0.045, 1.187], [0.027, 1.049], [0.015, 0.849], [0.02, 0.649], [0.023, 0.549], [0.029, 0.469], [0.029, 0.424], [0.005, 0.469], [-0.041, 0.549], [-0.044, 0.649], [-0.049, 0.849], [-0.048, 1.049], [-0.034, 1.189], [0.008, 1.269], [0.008, 1.308], [0.009, 1.381], [0.016, 1.449], [0.022, 1.489], [0.027, 1.514]]],

        [["#a3101c", "#c4b7a8"], [[0.027, 1.514], [0.03, 1.489], [0.037, 1.449], [0.042, 1.381], [0.043, 1.308], [0.044, 1.269], [0.045, 1.187], [0.057, 1.049], [0.065, 0.849], [0.05, 0.649], [0.039, 0.549], [0.029, 0.469], [0.029, 0.424], [0.043, 0.47], [0.07, 0.549], [0.095, 0.649], [0.106, 0.849], [0.113, 1.049], [0.103, 1.189], [0.074, 1.269], [0.074, 1.308], [0.07, 1.381], [0.054, 1.449], [0.037, 1.489], [0.027, 1.514]]],

        [["#9b9285", "#a3101c"], [[0.027, 1.514], [0.03, 1.489], [0.037, 1.449], [0.042, 1.381], [0.043, 1.308], [0.044, 1.269], [0.045, 1.187], [0.027, 1.049], [0.015, 0.849], [0.02, 0.649], [0.023, 0.549], [0.029, 0.469], [0.029, 0.424], [0.02, 0.451], [-0.003, 0.549], [-0.006, 0.649], [-0.011, 0.849], [-0.003, 1.049], [0.013, 1.189], [0.03, 1.269], [0.029, 1.308], [0.029, 1.381], [0.029, 1.449], [0.027, 1.489], [0.027, 1.514]]],

        [["#a3101c", "#9b9285"], [[0.027, 1.514], [0.03, 1.489], [0.037, 1.449], [0.042, 1.381], [0.043, 1.308], [0.044, 1.269], [0.045, 1.187], [0.057, 1.049], [0.065, 0.849], [0.05, 0.649], [0.039, 0.549], [0.029, 0.469], [0.029, 0.424], [0.035, 0.452], [0.054, 0.549], [0.068, 0.649], [0.082, 0.849], [0.079, 1.049], [0.068, 1.189], [0.056, 1.269], [0.055, 1.308], [0.053, 1.381], [0.044, 1.449], [0.033, 1.489], [0.027, 1.514]]],

        [["#9b9285", "#5c0810"], [[-0.075, 1.269], [-0.01, 1.215], [0.045, 1.187], [0.038, 1.114], [-0.05, 1.144], [-0.12, 1.169], [-0.2, 1.189], [-0.214, 1.204], [-0.152, 1.245]]],

        [["#5c0810", "#9b9285"], [[0.145, 1.269], [0.1, 1.209], [0.045, 1.187], [0.052, 1.114], [0.12, 1.144], [0.2, 1.169], [0.236, 1.202], [0.175, 1.243]]],

        [["#9b9285", "#801019"], [[-0.105, 0.269, 0.888], [-0.095, 0.629], [-0.085, 0.769], [-0.07, 0.899], [-0.06, 0.749], [-0.07, 0.609]]],

        [["#801019", "#9b9285"], [[0.105, 0.289, 0.774], [0.125, 0.629], [0.13, 0.769], [0.122, 0.889], [0.112, 0.769], [0.108, 0.629]]],

        ["void", [[-0.01, 1.365], [0.044, 1.417], [0.087, 1.365], [0.099, 1.303], [0.087, 1.242], [0.064, 1.193], [0.027, 1.193], [0.001, 1.242], [-0.013, 1.303]]],

        ["void", [[0.045, 1.187], [0.057, 1.049], [0.065, 0.849], [0.05, 0.649], [0.039, 0.549], [0.029, 0.469], [0.023, 0.549], [0.02, 0.649], [0.015, 0.849], [0.027, 1.049]]],

      ],
      parts: {
        stand: [],

        tip: { stand: [0.040, 0.994], cast: [0.040, 0.994] },

      },
    },
    /* Cadmus: the tall thin one. A long cloak down his back to one low point, its hem shadow a wedge across the front, a thin train,
       three shallow hem teeth; a narrow peaked hood; one curved bone horn grows out of the dark of the face, over the hood edge (tip 1.36 h); r31: the horn gets three ridge marks, a hem band closes the cape's wedge fold.
       Face: a flat-topped triangle void in a deep cowl (the fold cut deeper) with a lit lining strip on its right, to a pointed chin, two level almond eyes in his own orange; one horn grows straight out of the dark of his face (base in the void's top corner), over the hood edge; two hanging creases to the hem notches (r37); r38: the two creases in hard reds, bigger; r39: wider, as tapered bands to the hem notches; r2 polish (2026-12-10): horn root 1.6x with lit and shade sides and three ridges; hood one leaning peak with a deeper cowl; back flap in two facets; robe in a lit front panel, a shade wedge and a darkest wedge to the hem notches; slight A-line, a shorter ground point; r3 (2026-12-10, "the horn ... is 2 big"): horn about half as tall and thinner (tip 1.284, under the hood peak), two ridges; face void a bit bigger; a notch in the back flap's hem; ground point -0.27; r4 polish (2026-12-10, "still need more poliush"): a front shoulder that tapers down the chest (lit top plane, the hood throws a dark band under it), a fold from the back flap's hem notch and its tip turned over, a lit cap plane on the hood peak; r5 (2026-12-10, "work further on the face and horn"): a hard darkest-red cowl, a brow dip in the void's top edge, slanted blade eyes, the horn a smooth tapering crescent whose narrow root grows from under a dark cowl socket, two ridges; r6 (2026-12-10, r5 rejected: "the horn doesnt come out right and his face is just a weird triangle, with a weird shadow on top"): no dark cowl band; the face a hooded shield (arched brim, cheeks, jaw to a pointed chin) with the lit lining on its right, r5's blade eyes; the horn a short crescent breaking out through a torn hole in the hood above the face, a lit cloth lip lifted beside it, three ridges; r7 (2026-12-10, "the horn is not coming from his face dude, or forehead"): the horn grows from the middle of his forehead, in the dark of the face above the eyes (the face's brim arched higher to give a forehead), sweeping forward over the hood edge and curling up; the torn hole and lip gone; r8 (2026-12-10, "ur classic dude with 1 horn instead of 2 ... the horn should not be centred"): one classic devil horn at the right side of his head, its root hidden behind the hood (a back mark), sweeping out over the hood's front slope and curling up, three ridges; r9 (2026-12-10, r8 "coming out of the clothing"): the horn's root in the dark of his head at the temple (the face's upper-right corner, drawn under the void), out over the lining and hood edge, curling up; no back mark; r10 ("smaller ... the perspective is wrong"): from the same root the horn turns up at once (front view), tip 1.258, two ridges; r11 ("it needs to come from his forehead ... from the dark of his face, and it gets like cut"): the whole rounded root in the dark of the forehead above the right eye, drawn over the void, rising over the brim, tip 1.272; r12 ("rotate it out a bit"): r11's horn turned 15 degrees outward about its root; r13 ("a tiny bit more to the right"): the whole horn moved 0.008 right, 0.002 down; r14 ("curl a bit more"): bent about its root, the middle out and the tip hooked up (tip 1.266); r15 (r14 "odd against the dark face"): two flat dark steps on the root; r16 (r15 "feels like a gradient"): one hard shadow in one dark value instead, the whole root over the void plus a wedge tapering out along the horn's under (shade) side; r17 ("polish the red ... weird square dark shadow"): the hood's right side rounded out (no straight drop), a lit drape under the chin along the face's edge, a mid-red brow plane over the face and a mid-red chest plane, a dark sliver where the hood turns away, the flat band under the hood now a tapered hem shadow; r18 (owner's pick "staff in hand"): an arm out to the staff, a wide sleeve with a lit top plane and a hanging mouth, a hand in the void's black closed round the shaft (`arm.t` along the staff); r19 (pick "body shape"): the front edge pulled in at the waist (0.073 at 0.55) and swept out to a hem point at the staff's foot (0.24), one deep fold opening into that flare; r20 (pick "hood edge"): the hood's flat bottom shelf now curves down over the shoulder (0.982 at the chin to 0.918 at the outline), the hood shadow following it, r4's lit shoulder laid along the hood's end, the sleeve leaving from under the shadow; r21 (pick "chest crease"): the long diagonal slash across the chest replaced by two thin creases from the armpit; r22 (r21 "not sure it got better"): the creases gone too, the cloth under the arm falls into one broad darkest-red core shadow down the front edge from the armpit to the waist, meeting r19's fold; r24 (sketch, after r23's wraith head was rejected): the hood peak pulled forward over the face, the head in two reds (lit left of one line from the peak, shade right; the mid brow band and lit peak cap gone), the void a kite tilted up under the brim with no lit lining on its right, eyes 20% bigger, horn unchanged. r26 (whole new figure from the owner's wraith reference): robe falls near-straight, one mantle draped from the hood, lower on the arm side, its own edge torn in uneven tips (three long strips) over a thin shadow, uneven torn hem slivers and two trailing back strands, tapered vertical bands tucked under the tips and running into the hem valleys, a darkest-red rim round the void, small slanted almond eyes, the arm a thin ragged strip; horn and void unchanged. xs: his column is thin, so the light split sits further in (a third of it lit, not a sliver). r27 (r26 "taller thinner, the arm sucks"): everything under the hood 1.12x taller and 0.82x narrower, the head lifted rigidly with the hood base (peak 1.453), the back shoulder one slope, the staff raised and moved in; the arm a long thin sleeve with a lit top plane, torn strips hanging from its underside, long void fingers round the shaft. */
    /* r35: the hood traced from the owner's hood photo (flat polygons read off the photo): a small rounded crown, long folds fanning down from it, a tall ragged dark slit from under the crown to the chest, the hood running straight into the shoulders with no neck, a torn uneven hem with its cast shadow on the mantle; the r34 horn, moved (0.010, 0.007), root in the dark. */
    /* r30: no eyes, a tall narrow void slot in a dark lining, the hood falls in torn panels over the chest and shoulder, a lit fold down the front edge, the horn moved into the hood's side under a raised bump */
    /* r29 head (r28 study h4, owner's pick): a leaning peak with a hooked front, lit/mid/shade planes cut on diagonals,
       a scowling wedge void, slanted orange eyes each in a flat #a3101c ring; the r16 horn unchanged */
    cadmus: {
      xs: 0.30, xsFace: true,
      robe: [[-0.120, 1.060], [-0.155, 0.905], [-0.188, 0.790], [-0.186, 0.620], [-0.176, 0.470], [-0.212, 0.270], [-0.246, 0.022, 1], [-0.252, -0.043, 1], [-0.095, 0.130], [-0.060, 0.018, 1], [-0.009, 0.085], [0.026, 0.004, 1], [0.048, 0.180], [0.170, 0.028, 1], [0.152, 0.918], [0.136, 1.020], [0.100, 1.060]],
      hood: [[0.0134, 1.4460], [-0.0054, 1.4370], [-0.0244, 1.4250], [-0.0379, 1.4100], [-0.0527, 1.3875], [-0.0730, 1.3650], [-0.0864, 1.3425], [-0.1026, 1.3200], [-0.1013, 1.2975], [-0.1030, 1.2750], [-0.1080, 1.2300], [-0.1150, 1.1850], [-0.1230, 1.1400], [-0.1320, 1.0950], [-0.1410, 1.0500], [-0.1480, 1.0050], [-0.1530, 0.9600], [-0.1550, 0.9050], [-0.1410, 0.9480], [-0.1140, 0.9400], [-0.0980, 0.8500], [-0.0840, 0.9330], [-0.0700, 0.9530], [-0.0400, 0.9430], [-0.0300, 0.9030], [-0.0200, 0.9580], [0.0100, 0.9700], [0.0240, 0.9380], [0.0360, 0.9730], [0.0660, 0.9880], [0.0800, 0.9530], [0.0920, 1.0030], [0.1220, 1.0220], [0.1320, 0.9900], [0.1360, 1.0200], [0.1280, 1.0500], [0.1140, 1.0950], [0.1030, 1.1400], [0.0940, 1.1850], [0.0890, 1.2300], [0.0880, 1.2750], [0.0890, 1.2975], [0.0931, 1.3200], [0.0931, 1.3425], [0.0850, 1.3650], [0.0688, 1.3875], [0.0540, 1.4100], [0.0458, 1.4250], [0.0364, 1.4370], [0.0270, 1.4460]],
      marks: [
        ["#801019", [[0.0134, 1.446], [-0.032, 1.300], [-0.058, 1.150], [-0.100, 0.980], [-0.122, 0.830], [-0.085, 0.690], [-0.060, 0.560], [-0.092, 0.420], [-0.080, 0.260], [-0.095, 0.130], [-0.060, 0.018, 1], [-0.009, 0.085], [0.026, 0.004, 1], [0.048, 0.180], [0.170, 0.028, 1], [0.152, 0.918],
          [0.136, 1.020], [0.128, 1.050], [0.114, 1.095], [0.103, 1.140], [0.094, 1.185], [0.089, 1.230], [0.088, 1.275], [0.089, 1.2975], [0.0931, 1.320], [0.0931, 1.3425], [0.085, 1.365], [0.0688, 1.3875], [0.054, 1.410], [0.0458, 1.425], [0.0364, 1.437], [0.027, 1.446]]],
        [["#5c0810", "#a3101c"], [[0.027, 1.446], [0.045, 1.340], [0.046, 1.300], [0.030, 1.200], [0.0271, 1.0584], [0.031, 0.905], [0.0346, 0.885], [0.087, 0.793], [0.093, 0.757], [0.048, 0.180], [0.170, 0.028, 1], [0.152, 0.918],
          [0.136, 1.020], [0.128, 1.050], [0.114, 1.095], [0.103, 1.140], [0.094, 1.185], [0.089, 1.230], [0.088, 1.275], [0.089, 1.2975], [0.0931, 1.320], [0.0931, 1.3425], [0.085, 1.365], [0.0688, 1.3875], [0.054, 1.410], [0.0458, 1.425], [0.0364, 1.437], [0.027, 1.446]]],
        ["void", [[0.0507, 1.3459], [0.0372, 1.3398], [0.0075, 1.2568], [-0.0006, 1.1745], [0.0163, 1.0725], [0.0271, 1.0584], [0.0345, 1.0928], [0.0372, 1.1785], [0.0683, 1.2163], [0.0710, 1.3317]]],
        ["#e2c79c", [[0.0340, 1.2750], [0.0319, 1.2811], [0.0334, 1.2870], [0.0360, 1.2905], [0.0398, 1.2951], [0.0519, 1.2957], [0.0629, 1.2975], [0.0738, 1.3005], [0.0836, 1.3036], [0.0923, 1.3104], [0.1010, 1.3159], [0.1076, 1.3265], [0.1131, 1.3394], [0.1149, 1.3513], [0.1134, 1.3693], [0.1162, 1.3524], [0.1153, 1.3369], [0.1111, 1.3238], [0.1056, 1.3121], [0.0968, 1.3030], [0.0892, 1.2962], [0.0781, 1.2907], [0.0682, 1.2864], [0.0560, 1.2823], [0.0450, 1.2793]]],
        ["#a8825a", [[0.0340, 1.2750], [0.0361, 1.2701], [0.0395, 1.2662], [0.0454, 1.2635], [0.0502, 1.2634], [0.0625, 1.2687], [0.0736, 1.2742], [0.0835, 1.2809], [0.0935, 1.2875], [0.1036, 1.2966], [0.1102, 1.3082], [0.1157, 1.3200], [0.1177, 1.3343], [0.1174, 1.3523], [0.1134, 1.3693], [0.1162, 1.3524], [0.1153, 1.3369], [0.1111, 1.3238], [0.1056, 1.3121], [0.0968, 1.3030], [0.0892, 1.2962], [0.0781, 1.2907], [0.0682, 1.2864], [0.0560, 1.2823], [0.0450, 1.2793]]],
        ["void", [[0.0220, 1.2530], [0.0560, 1.2590], [0.0420, 1.3030], [0.0200, 1.2990]]],
      ],
      arm: true,
    },
    /* Aelius: his first look, the shared cone hood and robe in green with the void face and two lit eyes, a plain staff;
       three gold feather points step out behind the back hem (folded wings in the cloak, back marks) with a darker quill line along each feather (r32). A small gold diamond clasp sits under the face (r33), a drape fold sits on the lit side of the robe, and the hood has a lit green lining at the face edge (r32). Face: a gothic-arch void in a recessed band with a gold keystone at the arch top, two small lancet eyes in his own ice blue.
       Aelius r5 (2026-12-10, owner: "just make a small green dude ... with the assets from the original warlocks before we
       started working on them todya"): this block is his 12-09 look (5c252397, pale gold), drawn small at hAel 0.09 (genesis-saga.js).
       Aelius r7 (2026-12-11, from the owner's robed-figure reference, "use thius image and that pose"): one dark green shroud
       from a rounded, forward-bowed hood to a ragged hem pooling on the ground; hands clasped at the chest out of a crossing
       sleeve (pale hands, a thin pale lining at the face edge as the one white note); the cloth shaped by hard shadows: a mid
       band beside the light split, three long fold strips to the hem, the deep shadow under the bowed hood, tatters off the
       front sleeve. The face a dark hollow low in the hood, two tiny ice-blue eyes looking down; the small gold diamond clasp
       stays. No staff and no gold feathers (staff.none: the gem point sits at the clasped hands). Still hAel 0.07.
       Aelius r8 (2026-12-16, "polish it, make it more inline with the lines we use for the other other warlcoks"; r7 is the
       fallback, 84da4405): the same side pose in Cadmus's line language: three flat greens in tall planes from hood to hem
       with wandering plane lines, two tapered folds, a toothed hem with one long point behind, and the cloak's opening down
       his front (his dark inside, the far panel in the darkest green). xsFace: the front plane is the lit one facing left. */
    aelius: {
      xs: 0.5, xsFace: true,
      robe: [[-0.154, 0.745], [-0.178, 0.650], [-0.182, 0.530], [-0.190, 0.410], [-0.212, 0.285], [-0.244, 0.165], [-0.266, 0.085, 1], [-0.286, 0.002, 1],
        [-0.150, 0.095], [-0.110, 0.045, 1], [-0.020, 0.120], [0.010, 0.075, 1], [0.095, 0.165], [0.110, 0.110, 1],
        [0.195, 0.190], [0.225, 0.140, 1], [0.212, 0.215], [0.196, 0.290], [0.200, 0.430], [0.206, 0.530], [0.198, 0.600], [0.172, 0.665], [0.142, 0.722], [0.100, 0.800]],
      hood: [[0.046, 1.000], [-0.012, 0.990], [-0.066, 0.958], [-0.106, 0.900], [-0.126, 0.825], [-0.154, 0.745], [-0.178, 0.650], [-0.100, 0.620], [0.060, 0.620],
        [0.118, 0.705], [0.142, 0.722], [0.162, 0.770], [0.174, 0.835], [0.166, 0.900], [0.140, 0.945], [0.100, 0.968]],
      marks: [
        /* the far panel (the cloak's dark inside), then the dark of him in the opening */
        ["#0a3f27", [[0.100, 0.760], [0.142, 0.722], [0.172, 0.665], [0.198, 0.600], [0.206, 0.530], [0.200, 0.430], [0.196, 0.290], [0.212, 0.215], [0.236, 0.125, 1], [0.219, 0.142, 1],
          [0.184, 0.200], [0.195, 0.190], [0.108, 0.097, 1], [0.095, 0.165], [0.010, 0.075, 1], [0.040, 0.200], [0.050, 0.600]]],
        ["void", [[0.140, 0.578], [0.168, 0.572], [0.174, 0.480], [0.152, 0.350], [0.160, 0.200], [0.144, 0.195], [0.110, 0.190], [0.080, 0.158], [0.050, 0.500]]],
        /* the near panel's middle plane, then its dark front plane */
        ["#167e4f", [[0.046, 1.000], [-0.010, 0.944], [-0.046, 0.860], [-0.076, 0.760], [-0.122, 0.640], [-0.098, 0.510], [-0.116, 0.380], [-0.146, 0.250], [-0.135, 0.160], [-0.150, 0.095],
          [-0.110, 0.045, 1], [-0.020, 0.120], [0.010, 0.075, 1], [0.114, 0.190],[0.096, 0.320], [0.112, 0.440], [0.152, 0.520], [0.170, 0.585], [0.148, 0.650], [0.118, 0.712],
          [0.142, 0.722], [0.162, 0.770], [0.174, 0.835], [0.166, 0.900], [0.140, 0.945], [0.100, 0.968]]],
        [["#10603c", "#1ea064"], [[0.100, 0.968], [0.048, 0.912], [0.022, 0.830], [0.018, 0.735], [-0.022, 0.630], [-0.034, 0.510], [-0.006, 0.380], [-0.032, 0.250], [-0.018, 0.160], [-0.020, 0.120],
          [0.010, 0.075, 1], [0.114, 0.190],[0.096, 0.320], [0.112, 0.440], [0.152, 0.520], [0.170, 0.585], [0.148, 0.650], [0.118, 0.712],
          [0.142, 0.722], [0.162, 0.770], [0.174, 0.835], [0.166, 0.900], [0.140, 0.945]]],
        /* the shade folds move (AEL_FOLDS, AEL_HOOD, look.folds); the last five marks are the face */
        ["void",[[0.086, 0.898], [0.130, 0.902], [0.155, 0.860], [0.162, 0.805], [0.135, 0.737], [0.102, 0.752], [0.074, 0.818]]],
        ["#7ad8ff", [[0.088, 0.810], [0.100, 0.822], [0.113, 0.806], [0.100, 0.797]]],
        ["#7ad8ff", [[0.125, 0.802], [0.136, 0.813], [0.147, 0.798], [0.136, 0.789]]],
        ["#ecd486", [[0.118, 0.734], [0.118, 0.682], [0.100, 0.708]]],
        ["#b4913f", [[0.118, 0.734], [0.136, 0.708], [0.118, 0.682]]],
      ],
      staff: { x0: 0.18, x1: 0.20, top: 0.555, none: true },
      /* ael-m2: constant wind on the cloak (aelWind), and the folded hands drawn after the marks so they can part to cast (aelHands): [colour, points, part dx, part dy] */
      wind: true,
      /* ael-w2a: the drawn wave (cloakWave): wave top y0, outline length, depth, power and clock; fold phase top fy, length, clock, sway [high, low], the front fold's lag nb; clock gain per h flown, speed cap vcap; skew: how far the wave lags across the cloak (1 if left out); hood: its folds' wave length (on the folds' clock), and lip: the ripple on the face opening's back edge (swing [brow, eyes and jaw] and outward bias, wave length down it, on the folds' clock) */
      folds: { y0: 0.74, lam: 0.31, out: 0.030, pow: 1.4, hz: 0.53, fy: 0.74, fl: 0.62, fhz: 1.05, amp: [0.012, 0.032], nb: 0.70, gain: 0.07, vcap: 6, skew: 0.35, hood: { len: 0.32, lip: { amp: [0.015, 0.010], bias: 0.005, len: 0.20 } } },
      hands: [
        ["#9db0a1", [[0.200, 0.578], [0.224, 0.568], [0.236, 0.540], [0.224, 0.514], [0.190, 0.504], [0.164, 0.518], [0.158, 0.552]], 0.06, 0.10],
        ["#d9e2d4", [[0.146, 0.584], [0.174, 0.594], [0.206, 0.578], [0.224, 0.546], [0.196, 0.538], [0.152, 0.552]], 0.05, -0.055],
      ],
    },
    /* Velindra: a closed cloak hanging in the air, widest at her folded knees, closing to one low point. */
    velindra: {
      back: velClaws(), backRigid: [[-0.128, 0.1195], [-0.004, 0.2447]],
      xs: 0.80, xsFace: true,
      robe: [[-0.14, 1.0763], [-0.12, 1.1568], [-0.104, 1.2462], [-0.08, 1.3267], [-0.04, 1.425], [0.046, 1.3312], [0.106, 1.2328], [0.11, 1.1657], [0.106, 1.0897], [0.134, 0.9913], [0.158, 0.8751], [0.18, 0.7499], [0.2, 0.6292], [0.114, 0.495], [0.05, 0.3699], [-0.004, 0.2447], [-0.026, 0.2894], [-0.052, 0.1776], [-0.07, 0.276], [-0.092, 0.2491], [-0.128, 0.1195], [-0.152, 0.2134], [-0.192, 0.2983], [-0.244, 0.3743], [-0.312, 0.4414], [-0.268, 0.5621], [-0.234, 0.6873], [-0.2, 0.8304], [-0.168, 0.9645], [-0.14, 1.0763]],
      hood: [[-0.14, 1.0763], [-0.12, 1.1568], [-0.104, 1.2462], [-0.08, 1.3267], [-0.04, 1.425], [0.046, 1.3312], [0.106, 1.2328], [0.11, 1.1657], [0.106, 1.0897], [0.046, 1.0137], [-0.045, 1.0495]],
      marks: [
        [["mid", "mid"], [[-0.14, 1.0763], [-0.12, 1.1568], [-0.104, 1.2462], [-0.08, 1.3267], [-0.04, 1.425], [0.046, 1.3312], [0.106, 1.2328], [0.11, 1.1657], [0.106, 1.0897], [0.134, 0.9913], [0.158, 0.8751], [0.18, 0.7499], [0.2, 0.6292], [0.114, 0.495], [0.05, 0.3699], [-0.004, 0.2447], [-0.026, 0.2894], [-0.052, 0.1776], [-0.07, 0.276], [-0.092, 0.2491], [-0.128, 0.1195], [-0.152, 0.2134], [-0.192, 0.2983], [-0.244, 0.3743], [-0.312, 0.4414], [-0.268, 0.5621], [-0.234, 0.6873], [-0.2, 0.8304], [-0.168, 0.9645], [-0.14, 1.0763]]],
        [["shade", "lit"], [[0.078, 0.9645, ["e"]], [0.074, 0.8751, ["e"]], [0.05, 0.7499, ["e"]], [0.01, 0.6068, ["e"]], [-0.038, 0.4548, ["e"]], [-0.082, 0.3028, ["e"]], [-0.128, 0.1195], [-0.092, 0.2491], [-0.07, 0.276], [-0.052, 0.1776], [-0.026, 0.2894], [-0.004, 0.2447], [0.05, 0.3699], [0.114, 0.495], [0.2, 0.6292], [0.18, 0.7499], [0.158, 0.8751], [0.134, 0.9913], [0.106, 1.0897]]],
        [["deep", "shade"], [[-0.004, 0.2447], [0.05, 0.3699], [0.114, 0.495], [0.2, 0.6292], [0.126, 0.6292], [0.062, 0.4995], [0.008, 0.3654]]],
        [["deep", "mid"], [[0.2, 0.6292], [0.146, 0.741], [0.118, 0.893], [0.128, 0.7231]]],
        [["deep", "deep"], [[0.078, 0.9645, ["e"]], [0.074, 0.8751, ["e"]], [0.05, 0.7499, ["e"]], [0.01, 0.6068, ["e"]], [-0.038, 0.4548, ["e"]], [-0.082, 0.3028, ["e"]], [-0.128, 0.1195], [-0.092, 0.2491], [-0.07, 0.276], [-0.026, 0.419], [0.028, 0.5711], [0.072, 0.7231], [0.098, 0.8483], [0.094, 0.9645]]],
        [["lit", "shade"], [[-0.14, 1.0763], [-0.168, 0.9645], [-0.2, 0.8304], [-0.234, 0.6873], [-0.268, 0.5621], [-0.312, 0.4414], [-0.196, 0.5085, ["s"]], [-0.164, 0.6515, ["s"]], [-0.14, 0.7946, ["s"]], [-0.128, 0.9198, ["s"]], [-0.095, 0.9913, ["s"]], [-0.05, 1.0495, ["s"]]]],
        [["shade", "deep"], [[-0.312, 0.4414], [-0.244, 0.3743], [-0.192, 0.2983], [-0.152, 0.2134], [-0.128, 0.1195], [-0.112, 0.2581], [-0.142, 0.3654], [-0.2, 0.4593]]],
        [["shade", "deep"], [[-0.312, 0.4414], [-0.196, 0.5085, ["s"]], [-0.098, 0.6515], [-0.03, 0.8572], [-0.126, 0.665], [-0.222, 0.5353]]],
        [["deep", "deep"], [[-0.14, 1.0763], [-0.07, 1.0003], [0.025, 0.9511], [0.094, 0.9511], [0.118, 1.0405], [0.106, 1.0897]]],
        [["mid", "mid"], [[-0.14, 1.0763], [-0.12, 1.1568], [-0.104, 1.2462], [-0.08, 1.3267], [-0.04, 1.425], [0.046, 1.3312], [0.106, 1.2328], [0.11, 1.1657], [0.106, 1.0897], [0.046, 1.0137], [-0.045, 1.0495]]],
        [["lit", "shade"], [[-0.14, 1.0763], [-0.12, 1.1568], [-0.104, 1.2462], [-0.08, 1.3267], [-0.04, 1.425], [-0.03, 1.2864, ["h"]], [-0.03, 1.1612, ["h"]], [-0.045, 1.0495]]],
        [["shade", "lit"], [[0.046, 1.3312], [0.106, 1.2328], [0.11, 1.1657], [0.106, 1.0897], [0.046, 1.0137], [0.004, 1.0987, ["h"]], [-0.008, 1.1881, ["h"]], [0.01, 1.2686, ["h"]]]],
        ["void", [[0.04, 1.2999], [0.098, 1.2265, ["h"]], [0.096, 1.1657, ["h"]], [0.078, 1.1031, ["h"]], [0.047, 1.0405], [0.018, 1.1031, ["h"]], [0.008, 1.1881, ["h"]], [0.022, 1.2551, ["h"]]]],
      ],
      noStaff: true,
      flow: true,
      /* vel37: drawn shade folds (only this field turns them on). Wave speed per second, length and sway (high, low) in h, lag between neighbours in radians; each fold a centre path from its top and a rest width; `replaces` is the mark the middle fold stands in for; `tuck` is the lit plane's lower edge from the back point in, shaded below as far as the first fold */
      folds: {
        speed: 1.05, len: 0.62, lag: 0.55, sway: [0.022, 0.045], replaces: 4, tuck: [[-0.312, 0.4414], [-0.196, 0.5085]],
        table: [
          { fill: ["shade", "deep"], w: 0.050, path: [[-0.055, 1.04], [-0.110, 0.92], [-0.150, 0.79], [-0.190, 0.65], [-0.225, 0.52], [-0.250, 0.38]] },
          { fill: ["deep", "deep"], w: 0.048, path: [[0.085, 0.96], [0.085, 0.85], [0.062, 0.73], [0.018, 0.58], [-0.032, 0.43], [-0.090, 0.25], [-0.128, 0.12]] },
          { fill: ["shade", "deep"], w: 0.030, path: [[0.125, 0.95], [0.135, 0.82], [0.130, 0.68], [0.085, 0.52], [0.030, 0.36]] },
        ],
        /* vel45: the hood's edge against the black face waves on the cloak's clock: wave length in h, the front edge's lag in radians, how far the back and front edges move in h, and the share of it the crease behind takes */
        rim: { len: 0.27, lag: 0.5, back: 0.015, front: 0.010, crease: 0.35 },
      },
    },
  };
  /* breeze: extra points so no closed polygon edge is longer than 0.015 h (third value, the sway weight, interpolated; missing = 0) */
  function densPoly(poly) {
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.015));
      const wp = p[2] || 0, wq = q[2] || 0;
      for (let j = 0; j < n; j++) { const u = j / n; out.push(wp || wq ? [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, wp + (wq - wp) * u] : [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]); }
    }
    return out;
  }
  const denseCache = new WeakMap();
  const rgCache = new WeakMap(); /* hem -> the cloak's regions per facing (constant), at most two per hem */
  let lowMap = null; /* a colour map applied to the paired fills of the lower-cloak repaint */
  let mdMarksCache = null;
  /* the chest slit void becomes a thin black line, collar to hem (the gap it leaves is filled half white, half red); marks copy, cached */
  function mdChestMarks(marks) {
    if (mdMarksCache) return mdMarksCache;
    const C = [[0.045, 1.187], [0.042, 1.049], [0.04, 0.849], [0.035, 0.649], [0.031, 0.549], [0.029, 0.469]];
    const Le = [[0.045, 1.187], [0.027, 1.049], [0.015, 0.849], [0.02, 0.649], [0.023, 0.549], [0.029, 0.469]];
    const Re = [[0.045, 1.187], [0.057, 1.049], [0.065, 0.849], [0.05, 0.649], [0.039, 0.549], [0.029, 0.469]];
    const rev = C.slice().reverse();
    const mid = [[0.045, 1.2],[0.042, 1.049], [0.04, 0.849], [0.035, 0.649], [0.031, 0.549], [0.029, 0.469], [0.029, 0.424], [0.029, 0.1149, 1.771]];
    mid.sort((p, q) => q[1] - p[1]);
    /* narrower at the foot, where the cloth widens it back */
    const hw = (p) => (p[2] ? 0.009 : 0.012);
    const left = mid.map((p) => [p[0] - hw(p), p[1], p[2]]), right = mid.map((p) => [p[0] + hw(p), p[1], p[2]]).reverse();
    const line = "rgba(8,10,12,1)";
    const out = marks.slice(0, -1).concat([
      [["#c4b7a8", "#801019"], Le.concat(rev)],
      [["#801019", "#c4b7a8"], Re.concat(rev)],
      [line, left.concat(right)],
    ]);
    return (mdMarksCache = out);
  }
  function denseRobe(robe) {
    let d = denseCache.get(robe);
    if (!d) denseCache.set(robe, d = densPoly(robe));
    return d;
  }
  /* Mordrial's gust, 0-1, all in t: one hashed gust per 6.5 s slot (start 0-2 s in, up 0.8 s, down 2.5 s) */
  function mdHash(k, s) { const v = Math.sin(k * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); }
  function mdGust(t) {
    const k = Math.floor(t / 6.5), tt = t - k * 6.5 - 2 * mdHash(k, 1);
    const sm = (u) => u * u * (3 - 2 * u);
    return tt <= 0 ? 0 : tt < 0.8 ? sm(tt / 0.8) : tt < 3.3 ? 1 - sm((tt - 0.8) / 2.5) : 0;
  }
  function denseMarks(marks) {
    let d = denseCache.get(marks);
    if (!d) denseCache.set(marks, d = marks.map((m) => Array.isArray(m[1]) && Array.isArray(m[1][0]) ? [m[0], densPoly(m[1])] : m));
    return d;
  }
  function warlockMarks(ctx, marks, M, h, style, xs, side, shift, memo) {
    /* shift: n steps darker along the white or red chain, capped at its last step (Mordrial's volume passes) */
    const CH = [["#ece2d4", "#c4b7a8", "#9b9285"], ["#a3101c", "#801019", "#5c0810", "#36040a"]];
    const dk = (c) => { for (const ch of CH) { const i = ch.indexOf(c); if (i >= 0) return ch[Math.min(i + (shift || 0), ch.length - 1)]; } return c; };
    /* memo: one draw call's mapped polys by mapping and source array (M is fixed for the call), so a poly shaded again is not mapped again */
    const mapPts = (s) => {
      if (!memo) return s.map((p) => M(p[0], p[1], p[2]));
      let mm = memo.get(M); if (!mm) memo.set(M, mm = new Map());
      let r = mm.get(s); if (!r) mm.set(s, r = s.map((p) => M(p[0], p[1], p[2])));
      return r;
    };
    const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    const rgb = (a) => "#" + a.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
    const dim = (c, k) => rgb(hx(c).map((v) => v * k));
    const FILL = { lit: style.lit, shade: style.shade, core: style.core, void: "rgba(8,10,12,1)", fold: "rgba(0,0,0,0.32)", mid: style.shade, deep: style.shade };
    /* tokens drawn from the style: mid halfway from lit to shade, deep darker than shade (hex styles only) */
    if (/^#[0-9a-f]{6}$/i.test(style.shade) && /^#[0-9a-f]{6}$/i.test(style.lit) && /^#[0-9a-f]{6}$/i.test(style.core)) {
      FILL.mid = rgb(hx(style.lit).map((v, i) => (v + hx(style.shade)[i]) / 2));
      /* darker still on a near-black style (Velindra's tainted overlay, drawn translucent over her purple), so it reads there too */
      FILL.deep = dim(style.shade, Math.max(...hx(style.shade)) < 0x40 ? 0.25 : 0.6);
    }
    for (let [fill, s] of marks) {
      if (fill === "glow") { const c = M(s.c[0], s.c[1]); flatGlow(ctx, c[0], c[1], s.c[2] * h, style.glow, 0.35); continue; }
      if (fill === "steel") { const pts = mapPts(s); litShade(ctx, () => { ctx.beginPath(); tracePoly(ctx, pts); }, xs, "#aab0c4", "#5d6379"); continue; }
      if (Array.isArray(fill)) { fill = fill.map((c) => (lowMap ? lowMap(dk(FILL[c] || c)) : dk(FILL[c] || c))); const pts = mapPts(s); if (side === 0 || side === 1) { fillPoly(ctx, pts, fill[side]); continue; } litShade(ctx, () => { ctx.beginPath(); tracePoly(ctx, pts); }, xs, fill[0], fill[1]); continue; }
      const col = FILL[fill] || fill;
      if (s.c) { const c = M(s.c[0], s.c[1]); circle(ctx, c[0], c[1], s.c[2] * h, col); }
      else if (s.e) { const c = M(s.e[0], s.e[1]); ctx.beginPath(); ctx.ellipse(c[0], c[1], s.e[2] * h, s.e[3] * h, 0, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); }
      else if (s.r) { const c = M(s.r[0], s.r[1]); ctx.save(); ctx.beginPath(); ctx.ellipse(c[0], c[1], s.r[2] * h, s.r[3] * h, 0, 0, Math.PI * 2); ctx.strokeStyle = col; ctx.lineWidth = s.r[4] * h; ctx.stroke(); ctx.restore(); }
      else fillPoly(ctx, mapPts(s), col);
    }
  }
  function warlockHead(ctx, kind, baseX, baseY, tipX, tipY, h) {
    if (!kind) return;
    const sl = Math.hypot(tipX - baseX, tipY - baseY) || 1;
    const ux = (tipX - baseX) / sl, uy = (tipY - baseY) / sl, nx = -uy, ny = ux;
    const P = (lat, fwd) => [tipX + nx * lat * h + ux * fwd * h, tipY + ny * lat * h + uy * fwd * h];
    const WOOD = "#2a2320";
    if (kind === "ring") {
      ctx.save(); ctx.strokeStyle = WOOD; ctx.lineWidth = 0.02 * h;
      ctx.beginPath(); ctx.arc(tipX, tipY, 0.07 * h, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
  }
  /* a see-through warlock: drawn solid on its own canvas, then laid down once, so no layer shows through another */
  let fade = null;
  function drawFaded(ctx, x, y, h, style, o, a) {
    if (!fade) fade = document.createElement("canvas");
    const m = ctx.getTransform(), R = Math.ceil(2 * h * Math.hypot(m.a, m.b));
    const ox = Math.round(m.a * x + m.c * y + m.e) - R, oy = Math.round(m.b * x + m.d * y + m.f) - R;
    if (fade.width !== 2 * R) fade.width = fade.height = 2 * R;
    const g = fade.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 2 * R, 2 * R);
    g.setTransform(m.a, m.b, m.c, m.d, m.e - ox, m.f - oy);
    const res = F.drawWarlock(g, x, y, h, style, Object.assign({}, o, { a: 1 }));
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.drawImage(fade, ox, oy); ctx.restore();
    return res;
  }
  /* ---- Aelius (ael-m2): a constant wind on the cloak, one field that moves every point so shared corners stay closed.
     A drawn wave down the outline and hem (cloakWave), gusts on a slow beat, a sweep back along his path (o.lag). Also eases the hands-open amount wm.ae (0 folded, 1 parted, palm flame between) ---- */
  /* ael-m12a: a small body rig on the same field. Damped springs on wm (torso, hood, bank, hips drop) move parts at
     different times; the cloth itself carries nothing from one draw to the next (cloakWave) */
  const smo = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  /* ael-w2a: a drawn cloak, no carried state: clocks on time plus h flown (ph outline, pf folds, cycles), the outline's
     sideways wave wnd, the folds' phase th and sway amp, and the flight sweep: k (0 still, toward 1 fast), vk (its world
     sideways share, through 0 without a step) and the weight sweep; the hood folds' phase thh. K is the look's `folds`, o the draw options */
  function cloakWave(K, o) {
    const STEP = 1 / 30, warp = (lx) => (K.skew === undefined ? 1 : K.skew) * (-0.35 * lx + 0.03 * Math.sin(2 * Math.PI * lx / 0.26 + 0.7));
    let gone = 0;
    if (o.lag) for (let d = G.t % STEP, pd = 0, px = 0, py = 0; d < 12 && pd < o.lagEnd; pd = d, d += STEP) {
      const [qx, qy] = o.lag(d);
      gone += Math.min(Math.hypot(qx - px, qy - py), K.vcap * (d - pd));
      px = qx; py = qy;
    }
    const off = (o.ph || 0) / (2 * Math.PI), ph = K.hz * G.t + K.gain * gone + off, pf = K.fhz * G.t + K.gain * gone + off;
    const [ax, ay] = o.lag ? o.lag(0.5) : [0, 0], V = Math.hypot(ax, ay) / 0.5, k = V / (V + 2), vk = -ax / 0.5 / (V + 2);
    const sweep = (lx, ly) => Math.pow(clamp((K.y0 - ly) / K.y0, 0, 1), 1.6) * (1 + 0.5 * smo(-lx / 0.28));
    const wnd = (lx, ly) => K.out * (1 + 0.5 * k) * Math.pow(clamp((K.y0 - ly) / K.y0, 0, 1), K.pow) * Math.cos(2 * Math.PI * ((K.y0 - ly + warp(lx)) / K.lam - ph));
    const th = (ly) => 2 * Math.PI * ((K.fy - ly) / K.fl - pf);
    const amp = (ly) => mix(K.amp[0], K.amp[1], smo((K.fy - ly) / 0.4));
    const H = K.hood, thh = (ly) => 2 * Math.PI * ((K.fy - ly) / H.len - pf);
    return { gone, ph, pf, wnd, th, amp, k, vk, sweep, thh };
  }
  /* a point every 0.02 h round a closed shape, so long edges can bend */
  function cloakDens(pts) {
    const out = [];
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.02));
      for (let k = 0; k < n; k++) { const t = k / n; out.push(k ? [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, (p[2] || 0) + ((q[2] || 0) - (p[2] || 0)) * t] : p); }
    });
    return out;
  }
  /* ael-w2a: his two shade folds, back then front: [colour, [ly, centre, rest width] from the bottom up]; above the old marks each runs on as a thin crease */
  const AEL_FOLDS = [
    ["#167e4f", [[-0.08, -0.300, 0.050], [0.002, -0.286, 0.050], [0.085, -0.222, 0.048], [0.165, -0.1925, 0.027], [0.270, -0.1675, 0.021], [0.400, -0.150, 0.020], [0.480, -0.163, 0.022], [0.530, -0.163, 0.016], [0.590, -0.158, 0.009], [0.660, -0.152, 0.004]]],
    [["#0a3f27", "#167e4f"], [[-0.02, 0.026, 0.045], [0.075, 0.025, 0.045], [0.165, 0.022, 0.046], [0.265, 0.014, 0.036], [0.335, 0.005, 0.028], [0.380, -0.002, 0.019], [0.440, -0.013, 0.010], [0.520, -0.028, 0.004]]],
  ];
  /* the hood's two folds, back then front, rows as AEL_FOLDS; they sway on the hood's wave and their tips stay put */
  const AEL_HOOD = [
    ["#167e4f", [[0.650, -0.152, 0.004], [0.745, -0.118, 0.014], [0.825, -0.092, 0.020], [0.900, -0.070, 0.016], [0.955, -0.020, 0.004]]],
    ["#10603c", [[0.650, -0.055, 0.004], [0.745, -0.030, 0.014], [0.830, -0.018, 0.018], [0.900, 0.004, 0.014], [0.965, 0.034, 0.004]]],
  ];
  /* this draw's moving cloth: the body marks with the light/mid edge (mark 2's back side) on the back fold's wave at half sway,
     the cloak's and hood's fold shapes, the face marks with one ripple running down the opening's back edge and a fold travelling with its crest, and wm.ck for the dump (fA, fB: the folds' centres at ly 0.3). g is the gust beat */
  function aelCloth(look, wm, g) {
    const K = look.folds, wv = wm.wv, gust = 1 + 0.3 * g;
    const sway = (ly, k) => wv.amp(ly) * Math.sin(wv.th(ly) + K.nb * k) * gust;
    const at = (tab, ly, i) => aelEdge(tab, ly, i);
    /* cloak, hood and body marks densified alike, once per look, so edges that share a line bend together */
    if (!look.dens) look.dens = { robe: cloakDens(look.robe), hood: cloakDens(look.hood), marks: look.marks.slice(0, -5).map((m) => [m[0], cloakDens(m[1])]) };
    /* the opening's back edge, brow A over the corner G to jaw F, by s (0 at A, 1 at F by length): edge(s) = its rest point and inward unit normal (toward the black), the brow's blending into the jaw's; table: 28 equal steps */
    if (!look.dens.face) {
      const v = look.marks[look.marks.length - 5][1], A = v[0], G = v[6], F = v[5];
      const ag = Math.hypot(G[0] - A[0], G[1] - A[1]), sg = ag / (ag + Math.hypot(F[0] - G[0], F[1] - G[1]));
      const edge = (s) => {
        const [a, b, u] = s < sg ? [A, G, s / sg] : [G, F, (s - sg) / (1 - sg)];
        const t = smo((s - 0.38) / 0.30), nx = mix(0.989, 0.9205, t), ny = mix(-0.148, 0.3905, t), m = Math.hypot(nx, ny);
        return [mix(a[0], b[0], u), mix(a[1], b[1], u), nx / m, ny / m];
      };
      look.dens.face = { edge, table: Array.from({ length: 29 }, (_, i) => edge(i / 28)) };
    }
    const marks = look.dens.marks.slice();
    marks[2] = [marks[2][0], marks[2][1].map((p) => p[0] < -0.06 && p[1] > 0.12 && p[1] < 0.80
      ? [p[0] + 0.5 * sway(p[1], 0) * smo((p[1] - 0.12) / 0.12) * smo((0.80 - p[1]) / 0.12), p[1], p[2]] : p)];
    /* the cloth line against the black: one ripple running down the whole edge from brow to jaw; only its two ends never move */
    const L = K.hood.lip, D = look.dens.face, T = D.table;
    const W = (s) => Math.sin(Math.PI * s);
    const rim = (s, p = D.edge(s)) => {
      const [x, y, nx, ny] = p, d = W(s) * (mix(L.amp[0], L.amp[1], smo((s - 0.15) / 0.4)) * Math.sin(2 * Math.PI * ((0.898 - y) / L.len - wv.pf)) - L.bias);
      return [x + nx * d, y + ny * d];
    };
    /* the fold travelling with the crest (the wave is longer than the edge, so there is never a second one; no area at A while none is on it): it grows from nothing at the brow and shrinks to nothing at the jaw */
    const lead = ((wv.pf + 0.25) % 1 + 1) % 1;
    const crease = (() => {
      const ly = 0.898 - L.len * lead, i = T.findIndex((p, j) => j < 28 && p[1] >= ly && T[j + 1][1] <= ly);
      const sc = i < 0 ? 0 : (i + (T[i][1] - ly) / (T[i][1] - T[i + 1][1])) / 28, w = W(sc);
      if (w < 0.12) return ["#167e4f", Array(8).fill(T[0].slice(0, 2))];
      const [x, y] = rim(sc), a = clamp(sc - 0.09 * w, 0, 1), b = clamp(sc + 0.09 * w, 0, 1);
      const apex = [x - 0.038 * w, y + 0.040 * w];
      return ["#167e4f", [apex].concat(Array.from({ length: 7 }, (_, j) => rim(mix(a, b, j / 6))))];
    })();
    const open = look.marks[look.marks.length - 5];
    const face = [[open[0], open[1].slice(1, 5).concat(T.map((p, i) => rim(i / 28, p)).reverse())], crease].concat(look.marks.slice(-4));
    const folds = AEL_FOLDS.concat(AEL_HOOD).map(([fill, tab], i) => {
      const hood = i >= AEL_FOLDS.length, k = i % 2;
      const l = [], r = [], bot = tab[0][0], top = tab[tab.length - 1][0], n = Math.ceil((top - bot) / 0.02);
      for (let j = 0; j <= n; j++) {
        const ly = top - (top - bot) * j / n, th = hood ? wv.thh(ly) + 0.9 * k : wv.th(ly) + K.nb * k;
        const c = at(tab, ly, 1) + (hood ? 0.014 * Math.sin(Math.PI * (ly - bot) / (top - bot)) * Math.sin(th) * gust : sway(ly, k));
        const w = at(tab, ly, 2) * (1 + 0.4 * Math.cos(th)) / 2;
        /* the cloak's back fold's outer edge leaves for the outline on one long line, so no bright sliver shows beside it */
        l.push([hood || k ? c - w : mix(c - w, -0.36, smo((0.60 - ly) / 0.36)), ly]);
        r.push([c + w, ly]);
      }
      return [fill, l.concat(r.reverse())];
    });
    const mid = (k) => at(AEL_FOLDS[k][1], 0.3, 1) + sway(0.3, k);
    wm.ck = { ph: wv.ph, pf: wv.pf, gone: wv.gone, k: wv.k, fA: mid(0), fB: mid(1) };
    wm.cm = { marks, folds, face };
  }
  /* the body marks, then the folds clipped to the cloak and hood that trace() lays down */
  function aelBody(ctx, wm, M, h, style, xs, side, trace) {
    warlockMarks(ctx, wm.cm.marks, M, h, style, xs, side);
    ctx.save(); trace(); ctx.clip();
    warlockMarks(ctx, wm.cm.folds, M, h, style, xs, side);
    ctx.restore();
  }
  function aelSpring(wm, p, v, tg, hz, z, dt) {
    const om = 2 * Math.PI * hz;
    wm[v] += (om * om * (tg - wm[p]) - 2 * z * om * wm[v]) * dt;
    wm[p] += wm[v] * dt;
  }
  /* ael-m12b: the cast's open/close curve (easeOutBack peak 1.08) and a hand's openness at cast time wm.cc after its delay */
  function aelEb(r) { r = clamp(r, 0, 1) - 1; return 1 + 2.5 * r * r * r + 1.5 * r * r; }
  function aelSf(wm, b, del) { return wm.cc < 0.2 ? b + (-1 - b) * smo(wm.cc / 0.2) : -1 + 2 * aelEb((wm.cc - 0.2 - del) / 0.18); }
  /* a cloak point's hem weight */
  const aelHem = (ly) => Math.pow(smo((0.36 - ly) / 0.36), 1.3);
  /* ael-p5b: the turn. fa (head) walks to the facing f at 10 per second, fb (hem) is fa 0.06 s ago; called before aelWind, on its dt */
  function aelTurn(wm, f) {
    const t = G.t, dt = t - (wm.at === undefined ? -1 : wm.at);
    /* dt 0 with a new facing is a seek while paused: stand settled the new way */
    if (dt < 0 || dt > 0.1 || wm.fa === undefined || (dt === 0 && f !== wm.ft)) { wm.fa = wm.fb = wm.ft = f; wm.fh = [[t, f]]; return; }
    if (dt === 0) return;
    wm.ft = f;
    wm.fa = f > wm.fa ? Math.min(f, wm.fa + 10 * dt) : Math.max(f, wm.fa - 10 * dt);
    if (Math.abs(f - wm.fa) < 1e-6) wm.fa = f;
    const q = wm.fh, at = t - 0.06;
    q.push([t, wm.fa]);
    while (q.length > 1 && q[1][0] <= at + 1e-6) q.shift();
    wm.fb = q.length > 1 && q[0][0] < at ? mix(q[0][1], q[1][1], (at - q[0][0]) / (q[1][0] - q[0][0])) : q[0][1];
    if (Math.abs(f - wm.fb) < 1e-6) wm.fb = f;
  }
  /* the eased facing at height ly (1 right, 0 front, -1 left), and the front and back edges of the drawn cloak there */
  const aelE = (wm, ly) => 1 - 2 * smo((1 - mix(wm.fb, wm.fa, smo((ly - 0.15) / 0.55))) / 2);
  const AEL_LF = [[0.19, 0.195], [0.215, 0.205], [0.29, 0.196], [0.43, 0.200], [0.53, 0.206], [0.60, 0.198], [0.665, 0.172], [0.722, 0.142], [0.835, 0.174], [0.90, 0.166], [0.945, 0.140], [1.0, 0.046]];
  const AEL_LB = [[0.285, -0.210], [0.41, -0.190], [0.53, -0.182], [0.65, -0.178], [0.745, -0.154], [0.825, -0.126], [0.90, -0.106], [0.958, -0.066], [1.0, 0.020]];
  function aelEdge(tab, ly, c = 1) {
    if (ly <= tab[0][0]) return tab[0][c];
    for (let i = 1; i < tab.length; i++) if (ly <= tab[i][0]) return mix(tab[i - 1][c], tab[i][c], (ly - tab[i - 1][0]) / (tab[i][0] - tab[i - 1][0]));
    return tab[tab.length - 1][c];
  }
  function aelWind(M, x, h, f, o, wm, pose, hot) {
    const t = G.t, ph = o.ph || 0, air = clamp(o.air || 0, 0, 1), hit = clamp(o.hit || 0, 0, 1);
    let dt = t - (wm.at === undefined ? -1 : wm.at);
    if (dt < 0 || dt > 0.1) {
      dt = 0; wm.avx = 0; wm.ae = pose === "cast" ? hot : 0;
      wm.ta = wm.tav = wm.ha = wm.hav = wm.bk = wm.bkv = wm.dd = wm.ddv = wm.hold = wm.pax = wm.ab = wm.gf = wm.rv = 0;
      wm.lair = air; wm.hit0 = hit; wm.f = f; wm.wu = o.wu !== undefined ? o.wu : 0;
      /* ael-m12b: cast clock cc (since the rising edge), recovery clock rc, hold clock hc, hand openness s0 (far) s1 (near) */
      wm.cs = pose === "cast" ? 1 : 0; wm.cc = wm.cs; wm.rc = 9; wm.hc = 0; wm.s0 = wm.s1 = wm.cs; wm.sh0 = wm.sh1 = wm.ae0 = wm.b0 = wm.b1 = wm.ae1 = 0;
      /* ael-m12b3: input-off clock (a gap under 0.2 s holds the cast), last raw input, pulse clock */
      wm.off = 0; wm.rw = wm.cs === 1; wm.pu = 9; wm.wr = 1;
    }
    wm.at = t;
    /* ael-p1a: his speed comes from his path (o.wu, the world u) so a camera pan never leans his body; canvas x without it */
    if (dt > 0) { const rvx = (o.wu !== undefined ? (o.wu - wm.wu) * G.W : x - wm.ox) / dt; wm.rv = Math.abs(rvx) / h; wm.pax = wm.avx; wm.avx += (rvx - wm.avx) * Math.min(1, dt * 8); }
    wm.ox = x;
    if (o.wu !== undefined) wm.wu = o.wu;
    /* ael-m12b: the cast, timed: anticipation 0-0.2 s, release 0.2-0.38 s (far hand first, near 0.06 s later), hold, recovery 0.35 s (near hand first).
       s0/s1: -1 gathered, 0 folded, 1 open (overshoots ~8%); ae: how open for the gem, flame and stream */
    const raw = pose === "cast", gl = wm.g || 0, spd = Math.abs(wm.avx) / h / (Math.abs(wm.avx) / h + 0.9) * gl;
    if (dt > 0) {
      wm.hc += dt; wm.pu += dt;
      /* ael-m12b3: a restart inside a held cast (or the 0.2 s hold-over) is a pulse, not a new cast */
      if (raw) { if (!wm.rw && wm.cs) { wm.pu = 0; wm.tav -= 0.6; } wm.off = 0; } else wm.off += dt;
      wm.rw = raw;
    }
    const on = raw || (wm.cs === 1 && wm.off < 0.2);
    if (dt > 0) {
      if (on && !wm.cs) { wm.cs = 1; wm.cc = 0; wm.b0 = wm.s0; wm.b1 = wm.s1; wm.ae1 = wm.ae; }
      else if (!on && wm.cs) { wm.cs = 0; wm.rc = 0; wm.sh0 = wm.s0; wm.sh1 = wm.s1; wm.ae0 = wm.ae; }
      if (on) wm.cc += dt; else wm.rc += dt;
    }
    let cT = 0, cH = 0;
    if (on) {
      wm.s0 = aelSf(wm, wm.b0, 0); wm.s1 = aelSf(wm, wm.b1, 0.06);
      wm.ae = wm.cc < 0.2 ? wm.ae1 * (1 - smo(wm.cc / 0.2)) : smo((wm.cc - 0.2) / 0.18);
      if (wm.cc < 0.2) { const a = smo(wm.cc / 0.2); cT = 0.10 * a; cH = 0.12 * a; } else { cT = -0.06; cH = -0.10; }
    } else {
      wm.s0 = wm.sh0 * (1 - smo((wm.rc - 0.06) / 0.29)); wm.s1 = wm.sh1 * (1 - smo(wm.rc / 0.29));
      wm.ae = wm.ae0 * (1 - smo((wm.rc - 0.1) / 0.29)); /* the flame outlasts the hands' closing, so it covers the gap between them */
    }
    /* ael-p2c: the ritual streams grow over 0.35 s once his hands are open, and shrink with them */
    if (wm.wr) wm.fe = wm.ae; else wm.fe = on && wm.ae > 0.85 ? Math.min(1, (wm.fe || 0) + dt / 0.35) : Math.min(wm.fe || 0, wm.ae);
    wm.wr = 0;
    const g = Math.max(0, Math.sin(t * 0.63 + ph) * Math.sin(t * 0.41 + 1.3 + ph * 0.5));
    wm.gs = g;
    if (dt > 0) {
      /* ael-p1a: a turn keeps his body's lean where it was in the world */
      if (f * wm.f < 0) { wm.ta = -wm.ta; wm.tav = -wm.tav; wm.ha = -wm.ha; wm.hav = -wm.hav; wm.bk = -wm.bk; wm.bkv = -wm.bkv; }
      wm.f = f;
      /* crouch: air in 0..0.08 (takeoff and landing) and 0.25 s after landing */
      if (wm.lair > 0 && air <= 0) wm.hold = 0.25;
      /* ael-p2b: the arrival absorb: he was gliding and his raw path speed drops under 0.1 h/s: hips only, 0.25 s */
      if (gl > 0.5) wm.gf = 1;
      if (wm.gf && gl <= 0 && wm.rv < 0.1) { wm.ab = 0.25; wm.gf = 0; }
      wm.ab = Math.max(0, wm.ab - dt);
      wm.hold = Math.max(0, wm.hold - dt);
      const crouch = (air > 0 && air < 0.08) || wm.hold > 0 || wm.tk > 0;
      const vl = clamp(wm.avx / h * f / 2.5, -1, 1), al = clamp((wm.avx - wm.pax) / dt / h * f / 5, -1, 1);
      const vup = clamp(-wm.vy / h / 2.5, -1, 1), vlh = wm.avx / h * f;
      const bs = Math.sin(t * 2 * Math.PI / 3.4 + ph);
      if (hit > 0.02 && wm.hit0 <= 0.02) wm.tav -= 6;
      wm.hit0 = hit; wm.lair = air;
      let ttg = 0.03 * bs + 0.08 * vl * air, htg = -0.10 * vup * air, dtg = 0.006 * Math.sin(t * 2 * Math.PI / 3.4 + ph + 1.2);
      /* ael-m13 gliding: the torso leans into the travel (late, so the hips lead), the hood tips back as he speeds up and nods forward as he slows */
      ttg += 0.22 * spd * Math.sign(vlh) + cT; htg += cH - 0.15 * gl * al;
      ttg = clamp(ttg, -0.25, 0.25);
      if (crouch) { ttg += 0.15; htg += 0.12; dtg = 0.07; } else if (wm.ab > 0) dtg = 0.07;
      ttg -= 0.35 * hit; htg -= 0.25 * hit; dtg += 0.03 * hit;
      const bkt = clamp((0.30 * vl + 0.05 * al) * air + 0.08 * al * gl, -0.4, 0.4);
      const n = Math.ceil(dt * 120), sdt = dt / n;
      for (let i = 0; i < n; i++) {
        aelSpring(wm, "ta", "tav", ttg, 2.2, 0.7, sdt);
        aelSpring(wm, "ha", "hav", wm.ta + htg, 1.6, 0.7, sdt);
        aelSpring(wm, "bk", "bkv", bkt, 1.4, 0.6, sdt);
        aelSpring(wm, "dd", "ddv", dtg, 3, 0.45, sdt);
      }
    }
    /* the rig angles (positive bows toward his face; h units) */
    const ang = wm.ta, hood = wm.ha - wm.ta, bank = wm.bk, d = wm.dd;
    const cB = Math.cos(bank), sB = Math.sin(bank);
    /* ael-w2b: the cloth, from this draw alone (wm.wv): the hem follows the hover late, the cast kicks the front open */
    const wv = wm.wv, hover = Math.cos(2 * Math.PI * t / 3.4 + ph - 0.33);
    const flare = (T) => T > 0 ? 0.0532 * Math.exp(-3.30 * T) * Math.sin(8.83 * T) : 0;
    /* wm.cc stops at the release, so the recovery clock carries the flare on */
    const fl = flare(wm.cc < 0.2 ? 0 : wm.cc - 0.2 + (wm.cs ? 0 : wm.rc)) + 0.5 * flare(wm.pu);
    /* ael-p5b: fc is 0 settled; while turning, +1 or -1 is the right- or left-facing copy (cl: the face marks' centre line; quiet: a dump probe) */
    const pt = (lx, ly, fc, cl, quiet) => {
      const k = fc ? wm.f : 1;
      /* the outline's wave, then the flight sweep: hp is its sideways part, toward his face */
      const sw = wv.sweep(lx, ly), hp = -0.08 * wv.vk * sw * f;
      let dx = wv.wnd(lx, ly) + hp;
      let dy = 0.05 * wv.k * sw - 0.043 * hover * aelHem(ly) * (1 - wv.k);
      /* knees: the cloth between hem and hip bulges toward his face as the hips drop, the hem stays, and in a real crouch (past the resting 0.006) the back edge too */
      if (ly < 0.36 && d > 0) dx += 0.9 * d * Math.sin(Math.PI * Math.max(ly, 0) / 0.36) * mix(1, smo((lx + 0.2) / 0.2), clamp((d - 0.008) / 0.02, 0, 1));
      dy -= d * smo(ly / 0.36);
      /* the front of the cloak (toward his face): the cast's flare kicked open */
      if (lx > 0) {
        const fw = clamp(lx / 0.12, 0, 1);
        dx += fl * fw * smo(ly / 0.1) * smo((0.66 - ly) / 0.2);
      }
      /* ael-p1b dump: bt the back corner tooth's dx */
      const own = !quiet && (!fc || fc === wm.f);
      if (own && lx === -0.286 && ly === 0.002) wm.ck.bt = dx;
      let px = lx + dx, py = ly + dy, rx, ry;
      /* the turn's map, on the pre-rig point so both copies lean together: the copy slides along the seam (its front edge, pinned
         to it); only what sticks out past the two edges shortens. The flight sweep hp is added after it, so it stays in the world */
      if (fc) {
        const e = aelE(wm, ly), lf = cl === undefined ? aelEdge(AEL_LF, ly) : cl, lb = aelEdge(AEL_LB, ly), tm = (1 - e) / 2;
        let q = px - hp;
        if (cl === undefined && lx >= lf - 0.002) q = Math.max(q, lf);
        const c = clamp(q, lb, lf), over = q - c, ov = 0.008 * (1 - e * e);
        const X = fc > 0 ? Math.max(mix(lb, -lf, tm), e * lf + c - lf + ov) + over * Math.max(0, e)
          : Math.min(mix(lf, -lb, tm), e * lf - c + lf - ov) - over * Math.max(0, -e);
        px = X + wm.f * hp;
      }
      /* hood about the neck, then the torso about the hip (the hood rides on it), then the bank about the middle */
      let wgt = smo((ly - 0.66) / 0.10);
      const cx = fc ? 0.03 * aelE(wm, 0.72) : 0.03;
      if (wgt > 0) { const c = Math.cos(wgt * hood * k), s = Math.sin(wgt * hood * k); rx = px - cx; ry = py - 0.72; px = cx + rx * c + ry * s; py = 0.72 - rx * s + ry * c; }
      wgt = smo((ly - 0.30) / 0.12);
      if (wgt > 0) { const c = Math.cos(wgt * ang * k), s = Math.sin(wgt * ang * k); rx = px; ry = py - 0.36; px = rx * c + ry * s; py = 0.36 - rx * s + ry * c; }
      if (bank !== 0) { rx = px; ry = py - 0.5; px = rx * cB + ry * sB * k; py = 0.5 - rx * sB * k + ry * cB; }
      return fc ? M(f * px, py) : M(px, py);
    };
    const P = (lx, ly) => pt(lx, ly);
    P.copy = (fc, cl, quiet) => (lx, ly) => pt(lx, ly, fc, cl, quiet);
    return P;
  }
  /* his folded hands cast (ael-m12b): each hand is moved and turned about its wrist by its openness s (-1 gathered in and down, 0 folded, 1 open),
     with a slow drift while held; the palm flame ignites with the release (wm.ae); returns the near palm, where the heal stream starts */
  const HP = [[], []], WR = [[0.165, 0.545], [0.150, 0.568]];
  function aelHands(ctx, hands, M, h, wm, flame) {
    let b = null;
    for (let i = 0; i < hands.length; i++) {
      const hd = hands[i], pts = hd[1], q = HP[i], s = i ? wm.s1 : wm.s0, so = clamp(s, 0, 1), wt = so * (wm.cs ? 1 : 0);
      let ox, oy;
      if (s < 0) { ox = 0.04 * s; oy = 0.03 * s; }
      else { const arc = Math.sin(Math.PI * so); ox = hd[2] * s - 0.25 * hd[2] * arc; oy = hd[3] * s + 0.3 * hd[3] * arc; }
      { const pr = clamp((wm.pu - (i ? 0.05 : 0)) / 0.3, 0, 1), pp = 0.02 * Math.sin(Math.PI * pr) * so, dl = Math.hypot(hd[2], hd[3]) || 1; ox += pp * hd[2] / dl; oy += pp * hd[3] / dl; }
      ox += 0.01 * wt * Math.sin(wm.hc * 2.4 + i * 3.1); oy += 0.01 * wt * Math.cos(wm.hc * 2.0 + i * 2.2);
      const rot = (i ? -0.38 : 0.38) * s + 0.05 * wt * Math.sin(wm.hc * 2.9 + i * 2.6), c = Math.cos(rot), sn = Math.sin(rot), w = WR[i];
      for (let j = 0; j < pts.length; j++) {
        const rx = pts[j][0] - w[0], ry = pts[j][1] - w[1];
        q[j] = M(w[0] + rx * c - ry * sn + ox, w[1] + rx * sn + ry * c + oy);
      }
      q.length = pts.length;
      fillPoly(ctx, q, hd[0]);
      if (i === 1) { const rx = 0.25 - w[0], ry = 0.565 - w[1]; b = M(w[0] + rx * c - ry * sn + ox, w[1] + rx * sn + ry * c + oy); }
    }
    if (flame && wm.ae > 0.02 && window.GenFlight) GenFlight.palmFlame(ctx, b[0], b[1], h, wm.ae, G.t);
    return wm.cs || wm.ae > 0.02 ? b : null;
  }
  /* ael-p5b dump, only while F.aelWant is set, in h from x: sm the seam at ly 0.8, tw the drawn cloak's width on the screen row y (ly 0.5),
     tx the back tail tip (the two copies' tips weighted by the facing, so the visible one once settled),
     gp the widest strip of sky inside him on five rows (yy his base on screen, sh the height of ly 1) */
  function aelDump(wm, Mf, polys, x, yy, sh, h) {
    const y = yy - 0.5 * sh;
    wm.gp = 0;
    for (const ly of [0.30, 0.45, 0.60, 0.75, 0.88]) {
      const row = yy - ly * sh, spans = [];
      for (const P of polys) {
        const cross = [];
        for (let i = 0; i < P.length; i++) {
          const a = P[i], b = P[(i + 1) % P.length];
          if ((a[1] <= row) !== (b[1] <= row)) cross.push(a[0] + (b[0] - a[0]) * (row - a[1]) / (b[1] - a[1]));
        }
        cross.sort((a, b) => a - b);
        for (let i = 0; i + 1 < cross.length; i += 2) spans.push([cross[i], cross[i + 1]]);
      }
      spans.sort((a, b) => a[0] - b[0]);
      let end = spans.length ? spans[0][1] : 0;
      for (const [a, b] of spans) { if (a > end) wm.gp = Math.max(wm.gp, (a - end) / h); end = Math.max(end, b); }
    }
    let lo = Infinity, hi = -Infinity;
    for (const P of polys) for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      if ((a[1] <= y) === (b[1] <= y)) continue;
      const q = a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]);
      lo = Math.min(lo, q); hi = Math.max(hi, q);
    }
    wm.tw = hi > lo ? (hi - lo) / h : 0;
    wm.sm = (Mf.copy(1, undefined, true)(aelEdge(AEL_LF, 0.8), 0.8)[0] - x) / h;
    const w = (1 + aelE(wm, 0.002)) / 2;
    wm.tx = (mix(Mf.copy(-1, undefined, true)(-0.286, 0.002)[0], Mf.copy(1, undefined, true)(-0.286, 0.002)[0], w) - x) / h;
    const R = F.WARLOCK_LOOKS.aelius.robe, Q = Mf.copy(wm.f, undefined, true), a = Q(R[6][0], R[6][1]), b = Q(R[8][0], R[8][1]);
    wm.ck.tb = Math.hypot(a[0] - b[0], a[1] - b[1]) / h;
  }
  /* ---- warlocks: hooded cloaked mortal-scale figures with a staff;
     returns the cast point (staff gem, Aelius's hands, Cadmus's lead palm) so callers can beam from it ---- */
  F.drawWarlock = function drawWarlock(ctx, x, y, h, style, o) {
    o = o || {};
    const a = o.a ?? 1, f = o.face || 1, tilt = (o.tilt || 0) + (style.look === "D" && o.pose !== "cast" ? 0.1 : 0);
    const look = F.WARLOCK_LOOKS[style.shape];
    if (look && look.hem && a >= 0.01 && a < 1) return drawFaded(ctx, x, y, h, style, o, a);
    /* Cadmus holds no staff: o.cast (0 to 1) puts his two arms out of the cloak, the lead palm is the cast point; no pose change */
    const pose = look && look.arm && o.pose === "cast" ? "stand" : o.pose;
    const hot = o.cast != null ? clamp(o.cast, 0, 1) : o.pose === "cast" ? 1 : 0;
    /* per-warlock motion memory (keyed by o.key): the walk ease-in/out, and the vertical speed for the airborne hem */
    const wk = F.wkMem || (F.wkMem = {});
    /* vel31: speed is measured in world px (o.camX, the camera's offset, from callers that pan), so a camera pan is not wind */
    const xw = x + (o.camX || 0);
    const wm = wk[o.key || ""] || (wk[o.key || ""] = { amt: 0, t: o.xPrev != null ? -1 : G.t, y, vy: 0, x: xw, vx: 0, cast: 0, sc: 0, sf: 0.25, sa: 0, sOn: false, ce: 0, ae: 0 });
    let mdt = G.t - wm.t;
    /* a move of over 1.5 h in one frame is a cut (a seek between two beats he is in), not speed: both memories reset */
    const cut = o.wu !== undefined && wm.wu !== undefined && Math.abs(o.wu - wm.wu) * G.W > 1.5 * h;
    if (cut) wm.at = undefined;
    const rs = mdt < 0 || mdt > 0.1 || cut;
    if (rs) { wm.amt = pose === "walk" ? 1 : 0; wm.y = y; wm.vy = 0; wm.x = xw; wm.vx = 0; wm.cast = pose === "cast" ? 1 : 0; wm.cu = wm.cast; wm.cof = 0; wm.pv = 0; wm.qp = 0; wm.qpv = 0; wm.th = 0; wm.thv = 0; wm.lg = null; wm.ct = wm.cast ? 1 : 0; wm.ov = wm.cast; wm.ovv = 0; wm.ant = 0; wm.sc = pose === "cast" ? 1 : 0; wm.sf = pose === "cast" ? 0 : 0.25; wm.sa = 0; wm.sOn = pose === "cast"; wm.ce = hot; wm.cOn = null; mdt = 0;
      /* vel-anim-7e: after a seek the caller's one-step-earlier x (o.xPrev, same path) seeds her speed and pulse strength, so the wind faces the right way at once */
      if (o.xPrev != null) { wm.vx = (x - o.xPrev) * 60; wm.pv = clamp((Math.abs(wm.vx / h) - 0.11) / 0.715, 0, 1); }
    }
    if (mdt > 0 && look && look.flow) {
      /* Velindra: smoothed horizontal speed (h/s), the pendulum and hood springs, the cast ease and her pulse strength */
      const vx0 = wm.vx;
      wm.vx += ((xw - wm.x) / mdt - wm.vx) * Math.min(1, mdt * 12);
      /* vel-anim-7b: the pendulum on her thread (0.55 Hz, critically damped) follows her speed (h/s) and leans back in the cast's anticipation; the lean is a rigid turn about the thread */
      /* vel-anim-7d: seconds into the cast; the first 0.18 s is the anticipation (a gathering squeeze and a small lean back), then the bell opens */
      wm.ov = wm.ov ?? wm.cast; wm.ovv = wm.ovv || 0;
      wm.ct = pose === "cast" ? (wm.ct || 0) + mdt : 0;
      wm.ant = Math.sin(Math.PI * clamp(wm.ct / 0.18, 0, 1)) * 0.5 * (wm.ct < 0.18 ? 1 : 0);
      const hold = wm.hold = pose === "cast" ? clamp((wm.ct - 0.58) / 0.3, 0, 1) : 0;
      wm.qp = wm.qp || 0; wm.qpv = wm.qpv || 0;
      const ax = (wm.vx - vx0) / mdt / h, pw = 2 * Math.PI * 0.55, pn = Math.ceil(mdt * 120), pdt = mdt / pn;
      for (let i = 0; i < pn; i++) { wm.qpv += (pw * pw * (0.3 * wm.vx / h - 0.14 * wm.ant * f - wm.qp) - 2 * 1.0 * pw * wm.qpv) * pdt; wm.qp += wm.qpv * pdt; }
      /* vel-anim-7c: the hood is its own spring on the neck (1.0 Hz, zeta 0.85), driven by the body's acceleration (it lags, so it leans against it) and the gust; max 0.12 rad */
      wm.th = wm.th || 0; wm.thv = wm.thv || 0;
      const hw = 2 * Math.PI * 1.0, hT = clamp(-0.035 * ax + 0.04 * (wm.wg || 0), -0.12, 0.12) + 0.04 * f * hold;
      for (let i = 0; i < pn; i++) { wm.thv += (hw * hw * (hT - wm.th) - 2 * 0.85 * hw * wm.thv) * pdt; wm.th += wm.thv * pdt; }
      const vh = wm.vx / h;
      if (F.velMove === "pulse") {
        /* the bloom holds open across a strike train (fold only after 0.8 s without a cast); both ramps are smoothstep */
        wm.cof = pose === "cast" ? 0 : (wm.cof || 0) + mdt;
        wm.cu = clamp((wm.cu || 0) + (pose === "cast" ? (wm.ct > 0.18 ? 1 / 0.4 : 0) : wm.cof > 0.8 ? -1 / 0.533 : 0) * mdt, 0, 1);
        /* the open overshoots: a spring (2.0 Hz, zeta 0.85) follows the ease and half of its swing past the ease is added */
        const c0 = wm.cu * wm.cu * (3 - 2 * wm.cu), ow = 2 * Math.PI * 2.0, on = Math.ceil(mdt * 120), od = mdt / on;
        for (let i = 0; i < on; i++) { wm.ovv += (ow * ow * (c0 - wm.ov) - 2 * 0.85 * ow * wm.ovv) * od; wm.ov += wm.ovv * od; }
        wm.cast = clamp(c0 + 0.5 * (wm.ov - c0), 0, 1.03);
      } else wm.cast = clamp(wm.cast + (pose === "cast" ? 1 / 0.3 : -1 / 0.3) * mdt, 0, 1);
      /* pulse strength: full from 0.825 h/s (the slowest she travels, fifth's walk-in); rises over 0.4 s, settles over 0.667 s */
      const pt = clamp((Math.abs(vh) - 0.11) / 0.715, 0, 1), pv0 = wm.pv || 0;
      wm.pv = clamp(pv0 + clamp(pt - pv0, -mdt / 0.667, mdt / 0.4), 0, 1);
    }
    /* Mordrial's two seals: cast clock sc, turn clock sa, fade clock sf; pop easeOutBack over 0.3 s (the ring 0.1 s later), turn 60 deg/s, the cast's end shrinks to 0.8 and fades in 0.25 s */
    if (look && look.hem) {
      const eob = (t) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2;
      if (pose === "cast" && !wm.sOn) { wm.sc = 0; wm.sa = 0; wm.sf = 0; }
      wm.sOn = pose === "cast";
      if (mdt > 0) { wm.sa += mdt; if (wm.sOn) wm.sc += mdt; else wm.sf = Math.min(0.25, wm.sf + mdt); }
      const p = wm.sf / 0.25;
      wm.sl = { k: eob(clamp(wm.sc / 0.3, 0, 1)) * (1 - 0.2 * p), r: eob(clamp((wm.sc - 0.1) / 0.3, 0, 1)) * (1 - 0.2 * p), al: 1 - p, aw: -90 + 60 * wm.sa, ar: 105 - 60 * wm.sa };
    }
    let sealC = null, seals = null;
    wm.x = xw;
    if (mdt > 0) {
      wm.amt = clamp(wm.amt + ((pose === "walk" && !(o.air > 0.01)) ? 1 : -1) * mdt / 0.15, 0, 1);
      wm.vy += ((y - wm.y) / mdt - wm.vy) * Math.min(1, mdt * 12);
      /* Cadmus's arm: the cast eased, out in about 0.15 s, back in about 0.35 s */
      wm.ce += (hot - wm.ce) * (1 - Math.exp(-mdt / (hot > wm.ce ? 0.06 : 0.35)));
    }
    /* ael-m13: Aelius never walks: the walk input glides him (g 0..1 over 0.3 s); he crouches, then the lift spring (h units) raises his drawn base,
       with a slow swoop; the rig in aelWind reads g and lf */
    if (look && look.wind) {
      const lrest = (0.25 + 0.06 * Math.sin(2 * Math.PI * G.t / 3.4 + (o.ph || 0))) * (1 - clamp(o.air || 0, 0, 1));
      if (wm.g === undefined || rs) { wm.g = wm.gt = wm.lfv = wm.tk = 0; wm.lf = lrest; }
      if (mdt > 0) {
        /* ael-p2b: the take-off crouch lasts 0.25 s from the rising edge of gt, and the lift starts when it ends */
        const gt0 = wm.gt;
        wm.gt = pose === "walk" && !(o.air > 0.01) ? 1 : 0;
        wm.tk = wm.gt ? Math.max(0, (wm.tk || 0) - mdt) : 0;
        /* only from a slow start: a cut into mid-flight is no take-off (wm.wu is still last frame's here) */
        if (wm.gt && !gt0 && (o.wu === undefined || Math.abs(o.wu - wm.wu) * G.W / h / mdt < 1)) wm.tk = 0.25;
        wm.g = clamp(wm.g + (wm.gt ? 1 : -1) * mdt / 0.3, 0, 1);
        const glide = clamp((wm.g - 0.3) / 0.7, 0, 1) * 0.50 + 0.035 * Math.sin(G.t * 2 * Math.PI * 0.7) * wm.g;
        const ltg = wm.tk > 0 ? lrest : lrest + (glide - lrest) * clamp((wm.g - 0.3) / 0.7, 0, 1);
        const n = Math.ceil(mdt * 120), sdt = mdt / n;
        for (let i = 0; i < n; i++) aelSpring(wm, "lf", "lfv", ltg, 1.8, 0.9, sdt);
      }
    }
    wm.t = G.t; wm.y = y;
    const cadX = !!(look && look.arm);
    const rc = cadX ? (wm.ce * wm.ce * (3 - 2 * wm.ce)) : hot; /* reach: smoothstep of the eased cast */
    /* step phase from the ground covered: one footfall per 0.45 h; the dip is sharp, the top rounded */
    const th = Math.PI * x / (0.45 * h);
    /* r14d: Cadmus's arm is two bones of fixed length (shoulder S0 inside the cloak, upper arm U, forearm Fa, fist Hd), moved only by angle.
       Cast on: wind-up 0.12 s (forearm draws back, body dips), thrust 0.08 s, overshoot 6 deg, settle 0.1 s, then a recoil kick of the forearm and a jolt back.
       Cast off: the elbow leads, the hand trails 0.05 s, the talons fold first, back inside in 0.35 s. All of it in angles; no segment changes length */
    let eU = 0, eF = 0, ov = 0, kick = 0, op = 0, dipY = 0, jolt = 0;
    const armJ = { S0: [-0.02, 0.78], U: 0.10, Fa: 0.16, Hd: 0.03 };
    if (cadX) {
      const sm = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
      const on = wm.cOn == null ? hot > 0.5 : wm.cOn ? hot > 0.03 : hot > 0.05;
      if (wm.cOn == null) { wm.cOn = on; wm.cT0 = G.t - 9; wm.cT1 = G.t - 9; wm.eU = wm.eF = on ? 1 : 0; wm.eU0 = wm.eF0 = 1; wm.eS = 0; }
      if (on !== wm.cOn) { wm.cOn = on; if (on) { wm.cT0 = G.t; wm.eS = wm.eF; } else { wm.cT1 = G.t; wm.eU0 = wm.eU; wm.eF0 = wm.eF; } }
      if (on) {
        const tc = G.t - wm.cT0;
        const e = tc < 0.12 ? wm.eS + (-0.15 - wm.eS) * sm(tc / 0.12) : tc < 0.2 ? -0.15 + 1.15 * (1 - Math.pow(1 - (tc - 0.12) / 0.08, 3)) : 1;
        eU = eF = e;
        ov = tc < 0.12 ? 0 : tc < 0.2 ? sm((tc - 0.12) / 0.08) : sm(1 - (tc - 0.2) / 0.1);
        const k = tc - 0.2; kick = k < 0 ? 0 : k < 0.05 ? sm(k / 0.05) : sm(1 - (k - 0.05) / 0.2);
        op = sm((tc - 0.17) / 0.05);
        dipY = 0.01 * h * (tc < 0.12 ? sm(tc / 0.12) : tc < 0.2 ? 1 - sm((tc - 0.12) / 0.08) : 0);
        jolt = 0.01 * h * kick;
      } else {
        const tr = G.t - wm.cT1;
        eU = wm.eU0 * (1 - sm(tr / 0.30)); eF = wm.eF0 * (1 - sm((tr - 0.05) / 0.30));
        op = Math.max(0, 1 - tr / 0.07);
      }
      wm.eU = eU; wm.eF = eF;
      x -= f * jolt;
      const D = Math.PI / 180, a1 = (-75 + 73 * eU) * D, a2 = (-180 + 192 * eF - 6 * ov + 9 * kick) * D, A = armJ; /* forearm hangs down inside the cloak, swings forward and up from below; the elbow stays left of the slit edge */
      A.a2 = a2; A.el = [A.S0[0] + A.U * Math.cos(a1), A.S0[1] + A.U * Math.sin(a1)];
      A.wr = [A.el[0] + A.Fa * Math.cos(a2), A.el[1] + A.Fa * Math.sin(a2)]; A.hd = [A.wr[0] + A.Hd * Math.cos(a2), A.wr[1] + A.Hd * Math.sin(a2)];
    }
    const glide = !!(look && (look.flow || look.hem)); /* Mordrial flies: no step bob, no step-timed hem */
    const bob = glide || cadX || (look && look.wind) ? 0 : wm.amt * 0.025 * h * Math.abs(Math.sin(th));
    /* hem: walking, it swings with the step a quarter cycle late; still, a slow drift, each warlock out of phase */
    const idle = 0.008 * h * Math.sin(G.t * 2 * Math.PI / 2.75 + (o.ph || 0));
    const hs = cadX || (look && !look.flow && look.hem) || (look && look.wind) ? idle : mix(idle, -0.035 * h * Math.cos(2 * th), wm.amt); /* r14h: Cadmus flies, no step swing */
    /* airborne: the hem trails the vertical motion (lifts when falling, drops when rising), clamped */
    /* hover: A px amplitude (o.float fades it), u the hover phase; the hem trails by tl px (closed form, up positive) */
    const hovU = G.t * 2 * Math.PI / 3.4 + (o.ph || 0), hovA = look && look.hover && !look.wind ?look.hover * h * (o.float ?? 1) : 0;
    const fy = hovA * Math.sin(hovU), tl = look && look.trail ? look.trail * hovA * (0.1205 * Math.sin(hovU) - 0.3684 * Math.cos(hovU)) : 0;
    /* Mordrial's cloak is a formula of time and distance flown: o.md = {S stream 0..1 (below 0 = the landing's swing past rest), cast 0..1, vx, vy (h/s, down positive), gone (h flown), turn (the topple's lag, -0.6..1)} */
    const md = o.md || {};
    const mdS = clamp(md.S ?? o.wind ?? 0, -1, 1), mdW = Math.max(0, mdS), mdC = md.cast ?? (pose === "cast" ? 1 : 0), mdGone = md.gone ?? 0;
    const hemLift = clamp(look && look.hem ? (md.vy ?? 0) / 6 : wm.vy / (6 * h), -1, 1) * 0.05 * h * clamp((o.air || 0) * 5, 0, 1) + tl;
    const flo = (t) => cadX ? (F.cadFlo.FB + F.cadFlo.FA * Math.sin(2 * Math.PI * t / F.cadFlo.FT + (o.ph || 0))) * h : 0; /* Cadmus floats */
    const yy = y - bob + dipY - fy - flo(G.t) - (look && look.wind ? Math.max(0, wm.lf) * h : 0);
    const sx = style.gnarl ? 0.92 : 1, sy = style.gnarl ? 1.08 : 1; /* Mordrial: slimmer and taller */
    /* her turn: eu runs 1, 0 at the front view, 1; ev, the drawn openness of claws and cast legs, stays 0 after the front view when the cast is falling (wm.fo, eased, so a new cast never pops) */
    if (look && look.backRigid) { const to = wm.cof > 0.8 ? 1 : 0; wm.fo = rs || wm.fo === undefined ? to : wm.fo + clamp(to - wm.fo, -8 * mdt, 8 * mdt); }
    /* a cast that fell in the turn's second half stays folded after it (wm.foBeat, the beat it was caught in), until the cast is closed or a new one has eased wm.fo back to 0 */
    const half = !!(o.turn && o.turn.u > 0.5);
    if (rs || wm.foBeat !== G.beat || wm.fo === 0 || wm.cast <= 0.001) wm.foBeat = undefined;
    if (half && wm.fo > 0 && wm.cast > 0.001) wm.foBeat = G.beat;
    const eu = o.turn ? smo(Math.abs(2 * o.turn.u - 1)) : 1, ev = half || wm.foBeat === G.beat ? eu * (1 - (wm.fo || 0)) : eu;
    let gx = 0, gy = 0, faceT = 0, px = 0, py = 0;
    if (a < 0.01) return { gx, gy, px, py };
    /* ael-p5b: Aelius turns through a front view; fe05 is the facing the lean and the draw order use, f once settled */
    if (look && look.wind) aelTurn(wm, f);
    const turn = !!(look && look.wind) && !o.split && !(wm.fa === f && wm.fb === f);
    const fe05 = turn ? aelE(wm, 0.5) : f;
    const order = fe05 >= 0 ? [-1, 1] : [1, -1];   /* the two copies, back one first */
    ctx.save();
    ctx.globalAlpha = a;
    withTilt(ctx, x, y, tilt * fe05 + (o.turn && look && look.hem ? (o.tiltF || 0) * (o.turn.body - f) : 0), () => {
      /* slump 0..1: knees buckle, body squashes to 0.75 and the hem spreads to 1.15, anchored at the feet; a `rigid` look keeps its drawn shape */
      if (o.slump && !(look && look.rigid)) { ctx.translate(x, y); ctx.scale(1 + 0.15 * o.slump, 1 - 0.25 * o.slump); ctx.translate(-x, -y); }
      /* jump squash/stretch (o.sq = [x scale, y scale]), anchored at the feet like the slump */
      if (o.sq) { ctx.translate(x, y); ctx.scale(o.sq[0], o.sq[1]); ctx.translate(-x, -y); }
      const cloakPts = [
        [x - 0.25 * h - hs, yy - hemLift], [x - 0.19 * h, yy - 0.40 * h], [x - 0.15 * h, yy - 0.72 * h],
        [x, yy - 0.78 * h], [x + 0.15 * h, yy - 0.72 * h], [x + 0.19 * h, yy - 0.40 * h],
        [x + 0.25 * h + hs, yy - hemLift],
        [x + 0.12 * h, yy - 0.03 * h], [x, yy], [x - 0.12 * h, yy - 0.03 * h],
      ];
      const hoodPts = [
        [x - 0.15 * h, yy - 0.72 * h], [x - 0.06 * h, yy - 0.92 * h],
        [x + f * 0.03 * h, yy - 1.0 * h], [x + 0.06 * h, yy - 0.92 * h], [x + 0.15 * h, yy - 0.72 * h],
      ];
      /* Mordrial turned toward the camera: M maps a figure-space point (lx across, ly up) to the canvas */
      /* Cadmus turning (o.turn: the facing 1..-1 of his body, hood and hem, and the hem's swing): he keeps his width. Each height of a shape
         slides across his centre line, by its own middle, until it lies mirrored; o.turn is null at rest */
      const tn = cadX || (look && (look.hem || look.flow)) ? o.turn : null;
      const tq = (ly) => f * (ly > 1 ? mix(tn.body, tn.hood, smo((ly - 1) / 0.2)) : mix(tn.hem, tn.body, smo(ly / 0.8)));
      /* shapes (lists of [lx, ly]) moved together: each point by the middle of the group's span at its height */
      const turnPts = (group, HY = 0.1801) => {
        /* 0.18 is the hem's highest notch: below it a row is in pieces, so the hem takes the last full row's middle and stays on the cloak */
        let y0 = Infinity, y1 = -Infinity;
        for (const P of group) for (const p of P) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
        /* where the group's edges cross the line [axis] = v: lowest and highest value of the other axis */
        const cross = (axis, v) => {
          let lo = Infinity, hi = -Infinity;
          for (const Q of group) Q.forEach((a, i) => {
            const b = Q[(i + 1) % Q.length];
            if ((a[axis] - v) * (b[axis] - v) <= 0 && a[axis] !== b[axis]) { const c = a[1 - axis] + (b[1 - axis] - a[1 - axis]) * (v - a[axis]) / (b[axis] - a[axis]); lo = Math.min(lo, c); hi = Math.max(hi, c); }
          });
          return [lo, hi];
        };
        /* the shape is mirrored as the body faces front and the hem is longer at the back: there it is levelled (k 0: both sides alike), as drawn at rest (k 1), so the long corner never swaps sides */
        const k = smo(Math.abs(tn.body)), row = y0 < HY && y1 > HY ? cross(1, HY) : null;
        const level = (p) => {
          if (!row || p[1] >= HY) return p;
          const m = (row[0] + row[1]) / 2, w = (row[1] - row[0]) / 2 * 0.999, d = clamp(p[0] - m, -w, w);
          const ya = Math.min(HY, cross(0, m + d)[0]), yb = Math.min(HY, cross(0, m - d)[0]), ym = (ya + yb) / 2, dep = HY - Math.max(p[1], ya);
          return [mix(m + d, p[0], k), mix(HY - ya > 1e-3 ? HY - dep * (HY - ym) / (HY - ya) : ym, p[1], k), p[2]];
        };
        return group.map((P) => P.map((p) => {
          const [lo, hi] = cross(1, clamp(Math.max(p[1], HY), y0 + 1e-4, y1 - 1e-4));
          const mid = lo <= hi ? (lo + hi) / 2 : p[0], q = level(p);
          return [q[0] - (1 - tq(p[1])) * mid + f * tn.sw * smo((0.5 - p[1]) / 0.4), q[1], p[2]];
        }));
      };
      const breeze = look && look.hem;
      let hemH = 0, hemS = 0;
      /* the lean is a swing (each side turns about its shoulder, by B), applied at the end of M */
      const bsf = (b) => 1.3 * Math.tanh(b / 1.3);
      const B = 0.35 + 0.65 * mdS + 0.2 * (tn ? tn.body : f) * (md.vx ?? 0) * mix(1, 26.5 / 45.9, mdW) + 0.4 * mdC;
      const Bhh = Math.max(0, bsf(B));
      const M0 = (lx, ly) => {
        hemH = 0; hemS = 0;
        let rv = 0, rw = 0;
        if (breeze && ly < 1.10) {
          /* a hanging cloak in a breeze: the five points become one soft wavy hem (back corner lifted, the front corner
             hangs lowest), the side edges are drawn toward their corners as the hem gathers them (straight down into
             crisp corners of about 100 deg, no toe), the cloth widens gently down from the shoulders and leans back from
             them, the back edge most; every term starts at zero slope, so no edge kinks (constants fitted in a model, m7) */
          if (ly < 0.4246) {
            const t = clamp((0.4246 - ly) / 0.1607, 0, 1), s = t * t * (3 - 2 * t);
            const u = clamp((lx + 0.005) / 0.114, -1.2261, 1.1318);
            const H = 0.0983 + 0.0282 * Math.cos(Math.PI * (u + 1) - 3.0845)
              + (0.0114 + 0.0081 * Bhh) * Math.max(0, (-0.1 - u) / 0.9) ** 2 + 0.0212 * Math.max(0, (u - 0.2659) / 0.7341) ** 2;
            hemH = H; hemS = s;
            ly += (H - ly) * s;
            if (lx < -0.119) lx += (-0.119 - lx) * 0.833 * s;
            else if (lx > 0.1091) lx += (0.1091 - lx) * s;
          }
          const v = clamp((1.10 - ly) / 1.0, 0, 1), vh = clamp((1.10 - ly) / 1.001, 0, 1);
          lx = -0.0067 + (lx + 0.0067) * (1 + 0.6482 * vh ** 2.3841);
          rv = v; rw = clamp((0.029 - lx) / 0.05, 0, 1);
        }
        if (breeze) {
          /* the hang kept in half; the hem stays at 0.075 */
          const k = 0.5; if (ly < 0.424) ly = 0.424 - (0.424 - ly) * k; ly -= 0.349 * (1 - k); if (hemS) ly += (1 - k) * (hemH - 0.075) * hemS;
        }
        if (rv > 0) {
          /* the swing: a turn about the side's shoulder point (px, py; px runs from the front side to the back by rw), in pixel proportions so the side keeps its length; the angle ramps in below the shoulders (they stay rigid) */
          const px = 0.25 - 0.475 * rw, py = 1.10 - 0.1745;
          /* casting opens each side outward by the angle that moves its hem corner (ly 0.2) 6 % of its half-width about lx 0.029 */
          const op = -(1 - 2 * rw) * 0.06 * mix(0.080, 0.148, rw) / (py - 0.2) * mdC;
          const sv = clamp(rv / 0.15, 0, 1), phi = (bsf(B) * (0.172 + 0.138 * rw) + op) * sv * sv * (3 - 2 * sv);
          const dx = (lx - px) * sx, dy = (ly - py) * sy, c = Math.cos(phi), s = Math.sin(phi);
          lx = px + (dx * c + dy * s) / sx; ly = py + (-dx * s + dy * c) / sy;
        }
        return [x + f * lx * sx * h, yy - ly * sy * h];
      };
      /* the outline wave: sideways only, none at the shoulders, up to 0.02 h at the hem; it fades out at the slit, which has its own wave (slw) */
      const ssm = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
      const ph = 0.33 * G.t + 0.14 * mdGone + 0.6;
      /* M0 gathers everything below this on the hem line, so it moves as one, else the corners grow hooks */
      const LYH = 0.2639;
      const wnd = (lx, ly) => {
        ly = Math.max(ly, LYH);
        const d = clamp((0.95 - ly) / 0.80, 0, 1);
        return 0.0225 * d ** 1.2 * Math.cos(2 * Math.PI * ((0.95 - ly - 0.3 * lx) / 0.45 - ph)) * ssm(Math.abs(lx - 0.029) / 0.06);
      };
      /* the shade folds' wave runs through the slit too: line, border and the planes beside it move as one, nothing at the hem corners */
      const TAU = Math.PI * 2, pf = breeze && look.folds ? look.folds.rate * G.t + 0.14 * mdGone + look.folds.start : 0, gust = breeze ? mdGust(G.t) : 0;
      const slw = (lx, ly) => {
        if (ly >= 1.12) return 0;
        ly = Math.max(ly, LYH);
        const near = 1 - ssm(lx > 0.029 ? (lx - 0.029) / 0.08 : (0.029 - lx) / 0.14);
        return near && near * ssm((1.12 - ly) / 0.35) * (0.016 + 0.018 * ssm((0.8 - ly) / 0.45)) * (1 + 0.35 * gust)
          * Math.sin(TAU * ((1.10 - Math.max(ly, (ly + 0.424) / 2)) / 0.62 - pf) + 1.2);
      };
      /* the face's edge waves like a cloth hem (the hood's own outline holds still): an offset in lx on the face void's points alone, one wave running from the apex down both sides nearly in step, so the face keeps its width; nothing at the apex or along the chin, a quarter bigger in flight and capped so the cloth never pinches */
      const fly = 1 + 0.25 * mdW;
      const rim = (lx, ly) => {
        const u = clamp((1.417 - ly) / 0.224, 0, 1);
        return Math.min(0.0155, 0.0125 * fly * (1 + 0.35 * gust)) * ssm(u / 0.3) * ssm((1 - u) / 0.45)
          * Math.sin(TAU * ((1.417 - ly) / 0.2 - pf) + (lx > 0.044 ? 0.7 : 0));
      };
      /* the topple leaves the cloth behind, forward of him, most at the hem */
      const bend = (ly) => 0.09 * (md.turn ?? 0) * clamp((1.10 - Math.max(ly, LYH)) / 0.836, 0, 1) ** 1.8;
      /* a shade point outside the hem corners goes on past them, and one below the hem line past the hem: M0 stops both on the outline, which left unshaded bits */
      const past = (q, lx, ly) => {
        q[0] += f * 0.05 * h * ssm((0.4246 - ly) / 0.1607) * (clamp((lx - 0.1091) / 0.02, 0, 1) - clamp((-0.119 - lx) / 0.02, 0, 1));
        if (ly < LYH) q[1] += 0.05 * h;
        return q;
      };
      const wav = (q, lx, ly) => { if (breeze) q[0] += f * sx * h * (wnd(lx, ly) + slw(lx, ly) + bend(ly)); return q; };
      let M = (lx, ly) => wav(M0(lx, ly), lx, ly);
      /* a hem-weighted point of the figure (the third value is the sway weight); for Mordrial, the points on each outer side
         (shoulder-side point to hem corner) land on the straight line between their mapped ends, so the side does not kink at the old hang foot */
      /* in a turn the side of the centre line a point is pushed to ramps through it, or it hops in the one frame f flips */
      const r = tn && !cadX ? 0.04 * (1 - Math.abs(tn.body)) : 0;
      const sgn = (d) => (r ? clamp(d / (r * h), -1, 1) : Math.sign(d));
      const Msw = (lx, ly, w, m = M) => { const q = m(lx, ly); if (w) { q[0] += sgn(q[0] - x) * hs * w; q[1] -= hemLift * w; } return q; };
      const sideCh = breeze ? [[0.16, 0.519, 0.1091, 0.194, 1.318], [-0.16, 0.519, -0.119, 0.189, 1.347]].map(([ax, ay, bx, by, bw]) => ({ ax, ay, bx, by, A: Msw(ax, ay, 0, M0), E: Msw(bx, by, bw, M0) })) : null;
      let Ms = (lx, ly, w) => {
        const q = Msw(lx, ly, w, M0);
        if (sideCh) for (const c of sideCh) {
          const t = (c.ay - ly) / (c.ay - c.by);
          if (t > 0 && t < 1 && Math.abs(lx - (c.ax + (c.bx - c.ax) * t)) < 1e-6) { const u = (q[1] - c.A[1]) / (c.E[1] - c.A[1]); q[0] = c.A[0] + (c.E[0] - c.A[0]) * u; break; }
        }
        return wav(q, lx, ly);
      };
      /* his turn: a point's partner is its place on the other half of the outline */
      let star = null, twin = null, numPt = null;   /* numPt: canvas point to CSS px, set with F.mdNum */
      if (look && look.hem && !cadX && (tn || F.cadWant)) {
        const at = (P, ly) => {   /* P: [lx, ly] by rising ly, read clamped at its ends */
          let i = 1;
          while (i < P.length - 1 && P[i][1] < ly) i++;
          const a = P[i - 1], b = P[i];
          return mix(a[0], b[0], clamp((ly - a[1]) / ((b[1] - a[1]) || 1), 0, 1));
        };
        const mark = (i) => { const P = look.marks[i][1]; let n = P.length - 1; while (n > 0 && P[n - 1][1] < P[n][1]) n--; return P.slice(n); };
        const pick = (i, ids) => ids.map((k) => look.marks[i][1][k]);
        const back = look.robe.slice(0, 12).reverse(), front = look.robe.slice(19).concat([look.robe[0]]);
        const mk = [2, 4, 6, 8, 9, 7, 5, 3].map(mark);   /* m3 m5 m7 m9 | m10 m8 m6 m4 */
        const faceL = pick(14, [6, 7, 8, 0, 1]), faceR = pick(14, [5, 4, 3, 2, 1]);
        const slitR = pick(15, [0, 1, 2, 3, 4, 5]).reverse(), slitL = pick(15, [5, 6, 7, 8, 9, 0]);
        const split = [[0.045, 1.187], [0.043, 1.349], [0.04, 1.417], [0.027, 1.514]];
        /* 13 knots across the figure at height ly, back to front */
        const knots = (ly) => {
          let L = 0.029, mid = 0.029, R = 0.029;
          if (ly > 1.187) {
            mid = L = R = at(split, ly);
            if (ly <= 1.417) {
              const t = clamp((ly - 1.187) / 0.006, 0, 1);
              L = mix(mid, at(faceL, ly), t); R = mix(mid, at(faceR, ly), t);
            }
          } else if (ly > 0.469) { L = at(slitL, ly); R = at(slitR, ly); mid = (L + R) / 2; }
          const O = at(back, ly), P = at(front, ly);
          /* below 0.509 a mark keeps its fraction between outline and mid, or the hem tears */
          const Y = 0.509, m = mk.map((Q, i) => {
            if (ly >= Y) return at(Q, ly);
            const e = i < 4 ? back : front, mY = (at(slitL, Y) + at(slitR, Y)) / 2, eY = at(e, Y);
            return mix(i < 4 ? O : P, mid, (at(Q, Y) - eY) / (mY - eY));
          });
          return [O, ...m.slice(0, 4), L, mid, R, ...m.slice(4), P];
        };
        star = (lx, ly) => {
          const K = knots(ly);
          if (lx < K[0]) return K[12] + (K[0] - lx);
          if (lx > K[12]) return K[0] - (lx - K[12]);
          const hit = [];   /* segments holding lx; where knots coincide, the first and last are averaged */
          for (let i = 0; i < 12; i++) {
            const a = K[i], b = K[i + 1];
            if (lx >= Math.min(a, b) - 1e-9 && lx <= Math.max(a, b) + 1e-9) {
              hit.push(mix(K[12 - i], K[11 - i], Math.abs(b - a) > 1e-9 ? clamp((lx - a) / (b - a), 0, 1) : 0.5));
            }
          }
          return hit.length ? (hit[0] + hit[hit.length - 1]) / 2 : lx;
        };
        if (tn) {
          /* each point slides to its mirrored partner: he turns at full width */
          const turned = (raw) => (lx, ly, w) => {
            const p = raw(lx, ly, w), m = raw(star(lx, ly), ly, w), wt = (1 - tq(ly)) / 2;
            return [mix(p[0], 2 * x - m[0], wt), mix(p[1], m[1], wt)];
          };
          /* for the folds and the seals: the weight at a height, and two points that are each other's partners */
          const flat = M, flatS = Ms, wt = (ly) => (1 - tq(ly)) / 2;
          /* cross: an unturned point p turning into q, its partner's unturned place, mirrored */
          twin = { wt, flat, flatS, cross: (p, q, ly) => [mix(p[0], 2 * x - q[0], wt(ly)), mix(p[1], q[1], wt(ly))], pair: (a, b, ly) => { const p = flat(a, ly), m = flat(b, ly); return [mix(p[0], 2 * x - m[0], wt(ly)), mix(p[1], m[1], wt(ly))]; } };
          M = turned(M); Ms = turned(Ms);
        }
      }
      if (breeze) {
        /* for the dumps (px, his frame): the float, the hem's lift, the two hem corners and the wave's offset at the front one */
        wm.fy = fy; wm.tl = tl;
        wm.bxr = f * (Ms(-0.119, 0.189, 1.347)[0] - x); wm.fxr = f * (Ms(0.1091, 0.194, 1.318)[0] - x);
        wm.wxf = wnd(0.1091, 0.194) * sx * h;
      }
      /* Cadmus r16: the outline all but holds still (fixed points, sway 0 at the shoulders, +-0.022 h at the hem); the wind is shown by folds of
         shade travelling down the cloak (folds, below). The outline is a closed form and the folds run on its clock ph: ph runs with the
         clock, faster by the distance he has flown (lag sampled on a fixed time grid back to the fifth beat's start, 12 s at most, speed capped
         at 3 h/s), so a beat opened midway draws the same. Past 12 s the early flight drops out; where lag ends (after return) the distance is 0. The arm root rides the sway (Marm) */
      let slitEdge = null, Mw = M, Marm = M, dens = (pts) => pts, cwnd = () => 0, folds = null, midWave = null, slitWave = () => 0, patch = null;
      /* the slit's staff-side edge (sR) and bow, up here because the narrow side's fold is placed beside them */
      const slitK = wm.cOn ? clamp(eF, 0, 1) : rc; /* the slit opens with the forearm and closes a little after it */
      const sR = [[0.036, 1.06], [0.0346, 0.885], [0.0367 + 0.0533 * slitK, 0.775], [0.048, 0.18], [0.026, 0.004, 1]];
      /* the slit follows the wind field with the cloth, and bows by 0.022 to 0.038 h to one side (more as it opens, or the cast's slant
         would straighten it), so it is never a dead-straight line */
      const bowA = 0.03 + 0.008 * Math.sin(G.t * 2 * Math.PI / 4.3 + 1.3 * (o.ph || 0));
      const bow = (ly) => bowA * (1 + 0.7 * slitK) * Math.sin(Math.PI * clamp((1.06 - ly) / 1.056, 0, 1)) + slitWave(ly) * Math.min(1, Math.max(0, 1.06 - ly) / 0.2, Math.max(0, ly) / 0.2);
      const at = (poly, ly) => {
        for (let i = 0; i < poly.length - 1; i++) { const a = poly[i], b = poly[i + 1]; if (ly <= a[1] && ly >= b[1]) return a[0] + (b[0] - a[0]) * (a[1] - ly) / ((a[1] - b[1]) || 1); }
        return ly > poly[0][1] ? poly[0][0] : poly[poly.length - 1][0];
      };
      if (cadX) {
        const Y0 = 0.86, LAM = 0.34, STEP = 1 / 30;
        const warp = (lx) => -0.35 * lx + 0.03 * Math.sin(2 * Math.PI * lx / 0.26 + 0.7);
        let gone = 0;
        if (o.lag) for (let d = G.t % STEP, pd = 0, px = 0, py = 0; d < 12 && pd < o.lagEnd; pd = d, d += STEP) {
          const [qx, qy] = o.lag(d);
          gone += Math.min(Math.hypot(qx - px, qy - py), 3 * (d - pd));
          px = qx; py = qy;
        }
        const ph = G.t * 0.42 + 0.14 * gone + (o.ph || 0) / (2 * Math.PI);
        const sm = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
        /* the hood keeps its shape: its outline and the horn never move. Only the line against the black of the face rides the wave: the opening's
           back edge (BK) by up to 0.021 h, its front edge (FR) by 0.004 beside the outline and 0.01 lower down, both none at the chin.
           BKA, FRA: [how far, ly]; the opening keeps about 70 to 130 % of its width. The back edge and its travel (BK, BKA, at the top)
           lie on soft curves, no corner */
        const FR = [[0.0507, 1.3459], [0.071, 1.3317], [0.0683, 1.2163], [0.0372, 1.1785], [0.0345, 1.0928], [0.0271, 1.0584]];
        const FRA = [[0.004, 1.346], [0.004, 1.23], [0.01, 1.17], [0.009, 1.12], [0.0065, 1.1], [0, 1.0584]];
        const face = (lx, ly) => {
          if (ly <= 1.0584 || ly >= 1.36) return 0;
          const b = at(BK, ly), r = Math.max(at(FR, ly), b), u = clamp((lx - b) / Math.max(0.005, r - b), 0, 1);
          return mix(at(BKA, ly), at(FRA, ly), u) * sm((lx - b + 0.03) / 0.03) * sm((r + 0.015 - lx) / 0.015) * Math.cos(2 * Math.PI * ((Y0 - ly + warp(0.03)) / LAM - ph));
        };
        /* the same wave runs down the cloak below y 1.0; above it only the line against the face moves (face) */
        cwnd = (lx, ly) => {
          if (tn) return Math.abs(tn.body) * (ly > 1 ? face(lx, ly) : 0.022 * Math.pow(clamp((Y0 - ly) / Y0, 0, 1), 1.2) * Math.cos(2 * Math.PI * ((Y0 - ly + warp(lx)) / LAM - ph)));
          if (ly > 1) return face(lx, ly);
          return 0.022 * Math.pow(clamp((Y0 - ly) / Y0, 0, 1), 1.2) * Math.cos(2 * Math.PI * ((Y0 - ly + warp(lx)) / LAM - ph));
        };
        Mw = (lx, ly) => M(lx + cwnd(lx, ly), ly);
        /* the black patch over the horn's root is trimmed at the back edge, which moves */
        patch = (lx, ly) => { const b = at(BK, ly); return M(Math.max(lx, b + cwnd(b, ly) + 0.0005), ly); };
        Marm = (lx, ly) => M(lx + cwnd(0.03, 0.775), ly);
        dens = (pts) => {
          const out = [];
          pts.forEach((p, i) => {
            const q = pts[(i + 1) % pts.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.02));
            for (let k = 0; k < n; k++) { const t = k / n; out.push(k ? [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, (p[2] || 0) + ((q[2] || 0) - (p[2] || 0)) * t] : p); }
          });
          return out;
        };
        /* broad folds of shade, two on the wide side of the slit and one on the narrow side: each opens from a
           long thin crease at the shoulder (width and sideways swing ease in from the top) and runs through the hem. All take one travelling wave on their own quicker clock (pf, 1.3 a second at rest), each lagging its left
           neighbour by 0.45 rad (the slit rides it too, slitWave), so their edges run side by side; each width swells 0.4 to 1.8 of rest a quarter turn behind, so a dark patch
           slides down the fold. The light/mid edge (midWave, on the first mark's left side) rides the first fold's wave from under the hood.
           DARK: [lx of the path's start, lx at the hem, rest width, the path's start ly, lx at the top, top ly]; the path bends over to its top above ly 0.7.
           The narrow side's fold lives in the strip between the slit's staff-side edge and the outline (edge), so cloth shows on both sides of it:
           centre and width are fractions of that strip. It is darker with a mid-red face beside it, or it would not
           show on the dark panel. Facing left that panel is the lit one: its fold is less dark (thin), or it cuts the panel in two. Every edge stays within 35 degrees of upright */
        const FY = 0.94, FL = 0.8, pf = 1.3 * G.t + 0.14 * gone + (o.ph || 0) / (2 * Math.PI);
        /* the first fold starts up in the hood, between the face and the back edge: [lx, ly] of its centre down to y 1.0 */
        const HOOD = [[-0.008, 1.41], [-0.035, 1.37], [-0.058, 1.31], [-0.072, 1.23], [-0.088, 1.14], [-0.112, 1.05], [-0.125, 1.0]];
        const amp = (ly) => 0.028 + 0.027 * sm((0.9 - ly) / 0.4), th = (ly) => 2 * Math.PI * ((FY - ly) / FL - pf);
        midWave = (p) => p[0] < -0.02 ? [p[0] + amp(p[1]) * Math.sin(th(p[1])) * sm((p[1] - 0.12) / 0.25) * sm((1.34 - p[1]) / 0.24), p[1], p[2]] : p;
        slitWave = (ly) => 0.012 * Math.sin(th(ly) + 1.1);
        folds = () => {
          const N = 60;
          const DARK = [[-0.112, -0.208, 0.042, 1.16, -0.095, 1.26], [-0.046, -0.026, 0.058, 1.05, -0.03, 1.25], [0, 0, 0.044, 0, 0.083, 1.20]];
          /* the outline on the narrow side, from the hood down the robe */
          const edge = [[0.089, 1.23], [0.094, 1.185], [0.103, 1.14], [0.114, 1.095], [0.128, 1.05], [0.136, 1.02], [0.152, 0.918], [0.170, 0.028]];
          ctx.save();
          ctx.beginPath(); tracePoly(ctx, cloakPts); tracePoly(ctx, hoodPts); ctx.clip();
          DARK.forEach(([x0, x1, W, y0, xt, top], k) => {
            const l = [], r = [], lit = [], last = k === DARK.length - 1;
            const thin = !last ? 0 : tn ? (1 - f * tn.body) / 2 : f < 0 ? 1 : 0;   /* 1 facing left, eased through a turn */
            const ys = Array.from({ length: N + 1 }, (_, i) => top - (top + 0.08) * i / N);
            if (!k) ys.splice(0, ys.filter((ly) => ly > 1).length, ...Array.from({ length: 20 }, (_, i) => HOOD[0][1] - (HOOD[0][1] - 1) * i / 20));
            for (const ly of ys) {
              const a = th(ly) + 0.45 * k;
              const open = Math.pow(clamp((top - ly) / 0.5, 0, 1), 1.3), ease = sm((top - ly) / 0.3);
              let c, w, sL0 = -1, out = 0, two = 0;
              if (last) {
                const s0 = at(sR, ly) + bow(ly), e0 = at(edge, ly);
                sL0 = s0 + cwnd(s0, ly);
                const gap = Math.max(0, e0 + cwnd(e0, ly) - sL0);
                c = mix(xt, sL0 + gap * (0.5 + 0.2 * Math.sin(a)), ease);
                w = gap * (0.35 + 0.15 * Math.cos(a)) / 2 * open;
                /* the strip is too thin for three tones (they read as stripes): the shade runs out to the outline and the mid-red face in to
                   the slit, so two broad shapes meet on one waving edge, arm in or out. The raised arm covers the change; with the arm in
                   or part way out nothing does, so it starts at the shoulder and is done by the chest */
                two = (1 - thin) * sm((mix(1.14, 0.82, slitK * slitK) - ly) / mix(0.36, 0.09, slitK * slitK));
                c += two * 0.18 * gap; out = two * (gap + 0.06);
              } else {
                const u = clamp((y0 - ly) / y0, 0, 1);
                c = mix(x0, x1, k ? u : 1 - Math.pow(1 - u, 1.9)) + (xt - x0) * sm((ly - 0.7) / (top - 0.7)) + ease * amp(ly) * Math.sin(a);
                w = W / 2 * open * (1.1 + 0.7 * Math.cos(a));
                if (!k && ly > 1) {
                  const s = sm((ly - 1) / 0.15), d = HOOD[0][1] - ly;
                  c = mix(c, at(HOOD, ly) + 0.01 * sm(d / 0.2) * Math.sin(a), s);
                  w = mix(w, 0.018 * Math.pow(clamp(d / 0.2, 0, 1), 1.3) * (1.1 + 0.5 * Math.cos(a)), s);
                }
              }
              /* the first fold's outer edge runs out past the hem, so no bright sliver is left between it and the outline */
              const slide = tn ? -(1 - tq(ly)) * (c + out / 2) + f * tn.sw * smo((0.5 - ly) / 0.4) : 0; /* in a turn the fold crosses to its mirrored place */
              l.push(M(c - w - (k ? 0 : 0.052 * sm((0.5 - ly) / 0.42)) + slide, ly)); r.push(M(c + w + out + slide, ly));
              if (last) lit.push(M(mix(Math.min(c - w, Math.max(sL0, c - w - 0.9 * W * open)), Math.min(c - w, sL0), two) + slide, ly));
            }
            if (last) fillPoly(ctx, lit.concat(l.slice().reverse()), "#801019");
            fillPoly(ctx, l.concat(r.reverse()), last ? "rgb(" + [mix(54, 78, thin), mix(4, 8, thin), mix(10, 14, thin)].map(Math.round) + ")" : "rgba(62,6,11,0.82)");
          });
          ctx.restore();
        };
      }
      let Mf = null;
      if (look && look.flow) {
        /* Velindra hangs from a thread: one field moves every point, so shared corners stay closed (units h; lx toward the face, ly up) */
        const ph = o.ph || 0, w = 2 * Math.PI * G.t / 5.6 + ph;
        const br = Math.sin(2 * Math.PI * G.t / 4.13 + ph);
        const Vr = clamp(wm.vy / (3 * h), -1, 1), C = wm.cast;
        const sm = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
        const vmv = F.velMove === "pulse";
        const vS = vmv ? (wm.pv || 0) : 0, vSg = Math.sign(wm.vx) * f;
        const evn = tn ? smo(Math.abs(tn.body)) : 1; /* in a turn, what is lopsided in her own frame eases to even at the front; 1 at rest */
        /* the wind (pulse only): world-space toward screen-left, base 0.35 gusting to 1.0 on two slow sines (3.87 s, 6.27 s), so the lean breathes; wdir is its push along lx, blending to against her travel (her back going forward, her front going backward) as she travels; Wl is the same gust 0.4 s late (leg tips) */
        const gust = (t) => 0.35 + 0.325 * (1 + 0.5 * Math.sin(2 * Math.PI * t / 3.87) + 0.5 * Math.sin(2 * Math.PI * t / 6.27 + 1.3));
        const Wn = gust(G.t), Wl = gust(G.t - 0.4), wdir = mix(-f, -clamp(f * wm.vx / (0.5 * h), -1, 1), vS), wt = 2 * Math.PI * G.t;
        wm.wl = vmv ? wdir * Wl : 0; wm.wg = f * wm.wl;
        /* vel37: the cloak is drawn, not simulated (Cadmus's method): the outline nearly holds still and the wind is in flat shade folds on one wave, a formula of time and distance flown (o.lag, sampled as his) */
        let gone = 0;
        if (o.lag) for (let d = G.t % (1 / 30), pd = 0, px = 0, py = 0; d < 12 && pd < o.lagEnd; pd = d, d += 1 / 30) {
          const [qx, qy] = o.lag(d);
          gone += Math.min(Math.hypot(qx - px, qy - py), 3 * (d - pd));
          px = qx; py = qy;
        }
        const clock = (rate) => rate * G.t + 0.14 * gone + ph / (2 * Math.PI);
        const wnd = (lx, ly) => {
          const d = clamp((0.86 - ly) / 0.86, 0, 1), warp = -0.35 * lx + 0.03 * Math.sin(2 * Math.PI * lx / 0.26 + 0.7);
          return 0.022 * Math.pow(d, 1.2) * Math.cos(2 * Math.PI * ((0.86 - ly + warp) / 0.42 - clock(0.36)));
        };
        /* the outline's [back, front] lx at height ly, at rest */
        const span = (ly) => {
          let lo = Infinity, hi = -Infinity;
          look.robe.forEach((p, i) => {
            const q = look.robe[(i + 1) % look.robe.length];
            if (p[1] !== q[1] && ly >= Math.min(p[1], q[1]) && ly <= Math.max(p[1], q[1])) { const v = mix(p[0], q[0], (ly - p[1]) / (q[1] - p[1])); lo = Math.min(lo, v); hi = Math.max(hi, v); }
          });
          return [lo, hi];
        };
        if (vmv && F.velWant) {
          const scr0 = F.velDbg && F.velDbg.scr, m0 = ctx.getTransform(); /* write-only debug, only while F.velWant is set (cshot): her screen anchor, the first drawn since the tool cleared velDbg */
          const NL = [1.08, 0.96, 0.83, 0.69, 0.56, 0.44, 0.37, 0.30, 0.21, 0.12], edge = (k) => NL.map((ly) => wnd(span(Math.max(ly, 0.13))[k], ly));
          F.velDbg = { t: G.t, scr: scr0 || { x: m0.a * x + m0.c * y + m0.e, y: m0.b * x + m0.d * y + m0.f, h: h * Math.hypot(m0.a, m0.b) }, cloth: { ly: NL, b: edge(0), f: edge(1) }, hood: wm.th };
        }
        const Mr0 = (lx, ly) => {
          const up = clamp((ly - 0.9) / 0.5, 0, 1), d = clamp((1.10 - ly) / 1.0, 0, 1), c = clamp((0.36 - ly) / 0.33, 0, 1);
          const belly = ly < 0.5 ? sm((ly - 0.12) / 0.38) : sm((1 - ly) / 0.5);
          let dx = (0.025 * Math.pow(d, 1.7) * Math.sin(w - 1.4 * d) - 0.010 * up * Math.sin(w)) * evn;
          dx += 0.012 * c * c * Math.sin(w - 2.3) * evn;
          dx += 0.016 * belly * clamp(-lx / 0.31, evn - 1, 1) * mix(0.5, 1, evn) * br;
          /* float: 8.5 px of travel at 115 px; the hem follows the shoulders, 0.449 rad being 0.4 s of the 5.6 s period */
          const dy = 0.037 * Math.sin(w + 1.2 - 0.449 * d) + 0.07 * Vr * d * d;
          dx += (0.05 * C * clamp((ly - 0.6) / 0.8, 0, 1) - 0.05 * C * Math.pow(d, 1.5)) * evn;
          if (vmv) {
            /* the travel pose, eased in by travel speed vS (no swim cycle: in steady travel she holds one streamlined shape), and the cast bell, both below the knees and straight-edged */
            const e = clamp((0.55 - ly) / 0.25, 0, 1), eb = clamp((0.82 - ly) / 0.2, 0, 1), cp = clamp((0.40 - ly) / 0.28, 0, 1), md = clamp(1 - Math.abs(ly - 0.44) / 0.25, 0, 1), t2 = clamp((0.12 - ly) / 0.1, 0, 1);
            const Kc = Math.min(0.6 * vS + (wm.ant || 0), 1.03), sg = vSg || 1;
            dx += 0.05 * Kc * sg;
            dx += wdir * (Wn * 0.03 * clamp((ly - 1.1) / 0.33, 0, 1) + 0.10 * c * c * 0.675); /* the wind pushes the hood point and the low cloth downwind by the gust's mean (a swinging gust would move the outline); the folds' wave is its only ripple */
            dx += wnd(lx, ly) * evn;
            /* travelling or gathering to cast (Kc), tips and point lift into the hem and the figure narrows low down and rises; casting (C), the low part spreads */
            const dy2 = dy + 0.12 * Kc * cp + 0.10 * Kc * md + 0.15 * C * cp + ly * (0.11 * Kc);
            const sc = 1 - 0.30 * Kc * eb - 0.20 * Kc * t2 + 0.9 * C * e;
            return M(-0.06 * evn + (lx + 0.06 * evn) * sc * (1 - 0.08 * C * belly) + dx, ly + dy2);
          }
          return M(lx * (1 - 0.08 * C * belly) + dx, ly + dy);
        };
        /* vel-anim-7b: the whole outline turns rigidly about the thread pivot, so it cannot cross */
        const pvt = M(-0.04 * evn, 1.43), th = 0.20 * clamp(wm.qp || 0, -0.5, 0.5), cT = Math.cos(th), sT = Math.sin(th);
        /* vel-anim-7c: the hood turns on its own spring about the neck (weighted so the shoulder line and shared corners stay put) */
        const thH = wm.th || 0, nk = Mr0(-0.045 * evn, 1.05);
        const Mr = (lx, ly) => {
          const m = Mr0(lx, ly), wH = sm((ly - 1.05) / 0.08);
          if (wH > 0) { const c = Math.cos(thH * wH), s = Math.sin(thH * wH), a0 = m[0] - nk[0], b0 = m[1] - nk[1]; m[0] = nk[0] + a0 * c - b0 * s; m[1] = nk[1] + a0 * s + b0 * c; }
          const a = m[0] - pvt[0], b = m[1] - pvt[1]; m[0] = pvt[0] + a * cT - b * sT; m[1] = pvt[1] + a * sT + b * cT; return m; };
        /* the hem chain (front corner to back point) runs one way in lx at rest; it is kept that way (each point at least 0.15 of its rest gap past the last), so the narrow teeth can never cross when travel or the cast squeezes them (vel30) */
        const R = look.robe, gs = Math.sign(f * sx) || 1, adj = new Map();
        let iA = 0, iB = 0;
        R.forEach((p, i) => { if (p[0] > R[iA][0]) iA = i; if (p[0] < R[iB][0]) iB = i; });
        for (let i = iA + 1, pv = Mr(R[iA][0], R[iA][1]); i <= iB; i++) {
          const m = Mr(R[i][0], R[i][1]), lim = gs * pv[0] - 0.15 * (R[i - 1][0] - R[i][0]) * Math.abs(sx) * h;
          if (gs * m[0] > lim) { adj.set(R[i][0] + "," + R[i][1], gs * lim - m[0]); m[0] = gs * lim; }
          pv = m;
        }
        /* vel37: robe and mark edges get a point every 0.02 h so they bend. A new point takes the hem fix interpolated between its edge's ends; `ride` moves the ends tagged "e" or "s" */
        const key = (lx, ly) => lx.toFixed(4) + "," + ly.toFixed(4), fix = new Map();
        const steps = (p, q) => Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.02));
        const rides = (p) => Array.isArray(p[2]) && (p[2][0] === "e" || p[2][0] === "s" || p[2][0] === "h") ? 1 : 0;
        const dens = (pts, ride, only) => {
          const out = [];
          pts.forEach((p, i) => {
            const q = pts[(i + 1) % pts.length], n = only && !rides(p) && !rides(q) ? 1 : steps(p, q);
            for (let k = 0; k < n; k++) {
              const t = k / n, lx = mix(p[0], q[0], t), ly = mix(p[1], q[1], t), w = ride ? mix(rides(p), rides(q), t) : 0;
              out.push([w ? lx + w * ride(lx, ly) : lx, ly, k ? undefined : p[2]]);
            }
          });
          return out;
        };
        R.forEach((p, i) => {
          const q = R[(i + 1) % R.length], a = adj.get(p[0] + "," + p[1]) || 0, b = adj.get(q[0] + "," + q[1]) || 0, n = steps(p, q);
          for (let k = 0; k < n; k++) { const v = mix(a, b, k / n) * evn; if (v) fix.set(key(mix(p[0], q[0], k / n), mix(p[1], q[1], k / n)), v); }
        });
        Mf = (lx, ly) => { const m = Mr(lx, ly), a = fix.size && fix.get(key(lx, ly)); if (a) m[0] += a; return m; };
        Mf.robe = dens(R);
        /* broad folds of shade, as Cadmus's: each starts as a thin crease, runs through the hem, and all ride one wave, each lagging its neighbour, so their edges run side by side; each width swells 0.4 to 1.8 of rest a quarter turn behind the sway, never past 0.45 of the cloak's local width */
        const Fd = look.folds;
        let ride = null, shades = [];
        if (Fd) {
          const amp = (ly) => mix(Fd.sway[0], Fd.sway[1], sm((0.9 - ly) / 0.4));
          const at = (path, ly) => { let i = 1; while (i < path.length - 1 && ly < path[i][1]) i++; const a = path[i - 1], b = path[i]; return mix(a[0], b[0], (a[1] - ly) / (a[1] - b[1])); };
          const wave = (k, ly) => 2 * Math.PI * ((0.94 - ly) / Fd.len - clock(Fd.speed)) + Fd.lag * k;
          const fold = (k, ly) => {
            const d = Fd.table[k], top = d.path[0][1], a = wave(k, ly), sp = span(Math.max(ly, 0.16));
            const open = Math.pow(clamp((top - ly) / 0.5, 0, 1), 1.3);
            return { off: sm((top - ly) / 0.3) * amp(ly) * Math.sin(a), w: Math.min(d.w * open * (1.1 + 0.7 * Math.cos(a)), 0.45 * (sp[1] - sp[0])) };
          };
          /* the plane edges ride the nearest fold's wave, still at the collar and at the hem */
          ride = (lx, ly) => {
            let k = 0, best = Infinity;
            Fd.table.forEach((d, i) => { const v = Math.abs(at(d.path, ly) - lx); if (v < best) { best = v; k = i; } });
            return amp(ly) * Math.sin(wave(k, ly)) * sm((ly - 0.12) / 0.25) * sm((1.0 - ly) / 0.2);
          };
          shades = Fd.table.map((d, k) => {
            const top = d.path[0][1], end = d.path[d.path.length - 1][1] - 0.14, l = [], r = [];
            for (let i = 0; i <= 40; i++) {
              const ly = mix(top, end, i / 40), q = fold(k, ly), mid = at(d.path, ly) + q.off;
              l.push([mid - q.w / 2, ly]); r.push([mid + q.w / 2, ly]);
            }
            return [d.fill, l.concat(r.reverse())];
          });
          /* the body's colour ends in a wedge at the back point, and the back fold cut it off there as a loose light triangle: behind that fold's centre line the wedge is shade */
          const mid = (ly) => at(Fd.table[0].path, ly) + fold(0, ly).off, [T0, T1] = Fd.tuck, tuck = [T0];
          for (let i = 0; i <= 20; i++) {
            const t = i / 20, lx = mix(T0[0], T1[0], t), ly = mix(T0[1], T1[1], t), ex = lx + t * ride(lx, ly), c = mid(ly);
            /* a constant overlap into the lit plane: edges that only meet, or touch at the back point, leave a purple hairline */
            tuck.push([Math.min(ex, c), ly + 0.006]);
            if (ex >= c) break;
          }
          for (const ly of [0.47, 0.45, 0.43]) if (ly < tuck[tuck.length - 1][1]) tuck.push([mid(ly), ly]);
          shades.push([Fd.table[0].fill, tuck]);
          if (vmv && F.velWant) F.velDbg.folds = Fd.table.map((d, k) => [0.8, 0.5, 0.3].map((ly) => { const q = fold(k, ly); return [q.off, q.w]; }));
        }
        const dm = (m) => [m[0], dens(m[1], ride)];
        /* vel45: only the hood's edge against the face moves, still at brow and chin; the lip beside it (mark 11) takes the same offset, so it travels as one band. The front edge moves with the back one (or the opening pinches like a mouth) and only inward: the hood there is too thin to give */
        const Rm = Fd && Fd.rim, rim = (amt) => (lx, ly) => {
          const a = 2 * Math.PI * ((1.30 - ly) / Rm.len - clock(Fd.speed)), v = amt * sm((ly - 1.045) / 0.06) * sm((1.30 - ly) / 0.06);
          return v * (lx < 0.05 ? Rm.back * Math.sin(a) : -Rm.front * (0.5 - 0.5 * Math.sin(a - Rm.lag)));
        };
        Mf.crown = look.marks.slice(8).map((m, i) => Rm && i > 1 ? [m[0], dens(m[1], rim(i === 2 ? Rm.crease : 1), true)] : m);
        Mf.base = look.marks.slice(0, 1).map(dm);
        Mf.inner = look.marks.slice(1, 8).filter((m, i) => !(Fd && i + 1 === Fd.replaces)).map(dm).concat(shades);
        if (tn) {
          /* her turn: each height of each shape slides across her centre by its own middle (turnPts); 0.2895 is just above her highest hem notch. A slid point keeps its hem-chain fix */
          const slide = (group) => {
            const G0 = group.map((P) => dens(P));
            return turnPts(G0, 0.2895).map((P, i) => P.map((p, j) => { const a = fix.get(key(G0[i][j][0], G0[i][j][1])); if (a) fix.set(key(p[0], p[1]), a); return p; }));
          };
          const one = (m) => [m[0], slide([m[1]])[0]];
          /* shapes that share an edge cross as one: robe, hood, base and hood cloth; the void with its lip */
          const [robe, hd, base, cloth] = slide([Mf.robe, look.hood, Mf.base[0][1], Mf.crown[1][1]]);
          const [lip, hole] = slide([Mf.crown[3][1], Mf.crown[4][1]]);
          Mf.robe = robe; Mf.hood = hd; Mf.base = [[Mf.base[0][0], base]];
          Mf.crown = [one(Mf.crown[0]), [Mf.crown[1][0], cloth], one(Mf.crown[2]), [Mf.crown[3][0], lip], [Mf.crown[4][0], hole]];
          Mf.inner = Mf.inner.map(one);
          if (look.backRigid) {
            /* her claws and cast legs: the levelled low point crosses by itself; the claws pair by their place in the fan, outer with outer and inner with inner, and each crosses to its partner's mirrored place */
            const P = look.backRigid[0], y = turnPts([look.robe, [P]], 0.2895)[1][0][1];
            const A = [P[0] * tq(P[1]) + f * tn.sw * smo((0.5 - P[1]) / 0.4), y], a = fix.get(key(P[0], P[1]));
            if (a) fix.set(key(A[0], A[1]), a);
            const marks = [];
            const mids = [];
            for (let i = 0; i < look.back.length; i += 3) { const xs = look.back.slice(i, i + 3).flatMap((m) => m[1].map((p) => p[0])); mids.push([(Math.min(...xs) + Math.max(...xs)) / 2 - P[0], i]); }
            const fan = mids.sort((a, b) => a[0] - b[0]).map((m) => m[1]);
            look.back.forEach(([c, pts], n) => {
              const s = n % 3, other = look.back[fan[fan.length - 1 - fan.indexOf(n - s)] + s][1];
              /* the partner's points in mirrored order (a bone's two edges swap, the knuckle's two sides swap), so the claw keeps its width */
              marks.push([c, pts.map((p, j) => { const q = other[s < 2 ? 3 - j : (4 - j) % 4], wt = (1 - tq(p[1])) / 2; return [mix(p[0], -q[0], wt) + f * tn.sw * smo((0.5 - p[1]) / 0.4), mix(p[1], q[1], wt)]; })]);
            });
            Mf.rig = { P: A, marks };
          }
        }
      }
      if (look && look.wind) { wm.wv = cloakWave(look.folds, o); Mf = aelWind(M, x, h, f, o, wm, pose, hot); aelCloth(look, wm, wm.gs); }
      const lookB = style.look === "B", lookC = style.look === "C", lookD = style.look === "D";
      let drawD2 = null;
      let ring, strip;
      if (style.gnarl) {
        const hemY = 0.012, mp = (a) => a.map((p) => M(p[0], p[1]));
        if (lookD) {
          /* look D is drawn in its own block below: no shared cloak or hood shape */
          cloakPts.length = 0; hoodPts.length = 0;
        } else if (lookC) {
          /* look C, traced from the owner's reference: far shoulder high, near side sloping to a wide hem, a hood bag whose front is an S-curve */
          cloakPts.length = 0; hoodPts.length = 0;
          cloakPts.push(...mp([[-0.25, 0.04], [-0.25, 0.20], [-0.25, 0.45], [-0.23, 0.62], [-0.19, 0.74], [-0.12, 0.76],
            [0.0, 0.70], [0.10, 0.66], [0.19, 0.63], [0.22, 0.55], [0.24, 0.42], [0.25, 0.30], [0.26, 0.18], [0.28, 0],
            [0.12, hemY], [0, 0.01], [-0.12, 0.03]]));
          hoodPts.push(...mp([[-0.16, 0.74], [-0.13, 0.82], [-0.105, 0.91], [-0.05, 0.975], [0.07, 0.995], [0.14, 0.99],
            [0.20, 0.955], [0.24, 0.905], [0.235, 0.87], [0.215, 0.835], [0.19, 0.795], [0.17, 0.755], [0.135, 0.71],
            [0.12, 0.665], [0.05, 0.655], [-0.05, 0.665], [-0.12, 0.68]]));
        } else if (!lookB) {
          /* look A: a rounded hood hanging forward, its opening angled to the staff side */
          cloakPts.length = 0; hoodPts.length = 0;
          cloakPts.push(...mp([[-0.19, 0], [-0.185, 0.40], [-0.175, 0.66], [-0.10, 0.73], [0, 0.74], [0.11, 0.73], [0.17, 0.66], [0.18, 0.40], [0.19, 0],
            [0.10, hemY], [0, 0], [-0.10, hemY]]));
          hoodPts.push(...mp([[-0.175, 0.66], [-0.24, 0.78], [-0.21, 0.90], [-0.10, 0.97], [0.03, 0.98], [0.12, 0.94], [0.17, 0.86], [0.175, 0.76], [0.17, 0.66]]));
          ring = { cx: 0.06, cy: 0.81, rx: 0.10, ry: 0.135 };
          strip = { top: 0.69, c0: 0.07, c1: 0.04, hw0: 0.04, hw1: 0.065 };
        } else {
          /* look B: Ulden's hood, a tall rounded dome pinched at the front of the neck, flaring into the shoulder, bulging out at the far back */
          cloakPts.length = 0; hoodPts.length = 0;
          cloakPts.push(...mp([[-0.25, 0], [-0.24, 0.30], [-0.22, 0.56], [0, 0.66], [0.24, 0.56], [0.235, 0.30], [0.25, 0],
            [0.12, hemY], [0, 0], [-0.12, hemY]]));
          hoodPts.push(...mp([[-0.22, 0.56], [-0.27, 0.76], [-0.22, 0.92], [-0.11, 1.0], [0.03, 1.0], [0.12, 0.95], [0.17, 0.84], [0.17, 0.70], [0.2, 0.58]]));
          ring = { cx: 0.06, cy: 0.82, rx: 0.09, ry: 0.14 };
          strip = { top: 0.675, c0: 0.1, c1: 0.09, hw0: 0.035, hw1: 0.06 };
        }
      }
      if (look) {
        const hem = Mf ? (p) => Mf(p[0], p[1]) : cadX ? (p) => Mw(p[0], p[1]) : (p) => Ms(p[0], p[1], p[2]);
        cloakPts.length = 0; hoodPts.length = 0;
        if (look.wind) { cloakPts.push(...look.dens.robe.map(hem)); hoodPts.push(...look.dens.hood.map(hem)); }
        else if (look.flow) { cloakPts.push(...(Mf && Mf.robe || look.robe).map(hem)); hoodPts.push(...(Mf && Mf.hood || look.hood).map(hem)); }
        else if (cadX && tn) {
          /* robe and hood move as one outline; cwnd goes on top, as in Mw */
          const [robe, hd] = turnPts([dens(look.robe), dens(look.hood)]);
          cloakPts.push(...robe.map(hem)); hoodPts.push(...hd.map(hem));
        }
        else { cloakPts.push(...(breeze ? denseRobe(look.robe) : dens(look.robe)).map(hem)); hoodPts.push(...(breeze ? denseRobe(look.hood) : look.hood).map(hem)); }
      }
      /* F.cadNum: Cadmus's numbers in CSS px for cshot --dump (numbers only); Mordrial, drawn after him in the same frame (t = G.t), writes hid. Only while F.cadWant is set. Cadmus only, null when the cloak is not drawn: slt is the slit's x spread / h over five heights */
      if (F.cadWant && (cadX || style.shape === "mordrial") && look) {
        const T = ctx.getTransform(), pr = (window.Bridge && window.Bridge.dpr) || 1, cn = F.cadNum;
        const px = (p) => (T.a * p[0] + T.c * p[1] + T.e) / pr, py = (p) => (T.b * p[0] + T.d * p[1] + T.f) / pr;
        const top = Math.min(...hoodPts.map(py)), z = Math.hypot(T.a, T.b) / pr;
        if (cadX) {
          F.cadNum = { t: G.t, sx: px([x, yy]), fy: py([x, yy]), top, z, hw: 0.25 * h * z, hid: 0, slt: null, cap: (o.cap || 0) * z };
          const sl = [0.775, 0.6, 0.4, 0.2, 0.05].map((ly) => Mw(0.03, ly)[0]);
          F.cadNum.slt = (Math.max(...sl) - Math.min(...sl)) / h;
        }
        else if (cn && cn.t === G.t) {
          const xs = cloakPts.map(px), m0 = Math.min(...xs), m1 = Math.max(...xs), mf = py([x, yy]);
          const ox = Math.max(0, Math.min(cn.sx + cn.hw, m1) - Math.max(cn.sx - cn.hw, m0)), oy = Math.max(0, Math.min(cn.fy, mf) - Math.max(cn.top, top));
          cn.hid = Math.min(1, ox * oy / ((2 * cn.hw * (cn.fy - cn.top)) || 1));
        }
      }
      if (F.cadWant && star) {
        const T = ctx.getTransform(), pr = (window.Bridge && window.Bridge.dpr) || 1;
        /* sampled by screen side (facing left a point is read at its partner), so frames compare across the flip */
        const pts = look.robe.concat(look.hood, look.marks[14][1], look.marks[15][1]).map((p) => {
          const q = Ms(f < 0 ? star(p[0], p[1]) : p[0], p[1], p[2]);
          return [(T.a * q[0] + T.c * q[1] + T.e) / pr, (T.b * q[0] + T.d * q[1] + T.f) / pr];
        });
        numPt = (q) => [(T.a * q[0] + T.c * q[1] + T.e) / pr, (T.b * q[0] + T.d * q[1] + T.f) / pr];
        const xs = pts.slice(0, look.robe.length + look.hood.length).map((p) => p[0]);
        F.mdNum = { t: G.t, w: Math.max(...xs) - Math.min(...xs), pts };
      }
      if (look && look.flow && Mf && F.velWant && F.velDbg) {
        /* her turn's numbers for cshot --dump, in h from her anchor (before the lean): outline edges at the ten NL heights, lowest point's height, the void's centre x, the lean in rad */
        const P = [cloakPts, hoodPts];
        const edge = [1.08, 0.96, 0.83, 0.69, 0.56, 0.44, 0.37, 0.30, 0.21, 0.12].map((ly) => {
          const v = M(0, ly)[1];
          let lo = Infinity, hi = -Infinity;
          for (const Q of P) Q.forEach((a, i) => {
            const b = Q[(i + 1) % Q.length];
            if (a[1] !== b[1] && (a[1] - v) * (b[1] - v) <= 0) { const u = a[0] + (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]); lo = Math.min(lo, u); hi = Math.max(hi, u); }
          });
          return lo <= hi ? [(lo - x) / h, (hi - x) / h] : null;
        });
        const xs = Mf.crown[4][1].map((p) => Mf(p[0], p[1])[0]);
        F.velDbg.turn = { body: o.turn ? o.turn.body : f, edge, low: (y - Math.max(...cloakPts.concat(hoodPts).map((p) => p[1]))) / h, void: ((Math.min(...xs) + Math.max(...xs)) / 2 - x) / h, lean: tilt * f };
        const A = Mf.rig ? Mf.rig.P : look.backRigid[0];
        F.velDbg.turn.claw = (Mf(A[0], A[1])[0] - x) / h;
        F.velDbg.turn.open = F.velMove === "pulse" ? clamp(wm.cast, 0, 1) * ev : 1;
      }
      const traceCloak = () => { ctx.beginPath(); tracePoly(ctx, cloakPts); tracePoly(ctx, hoodPts); };
      /* where the light split sits: 0.07 h left of the centre, or the look's own `xs` (a thin body needs it further in) */
      const xsL = x + ((cadX || (look && look.flow)) && o.turn ? o.turn.body : look && look.xsFace ? f : 1) * (look && look.xs != null ? look.xs : -0.07) * h;
      /* a split outside the body: paint only the colour that shows, so the other never leaks at the edges or through alpha */
      const side = look && look.xsFace && look.xsOut ? (f > 0 ? 0 : 1) : undefined;
      if (look && !lookD && look.back) {
        let Mb = Mf || M;
        /* vel35: rigid back marks (her leg claws) ride the low point as one piece: no bend, they turn with the hem 0.12 s late and fold into it as the cast legs open */
        if (look.backRigid) {
          const [P, Q] = look.backRigid, p0 = M(P[0], P[1]), q0 = M(Q[0], Q[1]), p1 = Mb(P[0], P[1]), q1 = Mb(Q[0], Q[1]);
          const rig = Mf && Mf.rig, A = rig ? rig.P : P, o0 = M(A[0], A[1]), o1 = Mb(A[0], A[1]);
          let d = Math.atan2(p1[1] - q1[1], p1[0] - q1[0]) - Math.atan2(p0[1] - q0[1], p0[0] - q0[0]);
          d = clamp(Math.atan2(Math.sin(d), Math.cos(d)), -0.35, 0.35);
          const dt = wm.tB === undefined ? -1 : G.t - wm.tB; wm.tB = G.t;
          if (!(dt >= 0 && dt < 0.1) || wm.aB === undefined) wm.aB = d; else wm.aB += (d - wm.aB) * (1 - Math.exp(-dt / 0.12));
          const k = F.velMove === "pulse" ? 1 - clamp((wm.cast || 0) * ev * 3, 0, 1) : 1, c = Math.cos(wm.aB * eu) * k, sn = Math.sin(wm.aB * eu) * k;
          Mb = k < 0.02 ? null : (lx, ly) => { const q = M(lx, ly), a = q[0] - o0[0], b = q[1] - o0[1]; return [o1[0] + a * c - b * sn, o1[1] + a * sn + b * c]; };
        }
        if (Mb) warlockMarks(ctx, Mf && Mf.rig ? Mf.rig.marks : look.back, Mb, h, style, xsL, side);
      }
      if (o.split) {
        ctx.save();
        traceCloak(); ctx.clip();
        ctx.fillStyle = "#c8202a"; ctx.fillRect(-1e5, -1e5, x + 1e5, 2e5);
        ctx.fillStyle = "#b8b0a6"; ctx.fillRect(x, -1e5, 2e5, 2e5);
        ctx.fillStyle = "rgba(0,0,0,0.28)"; ctx.fillRect(x - 0.07 * h, -1e5, 2e5, 2e5);
        ctx.restore();
      } else if (turn) {
        /* two copies of him joined at the seam, each with its own light split; the face marks go over both cloths */
        const xsC = (fc) => x + fc * look.xs * h;
        const drawn = [];
        order.forEach((fc) => {
          const P = Mf.copy(fc), robe = look.dens.robe.map((p) => P(p[0], p[1])), hd = look.dens.hood.map((p) => P(p[0], p[1]));
          drawn.push(robe, hd);
          litShade(ctx, () => { ctx.beginPath(); tracePoly(ctx, robe); tracePoly(ctx, hd); }, xsC(fc), look.lit || style.lit, look.shade || style.shade);
          aelBody(ctx, wm, P, h, style, xsC(fc), undefined, () => { ctx.beginPath(); tracePoly(ctx, robe); tracePoly(ctx, hd); });
        });
        /* the last five marks are the face: the opening, two eyes, two trims, about their own centre line */
        order.forEach((fc) => warlockMarks(ctx, wm.cm.face, Mf.copy(fc, 0.118), h, style, xsC(fc)));
        if (F.aelWant) order.forEach((fc) => { const P = Mf.copy(fc, 0.118, true); wm.cm.face.forEach((m) => drawn.push(m[1].map((p) => P(p[0], p[1])))); });
        if (F.aelWant) aelDump(wm, Mf, drawn, x, yy, sy * h, h);
      } else if (!lookD) {
        const cl = (look && look.lit) || style.lit, cs = (look && look.shade) || style.shade;
        if (side === undefined) litShade(ctx, traceCloak, xsL, cl, cs);
        else { traceCloak(); ctx.fillStyle = side ? cs : cl; ctx.fill(); }
        if (F.aelWant && look && look.wind) aelDump(wm, Mf, [cloakPts, hoodPts], x, yy, sy * h, h);
      }

      const cast = pose === "cast";
      if (lookD) {
        /* look D, from the owner's sketch: a round-hemmed robe shaded by form, a tall forward hood with a deep void, a banded left sleeve holding a sword */
        const det = h >= 120, deep = "#4a080e", WH = "#e8e2d8", FOLD = "rgba(40,4,8,0.5)";
        const BODY = [[0.13,0.0,1],[0.27,0.02],[0.35,0.09],[0.33,0.17],[0.24,0.26],[0.15,0.34],[0.14,0.42],[0.135,0.52],[0.13,0.62],
          [0.05,0.68],[-0.07,0.70],[-0.15,0.66],[-0.17,0.56],[-0.165,0.43],[-0.165,0.33],[-0.26,0.25],[-0.34,0.15],
          [-0.37,0.07],[-0.30,0.01],[-0.19,0.0,1],[-0.12,0.016],[-0.06,0.0,1],[0.01,0.018],[0.07,0.0,1]];
        const HOOD = [[-0.08,0.63],[-0.135,0.72],[-0.14,0.83],[-0.09,0.925],[-0.02,0.985],[0.07,1.0],[0.15,0.975],[0.21,0.925],
          [0.24,0.88],[0.228,0.85],[0.222,0.78],[0.215,0.70],[0.20,0.635],[0.15,0.585],[0.06,0.58],[-0.04,0.59]];
        const SHADE = f > 0
          ? [[-0.02,-0.05,1],[-0.05,0.10],[-0.06,0.24],[-0.03,0.38],[-0.01,0.52],[-0.03,0.62],[-0.05,0.74],[-0.04,0.86],[0.02,0.95],[0.10,1.02],[0.16,1.1,1],[0.6,1.1,1],[0.6,-0.05,1]]
          : [[0.07,-0.05,1],[0.10,0.10],[0.09,0.24],[0.06,0.38],[0.065,0.52],[0.05,0.60],[0.0,0.70],[-0.03,0.80],[-0.02,0.90],[0.03,0.98],[0.06,1.1,1],[-0.6,1.1,1],[-0.6,-0.05,1]];
        const FOLDS = [
          [[0.09,0.50],[0.11,0.50],[0.13,0.30],[0.17,0.06],[0.135,0.035],[0.10,0.25,1]],
          [[-0.01,0.42],[0.01,0.42],[0.03,0.22],[0.04,0.03],[0.0,0.03],[-0.005,0.22,1]],
          [[-0.12,0.42],[-0.10,0.42],[-0.14,0.22],[-0.16,0.03],[-0.20,0.05],[-0.155,0.22,1]],
          [[-0.245,0.16],[-0.10,0.205],[0.06,0.20],[0.205,0.16],[0.06,0.175],[-0.10,0.18,1]]];
        const HEM_UNDER = [[-0.37,0.10],[-0.28,0.035],[-0.10,0.05],[0.04,0.05],[0.2,0.05],[0.32,0.07],[0.36,0.11],[0.37,-0.05,1],[-0.40,-0.05,1]];
        const HEM_HI = [[-0.33,0.17],[-0.28,0.25],[-0.20,0.31],[-0.25,0.24],[-0.31,0.165,1]];
        const CHIN_SHADOW = [[0.135,0.62],[0.03,0.58],[-0.08,0.59],[-0.06,0.55],[0.04,0.535],[0.14,0.555]];
        const CROWN_HI = [[-0.14,0.80],[-0.10,0.90],[-0.02,0.97],[0.07,0.99],[0.02,0.965],[-0.07,0.905],[-0.11,0.80,1]];
        const HOOD_CREASE = [[0.03,0.97],[0.05,0.965],[0.0,0.84],[0.02,0.68],[-0.005,0.68],[-0.025,0.84,1]];
        const LINING = [[0.225,0.86],[0.17,0.86],[0.13,0.82],[0.115,0.75],[0.125,0.68],[0.16,0.645],[0.20,0.64],[0.21,0.72],[0.218,0.80]];
        const VOID = [[0.212,0.835],[0.175,0.835],[0.145,0.80],[0.135,0.745],[0.14,0.69],[0.15,0.63],[0.17,0.595],[0.20,0.62],[0.205,0.74]];
        const TRIM = [[0.225,0.855],[0.17,0.85],[0.125,0.80],[0.115,0.74],[0.122,0.70]];
        const poseShift = (P) => P.map((p) => { const w = Math.max(0, Math.min(1, (p[0] + 0.10) / 0.19)); return [p[0] + 0.035 * w, p[1] + 0.065 * w].concat(p[2] ? [1] : []); });
        const sh = (P) => (cast ? poseShift(P) : P);
        const SLEEVE = sh([[-0.09,0.675],[-0.02,0.665],[0.04,0.615],[0.085,0.545,1],[0.05,0.45,1],[-0.02,0.43],[-0.10,0.46],[-0.155,0.53],[-0.165,0.61]]);
        const SLEEVE_CAST = sh([[0.05,0.45],[-0.02,0.42],[-0.10,0.45],[-0.16,0.52],[-0.11,0.43],[-0.02,0.38],[0.07,0.41,1]]);
        const SLEEVE_UNDER = sh([[-0.165,0.61],[-0.155,0.53],[-0.10,0.46],[-0.02,0.43],[0.05,0.45,1],[0.06,0.48],[-0.02,0.465],[-0.10,0.50],[-0.145,0.57]]);
        const STRIPES = sh0([[[-0.17,0.55],[-0.12,0.585],[-0.075,0.645],[-0.06,0.70]],
          [[-0.12,0.46],[-0.06,0.505],[-0.02,0.575],[-0.005,0.66]],
          [[-0.05,0.41],[0.0,0.46],[0.035,0.525],[0.05,0.60]]]);
        function sh0(A) { return A.map(sh); }
        const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const mpc = (p) => { const q = M(p[0], p[1]); if (p[2]) q.push(1); return q; };
        const smoothPath = (P, closed) => {
          const n = P.length; ctx.beginPath();
          if (!closed) ctx.moveTo(P[0][0], P[0][1]);
          for (let i = closed ? 0 : 1; i < (closed ? n : n - 1); i++) {
            const p = P[i];
            let a = mid(P[(i + n - 1) % n], p), b = mid(p, P[(i + 1) % n]);
            if (!closed && i === 1) a = P[0];
            if (!closed && i === n - 2) b = P[n - 1];
            if (p[2]) { (closed && i === 0) ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]); continue; }
            (closed && i === 0) ? ctx.moveTo(a[0], a[1]) : ctx.lineTo(a[0], a[1]);
            ctx.quadraticCurveTo(p[0], p[1], b[0], b[1]);
          }
          if (closed) ctx.closePath(); else ctx.lineTo(P[n - 1][0], P[n - 1][1]);
        };
        const fillS = (pts, col) => { smoothPath(pts.map(mpc), true); ctx.fillStyle = col; ctx.fill(); };
        const strokeS = (pts, w, col) => { smoothPath(pts.map(mpc), false); ctx.lineWidth = w * h; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = col; ctx.stroke(); };
        const clipS = (pts) => { smoothPath(pts.map(mpc), true); ctx.clip(); };
        ctx.save();
        fillS(BODY, style.lit);
        ctx.save(); clipS(BODY);
        fillS(SHADE, style.shade);
        FOLDS.forEach((d, i) => { if (det || i < 2) fillS(d, FOLD); });
        fillS(HEM_UNDER, deep);
        if (det && f > 0) fillS(HEM_HI, "#de3038");
        fillS(CHIN_SHADOW, deep);
        fillS(SLEEVE_CAST, deep);
        ctx.restore();
        fillS(SLEEVE, f > 0 ? style.lit : style.shade);
        ctx.save(); clipS(SLEEVE);
        fillS(SLEEVE_UNDER, f > 0 ? style.shade : deep);
        STRIPES.forEach((d, i) => { if (det || i < 2) strokeS(d, det ? 0.03 : 0.034, f > 0 ? WH : "#bdb4a8"); });
        ctx.restore();
        fillS(HOOD, style.lit);
        ctx.save(); clipS(HOOD);
        fillS(SHADE, style.shade);
        if (det && f > 0) fillS(CROWN_HI, "#de3038");
        if (det) fillS(HOOD_CREASE, FOLD);
        ctx.restore();
        if (det) fillS(LINING, deep);
        fillS(VOID, "#000000");
        strokeS(TRIM, det ? 0.022 : 0.028, WH);
        ctx.restore();
        drawD2 = () => {
          const hx = cast ? 0.177 : 0.225;
          ctx.save();
          fillS([[0.12, 0.40], [hx - 0.02, 0.385, 1], [hx - 0.025, 0.315, 1], [0.12, 0.32]], f > 0 ? style.shade : deep);
          ctx.restore();
          if (det) fillPoly(ctx, [[hx - 0.03, 0.38], [hx + 0.03, 0.37], [hx + 0.035, 0.32], [hx - 0.02, 0.31]].map((p) => M(p[0], p[1])), "#4a3a30");
          /* the sword is built in canvas space so the squash cannot bend it */
          const hand = cast ? [0.14, 0.565] : [0.105, 0.50], [Hx, Hy] = M(hand[0], hand[1]);
          let angDeg = cast ? 30 : 58;
          if (cast && o.reach) angDeg = Math.max(10, Math.min(45, Math.atan2(Hy - o.reach.y, f * (o.reach.x - Hx)) * 180 / Math.PI));
          const ang = angDeg * Math.PI / 180, ux = f * Math.cos(ang), uy = -Math.sin(ang);
          let nx = -uy, ny = ux; if (ny > 0) { nx = -nx; ny = -ny; }
          const P = (u, n) => [Hx + (ux * u + nx * n) * h, Hy + (uy * u + ny * n) * h];
          const g0 = 0.042, L = 0.40, w = 0.013, G = 0.0475;
          fillPoly(ctx, [P(-0.05, 0.008), P(0.035, 0.008), P(0.035, -0.008), P(-0.05, -0.008)], "#3a281c");
          if (det) {
            const pm = P(-0.055, 0); circle(ctx, pm[0], pm[1], 0.012 * h, "#2b2622");
            fillPoly(ctx, [P(g0, 0), P(g0, w), P(g0 + 0.85 * L, 0.75 * w), P(g0 + L, 0)], "#d8dce2");
            fillPoly(ctx, [P(g0, 0), P(g0, -w), P(g0 + 0.85 * L, -0.75 * w), P(g0 + L, 0)], "#6a7078");
          } else fillPoly(ctx, [P(g0, w), P(g0 + 0.85 * L, 0.75 * w), P(g0 + L, 0), P(g0 + 0.85 * L, -0.75 * w), P(g0, -w)], "#c9ccd2");
          fillPoly(ctx, [P(0.030, -G), P(0.048, -0.8 * G), P(0.048, 0.8 * G), P(0.030, G), P(0.040, 0)], "#2b2622");
          fillPoly(ctx, [P(-0.03, -0.02), P(0.03, -0.022), P(0.036, 0.016), P(0, 0.026), P(-0.032, 0.018)], "#4a3a30");
        };
      } else if (lookC) {
        /* look C: folds and collar light, the black wedge void, then the white bands (near rim over the void's top edge, far rim down the silhouette) */
        const WH = "#e8e2d8", MK = "#7a1018", P = (a) => a.map((p) => M(p[0], p[1]));
        const band = (pts, w, ticks) => {
          const c = P(pts), L = [], R = [], N = [];
          c.forEach((p, i) => {
            const a0 = c[Math.max(i - 1, 0)], a1 = c[Math.min(i + 1, c.length - 1)];
            const dx = a1[0] - a0[0], dy = a1[1] - a0[1], dl = Math.hypot(dx, dy) || 1;
            N.push([-dy / dl, dx / dl]);
            L.push([p[0] + N[i][0] * w * h / 2, p[1] + N[i][1] * w * h / 2]);
            R.push([p[0] - N[i][0] * w * h / 2, p[1] - N[i][1] * w * h / 2]);
          });
          fillPoly(ctx, L.concat(R.reverse()), WH);
          if (!ticks || h < 120) return;
          let d = 0.03 * h, acc = 0;
          for (let i = 0; i < c.length - 1; i++) {
            const sl = Math.hypot(c[i + 1][0] - c[i][0], c[i + 1][1] - c[i][1]);
            while (d - acc < sl) {
              const t = (d - acc) / sl, px = mix(c[i][0], c[i + 1][0], t), py = mix(c[i][1], c[i + 1][1], t);
              const nx = mix(N[i][0], N[i + 1][0], t), ny = mix(N[i][1], N[i + 1][1], t), k = 0.3 * w * h;
              fillPoly(ctx, quad(px - nx * k, py - ny * k, px + nx * k, py + ny * k, 0.008 * h), MK);
              d += 0.05 * h;
            }
            acc += sl;
          }
        };
        ctx.save(); traceCloak(); ctx.clip();
        const folds = [[[0.05, 0.70], [0.11, 0.69], [0.17, 0.30], [0.11, 0.28]]];
        if (h >= 120) folds.push([[-0.02, 0.975], [0.0, 0.985], [-0.09, 0.84], [-0.115, 0.83]], [[-0.19, 0.64], [-0.17, 0.64], [-0.25, 0.10], [-0.27, 0.10]],
          [[-0.10, 0.62], [-0.08, 0.62], [-0.13, 0.05], [-0.15, 0.05]], [[0.22, 0.52], [0.24, 0.52], [0.30, 0.18], [0.28, 0.18]]);
        folds.forEach((d) => fillPoly(ctx, P(d), "rgba(40,4,8,0.5)"));
        ctx.save();
        ctx.beginPath(); ctx.rect(-1e5, -1e5, x - 0.07 * h + 1e5, 2e5); ctx.clip();
        fillPoly(ctx, P([[0.13, 0.705], [0.06, 0.69], [-0.02, 0.70], [-0.06, 0.725], [-0.06, 0.705], [-0.02, 0.68], [0.06, 0.67]]), "#de3038");
        ctx.restore();
        fillPoly(ctx, P([[0.215, 0.88], [0.20, 0.82], [0.18, 0.76], [0.155, 0.72], [0.12, 0.705], [0.095, 0.73],
          [0.10, 0.79], [0.13, 0.84]]), "#000000");
        band([[0.235, 0.89], [0.15, 0.86], [0.09, 0.80]], 0.012, true);
        band([[0.09, 0.985], [0.17, 0.95], [0.225, 0.89], [0.21, 0.83], [0.185, 0.78], [0.16, 0.72]], 0.012, true);
        band([[-0.16, 0.76], [0.12, 0.34]], 0.014, true);
        band(cast ? [[0.12, 0.44], [0.21, 0.40]] : [[0.15, 0.42], [0.24, 0.38]], 0.02, true);
        ctx.restore();
      } else if (style.gnarl) {
        /* flat white lining (front opening, trims with dark-red marks), diagonal folds, then the hood's deep void in its white rim; no eyes */
        const WH = "#e8e2d8", MK = "#7a1018", sc = Math.min(sx, sy);
        const mark = (cx, cy, dx, dy) => fillPoly(ctx, quad(cx - dx, cy - dy, cx + dx, cy + dy, 0.009 * h), MK);
        /* trim pattern: alternating chevron and dash; (ax, ay) is the band's direction on the canvas */
        const pat = (cx, cy, ax, ay, i) => {
          const s = 0.0135 * h, bx = -ay, by = ax;
          if (i % 2) { mark(cx, cy, bx * s, by * s); return; }
          const ap = [cx + ax * s * 0.8, cy + ay * s * 0.8];
          [-1, 1].forEach((k) => fillPoly(ctx, quad(cx - ax * s * 0.5 + bx * s * k, cy - ay * s * 0.5 + by * s * k, ap[0], ap[1], 0.009 * h), MK));
        };
        ctx.save(); traceCloak(); ctx.clip();
        if (!lookB) {
          [[-0.115, 0.62, -0.15, 0.08], [-0.145, 0.45, -0.18, 0.10], [0.11, 0.60, 0.16, 0.10], [0.14, 0.40, 0.17, 0.15]].forEach((d) => {
            fillPoly(ctx, [M(d[0], d[1]), M(d[0] + 0.016, d[1]), M(d[2] + 0.016, d[3]), M(d[2], d[3])], "rgba(70,6,12,0.55)");
          });
        }
        /* front opening, off-centre toward the staff side: lining wider on the far side, thin on the near, trim bands outside */
        const cAt = (ly) => mix(strip.c1, strip.c0, ly / strip.top), wAt = (ly) => mix(strip.hw1, strip.hw0, ly / strip.top);
        const edge = (side, off) => [strip.top, 0.0].map((ly) => M(cAt(ly) + side * (wAt(ly) * (side < 0 ? 1.4 : 0.6) + off), ly));
        const eL = edge(-1, 0), eR = edge(1, 0), bL = edge(-1, 0.03), bR = edge(1, 0.03);
        fillPoly(ctx, [eL[0], eR[0], eR[1], eL[1]], WH);
        fillPoly(ctx, [bL[0], eL[0], eL[1], bL[1]], WH);
        fillPoly(ctx, [eR[0], bR[0], bR[1], eR[1]], WH);
        for (let ly = 0.07, i = 0; ly < strip.top - 0.03; ly += 0.06, i++) {
          [-1, 1].forEach((side) => {
            const p = M(cAt(ly) + side * (wAt(ly) * (side < 0 ? 1.4 : 0.6) + 0.015), ly);
            pat(p[0], p[1], 0, -1, i);
          });
        }
        /* hem band */
        fillPoly(ctx, [M(-0.4, 0), M(0.4, 0), M(0.4, 0.05), M(-0.4, 0.05)], WH);
        for (let lx = -0.22, i = 0; lx < 0.23; lx += 0.055, i++) { const p = M(lx, 0.025); pat(p[0], p[1], 1, 0, i); }
        /* hood: far side a broad red panel with a fold, then the opening turned to the staff side under an overhanging brim */
        fillPoly(ctx, [M(-0.32, 1.1), M(-0.09, 1.1), M(-0.11, 0.84), M(-0.16, 0.68), M(-0.32, 0.68)], "rgba(70,6,12,0.3)");
        [[-0.08, 0.96, -0.12, 0.82], [-0.12, 0.82, -0.165, 0.68]].forEach((d) => {
          const p = M(d[0], d[1]), q = M(d[2], d[3]); fillPoly(ctx, quad(p[0], p[1], q[0], q[1], 0.011 * h), "rgba(70,6,12,0.75)");
        });
        const rc = M(ring.cx, ring.cy), rX = ring.rx * sx * h, rY = ring.ry * sy * h;
        ctx.save();
        ctx.beginPath(); ctx.ellipse(rc[0], rc[1], rX, rY, 0, 0, Math.PI * 2); ctx.clip();
        ctx.fillStyle = WH; ctx.fillRect(rc[0] - rX, rc[1] - rY, 2 * rX, 2 * rY);
        /* the void, shifted so only a crescent of lining shows on the far side */
        const dv = 0.0135 * sx * h, sv = 0.0215 * sx * h;
        ctx.beginPath(); ctx.ellipse(rc[0] + f * dv, rc[1], rX - sv, rY, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#12040a"; ctx.fill(); ctx.clip();
        ctx.fillStyle = "#080204"; ctx.fillRect(rc[0] - f * rX, rc[1] - rY, f * 0.7 * rX, 2 * rY);
        fillPoly(ctx, [[rc[0] - f * rX, rc[1] - rY], [rc[0] + f * rX, rc[1] - rY], [rc[0] + f * 0.3 * rX, rc[1] - 0.2 * rY], [rc[0] - f * 0.4 * rX, rc[1] + 0.25 * rY]], "#2a0508");
        ctx.restore();
        /* trim band along the brim edge only */
        ctx.beginPath(); ctx.ellipse(rc[0], rc[1], rX, rY, 0, Math.PI * 1.08, Math.PI * 1.92);
        ctx.strokeStyle = WH; ctx.lineWidth = 0.03 * h; ctx.stroke();
        for (let k = 0; k < 8; k++) {
          const an = Math.PI * (1.14 + k * 0.1), ca = Math.cos(an), sa = Math.sin(an);
          const tx = -rX * sa, ty = rY * ca, tl = Math.hypot(tx, ty) || 1;
          pat(rc[0] + ca * rX, rc[1] + sa * rY, tx / tl, ty / tl, k);
        }
        ctx.restore();
      } else if (look) {
        /* a third value on a mark point is the hem weight, as on the robe (Velindra's cloak planes sway with her hem) */
        const Mh = cadX ? (lx, ly) => Mw(lx, ly) : Ms;
        if (cadX) {
          const ms = look.marks.map((m, i) => [m[0], i ? dens(i === 2 ? BK.concat(m[1].slice(6)) : m[1]) : dens(m[1]).map(midWave)]); /* 2: the void, its back edge soft */
          /* in a turn each cloth mark and the void cross on their own; the horn and the patch on its root cross together */
          if (tn) {
            const slid = [[0], [1], [2], [3, 4, 5]].flatMap((g) => turnPts(g.map((i) => ms[i][1])));
            slid.forEach((pts, i) => { ms[i] = [ms[i][0], pts]; });
          }
          [[0, 3, Mh], [3, 5, M], [5, 6, patch]].forEach(([i, j, P]) => warlockMarks(ctx, ms.slice(i, j), P, h, style, xsL, side)); /* cloth, horn, root patch */
          if (folds) folds();
          if (look.parts) warlockMarks(ctx, (pose === "cast" ? look.parts.cast : look.parts.stand).map((m) => tn ? [m[0], turnPts([dens(m[1])])[0]] : m), Mh, h, style, xsL, side);
        } else if (look.wind) {
          const Mh = (lx, ly, w) => { const q = M(lx, ly); if (w) { q[0] += sgn(q[0] - x) * hs * w; q[1] -= hemLift * w; } return q; };
          if (!turn) { aelBody(ctx, wm, Mf, h, style, xsL, side, traceCloak); warlockMarks(ctx, wm.cm.face, Mf, h, style, xsL, side); }
          if (look.hands) {
            let pb;
            /* turning, each copy has its hands and only the top one the flame */
            if (turn) order.forEach((fc, i) => { pb = aelHands(ctx, look.hands, Mf.copy(fc), h, wm, i === 1); });
            else pb = aelHands(ctx, look.hands, Mf, h, wm, true);
            if (pb) { px = pb[0]; py = pb[1] - 0.07 * h; }   /* his palm flame: where the heal streams start */
          }
          if (look.parts) warlockMarks(ctx, pose === "cast" ? look.parts.cast : look.parts.stand, Mf || Mh, h, style, xsL, side);
        } else if (!look.flow) {
        const pm = new Map();/* pm: this draw call's mapped polys */
        const lmarks = breeze ? denseMarks(mdChestMarks(look.marks)).map((m) => (m[0] === "void" ? [m[0], m[1].map((p) => [p[0] + rim(p[0], p[1]), p[1], p[2]])] : m)) : look.marks;
        const paintLook = () => {
        warlockMarks(ctx, lmarks, Mh, h, style, xsL, side, 0, pm);
        if (look.hem) {
          /* r5d A volume: the cloak's marks redrawn k steps darker inside every set of k regions (white wedge, red wedges, hanging cloth) */
          const hm = look.hem, sd = hm.side, mp = (p) => past(Mh(p[0], p[1], hm.w(p[1])), p[0], p[1]);
          const sw = f > 0 ? -1 : 1, sr = -sw, yB = -0.1;
          const out = (s, y) => s * (sd.x0 + sd.k * (y - sd.y0));
          const hw = (s, y) => Math.abs(out(s, y) - hm.cx);
          const wedge = (s, p) => [[out(s, hm.waist), hm.waist], [out(s, hm.F) + s * 0.25, hm.F], [out(s, yB) + s * 0.3, yB], [out(s, yB) - s * p * hw(s, yB), yB], [out(s, hm.F) - s * p * hw(s, hm.F), hm.F]];
          const yE = hm.F + 0.109, yM = hm.F + 0.04;
          const arm = (s) => { const ex = out(s, yE), mx = (hm.cx + ex) / 2, fx = ex + 3 * (ex - mx), fy = yE + 3 * (yE - yM); return [[fx, yB], [fx, fy], [ex, yE], [mx, yM]]; };
          const cloth = [...arm(-1), [hm.cx, hm.F], ...arm(1).reverse()];
          /* the regions depend only on the hem and the facing, so they are built once per hem and side; the mapped copy lasts one call */
          let rc = rgCache.get(hm); if (!rc) rgCache.set(hm, rc = {});
          const rk = f > 0 ? "p" : "n";
          const rg0 = rc[rk] || (rc[rk] = [[wedge(sw, 0.45)], [wedge(sr, 0.55)], [wedge(sr, 0.34)], [cloth]].map((r) => r.map((poly) => densPoly(poly))));
          let rg;
          if (twin && !cadX) {
            /* turning, each corner crosses to the corner of the same role in the other facing's regions, so a tone stays on its screen side; both are cut into the same number of points */
            const rt = rc[rk + "t"] || (rc[rk + "t"] = (() => {
              const other = [[wedge(sr, 0.45)], [wedge(sw, 0.55)], [wedge(sw, 0.34)], [cloth.slice().reverse()]];
              return [[wedge(sw, 0.45)], [wedge(sr, 0.55)], [wedge(sr, 0.34)], [cloth]].map((r, i) => r.map((pa, j) => {
                const pb = other[i][j], out = [];
                pa.forEach((a, v) => {
                  const u = (v + 1) % pa.length, a1 = pa[u], b = pb[v], b1 = pb[u];
                  const n = Math.max(1, Math.ceil(Math.max(Math.hypot(a1[0] - a[0], a1[1] - a[1]), Math.hypot(b1[0] - b[0], b1[1] - b[1])) / 0.015));
                  for (let k = 0; k < n; k++) { const t = k / n; out.push([[mix(a[0], a1[0], t), mix(a[1], a1[1], t)], [mix(b[0], b1[0], t), mix(b[1], b1[1], t)]]); }
                });
                return out;
              }));
            })());
            const fp = (p) => past(twin.flatS(p[0], p[1], hm.w(p[1])), p[0], p[1]);
            rg = rt.map((r) => r.map((poly) => poly.map(([a, b]) => twin.cross(fp(a), fp(b), a[1]))));
          } else { rg = pm.get(rg0); if (!rg) pm.set(rg0, rg = rg0.map((r) => r.map((poly) => poly.map(mp)))); }
          const low = lmarks.filter((m) => m[1].some((p) => p[1] < hm.waist));
          const shadePass = (R) => { for (let k = 1; k <= 3; k++) for (let m = 1; m < 16; m++) {
            let c = 0;
            for (let b = 0; b < 4; b++) c += (m >> b) & 1;
            if (c !== k || ((m & 1) && (m & 6))) continue;
            ctx.save();
            for (let b = 0; b < 4; b++) if ((m >> b) & 1) { ctx.beginPath(); R[b].forEach((pp) => tracePoly(ctx, pp)); ctx.clip(); }
            warlockMarks(ctx, low, Mh, h, style, xsL, side, k, pm);
            ctx.restore();
          } };
          shadePass(rg);
        }
        if (look.parts) warlockMarks(ctx, pose === "cast" ? (breeze ? [] : look.parts.cast) : look.parts.stand, Mh, h, style, xsL, side, 0, pm);
        };
        paintLook();
        if (breeze) {
          /* dark lower cloak; every plane of a side turns on one straight edge, from the slit (0.029, 0.70) to that side's outer edge at ly 0.60 (a shallow inverted V); one lookup per pixel, one clipped repaint */
          const mid = { "#c4b7a8": "#9b9285", "#9b9285": "#6f685f", "#a3101c": "#5c0810", "#801019": "#5c0810" };
          const tw = twin && !cadX, e0 = tw ? twin.pair(0.029, 0.029, 0.70) : M(0.029, 0.70);
          const ew = tw ? twin.pair(-f * 0.1701, f * 0.1701, 0.60) : M(-f * 0.1701, 0.60), er = tw ? twin.pair(f * 0.1701, -f * 0.1701, 0.60) : M(f * 0.1701, 0.60);
          const xw = [e0[0] + (ew[0] - e0[0]) * 3, e0[1] + (ew[1] - e0[1]) * 3], xr = [e0[0] + (er[0] - e0[0]) * 3, e0[1] + (er[1] - e0[1]) * 3];
          lowMap = (c) => (c === "#ece2d4" ? "#9b9285" : mid[c] ?? c);
          ctx.save(); ctx.beginPath(); ctx.moveTo(xw[0], xw[1]); ctx.lineTo(e0[0], e0[1]); ctx.lineTo(xr[0], xr[1]); ctx.lineTo(xr[0], xr[1] + 1e5); ctx.lineTo(xw[0], xw[1] + 1e5); ctx.closePath(); ctx.clip();
          paintLook();
          ctx.restore(); lowMap = null;
        }
        if (breeze && look.folds) {
          /* the wind is in the shade: flat folds that stay in their places while one wave runs along them, each a multiply step down */
          const fd = look.folds;
          const voids = lmarks.filter((m) => m[0] === "void").map((m) => m[1].map((p) => Mh(p[0], p[1], p[2])));
          const cut = (pp) => { ctx.beginPath(); ctx.rect(x - 2 * h, y - 3 * h, 4 * h, 4 * h); tracePoly(ctx, pp); ctx.clip("evenodd"); };
          ctx.save();
          ctx.beginPath(); tracePoly(ctx, cloakPts); ctx.clip();
          /* not on the hood or the face: one clip each, since they overlap */
          [hoodPts, ...voids].forEach(cut);
          ctx.globalCompositeOperation = "multiply";
          const nums = [];   /* each fold's two edges at one row, for F.mdNum */
          fd.table.forEach(([x0, x1, W, top, lag], fi) => {
            /* red is dark already: its folds step deeper, and on the broad half are wider and open sooner, or they vanish at playing size */
            const L = [], R = [], red = f * (x0 - 0.029) >= 0;
            /* in a turn the fold crosses to its partner on the other side (0-2, 1-3), keeping its colour */
            const pj = (fi + 2) % 4, tp = twin ? mix(top, fd.table[pj][3], twin.wt(top)) : top;
            /* the two edges (lx) of a table row at height ly, in this fold's colour */
            const edges = (x0, x1, W, lag, ly) => {
              const broad = red && x0 < 0.029, wide = broad ? 1.35 : 1;
              /* the hang below 0.424 is drawn at half height, so the wave runs at half speed there */
              const an = TAU * ((1.10 - Math.max(ly, (ly + 0.424) / 2)) / fd.len - pf) + lag;
              const u = clamp((tp - ly) / (tp - 0.2), 0, 1), open = Math.min(1, (tp - ly) / (broad ? 0.2 : 0.35)) ** 1.3;
              const amp = (0.018 + 0.022 * ssm((0.8 - ly) / 0.45)) * (1 + 0.35 * gust);
              const c = mix(x0, x1, u) + ssm((tp - ly) / 0.25) * amp * Math.sin(an), w = W / 2 * wide * open * (1.1 + 0.55 * Math.cos(an));
              /* each fold stays on its own side of the slit; the back ones level off before the band the lean stretches (-0.021 to 0.029) */
              const own = (v) => (x0 > 0.029 ? Math.max(v, 0.029) : v < -0.05 ? v : -0.02 - 0.03 * Math.exp(-(v + 0.05) / 0.03));
              return [own(c - w), own(c + w)];
            };
            for (let i = 0; i <= 40; i++) {
              const ly = tp - (tp - LYH) * i / 40;
              let [xa, xb] = edges(x0, x1, W, lag, ly);
              if (twin && !cadX) {
                /* each edge crosses to the partner's far edge, as mapped points, so both sides of the flip are the same shape */
                const [u0, u1, uW, , ulag] = fd.table[pj], [pa, pb] = edges(u0, u1, uW, ulag, ly);
                const at = (v) => past(twin.flat(v, ly), v, ly);
                L.push(twin.cross(at(xa), at(pb), ly)); R.push(twin.cross(at(xb), at(pa), ly));
                continue;
              }
              if (twin) {
                const [u0, u1, uW, , ulag] = fd.table[pj], [pa, pb] = edges(u0, u1, uW, ulag, ly), wt = twin.wt(ly);
                const c = mix((xa + xb) / 2, star((pa + pb) / 2, ly), wt), w = mix((xb - xa) / 2, (pb - pa) / 2, wt);
                xa = c - w; xb = c + w;
              }
              L.push(past(M(xa, ly), xa, ly)); R.push(past(M(xb, ly), xb, ly));
            }
            nums[fi] = [L[20], R[20]];
            /* past the hem; the clip cuts them on it */
            L.push([L[40][0], L[40][1] + 0.05 * h]); R.push([R[40][0], R[40][1] + 0.05 * h]);
            fillPoly(ctx, L.concat(R.reverse()), red ? "#8c7e7e" : "#bdb5ad");
          });
          ctx.restore();
          /* one fold a side from the hood's peak, down between the face and the edge, ending at the shoulder band (ly 1.2) */
          ctx.save();
          ctx.beginPath(); tracePoly(ctx, cloakPts); ctx.clip(); voids.forEach(cut);
          ctx.globalCompositeOperation = "multiply";
          fd.hood.forEach((path, hi) => {
            /* it narrows to nothing at the shoulder band (ly 1.2) */
            const L = [], R = [], end = 1.2, red = f * (path[0][0] - 0.029) >= 0;
            const other = fd.hood[1 - hi], top = twin ? mix(path[0][1], other[0][1], twin.wt(path[0][1])) : path[0][1];
            const along = (P, ly) => {
              let k = 0;
              while (k < P.length - 2 && ly < P[k + 1][1]) k++;
              const [ax, ay] = P[k], [bx, by] = P[k + 1];
              return mix(ax, bx, Math.max(0, (ay - ly) / (ay - by)));
            };
            for (let i = 0; i <= 30; i++) {
              const ly = top + (end - top) * i / 30, an = TAU * ((1.10 - ly) / 0.36 - pf) + 0.9;
              const wave = 0.020 * fly * ssm((top - ly) / 0.12) * Math.sin(an);
              let c = along(path, ly) + wave;
              if (twin) c = mix(c, star(along(other, ly) + wave, ly), twin.wt(ly));
              const w = 0.017 * (red ? 1.35 : 1) * ssm(i / 8) * ssm((30 - i) / 10) * (1.1 + 0.55 * Math.cos(an));
              L.push(M(c - w, ly)); R.push(M(c + w, ly));
            }
            nums[4 + hi] = [L[15], R[15]];
            fillPoly(ctx, L.concat(R.reverse()), red ? "#7a6a6a" : "#bdb5ad");
          });
          ctx.restore();
          /* by screen side (facing left a fold's place is its partner's, edges swapped), so frames compare across the flip */
          if (numPt) F.mdNum.pts.push(...[2, 3, 0, 1, 5, 4].flatMap((pj, i) => (f < 0 ? [nums[pj][1], nums[pj][0]] : nums[i])).map(numPt));
          /* the slit line once more on top, cut by the hem: the repaints above leave light seams across it */
          const line = lmarks[lmarks.length - 1];
          ctx.save();
          ctx.beginPath(); tracePoly(ctx, cloakPts); ctx.clip();
          fillPoly(ctx, line[1].map((p) => past(Mh(p[0], p[1], p[2]), p[0], p[1])), line[0]);
          ctx.restore();
        }
        if (breeze) {
          /* the seal centres (white screen left, red screen right), tilted with the body: handed back for the beams */
          const sa = f > 0 ? -0.285 : 0.355, sb = f > 0 ? 0.355 : -0.285;
          sealC = twin ? [twin.pair(sa, sb, 1.44), twin.pair(sb, sa, 1.44)] : [M(sa, 1.44), M(sb, 1.44)];
          if (numPt) F.mdNum.pts.push(...sealC.map(numPt));
          const ta = tilt * f + (o.turn && look && look.hem ? (o.tiltF || 0) * (o.turn.body - f) : 0), cs = Math.cos(ta), sn = Math.sin(ta);
          seals = sealC.map(([px, py]) => [x + (px - x) * cs - (py - y) * sn, y + (px - x) * sn + (py - y) * cs]);
        }
        if (breeze && wm.sl.al > 0.001) {
          /* one flat sign over each shoulder, white over the screen-left (white) one, in his own frame; its own pop, turn and fade */
          const TAU = Math.PI * 2;
          ctx.save(); ctx.globalAlpha = a * wm.sl.al; ctx.lineJoin = "miter"; ctx.lineCap = "butt";
          [true, false].forEach((white) => {
            const c = sealC[white ? 0 : 1];
            const glyph = (cx, cy, col, core) => [1, 0.3].forEach((kk, pass) => {
              if (pass && !core) return;
              ctx.strokeStyle = ctx.fillStyle = pass ? core : col;
              const S = (t, fn) => { ctx.lineWidth = t * h * kk; ctx.beginPath(); fn(); ctx.stroke(); };
              const sl = wm.sl, rad = 0.11, tri = 0.08, dot = 0.012;
              const an0 = (white ? sl.aw : sl.ar) * Math.PI / 180;
              if (sl.r > 0.001) S(0.025 * sl.r, () => ctx.arc(cx, cy, rad * sl.r * h, 0, TAU));
              if (sl.k > 0.001) {
                S(0.012 * sl.k, () => { for (let i = 0; i < 3; i++) { const an = an0 + i * TAU / 3; ctx[i ? "lineTo" : "moveTo"](cx + Math.cos(an) * tri * sl.k * h, cy + Math.sin(an) * tri * sl.k * h); } ctx.closePath(); });
                if (!pass) { ctx.beginPath(); ctx.arc(cx, cy, dot * sl.k * h, 0, TAU); ctx.fill(); }
              }
            });
            if (white) { glyph(c[0] + 0.01 * h, c[1] + 0.01 * h, "#9b9285"); glyph(c[0], c[1], "#ece2d4"); }
            else { glyph(c[0] + 0.01 * h, c[1] + 0.01 * h, "#5c0810"); glyph(c[0], c[1], "#a3101c", "#ece2d4"); }
          });
          ctx.restore();
        }
        } else {
          /* Velindra */
          const Mh = (lx, ly, w) => { const q = M(lx, ly); if (typeof w === "number" && w) { q[0] += sgn(q[0] - x) * hs * w; q[1] -= hemLift * w; } return q; };
          /* her shade marks 1-7 move against the cloth, so they are clipped to the cloak: no shade shows past the edge */
          warlockMarks(ctx, Mf ? Mf.base : look.marks.slice(0, 1), Mf || Mh, h, style, xsL, side);
          ctx.save(); traceCloak(); ctx.clip();
          warlockMarks(ctx, Mf ? Mf.inner : look.marks.slice(1, 8), Mf || Mh, h, style, xsL, side);
          ctx.restore();
          warlockMarks(ctx, Mf ? Mf.crown : look.marks.slice(8), Mf || Mh, h, style, xsL, side);
        if (look.parts) warlockMarks(ctx, pose === "cast" ? look.parts.cast : look.parts.stand, Mf || Mh, h, style, xsL, side);
        if (Mf && F.velMove === "pulse" && wm.cast > 0.02) {
          /* velMove 'pulse', the bloom: the hem opens like a bell on a dark underside wedge; four steel spider legs (femur, shin, needle) root at the lifted low point, the front two reaching forward, the back two splayed for balance; tips stay under the shoulders */
          const B = wm.cast * ev, R = [-0.128, 0.1195], legs = [], wk = clamp(B * 3, 0, 1), cw = 0.97 * clamp(B * 1.5, 0, 1);
          const Ra = Mf.rig ? Mf.rig.P : R, rm = Mf(Ra[0], Ra[1]), r0 = M(R[0], R[1]);
          const Ml = (lx, ly) => { const q = M(lx, ly); return [q[0] + rm[0] - r0[0] + f * wm.wl * 0.035 * h * clamp(Math.hypot(lx - R[0], ly - R[1]) / 0.6, 0, 1) * B, q[1] + rm[1] - r0[1]]; };
          warlockMarks(ctx, [["deep", [[-0.244, 0.3743], [-0.192, 0.2983], [-0.128, 0.1195], [-0.004, 0.2447], [0.05, 0.3699]].map((p) => [Ra[0] + (p[0] - R[0]) * cw, Ra[1] + (p[1] - R[1]) * cw])]], Mf, h, style, xsL, side);
          const seg = (p, q, w0, w1) => {
            const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, s = (dy * 0.5 + dx * 0.8) / l >= 0 ? 1 : -1, nx = -dy / l * s, ny = dx / l * s;
            legs.push(["#aab0c4", [[p[0] + nx * w0, p[1] + ny * w0], [q[0] + nx * w1, q[1] + ny * w1], q, p]]);
            legs.push(["#5d6379", [p, q, [q[0] - nx * w1, q[1] - ny * w1], [p[0] - nx * w0, p[1] - ny * w0]]]);
          };
          /* knee, ankle and needle tip, relative to the low point, back legs first */
          /* vel-anim-7c: each leg runs on its own stagger (front pair first: list order 2, 3, 0, 1) and each joint on its own spring (2.2 Hz, zeta 0.3; ankle 0.04 s and tip 0.08 s behind), so the leg unfolds knee, ankle, tip and overshoots a little */
          const fresh = !wm.lg, lg = wm.lg || (wm.lg =[0, 1, 2, 3].map(() => ({ j: [{ x: 0, v: 0 }, { x: 0, v: 0 }, { x: 0, v: 0 }], h: [] }))), dtL = wm.tL === undefined ? 0 : G.t - wm.tL, DL = [0, 0.04, 0.08], lw = 2 * Math.PI * 1.2, reset = fresh || dtL < 0 || dtL > 0.1;
          wm.tL = G.t;
          /* closing only: the reach shrinks with the width and is gone just before it, so the legs draw into the hem instead of thinning to long whiskers; rate-limited, so a pose change never jumps */
          const lkT = pose === "cast" ? 1 : clamp((clamp(wm.cast * 3, 0, 1) - 0.15) / 0.85, 0, 1), lk = wm.lk = reset ? lkT : wm.lk + clamp(lkT - wm.lk, -8 * dtL, 8 * dtL);
          const KO = [2, 3, 0, 1], dbgL = [], lkv = lk * ev;
          lg.forEach((L, k) => {
            const hv = o.hitT >= 0 && o.hitT - 0.04 * k < 0.15 && o.hitT - 0.04 * k >= 0 ? 0.12 : 0, bk = clamp((wm.cu - 0.10 * k) / 0.70, 0, 1) + hv + (wm.hold || 0) * 0.0075 * Math.sin(2 * Math.PI * G.t / 2.1);
            if (reset) { L.h.length = 0; L.j.forEach((s) => { s.x = bk; s.v = 0; }); }
            if (!L.h.length || G.t > L.h[L.h.length - 1].t) L.h.push({ t: G.t, b: bk });
            while (L.h.length > 2 && L.h[1].t < G.t - 0.1) L.h.shift();
            const at = (td) => { let i = L.h.length - 1; while (i > 0 && L.h[i].t > td) i--; return L.h[i].b; };
            const n2 = Math.max(1, Math.ceil(dtL * 120)), d2 = dtL / n2;
            L.j.forEach((s, j) => { const tg = at(G.t - DL[j]); for (let i = 0; dtL > 0 && i < n2; i++) { s.v += (lw * lw * (tg - s.x) - 2 * 0.85 * lw * s.v) * d2; s.x += s.v * d2; } });
            dbgL[k] = L.j.map((s) => s.x * lkv);
          });
          if (F.velWant && F.velDbg) F.velDbg.legs = dbgL;
          [[[-0.21, 0.19], [-0.37, 0.03], [-0.41, -0.15]], [[0.19, 0.13], [0.35, 0.0], [0.41, -0.17]], [[0.17, 0.23], [0.55, 0.29], [0.81, 0.39]], [[0.31, 0.33], [0.69, 0.42], [0.93, 0.55]]].forEach((g, gi) => {
            const jv = lg[KO.indexOf(gi)].j, bK = jv[0].x * lkv, bA = jv[1].x * lkv, bT = jv[2].x * lkv;
            const K = [R[0] + g[0][0] * bK, R[1] + g[0][1] * bK], A = [R[0] + g[1][0] * bA, R[1] + g[1][1] * bA], T = [R[0] + g[2][0] * bT, R[1] + g[2][1] * bT];
            seg(R, K, 0.034 * wk, 0.028 * wk); seg(K, A, 0.028 * wk, 0.019 * wk); seg(A, T, 0.016 * wk, 0);
            legs.push(["#18141f", { c: [K[0], K[1], 0.03 * wk] }], ["#18141f", { c: [A[0], A[1], 0.022 * wk] }]);
          });
          warlockMarks(ctx, legs, Ml, h, style, xsL, side);
        }
        }
        /* Cadmus's cloak is open down the front: one void wedge over the robe and its marks, under the arm */
        if (look.arm) {
          /* the cloak's front edges meet in one thin dark line from the chin down to y 0.885; below that the arm, where the
             forearm leaves, parts them like a real cloak: the staff-side edge runs taut and straight to the top of the forearm's root, the cloth
             rests on the arm and hangs from its underside nearly plumb to the hem notch, so the opening stays open from the arm down to the hem
             (its foot is the hem itself); the other edge stays on its line. Straight edges, never a lens; the staff-side panel's edge runs on sR */
          const sL = [[0.03, 1.06], [0.0275, 0.87], [0.0225, 0.66], [0.0215, 0.585], [0.02, 0.55], [0.0195, 0.52], [0.0185, 0.4], [0.015, 0.0295, 0.686]];
          const sw = (p) => {
            const q = [p[0] + bow(p[1]), p[1]]; if (p[2]) q[2] = p[2];
            /* in a turn the slit crosses to its mirrored place, each height by its own middle */
            if (tn) q[0] += f * tn.sw * smo((0.5 - p[1]) / 0.4) - (1 - tq(p[1])) * ((at(sR, p[1]) + at(sL, p[1])) / 2 + bow(p[1]));
            return q;
          };
          /* in a turn the wedge is clipped to the cloak, so its foot does not hang below the levelled hem */
          if (tn) { ctx.save(); traceCloak(); ctx.clip(); }
          fillPoly(ctx, dens(sR.concat(sL.slice().reverse())).map((p) => { const b = sw(p); return Mh(b[0], b[1], b[2]); }), "rgba(8,10,12,1)");
          if (tn) ctx.restore();
          /* r14o: the staff-side edge from y 1.0 to 0.6 through the same bow and Mh, for the arm's clip */
          slitEdge = [1.0, 0.94, 0.885, 0.83, 0.775, 0.7, 0.65, 0.6].map((ly) => { const b = sw([at(sR, ly), ly]); return Mh(b[0], b[1]); });
        }
      } else {
      const hdx = x + f * 0.045 * h, hdy = yy - 0.83 * h;
      flatGlow(ctx, hdx, hdy, 0.10 * h, style.glow, 0.35);
      ctx.beginPath(); ctx.ellipse(hdx, hdy, 0.065 * h, 0.085 * h, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(8,10,12,1)"; ctx.fill();
      circle(ctx, x + f * 0.03 * h - 0.02 * h, yy - 0.84 * h, 0.012 * h, style.core);
      circle(ctx, x + f * 0.03 * h + 0.02 * h, yy - 0.84 * h, 0.012 * h, style.core);
      }

      let baseX, baseY, tipX, tipY;
      const partsOn = !!(look && look.parts);
      const cad = !!(look && look.arm); /* Cadmus: no staff; the tip point is his lead palm */
      if (cad) {
        [tipX, tipY] = Marm(armJ.hd[0], armJ.hd[1]); baseX = tipX; baseY = tipY;
      } else if (partsOn) {
        [tipX, tipY] = M(...look.parts.tip[pose === "cast" ? "cast" : "stand"]);
      } else if (look && look.flow) {
        baseX = baseY = tipX = tipY = 0; /* no staff */
      } else if (pose === "cast") {
        baseX = x + f * 0.16 * sx * h; baseY = yy - 0.30 * h;
        tipX = x + f * 0.42 * sx * h; tipY = yy - 1.05 * sy * h;
        if (o.reach) {
          /* the staff turns about its foot */
          const len = Math.hypot(tipX - baseX, tipY - baseY);
          const dx = o.reach.x - baseX, dy = o.reach.y - baseY, dl = Math.hypot(dx, dy) || 1;
          tipX = baseX + dx / dl * len; tipY = baseY + dy / dl * len;
        }
      } else {
        baseX = x + f * (look ? look.staff.x0 : 0.20) * sx * h; baseY = yy;
        const rawX = x + f * (look ? look.staff.x1 : 0.27) * sx * h, rawY = yy - (look ? look.staff.top : 0.98) * sy * h;
        const sway = (3 * Math.PI / 180) * clamp(hs / (0.035 * h), -1, 1); /* follows the hem swing */
        const dx = rawX - baseX, dy = rawY - baseY;
        tipX = baseX + dx * Math.cos(sway) - dy * Math.sin(sway);
        tipY = baseY + dx * Math.sin(sway) + dy * Math.cos(sway);
      }
      /* a look with staff.none (Aelius r7) holds no staff: the gem point sits at his clasped hands in every pose */
      const noStaff = !cad && !!(look && look.staff && look.staff.none);
      if (noStaff) { baseX = tipX = x + f * look.staff.x1 * sx * h; baseY = tipY = yy - look.staff.top * sy * h; if (look.wind) { tipX += f * 0.08 * wm.ae * h; tipY -= 0.02 * wm.ae * h; } }
      if (partsOn || cad) {
        /* parts, no staff */
      } else if (noStaff) {
        /* nothing to draw */
      } else if (look && look.noStaff) {
        /* no shaft: the tip point is still returned */
      } else if (style.gnarl || style.claw) {
        /* gnarled wood: wobbling edges of uneven width, a few knots */
        const sl = Math.hypot(tipX - baseX, tipY - baseY) || 1;
        const ux = (tipX - baseX) / sl, uy = (tipY - baseY) / sl, nx = -uy, ny = ux;
        const L = [], R = [];
        for (let i = 0; i <= 8; i++) {
          const t = i / 8, w = (0.013 + 0.007 * Math.sin(i * 2.1 + 1) + 0.011 * (i === 2 || i === 4 || i === 6)) * h;
          const c = 0.016 * h * Math.sin(i * 1.7) * (1 - 0.5 * t);
          const px = baseX + (tipX - baseX) * t + nx * c, py = baseY + (tipY - baseY) * t + ny * c;
          L.push([px + nx * w, py + ny * w]); R.push([px - nx * w, py - ny * w]);
        }
        fillPoly(ctx, L.concat(R.slice().reverse()), "#3a281c");
        if (look) {
          /* hard light: the half between the centre line and the lit side */
          const Cc = L.map((p, i) => [(p[0] + R[i][0]) / 2, (p[1] + R[i][1]) / 2]);
          fillPoly(ctx, Cc.concat(R.slice().reverse()), "#5e4230");
        }
        [1.5, 3.2, 4.6, 5.5, 7].forEach((i) => {
          const t = i / 8, c = 0.016 * h * Math.sin(i * 1.7) * (1 - 0.5 * t);
          const px = baseX + (tipX - baseX) * t + nx * c, py = baseY + (tipY - baseY) * t + ny * c;
          const q = 0.012 * h, r = 0.006 * h;
          fillPoly(ctx, [[px - nx * q - ux * r, py - ny * q - uy * r], [px + nx * 0.3 * q + ux * r, py + ny * 0.3 * q + uy * r],
            [px + nx * 0.3 * q + ux * r * 1.8, py + ny * 0.3 * q + uy * r * 1.8], [px - nx * q, py - ny * q]], "#24170f");
        });
      } else if (look) {
        /* hard shaft: a lit strip on the -n side, a shade strip on the +n side */
        const sl = Math.hypot(tipX - baseX, tipY - baseY) || 1;
        const ux = (tipX - baseX) / sl, uy = (tipY - baseY) / sl, nx = -uy, ny = ux;
        const Pt = (lat, fwd) => [tipX + nx * lat * h + ux * fwd * h, tipY + ny * lat * h + uy * fwd * h];
        const B = (lat) => [baseX + nx * lat * h, baseY + ny * lat * h];
        const W = 0.016;
        fillPoly(ctx, [B(-W), Pt(-W * 0.8, -0.02), Pt(0, -0.02), B(0)], "#6b4f3a");
        fillPoly(ctx, [B(0), Pt(0, -0.02), Pt(W * 0.8, -0.02), B(W)], "#2a2320");
      } else {
      ctx.save();
      ctx.strokeStyle = "#2a2320"; ctx.lineWidth = 0.03 * h; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(baseX, baseY); ctx.lineTo(tipX, tipY); ctx.stroke();
      ctx.restore();
      }
      if (cad && eF > 0.02) {
        /* Cadmus casts with a bare void arm out of the slit: no sleeve, no staff. Local coords through Marm (handles facing and the cloth's offset at the root) */
        const V = "rgba(8,10,12,1)";
        const M = Marm;
        /* a limb along a bent path: width w0 at the first point to w1 at the last, offsets along each point's normal */
        const limb = (pts, w0, w1) => {
          const L = [], R = [];
          pts.forEach((p, i) => {
            const a0 = pts[Math.max(0, i - 1)], a1 = pts[Math.min(pts.length - 1, i + 1)];
            const dx = a1[0] - a0[0], dy = a1[1] - a0[1], d = Math.hypot(dx, dy) || 1, w = w0 + (w1 - w0) * i / (pts.length - 1);
            L.push(M(p[0] - dy / d * w, p[1] + dx / d * w)); R.push(M(p[0] + dy / d * w, p[1] - dx / d * w));
          });
          fillPoly(ctx, L.concat(R.reverse()), V);
        };
        const talon = (p, ang, len, col) => {
          const c = Math.cos(ang), s = Math.sin(ang), k = 0.006;
          fillPoly(ctx, [M(p[0] - s * k, p[1] + c * k), M(p[0] + c * len * 0.6 - s * k * 0.5 + s * len * 0.1, p[1] + s * len * 0.6 + c * k * 0.5), M(p[0] + c * len, p[1] + s * len), M(p[0] + s * k, p[1] - c * k)], col);
        };
        const A = armJ, ca = Math.cos(A.a2), sa = Math.sin(A.a2);
        /* only what is past the slit's staff-side edge shows: the shoulder and elbow stay inside the cloak */
        ctx.save(); ctx.beginPath();
        /* r14o: the left side follows the void's own staff-side edge (slitEdge, drawn through Mh with the bow) */
        slitEdge.concat([M(0.7, 0.6), M(0.7, 1.0)]).forEach((q, i) => { if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); });
        ctx.closePath(); ctx.clip();
        limb([A.S0, A.el], 0.02, 0.018);
        limb([A.el, A.wr], 0.018, 0.012);
        fillPoly(ctx, [M(A.wr[0] - sa * 0.016, A.wr[1] + ca * 0.016), M(A.hd[0] - sa * 0.012, A.hd[1] + ca * 0.012), M(A.hd[0] + sa * 0.012, A.hd[1] - ca * 0.012), M(A.wr[0] + sa * 0.016, A.wr[1] - ca * 0.016)], V);
        /* three bone talons of fixed length: they open by turning about the fist (spring open on the overshoot), fold back first on retract */
        [-1, 0, 1].forEach((da) => talon([A.hd[0] - sa * da * 0.012, A.hd[1] + ca * da * 0.012], A.a2 + da * 0.4 * op + (1 - op) * (-1.6 + da * 0.15), 0.07, "#e2c79c"));
        ctx.restore();
        /* one arm only (owner 2026-12-18, r12): the other stays inside the cloak */
      }

      if (lookC && h >= 120) {
        const hx = cast ? 0.177 : 0.225;
        fillPoly(ctx, [[hx - 0.03, 0.38], [hx + 0.03, 0.37], [hx + 0.035, 0.32], [hx - 0.02, 0.31]].map((p) => M(p[0], p[1])), "#4a3a30");
      }
      if (drawD2) drawD2();
      const glowC = lookD ? "255,138,42" : style.glow;
      gx = tipX; gy = tipY;
      if (Mf) { const gp = (turn ? Mf.copy(order[1]) : Mf)(0.05 - (tn && look.flow ? (1 - tq(1.17)) * 0.05 : 0), 1.17); gx = gp[0]; gy = gp[1]; faceT = tilt * fe05; } /* her beams start at the middle of her dark face */
      if (pose !== "dead" && !look) {
        flatGlow(ctx, gx, gy, pose === "cast" ? 0.22 * h : 0.16 * h, glowC, pose === "cast" ? 1 : 0.8);
      }
      if (look && !partsOn && !cad) warlockHead(ctx, look.head, baseX, baseY, tipX, tipY, h);
      if (style.gnarl && !partsOn && !cad) {
        /* wooden talons curling round the gem, over the glow */
        const sl = Math.hypot(tipX - baseX, tipY - baseY) || 1;
        const ux = (tipX - baseX) / sl, uy = (tipY - baseY) / sl, nx = -uy, ny = ux;
        [[-1, 1], [-0.45, 0.8], [0.45, 0.8], [1, 1]].forEach((d) => {
          const s = d[0], k = d[1];
          const P = (lat, fwd) => [tipX + nx * lat * h + ux * fwd * h, tipY + ny * lat * h + uy * fwd * h];
          const bx = -0.11, w = 0.014;
          fillPoly(ctx, [
            P(s * w, bx), P(s * 0.075 * k, -0.04), P(s * 0.06 * k, 0.04), P(s * 0.025, 0.115 * k),
            P(s * 0.045 * k, 0.03), P(s * 0.05 * k, -0.035), P(-s * w, bx),
          ], "#3a281c");
        });
      }
      if (style.claw && !partsOn && !cad) {
        /* a small claw: three short curled tines gripping the gem */
        const sl = Math.hypot(tipX - baseX, tipY - baseY) || 1;
        const ux = (tipX - baseX) / sl, uy = (tipY - baseY) / sl, nx = -uy, ny = ux;
        const P = (lat, fwd) => [tipX + nx * lat * h + ux * fwd * h, tipY + ny * lat * h + uy * fwd * h];
        [-1, 1].forEach((s) => {
          fillPoly(ctx, [P(s * 0.012, -0.075), P(s * 0.066, -0.02), P(s * 0.064, 0.035), P(s * 0.032, 0.075),
            P(s * 0.044, 0.028), P(s * 0.044, -0.012), P(-s * 0.002, -0.06)], "#3a281c");
        });
        fillPoly(ctx, [P(-0.012, -0.05), P(0.012, -0.05), P(0.014, 0.05), P(0.04, 0.095), P(-0.004, 0.08), P(-0.014, 0.04)], "#3a281c");
      }
      if (lookD) {
        circle(ctx, gx, gy, 0.045 * h, "#ff8a2a");
        circle(ctx, gx - 0.012 * h, gy - 0.012 * h, 0.016 * h, "#ffe2be");
        ctx.save(); ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = Math.max(1, 0.008 * h); ctx.lineCap = "round";
        [[0.075, 3.6, 4.9], [0.1, 5.3, 6.1]].forEach((r) => { ctx.beginPath(); ctx.arc(gx, gy, r[0] * h, r[1], r[2]); ctx.stroke(); });
        ctx.restore();
      } else if (cad) {
        /* Cadmus: the old gem flare, at the lead palm, only once the arm is out (inside the cloak its rays read as pale specks) */
        const fv = clamp((eF - 0.7) / 0.3, 0, 1);
        if (fv > 0.05) {
          flatGlow(ctx, gx, gy, 0.12 * fv * h, style.glow, 0.9 * fv);
          [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach((d) => {
            const r = (0.03 + 0.07 * fv) * h, q = 0.008 * h;
            fillPoly(ctx, [[gx + d[0] * 0.03 * fv * h + d[1] * q, gy + d[1] * 0.03 * fv * h + d[0] * q], [gx + d[0] * r, gy + d[1] * r],
              [gx + d[0] * 0.03 * fv * h - d[1] * q, gy + d[1] * 0.03 * fv * h - d[0] * q]], style.core);
          });
        }
      } else if (partsOn) {
        /* no crystal */
      } else if (look && look.noStaff) {
        /* no gem */
      } else if (look && look.staff && look.staff.none) {
        /* Aelius: the palm flame is his only light, no crystal or shards */
      } else if (look) {
        /* hard crystal: lit rhombus, core on its two lit-side triangles; casting adds four hard shards behind it */
        const sl = Math.hypot(tipX - baseX, tipY - baseY) || 1;
        const ux = (tipX - baseX) / sl, uy = (tipY - baseY) / sl, nx = -uy, ny = ux;
        const P = (lat, fwd) => [tipX + nx * lat * h + ux * fwd * h, tipY + ny * lat * h + uy * fwd * h];
        const k = 1 + 0.35 * hot;
        const top = P(0, 0.075 * k), lft = P(-0.034 * k, 0), rgt = P(0.034 * k, 0), bot = P(0, -0.04 * k), mid = P(0, 0);
        if (hot > 0.05) {
          [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach((d) => {
            const r = 0.07 + 0.09 * hot;
            fillPoly(ctx, [P(d[0] * 0.07 + d[1] * 0.012, d[1] * 0.07 + d[0] * 0.012), P(d[0] * r, d[1] * r),
              P(d[0] * 0.07 - d[1] * 0.012, d[1] * 0.07 - d[0] * 0.012)], style.core);
          });
        }
        fillPoly(ctx, [top, lft, bot, rgt], style.lit);
        fillPoly(ctx, [top, lft, mid], style.core);
        fillPoly(ctx, [lft, bot, mid], style.core);
      } else circle(ctx, gx, gy, 0.045 * h, style.core);
    });
    ctx.restore();
    if (faceT) {   /* the face leans with the body: the point handed to the beams leans too */
      const dx = gx - x, dy = gy - y, cs = Math.cos(faceT), sn = Math.sin(faceT);
      gx = x + dx * cs - dy * sn; gy = y + dx * sn + dy * cs;
      if (px) { const qx = px - x, qy = py - y; px = x + qx * cs - qy * sn; py = y + qx * sn + qy * cs; }
    }
    const res = { gx, gy, reach: cadX ? clamp((eF - 0.3) / 0.7, 0, 1) : rc }; /* reach: Cadmus's eased arm, 0 inside to 1 out (the saga fades his bolts with it) */
    if (look && look.flow) res.open = F.velMove === "pulse" ? clamp(wm.cast, 0, 1) * ev : 1;
    if (seals) res.seals = seals;
    if (look && look.wind) wm.pm = px ? (px - x) / h : 0;   /* aelDump's palm x, known only once the hands are drawn */
    res.px = px; res.py = py; res.ae = wm.fe || 0; res.fe = turn ? aelE(wm, 0.56) : f;
    return res;
  };
  /* ---- troops: tiny soldiers drawn by the dozen, no glow ---- */
  F.drawTroop = function drawTroop(ctx, x, y, s, rgb, o) {
    o = o || {};
    let a = o.a ?? 1;
    const f = o.face || 1, ph = o.ph || 0;
    const walk = o.walk || 0;
    let thrust = o.thrust || 0;
    const lunge = o.lunge || 0;
    const pose = o.pose || "march";
    const down = o.down ?? 1;
    if (pose === "dead") a *= 0.55;
    else if (pose === "fight") { x += f * 0.25 * s * lunge; thrust = lunge; }
    if (a < 0.01) return;
    const fill = "rgba(" + rgb + "," + a + ")";
    ctx.save();
    withTilt(ctx, x, y, pose === "dead" ? f * (Math.PI / 2) * down : 0, () => {
      circle(ctx, x, y - 0.86 * s, 0.15 * s, fill);
      ctx.fillStyle = fill;
      ctx.fillRect(x - 0.15 * s, y - 0.72 * s, 0.30 * s, 0.36 * s);

      ctx.strokeStyle = fill; ctx.lineWidth = 0.09 * s;
      ctx.beginPath();
      ctx.moveTo(x, y - 0.36 * s); ctx.lineTo(x + f * 0.16 * s * Math.sin(walk), y);
      ctx.moveTo(x, y - 0.36 * s); ctx.lineTo(x - f * 0.16 * s * Math.sin(walk), y);
      ctx.stroke();

      if (pose !== "dead") {
        const spBase = [x + f * 0.14 * s, y - 0.20 * s];
        const spEnd = [x + f * (0.26 * s + 0.18 * s * thrust), y - 1.15 * s];
        ctx.strokeStyle = fill; ctx.lineWidth = Math.max(1, 0.06 * s);
        ctx.beginPath(); ctx.moveTo(spBase[0], spBase[1]); ctx.lineTo(spEnd[0], spEnd[1]); ctx.stroke();
        const dx = spEnd[0] - spBase[0], dy = spEnd[1] - spBase[1], len = Math.hypot(dx, dy) || 1;
        const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
        fillPoly(ctx, [
          [spEnd[0] - nx * 0.06 * s, spEnd[1] - ny * 0.06 * s],
          [spEnd[0] + nx * 0.06 * s, spEnd[1] + ny * 0.06 * s],
          [spEnd[0] + ux * 0.12 * s, spEnd[1] + uy * 0.12 * s],
        ], fill);
      }

      if (o.shield) {
        circle(ctx, x + f * 0.14 * s, y - 0.52 * s, 0.13 * s, "rgba(" + rgb + "," + (a * 0.55) + ")");
      }

      if (pose !== "dead" && o.banner) {
        const top = [x - f * 0.20 * s, y - 1.7 * s];
        fillPoly(ctx, quad(x - f * 0.20 * s, y, top[0], top[1], 0.06 * s), fill);
        const wv = 0.06 * s * Math.sin(G.t * 4 + ph);
        fillPoly(ctx, [
          top,
          [top[0] + f * 0.55 * s, top[1] + 0.08 * s + wv],
          [top[0] + f * 0.50 * s, top[1] + 0.38 * s + wv],
          [top[0], top[1] + 0.32 * s],
        ], fill);
      }
    });
    ctx.restore();
  };

  /* ---- a plain mortal: pale, unlit, no crown or glow ---- */
  F.drawMortal = function drawMortal(ctx, x, y, h, o) {
    o = o || {};
    const a = o.a ?? 1, f = o.face || 1, tilt = o.tilt || 0;
    if (a < 0.01) return;
    const walk = o.walk || 0;
    const LIT = o.lit || "#c9c4b8", SHADE = o.shade || "#8a857c";
    ctx.save();
    ctx.globalAlpha = a;
    const kneel = o.kneel || 0;
    if (kneel > 0) {
      /* kneeling pose from joint angles (0 standing .. 1 kneeling): thigh and shin angles
         from straight down, hips found from the planted near foot, torso pitched from the
         hip, head bowed from the neck. o.bow / o.push / o.dip / o.armSwing / o.breath let
         the caller time the head, the hand on the knee, the settle, the far arm and the breath */
      const k = Math.min(kneel, 1), L = 0.225 * h;
      const bow = o.bow ?? k, push = o.push ?? k, sw = o.armSwing || 0;
      const dip = o.dip || 0, s = dip > 0 ? Math.acos(1 - dip / 0.45) : 0;
      const tn = 1.67 * k + s, sn = -s, tf = 0.451 * k + s, sf = -1.5708 * k - s;
      const hx = x - f * L * (Math.sin(tn) + Math.sin(sn)), hy = y - L * (Math.cos(tn) + Math.cos(sn));
      const p = 0.35 * k + (o.breath || 0), sp = Math.sin(p), cp = Math.cos(p), T = 0.35 * h;
      const mx = hx + f * sp * T, my = hy - cp * T;
      const ha = p + 0.3 * bow;
      litShade(ctx, () => {
        ctx.beginPath();
        ctx.arc(mx + f * Math.sin(ha) * 0.10 * h, my - Math.cos(ha) * 0.10 * h, 0.09 * h, 0, Math.PI * 2);
        ctx.moveTo(mx - 0.11 * h * cp, my - 0.11 * h * f * sp);
        ctx.lineTo(mx + 0.11 * h * cp, my + 0.11 * h * f * sp);
        ctx.lineTo(hx + 0.08 * h, hy); ctx.lineTo(hx - 0.08 * h, hy);
        ctx.closePath();
      }, (hx + mx) / 2 - 0.03 * h, LIT, SHADE);

      /* butt ends and mitred joins stay on or above the ground line; at k 0 the legs converge to x exactly as the standing mortal's do */
      ctx.strokeStyle = SHADE; ctx.lineWidth = 0.06 * h; ctx.lineJoin = "miter"; ctx.lineCap = "butt";
      const nx = hx + f * 0.04 * h, fx = hx - f * 0.04 * h, cv = 0.02 * h * (1 - k);
      const nkx = nx + f * L * Math.sin(tn) - f * cv, nky = hy + L * Math.cos(tn);
      const fkx = fx + f * L * Math.sin(tf) + f * cv, fky = Math.min(hy + L * Math.cos(tf), y - 0.03 * h);
      ctx.beginPath();
      ctx.moveTo(fx, hy); ctx.lineTo(fkx, fky);
      ctx.lineTo(fkx + f * L * Math.sin(sf) + f * cv, Math.min(fky + L * Math.cos(sf), y - 0.03 * h * Math.sin(1.5708 * k)));
      ctx.moveTo(nx, hy); ctx.lineTo(nkx, nky);
      const nax = nkx + f * L * Math.sin(sn) - f * cv, nay = nky + L * Math.cos(sn) - 0.03 * h * Math.sin(s);
      ctx.lineTo(nax, nay);
      ctx.moveTo(nax, nay - 0.03 * h); ctx.lineTo(nax + f * 0.06 * h * k, nay - 0.03 * h);
      ctx.stroke();

      /* arms: near hand mixes from hanging to the near knee by push (reach capped at the arm's length), far arm hangs and swings by sw */
      ctx.lineWidth = 0.05 * h; ctx.lineCap = "butt";
      const A = 0.35 * h, nsx = mx + f * 0.11 * h * cp, nsy = my + 0.11 * h * sp;
      let hdx = mix(nsx, nkx, push) - nsx, hdy = mix(nsy + A, nky, push) - nsy;
      const hl = Math.hypot(hdx, hdy);
      if (hl > A) { hdx *= A / hl; hdy *= A / hl; }
      const fsx = mx - f * 0.11 * h * cp, fsy = my - 0.11 * h * sp;
      ctx.beginPath();
      ctx.moveTo(nsx, nsy); ctx.lineTo(nsx + hdx, nsy + hdy);
      ctx.moveTo(fsx, fsy); ctx.lineTo(fsx + f * Math.sin(sw) * A, fsy + Math.cos(sw) * A);
      ctx.stroke();
      ctx.restore();
      return;
    }
    withTilt(ctx, x, y, tilt * f, () => {
      litShade(ctx, () => {
        ctx.beginPath();
        ctx.arc(x, y - 0.90 * h, 0.09 * h, 0, Math.PI * 2);
        tracePoly(ctx, [
          [x - 0.11 * h, y - 0.80 * h], [x + 0.11 * h, y - 0.80 * h],
          [x + 0.08 * h, y - 0.45 * h], [x - 0.08 * h, y - 0.45 * h],
        ]);
      }, x - 0.03 * h, LIT, SHADE);

      const swing = f * 0.12 * h * Math.sin(walk);
      fillPoly(ctx, quad(x - 0.04 * h, y - 0.45 * h, x - swing, y, 0.06 * h), SHADE);
      fillPoly(ctx, quad(x + 0.04 * h, y - 0.45 * h, x + swing, y, 0.06 * h), SHADE);

      ctx.strokeStyle = SHADE; ctx.lineWidth = 0.05 * h;
      ctx.beginPath();
      ctx.moveTo(x - 0.11 * h, y - 0.80 * h); ctx.lineTo(x - 0.11 * h + swing, y - 0.45 * h);
      ctx.moveTo(x + 0.11 * h, y - 0.80 * h); ctx.lineTo(x + 0.11 * h - swing, y - 0.45 * h);
      ctx.stroke();
    });
    ctx.restore();
  };
})(window.GenFig);

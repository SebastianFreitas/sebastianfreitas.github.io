/* genesis-flight.js — each warlock's own way of flying in the fall beat's
   ring fight. Mordrial floats (a long wraith tail of robe), Cadmus walks on
   air (burning footprints), Aelius has feathered wings, Velindra an iron
   demon engine with red-lightning rocket jets. Every part takes
   o = { x, y(foot), h, f(face), a(the warlock's alpha), fl(0..1 flight), t },
   draws behind the body (call it before drawWarlock), and is scaled by
   a * fl so nothing shows on the ground. Deterministic: no Math.random. */
window.GenFlight = (function () {
  const { fillPoly, shadedPoly } = GenFig;
  const { flatGlow, mixHex } = GenPaint;
  const TAU = Math.PI * 2, DEG = Math.PI / 180;
  const mix = (a, b, u) => a + (b - a) * u;
  const clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }

  /* ---- Mordrial: the robe runs on into a long wraith tail that streams back ---- */
  function mordrialBack(ctx, o) {
    const { x, y, h, f } = o, k = o.a * o.fl;
    if (k < 0.01) return;
    ctx.save(); ctx.globalAlpha = k;
    /* one sharp straight-sided cloth point swept back like the cape's: root, tip,
       a stiff flutter on t; its length is cut so the tip stays above the ground line */
    const room = o.ground === undefined ? Infinity : o.ground - 2 - (y - 0.05 * h);
    const point = (x0, w0, len, back, ph, cl, cs) => {
      const sw = 0.012 * h * Math.sin(o.t * 2.6 + ph);
      const d = Math.max(0, Math.min(len * h, room)), s = d / (len * h || 1);
      const tip = [x0 - f * back * h * s + sw, y - 0.05 * h + d];
      const w = w0 * h;
      const A = [x0 - w, y - 0.05 * h], B = [x0 + w, y - 0.05 * h];
      fillPoly(ctx, [A, tip, B], cl);
      fillPoly(ctx, [[x0, A[1]], tip, B], cs);
    };
    point(x + 0.14 * h, 0.085, 0.52, 0.40, 2.4, "#5c0810", "#5c0810");
    point(x, 0.226, 0.78, 0.46, 0, "#ece2d4", "#a3101c");
    point(x - 0.15 * h, 0.08, 0.44, 0.30, 1.3, "#c4b7a8", "#c4b7a8");
    ctx.restore();
  }

  /* ---- Cadmus: a burning footprint, age in seconds (1.4 s life) ---- */
  function cadmusPrint(ctx, px, py, h, a, age) {
    const k = 1 - age / 1.4;
    if (k <= 0.01) return;
    const hot = clamp01(1 - age / 0.45), sc = 0.3 + 0.7 * k;
    ctx.save(); ctx.globalAlpha = a * Math.min(1, k * 1.8);
    flatGlow(ctx, px, py - 0.1 * h, (0.2 + 0.14 * hot) * h, "255,120,40", 0.6 + 0.4 * hot);
    const st = Math.floor(age * 12);
    const tongue = (ox, th, w, sway, col) => fillPoly(ctx, [
      [px + ox - w, py], [px + ox - w * 0.75, py - th * 0.45], [px + ox + sway, py - th],
      [px + ox + w * 0.55, py - th * 0.4], [px + ox + w, py]], col);
    const cols = ["#b8340c", "#f47a1c", "#ffd9a0"], hs = [1, 0.66, 0.36], ws = [1, 0.68, 0.36];
    for (let l = 0; l < 3; l++) {
      for (let i = 0; i < 5; i++) {
        const r = hash(st * 7 + i * 3 + 1), r2 = hash(st * 5 + i + 9);
        const th = (0.3 + 0.24 * r) * h * sc * (1 - 0.2 * Math.abs(i - 2)) * hs[l];
        tongue((i - 2) * 0.058 * h * sc, th, 0.05 * h * sc * ws[l], (r2 - 0.5) * 0.09 * h * sc, cols[l]);
      }
    }
    /* the sole: a flat hot slab under the flames */
    const rx = 0.17 * h * sc, ry = 0.03 * h * sc;
    ctx.fillStyle = "#f47a1c"; ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = "#ffe9c4"; ctx.beginPath(); ctx.ellipse(px, py, rx * 0.66, ry * 0.55, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }

  /* ---- Aelius: feathered wings, an arm of three bones with rows of blade feathers ---- */
  const PRIM = [0.60, 0.71, 0.76, 0.74, 0.69, 0.64, 0.59, 0.55];
  function wing(ctx, sx, sy, S, side, q, q2, dim) {
    const tone = (c) => dim > 0 ? mixHex(c, "#2c3238", dim) : c;
    const F1 = tone("#dedacb"), F1s = tone("#b0ada0"), C1 = tone("#f1eee2"), C1s = tone("#cdc9ba"), R1 = tone("#fbf9f2"), R1s = tone("#e2dfd2");
    const P = (p) => [sx + side * p[0] * S, sy - p[1] * S];
    const dir = (a) => [Math.cos(a), Math.sin(a)];
    /* the arm: shoulder, elbow, wrist, hand tip; q raises it, q2 (lagging) swings the hand */
    const a1 = mix(8, 58, q) * DEG, a2 = mix(-6, 44, q) * DEG, a3 = mix(-34, 22, q2) * DEG;
    const Sh = [0, 0];
    const El = [0.25 * Math.cos(a1), 0.25 * Math.sin(a1)];
    const Wr = [El[0] + 0.36 * Math.cos(a2), El[1] + 0.36 * Math.sin(a2)];
    const Hd = [Wr[0] + 0.30 * Math.cos(a3), Wr[1] + 0.30 * Math.sin(a3)];
    const arm = [Hd, Wr, El, Sh], seg = [0.30, 0.36, 0.25], tot = 0.91;
    /* a point u along the arm, 0 at the hand tip, 1 at the shoulder */
    const at = (u) => {
      let d = u * tot;
      for (let i = 0; i < 3; i++) {
        if (d <= seg[i] || i === 2) { const v = clamp01(d / seg[i]); return [mix(arm[i][0], arm[i + 1][0], v), mix(arm[i][1], arm[i + 1][1], v)]; }
        d -= seg[i];
      }
    };
    /* the feather angle at u: along the hand at the tip, hanging down at the body */
    const pIn = a3 - 72 * DEG;
    const ang = (u) => u < 0.33 ? mix(a3 + 4 * DEG, pIn, u / 0.33) : mix(pIn, mix(-104, -92, q) * DEG, (u - 0.33) / 0.67);
    /* one blade feather, two flat tones split down its spine (the lit half faces left) */
    const blade = (r, a, L, w, bend, cl, cs) => {
      const d = dir(a), n = [-d[1], d[0]];
      const pt = (al, ac) => P([r[0] + d[0] * al * L + n[0] * ac, r[1] + d[1] * al * L + n[1] * ac]);
      const b = bend * L;
      const A = pt(0, w * 0.5), B = pt(0.55, b * 0.3 + w * 0.6), C = pt(0.86, b * 0.74 + w * 0.42), T = pt(1, b);
      const D = pt(0.82, b * 0.67 - w * 0.5), E = pt(0.55, b * 0.3 - w * 0.56), Fp = pt(0, -w * 0.5);
      const r0 = pt(0, 0), m1 = pt(0.55, b * 0.3);
      fillPoly(ctx, [A, B, C, T, D, E, Fp], side < 0 ? cl : cs);
      fillPoly(ctx, [r0, m1, T, D, E, Fp], side < 0 ? cs : cl);
    };
    /* flight feathers: the secondaries from the body out, then the primaries to the tip */
    for (let j = 8; j >= 0; j--) {
      const u = mix(0.36, 0.97, j / 8);
      blade(at(u), ang(u), mix(0.56, 0.27, j / 8), 0.112, -0.07, F1, F1s);
    }
    for (let j = 7; j >= 0; j--) {
      const u = 0.33 * j / 7;
      blade(at(u), ang(u), PRIM[j], 0.105, -0.10, F1, F1s);
    }
    /* the greater coverts, half as long, a tone lighter */
    for (let j = 12; j >= 0; j--) {
      const u = mix(0.03, 0.98, j / 12);
      blade(at(u), ang(u) + 3 * DEG, mix(0.30, 0.19, j / 12), 0.088, -0.06, C1, C1s);
    }
    /* the lesser coverts, a short pale row along the arm */
    for (let j = 10; j >= 0; j--) {
      const u = mix(0.06, 0.98, j / 10);
      blade(at(u), ang(u) + 6 * DEG, mix(0.15, 0.12, j / 10), 0.075, -0.04, R1, R1s);
    }
    /* the arm itself: a smooth pale ridge, thick at the shoulder, a point at the hand tip */
    const top = [], bot = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12, p = at(u), p2 = at(Math.min(1, u + 0.04)), p1 = at(Math.max(0, u - 0.04));
      const tx = p1[0] - p2[0], ty = p1[1] - p2[1], tl = Math.hypot(tx, ty) || 1;
      const nx = -ty / tl, ny = tx / tl, th = mix(0.012, 0.062, Math.pow(u, 0.7));
      top.push(P([p[0] + nx * th, p[1] + ny * th])); bot.push(P([p[0] - nx * th * 0.8, p[1] - ny * th * 0.8]));
    }
    fillPoly(ctx, top.concat(bot.reverse()), R1);
  }
  function aeliusBack(ctx, o) {
    const { x, y, h } = o, k = o.a * o.fl;
    if (k < 0.01) return;
    ctx.save(); ctx.globalAlpha = k;
    const sy = y - 0.66 * h, w = o.t * TAU / 1.1;
    const fl = (ph) => 0.5 + 0.5 * Math.sin(w + ph);
    /* the right wing sits in the body's shade: a step darker, a touch behind the beat */
    wing(ctx, x + 0.05 * h, sy, h * o.fl, 1, fl(-0.3), fl(-1.2), 0.34);
    wing(ctx, x - 0.05 * h, sy, h * o.fl, -1, fl(0), fl(-0.9), 0);
    ctx.restore();
  }

  /* ---- Velindra: two small red jets with red lightning burn out from under her hem; the engine is inside the cloak ---- */
  function velindraJets(ctx, o) {
    const { map, h } = o, k = o.a * o.fl;
    if (k < 0.01) return;
    ctx.save(); ctx.globalAlpha = k;
    const lit = "#6e4654", shade = "#34202b";
    const step = Math.floor(o.t * 12);
    /* along the hem's own direction */
    const p0 = map(-0.05, 0.60), p1 = map(-0.06, 0.20);
    const dl = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1;
    const ux = (p1[0] - p0[0]) / dl, uy = (p1[1] - p0[1]) / dl, nx = -uy, ny = ux;
    const noz = [map(-0.10, 0.25), map(0.0, 0.29)];
    /* the jets first (behind the bells) */
    for (let n = 0; n < 2; n++) {
      const [qx, qy] = noz[n];
      flatGlow(ctx, qx + ux * 0.12 * h, qy + uy * 0.12 * h, 0.18 * h, "255,40,40", 0.6);
      const L = (n ? 0.8 : 1) * (0.62 - 0.14 * hash(step * 2 + n)) * h, w = (n ? 0.8 : 1) * 0.075 * h;
      const cone = (len, hw, col) => fillPoly(ctx, [
        [qx - nx * hw * 0.7, qy - ny * hw * 0.7], [qx + ux * len * 0.22 - nx * hw, qy + uy * len * 0.22 - ny * hw],
        [qx + ux * len, qy + uy * len],
        [qx + ux * len * 0.22 + nx * hw, qy + uy * len * 0.22 + ny * hw], [qx + nx * hw * 0.7, qy + ny * hw * 0.7]], col);
      cone(L, w, "#8f0d1e"); cone(L * 0.76, w * 0.67, "#ff3b3b"); cone(L * 0.46, w * 0.34, "#ffe1e1");
    }
    /* the two nozzle bells, mostly hidden: only the dark rims show between the hem points */
    const bw = [[0.022, 0.040], [0.022, 0.040]];
    for (let n = 0; n < 2; n++) {
      const [qx, qy] = noz[n], w0 = bw[n][0] * h, w1 = bw[n][1] * h, ln = 0.06 * h;
      shadedPoly(ctx, [[qx - nx * w0 - ux * ln * 0.4, qy - ny * w0 - uy * ln * 0.4], [qx + nx * w0 - ux * ln * 0.4, qy + ny * w0 - uy * ln * 0.4],
        [qx + nx * w1 + ux * ln * 0.6, qy + ny * w1 + uy * ln * 0.6], [qx - nx * w1 + ux * ln * 0.6, qy - ny * w1 + uy * ln * 0.6]], qx - 0.01 * h, lit, shade);
    }
    /* red lightning down the jets: new shapes every 1/12 s, from the step number's hash */
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    const lw = Math.max(1.2, 0.010 * h);
    const stroke = (pts) => {
      for (const [wd, col] of [[lw * 3.2, "rgba(255,40,40,0.28)"], [lw, "#ff6a6a"], [lw * 0.4, "#ffe1e1"]]) {
        ctx.strokeStyle = col; ctx.lineWidth = wd;
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.stroke();
      }
    };
    /* each bolt stays inside its own jet and crosses its middle: never splayed out, where it reads as a leg */
    for (let bo = 0; bo < 2; bo++) {
      const sd = step * 11 + bo * 5, [qx, qy] = noz[bo], reach = (bo ? 0.36 : 0.46) * (0.8 + 0.3 * hash(sd)) * h;
      const pts = [[qx, qy]];
      for (let s = 1; s <= 8; s++) {
        const off = ((s + step + bo) % 2 ? 1 : -1) * (0.018 + 0.034 * hash(sd + s * 3)) * h * (1 - 0.5 * s / 8), al = reach * (s - 0.3 * hash(sd + s * 7)) / 8;
        pts.push([qx + ux * al + nx * off, qy + uy * al + ny * off]);
      }
      stroke(pts);
    }
    ctx.restore();
  }

  return { mordrialBack, cadmusPrint, aeliusBack, velindraJets };
})();

/* genesis-valkhar.js — the Valkhar scene, all seven beats (gods..stalemate) on one timeline,
   rough pass: key poses and plain linear moves only, inside Rex at the Valkhar spot.
   Left = the gods, right = Obrokxus. Fractions of the scene: empty field (0-7%); the five gods
   walk in from the left, form 2 on the right (7-18%); the battle across the middle (18-30%);
   time passes, the land fills: dark meat and bones on the right, Valkhar's wall at the centre
   with weapons pointed right, tall mixed buildings behind it (30-45%); the thousand-year war
   at the wall, then the stalemate (45-80%); form 2 breaks (80-88%); form 3 comes out of it,
   beams up through a hole in the ceiling, Almur and Maelu after it (88-100%).
   The scene sits in the natural underground pocket of the Valkhar art (round 4): the outline,
   backdrop rock and lip are copied here without the far city, temples and rubble (RexArt.valkhar
   itself is not called), painted once to a sprite. groundY(x) / roofY(x) read the pocket's
   outline, so everything stands on the uneven floor and the towers fit under the roof.
   Draws on the existing drawers read-only. */
window.GenValkhar = (function () {
  const G = window.Gen;
  const { clamp, mix, smooth, hash1 } = Util;
  const { drawTintBeam, drawName } = GenVoid;
  const { SIEGE_GODS, ORB_STYLE, idxOf } = G;

  const CROWN = { almur: "bars", maelu: "rings", ulden: "orbit", ixu: "petals", orochronus: "clock" };
  const OX = 0.78;                      // form 2, a fraction of W
  const WALL = 0.5;                     // the wall, a fraction of W
  const HX = 0.62;                      // the hole, a fraction of W
  const HERE = { almur: 0.07, maelu: 0.17, ulden: 0.26, ixu: 0.33, orochronus: 0.20 };
  const lin = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const BONE = "#d9d0b8", BONE_S = "#9a9078";
  /* held steps: t in units of one step; a pose holds, then snaps over the first `sn` of the next step */
  const held = (t, d, sn) => { const i = Math.floor(t / d); return (i + smooth(clamp((t / d - i) / sn, 0, 1))) * d; };
  /* the war's front, 24 s on, one step per 1.2 s: offsets in W, pushing right and back left (the wall and city never move) */
  const WAR_T0 = 24, WAR_DT = 1.2;
  const FRONT = [0, 0.02, -0.02, 0.025, -0.015, 0.03, 0, -0.03, 0.005, 0.03, 0.005, -0.03, 0.01, -0.01, 0.025, -0.015, 0.005, -0.02, 0.02, -0.01];
  function front(T) {
    if (T < WAR_T0) return 0;
    const s = (T - WAR_T0) / WAR_DT, i = Math.floor(s), n = FRONT.length;
    const cur = FRONT[Math.min(i, n - 1)], prev = i > 0 ? FRONT[Math.min(i - 1, n - 1)] : 0;
    return 2 * mix(prev, cur, smooth(clamp((s - i) * WAR_DT / 0.15, 0, 1)));   // doubled: about -0.06 to +0.06 W
  }
  /* the bone heaps on the right: they start small at 24 s, grow a step at a time and more appear */
  function heaps(ctx, W, H, T) {
    if (T < 22) return;
    const gs = clamp(Math.floor((T - WAR_T0) / WAR_DT), 0, 19), grow = 0.8 + 0.33 * gs / 19;   // size 0.8 -> 1.13: twice the area, and heaps appear on top
    for (let i = 0; i < 8; i++) {
      if (gs < Math.max(0, (i - 3) * 4)) continue;   // the first four appear one at a time from 22 s, the rest appear
      if (i < 4 && T < 22 + 0.5 * i) continue;
      const hx = (0.57 + 0.055 * i + 0.012 * hash1(i + 300)) * W, fy = groundY(hx) + 0.02 * H, r = (0.03 + 0.012 * hash1(i + 310)) * H * grow;
      poly(ctx, [[hx - 1.7 * r, fy], [hx - 0.5 * r, fy - 0.8 * r], [hx + 0.6 * r, fy - 0.9 * r], [hx + 1.7 * r, fy]], "#451218");
      for (let j = 0; j < 7; j++) {
        const bx = hx + (hash1(i * 9 + j + 320) - 0.5) * 2.6 * r, by = fy - (0.15 + 0.7 * hash1(i * 9 + j + 330)) * r * (1 - Math.abs(bx - hx) / (2 * r));
        ctx.save(); ctx.translate(bx, by); ctx.rotate(hash1(i * 9 + j + 340) * 3.14);
        box(ctx, -0.45 * r, -0.07 * r, 0.9 * r, 0.14 * r, BONE, BONE_S);
        ctx.restore();
      }
      if (i % 2 === 0) { disc(ctx, hx + 0.2 * r, fy - 0.95 * r, 0.28 * r, BONE); disc(ctx, hx + 0.1 * r, fy - 0.97 * r, 0.06 * r, "#1a0c0e"); disc(ctx, hx + 0.3 * r, fy - 0.97 * r, 0.06 * r, "#1a0c0e"); }
    }
  }

  function poly(ctx, pts, fill) {
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
  }
  /* a flat box, lit on the left 30%, shade on the right 70% */
  function box(ctx, x, y, w, h, lit, shade) {
    ctx.fillStyle = lit; ctx.fillRect(x, y, w * 0.3, h);
    ctx.fillStyle = shade; ctx.fillRect(x + w * 0.3, y, w * 0.7, h);
  }
  function disc(ctx, x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fillStyle = fill; ctx.fill(); }
  /* four flat chips flung up and out of (x, y): age 0-1, two held positions (near, then twice as far and lower); nothing outside 0 <= age < 1 */
  function chips(ctx, x, y, H, seed, age, col) {
    if (!(age >= 0 && age < 1)) return;
    const far = age >= 0.5;
    for (let j = 0; j < 4; j++) {
      const h = hash1(seed + j), u = hash1(seed + j + 4), sz = (0.004 + 0.004 * hash1(seed + j + 8)) * H;
      const out = (j < 2 ? -1 : 1) * (0.4 + 0.6 * h) * 0.012 * H, up = (0.4 + 0.6 * u) * 0.01 * H;
      const cx = x + out * (far ? 2 : 1), cy = y - up * (far ? 2 : 1) + (far ? 0.008 * H : 0);
      const a = hash1(seed + j + 12) * 6.283, b = a + 1.6 + 1.6 * hash1(seed + j + 16), c = b + 1.4 + 1.6 * hash1(seed + j + 20);
      poly(ctx, [[cx + Math.cos(a) * sz, cy + Math.sin(a) * sz], [cx + Math.cos(b) * sz, cy + Math.sin(b) * sz], [cx + Math.cos(c) * sz * 0.8, cy + Math.sin(c) * sz * 0.8]], col);
    }
  }

  /* ---- the chamber, the land and the wall ---- */
  /* the pocket: Valkhar's underground outline (the same seed and size as the art), placed at
     scene scale; geo holds its centre (cx, cy) and unit u for this frame */
  let pts = null, sprite = null, spKey = "";
  const geo = { cx: 0, cy: 0, u: 1 };
  function place(W, H) {
    if (!pts) pts = RexKit.pocket(8101, 19, 12, 0.55);
    let lo = 1e9, hi = -1e9;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    geo.u = Math.min(Math.max(W / 36, H / 22), 0.92 * H / (hi - lo));
    geo.cx = 0.5 * W; geo.cy = 0.945 * H - hi * geo.u;
  }
  /* the outline's lowest (floor) or highest (roof) screen y at screen x */
  function edgeY(x, floor) {
    const { cx, cy, u } = geo, xa = (clamp(x, cx - 16 * u, cx + 16 * u) - cx) / u;
    let best = floor ? -1e9 : 1e9;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      if ((a[0] - xa) * (b[0] - xa) > 0 || a[0] === b[0]) continue;
      const y = a[1] + (b[1] - a[1]) * (xa - a[0]) / (b[0] - a[0]);
      best = floor ? Math.max(best, y) : Math.min(best, y);
    }
    return cy + best * u;
  }
  const groundY = x => edgeY(x, true), roofY = x => edgeY(x, false);

  function pocket(ctx, W, H) {
    const pr = ctx.canvas.width / W, key = W + "x" + H + "@" + pr;
    if (key !== spKey) {
      spKey = key;
      sprite = document.createElement("canvas");
      sprite.width = Math.max(1, Math.round(W * pr)); sprite.height = Math.max(1, Math.round(H * pr));
      const g = sprite.getContext("2d"), { cx, cy, u } = geo;
      g.setTransform(pr * u, 0, 0, pr * u, pr * cx, pr * cy);
      g.save();
      RexKit.trace(g, pts); g.clip();
      g.fillStyle = "#170b0b"; g.fillRect(-20, -13, 40, 26);
      Paint.circle(g, 0, -1, 18.9, "#2e1714");
      Paint.circle(g, 0, -1, 13.7, "#6a3b2a");
      Paint.circle(g, 0, -1, 7.35, "#b98752");
      Paint.circle(g, 0, -1, 2.5, "#e8c689");
      for (let i = 0; i < 26; i++) {   // soft irregular rock falloff: lumpy blobs round the rim, no straight strokes
        const a = i / 26 * 6.283 + hash1(i + 300) * 0.4, r = 8 + 9 * hash1(i + 310), s = 1.4 + 2.6 * hash1(i + 320), n = 7;
        g.beginPath();
        for (let j = 0; j < n; j++) {
          const b = j / n * 6.283, rr = s * (0.6 + 0.7 * hash1(i * 13 + j + 330));
          const px = Math.cos(a) * r * 1.3 + Math.cos(b) * rr, py = -1 + Math.sin(a) * r * 0.75 + Math.sin(b) * rr;
          j ? g.lineTo(px, py) : g.moveTo(px, py);
        }
        g.closePath(); g.fillStyle = i % 3 ? "rgba(14,6,6,0.28)" : "rgba(230,190,140,0.05)"; g.fill();
      }
      g.restore();
      RexKit.lip(g, pts, 8404);
    }
    ctx.fillStyle = "#120a09"; ctx.fillRect(-40, -40, W + 80, H + 80);
    ctx.drawImage(sprite, 0, 0, W, H);
    ctx.save();
    ctx.translate(geo.cx, geo.cy); ctx.scale(geo.u, geo.u);
    for (let i = 0; i <= 9; i++) {   // dust, as the art's live pass
      const x = -15 + ((G.t * 0.3 + i * 3.1) % 30), y = -6 + ((i * 1.37) % 9) + 0.4 * Math.sin(G.t * 0.5 + i);
      ctx.globalAlpha = 0.35 * (0.5 + 0.5 * Math.sin(G.t + i));
      Paint.circle(ctx, x, y, 0.07, "#f2d7a6");
    }
    ctx.restore();
  }

  /* the right half: dark meaty ground, ribs, spines, bones. p = how full the land is (0-1) */
  function meat(ctx, W, H, floorY, p, T) {
    if (p <= 0) return;
    const x0 = WALL * W, n = 48, bx = OX * W;
    const DENS = [[0.665, 1, 0.05, 0.08], [0.863, 2, 0.05, 0.10], [0.923, 1, 0.055, 0.07], [0.997, 1, 0.07, 0.11]], TUSKS = [0.96, 0.69, 0.885], RIBS = [0.62, 0.685, 0.875, 0.915, 0.95];
    let rmax = -1e9, ymin = 1e9, ymax = -1e9;
    for (const q of pts) { rmax = Math.max(rmax, q[0]); ymin = Math.min(ymin, q[1]); ymax = Math.max(ymax, q[1]); }
    const xr = Math.min(W, geo.cx + rmax * geo.u), xs = i => x0 + i / n * (xr - x0);
    const RG = [
      { lo: 0.07, hi: 0.13, f: "#3a1216", l: "#4a181c", sc: u => 0.55 + 0.45 * u, sd: 400, a: 0, b: 0.40 },
      { lo: 0.04, hi: 0.08, f: "#5a1d22", l: "#6e2428", sc: () => 1, sd: 420, a: 0.12, b: 0.55 },
      { lo: 0.015, hi: 0.04, f: "#6a2226", l: "#7c2c30", sc: u => 0.4 + 0.6 * u, sd: 440, a: 0.25, b: 0.70 }];
    // each ridge: jagged level steps and sharp crags; mid and near lie flat in form 2's nest
    const ys = RG.map((g, r) => {
      const a = [];
      for (let i = 0; i <= n; i++) {
        const x = xs(i);
        let f = hash1(g.sd + (i >> 1)); if (i % 6 === 3) f = 1;
        let h = (g.lo + (g.hi - g.lo) * f) * H * g.sc(i / n);
        if (r > 0 && Math.abs(x - bx) < 0.075 * W) h = 0.004 * H;
        a.push(groundY(x) - h);
      }
      return a;
    });
    const gs = RG.map(g => Math.floor(lin(p, g.a, g.b) * 16) / 16);   // grown fraction: the span widens both ways from the nest
    const TW = 0.05 * W;   // the taper of a growing end
    const rr = r => Math.min(1, gs[r] / 0.7);   // the right end has less far to go: it reaches the pocket wall at 0.7
    const spanL = r => bx - gs[r] * (bx - x0), spanR = r => bx + rr(r) * (xr - bx);
    // a part sits only where its ridge has fully risen (clear of the tapering ends); a finished end has no taper
    const shown = (r, x) => gs[r] > 0 && (gs[r] >= 1 || (x >= spanL(r) + TW && (rr(r) >= 1 || x <= spanR(r) - TW)));
    const step = (t, t0, d, k) => Math.min(k - 1, Math.max(0, Math.floor((t - t0) / d)));   // held step index from t0, d long, k steps
    const ridgeY = (r, x) => { const t = clamp((x - x0) / (xr - x0), 0, 1) * n, i = Math.min(n - 1, Math.floor(t)); return mix(ys[r][i], ys[r][i + 1], t - i); };
    const bonePile = (x, by, s) => {
      const nb = 3 + (s % 3);
      for (let j = 0; j < nb; j++) {
        ctx.save(); ctx.translate(x + (j % 3) * 0.009 * W, by - (j > 2 ? 0.007 * H : 0)); ctx.rotate((hash1(s * 7 + j + 540) - 0.5) * 0.9);
        box(ctx, -0.0175 * H, -0.0035 * H, 0.035 * H, 0.007 * H, BONE, BONE_S);
        ctx.restore();
      }
    };
    const ridge = r => {
      if (!gs[r]) return;
      const g = RG[r], top = [], low = [];
      if (gs[r] >= 1) for (let i = 0; i <= n; i++) { top.push([xs(i), ys[r][i]]); low.unshift([xs(i), groundY(xs(i)) + 0.05 * H]); }
      else {   // a creeping tongue: the height tapers to nothing over the last TW of each end, with uneven teeth
        const xl = spanL(r), xe = spanR(r);
        const atR = rr(r) >= 1, sw = 37 * (Math.floor(T * 4) % 2);   // a finished right end stands against the wall; the teeth swap between two variants
        top.push([xl, groundY(xl)]); low.unshift([xl, groundY(xl)]);
        for (let i = 0; i <= n; i++) {
          const x = xs(i);
          if (x <= xl || (atR ? x > xe + 1e-6 : x >= xe)) continue;
          const fe = Math.min(1, (x - xl) / TW, atR ? 1 : (xe - x) / TW);
          let f = fe;
          if (f < 1) f *= 0.35 + 0.65 * hash1(g.sd + 90 + i + sw);
          top.push([x, groundY(x) - (groundY(x) - ys[r][i]) * f]); low.unshift([x, groundY(x) + 0.05 * H * fe]);
        }
        if (!atR) { top.push([xe, groundY(xe)]); low.unshift([xe, groundY(xe)]); }
      }
      poly(ctx, top.concat(low), g.f);
      for (let i = 0; i < top.length - 1; i++) {   // the lit band on the left-facing slopes
        const A = top[i], B = top[i + 1];
        if (B[1] < A[1] - 0.003 * H) poly(ctx, [A, B, [B[0], B[1] + 0.012 * H], [A[0], A[1] + 0.012 * H]], g.l);
      }
    };
    ridge(0);
    // meat growths on the pocket's right wall: each sits at the outline's rightmost x for its height
    const wallX = y => {
      let best = -1e9;
      for (let i = 0; i < pts.length; i++) {
        const A = pts[i], B = pts[(i + 1) % pts.length], ya = geo.cy + A[1] * geo.u, yb = geo.cy + B[1] * geo.u;
        if ((ya - y) * (yb - y) > 0 || ya === yb) continue;
        best = Math.max(best, geo.cx + (A[0] + (B[0] - A[0]) * (y - ya) / (yb - ya)) * geo.u);
      }
      return Math.min(best, W);
    };
    const yTop = geo.cy + ymin * geo.u, yBot = geo.cy + ymax * geo.u;
    [0.1, 0.19, 0.28, 0.36, 0.43, 0.5].forEach((fr, k) => {
      const t0 = 0.28 + 0.04 * k;
      if (p < t0) return;
      const y = yBot - fr * (yBot - yTop), s = (0.02 + 0.03 * hash1(k + 550)) * W, xc = wallX(y) - 0.6 * s;
      if (xc < -1e8 || rr(0) < 1) return;
      const sk = step(p, t0, 0.04, 3), sz = [0.4, 0.7, 1][sk];   // three held sizes, scaled about the lump's root on the wall
      ctx.save();
      if (sz < 1) { const rx = xc + 0.6 * s, ry = y + s * 0.8; ctx.translate(rx, ry); ctx.scale(sz, sz); ctx.translate(-rx, -ry); }
      const pg = [[xc - s, y + s * 0.8], [xc - 0.85 * s, y - 0.1 * s], [xc - 0.6 * s, y - 0.65 * s], [xc - 0.1 * s, y - 0.45 * s], [xc + 0.1 * s, y - s], [xc + 0.45 * s, y - 0.6 * s], [xc + 0.6 * s, y - 0.15 * s], [xc + 0.6 * s, y + s * 0.8]];
      poly(ctx, pg, k % 2 ? "#3a1216" : "#5a1d22");
      poly(ctx, [pg[0], pg[1], pg[2], [xc - 0.35 * s, y - 0.3 * s], [xc - 0.55 * s, y + s * 0.8]], k % 2 ? "#4a181c" : "#6e2428");
      ctx.restore();
      chips(ctx, xc + 0.6 * s, y + s * 0.8, H, 600 + 30 * k, (p - (t0 + 0.04 * sk)) / 0.02, "#6e2428");
    });
    // ragged drapes hugging the ceiling: a flat polygon, its lower edge a saw of uneven teeth
    [[0.64, 0.05], [0.745, 0.06], [0.86, 0.04], [0.945, 0.07]].forEach(([fx, fw], k) => {
      const t0 = 0.35 + 0.06 * k;
      if (p < t0 || !shown(0, (fx + fw / 2) * W)) return;
      const tf = (1 + step(p, t0, 0.04, 3)) / 3;   // the teeth hang at a third, two thirds, then full length
      const xa = fx * W, wd = fw * W, nT = 4 + (k % 3), top = [], bot = [], tips = [];
      for (let s = 0; s <= 5; s++) { const x = xa + wd * s / 5; top.push([x, roofY(x) - 0.003 * H]); }
      for (let j = 0; j <= nT; j++) {
        const vx = xa + wd * j / nT;
        bot.push([vx, roofY(vx) + 0.004 * H]);
        if (j < nT) {
          const tx = xa + wd * (j + 0.5 + 0.3 * (hash1(k * 10 + j + 560) - 0.5)) / nT;
          const t = [tx, roofY(tx) + (0.015 + 0.025 * hash1(k * 10 + j + 580)) * H * tf];
          bot.push(t); tips.push([bot[bot.length - 2], t]);
        }
      }
      poly(ctx, top.concat(bot.slice().reverse()), "#3a1216");
      tips.forEach(([v, t]) => { const mx = v[0] + (t[0] - v[0]) * 0.55; poly(ctx, [v, t, [mx, roofY(mx) + 0.002 * H]], "#4a181c"); });
    });
    ridge(1); ridge(2);
    // sinew: thin lighter strips running diagonally over a crag of the mid and near ridges
    if (p >= 0.6) [0.56, 0.60, 0.66, 0.90, 0.93, 0.61, 0.58].forEach((fx, k) => {
      const r = 1 + (k % 2), x = fx * W, a = ridgeY(r, x), b = ridgeY(r, x + 0.025 * W);
      if (!shown(r, x) || !shown(r, x + 0.025 * W)) return;
      poly(ctx, [[x, a + 0.004 * H], [x + 0.007 * W, a + 0.004 * H], [x + 0.032 * W, b + 0.03 * H], [x + 0.025 * W, b + 0.03 * H]], r === 1 ? "#6e2428" : "#7c2c30");
    });
    // the hollow at form 2's foot
    if (shown(2, bx - 0.06 * W) && shown(2, bx + 0.06 * W)) { const ny = ridgeY(2, bx); poly(ctx, [[bx - 0.06 * W, ny], [bx - 0.035 * W, ny + 0.02 * H], [bx + 0.035 * W, ny + 0.02 * H], [bx + 0.06 * W, ny]], "#24090c"); }
    if (p < 0.4) return;
    // dens: mounds with a dark mouth ringed by bone teeth; their bones lie in a heap at the foot
    const denRank = DENS.map(d => Math.abs(d[0] - OX)), denOrder = denRank.slice().sort((a, b) => a - b);
    DENS.forEach((d, i) => {
      const t0 = 0.45 + 0.07 * denOrder.indexOf(denRank[i]);   // the den nearest the nest first
      if (p < t0) return;
      const x = d[0] * W, r = d[1], by = ridgeY(r, x), w = d[2] * W, hFull = d[3] * H;
      if (!shown(r, x)) return;
      const hk = step(p, t0, 0.04, 3), h = hFull * [0.4, 0.7, 1][hk];   // the mound rises in three held heights
      const fill = r === 1 ? "#5a1d22" : "#6a2226", lit = r === 1 ? "#6e2428" : "#7c2c30";
      const m = [[x - w / 2, by + 0.02 * H], [x - w * 0.4, by - h * 0.6], [x - w * 0.15, by - h], [x + w * 0.2, by - h * 0.85], [x + w * 0.5, by - h * 0.4], [x + w / 2, by + 0.02 * H]];
      poly(ctx, m, fill);
      poly(ctx, [m[0], m[1], m[2], [x - w * 0.15, by + 0.02 * H]], lit);
      chips(ctx, x, by, H, 800 + 30 * i, (p - (t0 + 0.04 * hk)) / 0.02, lit);
      if (hk < 2) return;   // the mouth, its teeth and the bones only at the last step
      const mw = w / 2, mh = h * 0.6, mx = x + 0.03 * w;   // the mouth: a pointed arch
      poly(ctx, [[mx - mw / 2, by + 0.005 * H], [mx - mw / 2, by - mh * 0.55], [mx, by - mh], [mx + mw / 2, by - mh * 0.55], [mx + mw / 2, by + 0.005 * H]], "#14080a");
      const nt = 5 + (i % 3), tl = 0.007 * W, tb = 0.0035 * W, cy = by + 0.005 * H, ry = mh * 0.95;
      for (let j = 0; j < nt; j++) {   // teeth ring the mouth, each pointing in
        const th = Math.PI * (1 - (j + 0.5) / nt), px = mx + Math.cos(th) * mw / 2, py = cy - Math.sin(th) * ry;
        let dx = mx - px, dy = cy - ry * 0.3 - py; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
        poly(ctx, [[px - dy * tb, py + dx * tb], [px + dy * tb, py - dx * tb], [px + dx * tl, py + dy * tl]], j % 2 ? BONE_S : BONE);
      }
      bonePile(x - w * 0.5, by + 0.012 * H, i);
    });
    // tusk spires: a low mound, two tall tusks curving in toward each other
    TUSKS.forEach((tx0, i) => {
      const t0 = 0.62 + 0.07 * i;
      if (p < t0) return;
      const gk = step(p, t0, 0.04, 3), g = [0.35, 0.7, 1][gk];   // erupting: the tips come up first
      const x = tx0 * W, by = ridgeY(1, x), th = (i === 0 ? 0.10 : 0.10 + 0.06 * hash1(i + 520)) * H, c = 0.02 * W;
      if (!shown(1, x)) return;
      poly(ctx, [[x - 0.02 * W, by + 0.02 * H], [x - 0.008 * W, by - 0.025 * H], [x + 0.012 * W, by - 0.02 * H], [x + 0.022 * W, by + 0.02 * H]], "#4a181c");
      ctx.save();
      if (g < 1) { ctx.beginPath(); ctx.rect(-50, -50, W + 100, by + 50); ctx.clip(); ctx.translate(0, (1 - g) * th); }   // clipped at the ground line
      for (const dir of [1, -1]) {
        const xb = x + dir * -0.011 * W, L = [], Rr = [], Lt = [];
        for (let s = 0; s <= 6; s++) {
          const t = s / 6, cx = xb + dir * c * t * t, hw = 0.0065 * W * (1 - 0.95 * t), y = by - th * t;
          L.push([cx - hw, y]); Rr.unshift([cx + hw, y]); Lt.push([cx - hw + 2 * hw / 3, y]);
        }
        poly(ctx, L.concat(Rr), BONE_S);
        poly(ctx, L.concat(Lt.reverse()), BONE);
      }
      ctx.restore();
      chips(ctx, x, by, H, 1000 + 30 * i, (p - (t0 + 0.04 * gk)) / 0.02, BONE_S);
      if (gk === 2) bonePile(x + 0.012 * W, by + 0.012 * H, i + 6);
    });
    // the rib hall: six arches shrinking toward the right, a spine beam of short blocks along their tops
    ctx.save();
    ctx.lineCap = "butt";
    const ribRank = RIBS.map(rb => Math.abs(rb - OX)), ribOrder = ribRank.slice().sort((a, b) => a - b);
    RIBS.forEach((rb, k) => {
      const rx = rb * W, r0 = (0.052 - 0.006 * k) * H, by = ridgeY(1, rx) + 0.012 * H;
      const t0 = 0.66 + 0.24 * ribOrder.indexOf(ribRank[k]) / (RIBS.length - 1);
      if (p < t0 || !shown(1, rx)) return;   // one arch at a time, from the nest outward
      const sc = step(p, t0, 0.03, 2) ? 1 : 0.6, r = r0 * sc;   // two held sizes about the base centre
      for (let j = 0; j < 3; j++) {
        ctx.beginPath(); ctx.arc(rx + j * 0.018 * W * sc, by, r * (1 - j * 0.15), Math.PI, 2 * Math.PI);
        ctx.strokeStyle = j % 2 ? BONE_S : BONE; ctx.lineWidth = 0.011 * H; ctx.stroke();
      }
      chips(ctx, rx + 0.018 * W * sc, by, H, 1300 + 30 * k, (p - t0) / 0.02, BONE_S);
      if (p >= 0.9) box(ctx, rx + 0.018 * W - 0.011 * W, by - r * 0.85 - 0.007 * H, 0.022 * W, 0.012 * H, BONE, BONE_S);   // the spine beam with the last arch
    });
    ctx.restore();
    // one giant skull, half sunk in the mid ridge
    if (p >= 0.88 && shown(1, 0.62 * W)) {
      // a beast skull in side view, snout to the left, sunk in the mid ridge; (fx, fy) are fractions of its length and height
      const sl = 0.055 * W, sh = 0.05 * H, sx0 = 0.62 * W - sl / 2, by = ridgeY(1, 0.62 * W), tp = by - 0.045 * H;
      const S = (fx, fy) => [sx0 + fx * sl, tp + fy * sh];
      const fin = p >= 0.96, sk = step(p, 0.88, 0.04, 3);   // it rises out of the ridge in three held steps, clipped under its meat cover
      const rise = () => { ctx.save(); if (!fin) { ctx.beginPath(); ctx.rect(-50, -50, W + 100, by + 0.03 * H + 50); ctx.clip(); ctx.translate(0, [0.6, 0.25, 0][sk] * sh); } };
      rise();
      poly(ctx, [S(0, 0.48), S(0.05, 0.44), S(0.07, 0.54), S(0.1, 0.48), S(0.35, 0.3), S(0.5, 0.12), S(0.68, 0), S(0.88, 0.08), S(1, 0.35), S(1, 1), S(0.45, 1), S(0.45, 0.8), S(0.03, 0.72)], BONE_S);
      poly(ctx, [S(0.78, 0.04), S(0.84, -0.28), S(0.95, 0.12)], BONE_S);
      poly(ctx, [S(0, 0.48), S(0.05, 0.44), S(0.07, 0.54), S(0.1, 0.48), S(0.35, 0.3), S(0.5, 0.12), S(0.68, 0), S(0.66, 0.2), S(0.5, 0.35), S(0.35, 0.5), S(0.1, 0.62), S(0.03, 0.72)], BONE);
      poly(ctx, [S(0.78, 0.04), S(0.84, -0.28), S(0.87, 0.07)], BONE);
      poly(ctx, [S(0.5, 0.4), S(0.62, 0.3), S(0.67, 0.45), S(0.55, 0.55)], "#14080a");
      ctx.restore();
      const rs = [];
      for (let j = 0; j <= 6; j++) { const x = sx0 + sl * (j / 6); rs.push([x, ridgeY(1, x) + 0.006 * H]); }
      poly(ctx, rs.concat([[sx0 + sl, by + 0.03 * H], [sx0, by + 0.03 * H]]), "#5a1d22");
      rise();
      for (let j = 0; j < 6; j++) {   // pointed teeth hang from the snout's lower edge
        const fx = 0.07 + 0.07 * j, fy = 0.72 + 0.08 * (fx - 0.03) / 0.42;
        poly(ctx, [S(fx, fy - 0.02), S(fx + 0.05, fy + 0.02), S(fx + 0.02, fy + 0.26)], j % 2 ? BONE_S : BONE);
      }
      ctx.restore();
      chips(ctx, sx0 + sl / 2, by, H, 1600, (p - (0.88 + 0.04 * sk)) / 0.02, "#6e2428");
    }
  }

  /* ---- medieval yellow-orange stone: block courses with staggered joints ---- */
  const ST = { l: "#e0a84c", s: "#b8742e", j: "#7a4a1c", r: "#a8402a", rs: "#6a2616", win: "#2a1608" };
  /* a colour mixed toward the dark umber by t (hex in, hex out), and the stone palette toned by city row: 0 far, 1 mid, 2 front */
  function hexMix(a, b, t) {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    let o = 0;
    for (const sh of [16, 8, 0]) o = o * 256 + Math.round(((pa >> sh) & 255) * (1 - t) + ((pb >> sh) & 255) * t);
    return "#" + (o + 0x1000000).toString(16).slice(1);
  }
  const UMBER = "#3a2018", ROWMIX = [0.5, 0.22, 0];
  const tone = (c, row) => hexMix(c, UMBER, ROWMIX[row | 0]);
  const PALS = [];
  function pal(row) {
    row |= 0;
    if (!PALS[row]) { const o = {}; for (const k in ST) o[k] = tone(ST[k], row); PALS[row] = o; }
    return PALS[row];
  }
  function stone(ctx, x, y, w, h, H, plain, row) {
    if (h <= 0 || w <= 0) return;
    const P = pal(row);
    box(ctx, x, y, w, h, P.l, P.s);
    if (plain) return;
    const ch = 0.011 * H;
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.beginPath();
    for (let yy = y + ch; yy < y + h; yy += ch) { ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); }
    for (let yy = y, r = 0; yy < y + h; yy += ch, r++) for (let xx = x + (r % 2 ? ch * 1.1 : 0); xx < x + w; xx += ch * 2.2) { ctx.moveTo(xx, yy); ctx.lineTo(xx, yy + ch); }
    ctx.strokeStyle = P.j; ctx.lineWidth = 1; ctx.stroke();
    ctx.restore();
  }
  function arch(ctx, x, y, aw, ah) {   // a small arched window, (x, y) its bottom-left
    ctx.fillStyle = ST.win; ctx.fillRect(x, y - ah + aw / 2, aw, ah - aw / 2);
    ctx.beginPath(); ctx.arc(x + aw / 2, y - ah + aw / 2, aw / 2, Math.PI, 2 * Math.PI); ctx.fill();
  }
  function crenel(ctx, x, y, w, H, n, row) {   // merlons standing on y
    const mw = w / (2 * n - 1);
    for (let i = 0; i < n; i++) stone(ctx, x + i * 2 * mw, y - 0.013 * H, mw, 0.013 * H, H, true, row);
  }

  /* Valkhar's wall: a castle curtain wall down the centre, weapons pointed right. p = how built it is */
  function wall(ctx, W, H, floorY, p4) {
    if (p4 <= 0) return;
    const p = Math.ceil(lin(p4, 0, 0.30) * 8) / 8;   // the curtain rises in 8 held steps, first; then crenels, towers, windows and gate, weapons
    const cx = WALL * W, cw = 0.044 * W, x = cx - cw / 2, top = floorY - p * 0.22 * H, bot = floorY + 0.02 * H;
    stone(ctx, x, top, cw, bot - top, H);
    const hch = 0.011 * H;   // one course; the next one is laid over half the width while the wall rises
    if (lin(p4, 0, 0.30) < 1) {
      const st = Math.round(p * 8), hx = st % 2 ? x + cw / 2 : x;
      stone(ctx, hx, top - hch, cw / 2, hch, H);
      chips(ctx, hx + cw / 4, top - hch, H, 400 + st * 5, (p4 - (st - 1) / 8 * 0.30) / 0.02, ST.s);
    }
    ctx.fillStyle = ST.s;   // buttresses at the foot
    poly(ctx, [[x - 0.004 * W, bot], [x, floorY - 0.05 * H * p], [x, bot]], ST.s);
    poly(ctx, [[x + cw + 0.004 * W, bot], [x + cw, floorY - 0.05 * H * p], [x + cw, bot]], ST.s);
    if (p4 < 0.30) return;
    crenel(ctx, x, top, cw, H, 6);
    const tp = Math.ceil(lin(p4, 0.30, 0.42) * 6) / 6;
    for (const [tx, tw, up] of [[cx - 0.03 * W, 0.014 * W, 0.05], [cx + 0.016 * W, 0.014 * W, 0.05], [cx - 0.01 * W, 0.02 * W, 0.075]]) {   // two squat towers and the gatehouse
      if (tp <= 0) break;
      const tt = top - up * H * tp;
      stone(ctx, tx, tt, tw, bot - tt, H);
      if (tp < 1) stone(ctx, Math.round(tp * 6) % 2 ? tx + tw / 2 : tx, tt - hch, tw / 2, hch, H);
      else crenel(ctx, tx, tt, tw, H, 3);
      if (p4 >= 0.42) { ctx.fillStyle = ST.win; ctx.fillRect(tx + tw * 0.42, tt + 0.012 * H, tw * 0.16, 0.025 * H); }
    }
    if (p4 >= 0.42) {
      const gw = 0.012 * W, gx = cx - gw / 2;   // the gate, with its portcullis bars
      arch(ctx, gx, floorY, gw, 0.05 * H);
      ctx.fillStyle = ST.j;
      for (let i = 1; i < 4; i++) ctx.fillRect(gx + gw * i / 4, floorY - 0.04 * H, 1, 0.04 * H);
      ctx.fillStyle = ST.win;   // arrow slits
      for (const sx of [-0.019, -0.017, 0.015, 0.017]) ctx.fillRect(cx + sx * W, top + 0.03 * H, 0.0025 * W, 0.016 * H);
    }
    if (p4 < 0.46) return;
    const xr = cx + cw / 2 + 0.004 * W;
    for (let i = 0; i < 9; i++) {   // spears, pikes and ballista bolts from the battlements, pointing right
      const y = top + (i + 0.6) / 9.6 * (floorY - top), len = (i % 3 === 2 ? 0.045 : 0.03) * W, ang = (hash1(i + 270) - 0.5) * 0.35 - 0.1;
      ctx.save(); ctx.translate(xr, y); ctx.rotate(ang);
      ctx.fillStyle = "#4a3a28"; ctx.fillRect(-0.006 * W, -0.0012 * H, len + 0.006 * W, 0.0024 * H * (i % 3 === 2 ? 1.6 : 1));
      poly(ctx, [[len, -0.005 * H], [len + 0.011 * W, 0], [len, 0.005 * H]], "#d0d0d4");
      ctx.restore();
    }
    box(ctx, xr - 0.02 * W, top - 0.032 * H, 0.025 * W, 0.018 * H, "#6a4a2c", "#3e2a18");   // a ballista on the wall
    ctx.fillStyle = "#4a3a28"; ctx.fillRect(xr, top - 0.029 * H, 0.03 * W, 0.003 * H);
    poly(ctx, [[xr + 0.03 * W, top - 0.0335 * H], [xr + 0.039 * W, top - 0.0275 * H], [xr + 0.03 * W, top - 0.0215 * H]], "#d0d0d4");
  }

  /* ---- the siege (rough pass, r23): volleys over the wall all through the war, assaults that break it, sallies that mend it ---- */
  const WAR_END = 44.4;
  const SIEGE = [[27.0, 30.6, "a", 1], [30.6, 34.2, "s", 1], [35.4, 39.0, "a", 2], [39.0, 42.6, "s", 2]];   // [from, to, assault or sally, which]
  function siegePhase(T) {
    if (T >= T_WAR_MIN && T < WAR_END) for (const [a, b, k, n] of SIEGE) if (T >= a && T < b) return { k, n, t: T - a };
    return { k: "", n: 0, t: 0 };
  }
  const T_WAR_MIN = 25.5;
  /* the wall's two notches: x (W), top y offset above the tower or curtain top, columns' depths in courses */
  function notches(W, H, fl) {
    const cx = WALL * W, top = fl - 0.22 * H;
    return [
      { x: cx + 0.016 * W, w: 0.014 * W, y0: top - 0.065 * H, d: [4, 6, 5] },    // the tower nearest the monsters
      { x: cx - 0.022 * W, w: 0.012 * W, y0: top - 0.015 * H, d: [5, 4, 6, 4] }  // the curtain's top, left of the gatehouse
    ];
  }
  /* the wall, broken 1.2 s into an assault and mended in a sally: the notch is an even-odd hole in the wall's clip */
  function warWall(ctx, W, H, sg, p4) {
    const fl = groundY(WALL * W), hch = 0.011 * H;
    const n = sg.k === "a" ? (sg.t >= 1.2 ? 0 : -1) : sg.k === "s" ? (sg.t < 1.2 ? 0 : Math.floor((sg.t - 1.2) / 0.45) + 1) : -1;
    if (n < 0 || p4 < 1) { wall(ctx, W, H, fl, p4); return; }
    const nts = notches(W, H, fl), cut = 0.015 * H;
    ctx.save();
    ctx.beginPath(); ctx.rect(-W, -H, 3 * W, 3 * H);
    for (const nt of nts) nt.d.forEach((d, c) => { const cur = Math.max(0, d - n), cw = nt.w / nt.d.length; if (cur > 0) ctx.rect(nt.x + c * cw, nt.y0, cw, cut + cur * hch); });
    ctx.clip("evenodd");
    wall(ctx, W, H, fl, p4);
    ctx.restore();
    nts.forEach((nt, k) => {
      if (sg.k === "a") { chips(ctx, nt.x + nt.w / 2, nt.y0 + cut + nt.d[0] * hch * 0.5, H, 900 + k * 10, (sg.t - 1.2) / 0.3, ST.l); return; }
      nt.d.forEach((d, c) => {
        const cur = Math.max(0, d - n), cw = nt.w / nt.d.length;
        if (cur <= 0) return;
        const by = nt.y0 + cut + (cur - 1) * hch;   // the course being laid, half across the unfinished top
        stone(ctx, nt.x + c * cw, by, cw / 2, hch, H);
        if (c === 0) chips(ctx, nt.x + cw / 4, by, H, 940 + k * 10 + n * 3, ((sg.t - 1.2) / 0.45) % 1, ST.s);
      });
    });
  }
  /* a point on a high arc from (sx, sy) to (lx, ly), p 0-1, and the way it points */
  function arcPt(sx, sy, lx, ly, ah, p) {
    return [sx + (lx - sx) * p, sy + (ly - sy) * p - ah * 4 * p * (1 - p), Math.atan2((ly - sy) - ah * 4 * (1 - 2 * p), lx - sx)];
  }
  function warBolt(ctx, x, y, ang, len, H) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.fillStyle = "#4a3a28"; ctx.fillRect(-len, -0.0012 * H, len, 0.0024 * H);
    poly(ctx, [[0, -0.005 * H], [len * 0.35, 0], [0, 0.005 * H]], "#d0d0d4");
    ctx.restore();
  }
  /* the wall's bolts and the casters' diamonds every 1.2 s from 25.8, the monsters' bone shards from 26.4; four held positions of 0.15 s, then stuck or gone */
  function warFire(ctx, W, H, T, ARMY_K) {
    if (T < 25.8 || T >= WAR_END) return;
    const fl = groundY(WALL * W), top = fl - 0.22 * H, xr = WALL * W + 0.026 * W;
    const v = Math.floor((T - 25.8) / 1.2), age = T - 25.8 - v * 1.2, k = Math.floor(age / 0.15);
    const srcs = [[xr + 0.039 * W, top - 0.0275 * H]];   // the ballista, then three of the long spears
    for (const i of [2, 5, 8]) srcs.push([xr + 0.056 * W, top + (i + 0.6) / 9.6 * (fl - top)]);
    srcs.forEach((s, j) => {
      const lx = (0.56 + 0.18 * hash1(v * 13 + j + 500)) * W, ly = groundY(lx) + 0.012 * H;
      if (k < 4) { const [x, y, a] = arcPt(s[0], s[1], lx, ly, 0.05 * H, (k + 1) / 4); warBolt(ctx, x, y, a, 0.03 * W, H); }
      else { ctx.save(); ctx.translate(lx, ly); ctx.rotate(-2.3); ctx.fillStyle = "#4a3a28"; ctx.fillRect(0, -0.0012 * H, 0.016 * W, 0.0024 * H); ctx.restore(); }
      chips(ctx, lx, ly, H, 600 + j * 30 + (v % 5) * 7, (age - 0.45) / 0.3, "#6e2428");
    });
    if (k < 4) for (const ci of [2, 8]) {   // each caster of GODSIDE throws one diamond in its own blue
      const u = GODSIDE[ci], cxp = (u.x + Math.min(front(T), 0.47 - u.x)) * W, cy = groundY(cxp) + (u.r ? -0.01 : 0.025) * H - 0.04 * H;
      const lx = (0.56 + 0.18 * hash1(v * 13 + ci + 520)) * W, ly = groundY(lx) + 0.012 * H;
      const [x, y] = arcPt(cxp, cy, lx, ly, 0.22 * H, (k + 1) / 4), d = 0.008 * H;
      poly(ctx, [[x, y - d], [x + d * 0.7, y], [x, y + d], [x - d * 0.7, y]], "#3a62c8");
    }
    if (T < 26.4) return;
    const v2 = Math.floor((T - 26.4) / 1.2), a2 = T - 26.4 - v2 * 1.2, k2 = Math.floor(a2 / 0.15);
    [0.58, 0.64, 0.70].forEach((fx, j) => {
      const sx = fx * W, sy = groundY(sx) - 0.03 * H, lx = (0.44 + 0.05 * hash1(v2 * 11 + j + 540)) * W, ly = lx > (WALL - 0.022) * W ? top : groundY(lx);
      if (k2 < 4) {
        const [x, y] = arcPt(sx, sy, lx, ly, 0.2 * H, (k2 + 1) / 4), r = 0.011 * H, a = k2 * 1.3 + j;
        poly(ctx, [[x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a + 2.4) * r, y + Math.sin(a + 2.4) * r], [x + Math.cos(a + 4.0) * r * 0.8, y + Math.sin(a + 4.0) * r * 0.8]], BONE);
      }
      chips(ctx, lx, ly, H, 700 + j * 30 + (v2 % 5) * 7, (a2 - 0.45) / 0.3, ST.l);
    });
  }

  /* the city behind the wall (left): a medieval stone base with the special tall buildings rising from it.
     x, w: fractions of W; h: fraction of H; c, s: the special part's colours */
  const BUILD = [
    /* far row (r 0): the tall dark skyline, no windows; it fills the god zones (the gods' x +-0.035 W take no mid or front building) */
    { r: 0, k: "stower", x: 0.005, w: 0.036, h: 0.26 },
    { r: 0, k: "house", x: 0.038, w: 0.045, h: 0.20 },
    { r: 0, k: "stepped", x: 0.080, w: 0.032, h: 0.31 },
    { r: 0, k: "hall", x: 0.108, w: 0.040, h: 0.22 },
    { r: 0, k: "stower", x: 0.142, w: 0.036, h: 0.29 },
    { r: 0, k: "stepped", x: 0.176, w: 0.045, h: 0.25 },
    { r: 0, k: "stower", x: 0.218, w: 0.040, h: 0.23 },
    { r: 0, k: "hall", x: 0.252, w: 0.045, h: 0.28 },
    { r: 0, k: "stepped", x: 0.290, w: 0.034, h: 0.33 },
    { r: 0, k: "stower", x: 0.322, w: 0.044, h: 0.24 },
    { r: 0, k: "house", x: 0.362, w: 0.045, h: 0.29 },
    { r: 0, k: "hall", x: 0.402, w: 0.040, h: 0.21 },
    { r: 0, k: "stepped", x: 0.438, w: 0.042, h: 0.30 },
    /* mid row (r 1), the clear spans only */
    { r: 1, k: "house", x: 0.002, w: 0.030, h: 0.14 },
    { r: 1, k: "house", x: 0.106, w: 0.027, h: 0.13 },
    { r: 1, k: "stower", x: 0.448, w: 0.026, h: 0.15 },
    /* front row (r 2), low houses */
    { r: 2, k: "house", x: 0.006, w: 0.028, h: 0.07 },
    { r: 2, k: "house", x: 0.108, w: 0.024, h: 0.065 },
    { r: 2, k: "house", x: 0.368, w: 0.016, h: 0.06 },
    { r: 2, k: "house", x: 0.441, w: 0.032, h: 0.075 },
    /* the three special buildings, mid row, last to rise */
    { r: 1, k: "tower", x: 0.13, w: 0.032, h: 0.40 },                          // the god of wisdom's, blue
    { r: 1, k: "spire", x: 0.193, w: 0.048, h: 0.32 },                        // the god of death's, black
    { r: 1, k: "spire", x: 0.280, w: 0.040, h: 0.27, m: 1 },
    { r: 1, k: "castle", x: 0.385, w: 0.060, h: 0.29 },                        // the god of law's
  ];
  /* one flat stone terrace along the floor, level steps joined by risers; it grows from the left with p */
  function terrace(ctx, W, H, p) {
    const f = lin(p, 0.04, 0.44);
    if (f <= 0) return;
    const xe = WALL * W - 0.022 * W, n = 12;   // laid from the wall leftward; at full it reaches the frame's left edge (groundY holds level left of the pocket), so no black corner is left under the city's left end
    const xl = xe * (1 - Math.ceil(f * n) / n), xr = xe, L = 0.035 * W;
    const top = hexMix(ST.s, UMBER, 0.35), dark = hexMix(ST.s, UMBER, 0.6);
    ctx.beginPath(); ctx.moveTo(xl, H);   // bedrock under the whole built part
    for (let xs = xl; xs < xr; xs += L) ctx.lineTo(xs, groundY(xs) - 0.006 * H);
    ctx.lineTo(xr, groundY(xr) - 0.006 * H); ctx.lineTo(xr, H); ctx.closePath();
    ctx.fillStyle = hexMix(UMBER, "#120a09", 0.45); ctx.fill();
    let prev = null;
    for (let xs = xl; xs < xr; xs += L) {
      const xe2 = Math.min(xs + L, xr), g0 = groundY(xs), g1 = groundY((xs + xe2) / 2), g2 = groundY(xe2);
      const ty = g1 - 0.012 * H, by = ty + 0.035 * H;
      ctx.fillStyle = dark; ctx.fillRect(xs, ty, xe2 - xs, by - ty);
      if (prev !== null && prev !== ty) ctx.fillRect(xs - 0.002 * W, Math.min(prev, ty), 0.004 * W, Math.abs(prev - ty) + 0.004 * H);
      ctx.fillStyle = top; ctx.fillRect(xs, ty, xe2 - xs, 0.008 * H);
      prev = ty;
    }
  }
  /* the openings, picked by the building's kind and its index; none on the far row */
  function openings(ctx, b, i, x, top, w, bh, fy, H) {
    const aw = 0.009 * H, ah = 0.02 * H, k = b.k, h1 = hash1(i + 900);
    ctx.fillStyle = ST.win;
    if (k === "house") {
      arch(ctx, x + w * 0.18, fy, aw, ah * 1.4);
      const wy = top + bh * 0.4;
      if (h1 < 0.5) ctx.fillRect(x + w * 0.6, wy, aw * 0.9, aw * 0.9);
      else { arch(ctx, x + w * 0.52, wy + ah, aw, ah); ctx.fillStyle = ST.win; ctx.fillRect(x + w * 0.78 - aw * 0.4, wy + ah * 0.2, aw * 0.8, aw * 0.8); }
    } else if (k === "stower") {
      const n = h1 < 0.5 ? 2 : 3;
      for (let j = 0; j < n; j++) ctx.fillRect(x + w / 2 - 0.0012 * H, top + bh * (0.15 + 0.7 * j / n), 0.0024 * H, ah);
    } else if (k === "hall") {
      const y1 = fy - bh * 0.5 + ah * 1.5;
      for (let c = 0; c < 3; c++) arch(ctx, x + w * (c + 0.5) / 3 - aw / 2, y1, aw, ah);
    } else arch(ctx, x + w / 2 - aw / 2, fy - bh * 0.1, aw, ah * 2);
  }
  /* start of each building's rise in p4, by BUILD index: out from the wall, low first, the monuments last */
  const T0 = BUILD.map((b, i) => i >= 20 ? [0.76, 0.70, 0.64, 0.58][i - 20] : 0.10 + 0.40 * clamp((0.47 - (b.x + b.w / 2)) / 0.47, 0, 1) + [0.06, 0.03, 0][b.r]);
  /* built whole and shown through a clip whose top edge rises from the base in held steps */
  function building(ctx, b, W, H, p, i) {
    const special = b.k === "tower" || b.k === "spire" || b.k === "castle", t0 = T0[i], f = lin(p, t0, t0 + (special ? 0.24 : 0.20));
    if (f <= 0) return;
    if (f >= 1) { buildingBody(ctx, b, W, H, i, 1); return; }
    const w = b.w * W, x = b.x * W, n = special ? 8 : 6;
    const floorY = Math.max(groundY(x), groundY(x + w));
    const room = floorY - Math.min(roofY(x), roofY(x + w / 2), roofY(x + w)) - 0.03 * H;
    const step = Math.ceil(f * n), cy = floorY - Math.min(b.h * H, room) * step / n;
    const ch = 0.011 * H, nc = b.w >= 0.04 ? 4 : 3, cw = w / nc, offs = [];
    let any0 = false;
    for (let j = 0; j < nc; j++) { offs[j] = Math.floor(hash1(i * 13 + j + 7 * step) * 3) - 1; if (offs[j] === 0) any0 = true; }
    if (!any0) offs[i % nc] = 0;
    let hi = 0;
    for (let j = 1; j < nc; j++) if (offs[j] < offs[hi]) hi = j;
    ctx.save(); ctx.beginPath(); ctx.moveTo(x - w, H); ctx.lineTo(x - w, cy + offs[0] * ch);
    for (let j = 0; j < nc; j++) { const yj = cy + offs[j] * ch; ctx.lineTo(x + j * cw, yj); ctx.lineTo(x + (j + 1) * cw, yj); }
    ctx.lineTo(x + w * 2, cy + offs[nc - 1] * ch); ctx.lineTo(x + w * 2, H); ctx.closePath(); ctx.clip();
    buildingBody(ctx, b, W, H, i, f);
    ctx.restore();
    const len = special ? 0.24 : 0.20, age = (p - (t0 + len * (step - 1) / n)) / 0.02;
    chips(ctx, x + (hi + 0.5) * cw, cy + offs[hi] * ch, H, i * 31 + step * 5, age, pal(b.r).s);
  }
  function buildingBody(ctx, b, W, H, i, f) {
    const w = b.w * W, x = b.x * W, row = b.r, P = pal(row), k = b.k;
    const floorY = Math.max(groundY(x), groundY(x + w));   // sits on the pocket floor, under its roof
    const ext = row === 2 ? 0.012 * H : 0.05 * H;   // the plinth runs down under the terrace top at both corners
    const room = floorY - Math.min(roofY(x), roofY(x + w / 2), roofY(x + w)) - 0.03 * H;
    const bh = Math.min(b.h * H, room), top = floorY - bh, cx = x + w / 2;
    if (k === "tower") {
      const lit = tone("#4f86e0", row), sh = tone("#2c55a8", row), ledge = tone("#d9ccae", row);
      const ph = bh * 0.32, fl = floorY - ph, b2 = bh - ph, px = x - w * 0.15, pw = w * 1.3;
      stone(ctx, px, fl, pw, ph + ext, H, false, row);
      const tiers = [[1, 0.36], [0.8, 0.23], [0.62, 0.15]];
      let y = fl;
      for (let j = 0; j < 3; j++) {
        const tw = w * tiers[j][0], th = b2 * tiers[j][1];
        box(ctx, cx - tw / 2, y - th, tw, th, lit, sh);
        if (f >= 1 && j < 2) { ctx.fillStyle = ST.win; ctx.fillRect(cx - tw / 2 + tw * 0.08, y - th * 0.8, tw * 0.1, th * 0.6); }
        y -= th;
        if (j < 2) { ctx.fillStyle = ledge; ctx.fillRect(cx - w * tiers[j + 1][0] / 2 - w * 0.06, y - 0.005 * H, w * tiers[j + 1][0] + w * 0.12, 0.005 * H); }
      }
      const gw = w * 0.84;   // the ring gallery, a slab with small crenels
      box(ctx, cx - gw / 2, y - 0.01 * H, gw, 0.01 * H, ledge, ledge);
      for (let j = 0; j < 4; j++) box(ctx, cx - gw / 2 + j * gw * 2 / 7, y - 0.016 * H, gw / 7, 0.006 * H, lit, sh);
      const lw = w * 0.34, lh = b2 * 0.08;   // the open lantern and the needle cap
      box(ctx, cx - lw / 2, y - 0.01 * H - lh, lw, lh, lit, sh);
      if (f >= 1) { ctx.fillStyle = ST.win; ctx.fillRect(cx - lw * 0.3, y - 0.01 * H - lh * 0.85, lw * 0.15, lh * 0.7); ctx.fillRect(cx + lw * 0.1, y - 0.01 * H - lh * 0.85, lw * 0.15, lh * 0.7); }
      const ny = y - 0.01 * H - lh;
      poly(ctx, [[cx - lw * 0.6, ny], [cx, top], [cx, ny]], lit);
      poly(ctx, [[cx, ny], [cx, top], [cx + lw * 0.6, ny]], sh);
      return;
    }
    if (k === "spire") {   // a black church: nave with a steep gable, a bell tower with a needle roof twice the nave's height
      const lit = tone("#3a3a46", row), sh = tone("#1c1c24", row), win = tone("#5a5670", row);
      const ph = bh * 0.16, fl = floorY - ph, m = b.m;
      stone(ctx, x - w * 0.05, fl, w * 1.1, ph + ext, H, false, row);
      const X = (u, uw) => m ? x + w - u - uw : x + u;
      const nw = w * 0.64, nh = bh * 0.30, gh = bh * 0.15, tw = w * 0.30, th = bh * 0.50, nx = X(0, nw), tx = X(w * 0.68, tw);
      box(ctx, nx, fl - nh, nw, nh, lit, sh);
      poly(ctx, [[nx, fl - nh], [nx + nw / 2, fl - nh - gh], [nx + nw / 2, fl - nh]], lit);
      poly(ctx, [[nx + nw / 2, fl - nh], [nx + nw / 2, fl - nh - gh], [nx + nw, fl - nh]], sh);
      for (const pxx of [nx - nw * 0.02, nx + nw * 0.94]) poly(ctx, [[pxx, fl - nh], [pxx + nw * 0.04, fl - nh - bh * 0.05], [pxx + nw * 0.08, fl - nh]], sh);
      box(ctx, tx, fl - th, tw, th, lit, sh);
      box(ctx, tx + tw / 2 - w * 0.17, fl - th - 0.006 * H, w * 0.34, 0.006 * H, sh, sh);   // the ledge under the needle roof
      poly(ctx, [[tx - tw * 0.08, fl - th - 0.006 * H], [tx + tw / 2, top], [tx + tw / 2, fl - th - 0.006 * H]], lit);
      poly(ctx, [[tx + tw / 2, fl - th - 0.006 * H], [tx + tw / 2, top], [tx + tw * 1.08, fl - th - 0.006 * H]], sh);
      if (f >= 1) {
        const lw = nw * 0.14, lx = nx + nw / 2 - lw / 2, yb = fl - bh * 0.02;
        ctx.fillStyle = win; ctx.fillRect(lx, yb - bh * 0.14, lw, bh * 0.14);
        poly(ctx, [[lx, yb - bh * 0.14], [lx + lw / 2, yb - bh * 0.20], [lx + lw, yb - bh * 0.14]], win);
        disc(ctx, nx + nw / 2, fl - nh - gh * 0.35, nw * 0.10, win);
        for (const sx of [0.2, 0.62]) ctx.fillRect(tx + tw * sx, fl - th + 0.004 * H, tw * 0.18, th * 0.12);
      }
      return;
    }
    if (k === "castle") {
      const lit = tone("#a6a2ae", row), sh = tone("#6e6a78", row), back = hexMix(lit, UMBER, 0.18), backS = hexMix(sh, UMBER, 0.18);
      const ph = bh * 0.32, fl = floorY - ph, b2 = bh - ph;
      stone(ctx, x, fl, w, ph + ext, H, false, row);
      for (const bx of [0.14, 0.72]) { box(ctx, x + w * bx, fl - b2 * 0.85, w * 0.14, b2 * 0.85, back, backS); crenel(ctx, x + w * bx, fl - b2 * 0.85, w * 0.14, H, 2, row); }
      const kw = w * 0.92, kx = x + w * 0.04, kh = b2 * 0.55;
      box(ctx, kx, fl - kh, kw, kh, lit, sh);
      box(ctx, cx - w * 0.15, top, w * 0.3, b2, lit, sh);   // the donjon, flat crenellated top
      crenel(ctx, cx - w * 0.15, top, w * 0.3, H, 3, row);
      for (const tx of [x, x + w * 0.84]) { box(ctx, tx, fl - b2 * 0.7, w * 0.16, b2 * 0.7, lit, sh); crenel(ctx, tx, fl - b2 * 0.7, w * 0.16, H, 2, row); }
      ctx.fillStyle = sh;   // three shallow pilaster strips on the front
      for (const px of [0.25, 0.45, 0.7]) ctx.fillRect(x + w * px, fl - kh, w * 0.03, kh);
      if (f >= 1) {
        arch(ctx, cx - w * 0.07, floorY, w * 0.14, ph * 0.85);
        const bx = x + w * 0.56, by = fl - kh + 0.01 * H, bw = w * 0.05, bl = kh * 0.75;   // the hanging banner, swallow-tailed
        poly(ctx, [[bx, by], [bx + bw, by], [bx + bw, by + bl], [bx + bw / 2, by + bl - bw], [bx, by + bl]], tone("#b89038", row));
      }
      return;
    }
    const pl = ext;
    if (k === "stepped") {   // two or three setbacks
      const steps = [[1, 0.5], [0.72, 0.3], [0.46, 0.2]];
      let y = floorY;
      for (let j = 0; j < 3; j++) {
        const sw = w * steps[j][0], sh2 = bh * steps[j][1];
        stone(ctx, cx - sw / 2, y - sh2, sw, sh2 + (j ? 0 : pl), H, false, row);
        y -= sh2;
      }
    } else if (k === "hall") {   // stepped stone storeys
      stone(ctx, x, floorY - bh * 0.5, w, bh * 0.5 + pl, H, false, row);
      stone(ctx, x + w * 0.15, floorY - bh * 0.8, w * 0.7, bh * 0.3, H, false, row);
      stone(ctx, x + w * 0.3, top, w * 0.4, bh * 0.2, H, false, row);
      crenel(ctx, x + w * 0.3, top, w * 0.4, H, 3, row);
    } else {
      stone(ctx, x, top, w, bh + pl, H, false, row);
      if (k === "stower") crenel(ctx, x, top, w, H, 3, row);
      else {   // a plain house under a gable roof
        const rh = Math.min(0.5 * w, 0.05 * H);
        poly(ctx, [[x - 0.08 * w, top], [x + w / 2, top - rh], [x + w * 0.3, top]], P.r);
        poly(ctx, [[x + w * 0.3, top], [x + w / 2, top - rh], [x + w * 1.08, top]], P.rs);
      }
    }
    if (f >= 1 && row > 0) openings(ctx, b, i, x, top, w, bh, floorY, H);
  }

  /* ---- new rough figures, drawn here. (x, y) = feet, s = height, f = facing ---- */
  function drawSkel(ctx, x, y, s, f, walk) {
    const sw = Math.sin(walk) * 0.04 * s;
    ctx.fillStyle = BONE; ctx.fillRect(x - 0.08 * s + sw, y - 0.34 * s, 0.035 * s, 0.34 * s); ctx.fillRect(x + 0.045 * s - sw, y - 0.34 * s, 0.035 * s, 0.34 * s);
    poly(ctx, [[x - 0.15 * s, y - 0.25 * s], [x + 0.15 * s, y - 0.25 * s], [x + 0.11 * s, y - 0.70 * s], [x - 0.11 * s, y - 0.70 * s]], "#2c2338");
    poly(ctx, [[x - 0.15 * s, y - 0.25 * s], [x - 0.05 * s, y - 0.25 * s], [x - 0.04 * s, y - 0.70 * s], [x - 0.11 * s, y - 0.70 * s]], "#4a3c5c");
    poly(ctx, [[x - 0.09 * s, y - 0.70 * s], [x, y - 0.60 * s], [x + 0.09 * s, y - 0.70 * s], [x + 0.04 * s, y - 0.74 * s], [x - 0.04 * s, y - 0.74 * s]], "#f0ecdc");   // collar
    ctx.fillStyle = BONE; ctx.fillRect(x + f * 0.12 * s, y - 0.68 * s, 0.03 * s, 0.22 * s);   // arm
    ctx.fillStyle = "#6a4a2c"; ctx.fillRect(x + f * 0.15 * s, y - 0.5 * s, 0.02 * s, 0.5 * s);   // cane
    disc(ctx, x, y - 0.81 * s, 0.075 * s, BONE);
    ctx.fillStyle = "#120a0a"; ctx.fillRect(x - 0.04 * s, y - 0.83 * s, 0.03 * s, 0.025 * s); ctx.fillRect(x + 0.01 * s, y - 0.83 * s, 0.03 * s, 0.025 * s);
    ctx.fillStyle = "#15121c"; ctx.fillRect(x - 0.12 * s, y - 0.88 * s, 0.24 * s, 0.025 * s); ctx.fillRect(x - 0.07 * s, y - 1.0 * s, 0.14 * s, 0.125 * s);   // hat
  }
  function drawCaster(ctx, x, y, s, f, cast) {
    const sh = [[-0.14, -0.55], [0.14, -0.55]];
    ctx.lineCap = "round"; ctx.lineWidth = 0.05 * s; ctx.strokeStyle = "#3a62c8";
    const ends = [[0.30, -0.95 - 0.1 * cast], [0.22, -0.78], [-0.30, -0.95], [-0.24, -0.7]];
    for (let i = 0; i < 4; i++) { const a = i < 2 ? sh[1] : sh[0]; ctx.beginPath(); ctx.moveTo(x + a[0] * s, y + a[1] * s); ctx.lineTo(x + f * ends[i][0] * s, y + ends[i][1] * s); ctx.stroke(); }
    const tri = []; for (let i = 0; i < 6; i++) tri.push([x - 0.22 * s + i * 0.088 * s, y], [x - 0.22 * s + (i + 0.5) * 0.088 * s, y - 0.1 * s]);   // scalloped fur hem
    poly(ctx, [[x - 0.22 * s, y], ...tri.slice(1), [x + 0.14 * s, y - 0.6 * s], [x - 0.14 * s, y - 0.6 * s]], "#3a62c8");
    poly(ctx, [[x - 0.22 * s, y], [x - 0.05 * s, y], [x - 0.04 * s, y - 0.6 * s], [x - 0.14 * s, y - 0.6 * s]], "#5a86e8");
    disc(ctx, x, y - 0.7 * s, 0.1 * s, "#4d79de");
    disc(ctx, x + f * 0.04 * s, y - 0.72 * s, 0.015 * s, "#ffe080"); disc(ctx, x - f * 0.03 * s, y - 0.72 * s, 0.015 * s, "#ffe080");
    if (cast > 0) disc(ctx, x + f * ends[0][0] * s, y + ends[0][1] * s, 0.05 * s * (0.5 + cast), "#b0dcff");
  }
  /* a small dragon: a low wavy serpent body, a blunt head, bat wings, back spikes */
  function drawDrake(ctx, x, y, s, f, walk) {
    for (let i = 12; i >= 0; i--) {
      const px = x - f * (i / 12 * 0.9 - 0.3) * s, py = y - 0.14 * s + Math.sin(i * 0.9 + walk) * 0.07 * s, r = (0.1 * (1 - i / 14) + 0.02) * s;
      if (i % 2 === 0 && i > 0) poly(ctx, [[px - r * 0.5, py - r], [px, py - r * 2.2], [px + r * 0.5, py - r]], "#1c3a30");
      disc(ctx, px, py, r, i % 2 ? "#2f5a4a" : "#3f7360");
      if (i === 8) poly(ctx, [[px, py - r], [px - f * 0.2 * s, py - 0.28 * s], [px - f * 0.02 * s, py - 0.22 * s], [px + f * 0.14 * s, py - 0.3 * s], [px + f * 0.1 * s, py - r]], "#1c3a30");
    }
    const hx = x + f * 0.3 * s, hy = y - 0.14 * s;
    disc(ctx, hx, hy, 0.085 * s, "#3f7360"); disc(ctx, hx + f * 0.03 * s, hy - 0.02 * s, 0.015 * s, "#ffd860");
  }
  /* a titan: rigid stone slabs, no soft parts */
  function drawTitanStone(ctx, x, y, s, f, swing) {
    const L = "#8a8a92", S = "#55555e";
    box(ctx, x - 0.14 * s, y - 0.34 * s, 0.11 * s, 0.34 * s, L, S); box(ctx, x + 0.03 * s, y - 0.34 * s, 0.11 * s, 0.34 * s, L, S);
    box(ctx, x - 0.2 * s, y - 0.72 * s, 0.4 * s, 0.4 * s, L, S);
    box(ctx, x - 0.07 * s, y - 0.9 * s, 0.14 * s, 0.17 * s, L, S);
    box(ctx, x - 0.32 * s, y - 0.7 * s - 0.04 * s * swing, 0.1 * s, 0.38 * s, L, S); box(ctx, x + 0.22 * s, y - 0.7 * s + 0.04 * s * swing, 0.1 * s, 0.38 * s, L, S);
    ctx.fillStyle = "#f0c860"; ctx.fillRect(x - 0.04 * s + f * 0.02 * s, y - 0.84 * s, 0.08 * s, 0.015 * s);
  }

  /* the two armies: kind, x (fraction of W), row (0 front, 1 back) */
  const GODSIDE = [
    { k: "angel", x: 0.45, r: 0 }, { k: "skel", x: 0.40, r: 0 }, { k: "caster", x: 0.36, r: 1 }, { k: "drake", x: 0.43, r: 1 },
    { k: "devil", x: 0.425, r: 0 }, { k: "titan", x: 0.27, r: 1 }, { k: "angel", x: 0.38, r: 1 }, { k: "skel", x: 0.29, r: 0 },
    { k: "caster", x: 0.22, r: 0 }, { k: "drake", x: 0.24, r: 1 },
  ];
  const MONSTERS = [
    { v: 0, x: 0.55, r: 0 }, { v: 1, x: 0.58, r: 1 }, { v: 2, x: 0.62, r: 0 }, { v: 3, x: 0.66, r: 1 }, { v: 4, x: 0.70, r: 0 },
    { v: 5, x: 0.74, r: 1 }, { v: 0, x: 0.78, r: 0 }, { v: 2, x: 0.82, r: 1 }, { v: 4, x: 0.56, r: 1 }, { v: 1, x: 0.67, r: 0 },
  ];
  const CLIMB = MONSTERS.map((m, j) => j).sort((a, b) => MONSTERS[a].x - MONSTERS[b].x).slice(0, 4);   // the monsters with the lowest x climb the wall (the fourth only in assault 2)
  /* in a sally: the angels and drakes (by GODSIDE index) fly right of the wall in two held positions [x (W), height above the wall's top (H)]; the skeletons and the devil stand in a file outside the gate at gx (W) */
  const SALLY = {
    0: { air: [[0.56, 0.00], [0.58, 0.06]] }, 6: { air: [[0.62, 0.08], [0.60, 0.02]] },
    3: { air: [[0.64, 0.10], [0.66, 0.04]] }, 9: { air: [[0.58, 0.10], [0.62, 0.03]] },
    1: { gx: 0.53 }, 7: { gx: 0.555 }, 4: { gx: 0.58 },
  };

  /* form 2's damage, drawn over it: cracks through, spikes snapped off, pieces knocked loose */
  function damage(ctx, ox, oy, hT, dmg, tSince, floorY) {
    if (dmg <= 0) return;
    const rx = 0.5 * hT, ry = 0.45 * hT, S = hT / 300;
    ctx.save();
    ctx.lineCap = "butt"; ctx.lineJoin = "miter";
    for (let k = 0; k < 8; k++) {
      const a = -Math.PI + (k + 0.5) / 8 * Math.PI * 2 + (hash1(k * 5 + 1) - 0.5) * 0.4;
      const len = clamp(dmg * 1.3 - hash1(k * 5 + 2) * 0.3, 0, 1);
      if (len <= 0) continue;
      const pts = [[ox + Math.cos(a) * rx * 0.12, oy + Math.sin(a) * ry * 0.12]];
      for (let s = 1; s <= 5; s++) {
        const f = s / 5 * len, j = (hash1(k * 11 + s) - 0.5) * 0.25;
        pts.push([ox + Math.cos(a + j) * rx * (0.12 + 0.85 * f), oy + Math.sin(a + j) * ry * (0.12 + 0.85 * f)]);
      }
      ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
      ctx.strokeStyle = "#e0402c"; ctx.lineWidth = 7 * S + 2; ctx.stroke();
      ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
      ctx.strokeStyle = "#0b0505"; ctx.lineWidth = 4 * S + 1; ctx.stroke();
    }
    /* pieces knocked off the body: dark holes where they were, the chunks thrown and left on the floor */
    for (let k = 0; k < 6; k++) {
      const a = k / 6 * Math.PI * 2 + 0.4, t0 = 0.05 + k * 0.1;
      const hit = lin(dmg, t0, t0 + 0.04);
      if (hit <= 0) continue;
      const bx = ox + Math.cos(a) * rx * 0.75, by = oy + Math.sin(a) * ry * 0.75, r = (14 + 12 * hash1(k + 40)) * S * 2;
      poly(ctx, [[bx - r, by], [bx - r * 0.3, by - r], [bx + r, by - r * 0.4], [bx + r * 0.6, by + r * 0.8]], "#120a0a");
      const tt = Math.min(tSince - t0 * 0, 0.9) * hit;
      const px = bx + Math.cos(a) * rx * 0.55 * tt * 1.4, py = Math.min(floorY - r * 0.4, by - hT * 0.25 * Math.sin(Math.min(tt, 0.45) * Math.PI) + hT * 0.9 * tt * tt);
      poly(ctx, [[px - r, py], [px - r * 0.3, py - r * 0.9], [px + r, py - r * 0.3], [px + r * 0.5, py + r * 0.5]], k % 2 ? "#2a1210" : "#7a1c1c");
    }
    ctx.restore();
  }

  /* the hole in Rex's ceiling: dark void through the rock, jagged rim, chips around it */
  function hole(ctx, hx, hcy, floorY, tf) {
    const p = lin(tf, 1.0, 1.4);   // it tears open as the beam reaches the ceiling
    if (p <= 0) return;
    const rx = 0.06 * G.W * p, ry = 0.085 * G.H * p, N = 16, torn = [], rim = [];
    for (let i = 0; i < N; i++) {   // a ragged ring round (hx, hcy), wholly in frame
      const a = i / N * 6.283, j = 0.72 + 0.5 * hash1(i + 70);
      rim.push([hx + Math.cos(a) * rx * j, hcy + Math.sin(a) * ry * j]);
      const t = 1.25 + 0.2 * hash1(i + 80);
      torn.push([hx + Math.cos(a) * rx * j * t, hcy + Math.sin(a) * ry * j * t]);
    }
    /* torn dark-red lip, then the void with a rim glow through it */
    poly(ctx, torn, "#3a0e12");
    poly(ctx, rim, "#1a0c2c");
    ctx.save(); ctx.beginPath(); rim.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.clip();
    disc(ctx, hx, hcy, rx * 0.9, "rgba(120,70,190,0.35)");
    disc(ctx, hx, hcy, rx * 0.5, "rgba(190,150,255,0.35)");
    ctx.strokeStyle = "rgba(190,150,255,0.55)"; ctx.lineWidth = 0.008 * G.H;
    ctx.beginPath(); rim.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.stroke();
    ctx.restore();
    /* broken rock falling from the rim, in a loop once it is open */
    for (let i = 0; i < 14; i++) {
      const q = rim[(i * 7 + 2) % rim.length], s = (0.01 + 0.014 * hash1(i + 90)) * G.H;
      const f = (tf - 1.2) * 0.3 + hash1(i + 100);
      if (tf < 1.2) continue;
      const u = f % 1, cx = q[0] + (hash1(i + 110) - 0.5) * 0.06 * G.W * u, cy = q[1] + u * u * (floorY - q[1]);
      poly(ctx, [[cx - s, cy + s], [cx - s * 0.4, cy - s], [cx + s, cy - s * 0.2], [cx + s * 0.8, cy + s]], i % 2 ? "#4a2a1c" : "#221510");
    }
  }

  function draw(ctx) {
    const F = window.GenFig;
    if (!F) return;
    const W = G.W, H = G.H, span = Math.min(W, H);
    const sc = G.sceneSpan("valkhar"), D = sc.t1 - sc.t0;
    const T = G.BEAT_START[G.beat] - sc.t0 + G.local;
    /* the key times, fractions of the scene */
    const T_FIGHT = 5.0, T_TIME = 0.30 * D, T_WAR = 0.45 * D, T_STALE = 0.62 * D, T_BREAK = 0.80 * D, T_FLEE = 0.88 * D;
    const tf = T - T_FLEE, ts = T - T_BREAK;
    const p4 = lin(T, T_TIME, T_WAR);   // the land fills

    place(W, H);
    pocket(ctx, W, H);
    const hx = W * HX, ceilY = roofY(hx), floorY = groundY(hx);   // the hole is cut in the roof at the hole's x
    const hcy = Math.max(ceilY + 0.11 * H, 0.22 * H);   // its centre: low enough that the whole tear is in frame

    /* the land: buildings, then the wall, then the meat */
    if (p4 > 0) {
      const pass = r => BUILD.forEach((b, i) => { if (b.r === r) building(ctx, b, W, H, p4, i); });
      pass(0); pass(1); terrace(ctx, W, H, p4); pass(2);
    }
    meat(ctx, W, H, 0, p4, T);
    heaps(ctx, W, H, T);
    const sg = siegePhase(T);   // the siege: which assault or sally, and seconds into it
    warWall(ctx, W, H, sg, p4);
    warFire(ctx, W, H, T);

    /* form 2, on the right */
    const hT = 0.204 * H, ox = W * OX, oFoot = groundY(ox);
    const oy = oFoot - 0.45 * hT;
    const dmg = clamp(lin(T, T_BREAK, T_BREAK + 3.2), 0, 1);
    const fall = lin(T, T_BREAK, T_BREAK + 2.4);
    const battle = T >= T_FIGHT && T < T_TIME;
    const lash = battle ? Math.max(0, Math.sin(G.t * 1.7 * 2.0)) : 0;
    const fight = battle ? lin(T, T_FIGHT, T_FIGHT + 0.6) * (1 - lin(T, T_TIME - 1, T_TIME)) : 0;

    /* the beam schedule, tied to T: one god at a time, then overlapping pairs, then fast alternation */
    const ORDER = ["ulden", "almur", "maelu"], beams = [];
    for (let j = 0; j < 3; j++) beams.push({ k: ORDER[j], t0: T_FIGHT + 1.2 * j, dur: 0.9 });
    for (let j = 0; j < 7; j++) beams.push({ k: ORDER[j % 3], t0: 8.5 + 0.7 * j, dur: 0.8 });
    for (let j = 0; j < 9; j++) beams.push({ k: ORDER[j % 3], t0: 13 + 0.35 * j, dur: 0.5 });
    /* form 2's three lashes, one god each (time, target): each answers that god's beam; the hit lands 0.08 s later and the god cannot fire for 1.25 s */
    const LASHES = [{ t: 10.0, k: "almur" }, { t: 12.3, k: "maelu" }, { t: 14.6, k: "ulden" }];
    const STUN = 1.25;
    const knockOf = k => {   // 0..1: out in 0.15 s, held to 0.65 s, back by 1.25 s after the hit
      for (const L of LASHES) if (L.k === k) { const h = T - L.t - 0.08; if (h < 0 || h >= STUN) return 0; return h < 0.15 ? 1 - Math.pow(1 - h / 0.15, 2) : h < 0.65 ? 1 : 1 - smooth(lin(h, 0.65, STUN)); }
      return 0;
    };
    const lit = m => { for (const L of LASHES) if (L.k === m.k && T >= L.t + 0.08 && m.t0 < L.t + 0.08 + STUN) return false; return true; };   // a beam of the hit god is cut at the hit, or skipped if it starts in the window
    const beamOf = k => { for (let b = 0; b < beams.length; b++) { const m = beams[b]; if (m.k === k && T >= m.t0 && T < m.t0 + m.dur && lit(m)) return { b, age: T - m.t0 }; } return null; };
    let lp = null, f2dx = 0;   // the lash whose rear / snap / ease-back (-0.4 to 0.7 s round TL) holds form 2's pose now
    LASHES.forEach((L, i) => { const u = T - L.t; if (u >= -0.4 && u < 0.7) lp = { i, L, u }; });
    let hit = 0;   // form 2's recoil snap: the first 0.15 s of any beam
    if (fight > 0) for (const m of beams) if (T >= m.t0 && T < m.t0 + 0.15 && lit(m)) hit = 1;

    /* the gods: in from the left, the fight, the chase */
    const gods = [];
    for (let i = 0; i < 5; i++) {
      const g = SIEGE_GODS[i], k = g.kind; let h = 0.6 * G.GOD_H * H;
      const tx = W * HERE[k];
      const arrive = lin(T, 0.8 + i * 0.2, 2.4 + i * 0.2);   // in from the left from about 1 s, all in by ~3 s
      const nStr = 4 + (i % 2);   // strides: each holds a pose, then snaps forward
      const stepped = held(arrive * nStr, 1, 0.3) / nStr;
      const settle = arrive >= 1 && T < 2.4 + i * 0.2 + 0.3 ? 0.01 * H : 0;   // a one-step dip on landing
      let x = mix(-0.2 * W, tx, stepped), y = (k === "orochronus" ? 0.40 * H : groundY(x)) + settle, face = 1;
      const walking = arrive > 0 && arrive < 1;
      let sway = Math.sin(G.t * 0.5 + g.ph) * 0.006 * span, chase = null;
      const go = k === "maelu" ? 2.0 : 2.9, dur = k === "maelu" ? 2.0 : 2.6, tq = held(tf, 0.2, 0.5);   // they stay on their spots until form 3 is well up the beam, then follow it
      if ((k === "almur" || k === "maelu") && tq > go) {   // the chase: after the horse, to the hole, then up through it
        const off = (k === "almur" ? 0.035 : -0.035) * W;
        const endY = hcy - 0.05 * H;   // short holds: still a fast chase
        const x0 = x, y0 = y;   // where they stand in the war
        chase = { go, dur, x0, off, endY, tq };
        const rise = lin(tq, go, go + dur);
        x = mix(x0, hx + off, smooth(lin(tq, go + 0.3, go + dur)));   // lift off first, drift to the hole while rising: a steep climb, not a run over the roofs
        y = mix(y0, endY, rise * rise);   // eases in: a slow first moment off the spot, then a launch
        face = hx < x ? -1 : 1;
        sway = 0;
        h *= mix(1, 0.35, held(rise * 6, 1, 0.3) / 6);   // war size at lift-off, shrinking in held steps to the hole
      }
      const striker = k === "almur" || k === "maelu" || k === "ulden";
      const bo = striker && fight > 0 ? beamOf(k) : null;
      const strike = bo ? fight : 0;
      const back = bo && bo.age < 0.15 ? 0.004 * W * face : 0;   // a held step back as it fires
      gods.push({ g, k, h, x: x + sway - back, yFoot: y + sway, face, strike, walking, chase, a: arrive > 0 ? 1 : 0 });
    }

    /* form 3 (the centipede-horse) and its beam, hole and run */
    const hh = 0.18 * H;   // twice r6's, still smaller than form 2
    const wx = ox - 0.01 * W, wy = oy - 0.28 * hT;   // the wound: form 2's eye, where the bolt starts
    let horse = null;
    if (tf > 1.2) {   // head first out of the wound (clipped to above it) over ~0.7 s, then up the bolt's track into the hole
      const u = lin(tf, 1.2, 1.9), r = smooth(lin(tf, 1.9, 3.9));
      const pyW = wy + hh - u * 2 * hh;   // the pivot rises, so the head leads and the tail leaves the wound last
      horse = { x: mix(wx, hx, r), y: mix(pyW, hcy - 0.9 * hh, r), h: hh, rot: Math.PI / 2, pose: "run", wy };
    }

    if (tf > 0) hole(ctx, hx, hcy, floorY, tf);

    /* Serus: the biggest of the gods (about 2.75 x Almur), near-black, hanging in the upper left behind and above the four */
    const serus = gods[4];
    if (serus.a > 0) {
      const sh = 2.75 * 0.6 * G.GOD_H * H, sy = roofY(serus.x) + 0.75 * sh;
      ctx.save();
      ctx.filter = "brightness(0.12)";
      F.drawGod(ctx, serus.x, sy, sh, ORB_STYLE.orochronus, { a: 1, face: 1, kind: "orochronus", crown: CROWN.orochronus, ph: serus.g.ph, gait: serus.walking ? G.t * 3 : 0 });
      ctx.restore();
    }

    /* form 2 */
    ctx.save();
    const tLive = G.t;
    if (ts > 0) G.t = 1.3;   // the drawing reads G.t: held while it dies
    const charge = lin(tf, 0, 1.0), crack = lin(tf, 1.2, 1.9);   // form 2 charges, then splits and dims as form 3 leaves it
    const slump = held(lin(tf, 1.2, 1.9) * 3, 1, 0.3) / 3;   // emptied: three snaps down and over
    ctx.translate(0, 0.02 * H * slump);
    /* it notices the gods: a held rear back at 3.6 s, then a forward lean kept through the fight; each hit knocks it back */
    if (T >= 3.6 && T < T_TIME) {
      const rear = T < 4.1, rec = hit ? 0.005 * W : 0;
      let pdx = rear ? 0.008 * W : -0.004 * W + rec, prot = rear ? 3 : -2;
      if (lp) {   // a lash: rear back (eased out), snap forward and hold, then ease back to the lean
        const u = lp.u;
        if (u < 0) { const w = 1 - Math.pow(1 - lin(u, -0.4, 0), 2); pdx = mix(-0.004 * W, 0.008 * W, w); prot = mix(-2, 3, w); }
        else if (u < 0.3) { const s = lin(u, 0, 0.06); pdx = mix(0.008 * W, -0.010 * W, s); prot = mix(3, -4, s); }
        else { const e = smooth(lin(u, 0.3, 0.7)); pdx = mix(-0.010 * W, -0.004 * W + rec, e); prot = mix(-4, -2, e); }
      }
      f2dx = pdx;
      ctx.translate(ox, oFoot);
      ctx.translate(pdx, 0); ctx.rotate(prot * Math.PI / 180);
      ctx.translate(-ox, -oFoot);
    }
    const jolt = fight > 0 ? (lp && lp.u < 0.3 ? 0 : Math.sin(G.t * 40) * 0.006 * span * (0.3 + lash)) : charge * (1 - lin(tf, 1.0, 1.5)) * Math.sin(G.t * 55) * 0.008 * span * charge;
    if (charge > 0) { ctx.filter = `brightness(${((1 + 0.6 * charge) * (1 - 0.88 * crack)).toFixed(3)})`; ctx.shadowColor = "rgba(255,40,50,0.9)"; ctx.shadowBlur = 0.04 * H * charge * (1 - crack); }
    F.drawTitan(ctx, ox + jolt, oFoot, hT, "obrokxus", {
      a: 1, face: -1, pose: "stand", look: { x: gods[0].x, y: gods[0].yFoot - 0.5 * gods[0].h }, ph: 0.7,
      tilt: -0.4 * fall - 0.07 * slump, dead: fall > 0.5,
    });
    G.t = tLive;
    ctx.restore();
    /* flat impact marks where the beams land, for each beam's first 0.2 s */
    if (fight > 0) for (let b = 0; b < beams.length; b++) {
      const m = beams[b], age = T - m.t0;
      if (age < 0 || age >= 0.2 || !lit(m)) continue;
      const rgb = SIEGE_GODS.find(s => s.kind === m.k).rgb, n = 8, pts = [];
      for (let j = 0; j < n * 2; j++) {
        const a = j / (n * 2) * 6.283, r = (j % 2 ? 0.0028 : 0.006 + 0.0015 * hash1(b * 16 + j + 500)) * W;
        pts.push([ox + Math.cos(a) * r, oy + Math.sin(a) * r]);
      }
      poly(ctx, pts, `rgba(${rgb},0.9)`);
    }
    ctx.save(); ctx.translate(0, 0.02 * H * slump);
    damage(ctx, ox, oy, hT, dmg, ts, oFoot);
    ctx.restore();
    if (T < T_BREAK + 1) drawName(ctx, ox, oFoot + 12, 1, "OBROKXUS", 0);

    /* rough r17: form 2 lashes back at Almur, three held poses (wind-up 9.6-10.0, lash 10.0-10.4, aftermath 10.4-11.2) */
    const lashFx = () => {   // called after the gods loop so Almur does not cover it
      if (!(fight > 0 && T >= 9.6 && T < 17)) return;
      LASHES.forEach((L, li) => {
        const u = T - L.t, hu = u - 0.08, gx = W * HERE[L.k], gy = groundY(gx);
        const gd = gods.find(e => e.k === L.k), sy = gd.yFoot - (L.k === "almur" ? 0.12 : L.k === "maelu" ? 0.45 : 0.5) * gd.h;
        if (u >= -0.4 && u < 0.3) {   // the eye flare (wind-up), then the ragged bolt, one held shape per 1/12 s
          const gr = lin(u, -0.4, 0), fo = 1 - lin(u, 0.22, 0.3), ex = ox + f2dx, ey = oy;
          ctx.save(); ctx.globalCompositeOperation = "lighter";
          disc(ctx, ex, ey, 0.035 * H * 0.6 * gr * fo, `rgba(255,40,50,${0.3 * gr * fo})`);
          disc(ctx, ex, ey, 0.009 * H * 0.6 * gr * fo, `rgba(255,245,240,${0.6 * gr * fo})`);
          ctx.restore();
          if (u >= 0) {
            const tip = Math.min(1, u / 0.08), thin = 1 - lin(u, 0.22, 0.3), sd = li * 977 + Math.floor(u * 12) * 131;
            const dx = gx - ex, dy = sy - ey, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, N = 14, cum = [0], mid = [];
            for (let i = 1; i < N; i++) cum.push(cum[i - 1] + 0.5 + 1.1 * hash1(sd + i * 7 + 800));   // uneven steps, 0.5x to 1.6x
            for (let i = 0; i < N; i++) {
              const k = cum[i] / cum[N - 1] * tip, e = i === 0 || i === N - 1 ? 0 : (hash1(sd + i * 11 + 900) - 0.5) * 2 * (hash1(sd + i * 13 + 950) < 0.3 ? 0.12 : 0.35 + 0.65 * hash1(sd + i * 17 + 970)) * 0.035 * H;
              mid.push([ex + dx * k + nx * e, ey + dy * k + ny * e, mix(0.004, 0.014, k) * H * thin]);
            }
            for (const [f, c] of [[1, "#7a1220"], [0.4, "#f4d8d0"]]) {
              poly(ctx, mid.map(q => [q[0] + nx * q[2] * f, q[1] + ny * q[2] * f]).concat(mid.map(q => [q[0] - nx * q[2] * f, q[1] - ny * q[2] * f]).reverse()), c);
            }
          }
        }
        if (hu < 0) return;
        const sc = 1 - lin(T, 16, 17);   // the scorch stays on the ground under the god through the fight
        if (sc > 0) {
          const sp = [], sr = [];
          for (let j = 0; j < 12; j++) {
            const a = j / 12 * 6.283, r = (j % 2 ? 0.6 : 1) * (0.75 + 0.25 * hash1(li * 40 + j + 760)) * sc;
            sp.push([gx + Math.cos(a) * 0.0225 * W * r, gy + Math.sin(a) * 0.0045 * H * r]);
            sr.push([gx + Math.cos(a) * (0.0225 * W * r + 0.0015 * H * sc), gy + Math.sin(a) * (0.0045 * H * r + 0.0015 * H * sc)]);
          }
          poly(ctx, sr, "#7a1220");   // the ember rim and the cracks, under the dark mark
          for (let c = 0; c < 3; c++) {
            const a = (c * 2.1 + 0.4 + hash1(li * 30 + c + 790) * 0.8), len = 0.01 * W * sc, w = 0.0012 * H * sc, x0 = gx + Math.cos(a) * 0.0225 * W * 0.8 * sc, y0 = gy + Math.sin(a) * 0.0045 * H * 0.8 * sc;
            const ex = x0 + Math.cos(a) * len, ey = y0 + Math.sin(a) * len * 0.5, mx = (x0 + ex) / 2 + (hash1(li * 30 + c + 800) - 0.5) * len * 0.3, my = (y0 + ey) / 2 + (hash1(li * 30 + c + 810) - 0.5) * len * 0.2;
            poly(ctx, [[x0, y0 - w], [mx, my - w], [ex, ey], [mx, my + w], [x0, y0 + w]], "#7a1220");
          }
          poly(ctx, sp, "#120c0e");
        }
        const sx = gx;
        if (hu < 0.3) {   // the burst: full size at once, gone by 0.30 s
          const bf = 1 - lin(hu, 0, 0.3);
          for (const [f, c] of [[1, "#7a1220"], [0.55, "#f4d8d0"]]) {
            const bp = [];
            for (let j = 0; j < 12; j++) { const a = j / 12 * 6.283, r = (j % 2 ? 0.45 : 1) * (0.7 + 0.3 * hash1(j + 720)) * 0.015 * W * f * bf; bp.push([sx + Math.cos(a) * r, sy + Math.sin(a) * r]); }
            poly(ctx, bp, c);
          }
        }
        if (hu < 0.9) {   // five small rock shards: three thrown left and up, two right and up, out of the god's body within 0.15 s, falling to the ground line
          for (let i = 0; i < 5; i++) {
            const sz = (0.005 + 0.004 * hash1(i + 420)) * W * 0.5, r = hu * (2 + 3 * hash1(i + 430)) * (i % 2 ? 1 : -1);
            const dir = i < 3 ? -1 : 1, dist = (0.03 + 0.03 * hash1(i + 740)) * W, peak = (0.03 + 0.04 * hash1(i + 750)) * H, tp = 0.18;
            const e2 = 1 - Math.pow(1 - Math.min(1, hu / 0.4), 2);   // sideways: most of the way in the first 0.15 s, then a slow drift to the full distance
            const cx = sx + dir * dist * e2, cy = Math.min(sy - 2 * peak / tp * hu + peak / (tp * tp) * hu * hu, gy - sz);
            const cp = [];
            for (let j = 0; j < 5; j++) { const a = j / 5 * 6.283 + r + 0.5 * hash1(i * 9 + j + 460), rr = sz * (0.55 + 0.45 * hash1(i * 9 + j + 480)); cp.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
            Paint.litShade(ctx, () => { ctx.beginPath(); cp.forEach((q, j) => (j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); }, cx - sz * 0.4, "#9a5a46", "#52302c");
          }
        }
      });
    };

    /* form 2 blasts the hole: its eye flares, a ragged flickering bolt runs to the roof, rock bursts out and a flash ring spreads */
    if (tf > 0.85 && tf < 1.6) {
      const ex = ox - 0.01 * W, ey = oy - 0.28 * hT, fa = lin(tf, 0.85, 1.0) * (1 - lin(tf, 1.05, 1.25));
      if (fa > 0) {
        ctx.save(); ctx.globalCompositeOperation = "lighter";
        disc(ctx, ex, ey, 0.035 * H * fa, `rgba(255,40,50,${0.5 * fa})`);
        disc(ctx, ex, ey, 0.009 * H * fa, `rgba(255,245,240,${fa})`);
        ctx.restore();
      }
      if (tf > 1.0) {
        const thin = 1 - lin(tf, 1.25, 1.6), al = lin(tf, 1.0, 1.05), fl = Math.floor(tf / 0.06);
        const dx = hx - ex, dy = hcy - ey, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, N = 10, mid = [];
        for (let i = 0; i < N; i++) {
          const k = i / (N - 1), off = i === 0 || i === N - 1 ? 0 : (hash1(fl * 31 + i * 7 + 200) - 0.5) * 2 * (0.015 + 0.015 * hash1(fl * 17 + i + 300)) * H;
          mid.push([ex + dx * k + nx * off, ey + dy * k + ny * off, mix(0.005, 0.035, k) * H * thin]);
        }
        ctx.save(); ctx.globalAlpha = al;
        for (const [f, c] of [[1, "#7a1220"], [0.4, "#f4d8d0"]]) {
          poly(ctx, mid.map(q => [q[0] + nx * q[2] * f, q[1] + ny * q[2] * f]).concat(mid.map(q => [q[0] - nx * q[2] * f, q[1] - ny * q[2] * f]).reverse()), c);
        }
        ctx.restore();
        const s = tf - 1.0, fade = 1 - lin(tf, 1.4, 1.6);
        if (fade > 0) {
          ctx.save(); ctx.globalAlpha = fade;
          for (let i = 0; i < 12; i++) {   // rock flung out of the hole, falling
            const vx = (hash1(i + 400) - 0.5) * 0.24 * W, vy = -(0.15 + 0.25 * hash1(i + 410)) * H, sz = (0.008 + 0.014 * hash1(i + 420)) * H, r = s * (4 + 6 * hash1(i + 430));
            const cx = hx + vx * s, cy = hcy + vy * s + 1.2 * H * s * s, c = Math.cos(r) * sz, sn = Math.sin(r) * sz;
            const cp = [[cx - c + sn, cy - sn - c], [cx + c + sn, cy + sn - c], [cx + c - sn * 0.5, cy + sn + c * 0.5], [cx - c * 0.6, cy - sn * 0.6 + c]];
            Paint.litShade(ctx, () => { ctx.beginPath(); cp.forEach((q, j) => (j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); }, cx - sz * 0.4, "#3a2a26", "#1a1214");
          }
          ctx.restore();
        }
        const rf = lin(tf, 1.0, 1.4);
        if (rf < 1) {
          ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.strokeStyle = `rgba(255,200,190,${0.8 * (1 - rf)})`; ctx.lineWidth = 0.012 * H * (1 - rf) + 1;
          ctx.beginPath(); ctx.arc(hx, hcy, (0.02 + 0.12 * rf) * H, 0, 6.283); ctx.stroke(); ctx.restore();
        }
        G.shake = Math.max(G.shake, 0.5 * al * thin);
      }
    }

    /* the armies at the wall: appear in turn, clash in the war, hold apart in the stalemate */
    const ARMY_K = 2 / 3;   // owner 2026-12-05: army figures a third smaller; the gods, form 2, the wall and the buildings keep the r5 size
    const war = T >= T_WAR && T < T_STALE;
    if (T >= 20.0 && T < T_BREAK + 3) {
      const rows = [1, 0];
      for (const row of rows) {
        GODSIDE.forEach((u, i) => {
          if (u.r !== row) return;
          const T0g = 20.0 + i * 0.4;
          if (T < T0g) return;   // whole or not at all
          const clash = Math.min(front(T), 0.47 - u.x) * W;   // the whole line moves in held steps; the god side stops short of the wall
          const postX = u.x * W + clash;
          const stepW = 0.03 * W, nSt = Math.ceil((postX + stepW) / stepW), kSt = Math.floor((T - T0g) * 6) + 1;
          const marching = kSt <= nSt;   // marching in from the city's edge, one held step every 1/6 s
          let x = marching ? postX - (nSt - kSt) * stepW : postX;
          let y = groundY(x) + (u.r ? -0.01 : 0.025) * H;
          const sl = sg.k === "s" ? SALLY[i] : null;   // a sally: over the wall and out
          if (sl && sl.air) { const a = sl.air[Math.floor(sg.t / 0.6) % 2]; x = a[0] * W; y = groundY(WALL * W) - 0.22 * H - a[1] * H; }
          else if (sl) { x = sl.gx * W; y = groundY(x) + (u.r ? -0.01 : 0.025) * H; }
          const s =0.072 * H * ARMY_K, walk = marching ? Math.PI * kSt + Math.PI / 2 : G.t * 4 + i;
          const o = { a: 1, face: 1, walk: marching || war ? walk : 0, ph: i, pose: war ? "fight" : "march", lunge: war ? 0.5 + 0.5 * Math.sin(G.t * 3 + i * 1.7) : 0 };
          if (sl && sl.air) o.pose = "fight";
          ctx.save();
          if (u.k === "angel") GenHosts.drawAngel(ctx, x, y, s, o);
          else if (u.k === "devil") GenHosts.drawDevil(ctx, x, y, s, o);
          else { if (u.k === "skel") drawSkel(ctx, x, y, s, 1, o.walk); else if (u.k === "caster") drawCaster(ctx, x, y, s, 1, war ? o.lunge : 0); else if (u.k === "drake") drawDrake(ctx, x, y, s * 0.8, 1, marching ? kSt * 2.2 + i : G.t * 3 + i); else drawTitanStone(ctx, x, y, 0.132 * H * ARMY_K, 1, marching ? (kSt % 2 ? 1 : -1) : war ? Math.sin(G.t * 3 + i) : 0); }
          ctx.restore();
        });
        MONSTERS.forEach((u, i) => {
          if (u.r !== row) return;
          let q = 0; MONSTERS.forEach((w, j) => { const dj = Math.abs(w.x - OX), di = Math.abs(u.x - OX); if (dj < di || (dj === di && j < i)) q++; });   // rank by nearness to the nest, ties by index
          const T0m = 21.0 + q * 0.4;
          if (T < T0m) return;
          const clash = Math.max(front(T), 0.53 - u.x) * W;   // and the monsters stop short of it
          let x = u.x * W + clash;
          if (Math.abs(x - ox) < 0.075 * W) x = ox + (x < ox ? -0.075 : 0.075) * W;   // keep form 2's nest clear
          const y = groundY(x) + (u.r ? -0.01 : 0.025) * H;
          const sm = 0.072 * H * ARMY_K, stM = Math.floor((T - T0m) * 6), rising = stM < 3;   // sprouting: three held steps up through the land
          const cj = sg.k === "a" ? CLIMB.indexOf(i) : -1;   // an assault: the lowest-x monsters climb the wall's right face (the fourth, in assault 2, stands on its top)
          if (cj >= 0 && cj < (sg.n === 2 ? 4 : 3)) {
            const wfl = groundY(WALL * W), wtop = wfl - 0.22 * H;
            ctx.save();
            if (cj === 3) ctx.translate(WALL * W + 0.006 * W, wtop);
            else { ctx.translate(WALL * W + (0.022 + 0.007 * cj) * W, wfl - [0.25, 0.55, 0.85][Math.min(2, Math.floor(sg.t / 1.2))] * 0.22 * H); ctx.rotate(1.2); }
            GenHosts.drawAbom(ctx, 0, 0, sm, { a: 1, face: -1, walk: G.t * 4 + i, ph: i, pose: "fight", lunge: 0.5 + 0.5 * Math.sin(G.t * 3 + i * 1.3), variant: u.v });
            ctx.restore();
            return;
          }
          ctx.save();
          if (rising) { ctx.beginPath(); ctx.rect(x - 2 * sm, y - 4 * sm, 4 * sm, 4 * sm); ctx.clip(); ctx.translate(0, [0.65, 0.3, 0][stM] * sm); }
          GenHosts.drawAbom(ctx, x, y, sm, { a: 1, face: -1, walk: war ? G.t * 4 + i : 0, ph: i, pose: war ? "fight" : "march", lunge: war ? 0.5 + 0.5 * Math.sin(G.t * 3 + i * 1.3) : 0, variant: u.v });
          ctx.restore();
          if (rising) chips(ctx, x, y, H, 1000 + i * 100 + stM * 30, (T - T0m) * 6 - stM, "#6e2428");
        });
      }
    }

    /* form 3 */
    if (horse) {
      ctx.save();
      if (tf < 2.1) { ctx.beginPath(); ctx.rect(0, 0, W, horse.wy + lin(tf, 1.85, 2.1) * H); ctx.clip(); }   // still inside the wound below this line
      if (tf > 1.9) { ctx.beginPath(); ctx.rect(0, hcy, W, H - hcy); ctx.clip(); }   // gone at the void
      ctx.translate(horse.x, horse.y - horse.h * 0.2);
      if (horse.rot) ctx.rotate(horse.rot);
      ctx.translate(-horse.x, -(horse.y - horse.h * 0.2));
      F.drawTitan(ctx, horse.x, horse.y, horse.h, "centihorse", { a: 1, face: -1, pose: horse.pose, look: { x: horse.x - 100, y: horse.y }, ph: 0.7 });
      ctx.restore();
    }

    /* the gods, in front (Serus is behind, drawn above) */
    for (const e of gods) {
      if (e.k === "orochronus" || e.a <= 0 || e.yFoot < -e.h * 1.5) continue;
      ctx.save();
      if (e.chase) {   // free in the air while they climb; only once they reach the hole are they cut to its outline
        const hp = lin(tf, 1.0, 1.4), hry = 0.085 * H * Math.max(hp, 0.01), hrx = 0.06 * W * Math.max(hp, 0.01) * 0.9;
        const c = smooth(lin(e.chase.tq, e.chase.go + e.chase.dur - 0.5, e.chase.go + e.chase.dur));
        if (c > 0) {
          const rx = mix(W, hrx, c), ry = mix(H, hry * 0.9, c);
          ctx.beginPath(); ctx.rect(0, hcy + 0.8 * hry, W, H);
          ctx.moveTo(hx + rx, hcy);
          ctx.ellipse(hx, hcy, rx, ry, 0, 0, 6.283); ctx.clip();
        }
      }
      const kb = fight > 0 ? knockOf(e.k) : 0;   // knocked back and tilted by form 2's lash, pivot at the foot (Ulden's thread is redrawn to the canvas bottom, so it stays attached at the full 6 degrees)
      const kbm = e.k === "maelu" ? 2 : 1;   // owner r18b: Maelu's knock-back "About double" (it did not show against his wide wings)
      if (kb > 0) { ctx.translate(e.x, e.yFoot); ctx.translate(-0.012 * W * kb * kbm, 0); ctx.rotate(-6 * kb * kbm * Math.PI / 180); ctx.translate(-e.x, -e.yFoot); }
      const k = e.k, hand = F.godHand(k, e.x, e.yFoot, e.h, { face: e.face }, ox, oy);
      if (e.strike > 0.05) {
        drawTintBeam(ctx, hand.x, hand.y, ox, oy, e.g.rgb, e.strike);
        const al = k === "almur", halo = al ? "210,70,48" : e.g.rgb;
        const core = al ? "255,200,110" : e.g.rgb.split(",").map(v => Math.round(255 - (255 - +v) * 0.3)).join(",");
        ctx.save();
        ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(hand.x, hand.y); ctx.lineTo(ox, oy);
        ctx.strokeStyle = `rgba(${halo},${0.22 * e.strike})`; ctx.lineWidth = 30 * H / 900; ctx.stroke();
        ctx.strokeStyle = `rgba(${core},${0.9 * e.strike})`; ctx.lineWidth = 9 * H / 900; ctx.stroke();
        ctx.restore();
      }
      F.drawGod(ctx, e.x, e.yFoot, e.h, ORB_STYLE[k], {
        a: 1, face: e.face, kind: k, crown: CROWN[k], wings: k === "maelu",
        reach: { x: ox, y: oy, amt: e.strike }, ph: e.g.ph, walk: e.walking ? G.t * 8 : 0,
        cyc: G.t * 1.7 + e.g.ph, cw: fight, bind: T >= T_BREAK ? 1 : 0,
        mood: T >= T_BREAK ? "sad" : battle ? "angry" : "ok",
      });
      if (e.yFoot > 0.5 * H) drawName(ctx, e.x, e.yFoot + 12, 1, e.g.name, 0);
      ctx.restore();
    }

    lashFx();

    /* dust falling from the rim, long after the hole is made */
    if (tf > 2.0) {
      ctx.fillStyle = "#6b4630";
      for (let i = 0; i < 8; i++) {
        const q = ((G.t * 0.06 + hash1(i + 120)) % 1), s = 0.006 * H;
        ctx.fillRect(hx + (hash1(i + 130) - 0.5) * 0.08 * W, hcy + q * (floorY - hcy) * 0.5, s, s);
      }
    }

    /* the year counter: time passes from the land filling, to a thousand at the stalemate */
    if (T >= T_TIME && T < T_FLEE) {
      const years = 1 + lin(T, T_TIME, T_STALE) * 999;
      ctx.font = '500 11px "IBM Plex Mono", ui-monospace, monospace';
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      ctx.fillStyle = "rgba(245,190,140,0.7)";
      ctx.fillText("YEAR " + Math.floor(years).toLocaleString("en-US"), W * 0.5, H * 0.03);
    }
  }

  return { draw };
})();

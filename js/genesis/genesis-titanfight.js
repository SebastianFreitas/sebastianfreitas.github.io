/* genesis-titanfight.js: the clock of the rock titans' fight in the trade beat. One table of phase times (trade seconds) and at(s), which fills one
   reused object with each phase's 0..1 progress (0 before it, 1 after it). Draws nothing. Loaded before genesis-state.js. */
window.GenTitanFight = (function () {
  const T = {
    close: [0.0, 1.0], raise: [1.0, 2.2], rays: [2.2, 5.2], hurt: [2.55, 5.2], pain: [2.8, 3.7],
    sad: [3.7, 4.45], anger: [4.45, 5.2], lash: [5.2, 8.2], stone: [8.0, 9.0], crack: [9.0, 9.8]
  };
  const BURST = T.crack[1], ADD = BURST - 1.6;   // ADD: seconds everything that used to follow the old 1.6 s burst now starts later
  const PULSES = 4;   // damage steps, evenly from hurt[0] to the lash
  const HITS = [2.55, 4.05];   // the Shard-man's two blows land: left arm on the tower, right arm on the Slime
  const sm = (v) => { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); };
  // one blow at u seconds from its landing: drawn back (back 0..1, 0.35 s), struck in 0.12 s, held 0.1 s, slow recover
  function blow(u) {
    const wind = sm((u + 0.47) / 0.35), k = u < -0.12 ? 0 : u < 0 ? Math.pow((u + 0.12) / 0.12, 2) : 1, rest = 1 - sm((u - 0.1) / 0.8);
    return { back: wind * (1 - k), hit: k * rest };
  }
  const SPIN = 25 * Math.PI / 180, RAMP = 0.25;   // the fan's turn (rad/s) and its rise (s)
  const out = { pulse: -1, age: 0, burst: 0, ray: 0, spin: 0, cov: 0 };
  Object.keys(T).forEach((k) => { out[k] = 0; });

  function at(s) {
    for (const k in T) { const a = T[k]; out[k] = s <= a[0] ? 0 : s >= a[1] ? 1 : (s - a[0]) / (a[1] - a[0]); }
    const r = T.hurt, len = (r[1] - r[0]) / PULSES;
    if (s < r[0] || s >= r[1]) { out.pulse = -1; out.age = 0; }
    else { out.pulse = Math.min(PULSES - 1, Math.floor((s - r[0]) / len)); out.age = (s - r[0] - out.pulse * len) / len; }
    out.burst = s >= BURST ? 1 : 0;
    // the rays' strength: up fast at the T, held with a slow uneven breathing, off at the burst
    const r0 = T.rays[0], on = Math.min(1, Math.max(0, (s - r0) / RAMP));
    out.cov = cover(s);
    out.ray = on * on * (3 - 2 * on) * (s >= BURST ? 0 : 1) * (0.82 + 0.18 * Math.sin(s * 1.7) * Math.sin(s * 0.63 + 1));
    out.spin = (s - r0) * SPIN;
    // the rays swell on each blow and sink to a third between
    let sw = 0;
    HITS.forEach((h) => { sw = Math.max(sw, sm((s - h + 0.12) / 0.12) * (1 - sm((s - h - 0.1) / 0.8))); });
    out.swell = 0.34 + 0.66 * sw;
    // the Shard-man's pose: arm turns (radians, up is drawn back), lean (radians, + to the right) and shift (H)
    const a = blow(s - HITS[0]), b = blow(s - HITS[1]);
    out.armL = a.back * 1.0 - a.hit * 0.12; out.armR = b.back * 1.0 - b.hit * 0.12;
    out.lean = (a.back - b.back) * 0.06 + (b.hit - a.hit) * 0.05;
    out.shift = (a.back - b.back) * 0.035 + (b.hit - a.hit) * 0.03;
    out.jolt = s >= HITS[0] ? s - HITS[0] : -1;   // seconds since the tower was struck
    out.dent = s >= HITS[1] - 0.03 && s < HITS[1] + 1.2 ? s - HITS[1] + 0.03 : 0;
    return out;
  }

  // The Hollow's rays: thin grey spikes from (cx, cy) tapering to a point at their far end, a fan that turns steadily and stays on. f is at()'s object. Separate shapes, no wash.
  const RAYS = 20;
  function drawRays(ctx, cx, cy, reach, f) {
    if (f.ray <= 0 || f.cov >= 1) return;   // no rays, or the maw has closed on him
    ctx.save();
    ctx.fillStyle = "#b9bcc0";
    const cov = f.cov;
    // pass 0: the rays still whole, one path; pass 1: the rays the swallow is taking in, each shorter and dimmer
    for (let pass = 0; pass < 2; pass++) {
      ctx.globalAlpha = 0.34 * f.ray * f.swell;
      ctx.beginPath();
      for (let i = 0; i < RAYS; i++) {
        const h = Math.sin((i + 1) * 12.9898) * 43758.5453, r = h - Math.floor(h);
        const ang = (i + r * 0.5) / RAYS * Math.PI * 2 + f.spin;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        // the swallow takes rays in by direction: the Slime's side (screen right) first at cover 0.1, the far side last at 0.9, each over 0.1 of cover (about 0.25 s)
        const k = (cov - (0.1 + 0.8 * Math.abs(Math.atan2(sa, ca)) / Math.PI)) / 0.1;
        const live = k <= 0 ? 1 : k >= 1 ? 0 : 1 - k * k * (3 - 2 * k);
        if (live <= 0 || (live === 1) !== (pass === 0)) continue;
        const len = reach * (0.6 + 0.4 * r) * live * (0.55 + 0.45 * f.swell), w = reach * (0.0012 + 0.001 * r);
        if (pass) { ctx.globalAlpha = 0.34 * f.ray * f.swell * live; ctx.beginPath(); }
        ctx.moveTo(cx - sa * w, cy + ca * w); ctx.lineTo(cx + ca * len, cy + sa * len); ctx.lineTo(cx + sa * w, cy - ca * w);
        ctx.closePath();
        if (pass) ctx.fill();
      }
      if (!pass) ctx.fill();
    }
    ctx.restore();
  }

  // How hurt the Statue and the Slime are, in held steps: one more quarter with each damage step (0 before, 1 once they end).
  function level(f) { return f.pulse >= 0 ? (f.pulse + 1) / PULSES : f.hurt >= 1 ? 1 : 0; }

  function rnd(i, k) { const h = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return h - Math.floor(h); }

  const LIFE = 0.8, TILT = Math.tan(3 * Math.PI / 180), LASH_SPAWNS = 2, SPAWNS = PULSES + LASH_SPAWNS;
  const PO = { x: 0, footY: 0, H: 0, t: 0, pain: 0, sad: 0, anger: 0, lash: 0, hx: 0, probe: [0, 0, 0, 0] };   // reused: the Slime's body probe
  function prog(r, s) { return s <= r[0] ? 0 : s >= r[1] ? 1 : (s - r[0]) / (r[1] - r[0]); }
  // When spawn j breaks (trade secs): the four damage steps, then two flakes during the lash.
  function spawnAt(j) { return j < PULSES ? T.hurt[0] + j * (T.hurt[1] - T.hurt[0]) / PULSES : T.lash[0] + 0.15 + 0.15 * (j - PULSES); }
  // The pieces a hurt body loses, seen leaving: from each spawn the piece (and two crumbs) falls from the exact spot it broke off, in the body's own tone and the
  // missing piece's size, tumbling and shrunk to nothing in LIFE seconds. The Slime's spot is probed through its own motion at the moment of the break (t is its body
  // clock now, hx the Hollow's x). Pure function of s (trade secs); one path, one fill.
  function drawChips(ctx, s, name, x, footY, H, t, hx) {
    const statue = name === "statue", dir = statue ? -1 : 1, B = window.GenTitanBodies[statue ? "STATUE_BITES" : "SLIME_BITES"];
    let any = false;
    for (let j = 0; j < SPAWNS; j++) {
      const s0 = spawnAt(j), a = s - s0;
      if (a < 0 || a >= LIFE) continue;
      const bi = j < PULSES ? j : (j * 3) % PULSES, b = B[bi], u = a / LIFE, k = u < 0.3 ? 1 : (1 - u) / 0.7;
      let x0, y0, wx, wy;
      if (statue) { const dx = 0.085 - 0.5 * b[2]; x0 = x + (dx + b[0] * TILT) * H; y0 = footY - b[0] * H; wx = 0.5 * b[2] * H * 1.07; wy = 0.5 * b[1] * H * 1.5; }
      else {
        PO.x = x; PO.footY = footY; PO.H = H; PO.t = (t || 0) - a; PO.hx = hx;
        PO.pain = j < PULSES ? prog(T.pain, s0) : 1; PO.sad = j < PULSES ? prog(T.sad, s0) : 1; PO.anger = j < PULSES ? prog(T.anger, s0) : 1; PO.lash = prog(T.lash, s0);
        PO.probe[0] = b[0]; PO.probe[1] = b[1];
        window.GenTitanBodies.slimePoint(PO); x0 = PO.probe[2]; y0 = PO.probe[3]; wx = wy = 0.55 * 1.07 * b[2] * H / 1000;
      }
      if (!any) { ctx.beginPath(); any = true; }
      for (let c = 0; c < 3; c++) {
        const id = j * 8 + c + (statue ? 0 : 100), m = c ? 0.35 + 0.15 * rnd(id, 3) : 1, g = rnd(id, 5) * 6.283 + a * (rnd(id, 4) - 0.5) * (c ? 10 : 5);
        const px = x0 + dir * (c ? 0.25 + 0.4 * rnd(id, 1) : 0.08 + 0.12 * rnd(id, 1)) * H * a, py = y0 - (c ? 0.15 + 0.3 * rnd(id, 2) : 0.05) * H * a + 0.9 * 1.8 * H * a * a;
        const zx = wx * m * k, zy = wy * m * k, cg = Math.cos(g), sg = Math.sin(g);
        if (statue) {
          ctx.moveTo(px + cg * -zx + sg * zy * 0.8, py + sg * -zx - cg * zy * 0.8);
          ctx.lineTo(px + cg * zx + sg * zy, py + sg * zx - cg * zy);
          ctx.lineTo(px + cg * zx * 0.7 - sg * zy, py + sg * zx * 0.7 + cg * zy);
          ctx.lineTo(px + cg * -zx - sg * zy * 0.9, py + sg * -zx + cg * zy * 0.9);
          ctx.closePath();
        } else { ctx.moveTo(px + zx, py); ctx.arc(px, py, zx, 0, 6.283); }
      }
    }
    if (!any) return;
    ctx.fillStyle = statue ? "#2a2e32" : "#26292c";
    ctx.fill();
  }

  /* the warp: from the Slime's landing a few slivers and wedges of the painted scene round the hit point slide off their places at slants and ease back, each on its own
     time (WARP[0] to WARP[2]). Fixed table (PC), none reaching the bridge's box. */
  const WARP = [BURST - 0.15, BURST, BURST + 0.75], HOLD = 0.5, THIN = 14;   // HOLD: the frozen bodies' life after the burst (s)
  // x, y of the middle from the hit point (H), length (H), slant (deg), width at each end (H), shift (CSS px, signed, along dir), dir (deg), start and end (s after WARP[0])
  const PC = [
    [-0.17, -0.12, 0.26, 24, 0.034, 0.002, 14, 31, 0.00, 0.62], [0.13, -0.17, 0.19, -38, 0.004, 0.047, -9, -22, 0.07, 0.81],
    [0.02, -0.03, 0.34, 11, 0.022, 0.006, 18, 4, 0.03, 0.90], [-0.24, 0.05, 0.14, -63, 0.052, 0.003, 7, -48, 0.12, 0.55],
    [0.22, 0.02, 0.21, 52, 0.003, 0.031, -16, 66, 0.01, 0.73], [-0.06, 0.11, 0.23, -17, 0.041, 0.010, -11, -9, 0.15, 0.86],
    [0.09, 0.09, 0.12, 71, 0.028, 0.001, 5, 83, 0.09, 0.50], [-0.12, -0.23, 0.11, -29, 0.002, 0.026, 4, -41, 0.18, 0.68],
    [0.28, -0.11, 0.13, -74, 0.019, 0.005, 12, -60, 0.05, 0.58], [0.16, 0.16, 0.17, -46, 0.001, 0.038, -8, -31, 0.11, 0.78]];
  let wc = null, wg = null;
  function stepOf(t) {   // which held arrangement the clock is in (-1 before the chaos)
    let r = t - WARP[1], i = 0;
    if (r < 0) return -1;
    while (i < 40) { const d = 0.06 + 0.04 * rnd(i, 9); if (r < d) break; r -= d; i++; }
    return i;
  }
  function warp(ctx, t, hx, hy, W, H) {
    if (t < WARP[0] || t >= WARP[2] || window.GEN_NOWARP) return;   // GEN_NOWARP: debug switch for the span-untouched check
    const cv = ctx.canvas, pr = cv.width / W, cw = cv.width, ch = cv.height;
    if (!wc) { wc = document.createElement("canvas"); wg = wc.getContext("2d"); }
    if (wc.width !== cw || wc.height !== ch) { wc.width = cw; wc.height = ch; }
    wg.setTransform(1, 0, 0, 1, 0, 0); wg.clearRect(0, 0, cw, ch); wg.drawImage(cv, 0, 0);
    const hxp = hx * pr, hyp = hy * pr, hp = H * pr, yb = Math.floor(0.575 * hp);   // yb: just above the span's box (it starts at 0.58 H): nothing is read from or drawn into it
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.beginPath(); ctx.rect(0, 0, cw, yb); ctx.clip();
    PC.forEach((c) => {
      const a = t - WARP[0] - c[8];
      if (a <= 0 || t - WARP[0] >= c[9]) return;
      const inw = Math.min(1, a / 0.12), back = Math.max(0, (a - 0.12) / (c[9] - c[8] - 0.12));
      const m = c[6] * pr * inw * inw * (3 - 2 * inw) * (1 - back * back * (3 - 2 * back)), d = c[7] * Math.PI / 180, g = c[3] * Math.PI / 180;
      const x = hxp + c[0] * hp, y = hyp + c[1] * hp, ux = Math.cos(g) * c[2] * hp / 2, uy = Math.sin(g) * c[2] * hp / 2;
      const nx = -Math.sin(g) * hp / 2, ny = Math.cos(g) * hp / 2;
      ctx.save(); ctx.beginPath();
      ctx.moveTo(x - ux + nx * c[4], y - uy + ny * c[4]); ctx.lineTo(x + ux + nx * c[5], y + uy + ny * c[5]);
      ctx.lineTo(x + ux - nx * c[5], y + uy - ny * c[5]); ctx.lineTo(x - ux - nx * c[4], y - uy - ny * c[4]);
      ctx.closePath(); ctx.clip();
      ctx.drawImage(wc, 0, 0, cw, yb, m * Math.cos(d), m * Math.sin(d), cw, yb);
      ctx.restore();
    });
    ctx.restore();
  }
  // the frozen bodies thin out after the burst: a clip of the horizontal bands that survive this jump (fewer each time); the caller saves and restores
  function thin(ctx, t, H) {
    const p = 1 - (t - BURST) / HOLD, st = Math.max(0, stepOf(t)), bh = H / THIN;
    ctx.beginPath();
    for (let b = 0; b < THIN; b++) if (rnd(st * 32 + b, 7) < p) ctx.rect(-5000, b * bh, 10000, bh + 1);
    ctx.clip();
  }

  /* a body breaks into its THIN horizontal bands, each a rigid piece (its shape kept, a small turn about its own middle) that flies out with the burst and falls out of the frame.
     breakAway(ctx, t, t0, len, cx, H, draw): t, t0 and len in the same seconds (t0 the break's start, len its length, every band gone by t0 + len); cx the body's x and H its height in ctx units;
     draw() paints the whole body once, at its rest place, and is called once per band (once, plain, before t0). The caller needs no save/restore. */
  function breakAway(ctx, t, t0, len, cx, H, draw, first) {
    const a = t - t0, bh = H / THIN;
    if (a >= len) return;
    if (a <= 0) { draw(); return; }
    for (let b = 0; b < THIN; b++) {
      // first (optional, [top, bottom] in H): the bands that touch it leave in the first half of the start window, the rest in the second
      const early = first && (b + 1) * bh > first[0] * H && b * bh < first[1] * H;
      const d = 0.25 * len * (first ? (early ? 0.5 * rnd(b, 71) : 0.5 + 0.5 * rnd(b, 71)) : rnd(b, 71)), u = (a - d) / (0.75 * len);
      if (u >= 1) continue;
      const k = Math.max(0, u), side = rnd(b, 72) < 0.5 ? -1 : 1, cy = (b + 0.5) * bh;
      ctx.save();
      ctx.translate(cx + side * (0.5 + 1.2 * rnd(b, 73)) * H * k, cy + H * (-0.2 * rnd(b, 74) * k + 2 * k * k));
      ctx.rotate(side * (0.05 + 0.3 * rnd(b, 75)) * k);
      ctx.translate(-cx, -cy);
      ctx.beginPath(); ctx.rect(cx - 0.7 * H, b * bh, 1.4 * H, bh + 1); ctx.clip();
      draw();
      ctx.restore();
    }
  }

  // how far the Hollow is inside the Slime at trade second s (the swallow): 0 before the maw closes in, 1 once it has closed on him
  function cover(s) { return window.GenTitanBodies.cover(prog(T.lash, s)); }

  function stone(s) { return prog(T.stone, s); }   // 0..1: how far the hardening's islands have grown
  function crack(s) { return prog(T.crack, s); }   // 0..1: how far the cracks have spread from their origins

  // The break: one shared cut of the stone, in units of H from the chest point. V: the joints; CUT: the pieces between the cracks, as joint names. A joint may lie
  // on a neighbour's long side (Y and T joins). A0..C0 are outside the stone, so the outer pieces reach past every edge of the hill.
  const V = {
    K0: [-0.62, -0.34], K1: [0.68, -0.34], K2: [0.68, 0.42], K3: [-0.62, 0.42], U: [-0.07, -0.34], Vt: [0.17, -0.34], L: [-0.62, 0.09], R: [0.68, 0.12],
    S: [-0.27, 0.42], Tb: [-0.03, 0.42], X: [0.27, 0.42], n: [-0.04, -0.09], P: [-0.10, 0.00], W: [0.10, -0.08], Q: [0.01, 0.07], B: [0.15, 0.01],
    b1: [0.22, 0.03], b2: [0.15, 0.09], E: [0.24, 0.10], c1: [0.12, 0.17], c2: [0.14, 0.24], C: [0.05, 0.20], g: [-0.10, 0.23],
    M: [-0.29, 0.10], A: [-0.23, 0.14], a1: [-0.17, 0.09], a2: [-0.16, 0.17], a3: [-0.27, 0.21]
  };
  const CUT = ["U Vt W Q P n", "K0 U n P a1 M L", "L M a3 S K3", "a3 g Tb S", "Q C g a2 a1 P", "g C c2 X Tb", "Q W B b2 c1 C", "W Vt K1 R E b1 B",
    "E R K2 X c2", "B b1 E b2", "b2 E c2 c1", "C c1 c2", "A a1 a2", "A a2 g a3", "M a1 A a3"].map((s) => s.split(" "));
  const ORIGIN = { A: 0, B: 0.16, C: 0.24 };   // where the cracking starts, and how late (as a crack length in H)
  const rim = (a, b) => [0, 1].some((i) => V[a][i] === V[b][i] && (V[a][i] === V.K0[i] || V[a][i] === V.K2[i]));   // a side of the outer box: straight, never drawn
  const EDGES = new Map();   // "a b" (names in order) to its kinked line, the same for both pieces beside it
  function edge(a, b) {
    const key = a < b ? a + " " + b : b + " " + a;
    let e = EDGES.get(key);
    if (!e) {
      const [na, nb] = key.split(" "), id = EDGES.size;
      let pts = [V[na], V[nb]];
      if (!rim(na, nb)) for (let lv = 0; lv < 2; lv++) {   // two rounds of sideways kinks at the middles
        const next = [pts[0]];
        for (let i = 1; i < pts.length; i++) {
          const p = pts[i - 1], q = pts[i], k = (rnd(id * 16 + lv * 4 + i, 5) - 0.5) * (lv ? 0.22 : 0.3), m = 0.4 + 0.2 * rnd(id * 16 + lv * 4 + i, 7);
          next.push([p[0] + (q[0] - p[0]) * m - (q[1] - p[1]) * k, p[1] + (q[1] - p[1]) * m + (q[0] - p[0]) * k], q);
        }
        pts = next;
      }
      EDGES.set(key, e = { a: na, b: nb, pts, len: pts.reduce((n, q, i) => n + (i ? Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) : 0), 0) });
    }
    return e;
  }
  const SHN = CUT.length, SHX = [], SHY = [];
  CUT.forEach((names) => {
    const X = [], Y = [];
    names.forEach((a, i) => {
      const b = names[(i + 1) % names.length], e = edge(a, b), pts = e.a === a ? e.pts : e.pts.slice().reverse();
      for (let k = 0; k < pts.length - 1; k++) { X.push(pts[k][0]); Y.push(pts[k][1]); }
    });
    SHX.push(Float64Array.from(X)); SHY.push(Float64Array.from(Y));
  });

  // The crack segments: every inner side, growing from its end nearer an origin. Each keeps its distance from the origin along the cracks at both ends, so the front
  // of the spread (crack 0..1 times CMAX) reveals it by length.
  const inner = [...EDGES.values()].filter((e) => !rim(e.a, e.b)), DIST = {};
  Object.keys(V).forEach((k) => { DIST[k] = k in ORIGIN ? ORIGIN[k] : 1e9; });
  for (let again = true; again;) {
    again = false;
    inner.forEach((e) => [[e.a, e.b], [e.b, e.a]].forEach(([a, b]) => { if (DIST[a] + e.len < DIST[b] - 1e-9) { DIST[b] = DIST[a] + e.len; again = true; } }));
  }
  const SEGS = [];
  let CMAX = 0;
  inner.forEach((e) => {
    const fwd = DIST[e.a] <= DIST[e.b], pts = fwd ? e.pts : e.pts.slice().reverse();
    let d = DIST[fwd ? e.a : e.b];
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      SEGS.push({ x0: p[0], y0: p[1], x1: q[0], y1: q[1], d0: d, d1: d + l, w: e.len > 0.1 ? 1 : 0.6 });
      d += l;
    }
    CMAX = Math.max(CMAX, d);
  });

  // Draws the cracks onto a layer already holding the stone mass (source-atop: only on the mass). c is the 0..1 spread; the oldest cracks widen from 0.5.
  // ctx's transform is in canvas units, H the body height.
  function drawCracks(ctx, cx, cy, H, c) {
    if (c <= 0) return;
    const front = c * CMAX, wide = Math.max(0, (c - 0.5) / 0.5);
    ctx.save();
    ctx.globalCompositeOperation = "source-atop";
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.strokeStyle = "#0b0d0f";
    for (const s of SEGS) {
      const f = Math.min(1, (front - s.d0) / (s.d1 - s.d0));
      if (f <= 0) continue;
      ctx.lineWidth = (0.004 + 0.005 * wide * Math.max(0, 1 - s.d0 / (CMAX * 0.7))) * s.w * H;
      ctx.beginPath();
      ctx.moveTo(cx + s.x0 * H, cy + s.y0 * H);
      ctx.lineTo(cx + (s.x0 + (s.x1 - s.x0) * f) * H, cy + (s.y0 + (s.y1 - s.y0) * f) * H);
      ctx.stroke();
    }
    ctx.restore();
  }

  // The pieces of CUT. From the burst each flies out along its own direction in held steps with a small turn; the lit crack value shows in the gaps, narrowing to nothing.
  const SH_STEP = 0.15, SHARD_LIFE = 0.9, SH_D = [0.05, 0.2, 0.45, 0.85, 1.4, 2.1], SH_K = [1, 0.4, 0.15, 0, 0, 0];
  const SHDX = new Float64Array(SHN), SHDY = new Float64Array(SHN), SHSP = new Float64Array(SHN), SHROT = new Float64Array(SHN);
  CUT.forEach((names, m) => {
    let x = 0, y = 0;
    names.forEach((k) => { x += V[k][0]; y += V[k][1]; });
    const ang = Math.atan2(y, x);
    SHDX[m] = Math.cos(ang); SHDY[m] = Math.sin(ang); SHSP[m] = 0.7 + 0.6 * rnd(m, 41); SHROT[m] = (rnd(m, 43) - 0.5) * 0.5;
  });
  // g's transform is the world transform (as for drawCracks); src is the cracked stone mass painted in device pixels; a is the time since the burst (< SHARD_LIFE).
  function shards(g, src, cx, cy, H, a) {
    const s = Math.min(5, Math.floor(a / SH_STEP + 1e-6)), m = g.getTransform(), sc = m.a, e = m.e, f = m.f, w = g.canvas.width, h = g.canvas.height;
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
    g.beginPath(); g.rect(0, 0, w, Math.floor(0.575 * H * w / window.Gen.W)); g.clip();   // never into the span's box (it starts at 0.58 H), as the warp
    const k = SH_K[s];
    if (k > 0) {   // the lit value, in the shape of the mass shrunk toward the chest point: it shows only where the pieces have left
      const ox = sc * cx + e, oy = sc * cy + f;
      g.setTransform(k, 0, 0, k, ox * (1 - k), oy * (1 - k)); g.drawImage(src, 0, 0);
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-atop"; g.fillStyle = "#6b6f73"; g.fillRect(0, 0, w, h);
      const fade = Math.min(1, (SH_STEP * 3 - a) / 0.25);   // the light's last 0.25 s fade out instead of ending in one frame
      if (fade < 1) { g.globalCompositeOperation = "destination-in"; g.fillStyle = "rgba(0,0,0," + Math.max(0, fade) + ")"; g.fillRect(0, 0, w, h); }
      g.globalCompositeOperation = "source-over";
    }
    for (let p = 0; p < SHN; p++) {
      const d = SH_D[s] * SHSP[p] * H, dx = SHDX[p] * d, dy = SHDY[p] * d, r = SHROT[p] * s / 5, qx = cx + SHDX[p] * 0.45 * H, qy = cy + SHDY[p] * 0.45 * H, X = SHX[p], Y = SHY[p];
      g.save();
      g.setTransform(sc, 0, 0, sc, e, f); g.translate(qx + dx, qy + dy); g.rotate(r); g.translate(-qx, -qy);
      g.beginPath(); g.moveTo(cx + X[0] * H, cy + Y[0] * H);
      for (let i = 1; i < X.length; i++) g.lineTo(cx + X[i] * H, cy + Y[i] * H);
      g.closePath(); g.clip();
      g.setTransform(1, 0, 0, 1, 0, 0); g.translate(sc * qx + e + sc * dx, sc * qy + f + sc * dy); g.rotate(r); g.translate(-(sc * qx + e), -(sc * qy + f));
      g.drawImage(src, 0, 0);
      g.restore();
    }
    g.restore();
  }

  return { T, BURST, ADD, PULSES, HOLD, SHARD_LIFE, at, drawRays, level, rnd, drawChips, warp, thin, breakAway, cover, stone, crack, drawCracks, shards, SHX, SHY };
})();

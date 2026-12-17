window.GenChains = (function () {
  "use strict";

  // Universes as spots on a wobbly tree that loops back to the start; some turn
  // blue, then red; the old one takes red ones, souls go home, a red mass swells.
  const GREY = "#6e5e60", GREY_D = "#5a4c4e", GREY_L = "#8a7a7c";
  const BLUE = "#3f6f9a", RED = "#b8525a", RED_D = "#8e3037", SOUL = "#e8d0c8";
  const LUMP = ["#4a141c", "#5c1114", "#6b2029", "#8e3037", "#a03b3a"];
  const END = 8.0, T_TAKE0 = 4.5, T_TAKE_DT = 0.34;

  let geo = null, geoKey = "";

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function blob(ctx, x, y, rad, jit, col) {
    ctx.fillStyle = col;
    ctx.beginPath();
    for (let k = 0; k < jit.length; k++) {
      const a = k / jit.length * 6.2832 + 0.3;
      const px = x + Math.cos(a) * rad * jit[k], py = y + Math.sin(a) * rad * jit[k];
      if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  function wob(ctx, ax, ay, bx, by, w, amt, f0, f1) {
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    ctx.beginPath();
    const n = w.length;
    for (let k = 0; k <= n; k++) {
      const u = f0 + (f1 - f0) * k / n, o = k === 0 || k === n ? 0 : w[k - 1] * amt;
      const px = ax + dx * u + nx * o, py = ay + dy * u + ny * o;
      if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.stroke();
  }



  // ---- ROUGH r3: everything happens inside the grey circle (the circle beat's disc).
  // One scene for chains (T 0..8) and corrupt (T 8..14.5): push into the disc, the universe dots
  // branch (grey, blue, red), a hand plucks red ones, a red mass presses the rim, pull out, cracks.
  const CIRCLE_END = 11.75, CRACK = "#2a0a10", HAND = "#a3948f", HAND_L = "#cfc3bd";
  const q12 = (v) => Math.floor(v * 12 + 1e-6) / 12;
  let sc = null, scKey = "", inThin = null, darkKeep = false;

  function buildScene(W, H) {
    const m = Math.min(W, H), r = rng(5521);
    if (!inGeo) buildIn();
    const C0 = { x: 0.56 * W, y: 0.50 * H }, R0 = 0.15 * m;
    // thinning: the packed circle drops out in held steps (blue and red first) until a few spread grey dots stay
    const keep = [0], far = (i) => Math.min(...keep.map((k) => Math.hypot(inGeo[k].x - inGeo[i].x, inGeo[k].y - inGeo[i].y)));
    // the push-in shows only the middle of the disc (5% margin): all six survivors must land inside it
    const vx = 0.98 * 0.9, vy = H / (W * 1.02) * 0.9;
    const seen = (x, y, rad) => Math.abs(x) < vx - rad && Math.abs(y) < vy - rad;
    const gr = inGeo.map((n, i) => i).filter((i) => i > 0 && inGeo[i].tBlue > 1e8 && inGeo[i].rad >= 0.02 && Math.hypot(inGeo[i].x, inGeo[i].y) < 0.78 && seen(inGeo[i].x, inGeo[i].y, 0.09));
    while (keep.length < 6 && gr.length) {
      gr.sort((a, b) => far(b) - far(a));
      keep.push(gr.shift());
    }
    const kRad = keep.map((k, j) => j ? 0.05 + 0.02 * r() : 0.085);
    const shuf = (a) => a.sort(() => r() - 0.5);
    const rest = inGeo.map((n, i) => i).filter((i) => !keep.includes(i));
    const order = shuf(rest.filter((i) => inGeo[i].tBlue < 1e8)).concat(shuf(rest.filter((i) => inGeo[i].tBlue > 1e8)));
    const dropAt = inGeo.map(() => 1e9);
    order.forEach((i, k) => { dropAt[i] = q12(0.6 + k / order.length * 0.85); });
    const nodes = keep.map((k, j) => ({ x: inGeo[k].x, y: inGeo[k].y, rad: kRad[j], par: -1, own: false, kids: 0 }));
    const nb0 = nodes.length;
    let guard = 0, fail = 0;
    while (nodes.length < nb0 + 56 && guard++ < 30000) {
      const i = nodes.length, k = i - nb0;
      const rad = 0.018 + 0.016 * r();
      // a tree: each new dot hangs off one of the newest tips nearby (each of the six roots first), at most 3 children per dot
      let pi = k < nb0 && seen(nodes[k].x, nodes[k].y, 0.05) ? k : -1;
      if (pi < 0) {
        const pool = []; for (let j = i - 1; j >= nb0 && pool.length < 10 + fail / 8; j--) if (nodes[j].kids < 3) pool.push(j);
        pi = pool.length && r() < 0.88 ? pool[Math.floor(r() * r() * pool.length)] : Math.floor(r() * nb0);
        if (nodes[pi].kids >= 3) { fail++; continue; }
      }
      const p = nodes[pi], pd = Math.hypot(p.x, p.y), a = (pd > 0.1 && fail < 40 ? Math.atan2(p.y, p.x) + (r() - 0.5) * 2.2 : r() * 6.2832), d = (p.rad + rad) * (2.4 + 1.6 * r());
      const x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d;
      if (Math.hypot(x, y) > 0.93 - rad || !seen(x, y, rad)) { fail++; continue; }
      let ok = true;
      for (let j = 0; j < i && ok; j++) if (Math.hypot(nodes[j].x - x, nodes[j].y - y) < (nodes[j].rad + rad) * 1.7) ok = false;
      if (!ok) { fail++; continue; }
      fail = 0;
      const blob = []; for (let k = 0; k < 9; k++) blob.push(0.85 + r() * 0.3);
      const off = (r() < 0.5 ? -1 : 1) * d * (0.12 + 0.13 * r());
      nodes.push({ x, y, rad, par: pi, own: true, t0: 0, tBlue: 1e9, tRed: 1e9, blob, kids: 0, kink: { x: (p.x + x) / 2 - Math.sin(a) * off, y: (p.y + y) / 2 + Math.cos(a) * off } });
      p.kids++;
    }
    const own = nodes.slice(nb0), L = own.length;
    own.forEach((n, k) => { n.t0 = q12(1.6 + k / Math.max(1, L - 1) * 3.2 + r() * 0.05); });
    // a few dots within 3 generations of the start loop back to it (short, 2 kinks, at most 0.2 of the frame width)
    const loops = [], depth = (n) => { let g = 0, q = n; while (q.par >= 0) { g++; q = nodes[q.par]; } return q === nodes[0] ? g : 99; };
    own.filter((n) => depth(n) > 1 && depth(n) <= 3 && Math.hypot(n.x - nodes[0].x, n.y - nodes[0].y) < 0.39).sort(() => r() - 0.5).slice(0, 3).forEach((n) => {
      const dx = nodes[0].x - n.x, dy = nodes[0].y - n.y, pts = [];
      for (let j = 1; j <= 2; j++) pts.push({ x: n.x + dx * j / 3 - dy * 0.15 * (j % 2 ? 1 : -1), y: n.y + dy * j / 3 + dx * 0.15 * (j % 2 ? 1 : -1) });
      loops.push({ n, pts, t0: q12(n.t0 + 0.5) });
    });
    // blue (older ones, from 2.5 s), then some of the blue turns red (from 3.5 s); the newest tips stay grey
    const cand = own.slice(0, Math.floor(L * 0.72)).sort(() => r() - 0.5), nb = Math.floor(L * 0.5);
    cand.slice(0, nb).forEach((n, k) => { n.tBlue = q12(Math.max(2.5 + k / nb * 2.4, n.t0 + 0.4)); });
    const byBlue = cand.slice(0, nb).sort((a, b) => a.tBlue - b.tBlue), nr = Math.floor(nb * 0.4);
    byBlue.slice(0, nr).forEach((n, k) => { n.tRed = q12(Math.max(n.tBlue + 0.8, 3.5 + k / nr * 1.3)); });
    // three red dots the hand plucks, one from the right edge, one from the top, one from the left; each falls back to the start
    // (frame half sizes in dot units at the pushed-in camera; Un is one hand length, wrist to forefinger tip, 30% of the frame height)
    const fx = 0.98, fy = H / (W * 1.02), Un = 0.6 * fy, plucks = [];
    // zones in screen fractions at the pushed-in camera (1 dot unit = 0.51 W): x0, x1, y0, y1, target x, target y
    const sxf = (n) => 0.5 + n.x * 0.51, syf = (n) => 0.5 + n.y * 0.51 * W / H;
    const side = [
      { d: { x: -1, y: 0 }, z: [0.62, 0.78, 0.3, 0.7, 0.7, 0.5], ed: (n) => fx - n.x },
      // the top hand comes in slanted from the top right corner side, clear of the caption block
      { d: { x: -0.5, y: 0.866 }, z: [0.7, 0.84, 0.27, 0.44, 0.76, 0.35], ed: (n) => (fy + n.y) / 0.866 },
      { d: { x: 1, y: 0 }, z: [0.22, 0.38, 0.3, 0.7, 0.3, 0.5], ed: (n) => fx + n.x },
    ];
    side.forEach((s) => {
      const z = s.z, free = own.filter((n) => plucks.every((p) => Math.hypot(p.n.x - n.x, p.n.y - n.y) > 0.3) && nodes.slice(0, nb0).every((v) => Math.hypot(v.x - n.x, v.y - n.y) > v.rad + n.rad + 0.05));
      const sc = (n) => Math.hypot(sxf(n) - z[4], syf(n) - z[5]) + (n.kids ? 0.1 : 0);
      const inz = free.filter((n) => sxf(n) >= z[0] && sxf(n) <= z[1] && syf(n) >= z[2] && syf(n) <= z[3]);
      const c = (inz.length ? inz : free).sort((a, b) => sc(a) - sc(b))[0];
      if (c) plucks.push({ n: c, d: s.d, U: Un, S0: s.ed(c) + 0.1 * Un, fr: [sxf(c), syf(c)] });
    });
    plucks.forEach((p, k) => {
      const n = p.n; n.tBlue = q12(n.t0 + 0.3); n.tRed = q12(Math.max(n.t0 + 1.0, 3.6 + k * 0.3)); n.plucked = true;
      p.path = []; for (let i = nodes.indexOf(n); i >= 0; i = nodes[i].par) p.path.push(nodes[i]);
    });
    // the tumour: hard-edged lumps clumped in one spot of the disc
    const ab = -0.5, M = { x: Math.cos(ab) * 0.22, y: Math.sin(ab) * 0.22 }, lumps = [];
    for (let k = 0; k < 20; k++) {
      const vs = []; for (let v = 0; v < 7; v++) vs.push(0.7 + r() * 0.6);
      lumps.push({ a: r() * 6.2832, d: k < 4 ? r() * 0.3 : 0.5 + r() * 0.5, rr: k < 4 ? 0.5 + r() * 0.2 : 0.22 + r() * 0.3, vs, col: LUMP[k % LUMP.length], ph: r() * 6 });
    }
    const bj = []; for (let k = 0; k < 7; k++) bj.push(0.8 + r() * 0.4);
    const cracks = [];
    for (let k = 0; k < 5; k++) {
      const th = ab + (k - 2) * 0.32 + (r() - 0.5) * 0.2, len = 3.4 + r() * 1.4, pts = [];
      for (let j = 0; j <= 8; j++) pts.push([j / 8 * len, (j ? (r() - 0.5) * 0.22 * (1 + j / 8 * 2) : 0)]);
      cracks.push({ th, pts, t0: 2.4 + k * 0.25 });
    }
    sc = { keep, kRad, dropAt, m, C0, R0, nodes, own, loops, plucks, ab, M, lumps, bj, cracks };
  }

  function poly(ctx, x, y, rad, vs, rot, col) {
    ctx.fillStyle = col;
    ctx.beginPath();
    for (let v = 0; v < vs.length; v++) {
      const an = rot + v / vs.length * 6.2832;
      ctx.lineTo(x + Math.cos(an) * rad * vs[v], y + Math.sin(an) * rad * vs[v]);
    }
    ctx.closePath(); ctx.fill();
  }

  // an old one's hand: (tx, ty) is the pinch point, (dx, dy) the reach direction, g the half gap between the
  // fingertips, U one hand length (wrist to fingertip) in px; the forearm runs back off the frame
  // bare (root only): skip the forearm, so the caller's own arm ends at the wrist
  function hand(ctx, tx, ty, dx, dy, open, U, pk, bare) {
    // local a points from the pinch point back toward the wrist, b is the thumb side
    const P = (a, b) => [tx + (-dx * a - dy * b) * U, ty + (-dy * a + dx * b) * U];
    const fill = (pts, col) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(P(p[0], p[1])[0], P(p[0], p[1])[1]) : ctx.moveTo(P(p[0], p[1])[0], P(p[0], p[1])[1])); ctx.closePath(); ctx.fill(); };
    // a tapered quad from (a0, b0) to (a1, b1)
    const quad = (a0, b0, a1, b1, w0, w1, col) => {
      const l = Math.hypot(a1 - a0, b1 - b0), pa = -(b1 - b0) / l, pb = (a1 - a0) / l;
      fill([[a0 + pa * w0 / 2, b0 + pb * w0 / 2], [a1 + pa * w1 / 2, b1 + pb * w1 / 2], [a1 - pa * w1 / 2, b1 - pb * w1 / 2], [a0 - pa * w0 / 2, b0 - pb * w0 / 2]], col);
    };
    // a tendril: tapered quads along pts (a, b, width), alternating lit and shade, the last a triangle to the tip
    const tend = (pts, tip) => {
      for (let i = 0; i < pts.length - 1; i++) quad(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], pts[i + 1][2], i % 2 ? HAND : HAND_L);
      const e = pts[pts.length - 1], q = pts[pts.length - 2], l = Math.hypot(e[0] - q[0], e[1] - q[1]);
      const pa = -(e[1] - q[1]) / l * e[2] / 2, pb = (e[0] - q[0]) / l * e[2] / 2;
      fill([[e[0] + pa, e[1] + pb], tip, [e[0] - pa, e[1] - pb]], (pts.length - 1) % 2 ? HAND : HAND_L);
    };
    const limb = [[2.6, 0.10, 0.40], [1.45, 0.02, 0.34], [0.95, -0.12, 0.26], [0.66, -0.04, 0.22]];
    for (let i = 0; i < 3 && !bare; i++) quad(limb[i][0], limb[i][1], limb[i + 1][0], limb[i + 1][1], limb[i][2], limb[i + 1][2], i % 2 ? HAND : HAND_L);
    const lump = [[0.86, -0.20], [0.84, 0.10], [0.70, 0.22], [0.50, 0.20], [0.40, 0.04], [0.44, -0.18], [0.62, -0.27]];
    const hole = [[0.68, -0.09], [0.70, 0.01], [0.60, 0.05], [0.56, -0.05]];
    ctx.fillStyle = HAND_L; ctx.beginPath();
    [lump, hole].forEach((ring) => { ring.forEach((p, i) => { const g = P(p[0], p[1]); i ? ctx.lineTo(g[0], g[1]) : ctx.moveTo(g[0], g[1]); }); ctx.closePath(); });
    ctx.fill("evenodd");
    fill([lump[1], lump[2], lump[3]], HAND);
    tend(open ? [[0.48, 0.14, 0.11], [0.22, 0.34, 0.085], [-0.04, 0.42, 0.06], [-0.24, 0.36, 0.035]] : [[0.48, 0.14, 0.11], [0.20, 0.26, 0.085], [-0.10, 0.20, 0.06], [-0.20, 0.02, 0.035]], open ? [-0.36, 0.22] : [-0.12, -0.10]);
    tend(open ? [[0.44, -0.12, 0.10], [0.20, -0.30, 0.07], [-0.02, -0.38, 0.045]] : [[0.44, -0.12, 0.10], [0.22, -0.24, 0.07], [0.02, -0.20, 0.045]], open ? [-0.14, -0.34] : [-0.06, -0.14]);
    if (pk !== 1) tend([[0.60, -0.26, 0.08], [0.50, -0.50, 0.055], [0.30, -0.62, 0.035]], [0.26, -0.80]);
    if (pk !== 2) tend([[0.80, 0.20, 0.07], [0.86, 0.38, 0.04]], [0.78, 0.48]);
  }

  let flatNow = false;   // the last scene() drew the one-tone floor: the runner drops the overlay's scrim for it
  function scene(ctx, W, H, T, reduced) {
    flatNow = false;
    if (!W || !H) return;
    // r50a: one story clock at 1x, the circle beat's own frame (the old camera scene below is kept, unused)
    if (window.GenCircle) { GenCircle.draw(ctx, W, H, Math.min(40.5, CIRCLE_END + (reduced ? 28.75 : Math.max(0, T))), false); return; }
    if (reduced) T = 14.5;
    if (T < 0) T = 0;
    const key = W + "x" + H;
    if (key !== scKey) { scKey = key; buildScene(W, H); }
    if (!sc || !window.GenCircle) return;
    const c = T - 8, tq = q12(T), m = sc.m, R0 = sc.R0, C0 = sc.C0, nodes = sc.nodes;
    // camera: push into the disc (0..1.5 s), hold, then pull out past the circle's own framing
    const SF = W / (2 * R0) * 1.02;
    const pk = q12(clamp((c - 3.5) / 3, 0, 1));
    const lin = T < 8 ? q12(clamp(T / 1.5, 0, 1)) : clamp(1 - pk / 0.65, 0, 1);
    const s1 = Math.exp(Math.log(SF) * lin), s2 = pk > 0.65 ? Math.exp(Math.log(0.58) * clamp((pk - 0.65) / 0.35, 0, 1)) : 1;
    const ax = C0.x + (W / 2 - C0.x) * lin, ay = C0.y + (H / 2 - C0.y) * lin, S = s1 * s2;
    const lw = (px) => Math.max(px, 1) / S;
    const X = (n) => C0.x + n.x * R0, Y = (n) => C0.y + n.y * R0;

    ctx.save();
    if (s2 < 1) {
      // outside the womb: its own dark flesh, no second wall; clipped to the one wall oval at the zoomed scale
      ctx.fillStyle = (window.GenSoup && GenSoup.PAL && GenSoup.PAL.deep) || "#2a0a10";
      ctx.fillRect(-W, -H, 3 * W, 3 * H);
      ctx.translate(W / 2, H * 0.55); ctx.scale(s2, s2); ctx.translate(-W / 2, -H * 0.55);
      ctx.beginPath();
      ctx.ellipse(W * 0.5, H * 0.5, W * 0.62, H * 0.60, 0, 0, Math.PI * 2);
      ctx.clip();
    }
    ctx.translate(ax, ay); ctx.scale(s1, s1); ctx.translate(-C0.x, -C0.y);
    // circle's last frame, called as is: roles backdrop, star, the grey circle with its own dots
    // (its packed dots drop out in held steps while the push-in lands; a few grey ones stay)
    const shr = q12(clamp((T - 0.6) / 0.9, 0, 1));
    inThin = (i) => {
      if (tq >= sc.dropAt[i]) return 0;
      const j = sc.keep.indexOf(i);
      return j < 0 ? 1 : 1 + (sc.kRad[j] / inGeo[i].rad - 1) * shr;
    };
    darkKeep = T >= 0.6;
    flatNow = T >= 1.5 && lin > 0;
    GenCircle.setFlat(flatNow);
    try { GenCircle.draw(ctx, W, H, CIRCLE_END - 0.1, false); } finally { GenCircle.setFlat(false); }
    inThin = null; darkKeep = false;

    // threads of the new branches
    ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "#3a2c2f"; ctx.lineWidth = lw(Math.max(2, 2 * W / 1440));
    const link = (a, b, pts) => { ctx.beginPath(); ctx.moveTo(X(a), Y(a)); pts.forEach((p) => ctx.lineTo(X(p), Y(p))); ctx.lineTo(X(b), Y(b)); ctx.stroke(); };
    // a plucked dot leaves its place and its thread snaps at 0.3 of its second (step 4); the thread is whole again
    // while the dot travels back along it (steps 5 to 10), then gone with the dot
    const pst = (n) => Math.round((tq - 5 - sc.plucks.findIndex((p) => p.n === n)) * 12);
    const gone = (n, dot) => n.plucked && (dot ? pst(n) >= 4 : pst(n) >= 4 && !(pst(n) >= 5 && pst(n) <= 10));
    sc.own.forEach((n) => { if (tq >= n.t0 && !gone(n)) link(nodes[n.par], n, [n.kink]); });
    sc.loops.forEach((l) => { if (tq >= l.t0 && !gone(l.n)) link(l.n, nodes[0], l.pts); });
    // the snapped thread: two short stubs
    sc.plucks.forEach((p, k) => {
      if (Math.round((tq - 5 - k) * 12) !== 4) return;
      const n = p.n, a = nodes[n.par], q = n.kink;
      ctx.beginPath();
      ctx.moveTo(X(a), Y(a)); ctx.lineTo(X(a) + (X(q) - X(a)) * 0.5, Y(a) + (Y(q) - Y(a)) * 0.5);
      ctx.moveTo(X(n), Y(n)); ctx.lineTo(X(n) + (X(q) - X(n)) * 0.5, Y(n) + (Y(q) - Y(n)) * 0.5);
      ctx.stroke();
    });
    // the new universes: grey, then blue, then red
    sc.own.forEach((n) => {
      if (tq < n.t0 || gone(n, true)) return;
      const red = tq >= n.tRed, blue = tq >= n.tBlue;
      blob(ctx, X(n), Y(n), n.rad * R0, n.blob, red ? RED : blue ? BLUE : GREY);
    });

    // the hand plucks a red dot, lets go; the dot falls back along the threads to the start
    // (reduced motion holds the first pluck's pinch)
    if ((T >= 5 && T < 8.05) || reduced) sc.plucks.forEach((p, k) => {
      if (reduced && k) return;
      const u = (reduced ? 0.27 : tq - (5 + k)) + 1e-6, n = p.n, Un = p.U;
      if (u < 0 || u >= 1) return;
      const s = Math.round(u * 12);
      // in from the edge, open (0-0.2), pinch closes (0.2-0.3), pulled back half a hand with the dot (to 0.42), let go,
      // the open hand backs out of the frame (0.42-0.75); the dot travels along the threads (0.42-0.92), absorbed (0.92-1)
      const off = u < 0.2 ? p.S0 * (1 - u / 0.2) : s < 4 ? 0 : s < 5 ? 0.25 * Un : 0.5 * Un + (p.S0 - 0.5 * Un) * Math.min(1, (u - 0.42) / 0.33);
      const tx = n.x - p.d.x * off, ty = n.y - p.d.y * off;
      if (s >= 3 && s < 5) blob(ctx, C0.x + tx * R0, C0.y + ty * R0, n.rad * R0, n.blob, RED);
      else if (s >= 5 && s <= 10) {
        // let go: the dot goes back along the drawn threads, through every kink, to the dark dot its tree grew from, in 6 held
        // positions at equal arc length; red, grey on the last
        const pts = [{ x: n.x - p.d.x * 0.5 * Un, y: n.y - p.d.y * 0.5 * Un }, n];
        for (let q = 0; q < p.path.length - 1; q++) pts.push(p.path[q].kink, p.path[q + 1]);
        const sl = (q) => Math.hypot(pts[q].x - pts[q - 1].x, pts[q].y - pts[q - 1].y);
        let tot = 0; for (let q = 2; q < pts.length; q++) tot += sl(q);
        let d = (s - 5) / 5 * tot, q = 2;
        while (q < pts.length - 1 && d > sl(q)) { d -= sl(q); q++; }
        const fr = s === 5 ? 0 : Math.min(1, d / (sl(q) || 1));
        if (s === 5) q = 1;
        const fx = pts[q - 1].x + (pts[q].x - pts[q - 1].x) * fr, fy = pts[q - 1].y + (pts[q].y - pts[q - 1].y) * fr;
        blob(ctx, C0.x + fx * R0, C0.y + fy * R0, n.rad * R0, n.blob, s < 10 ? RED : GREY);
      } else if (s === 11) {
        // absorbed: the dark dot keeps its colour and shape, drawn 1.25x for one step
        const ri = nodes.indexOf(p.path[p.path.length - 1]);
        blob(ctx, C0.x + nodes[ri].x * R0, C0.y + nodes[ri].y * R0, nodes[ri].rad * R0 * 1.25, inGeo[sc.keep[ri]].blob, "#3e3134");
      }
      if (u < 0.75) hand(ctx, C0.x + tx * R0, C0.y + ty * R0, p.d.x, p.d.y, u < 0.2 || s >= 5, Un * R0, k);
    });
    // corrupt: the red mass clumps, grows until it presses on the rim, which bulges out
    if (c >= 0) {
      const mr = 0.06 + 0.8 * q12(clamp(c / 3.5, 0, 1)), bu = 0.16 * q12(clamp((c - 1.8) / 1.7, 0, 1));
      const ab = sc.ab, rot = Math.floor(c / 0.5) * 0.05;
      const bump = [];
      if (bu > 0) for (let k = 0; k < 7; k++) {
        const an = ab + (k - 3) * 0.16, rr = 1 + bu * [0, 0.5, 0.9, 1, 0.9, 0.5, 0][k] * sc.bj[k];
        bump.push([C0.x + Math.cos(an) * rr * R0, C0.y + Math.sin(an) * rr * R0]);
      }
      if (bump.length) {
        ctx.fillStyle = LUMP[1]; ctx.beginPath();
        bump.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
        ctx.closePath(); ctx.fill();
      }
      ctx.save();
      ctx.beginPath(); ctx.arc(C0.x, C0.y, R0 * 0.985, 0, 6.2832);
      if (bump.length) { bump.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); }
      ctx.clip();
      sc.lumps.slice().sort((a, b) => b.rr - a.rr).forEach((l) => {
        poly(ctx, C0.x + (sc.M.x + Math.cos(l.a) * mr * l.d) * R0, C0.y + (sc.M.y + Math.sin(l.a) * mr * l.d) * R0, mr * l.rr * R0, l.vs, l.ph + rot, l.col);
      });
      ctx.restore();
      if (bump.length) {
        ctx.strokeStyle = CRACK; ctx.lineWidth = lw(4); ctx.lineJoin = "miter";
        ctx.beginPath(); bump.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
      }
      // cracks run from the bulge across the circle and out into the womb wall
      ctx.lineJoin = "miter"; ctx.lineCap = "butt";
      sc.cracks.forEach((k) => {
        const u = q12(clamp((c - k.t0) / 3.5, 0, 1)), n = Math.floor(u * 8);
        if (n < 1) return;
        const ct = Math.cos(k.th), st = Math.sin(k.th);
        [[7, "#8e3037"], [3, CRACK]].forEach((pass) => {
          ctx.strokeStyle = pass[1]; ctx.lineWidth = lw(pass[0]);
          ctx.beginPath();
          for (let j = 0; j <= n; j++) {
            const a = k.pts[j][0], b = k.pts[j][1];
            const px = C0.x + (sc.M.x + ct * a - st * b) * R0, py = C0.y + (sc.M.y + st * a + ct * b) * R0;
            if (j) ctx.lineTo(px, py); else ctx.moveTo(px, py);
          }
          ctx.stroke();
        });
      });
    }
    ctx.restore();
  }

  function draw(ctx, W, H, t, reduced) { scene(ctx, W, H, reduced ? 8 : t, reduced); }

  // The same branching, small: fitted to a disc of radius r, progress u 0..1.
  // Grey spots branch out, tips go blue, later the blue turns red.
  let inGeo = null;

  function buildIn(r0) {
    const r = rng(4471), NN = 130;
    const nodes = [{ x: -0.04, y: 0.03, par: -1, gen: 0, rad: 0.07, t0: 0 }];
    let guard = 0;
    while (nodes.length < NN && guard++ < 4000) {
      const i = nodes.length;
      const rad = Math.max(0.012, 0.062 * (1 - i / NN * 0.8) * (0.65 + r() * 0.7));
      // each universe aims at its own spot (golden-angle spiral over the whole disc)
      // and is born from one of the nearest existing universes
      const ta = i * 2.39996 + (r() - 0.5) * 0.5, tr = 0.84 * Math.sqrt((i + 0.5) / NN);
      const tx = Math.cos(ta) * tr, ty = Math.sin(ta) * tr;
      const near = nodes.map((n, j) => ({ j, d: Math.hypot(n.x - tx, n.y - ty) })).sort((u, v) => u.d - v.d);
      const pi = near[Math.floor(r() * r() * Math.min(3, near.length))].j;
      const p = nodes[pi];
      const a = Math.atan2(ty - p.y, tx - p.x) + (r() - 0.5) * 1.2;
      const d = (p.rad + rad) * (0.9 + r() * 0.5);
      const x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d;
      if (Math.hypot(x, y) > 0.9 - rad) continue;
      let ok = true;
      for (let j = 0; j < i && ok; j++) if (Math.hypot(nodes[j].x - x, nodes[j].y - y) < (nodes[j].rad + rad) * 0.82) ok = false;
      if (!ok) continue;
      nodes.push({ x, y, par: pi, gen: nodes[pi].gen + 1, rad, t0: 0.02 + 0.3 * Math.pow(i / NN, 0.9) });
    }
    const kc = nodes.map(() => 0);
    nodes.forEach((n) => { if (n.par >= 0) kc[n.par]++; });
    nodes.forEach((n, i) => {
      n.blob = []; for (let k = 0; k < 9; k++) n.blob.push(0.8 + r() * 0.4);
      n.wob = []; for (let k = 0; k < 7; k++) n.wob.push((r() - 0.5) * 0.06);
      n.tBlue = 1e9; n.tRed = 1e9;
      n.tip = kc[i] === 0;
    });
    // blue is fed in slowly (a few tips first, then more); later most of it turns red
    const cand = nodes.map((n, i) => i).filter((i) => i > 0);
    cand.sort((a, b) => (nodes[b].tip - nodes[a].tip) * 0.5 + (nodes[a].t0 - nodes[b].t0) * 0.6 + (r() - 0.5) * 0.9);
    const nb = Math.floor(cand.length * 0.9);
    cand.slice(0, nb).forEach((i, k) => { nodes[i].tBlue = 0.33 + Math.pow(k / nb, 1.7) * 0.4 + r() * 0.03; });
    const byBlue = cand.slice(0, nb).sort((a, b) => nodes[a].tBlue - nodes[b].tBlue);
    const nr = Math.floor(nb * 0.72);
    byBlue.slice(0, nr).forEach((i, k) => { nodes[i].tRed = Math.max(nodes[i].tBlue + 0.08, 0.66 + (k / nr) * 0.28) + r() * 0.03; });
    inGeo = nodes;
  }

  function drawIn(ctx, cx, cy, r, u, reduced) {
    if (!(r > 0)) return;
    if (reduced) u = 1;
    u = clamp(u, 0, 1);
    if (!inGeo) buildIn();
    const N = inGeo;
    const P = N.map((n) => ({ x: cx + n.x * r, y: cy + n.y * r }));
    ctx.save();
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    const ks = N.map((n, i) => inThin ? inThin(i) : 1);
    N.forEach((n, i) => {
      if (n.par < 0 || u < n.t0 || !ks[i] || !ks[n.par]) return;
      const a = P[n.par], b = P[i];
      const grow = clamp((u - n.t0) / 0.04, 0, 1);
      ctx.strokeStyle = GREY_D; ctx.lineWidth = Math.max(1.5, 0.014 * r);
      wob(ctx, a.x, a.y, b.x, b.y, n.wob, r, 0, grow);
      if (u >= n.tRed) {
        ctx.strokeStyle = RED; ctx.lineWidth = Math.max(1.5, 0.011 * r);
        wob(ctx, b.x, b.y, a.x, a.y, n.wob.slice().reverse(), r, 0, clamp((u - n.tRed) * 4, 0, 0.45));
      }
    });
    N.forEach((n, i) => {
      if (u < n.t0 || !ks[i]) return;
      const p = P[i], grow = clamp((u - n.t0) / 0.03, 0.3, 1) * ks[i];
      const col = u >= n.tRed ? RED : (u >= n.tBlue ? BLUE : (darkKeep && sc.keep.indexOf(i) >= 0 ? "#3e3134" : GREY));
      blob(ctx, p.x, p.y, n.rad * r * grow, n.blob, col);
      if (u < n.tBlue && !(darkKeep && sc.keep.indexOf(i) >= 0)) blob(ctx, p.x - n.rad * r * 0.25, p.y - n.rad * r * 0.2, n.rad * r * 0.45 * grow, n.blob, GREY_L);
    });
    ctx.restore();
  }

  return { draw, drawIn, scene, flatFloor: () => flatNow, hand, blob, rng };
})();

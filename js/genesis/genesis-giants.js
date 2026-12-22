/* genesis-giants.js — the break beat's tier-3 giants, "the big bois": whole-designed
   flat shapes, screen-fixed, drawn where the old traces were. Giant A, the Leaning
   Mass: a slab that sags on one side. The three push in from off screen, drift and
   turn slowly as whole shapes, and leave. Geometry from the approved sketch (frame 1600x900, pivot (1000,800),
   tilt -30 deg, slid 420 px left, right supports dropped). */
window.GenGiants = (function () {
  const G = window.Gen;
  // the dome (A), the tall slab (B), the blade ship (C), in secs("break"): entry, then leaving; all gone by 3.35
  const IN_T = [0.95, 1.25, 1.55], IN_D = 0.45, OUT_T = [2.1, 2.45, 2.8], OUT_D = 0.55;
  const DRIFT = [[75, -6], [-60, -14], [-18, -55]];   // px/s at 1920 wide, never stopped
  const T0 = -30;   // tilt in degrees
  const BREAK_STEPS = ["#212529", "#24282d", "#272b31", "#2a2e35"];   // GenEldPal TIER3 steps + 16 per channel, same relative steps
  const OX = -420, OY = -20, PV = [1000 + OX, 800 + OY];
  const A0 = T0 * Math.PI / 180;

  function catmull(P, closed, n) {
    const out = [], N = P.length, cnt = closed ? N : N - 1;
    for (let i = 0; i < cnt; i++) {
      const p0 = P[closed ? (i - 1 + N) % N : Math.max(i - 1, 0)], p1 = P[i], p2 = P[(i + 1) % N];
      const p3 = closed ? P[(i + 2) % N] : P[Math.min(i + 2, N - 1)];
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t, pt = [0, 0];
        for (let j = 0; j < 2; j++) {
          pt[j] = 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 +
            (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3);
        }
        out.push(pt);
      }
    }
    if (!closed) out.push(P[P.length - 1]);
    return out;
  }
  function rot(pts, a, pv) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(p => [pv[0] + (p[0] - pv[0]) * c - (p[1] - pv[1]) * s, pv[1] + (p[0] - pv[0]) * s + (p[1] - pv[1]) * c]);
  }
  // a closed shape given relative to the pivot, tilted to the base tilt, then slid
  function R(rel, closed, n) {
    const pts = rel.map(p => [1000 + p[0], 800 + p[1]]);
    return rot(catmull(pts, closed, n), A0, [1000, 800]).map(p => [p[0] + OX, p[1] + OY]);
  }
  function band(c, w0, w1, bulge) {
    const L = c.length, left = [], right = [];
    for (let i = 0; i < L; i++) {
      const a = c[Math.max(i - 1, 0)], b = c[Math.min(i + 1, L - 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
      const t = i / (L - 1), w = w0 + (w1 - w0) * t + bulge * Math.sin(Math.PI * t);
      left.push([c[i][0] + nx * w, c[i][1] + ny * w]);
      right.push([c[i][0] - nx * w, c[i][1] - ny * w]);
    }
    return left.concat(right.reverse());
  }
  function under(x, polys) {
    let best = null;
    for (const p of polys) {
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) {
          const y = a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
          if (best === null || y > best) best = y;
        }
      }
    }
    return best;
  }
  // a hard straight spar: a kinked chain of blunt quads with a round joint cap
  function stem(x, kinks, w0, w1, bodies) {
    const y = under(x, bodies) - 80, pts = [[x, y]], polys = [];
    for (const k of kinks) pts.push([x + k[0], y + k[1]]);
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[i + 1], wa = w0 + (w1 - w0) * i / n, wb = w0 + (w1 - w0) * (i + 1) / n;
      const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), nx = -dy / d, ny = dx / d;
      polys.push([[a[0] + nx * wa, a[1] + ny * wa], [b[0] + nx * wb, b[1] + ny * wb], [b[0] - nx * wb, b[1] - ny * wb], [a[0] - nx * wa, a[1] - ny * wa]]);
      if (i + 1 < n) {
        const cap = [];
        for (let k = 0; k < 12; k++) cap.push([b[0] + Math.cos(k * Math.PI / 6) * wb, b[1] + Math.sin(k * Math.PI / 6) * wb]);
        polys.push(cap);
      }
    }
    return polys;
  }

  let SH = null;   // the shapes at the base tilt, in sketch pixels
  function build() {
    const mass = R([[-1000, -30], [-560, 70], [-80, 40], [420, 90], [900, 10], [1000, -450], [960, -1100], [640, -1700], [60, -2000], [-560, -1850], [-980, -1300], [-1100, -600]], true, 12);
    const lip = R([[300, 20], [700, 120], [1020, 60], [1060, -300], [800, -420], [420, -300]], true, 12);
    const shoulder = R([[-1150, -250], [-860, -80], [-700, -450], [-760, -900], [-1060, -820]], true, 12);
    // fold bands follow the contours: long, diagonal, never round holes
    const f = (rel, w, tone) => ({ p: band(R(rel, false, 14), w[0], w[1], w[2]), tone });
    const folds = [
      f([[-900, -60], [-400, -330], [200, -380], [860, -250]], [46, 6, 60], 2),
      f([[-1000, -600], [-500, -820], [100, -900], [800, -820]], [70, 4, 80], 3),
      f([[-800, -1250], [-300, -1400], [300, -1450], [820, -1300]], [60, 4, 70], 2),
      f([[300, 60], [620, -150], [900, -600], [930, -1100]], [20, 4, 90], 3),
    ];
    const bodies = [mass, lip, shoulder];
    // the two left supports (the right ones are dropped), carried by the mass
    const sup = stem(-340 + OX, [[-90, 260], [-10, 520], [-170, 800], [-150, 1100]], 64, 38, bodies)
      .concat(stem(-60 + OX, [[-110, 200], [-60, 400], [-200, 700]], 44, 26, bodies));
    // B: a hanging sheet folded into tall strips with torn bottoms, one strip sheared aside
    const xs = [1180, 1420, 1560, 1860, 2020, 2400, 2800], bot = [560, 330, 640, 470, 720, 380, 560], lean = [0, 40, -60, 90, -30, 60, 0];
    const bStrips = [], bDark = [];
    for (let i = 0; i < xs.length - 1; i++) {
      const q = [[xs[i], -3200], [xs[i + 1], -3200], [xs[i + 1] + lean[i + 1], bot[i + 1]], [xs[i] + lean[i], bot[i]]];
      if (i === 3) { bStrips.push([[1860, -3200], [2020, -3200], [2020, 60], [1860, 60]]); bDark.push(bStrips.length - 1); } else {
        bStrips.push(q);
        if (i % 2 === 0) bDark.push(bStrips.length - 1);
      }
    }
    bStrips.push([[1960, 60], [2160, 60], [2170, 720], [1990, 790]]);
    const bFold = band(catmull([[1200, -700], [1900, -200], [2600, 150]], false, 14), 80, 26, 60);
    // C: a dark hull, curved belly, a bite out of one edge, a slab slipped aside (all lifted 400)
    const dy = p => p.map(q => [q[0], q[1] - 400]);
    const belly = catmull([[2100, 60], [1900, 420], [1500, 640], [1000, 800], [300, 860], [-400, 780], [-800, 500]], false, 14);
    const bite = catmull([[1500, -120], [1250, 150], [1380, 330], [1700, 360]], false, 10);
    const hull = dy([[-700, -150], [700, -330], [1500, -120]].concat(bite, [[1900, 420]], belly.slice(Math.floor(belly.length / 3)), [[-800, 500]]));
    const slab = dy([[1560, -110], [2300, 20], [2620, 300], [2450, 360], [1980, 250], [1700, 120]]);
    const cFold = dy(band(catmull([[-500, 150], [400, 300], [1200, 440]], false, 14), 60, 18, 40));
    SH = { bodies, folds, sup, bStrips, bDark, bFold, hull, slab, cFold };
  }

  function fillAll(ctx, polys, col, M) {
    ctx.fillStyle = col;
    path(ctx, polys, M);
    ctx.fill();
  }
  function drawB(ctx, M, alpha, T) {
    ctx.save();
    ctx.globalAlpha = alpha;
    SH.bStrips.forEach((p, i) => fillAll(ctx, [p], SH.bDark.indexOf(i) >= 0 ? T[0] : T[1], M));
    for (const i of SH.bDark) {
      ctx.save();
      path(ctx, [SH.bStrips[i]], M);
      ctx.clip();
      fillAll(ctx, [SH.bFold], T[2], M);
      ctx.restore();
    }
    ctx.restore();
  }
  function drawC(ctx, M, alpha, T) {
    ctx.save();
    ctx.globalAlpha = alpha;
    fillAll(ctx, [SH.hull], T[0], M);
    fillAll(ctx, [SH.slab], T[1], M);
    ctx.save();
    path(ctx, [SH.hull], M);
    ctx.clip();
    fillAll(ctx, [SH.cFold], T[2], M);
    ctx.restore();
    ctx.restore();
  }

  function path(ctx, polys, M) {
    ctx.beginPath();
    for (const p of polys) {
      for (let i = 0; i < p.length; i++) {
        const q = M(p[i]);
        i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]);
      }
      ctx.closePath();
    }
  }

  const unit = u => Math.max(0, Math.min(1, u));
  function box(polys, M) {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const p of polys) for (const v of p) { const q = M(v); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    return { x0, x1, y0, y1 };
  }
  // giant i at tb: a rigid turn and shift of its place M (never a scale), or null while it is away
  function pose(i, tb, W, H, M, polys) {
    const red = G.reduced;
    if (tb < IN_T[i] || tb >= (red ? OUT_T[i] : OUT_T[i] + OUT_D)) return null;
    const k = W / 1920, b = box(polys, M), cx = (Math.max(0, b.x0) + Math.min(W, b.x1)) / 2, cy = (Math.max(0, b.y0) + Math.min(H, b.y1)) / 2;
    const t = red ? 0 : tb - IN_T[i], away = red ? 0 : Math.pow(1 - unit(t / IN_D), 3), v = red ? 0 : unit((tb - OUT_T[i]) / OUT_D), out = v * v;
    // standing tilt (the slab and the ship lie across the others), the turn on the way in, the drift, and the leaving: the dome rolls, the slab tips
    const lean = [0, -9, 7][i], a = (lean + [-14, 6, -8][i] * away + [2.5, -3, -2][i] * t + [55, -48, -10][i] * out) * Math.PI / 180;
    const c = Math.cos(a), s = Math.sin(a), turn = p => { const q = M(p), x = q[0] - cx, y = q[1] - cy; return [cx + x * c - y * s, cy + x * s + y * c]; };
    let dx = DRIFT[i][0] * k * t, dy = DRIFT[i][1] * k * t;
    if (away > 0) {   // from off screen: the dome from low left, the slab from above, the ship from the right
      const n = box(polys, turn), m = 200 * k;
      if (i === 0) { dx -= (n.x1 + m) * away; dy += 0.4 * H * away; }
      else if (i === 1) { dx += 0.1 * W * away; dy -= (n.y1 + m) * away; }
      else { dx += (W - n.x0 + m) * away; dy += 0.12 * H * away; }
    }
    if (out > 0) {   // down behind the bridge; over the top left; away to the right
      const n = box(polys, turn), m = 200 * k;
      if (i === 0) { dx += 0.12 * W * out; dy += (H - n.y0 + m) * out; }
      else if (i === 1) { dx -= (n.x1 + m) * out; dy -= 0.7 * n.y1 * out; }
      else { dx += (W - n.x0 + m) * out; dy -= 0.2 * H * out; }
    }
    return p => { const q = turn(p); return [q[0] + dx, q[1] + dy]; };
  }
  // the whole approved sheet (two 1000x1009 panels, 4 sketch px per sheet px) is the screen, fitted by the tighter side and centred
  function places(W, H) {
    if (!SH) build();
    const s = Math.min(W / 2000, H / 1009), ox = (W - 2000 * s) / 2, oy = (H - 1009 * s) / 2;
    const MA = p => [ox + s * (p[0] + 1000) / 4, oy + s * (p[1] + 2900) / 4];
    const MC = p => [ox + s * (1000 + (p[0] + 1100) / 4), oy + s * (p[1] + 1100) / 4];
    return [[MA, SH.bodies.concat(SH.sup)], [MA, SH.bStrips], [MC, [SH.hull, SH.slab]]];
  }
  // the map of giant i at tb (null while away), for the draw and for checks
  function place(i, tb, W, H) {
    const [M, polys] = places(W, H)[i];
    return pose(i, tb, W, H, M, polys);
  }

  function draw(ctx, W, H, tb) {
    if (tb < IN_T[0] || tb >= OUT_T[2] + OUT_D) return;
    if (!SH) build();
    if (!window.GenEldPal || !GenEldPal.TIER3) return;
    const T = BREAK_STEPS;   // the tier-3 steps lifted 16 so the silhouettes still read on the backdrop once the wash dims
    const MB = place(1, tb, W, H), MC = place(2, tb, W, H), MA = place(0, tb, W, H);
    if (MB) drawB(ctx, MB, 1, T);
    if (MC) drawC(ctx, MC, 1, T);
    if (!MA) return;
    const bodies = SH.bodies;
    ctx.save();
    ctx.fillStyle = T[0];
    path(ctx, bodies.concat(SH.sup), MA);
    ctx.fill();
    ctx.fillStyle = T[1];
    path(ctx, [bodies[2]], MA);
    ctx.fill();
    ctx.fillStyle = T[0];
    path(ctx, [bodies[1]], MA);
    ctx.fill();
    ctx.save();
    path(ctx, bodies, MA);
    ctx.clip();
    for (const f of SH.folds) { ctx.fillStyle = T[f.tone]; path(ctx, [f.p], MA); ctx.fill(); }
    ctx.restore();
    ctx.restore();
  }

  /* the killer's return: giant C (the hull that stands nearest the right frame edge) passes once behind the four rock
     titans in the matter beat, T 13.3 to 16.35 (T = secs("break") + 5.5): in from the right edge, left and a little up
     past the star's core (sx(0) + KILLER_SIDE * 0.6 * H) at 14.4, then bending up and out over the top. Same body, value
     and layer as in the break. */
  const KILLER_SIDE = 1;
  function loom(ctx, W, H, ts) {
    const t = ts + 5.5 - 13.3;
    if (G.reduced || t < 0 || t >= 3.05) return;
    if (!SH) build();
    const pal = window.GenEldPal ? GenEldPal.TIER3 : null;
    if (!pal) return;
    const s = Math.min(W / 2000, H / 1009), oy = (H - 1009 * s) / 2;
    const s2 = s * 1.3;   // drawn 1.3x the break size so it fills the top right
    const at = p => [s2 * (1000 + (p[0] + 1100) / 4), oy - 0.08 * H + s2 * (p[1] + 1100) / 4];
    const b = box([SH.hull, SH.slab], at), cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
    // one speed all the way (px/s): enough to put the leading edge past the core at 14.4 and the whole body over the top by 16.35
    const v = Math.max((W + 8 - (G.sx(0) + KILLER_SIDE * 0.6 * H - 0.04 * H)) / 1.1, 0.31 * H);
    // only the heading changes: 7 degrees above due left, easing to 82 (T 14.3 to 15.4)
    const climb = q => { const e = unit((q - 1) / 1.1); return (7 + 75 * e * e * (3 - 2 * e)) * Math.PI / 180; };
    let x = W + 8 + (b.x1 - b.x0) / 2, y = cy + 0.04 * H;
    const n = Math.ceil(t * 120), dt = n ? t / n : 0;
    for (let i = 0; i < n; i++) { const h = climb((i + 0.5) * dt); x -= v * dt * Math.cos(h); y -= v * dt * Math.sin(h); }
    const a = 0.08 * climb(t), co = Math.cos(a), si = Math.sin(a);   // a few degrees of tilt, nose up along the path
    const MC = p => { const q = at(p), qx = q[0] - cx, qy = q[1] - cy; return [x + qx * co - qy * si, y + qx * si + qy * co]; };
    drawC(ctx, MC, 1, pal.steps.slice(1));   // one step lighter than the break's darkest, so it reads against the backdrop
    return { x: x, y: y, box: box([SH.hull, SH.slab], MC) };
  }

  /* giant D, the Ringed Drift: the survivor titan's (rings, GenRockTitans.SURVIVOR) giant. Three floating masses that
     hold open holes: a wide lump with a through-hole and a notch cut to the backdrop, a tall tilted loop split and
     slipped aside, a pinched waist between them, and two small knots hanging below. Drawn once into a sprite in design
     units (D_H tall, foot at the bottom), flat fills from the dark tier-3 steps, no outline. */
  const D_H = 1000, D_W = 900, D_TOP = 70;   // D_TOP: sprite room above D_H for the slipped upper loop
  let DSP = null;
  function blob(cx, cy, rx, ry, a, wob) {
    const pts = [], n = wob.length, c = Math.cos(a), s = Math.sin(a);
    for (let i = 0; i < n; i++) {
      const t = i / n * Math.PI * 2, x = Math.cos(t) * rx * wob[i], y = Math.sin(t) * ry * wob[i];
      pts.push([cx + x * c - y * s, cy + x * s + y * c]);
    }
    return catmull(pts, true, 8);
  }
  function dPoly(ctx, polys) {
    ctx.beginPath();
    for (const p of polys) { p.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); }
  }
  function buildD(T) {
    const c = document.createElement("canvas");
    c.width = D_W; c.height = D_H + D_TOP;
    const ctx = c.getContext("2d");
    const fill = (polys, col, rule) => { ctx.fillStyle = col; dPoly(ctx, polys); ctx.fill(rule || "evenodd"); };
    // the wide lump: through-hole, and a notch cut from the rim through the hole to the backdrop
    const lump = blob(330, 700, 320, 230, -0.08, [1, 0.9, 1.08, 0.95, 1.02, 0.88, 1.06, 0.96, 1, 0.92]);
    const lumpHole = blob(380, 690, 140, 80, 0.2, [1, 1.1, 0.92, 1.05, 0.95, 1.08]);
    const notch = [[10, 560], [250, 640], [330, 700], [220, 760], [60, 640]];
    // the tall loop, cut in two across its middle; the upper part slides aside
    const loopA = blob(610, 330, 200, 290, 0.35, [1, 0.94, 1.06, 0.9, 1.04, 0.97, 1.08, 0.92]);
    const loopHole = blob(610, 330, 78, 180, 0.35, [1, 1.08, 0.94, 1.06, 0.92, 1.04]);
    // the pinched waist joining them
    const waist = blob(500, 520, 90, 120, 0.5, [1, 0.6, 1.1, 0.55, 1, 0.62, 1.08, 0.58]);
    // two knots hanging under the lump
    const k1 = blob(520, 905, 52, 66, 0.3, [1, 0.8, 1.1, 0.9, 1.05, 0.85]);
    const k2 = blob(250, 960, 34, 38, 0, [1, 0.85, 1.1, 0.9, 1.05, 0.8]);
    // lower loop part first, then the lump and waist, then the slipped upper part
    ctx.save();
    ctx.translate(0, D_TOP);
    // loop lower half: everything of the loop below the cut line
    ctx.save();
    dPoly(ctx, [[[300, 392], [900, 262], [900, D_H], [300, D_H]]]);
    ctx.clip();
    fill([loopA, loopHole], T[1]);
    ctx.restore();
    // loop upper half, slipped up and aside
    ctx.save();
    dPoly(ctx, [[[0, -D_TOP], [D_W, -D_TOP], [900, 200], [300, 330]]]);
    ctx.clip();
    ctx.translate(34, -40);
    fill([loopA, loopHole], T[1]);
    ctx.restore();
    fill([waist], T[0]);
    fill([lump, lumpHole], T[0]);
    // a flat darker band across the lump, held inside it
    ctx.save();
    dPoly(ctx, [lump, lumpHole]);
    ctx.clip("evenodd");
    fill([band(catmull([[40, 800], [300, 840], [640, 780]], false, 14), 26, 8, 14)], T[2], "nonzero");
    ctx.restore();
    // the notch, cut through to the backdrop
    ctx.globalCompositeOperation = "destination-out";
    fill([notch], "#000", "nonzero");
    ctx.globalCompositeOperation = "source-over";
    fill([k1], T[0]);
    fill([k2], T[1]);
    ctx.restore();
    return c;
  }
  function drawD(ctx, x, footY, scale) {
    const pal = window.GenEldPal ? GenEldPal.TIER3 : null;
    if (!pal) return;
    if (!DSP) DSP = buildD(pal.steps);
    ctx.drawImage(DSP, x - D_W * scale / 2, footY - (D_H + D_TOP) * scale, D_W * scale, (D_H + D_TOP) * scale);
  }

  return { draw, place, loom, KILLER_SIDE, drawD, D_H, D_W };
})();

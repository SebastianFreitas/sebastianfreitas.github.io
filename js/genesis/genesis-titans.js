/* genesis-titans.js — the two titans (Rex, Obrokxus) and the Hound, added
   to GenFig (Obrokxus's later forms live in genesis-obrok.js). `y` is the foot
   line, `h` the height in px; light from the left. */
window.GenFig = window.GenFig || {};
(function (F) {
  const G = window.Gen;
  const { clamp, mix } = Util;
  const { flatGlow, mixHex } = GenPaint;
  const { litShade, circle } = Paint;
  const TAU = Math.PI * 2;

  // ---- private copies of the genesis-figures.js kit, so this file never
  // depends on load order ----
  function tracePoly(ctx, pts) {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
  }
  function fillPoly(ctx, pts, fill) { tracePoly(ctx, pts); ctx.fillStyle = fill; ctx.fill(); }
  function shadedPoly(ctx, pts, xSplit, lit, shade) { litShade(ctx, () => tracePoly(ctx, pts), xSplit, lit, shade); }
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
  function angDist(a, b) { const d = Math.abs(a - b) % TAU; return d > Math.PI ? TAU - d : d; }

  /* ---- Rex the Surface ------------------------------------------- */
  const REX = { lit: "#f58a34", shade: "#b4461e", glow: "245,138,52", core: "#ffe2be" };

  function drawRex(ctx, x, y, h, f, pose, o) {
    const cool = o.cool || 0;
    const lit = mixHex(REX.lit, "#39485a", cool);
    const shade = mixHex(REX.shade, "#26313d", cool);
    const core = mixHex(REX.core, "#7c8a98", cool);
    const glowA = 1 - cool;
    const side = px => (px < x ? lit : shade);

    if (pose === "wrapped") {
      /* dead: his body folds over whoever stands at (x, y) (same foot point and h), limbs and torso
         laid across them in bands, the gaps between showing what is under; o.fold 0 (spread) to 1 (closed) */
      const fold = o.fold ?? 1, c = { x, y: y - 0.42 * h };
      const bands = [[-0.24, 0.12, 0.11], [-0.12, -0.10, 0.12], [0, 0.08, 0.15], [0.12, -0.12, 0.12], [0.24, 0.10, 0.11]];
      bands.forEach((b, i) => {
        const s = i % 2 ? 1 : -1, oy = b[0] * h, sk = b[1] * h;
        const a0 = [c.x - 0.34 * h + sk * 0.3, c.y + oy - sk], a1 = [c.x + 0.34 * h - sk * 0.3, c.y + oy + sk];
        const o0 = [c.x - 0.12 * h, c.y + oy * 1.6 - 0.1 * h], o1 = [c.x + s * 0.72 * h, c.y + oy * 2.2 + (i - 2) * 0.12 * h];
        const A = [mix(o0[0], a0[0], fold), mix(o0[1], a0[1], fold)];
        const B = [mix(o1[0], a1[0], fold), mix(o1[1], a1[1], fold)];
        shadedPoly(ctx, quad(A[0], A[1], B[0], B[1], b[2] * h), x - 0.08 * h, lit, shade);
      });
      const hx = mix(x + 0.1 * h, x - 0.30 * h, fold), hy = mix(y - 0.9 * h, c.y - 0.30 * h, fold);
      flatGlow(ctx, hx, hy, 0.35 * h, REX.glow, 0.6 * glowA);
      litShade(ctx, () => { ctx.beginPath(); ctx.arc(hx, hy, 0.11 * h, 0, TAU); }, hx + 0.02 * h, core, mixHex(core, lit, 0.35));
      for (let k = 0; k < 5; k++) {
        const ang = -Math.PI * 0.9 + k * 0.45, cx = hx + Math.cos(ang) * 0.11 * h, cy = hy + Math.sin(ang) * 0.11 * h;
        const px = -Math.sin(ang) * 0.025 * h, py = Math.cos(ang) * 0.025 * h;
        fillPoly(ctx, [[cx - px, cy - py], [cx + px, cy + py], [cx + Math.cos(ang) * 0.12 * h, cy + Math.sin(ang) * 0.12 * h]], k % 2 ? core : lit);
      }
      return;
    }

    const body = [
      [x - 0.28 * h, y], [x - 0.24 * h, y - 0.30 * h], [x - 0.26 * h, y - 0.62 * h],
      [x - 0.10 * h, y - 0.72 * h], [x + 0.10 * h, y - 0.72 * h], [x + 0.26 * h, y - 0.62 * h],
      [x + 0.24 * h, y - 0.30 * h], [x + 0.28 * h, y], [x, y - 0.03 * h],
    ];
    shadedPoly(ctx, body, x - 0.08 * h, lit, shade);

    if (pose === "lunge") {
      const reach = o.reach || { x, y };
      const reachAmt = o.reachAmt ?? 1;
      const fS = [x + f * 0.26 * h, y - 0.62 * h];
      const dx = reach.x - fS[0], dy = reach.y - fS[1], len = Math.hypot(dx, dy) || 1;
      const hand = [fS[0] + dx / len * 0.46 * h * reachAmt, fS[1] + dy / len * 0.46 * h * reachAmt];
      fillPoly(ctx, quad(fS[0], fS[1], hand[0], hand[1], 0.11 * h), side(fS[0]));
      flatGlow(ctx, hand[0], hand[1], 0.09 * h, REX.glow, 0.9 * glowA);
      circle(ctx, hand[0], hand[1], 0.03 * h, core);
      const oS = [x - f * 0.26 * h, y - 0.62 * h], oH = [x - f * 0.34 * h, y - 0.52 * h];
      fillPoly(ctx, quad(oS[0], oS[1], oH[0], oH[1], 0.11 * h), side(oS[0]));
    } else if (pose === "grapple") {
      const reach = o.reach || { x, y };
      const lS = [x - 0.26 * h, y - 0.62 * h], rS = [x + 0.26 * h, y - 0.62 * h];
      const eU = [x + f * 0.30 * h, y - 0.70 * h], eL = [x + f * 0.30 * h, y - 0.30 * h];
      const hT = [reach.x, reach.y - 0.06 * h], hB = [reach.x, reach.y + 0.06 * h];
      const cA = side(lS[0]), cB = side(rS[0]);
      fillPoly(ctx, quad(lS[0], lS[1], eU[0], eU[1], 0.10 * h), cA);
      fillPoly(ctx, quad(eU[0], eU[1], hT[0], hT[1], 0.10 * h), cA);
      fillPoly(ctx, quad(rS[0], rS[1], eL[0], eL[1], 0.10 * h), cB);
      fillPoly(ctx, quad(eL[0], eL[1], hB[0], hB[1], 0.10 * h), cB);
    } else {
      const lS = [x - 0.26 * h, y - 0.62 * h], lH = [x - 0.36 * h, y - 0.28 * h];
      const rS = [x + 0.26 * h, y - 0.62 * h], rH = [x + 0.36 * h, y - 0.28 * h];
      fillPoly(ctx, quad(lS[0], lS[1], lH[0], lH[1], 0.11 * h), side(lS[0]));
      fillPoly(ctx, quad(rS[0], rS[1], rH[0], rH[1], 0.11 * h), side(rS[0]));
    }

    const hx = x, hy = y - 0.86 * h;
    flatGlow(ctx, hx, hy, 0.55 * h, REX.glow, 0.9 * glowA);
    const headShade = mixHex(core, lit, 0.35);
    litShade(ctx, () => { ctx.beginPath(); ctx.arc(hx, hy, 0.12 * h, 0, TAU); }, x + 0.02 * h, core, headShade);
    for (let k = 0; k < 7; k++) {
      const ang = -Math.PI / 2 - (200 * Math.PI / 180) / 2 + (200 * Math.PI / 180) * (k / 6);
      const len = mix(0.09 * h, 0.16 * h, k / 6) * (0.8 + 0.2 * Math.sin(G.t * 9 + k));
      const cx = hx + Math.cos(ang) * 0.12 * h, cy = hy + Math.sin(ang) * 0.12 * h;
      const tx = hx + Math.cos(ang) * (0.12 * h + len), ty = hy + Math.sin(ang) * (0.12 * h + len);
      const px = -Math.sin(ang) * 0.025 * h, py = Math.cos(ang) * 0.025 * h;
      fillPoly(ctx, [[cx - px, cy - py], [cx + px, cy + py], [tx, ty]], k % 2 === 0 ? core : lit);
    }
  }

  /* ---- Obrokxus, Already Wrong ------------------------------------- */
  const OBR = {
    shade: "rgba(16,3,5,0.97)", lit: "rgba(46,10,14,1)",
    iris: "rgba(150,18,24,0.92)", pupil: "rgba(8,1,2,1)", glow: "120,12,18",
  };

  function drawObrokxus(ctx, x, y, h, f, ph, pose, o) {
    const bx = x, by = y - 0.42 * h;
    const stretch = pose === "flee" ? 1.3 : 1;
    function edgeR(theta) {
      return 0.40 * h * (1 + 0.16 * Math.sin(3 * theta + ph)
        + 0.10 * Math.sin(7 * theta - G.t * 0.8) + 0.06 * Math.sin(11 * theta + G.t * 1.7));
    }
    const body = [];
    for (let i = 0; i < 16; i++) {
      const th = i * Math.PI / 8, r = edgeR(th);
      let px = bx + Math.cos(th) * r * 0.9 * stretch, py = by + Math.sin(th) * r;
      if (angDist(th, Math.PI / 2) <= 40 * Math.PI / 180) py = y;
      body.push([px, py]);
    }
    shadedPoly(ctx, body, bx - 0.12 * h, OBR.lit, OBR.shade);

    for (let k = 0; k < 4; k++) {
      const tcx = bx + (k - 1.5) * 0.16 * h, sway = 0.02 * h * Math.sin(G.t * 2 + k);
      fillPoly(ctx, [[tcx - 0.02 * h, y], [tcx + 0.02 * h, y], [tcx + sway, y + 0.10 * h]], OBR.shade);
    }

    const faceAng = Math.atan2(0, f);
    const OFFS = [-120, -80, -40, 0, 35], LENS = [0.55, 0.70, 0.62, 0.48, 0.40];
    const lenMul = pose === "lunge" ? 1.35 : 1;
    let rotDelta = 0;
    if (pose === "lunge") {
      const reach = o.reach || { x, y };
      rotDelta = Math.atan2(reach.y - by, reach.x - bx) - faceAng;
    }
    for (let c = 0; c < 5; c++) {
      let ang = faceAng + f * (OFFS[c] * Math.PI / 180) + rotDelta;
      if (pose === "flee") ang += 150 * Math.PI / 180;
      if (pose === "climb" && (c === 1 || c === 2)) ang = -Math.PI / 2;
      ang += (6 * Math.PI / 180) * Math.sin(G.t * 5 + c * 1.3);
      const clen = LENS[c] * h * lenMul, r = edgeR(ang);
      const ex = bx + Math.cos(ang) * r * 0.9 * stretch, ey = by + Math.sin(ang) * r;
      const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx;
      const baseL = [ex + nx * 0.045 * h, ey + ny * 0.045 * h], baseR = [ex - nx * 0.045 * h, ey - ny * 0.045 * h];
      const mid = [ex + dx * 0.55 * clen + nx * 0.05 * h, ey + dy * 0.55 * clen + ny * 0.05 * h];
      const tip = [ex + dx * clen, ey + dy * clen];
      fillPoly(ctx, [baseL, mid, tip, baseR], OBR.shade);
    }

    const ex = bx + f * 0.10 * h, ey = by - 0.08 * h;
    if (o.dead) {   // both eyes shut: a lid in the body colour over each, a thin slit on it
      circle(ctx, ex, ey, 0.105 * h, OBR.lit);
      fillPoly(ctx, [[ex - 0.09 * h, ey], [ex, ey - 0.012 * h], [ex + 0.09 * h, ey], [ex, ey + 0.012 * h]], OBR.shade);
      return;
    }
    circle(ctx, ex, ey, 0.10 * h, OBR.iris);
    const look = o.look || { x: ex + f, y: ey };
    const ldx = look.x - ex, ldy = look.y - ey, llen = Math.hypot(ldx, ldy) || 1;
    circle(ctx, ex + ldx / llen * 0.02 * h, ey + ldy / llen * 0.02 * h, 0.04 * h, OBR.pupil);

    const sx2 = bx - f * 0.16 * h, sy2 = by + 0.12 * h;
    const blink = clamp(1 - 6 * Math.max(0, Math.sin(G.t * 0.7 + ph) - 0.85), 0, 1);
    ctx.save(); ctx.translate(sx2, sy2); ctx.scale(1, blink); ctx.translate(-sx2, -sy2);
    circle(ctx, sx2, sy2, 0.045 * h, OBR.iris);
    circle(ctx, sx2, sy2, 0.018 * h, OBR.pupil);
    ctx.restore();
  }

  F.drawTitan = function drawTitan(ctx, x, y, h, kind, o) {
    o = o || {};
    const a = o.a ?? 1, f = o.face || 1, ph = o.ph || 0, pose = o.pose || "stand";
    if (a < 0.01) return;
    let tilt = o.tilt || 0;
    if (kind === "rex" && pose === "lunge") tilt += 0.32;
    if (kind === "rex" && pose === "grapple") tilt += 0.18;
    if (kind === "centihorse") tilt -= 0.22 * (o.lunge ?? (pose === "lunge" ? 1 : 0));
    ctx.save();
    ctx.globalAlpha = a;
    withTilt(ctx, x, y, tilt * f, () => {
      if (kind === "rex") drawRex(ctx, x, y, h, f, pose, o);
      else if (kind === "centihorse" && F.drawCentihorse) F.drawCentihorse(ctx, x, y, h, f, ph, pose, o);
      else if (kind === "worm" && F.drawWorm) F.drawWorm(ctx, x, y, h, f, ph, pose, o);
      else drawObrokxus(ctx, x, y, h, f, ph, pose, o);
    });
    ctx.restore();
  };
  /* ---- the Hound: the dog warlock, a cloaked crouching beast-man ---- */
  /* r2 (owner 12-17): the cloak greys lifted so he reads on the dark ground (was #6c5e60 / #4b4042 / #30272a) */
  const HOUND = { lit: "#a09092", mid: "#76696c", dark: "#4c4144", inn: "#1a1215", being: "#08090b",
    legS: "#0b0b0e", legF: "#08080a", legFS: "#060607", band: "#b8151d", claw: "#8c2431", clawF: "#3a1016", toothF: "#641a24" };
  /* key poses (the attack is staged in genesis-saga.js). body = whole-body tilt about the hood's hole (nose up, radians; aim adds to it), the rest rotate a part about its joint, D = a part's shift; a pose may also be an object (F.houndMix) */
  const HOUND_POSE = {
    leap: { neck: -0.10, back: 0.12, loin: -0.25, fore: 0.5, foreD: [0.22, 0.08], foreFarD: [0.5, 0.1], hind: -1.0, hindD: [-0.25, -0.2], cloak: -0.18, tail: -0.2 },
    coil: { body: -0.2, back: -0.25, loin: 0.50, fore: -0.2, foreD: [-0.05, -0.02], foreFarD: [-0.05, -0.02], hind: 0.7, hindD: [0.05, -0.28], cloak: -0.02, cloakD: [0, 0.05], tail: 0.5 },
    bite: { body: -0.3, back: -0.15, loin: 0.35, fore: 0.35, foreD: [0.48, 0], foreFarD: [0.71, 0.05], hind: -0.5, hindD: [-0.1, -0.24], cloak: 0.08, cloakD: [0, 0.05], tail: 0.3 },
  };
  /* the wind, from G.t. Tail: toward screen right always, weight 0 at the root and 1 at the end. Cloak (hw, unit coords, x toward the face): one wave from hood to rump and down to the hem; the same point moves the same in every shape */
  F.hdWind = 1;
  const clamp01 = v => Math.max(0, Math.min(1, v));
  function houndWind(px, py, f) {
    const t = (window.Gen && Gen.t) || 0;
    const w = clamp01((-px - 0.45) / 0.85);
    if (w <= 0) return null;
    const n = Math.floor(t / 5), hs = Math.sin(n * 12.9898) * 43758.5453, st = (hs - Math.floor(hs)) * 3.6;
    const u = (t - n * 5 - st) / 1.2, g = u > 0 && u < 1 ? Math.pow(Math.sin(Math.PI * u), 2) : 0;
    const ph = px * 3.1 + py * 2.3, T = Math.PI * 2 * t;
    const s = 0.6 * Math.sin(T / 2.75 + ph) + 0.4 * Math.sin(T / 1.7 + ph * 1.7 + 1);
    const A = 0.035 * F.hdWind * w;
    const dx = A * (0.5 + 0.5 * s) * (1 + g) + 0.03 * g * w * F.hdWind + A * 0.33 * w * w * Math.sin(T / 0.75 + ph * 2.3);
    const dy = A * 0.3 * (0.5 + 0.5 * Math.sin(T / 2.75 + ph + 1.3)) * (1 + g);
    return [f * dx, dy];
  }
  const smooth = v => { const k = clamp01(v); return k * k * (3 - 2 * k); };
  // bend (-1 gathered .. +1 stretched): how far the cloth at unit point (px, py) moves; nothing ahead of x 0.30
  function houndBend(px, py, bend) {
    const u = clamp01((0.30 - px) / 0.70);
    if (!bend || !u) return [0, 0];
    const g = Math.max(0, -bend), s = Math.max(0, bend), wy = Math.max(0.35, clamp01(py / 0.5));
    return [0.07 * g * smooth(u), (0.13 * g - 0.05 * s) * Math.sin(Math.PI * u) * wy];
  }
  // head and neck turn about (0.55, 0.60), nose up positive, fully from x 0.70 on
  function houndTurn(px, py, shake) {
    const a = 0.38 * shake * smooth((px - 0.45) / 0.25), c = Math.cos(a), s = Math.sin(a), dx = px - 0.55, dy = py - 0.60;
    return [0.55 + dx * c - dy * s, 0.60 + dx * s + dy * c];
  }
  // h units: the outline wave, the strip tips' flutter, the hood's torn tips, and what flight adds (trail shear, lift of the trail strip)
  const HW_AMP = 0.022, HW_FLUT = 0.014, HW_RIM = 0.034, HW_TRAIL = 0.14, HW_LIFT = 0.06, HW_HEAVE = 0.07;
  const HW_HOOD = 0.030, HW_HLEAN = 0.050, HW_HHEAVE = 0.040;
  // the hood's late turn and its peak, the far tips, and what he does while he waits: breath, look round, hem sway, train
  // HD_GAIN held or waiting (the tugs jerk the head, more would flip it in a frame), HD_GAINV in the gallop home (lope 1)
  const HD_GAIN = 0.45, HD_GAINV = 2.0, HD_SAT = 0.60, HD_OVER = 0.35, HD_PEAK = 0.12, HW_PEAKX = 0.09, HW_PEAKF = 0.03, HW_FRONT = 0.8, HW_FTIP = 0.09, HD_BREATH = 0.10, HD_LOOK = 0.40, HD_SWAY = 0.08, HD_TRAIN = 0.14, HD_SHIFT = 0.09;
  const HW_TIPS = [[0.875, 0.42], [0.975, 0.495], [1.078, 0.49], [1.07, 0.08], [1.02, 0.15]];
  // the quick clock: the hood's tips, the folds and the ridge
  const hwPf = gone => 1.1 * ((window.Gen && Gen.t) || 0) + 0.14 * gone + 0.37;
  // the speed smoothstep, vx in h/s
  const hwK = vx => { const q = clamp01(Math.abs(vx) / 4); return q * q * (3 - 2 * q); };
  // the rear strip's bend in y at s (0 its root, 1 its tip): a slow wave the tip lags, and the tip left behind by the whip (radians)
  const hwStrip = (s, k, pf, whip) => 0.03 * (1 + 1.2 * k) * Math.pow(s, 1.5) * Math.sin(2 * Math.PI * (pf - 0.8 * s)) - 1.4 * clamp(whip, -0.10, 0.10) * s * s;
  // kind 1: the cloak; kind 3: the far curtain, its tips only. vx in h/s, + forward; gone in h flown; vy in h/s, + rising. Third value: the hood's and mantle's ripple in y
  function hw(kind, lx, ly, vx, gone, whip = 0, vy = 0) {
    const t = (window.Gen && Gen.t) || 0;
    const k = hwK(vx), depth = 0.72 - ly, sg = Math.sign(vx) * (vx < 0 ? 0.43 : 1);
    const d = clamp01(depth / 0.72) * clamp01(Math.hypot(lx - 0.58, ly - 0.33) / 0.25);
    const pf = hwPf(gone), po =0.42 * t + 0.14 * gone + 0.37;
    let dx = 0, dy = 0;
    if (HW_TIPS.some(p => p[0] === lx && p[1] === ly)) dx += HW_RIM * Math.sin(Math.PI * 2 * (pf - depth / 1.2 - (1.13 - lx) / 2.4));
    if (kind === 1) {
      dx += HW_AMP * Math.pow(d, 1.2) * Math.cos(Math.PI * 2 * (depth / 0.34 - po));
      if (ly < 0.10) dx += HW_FLUT * Math.sin(Math.PI * 2 * 2.1 * t + 9 * lx);
    }
    dx *= 1 + 0.4 * k;
    if (kind === 3 && ly < 0.2) dx -= sg * HW_FTIP * k;
    if (kind === 1) {
      // ahead of the rear, the drape under the head takes the trail and heave too; the rim over the teeth and the hood's nose do not
      const e = Math.pow(d, 1.5), fr = smooth((lx - 0.45) / 0.20);
      const mg = 1 - smooth((lx - 0.80) / 0.06) * smooth((ly - 0.36) / 0.06);
      const dq = clamp01(depth / 0.72) * clamp01((Math.hypot(lx - 0.58, ly - 0.33) - 0.04) / 0.12);
      const ds = e + fr * mg * (dq - e);
      dx -= sg * HW_TRAIL * k * ds * (1 + HW_FRONT * fr * mg * smooth((0.30 - ly) / 0.15));
      dy = HW_LIFT * k * clamp01((-lx - 0.84) / 0.3);
      // rising, the hem drags down; falling, it lifts
      dy -= HW_HEAVE * clamp(vy / 0.5, -1, 1) * ds;
      if (lx < -0.84) dy += hwStrip(clamp01((-lx - 0.84) / 0.56), k, pf, whip);
    }
    // the hood ripples from the snout back to the peak, the mantle behind it less; the front over the jaw is still
    const zx = smooth((lx - 0.46) / 0.10), tail = 1 - 0.75 * smooth((lx - 1.00) / 0.10);
    const peak = 1 + 0.5 * (1 - smooth(Math.hypot(lx - 0.53, ly - 0.925) / 0.12));
    // capped by the peak: nothing near it moves more than it does
    const Z = Math.min(zx * peak, 1.15) * smooth((ly - 0.62) / 0.14) * tail;
    const A = HW_HOOD * Z + 0.006 * (1 - zx) * smooth((ly - 0.72) / 0.06);
    // the ridge's wave, so crown and ridge move as one cloth; with speed the hood leans back, and it lifts falling, drags rising
    const r = A * (1 + 0.5 * k) * Math.sin(Math.PI * 2 * (pf - (1.13 - lx) / 0.8));
    dx += 0.35 * r - sg * HW_HLEAN * k * Z;
    dy += r - HW_HHEAVE * clamp(vy / 0.5, -1, 1) * Z;
    const pkb = 1 - smooth(Math.hypot(lx - 0.53, ly - 0.925) / 0.16);
    dx -= sg * HW_PEAKX * k * pkb;
    dy += HW_PEAKF * k * pkb * Math.sin(Math.PI * 2 * (2.3 * t + 0.2));
    return [dx * F.hdWind, dy * F.hdWind, r * F.hdWind];
  }
  // the trunk's spine, head to rump (unit points), and each joint's share of the pose's neck, back or loin angle
  const HOUND_SPINE = [[0.62, 0.62], [0.45, 0.66], [0.27, 0.70], [0.08, 0.66], [-0.10, 0.62], [-0.26, 0.60], [-0.42, 0.60], [-0.60, 0.55]];
  const HOUND_JOINT = [["neck", 0.5], ["neck", 0.5], ["back", 0.5], ["back", 0.5], ["loin", 0.3], ["loin", 0.4], ["loin", 0.3]];
  const HOUND_BEND = { neck: [-0.5, 0.7], back: [-0.4, 0.4], loin: [-0.7, 0.7] };
  // each node's shift, rigid segments turned from the head back (positive lowers the rear); null when the spine is at rest
  function houndSpine(Q) {
    if (!Q.neck && !Q.back && !Q.loin) return null;
    let a = 0, [x, y] = HOUND_SPINE[0];
    const out = [[0, 0]];
    HOUND_JOINT.forEach(([key, share], i) => {
      const [lo, hi] = HOUND_BEND[key], p = HOUND_SPINE[i], q = HOUND_SPINE[i + 1], dx = q[0] - p[0], dy = q[1] - p[1];
      a += share * Math.max(lo, Math.min(hi, Q[key] || 0));
      x += dx * Math.cos(a) - dy * Math.sin(a);
      y += dx * Math.sin(a) + dy * Math.cos(a);
      out.push([x - q[0], y - q[1]]);
    });
    return out;
  }
  // the spine's shift at unit x px, linear between nodes
  function spineD(sp, px) {
    if (px >= HOUND_SPINE[0][0]) return [0, 0];
    const i = HOUND_SPINE.findIndex(n => px >= n[0]);
    if (i < 0) return sp[sp.length - 1];
    const k = (HOUND_SPINE[i - 1][0] - px) / (HOUND_SPINE[i - 1][0] - HOUND_SPINE[i][0]), a = sp[i - 1], b = sp[i];
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  }
  // a leg's joint, turn and shift in a pose (the far hind leg follows the near one unless the pose says otherwise)
  function houndLimb(Q, limb, bend) {
    if (limb === "fore") return [0.3, 0.5, Q.fore, Q.foreD];
    if (limb === "foreFar") return [0.25, 0.5, Q.fore, Q.foreFarD || Q.foreD];
    const far = limb === "hindFar", a = (far ? Q.hindFar : undefined) ?? Q.hind, D = (far && Q.hindFarD) || Q.hindD;
    const g = Math.max(0, -bend), s = Math.max(0, bend);
    return [-0.4, 0.45, (a || 0) + 0.30 * g - 0.25 * s, g ? [D ? D[0] : 0, (D ? D[1] : 0) - 0.02 * g] : D];
  }
  // legs and tail: moved whole by what the spine does at their joint, the hind pair and the tail by the bend too
  function houndShift(jx, jy, d, bend, sp) {
    const b = jx < 0 ? houndBend(jx, jy, bend) : [0, 0], k = sp ? spineD(sp, jx) : [0, 0];
    const u = b[0] + k[0], v = b[1] + k[1];
    return u || v ? [(d ? d[0] : 0) + u, (d ? d[1] : 0) + v] : d;
  }
  // a unit point on screen, after the body tilt and aim (none without a pose)
  function houndScreen(x, y, h, f, P, aim, ux, uy) {
    const px = x + f * ux * h, py = y - uy * h;
    if (!P) return { x: px, y: py };
    const t = -f * ((P.body || 0) + (aim || 0)), cx = x + f * h, cy = y - 0.35 * h, dx = px - cx, dy = py - cy;
    return { x: cx + dx * Math.cos(t) - dy * Math.sin(t), y: cy + dx * Math.sin(t) + dy * Math.cos(t) };
  }
  // unit x of each leg's sole (y 0)
  const HOUND_SOLE = { hind: -0.33, hindFar: -0.06, fore: 0.74, foreFar: 0.44 };
  function houndStill(ctx, x, y, h, f, pose, aim, vx = 0, gone = 0, bend = 0, shake = 0, lag = shake, whip = 0, vy = 0, lag2 = lag, idle = 0, lope = 0) {
    // waiting (idle 1) he looks round; the hood's crown is left behind a turn, half catches up and runs past when it stops
    const tI = (window.Gen && Gen.t) || 0, iw = F.hdWind * clamp01(idle);
    const look = u => HD_LOOK * iw * Math.sin(Math.PI * 2 * u / 2.1 + 0.9);
    shake += look(tI); lag += look(tI - 0.09); lag2 += look(tI - 0.18);
    // and shifts his weight on the look's period: shoulders up, rump down, as the head turns
    const shift = iw * Math.sin(Math.PI * 2 * tI / 2.1 + 0.4);
    const hoodTurn = F.hdWind * HD_SAT * Math.tanh(mix(HD_GAIN, HD_GAINV, lope) * ((lag - shake) + HD_OVER * (lag - lag2)) / HD_SAT);
    const P =(typeof pose === "string" ? HOUND_POSE[pose] : pose) || null, Q = P || {}, sp = houndSpine(Q);
    // SK: 0 a limb or the tail (rigid), 1 head (turns with shake), 2 hanging cloth (follows lag low down and at the hood's crown)
    let R = null, WK = 0, SK = 0;
    const num = F.houndNum = { hemDx: 0, foldDx: 0, hoodDy: 0, hoodFold: 0, ridgeDy: 0, mouth: null, limb: [], sole: {}, rump: null, sil: {}, spineLen: 0, root: {}, strip: null, rear: null, hemTrail: 0, hemLift: 0, hood: null };
    const nodes = HOUND_SPINE.map((n, i) => (sp ? [n[0] + sp[i][0], n[1] + sp[i][1]] : n));
    nodes.slice(1).forEach((n, i) => { num.spineLen += Math.hypot(n[0] - nodes[i][0], n[1] - nodes[i][1]) * h; });
    // a unit point after wind, joint, spine, bend and shake
    const place = (px, py, wt) => {
      if (R) { const dx = px - R.x, dy = py - R.y; px = R.x + dx * R.c - dy * R.s + R.u; py = R.y + dx * R.s + dy * R.c + R.v; }
      if (!SK) return [px, py];
      if (sp) {
        // cloth hangs: low down it follows less of the spine's drop than of its rise; nose down, the hem follows all but 0.10 h of the drop
        const k = spineD(sp, px), low = clamp01(py / 0.5);
        px += k[0];
        if (SK === 2 && k[1] < 0) {
          const D = -k[1], w = smooth(-((Q.body || 0) + (aim || 0)) / 0.10);
          py -= D * low + w * (1 - low) * Math.max(0, D - 0.10);
        } else py += k[1] * (SK === 2 ? Math.max(0.7, low) : 1);
      }
      const b = houndBend(px, py, bend);
      px += b[0]; py += b[1];
      if (SK === 2) {
        // idle cloth: the hem sways, the train stirs, the back breathes
        const ph = Math.PI * 2 * tI / 1.4 - 1.2 * (0.30 - px), low = clamp01((0.45 - py) / 0.45);
        px += HD_SWAY * iw * Math.pow(low, 1.5) * Math.sin(ph - 2.0 * low);
        if (px < -0.84) py += HD_TRAIN * iw * Math.pow(clamp01((-px - 0.84) / 0.56), 1.5) * (0.5 + 0.5 * Math.sin(ph - 1.0));
        py += HD_BREATH * iw * Math.sin(ph) * Math.sin(Math.PI * clamp01((0.40 - px) / 1.10)) * clamp01((py - 0.30) / 0.35);
      }
      // mesh only, so no foot moves; the head's layer takes it too, so what rides the crown stays on it
      py += HD_SHIFT * (2 * smooth((px + 0.45) / 0.75) - 1) * smooth((px + 0.95) / 0.50) * smooth((1.10 - px) / 0.60) * clamp01((py - 0.30) / 0.35) * shift;
      if (shake || lag || hoodTurn) {
        const lo = SK === 2 ? clamp01((0.45 - py) / 0.45) : 0;
        // the hood's crown takes the head's turn late and runs past it; wt marks what rides the crown
        const hi = wt !== undefined ? wt : SK === 2 ? smooth((py - 0.66) / 0.12) * smooth((px - 0.46) / 0.10) : 0;
        const qx = px, qy = py;
        [px, py] = houndTurn(px, py, shake + (lag - shake) * lo + hoodTurn * hi);
        if (SK === 2) px -= HD_PEAK * hoodTurn * (1 - smooth(Math.hypot(qx - 0.53, qy - 0.925) / 0.14));
        px -= 0.03 * lag * lo;
      }
      return [px, py];
    };
    const trace = pts => {
      pts.forEach((q, i) => {
        let px = q[0], py = q[1];
        if (WK && F.hdWind) {
          const d = WK === 2 ? houndWind(px, py, f) : hw(WK, px, py, vx, gone, whip, vy);
          if (d) {
            if (WK === 1 && py < 0.2) num.hemDx = Math.max(num.hemDx, Math.abs(d[0]));
            px += d[0]; py += d[1];
            num.hoodDy = Math.max(num.hoodDy, Math.abs(d[2] || 0));
          }
        }
        [px, py] = place(px, py, q[3]);
        ctx[i ? "lineTo" : "moveTo"](x + f * px * h, y - py * h);
      });
      ctx.closePath();
    };
    const poly = (pts, col) => { ctx.beginPath(); trace(pts); ctx.fillStyle = col; ctx.fill(); };
    // rotate what fn draws about a joint (unit coords, nose up positive)
    const grp = (jx, jy, a, fn, d) => {
      if (d && !d[0] && !d[1]) d = null;
      if (!SK) d = houndShift(jx, jy, d, bend, sp);
      if (!a && !d) { fn(); return; }
      R = { x: jx, y: jy, c: Math.cos(a || 0), s: Math.sin(a || 0), u: d ? d[0] : 0, v: d ? d[1] : 0 };
      fn();
      R = null;
    };
    if (P) {
      const body = (P.body || 0) + (aim || 0);
      ctx.save();
      ctx.translate(x + f * h, y - 0.35 * h);
      ctx.rotate(-f * body);
      ctx.translate(-(x + f * h), -(y - 0.35 * h));
    }
    // a limb along a bent line: [x, y, width] points; a and b cut it lengthwise (-0.5 to 0.5)
    const strip = (P, col, a = -0.5, b = 0.5) => {
      const up = [], dn = [];
      P.forEach((q, i) => {
        const p0 = P[Math.max(0, i - 1)], p1 = P[Math.min(P.length - 1, i + 1)];
        const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy);
        const nx = -dy / L, ny = dx / L;
        up.push([q[0] + nx * q[2] * b, q[1] + ny * q[2] * b]);
        dn.unshift([q[0] + nx * q[2] * a, q[1] + ny * q[2] * a]);
      });
      poly(up.concat(dn), col);
    };
    // a toe: base, knuckle, tip, end of the claw
    const toe = (b, k, t, e, w, col, cl) => {
      poly([[t[0] - w * 0.15, t[1] + w * 0.6], [t[0] + w * 0.55, t[1] + w * 0.35], e, [t[0] - w * 0.25, t[1] - w * 0.35]], cl);
      strip([[b[0], b[1], w], [k[0], k[1], w * 1.05], [t[0], t[1], w * 0.75]], col);
    };
    const g = Math.max(0, -bend), s = Math.max(0, bend);
    const tailA = (Q.tail || 0) + 0.35 * g - 0.30 * s;
    // draw a leg in its pose, noting where its sole lands on screen
    const leg = (limb, fn) => {
      const [jx, jy, a, d] = houndLimb(Q, limb, bend);
      if (jx < 0) num.root[limb] = houndShift(jx, jy, d, bend, sp) || [0, 0];
      grp(jx, jy, a, () => {
        fn();
        const [mx, my] = place(HOUND_SOLE[limb], 0);
        num.sole[limb] = houndScreen(x, y, h, f, P, aim, mx, my);
      }, d);
    };
    // a near limb's length in h, joint to longest claw, as drawn
    const reach = (jx, jy, tx, ty) => { const a = place(jx, jy), b = place(tx, ty); return Math.hypot(b[0] - a[0], b[1] - a[1]); };
    // an edge a to b in short steps, b left out
    const seg = (a, b) => {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.02));
      return Array.from({ length: n }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, i / n]);
    };
    // 1. tail, carried behind him
    const tail = [[-0.50, 0.60, 0.15], [-0.70, 0.67, 0.125], [-0.86, 0.685, 0.105], [-1.00, 0.62, 0.09], [-1.11, 0.515, 0.078], [-1.22, 0.455, 0.066], [-1.33, 0.48, 0.054], [-1.41, 0.58, 0.04], [-1.43, 0.71, 0.026], [-1.39, 0.83, 0.004]];
    WK = 2;
    grp(-0.5, 0.6, tailA, () => { strip(tail, HOUND.legS); strip(tail, HOUND.legF, -0.5, -0.08); });
    WK = 1; SK = 2;
    // 2. inside of the cloak: the back panel behind the hind leg, the far front half
    const back = [[-0.55, 0.70], [-0.69, 0.64], [-0.75, 0.34], [-0.84, 0.19], [-0.97, 0.07], [-0.93, 0.04], [-0.90, -0.03], [-0.865, 0.10], [-0.83, 0.065], [-0.80, 0.16], [-0.765, 0.03], [-0.745, -0.035], [-0.715, 0.10], [-0.69, 0.22], [-0.66, 0.14], [-0.62, 0.26], [-0.50, 0.40]];
    grp(0.95, 0.6, Q.cloak, () => poly(F.hdWind ? back.flatMap((p, i) => seg(p, back[(i + 1) % back.length])) : back, HOUND.dark), Q.cloakD);
    WK = 0; SK = 0;
    // 3. far legs
    leg("hindFar", () => {
    toe([-0.13, 0.06], [-0.06, 0.08], [-0.01, 0.03], [0.02, -0.02], 0.05, HOUND.legF, HOUND.clawF);
    toe([-0.15, 0.04], [-0.10, 0.05], [-0.07, 0.015], [-0.05, -0.02], 0.045, HOUND.legFS, HOUND.clawF);
    poly([[-0.30, 0.45], [-0.10, 0.45], [-0.07, 0.34], [-0.17, 0.27], [-0.215, 0.22], [-0.15, 0.12], [-0.11, 0.04], [-0.20, 0.02], [-0.24, 0.12], [-0.31, 0.24], [-0.22, 0.33]], HOUND.legF);
    });
    leg("foreFar", () => {
    toe([0.37, 0.07], [0.45, 0.09], [0.50, 0.035], [0.53, -0.02], 0.055, HOUND.legF, HOUND.clawF);
    toe([0.35, 0.05], [0.40, 0.06], [0.435, 0.02], [0.455, -0.02], 0.045, HOUND.legFS, HOUND.clawF);
    poly([[0.14, 0.55], [0.34, 0.55], [0.345, 0.43], [0.30, 0.345], [0.345, 0.22], [0.385, 0.13], [0.40, 0.06], [0.31, 0.03], [0.285, 0.13], [0.235, 0.23], [0.19, 0.30], [0.125, 0.375], [0.17, 0.42]], HOUND.legF);
    });
    WK = 1; SK = 2;
    // the inner layer of the cloak hangs in front of the far legs: only their feet show
    grp(0.95, 0.6, Q.cloak, () => poly([[-0.25, 0.40], [0.10, 0.50], [0.62, 0.42], [0.625, 0.24], [0.605, 0.10], [0.58, 0.17], [0.555, 0.03], [0.525, 0.14], [0.49, 0.10], [0.465, 0.16], [0.43, 0.09], [0.40, 0.15], [0.36, 0.12], [0.33, 0.17], [0.30, 0.06], [0.26, 0.13], [0.235, 0.02], [0.205, 0.14], [0.165, 0.09], [0.14, 0.17], [0.09, 0.04], [0.06, 0.13], [-0.02, 0.15], [-0.10, 0.20]], HOUND.inn), Q.cloakD);
    // 4. the dark chest in the opening
    grp(0.95, 0.6, Q.cloak, () => poly([[0.04, 0.34], [0.10, 0.60], [0.50, 0.58], [0.62, 0.40], [0.56, 0.30], [0.46, 0.27], [0.30, 0.32], [0.14, 0.29]], HOUND.being), Q.cloakD);
    WK = 0; SK = 0;
    // 5. near hind leg: lit plane, plane in shade, foot
    leg("hind", () => {
    toe([-0.50, 0.04], [-0.46, 0.045], [-0.43, 0.015], [-0.41, -0.03], 0.045, HOUND.legS, HOUND.toothF);
    toe([-0.43, 0.05], [-0.375, 0.065], [-0.335, 0.02], [-0.305, -0.035], 0.05, HOUND.legS, HOUND.toothF);
    toe([-0.41, 0.07], [-0.32, 0.10], [-0.26, 0.04], [-0.215, -0.03], 0.055, HOUND.legS, HOUND.toothF);
    poly([[-0.50, 0.50], [-0.26, 0.46], [-0.25, 0.36], [-0.34, 0.30], [-0.47, 0.285], [-0.545, 0.25], [-0.505, 0.16], [-0.44, 0.115], [-0.39, 0.09], [-0.38, 0.045], [-0.43, 0.01], [-0.56, 0.0], [-0.585, 0.12], [-0.635, 0.22], [-0.70, 0.30], [-0.63, 0.335], [-0.54, 0.40]], HOUND.legS);
    poly([[-0.70, 0.30], [-0.63, 0.335], [-0.54, 0.40], [-0.49, 0.365], [-0.595, 0.285], [-0.565, 0.20], [-0.52, 0.09], [-0.47, 0.04], [-0.43, 0.01], [-0.56, 0.0], [-0.585, 0.12], [-0.635, 0.22]], HOUND.legF);
    num.limb[1] = reach(-0.4, 0.45, -0.215, -0.03);
    });
    // 6. near foreleg: shoulder, elbow spur, forearm, wrist, long hand
    leg("fore", () => {
    toe([0.63, 0.06], [0.585, 0.065], [0.56, 0.03], [0.535, -0.02], 0.04, HOUND.legF, HOUND.claw);
    toe([0.66, 0.05], [0.70, 0.06], [0.735, 0.02], [0.765, -0.04], 0.048, HOUND.legF, HOUND.claw);
    toe([0.71, 0.07], [0.78, 0.095], [0.83, 0.04], [0.87, -0.035], 0.055, HOUND.legS, HOUND.claw);
    toe([0.72, 0.10], [0.84, 0.135], [0.92, 0.065], [0.985, -0.03], 0.058, HOUND.legS, HOUND.claw);
    poly([[0.60, 0.08], [0.64, 0.17], [0.70, 0.155], [0.76, 0.12], [0.77, 0.06], [0.72, 0.02], [0.62, 0.01]], HOUND.legS);
    poly([[0.60, 0.08], [0.66, 0.085], [0.72, 0.06], [0.72, 0.02], [0.62, 0.01]], HOUND.legF);
    poly([[0.20, 0.58], [0.42, 0.56], [0.465, 0.47], [0.445, 0.395], [0.50, 0.345], [0.575, 0.265], [0.635, 0.185], [0.685, 0.145], [0.66, 0.075], [0.60, 0.08], [0.545, 0.145], [0.46, 0.205], [0.36, 0.245], [0.27, 0.275], [0.185, 0.27], [0.215, 0.315], [0.145, 0.335], [0.205, 0.375], [0.225, 0.45]], HOUND.legS);
    poly([[0.20, 0.58], [0.27, 0.57], [0.29, 0.46], [0.275, 0.38], [0.345, 0.325], [0.46, 0.275], [0.555, 0.20], [0.63, 0.125], [0.66, 0.075], [0.60, 0.08], [0.545, 0.145], [0.46, 0.205], [0.36, 0.245], [0.27, 0.275], [0.185, 0.27], [0.215, 0.315], [0.145, 0.335], [0.205, 0.375], [0.225, 0.45]], HOUND.legF);
    poly([[0.59, 0.245], [0.612, 0.2157], [0.53, 0.1556], [0.505, 0.1732]], HOUND.band);
    num.limb[0] = reach(0.3, 0.5, 0.985, -0.03);
    });
    SK = 1;
    // 7. the far shoulder blade, the dark of the hood, the head
    poly([[0.28, 0.88], [0.375, 0.935], [0.445, 0.88], [0.51, 0.76], [0.36, 0.72]], HOUND.dark);
    // the far ear and the far rim of the hood, then the dark inside it
    const ear = [[0.86, 0.77], [0.80, 0.86], [0.675, 0.915], [0.70, 0.80]];
    WK = 1;
    poly((F.hdWind ? ear.flatMap((p, i) => seg(p, ear[(i + 1) % ear.length])) : ear).map(p => [p[0], p[1], 0, 1]), HOUND.dark);
    WK = 0;
    // the far side of the hood hangs in front like a torn curtain; the dark behind it runs down into his body, never closed below
    WK = 3; SK = 2;
    poly([[0.88, 0.74], [1.05, 0.60], [1.13, 0.47], [1.142, 0.40], [1.118, 0.28], [1.088, 0.19], [1.07, 0.08], [1.048, 0.19], [1.02, 0.15], [1.00, 0.25], [1.00, 0.50]], HOUND.dark);
    WK = 0; SK = 1;
    // the two top vertices, hidden under the hood, ride the crown above them
    const hu = hw(1, 0.62, 0.865, vx, gone, whip, vy), hv = hw(1, 0.92, 0.768, vx, gone, whip, vy);
    poly([[0.62 + hu[0], 0.70 + hu[1], 0, 1], [0.92 + hv[0], 0.68 + hv[1], 0, 1], [1.06, 0.56], [1.105, 0.465], [1.10, 0.39], [1.068, 0.275], [1.025, 0.205], [0.975, 0.235], [0.93, 0.16], [0.885, 0.21], [0.83, 0.12], [0.66, 0.14]], HOUND.being);
    // no face: only teeth in the dark, both rows running back behind the cloth
    [[[1.012, 0.452], [1.034, 0.436], [1.018, 0.372]], [[0.968, 0.462], [0.988, 0.457], [0.974, 0.405]], [[0.925, 0.472], [0.947, 0.467], [0.932, 0.396]],
      [[0.988, 0.338], [1.008, 0.346], [1.002, 0.41]], [[0.944, 0.334], [0.962, 0.334], [0.952, 0.388]]].forEach(t => poly(t, HOUND.toothF));
    [[[0.886, 0.48], [0.904, 0.476], [0.892, 0.434]], [[0.842, 0.488], [0.864, 0.484], [0.848, 0.418]], [[0.80, 0.494], [0.82, 0.491], [0.806, 0.444]], [[0.76, 0.498], [0.78, 0.496], [0.765, 0.43]],
      [[0.90, 0.338], [0.92, 0.336], [0.912, 0.402]], [[0.858, 0.346], [0.876, 0.342], [0.866, 0.384]], [[0.812, 0.358], [0.834, 0.352], [0.826, 0.414]], [[0.77, 0.37], [0.788, 0.365], [0.78, 0.40]]].forEach(t => poly(t, HOUND.clawF));
    // the teeth's meeting point on screen, after the body tilt
    {
      const [mx, my] = place(1.01, 0.39);
      num.mouth = houndScreen(x, y, h, f, P, aim, mx, my);
    }
    const holeTop = place(0.92 + hv[0], 0.68 + hv[1], 1)[1];
    // 8. the cloak: one piece, hood to hem
    WK = 1; SK = 2;
    grp(0.95, 0.6, Q.cloak, () => {
    const top = [[1.13, 0.47], [1.095, 0.575], [1.01, 0.69], [0.90, 0.785], [0.77, 0.83], [0.71, 0.87], [0.53, 0.925], [0.605, 0.865], [0.55, 0.81], [0.48, 0.785], [0.42, 0.815], [0.335, 0.93], [0.255, 1.0], [0.17, 0.975], [0.10, 0.885], [0.0, 0.82], [-0.12, 0.765], [-0.22, 0.745], [-0.32, 0.80], [-0.42, 0.86], [-0.53, 0.835], [-0.62, 0.755], [-0.69, 0.64]];
    /* nape 1: the neck dip between hood peak and withers filled to one line */
    const nape = Q.nape || 0, NAPE = { 8: 0.068, 9: 0.110, 10: 0.095 };
    const topN = nape ? top.map((p, i) => (NAPE[i] ? [p[0], p[1] + NAPE[i] * nape] : p)) : top;
    const trail = [[-0.74, 0.51], [-0.79, 0.43], [-0.765, 0.40], [-0.825, 0.335], [-0.90, 0.245], [-0.865, 0.215], [-0.965, 0.165], [-1.06, 0.10], [-1.02, 0.075], [-1.16, 0.035], [-1.40, -0.015], [-1.20, -0.035], [-1.06, 0.0], [-1.01, 0.04]];
    const hem = [[-0.84, 0.19], [-0.80, 0.03], [-0.775, 0.14], [-0.735, 0.06], [-0.70, -0.02], [-0.675, 0.12], [-0.64, 0.09], [-0.61, 0.17], [-0.56, 0.05], [-0.53, -0.01], [-0.50, 0.10], [-0.455, 0.07], [-0.42, 0.16], [-0.36, 0.17], [-0.315, 0.10], [-0.29, 0.155], [-0.25, 0.13], [-0.235, -0.03], [-0.205, 0.10], [-0.175, 0.04], [-0.16, 0.15], [-0.11, 0.19], [-0.085, 0.07], [-0.06, 0.12], [-0.045, 0.02], [-0.02, 0.11], [0.0, 0.05], [-0.01, -0.04], [0.03, 0.07], [0.05, 0.16], [0.075, 0.10]];
    const front = [[0.095, 0.21], [0.13, 0.16], [0.15, 0.04], [0.175, 0.17], [0.205, 0.25], [0.235, 0.19], [0.26, 0.31], [0.30, 0.36], [0.335, 0.27], [0.35, 0.34], [0.40, 0.39], [0.44, 0.32], [0.465, 0.40], [0.52, 0.385], [0.56, 0.35], [0.60, 0.30], [0.625, 0.22], [0.64, 0.06], [0.665, 0.20], [0.685, 0.15], [0.705, 0.27], [0.73, 0.20], [0.75, 0.12], [0.765, 0.27], [0.795, 0.22], [0.80, 0.36], [0.83, 0.31], [0.84, 0.46], [0.875, 0.42], [0.895, 0.53], [0.945, 0.565], [0.975, 0.495], [1.00, 0.57], [1.045, 0.555], [1.078, 0.49], [1.095, 0.515]];
    const line = [[-0.97, 0.07], [-0.84, 0.19], [-0.75, 0.34], [-0.68, 0.47], [-0.60, 0.62], [-0.50, 0.58], [-0.41, 0.44], [-0.345, 0.56], [-0.30, 0.66], [-0.21, 0.71], [-0.10, 0.725], [0.02, 0.76], [0.10, 0.72], [0.165, 0.64], [0.235, 0.60], [0.30, 0.66], [0.36, 0.735], [0.455, 0.735], [0.54, 0.745], [0.64, 0.75], [0.76, 0.735], [0.89, 0.70], [0.98, 0.635]];
    // the wave in the shade: one phase, travelling down and back; hdWind 0 draws the rest polygons
    const wind = F.hdWind, pf = hwPf(gone);
    const phi = (lx, ly) => Math.PI * 2 * (pf - (0.72 - ly) / 1.2 - (1.13 - lx) / 2.4);
    const has = (list, p) => list.some(q => q[0] === p[0] && q[1] === p[1]);
    // the crown in short steps, so the ripple bends its long edges
    const crown = !wind ? topN : topN.flatMap((p, i) => (topN[i + 1] ? seg(p, topN[i + 1]) : [p]));
    // sideways sway at height y of a shade whose top point is tp: 0 at the top, 0.03 by 0.25 down, 0.045 at the hem
    const sway = (tp, y) => {
      const down = tp[1] - y;
      const a = down < 0.25 ? 0.03 * down / 0.25 : 0.03 + 0.015 * clamp01((down - 0.25) / (tp[1] - 0.25));
      const s = wind * a * (1 + 0.8 * hwK(vx)) * Math.sin(phi(tp[0], y));
      num.foldDx = Math.max(num.foldDx, Math.abs(s));
      return s;
    };
    const topOf = pts => pts.reduce((a, b) => (b[1] > a[1] ? b : a));
    // the ridge's ripple in y, held to the lit band above it and eased out at both ends
    const crest = top.concat(trail);
    const rip = (lx, ly) => {
      let th = Infinity;
      crest.forEach((a, i, u) => {
        const b = u[i + 1];
        if (!b || a[0] === b[0] || (lx - a[0]) * (lx - b[0]) > 0) return;
        const d = a[1] + (b[1] - a[1]) * (lx - a[0]) / (b[0] - a[0]) - ly;
        if (d > 0) th = Math.min(th, d);
      });
      const ease = d => { const k = clamp01(d / 0.15); return k * k * (3 - 2 * k); };
      const Ar = th < Infinity ? Math.min(0.028 + 0.017 * smooth((lx - 0.45) / 0.15), 0.4 * th) : 0;
      const r = wind * Ar * ease(lx - line[0][0]) * ease(line[line.length - 1][0] - lx) * Math.sin(Math.PI * 2 * (pf - (1.13 - lx) / 0.8));
      if (lx >= 0.6) num.ridgeDy = Math.max(num.ridgeDy, Math.abs(r));
      return r;
    };
    const ridge = !wind ? line : line.flatMap((p, i) => (line[i + 1] ? seg(p, line[i + 1]) : [p])).map(([px, py]) => [px, py + rip(px, py)]);
    // the rear strip in short steps, so it bends
    const strand = !wind ? trail : trail.flatMap((p, i) => (trail[i + 1] ? seg(p, trail[i + 1]) : [p]));
    // a broad panel: only its interior edges sway; where it runs along the ridge it ripples with it
    const panel = (pts, col) => {
      if (!wind) { poly(pts, col); return; }
      const tp = topOf(pts);
      const inner = p => (has(top, p) || has(hem, p) || has(front, p) || has(line, p) ? 0 : 1);
      const lift = p => (has(line, p) ? rip(p[0], p[1]) : 0);
      poly(pts.flatMap((a, i) => {
        const b = pts[(i + 1) % pts.length], wa = inner(a), wb = inner(b), la = lift(a), lb = lift(b);
        const along = has(line, a) && has(line, b) && Math.abs(line.findIndex(q => has([q], a)) - line.findIndex(q => has([q], b))) === 1;
        return (wa || wb || along ? seg(a, b) : [[a[0], a[1], 0]]).map(([px, py, k]) => {
          const w = wa + (wb - wa) * k;
          return [px + (w ? w * sway(tp, py) : 0), py + (along ? rip(px, py) : la + (lb - la) * k)];
        });
      }), col);
    };
    // a narrow fold, as a centre line and a half-width at each height: the centre sways, the width runs 0.5 to 1.7 a quarter turn behind, never pinched under 2 px (3 on the hood)
    // hood: the wavelength down a fold on the hood, which swings wider to read at scene size; long for a short fold, so it leans and never pinches
    const fold = (pts, col, hood) => {
      if (!wind) { poly(pts, col); return; }
      const tp = topOf(pts);
      const hoodSway = y => {
        const down = tp[1] - y;
        const s = wind * 0.055 * (1 + 0.5 * hwK(vx)) * smooth(down / 0.12) * Math.sin(Math.PI * 2 * (pf - down / hood - (1.13 - tp[0]) / 0.6));
        num.hoodFold = Math.max(num.hoodFold, Math.abs(s));
        return s;
      };
      poly(pts.flatMap((a, i) => seg(a, pts[(i + 1) % pts.length])).map(([px, py]) => {
        const xs = [px];
        pts.forEach((a, i) => {
          const b = pts[(i + 1) % pts.length];
          if (a[1] !== b[1] && (py - a[1]) * (py - b[1]) <= 0) xs.push(a[0] + (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]));
        });
        const l = Math.min(...xs), r = Math.max(...xs), c = (l + r) / 2, W = r - l;
        const q = Math.sin(phi(tp[0], py) - Math.PI / 2), wide = 1 + wind * (hood ? 0.5 + 0.9 * q : 0.1 + 0.6 * q);
        const k = W ? Math.max(W * wide, Math.min(W, (hood ? 3 : 2) / h)) / W : 1;
        return [c + (hood ? hoodSway(py) : sway(tp, py)) + (px - c) * k, py];
      }), col);
    };
    poly(crown.concat(hem, front), HOUND.mid);
    poly(crown.concat(strand, ridge), HOUND.lit);
    // the shade stays inside the cloak
    ctx.save();
    if (wind) {
      ctx.beginPath();
      trace(crown.concat(hem, front));
      trace(crown.concat(strand, ridge));
      ctx.clip();
    }
    // the sunk waist, the back of the thigh, the neck fold, the edge of the opening
    panel([[0.48, 0.785], [0.54, 0.745], [0.55, 0.60], [0.585, 0.46], [0.615, 0.36], [0.565, 0.34], [0.52, 0.46], [0.475, 0.60], [0.455, 0.735]], HOUND.dark);
    panel([[-0.23, 0.70], [-0.10, 0.725], [-0.085, 0.60], [-0.095, 0.40], [-0.11, 0.19], [-0.16, 0.15], [-0.175, 0.04], [-0.205, 0.10], [-0.235, -0.03], [-0.25, 0.13], [-0.275, 0.36], [-0.27, 0.58]], HOUND.dark);
    panel([[-0.84, 0.19], [-0.80, 0.03], [-0.775, 0.14], [-0.735, 0.06], [-0.70, -0.02], [-0.675, 0.12], [-0.64, 0.09], [-0.61, 0.17], [-0.56, 0.05], [-0.53, -0.01], [-0.50, 0.10], [-0.505, 0.30], [-0.44, 0.42], [-0.50, 0.58], [-0.60, 0.62], [-0.68, 0.47], [-0.75, 0.34]], HOUND.dark);
    panel([[0.05, 0.16], [0.075, 0.10], [0.095, 0.21], [0.13, 0.16], [0.15, 0.04], [0.175, 0.17], [0.205, 0.25], [0.235, 0.19], [0.26, 0.31], [0.30, 0.36], [0.335, 0.27], [0.35, 0.34], [0.40, 0.39], [0.44, 0.32], [0.465, 0.40], [0.52, 0.385], [0.56, 0.36], [0.50, 0.445], [0.41, 0.465], [0.31, 0.43], [0.22, 0.35], [0.12, 0.28]], HOUND.dark);
    // folds: each opens from a point, dark in the dip, light on the ridge
    fold([[-0.385, 0.50], [-0.335, 0.36], [-0.315, 0.10], [-0.34, 0.14], [-0.36, 0.17], [-0.375, 0.33]], HOUND.dark);
    fold([[0.0, 0.66], [0.008, 0.40], [0.0, 0.05], [-0.02, 0.11], [-0.045, 0.02], [-0.032, 0.30]], HOUND.dark);
    fold([[0.165, 0.64], [0.20, 0.50], [0.207, 0.34], [0.17, 0.30], [0.162, 0.45]], HOUND.dark);
    fold([[0.735, 0.70], [0.778, 0.50], [0.765, 0.27], [0.75, 0.12], [0.73, 0.20], [0.737, 0.45]], HOUND.dark);
    fold([[-0.62, 0.57], [-0.565, 0.38], [-0.56, 0.05], [-0.61, 0.17], [-0.628, 0.35]], HOUND.inn);
    fold([[-0.31, 0.65], [-0.245, 0.69], [-0.278, 0.45], [-0.287, 0.22], [-0.302, 0.45]], HOUND.lit);
    fold([[0.07, 0.735], [0.12, 0.705], [0.113, 0.50], [0.10, 0.30], [0.086, 0.50]], HOUND.lit);
    fold([[0.565, 0.745], [0.64, 0.75], [0.632, 0.55], [0.638, 0.28], [0.607, 0.48]], HOUND.lit);
    // the hood's two, down and forward to the lit line
    fold([[0.69, 0.852], [0.756, 0.798], [0.80, 0.724], [0.734, 0.778]], HOUND.dark, 0.5);
    fold([[0.81, 0.80], [0.891, 0.741], [0.95, 0.66], [0.869, 0.719]], HOUND.mid, 0.5);
    // two more on its side, below the ridge
    fold([[0.83, 0.72], [0.885, 0.675], [0.935, 0.61], [0.90, 0.59], [0.86, 0.65]], HOUND.dark, 1.5);
    fold([[0.775, 0.735], [0.83, 0.69], [0.87, 0.615], [0.845, 0.60], [0.805, 0.67]], HOUND.lit, 1.5);
    ctx.restore();
    const flap = [[0.53, 0.925], [0.605, 0.865], [0.55, 0.81], [0.64, 0.80], [0.68, 0.84]];
    poly(wind ? flap.flatMap((p, i) => seg(p, flap[(i + 1) % flap.length])) : flap, HOUND.mid);
    // tears in the cloth
    poly([[-0.52, 0.755], [-0.455, 0.775], [-0.41, 0.715], [-0.385, 0.64], [-0.43, 0.665], [-0.445, 0.71], [-0.48, 0.715]], HOUND.being);
    poly([[0.12, 0.845], [0.175, 0.875], [0.20, 0.80], [0.235, 0.73], [0.185, 0.755], [0.165, 0.80]], HOUND.being);
    poly([[0.015, 0.60], [0.06, 0.625], [0.07, 0.52], [0.055, 0.42], [0.035, 0.49]], HOUND.being);
    poly([[-0.205, 0.49], [-0.16, 0.525], [-0.15, 0.42], [-0.17, 0.33], [-0.185, 0.41]], HOUND.being);
    // the clasp: one red knot
    WK = 0;
    poly([[0.553, 0.365], [0.597, 0.36], [0.612, 0.318], [0.58, 0.285], [0.552, 0.315]], HOUND.band);
    const [rx, ry] = place(-0.42, 0.86);
    num.rump = houndScreen(x, y, h, f, P, aim, rx, ry);
    if (F.houndWant) {   // the measuring numbers nothing on the page reads: only when a tool asks
    const stripAt = s => F.hdWind * hwStrip(s, hwK(vx), pf, whip);
    num.strip = { mid: stripAt(0.5), tip: stripAt(1) };
    [num.hemTrail, num.hemLift] = hw(1, -0.53, -0.01, vx, gone, whip, vy);
    {
      const toPx = v => Math.round(v * h * 10) / 10, at = (lx, ly) => hw(1, lx, ly, vx, gone, whip, vy);
      const xy = (lx, ly) => at(lx, ly).slice(0, 2).map(toPx);
      const rim = at(0.975, 0.495), edge = at(0.92, 0.768);
      const now = houndTurn(0.90, 0.785, shake), was = houndTurn(0.90, 0.785, shake + hoodTurn);
      num.nape = toPx(0.93 - (0.785 + 0.110 * (Q.nape || 0)));
      num.hood = { crown: xy(0.90, 0.785), peak: xy(0.53, 0.925), drape: xy(0.80, 0.36), tip: toPx(rim[0]), rimY: toPx(rim[1]),
        late: toPx(Math.hypot(was[0] - now[0], was[1] - now[1])), cover: toPx(place(0.92 + edge[0], 0.768 + edge[1])[1] - holeTop),
        flick: toPx(HD_PEAK * hoodTurn), strand: xy(0.75, 0.12), far: toPx(hw(3, 1.07, 0.08, vx, gone, whip, vy)[0]) };
      const phA = x => Math.PI * 2 * tI / 1.4 - 1.2 * (0.30 - x);
      num.idle = { w: iw, shift: toPx(HD_SHIFT * shift), back: toPx(HD_BREATH * iw * Math.sin(phA(-0.15))), head: toPx(0.506 * 0.38 * look(tI)), hem: toPx(HD_SWAY * iw * Math.sin(phA(-0.53) - 2.0)), train: toPx(HD_TRAIN * iw * (0.5 + 0.5 * Math.sin(phA(-1.40) - 1.0))) };
    }
    num.rear = { depth: place(-0.53, 0.835)[1] - place(-0.53, -0.01)[1], drop: sp ? Math.max(0, -spineD(sp, -0.53)[1]) : 0 };
    Object.entries({ sh: [0.255, 1.0], sa: [-0.22, 0.745], ha: [-0.42, 0.86] }).forEach(([key, q]) => {
      const [ux, uy] = place(q[0], q[1]);
      num.sil[key] = { x: ux, y: uy };
    });
    }
    }, Q.cloakD);
    if (P) ctx.restore();
  }

  // a pose between two others (each a name or an object; "stand", null or undefined = all zero): numbers and [dx, dy] pairs lerp key by key
  F.houndMix = function houndMix(a, b, k) {
    const A = (typeof a === "string" ? HOUND_POSE[a] : a) || {}, B = (typeof b === "string" ? HOUND_POSE[b] : b) || {};
    k = Math.max(0, Math.min(1, k || 0));
    const out = {};
    Object.keys(A).concat(Object.keys(B)).forEach(key => {
      if (key in out) return;
      const like = { hindFar: "hind", hindFarD: "hindD" }[key];
      const u = A[key] ?? A[like], v = B[key] ?? B[like];
      if (Array.isArray(u) || Array.isArray(v)) {
        const p = u || [0, 0], q = v || [0, 0];
        out[key] = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
      } else { const p = u || 0, q = v || 0; out[key] = p + (q - p) * k; }
    });
    return out;
  };
  // the screen point where his teeth close (unit point 1.01, 0.39 in the hood's hole), after the body tilt and aim
  F.houndMouth = function houndMouth(x, y, h, f, pose, aim, shake = 0) {
    const P = (typeof pose === "string" ? HOUND_POSE[pose] : pose) || null;
    const [ux, uy] = shake ? houndTurn(1.01, 0.39, shake) : [1.01, 0.39];
    let px = x + f * ux * h, py = y - uy * h;
    if (P) {
      const t = -f * ((P.body || 0) + (aim || 0)), cx = x + f * h, cy = y - 0.35 * h, dx = px - cx, dy = py - cy;
      px = cx + dx * Math.cos(t) - dy * Math.sin(t); py = cy + dx * Math.sin(t) + dy * Math.cos(t);
    }
    return { x: px, y: py };
  };

  // the screen point of a leg's sole ("hind", "hindFar", "fore" or "foreFar"), as drawn
  F.houndSole = function houndSole(x, y, h, f, pose, aim, bend, limb) {
    const P = (typeof pose === "string" ? HOUND_POSE[pose] : pose) || null;
    const [jx, jy, a, d0] = houndLimb(P || {}, limb, bend || 0), d = houndShift(jx, jy, d0, bend || 0, houndSpine(P || {}));
    const c = Math.cos(a || 0), s = Math.sin(a || 0), dx = HOUND_SOLE[limb] - jx, dy = -jy;
    return houndScreen(x, y, h, f, P, aim, jx + dx * c - dy * s + (d ? d[0] : 0), jy + dx * s + dy * c + (d ? d[1] : 0));
  };
  // a copy of the pose with that leg's D moved so its sole sits on (tx, ty), by at most max h; slip is the px left over
  F.houndPlant = function houndPlant(x, y, h, f, pose, aim, bend, limb, tx, ty, max) {
    const P = (typeof pose === "string" ? HOUND_POSE[pose] : pose) || null, Q = P || {};
    const sole = F.houndSole(x, y, h, f, pose, aim, bend, limb);
    const t = P ? -f * ((P.body || 0) + (aim || 0)) : 0, c = Math.cos(t), s = Math.sin(t), dx = tx - sole.x, dy = ty - sole.y;
    const du = f * (dx * c + dy * s) / h, dv = -(dy * c - dx * s) / h, m = Math.hypot(du, dv), k = m > max ? max / m : 1;
    const D = (limb === "hindFar" ? Q.hindFarD || Q.hindD : limb === "foreFar" ? Q.foreFarD || Q.foreD : Q[limb + "D"]) || [0, 0];
    return { pose: { ...Q, [limb + "D"]: [D[0] + du * k, D[1] + dv * k] }, slip: m * (1 - k) * h };
  };

  // a copy of the pose with that hind leg turned about its shifted hip so its sole points at (tx, ty); gap is the px beyond the leg's length (negative: closer than it)
  F.houndReach = function houndReach(x, y, h, f, pose, aim, bend, limb, tx, ty) {
    const Q = (typeof pose === "string" ? HOUND_POSE[pose] : pose) || {};
    const [jx, jy, a, d0] = houndLimb(Q, limb, bend || 0), d = houndShift(jx, jy, d0, bend || 0, houndSpine(Q));
    // the target in unit coords, the body tilt and aim undone
    const t = f * ((Q.body || 0) + (aim || 0)), cx = x + f * h, cy = y - 0.35 * h, dx = tx - cx, dy = ty - cy;
    const ux = f * (cx + dx * Math.cos(t) - dy * Math.sin(t) - x) / h, uy = (y - (cy + dx * Math.sin(t) + dy * Math.cos(t))) / h;
    const vx = ux - jx - (d ? d[0] : 0), vy = uy - jy - (d ? d[1] : 0), sx = HOUND_SOLE[limb] - jx;
    const turn = Math.atan2(vy, vx) - Math.atan2(-jy, sx);
    // what houndLimb added for the bend is taken back off
    const added = (a || 0) - (((limb === "hindFar" ? Q.hindFar : undefined) ?? Q.hind) || 0);
    return { pose: { ...Q, [limb]: Math.atan2(Math.sin(turn), Math.cos(turn)) - added }, gap: (Math.hypot(vx, vy) - Math.hypot(sx, jy)) * h };
  };

  // the lope, X h along his facing, m 0 still .. 1 moving: each paw holds its spot (ground or air), then swings on; y is the foot line with the bob
  F.houndGait = function houndGait(x, y, h, f, X, m) {
    const T = 1.6, S = 0.16, du = 2 * S / T, p = X / T, wave = v => Math.cos(Math.PI * 2 * (p - v));
    let pose = { back: 0.10 * m * wave(0.90), loin: -0.18 * m * wave(0.55), tail: 0.25 * m * Math.sin(Math.PI * 2 * p) };
    const bend = -0.4 * m * wave(0.55), by = y - 0.035 * m * Math.cos(Math.PI * 4 * (p - 0.41)) * h;
    for (const [limb, q0, lift] of [["fore", 0, 0.11], ["foreFar", 0.14, 0.11], ["hind", 0.533, 0.08], ["hindFar", 0.631, 0.08]]) {
      const q = (((p - q0) % 1) + 1) % 1, w = (q - du) / (1 - du);
      const dx = q < du ? S - q * T : -S + 2 * S * smooth(w), dy = q < du ? 0 : lift * Math.sin(Math.PI * w);
      const tx = x + f * (HOUND_SOLE[limb] + m * dx) * h, ty = y - m * dy * h;
      if (limb.startsWith("hind")) pose = F.houndReach(x, by, h, f, pose, 0, bend, limb, tx, ty).pose;
      /* a hind leg turned at its hip then slides there by what its length misses, as in the attack */
      pose = F.houndPlant(x, by, h, f, pose, 0, bend, limb, tx, ty, Infinity).pose;
    }
    return { pose, y: by, bend };
  };

  // the gallop home, X h along his facing, m 0 still .. 1 moving: six keys a stride from p 0.04 (fores land, over the fores, gathered, hinds land, drive, stretched)
  const HOUND_LOPE = {
    lift: [0.03, -0.07, -0.09, -0.02, 0.07, 0.09],
    body: [0.02, -0.071, -0.131, -0.01, 0.044, 0.054],
    back: [0.08, -0.12, -0.30, -0.16, 0.04, 0.14],
    loin: [-0.15, 0.15, 0.45, 0.50, 0.05, -0.28],
    bend: [0.5, -0.3, -0.9, -0.6, 0.2, 0.9],
    fore: [0.24, -0.02, -0.25, -0.10, 0.18, 0.26],
    cloak: [0, 0, -0.03, -0.07, -0.04, -0.01],
  };
  // trav: h gone since he set off (his paws leave their standing spots), c 0..1: the crouch before it
  F.houndLope = function houndLope(x, y, h, f, X, m, trav = Infinity, c = 0) {
    const T = 2.4, du = 0.22, S = 0.264, p = (((X / T) % 1) + 1) % 1;
    /* periodic uniform Catmull-Rom through a channel's six keys, at phase q */
    const at = (k, q = p) => {
      const u = ((((q - 0.04) % 1) + 1) % 1) * 6, i = Math.floor(u), t = u - i;
      const [a, b, c, d] = [-1, 0, 1, 2].map(n => HOUND_LOPE[k][(i + n + 6) % 6]);
      return m * 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    };
    let pose = { body: at("body"), back: at("back"), loin: at("loin"), fore: at("fore"), cloak: at("cloak"), neck: 0, tail: 0.35 * m * Math.cos(Math.PI * 2 * (p - 0.63)) };
    /* the crouch: body down, rump under the shoulders, gathered */
    pose.body += 0.07 * c; pose.back -= 0.12 * c; pose.loin += 0.25 * c;
    const bend = Math.max(-1, Math.min(1, at("bend") - 0.6 * c)), by = y - at("lift") * h + 0.08 * c * h;
    const vx = m * (3.1 + 0.9 * Math.cos(Math.PI * 2 * (p - 0.62)));
    const sx = {}, sy = {};
    /* off: h gone when that paw leaves its standing spot, over: h gone while it joins the lope */
    for (const [limb, q0, c, lift, off, over] of [["fore", 0.08, 0.06, 0.24, 0, 0.5], ["foreFar", 0.00, 0.20, 0.24, 0, 0.5], ["hind", 0.56, 0.00, 0.16, 0.55, 0.4], ["hindFar", 0.48, -0.12, 0.16, 0.36, 0.4]]) {
      const q = (((p - q0) % 1) + 1) % 1, w = (q - du) / (1 - du);
      /* a swing leaves and lands at ground speed */
      const dx = q < du ? S - q * T : S * (-4 * w * w * w + 6 * w * w - 1) - T * (1 - du) * (2 * w * w * w - 3 * w * w + w);
      /* fores snap up under the chest and travel forward low; hinds reach forward low */
      const up = limb.startsWith("fore") ? Math.sin(Math.PI * Math.pow(w, 0.75)) * (1 - 0.75 * smooth((w - 0.35) / 0.45))
        : Math.sin(Math.PI * w) * (1 - 0.6 * smooth((w - 0.45) / 0.4));
      const dy = q < du ? 0 : lift * up;
      sx[limb] = HOUND_SOLE[limb] + m * (c + dx); sy[limb] = m * dy;
      const u = smooth(Math.max(0, Math.min(1, (trav - off) / over)));
      const rel = u < 1 ? (HOUND_SOLE[limb] - trav) * (1 - u * u) + sx[limb] * u * u : sx[limb];   /* up first, then across */
      const tx = x + f * rel * h, ty = y - m * dy * Math.sqrt(u) * h;
      if (limb.startsWith("hind")) pose = F.houndReach(x, by, h, f, pose, 0, bend, limb, tx, ty).pose;
      pose = F.houndPlant(x, by, h, f, pose, 0, bend, limb, tx, ty, Infinity).pose;
    }
    /* the body's rise in h/s, and how far the cloth's root was 0.10 s ago from where it is now */
    const vy = (at("lift", p + 0.01) - at("lift", p - 0.01)) / 0.02 * vx / T;
    const root = q => at("body", q) + at("cloak", q), whip = root(p - 0.10 * vx / T) - root(p);
    /* head up when stretched, down over the fores; the hood takes it late */
    const nod = q => 0.22 * m * Math.cos(Math.PI * 2 * (q - 0.85)), dp = 0.09 * vx / T;
    const gath = p >= 0.37 && p <= 0.50;
    const chk = { jaw: Math.round(10 * h * (sx.fore >= 0.95 ? sy.fore : 0)) / 10,
      tuck: gath ? Math.round(10 * h * (Math.min(sy.fore, sy.foreFar) - Math.max(sy.hind, sy.hindFar))) / 10 : null,
      gap: gath ? Math.round(10 * h * (sx.foreFar - Math.max(sx.hind, sx.hindFar))) / 10 : null };
    return { pose, y: by, bend, vx, p, vy, whip, shake: nod(p) - 0.6 * c, shakeLag: nod(p - dp) - 0.6 * c, shakeLag2: nod(p - 2 * dp) - 0.6 * c, chk };
  };

  // below full strength he is drawn opaque into one scratch canvas, then pasted once at alpha a, so hidden parts never show through the cloak
  let houndCv = null;
  F.drawHound = function drawHound(ctx, x, y, h, o) {
    o = o || {};
    const a = o.a ?? 1, f = o.face || 1;
    if (a < 0.01) return;
    ctx.save();
    if (a > 0.99) {
      ctx.globalAlpha = a;
      houndStill(ctx, x, y, h, f, o.pose, o.aim, o.vx, o.gone, o.bend, o.shake, o.shakeLag, o.whip, o.vy, o.shakeLag2, o.idle, o.lope);
      ctx.restore();
      return;
    }
    const T = ctx.getTransform();
    // his box in device pixels: x within 1.7 h of the foot either way, y from 1.3 h above (his hump reaches 1.13) to 0.3 h below (in a bound the paws hang under y)
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    [[-1.7, 1.3], [1.7, 1.3], [-1.7, -0.3], [1.7, -0.3]].forEach(q => {
      const px = x + q[0] * h, py = y - q[1] * h;
      const dx = T.a * px + T.c * py + T.e, dy = T.b * px + T.d * py + T.f;
      x0 = Math.min(x0, dx); y0 = Math.min(y0, dy); x1 = Math.max(x1, dx); y1 = Math.max(y1, dy);
    });
    const ox = Math.floor(x0) - 2, oy = Math.floor(y0) - 2;
    const w = Math.ceil(x1) + 2 - ox, hh = Math.ceil(y1) + 2 - oy;
    if (!houndCv) houndCv = document.createElement("canvas");
    if (houndCv.width < w) houndCv.width = w;
    if (houndCv.height < hh) houndCv.height = hh;
    const g = houndCv.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, w, hh);
    g.setTransform(T.a, T.b, T.c, T.d, T.e - ox, T.f - oy);
    houndStill(g, x, y, h, f, o.pose, o.aim, o.vx, o.gone, o.bend, o.shake, o.shakeLag, o.whip, o.vy, o.shakeLag2, o.idle, o.lope);
    g.setTransform(1, 0, 0, 1, 0, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = a;
    ctx.drawImage(houndCv, 0, 0, w, hh, ox, oy, w, hh);
    ctx.restore();
  };

})(window.GenFig);

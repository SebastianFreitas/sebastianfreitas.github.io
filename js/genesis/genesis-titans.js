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
    if (kind === "centihorse" && pose === "lunge") tilt -= 0.22;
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
  function houndStill(ctx, x, y, h, f) {
    const poly = (pts, col) => {
      ctx.beginPath();
      pts.forEach((q, i) => ctx[i ? "lineTo" : "moveTo"](x + f * q[0] * h, y - q[1] * h));
      ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    };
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
    // 1. tail, carried behind him
    const tail = [[-0.50, 0.60, 0.15], [-0.70, 0.67, 0.125], [-0.86, 0.685, 0.105], [-1.00, 0.62, 0.09], [-1.11, 0.515, 0.078], [-1.22, 0.455, 0.066], [-1.33, 0.48, 0.054], [-1.41, 0.58, 0.04], [-1.43, 0.71, 0.026], [-1.39, 0.83, 0.004]];
    strip(tail, HOUND.legS);
    strip(tail, HOUND.legF, -0.5, -0.08);
    // 2. inside of the cloak: the back panel behind the hind leg, the far front half
    poly([[-0.55, 0.70], [-0.69, 0.64], [-0.75, 0.34], [-0.84, 0.19], [-0.97, 0.07], [-0.93, 0.04], [-0.90, -0.03], [-0.865, 0.10], [-0.83, 0.065], [-0.80, 0.16], [-0.765, 0.03], [-0.745, -0.035], [-0.715, 0.10], [-0.69, 0.22], [-0.66, 0.14], [-0.62, 0.26], [-0.50, 0.40]], HOUND.dark);
    // 3. far legs
    toe([-0.13, 0.06], [-0.06, 0.08], [-0.01, 0.03], [0.02, -0.02], 0.05, HOUND.legF, HOUND.clawF);
    toe([-0.15, 0.04], [-0.10, 0.05], [-0.07, 0.015], [-0.05, -0.02], 0.045, HOUND.legFS, HOUND.clawF);
    poly([[-0.30, 0.45], [-0.10, 0.45], [-0.07, 0.34], [-0.17, 0.27], [-0.215, 0.22], [-0.15, 0.12], [-0.11, 0.04], [-0.20, 0.02], [-0.24, 0.12], [-0.31, 0.24], [-0.22, 0.33]], HOUND.legF);
    toe([0.37, 0.07], [0.45, 0.09], [0.50, 0.035], [0.53, -0.02], 0.055, HOUND.legF, HOUND.clawF);
    toe([0.35, 0.05], [0.40, 0.06], [0.435, 0.02], [0.455, -0.02], 0.045, HOUND.legFS, HOUND.clawF);
    poly([[0.14, 0.55], [0.34, 0.55], [0.345, 0.43], [0.30, 0.345], [0.345, 0.22], [0.385, 0.13], [0.40, 0.06], [0.31, 0.03], [0.285, 0.13], [0.235, 0.23], [0.19, 0.30], [0.125, 0.375], [0.17, 0.42]], HOUND.legF);
    // the inner layer of the cloak hangs in front of the far legs: only their feet show
    poly([[-0.25, 0.40], [0.10, 0.50], [0.62, 0.42], [0.625, 0.24], [0.605, 0.10], [0.58, 0.17], [0.555, 0.03], [0.525, 0.14], [0.49, 0.10], [0.465, 0.16], [0.43, 0.09], [0.40, 0.15], [0.36, 0.12], [0.33, 0.17], [0.30, 0.06], [0.26, 0.13], [0.235, 0.02], [0.205, 0.14], [0.165, 0.09], [0.14, 0.17], [0.09, 0.04], [0.06, 0.13], [-0.02, 0.15], [-0.10, 0.20]], HOUND.inn);
    // 4. the dark chest in the opening
    poly([[0.04, 0.34], [0.10, 0.60], [0.50, 0.58], [0.62, 0.40], [0.56, 0.30], [0.46, 0.27], [0.30, 0.32], [0.14, 0.29]], HOUND.being);
    // 5. near hind leg: lit plane, plane in shade, foot
    toe([-0.50, 0.04], [-0.46, 0.045], [-0.43, 0.015], [-0.41, -0.03], 0.045, HOUND.legS, HOUND.toothF);
    toe([-0.43, 0.05], [-0.375, 0.065], [-0.335, 0.02], [-0.305, -0.035], 0.05, HOUND.legS, HOUND.toothF);
    toe([-0.41, 0.07], [-0.32, 0.10], [-0.26, 0.04], [-0.215, -0.03], 0.055, HOUND.legS, HOUND.toothF);
    poly([[-0.50, 0.50], [-0.26, 0.46], [-0.25, 0.36], [-0.34, 0.30], [-0.47, 0.285], [-0.545, 0.25], [-0.505, 0.16], [-0.44, 0.115], [-0.39, 0.09], [-0.38, 0.045], [-0.43, 0.01], [-0.56, 0.0], [-0.585, 0.12], [-0.635, 0.22], [-0.70, 0.30], [-0.63, 0.335], [-0.54, 0.40]], HOUND.legS);
    poly([[-0.70, 0.30], [-0.63, 0.335], [-0.54, 0.40], [-0.49, 0.365], [-0.595, 0.285], [-0.565, 0.20], [-0.52, 0.09], [-0.47, 0.04], [-0.43, 0.01], [-0.56, 0.0], [-0.585, 0.12], [-0.635, 0.22]], HOUND.legF);
    // 6. near foreleg: shoulder, elbow spur, forearm, wrist, long hand
    toe([0.63, 0.06], [0.585, 0.065], [0.56, 0.03], [0.535, -0.02], 0.04, HOUND.legF, HOUND.claw);
    toe([0.66, 0.05], [0.70, 0.06], [0.735, 0.02], [0.765, -0.04], 0.048, HOUND.legF, HOUND.claw);
    toe([0.71, 0.07], [0.78, 0.095], [0.83, 0.04], [0.87, -0.035], 0.055, HOUND.legS, HOUND.claw);
    toe([0.72, 0.10], [0.84, 0.135], [0.92, 0.065], [0.985, -0.03], 0.058, HOUND.legS, HOUND.claw);
    poly([[0.60, 0.08], [0.64, 0.17], [0.70, 0.155], [0.76, 0.12], [0.77, 0.06], [0.72, 0.02], [0.62, 0.01]], HOUND.legS);
    poly([[0.60, 0.08], [0.66, 0.085], [0.72, 0.06], [0.72, 0.02], [0.62, 0.01]], HOUND.legF);
    poly([[0.20, 0.58], [0.42, 0.56], [0.465, 0.47], [0.445, 0.395], [0.50, 0.345], [0.575, 0.265], [0.635, 0.185], [0.685, 0.145], [0.66, 0.075], [0.60, 0.08], [0.545, 0.145], [0.46, 0.205], [0.36, 0.245], [0.27, 0.275], [0.185, 0.27], [0.215, 0.315], [0.145, 0.335], [0.205, 0.375], [0.225, 0.45]], HOUND.legS);
    poly([[0.20, 0.58], [0.27, 0.57], [0.29, 0.46], [0.275, 0.38], [0.345, 0.325], [0.46, 0.275], [0.555, 0.20], [0.63, 0.125], [0.66, 0.075], [0.60, 0.08], [0.545, 0.145], [0.46, 0.205], [0.36, 0.245], [0.27, 0.275], [0.185, 0.27], [0.215, 0.315], [0.145, 0.335], [0.205, 0.375], [0.225, 0.45]], HOUND.legF);
    poly([[0.59, 0.245], [0.612, 0.2157], [0.53, 0.1556], [0.505, 0.1732]], HOUND.band);
    // 7. the far shoulder blade, the dark of the hood, the head
    poly([[0.28, 0.88], [0.375, 0.935], [0.445, 0.88], [0.51, 0.76], [0.36, 0.72]], HOUND.dark);
    // the far ear and the far rim of the hood, then the dark inside it
    poly([[0.86, 0.77], [0.80, 0.86], [0.675, 0.915], [0.70, 0.80]], HOUND.dark);
    // the far side of the hood hangs in front like a torn curtain; the dark behind it runs down into his body, never closed below
    poly([[0.88, 0.74], [1.05, 0.60], [1.13, 0.47], [1.142, 0.40], [1.118, 0.28], [1.088, 0.19], [1.07, 0.08], [1.048, 0.19], [1.02, 0.15], [1.00, 0.25], [1.00, 0.50]], HOUND.dark);
    poly([[0.62, 0.70], [0.92, 0.68], [1.06, 0.56], [1.105, 0.465], [1.10, 0.39], [1.068, 0.275], [1.025, 0.205], [0.975, 0.235], [0.93, 0.16], [0.885, 0.21], [0.83, 0.12], [0.66, 0.14]], HOUND.being);
    // no face: only teeth in the dark, both rows running back behind the cloth
    [[[1.012, 0.452], [1.034, 0.436], [1.018, 0.372]], [[0.968, 0.462], [0.988, 0.457], [0.974, 0.405]], [[0.925, 0.472], [0.947, 0.467], [0.932, 0.396]],
      [[0.988, 0.338], [1.008, 0.346], [1.002, 0.41]], [[0.944, 0.334], [0.962, 0.334], [0.952, 0.388]]].forEach(t => poly(t, HOUND.toothF));
    [[[0.886, 0.48], [0.904, 0.476], [0.892, 0.434]], [[0.842, 0.488], [0.864, 0.484], [0.848, 0.418]], [[0.80, 0.494], [0.82, 0.491], [0.806, 0.444]], [[0.76, 0.498], [0.78, 0.496], [0.765, 0.43]],
      [[0.90, 0.338], [0.92, 0.336], [0.912, 0.402]], [[0.858, 0.346], [0.876, 0.342], [0.866, 0.384]], [[0.812, 0.358], [0.834, 0.352], [0.826, 0.414]], [[0.77, 0.37], [0.788, 0.365], [0.78, 0.40]]].forEach(t => poly(t, HOUND.clawF));
    // 8. the cloak: one piece, hood to hem
    const top = [[1.13, 0.47], [1.095, 0.575], [1.01, 0.69], [0.90, 0.785], [0.77, 0.83], [0.71, 0.87], [0.53, 0.925], [0.605, 0.865], [0.55, 0.81], [0.48, 0.785], [0.42, 0.815], [0.335, 0.93], [0.255, 1.0], [0.17, 0.975], [0.10, 0.885], [0.0, 0.82], [-0.12, 0.765], [-0.22, 0.745], [-0.32, 0.80], [-0.42, 0.86], [-0.53, 0.835], [-0.62, 0.755], [-0.69, 0.64]];
    const trail = [[-0.74, 0.51], [-0.79, 0.43], [-0.765, 0.40], [-0.825, 0.335], [-0.90, 0.245], [-0.865, 0.215], [-0.965, 0.165], [-1.06, 0.10], [-1.02, 0.075], [-1.16, 0.035], [-1.40, -0.015], [-1.20, -0.035], [-1.06, 0.0], [-1.01, 0.04]];
    const hem = [[-0.84, 0.19], [-0.80, 0.03], [-0.775, 0.14], [-0.735, 0.06], [-0.70, -0.02], [-0.675, 0.12], [-0.64, 0.09], [-0.61, 0.17], [-0.56, 0.05], [-0.53, -0.01], [-0.50, 0.10], [-0.455, 0.07], [-0.42, 0.16], [-0.36, 0.17], [-0.315, 0.10], [-0.29, 0.155], [-0.25, 0.13], [-0.235, -0.03], [-0.205, 0.10], [-0.175, 0.04], [-0.16, 0.15], [-0.11, 0.19], [-0.085, 0.07], [-0.06, 0.12], [-0.045, 0.02], [-0.02, 0.11], [0.0, 0.05], [-0.01, -0.04], [0.03, 0.07], [0.05, 0.16], [0.075, 0.10]];
    const front = [[0.095, 0.21], [0.13, 0.16], [0.15, 0.04], [0.175, 0.17], [0.205, 0.25], [0.235, 0.19], [0.26, 0.31], [0.30, 0.36], [0.335, 0.27], [0.35, 0.34], [0.40, 0.39], [0.44, 0.32], [0.465, 0.40], [0.52, 0.385], [0.56, 0.35], [0.60, 0.30], [0.625, 0.22], [0.64, 0.06], [0.665, 0.20], [0.685, 0.15], [0.705, 0.27], [0.73, 0.20], [0.75, 0.12], [0.765, 0.27], [0.795, 0.22], [0.80, 0.36], [0.83, 0.31], [0.84, 0.46], [0.875, 0.42], [0.895, 0.53], [0.945, 0.565], [0.975, 0.495], [1.00, 0.57], [1.045, 0.555], [1.078, 0.49], [1.095, 0.515]];
    const line = [[-0.97, 0.07], [-0.84, 0.19], [-0.75, 0.34], [-0.68, 0.47], [-0.60, 0.62], [-0.50, 0.58], [-0.41, 0.44], [-0.345, 0.56], [-0.30, 0.66], [-0.21, 0.71], [-0.10, 0.725], [0.02, 0.76], [0.10, 0.72], [0.165, 0.64], [0.235, 0.60], [0.30, 0.66], [0.36, 0.735], [0.455, 0.735], [0.54, 0.745], [0.64, 0.75], [0.76, 0.735], [0.89, 0.70], [0.98, 0.635]];
    poly(top.concat(hem, front), HOUND.mid);
    poly(top.concat(trail, line), HOUND.lit);
    // the sunk waist, the back of the thigh, the neck fold, the edge of the opening
    poly([[0.48, 0.785], [0.54, 0.745], [0.55, 0.60], [0.585, 0.46], [0.615, 0.36], [0.565, 0.34], [0.52, 0.46], [0.475, 0.60], [0.455, 0.735]], HOUND.dark);
    poly([[-0.23, 0.70], [-0.10, 0.725], [-0.085, 0.60], [-0.095, 0.40], [-0.11, 0.19], [-0.16, 0.15], [-0.175, 0.04], [-0.205, 0.10], [-0.235, -0.03], [-0.25, 0.13], [-0.275, 0.36], [-0.27, 0.58]], HOUND.dark);
    poly([[-0.84, 0.19], [-0.80, 0.03], [-0.775, 0.14], [-0.735, 0.06], [-0.70, -0.02], [-0.675, 0.12], [-0.64, 0.09], [-0.61, 0.17], [-0.56, 0.05], [-0.53, -0.01], [-0.50, 0.10], [-0.505, 0.30], [-0.44, 0.42], [-0.50, 0.58], [-0.60, 0.62], [-0.68, 0.47], [-0.75, 0.34]], HOUND.dark);
    poly([[0.05, 0.16], [0.075, 0.10], [0.095, 0.21], [0.13, 0.16], [0.15, 0.04], [0.175, 0.17], [0.205, 0.25], [0.235, 0.19], [0.26, 0.31], [0.30, 0.36], [0.335, 0.27], [0.35, 0.34], [0.40, 0.39], [0.44, 0.32], [0.465, 0.40], [0.52, 0.385], [0.56, 0.36], [0.50, 0.445], [0.41, 0.465], [0.31, 0.43], [0.22, 0.35], [0.12, 0.28]], HOUND.dark);
    // folds: each opens from a point, dark in the dip, light on the ridge
    poly([[-0.385, 0.50], [-0.335, 0.36], [-0.315, 0.10], [-0.34, 0.14], [-0.36, 0.17], [-0.375, 0.33]], HOUND.dark);
    poly([[0.0, 0.66], [0.008, 0.40], [0.0, 0.05], [-0.02, 0.11], [-0.045, 0.02], [-0.032, 0.30]], HOUND.dark);
    poly([[0.165, 0.64], [0.20, 0.50], [0.207, 0.34], [0.17, 0.30], [0.162, 0.45]], HOUND.dark);
    poly([[0.735, 0.70], [0.778, 0.50], [0.765, 0.27], [0.75, 0.12], [0.73, 0.20], [0.737, 0.45]], HOUND.dark);
    poly([[-0.62, 0.57], [-0.565, 0.38], [-0.56, 0.05], [-0.61, 0.17], [-0.628, 0.35]], HOUND.inn);
    poly([[-0.31, 0.65], [-0.245, 0.69], [-0.278, 0.45], [-0.287, 0.22], [-0.302, 0.45]], HOUND.lit);
    poly([[0.07, 0.735], [0.12, 0.705], [0.113, 0.50], [0.10, 0.30], [0.086, 0.50]], HOUND.lit);
    poly([[0.565, 0.745], [0.64, 0.75], [0.632, 0.55], [0.638, 0.28], [0.607, 0.48]], HOUND.lit);
    poly([[0.53, 0.925], [0.605, 0.865], [0.55, 0.81], [0.64, 0.80], [0.68, 0.84]], HOUND.mid);
    // tears in the cloth
    poly([[-0.52, 0.755], [-0.455, 0.775], [-0.41, 0.715], [-0.385, 0.64], [-0.43, 0.665], [-0.445, 0.71], [-0.48, 0.715]], HOUND.being);
    poly([[0.12, 0.845], [0.175, 0.875], [0.20, 0.80], [0.235, 0.73], [0.185, 0.755], [0.165, 0.80]], HOUND.being);
    poly([[0.015, 0.60], [0.06, 0.625], [0.07, 0.52], [0.055, 0.42], [0.035, 0.49]], HOUND.being);
    poly([[-0.205, 0.49], [-0.16, 0.525], [-0.15, 0.42], [-0.17, 0.33], [-0.185, 0.41]], HOUND.being);
    // the clasp: one red knot
    poly([[0.553, 0.365], [0.597, 0.36], [0.612, 0.318], [0.58, 0.285], [0.552, 0.315]], HOUND.band);
  }

  // below full strength he is drawn opaque into one scratch canvas, then pasted once at alpha a, so hidden parts never show through the cloak
  let houndCv = null;
  F.drawHound = function drawHound(ctx, x, y, h, o) {
    o = o || {};
    const a = o.a ?? 1, f = o.face || 1;
    if (a < 0.01) return;
    ctx.save();
    if (a > 0.99) {
      ctx.globalAlpha = a;
      houndStill(ctx, x, y, h, f);
      ctx.restore();
      return;
    }
    const T = ctx.getTransform();
    // his box in device pixels: x within 1.5 h of the foot either way, y from 1.1 h above to 0.1 h below
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    [[-1.5, 1.1], [1.5, 1.1], [-1.5, -0.1], [1.5, -0.1]].forEach(q => {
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
    houndStill(g, x, y, h, f);
    g.setTransform(1, 0, 0, 1, 0, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = a;
    ctx.drawImage(houndCv, 0, 0, w, hh, ox, oy, w, hh);
    ctx.restore();
  };

})(window.GenFig);

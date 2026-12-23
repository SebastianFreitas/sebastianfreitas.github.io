/* genesis-flight.js — Aelius's fire kit (palmFlame, healStream, healWrap),
   which takes plain arguments and is drawn by the saga and the ritual. He has
   no flight part (he glides, no fire under him); the other three's moving
   cloaks are in genesis-figures. Deterministic: no Math.random. */
window.GenFlight = (function () {
  const { fillPoly } = GenFig;
  const TAU = Math.PI * 2;
  const clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;

  /* ---- Aelius: one fire recipe (palm flame, heal stream, heal wrap).
     Flat tongues, green tips over gold over a white-gold core, flickering on t ---- */
  const FQ = [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]];
  /* a small flame at a point (x, y = its base), sized from a height h and amount amt 0..1 */
  function palmFlame(ctx, x, y, h, amt, t) {
    if (amt < 0.02) return;
    /* times the caller's alpha, so it fades in and out with him */
    ctx.save(); ctx.globalAlpha *= Math.min(1, amt * 1.5);
    /* cupped flame, about 0.3 h tall: four tongues rising and swaying, white-gold core, gold body, green only on the two tallest tips (8 polygons) */
    const H = 0.45 * h * amt, w = 0.045 * h * amt;
    const dx = [-1.1, 0, 1.1], hs = [0.7, 1, 0.78], ph = [1.1, 0, 2.7], cv = [0.35, -0.1, -0.35];
    for (let i = 0; i < 3; i++) {
      const fk = 0.88 + 0.12 * Math.sin(t * (11 + i * 2.3) + ph[i] * 2.3), ln = H * hs[i] * fk, lean = cv[i] + Math.sin(t * (6 + i) + ph[i]) * 0.1;
      curlT(ctx, x + dx[i] * w, y, ln, w, lean, "#e8a43a", 0, x + dx[i] * w * 0.2);
      if (i !== 0) curlT(ctx, x + dx[i] * w, y, ln * 0.62, w * 0.5, lean, "#fff7d6", 0, x + dx[i] * w * 0.2);
      if (i === 1) curlT(ctx, x + dx[i] * w, y, ln, w, lean, "#1ea064", 0.8);
    }
    ctx.restore();
  }
  const CQ = [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0]];
  /* a curved tongue from (bx,by) rising len, half-width w at the base, curling sideways by lean * len at the tip; drawn from fraction u0 up (3 points per edge);
     a whole tongue (u0 0) has its widest point a fifth of the way up and narrows below to a point at footX, so a flame rises out of the palm */
  function curlT(ctx, bx, by, len, w, lean, col, u0, footX) {
    const whole = !u0; if (whole) u0 = 0.2;
    const q = CQ, um = (u0 + 1) * 0.5, K = lean * len;
    const w0 = w * (1 - u0 * u0 * 0.9), w1 = w * (1 - um * um * 0.9) * 0.8;
    q[0][0] = bx + K * u0 * u0 - w0; q[0][1] = by - len * u0;
    q[1][0] = bx + K * um * um - w1; q[1][1] = by - len * um;
    q[2][0] = bx + K; q[2][1] = by - len;
    q[3][0] = bx + K * um * um + w1; q[3][1] = by - len * um;
    q[4][0] = bx + K * u0 * u0 + w0; q[4][1] = by - len * u0;
    q[5][0] = whole ? footX : bx + K * u0 * u0; q[5][1] = whole ? by + 0.4 * w : by - len * u0;
    fillPoly(ctx, q, col);
  }
  /* fire travelling A (his palm flame) to B: a river of flame leaving the palm with no gap. 24 samples, a gentle wave (at most 1.5 waves, 0.097 h high);
     half-width 0.0193 h at the palm to 0.058 h near the target (h is about 0.112 H as the callers pass it, so 0.004 H to 0.012 H); p 0..1 is its head, a 0..1 fades it.
     Three swells (1.6x the local width) run palm to target, one trip in 2.2 s. One gold body polygon, one white-gold core polygon, one flat translucent gold band
     (alpha 0.25, 2.5x the body), 8 licks (gold, nearly along the stream, trailing back, a tip polygon each: white-gold, 3 green) sliding with the swells,
     3 gold tongues rising from the arrival point: 22 polygons */
  const SX = new Float32Array(24), SY = new Float32Array(24), SW = new Float32Array(24);
  const BP = []; for (let i = 0; i < 48; i++) BP.push([0, 0]);
  /* closed outline of the stream: top edge out, bottom edge back, each at n samples with the half-width scaled by k */
  function streamPoly(ctx, n, nx, ny, k, col) {
    for (let i = 0; i < n; i++) {
      const w = SW[i] * k;
      BP[i][0] = SX[i] + nx * w; BP[i][1] = SY[i] + ny * w;
      BP[2 * n - 1 - i][0] = SX[i] - nx * w; BP[2 * n - 1 - i][1] = SY[i] - ny * w;
    }
    fillPoly(ctx, BP, col);
  }
  /* a tongue from (cx,cy) toward unit (dx,dy): half-width wd at the base, tip leaning sw sideways */
  function fireTongue(ctx, cx, cy, dx, dy, len, wd, sw, col) {
    const q = FQ, ex = -dy, ey = dx;
    q[0][0] = cx - ex * wd; q[0][1] = cy - ey * wd;
    q[1][0] = cx + dx * len * 0.5 - ex * wd * 0.5; q[1][1] = cy + dy * len * 0.5 - ey * wd * 0.5;
    q[2][0] = cx + dx * len + ex * sw; q[2][1] = cy + dy * len + ey * sw;
    q[3][0] = cx + dx * len * 0.5 + ex * wd * 0.5; q[3][1] = cy + dy * len * 0.5 + ey * wd * 0.5;
    q[4][0] = cx + ex * wd; q[4][1] = cy + ey * wd;
    fillPoly(ctx, q, col);
  }
  function healStream(ctx, ax, ay, bx, by, p, h, t, a) {
    p = clamp01(p); a = a === undefined ? 1 : a;
    if (p < 0.01 || a < 0.02) return;
    const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, nx = -uy, ny = ux;
    ctx.save(); ctx.globalAlpha = clamp01(a);
    const N = 23, nw = Math.PI * 2 * Math.min(1.5, Math.max(0.5, d / (3 * h))), sp = t * 0.45;
    /* swell factor at position s (0..1 along the full stream): three bumps, 1 + 0.6 at the top, travelling palm to target */
    const swell = (s) => {
      let m = 0;
      for (let k = 0; k < 3; k++) { const dd = s - ((sp + k / 3) % 1); if (dd > -0.13 && dd < 0.13) m += 0.5 * (1 + Math.cos(dd * Math.PI / 0.13)); }
      return 1 + 0.6 * Math.min(1, m);
    };
    /* a new stream starts thin with a narrow tip and widens as it grows; full width from p 0.75 and 0.6 h long; a shorter one (healing himself) stays thin on purpose: full width there is a spiky clump over his hand */
    const op = clamp01(p / 0.75), young = 1 - op * op * (3 - 2 * op), thin = Math.min(1, 0.25 + 0.75 * p * d / (0.6 * h));
    for (let i = 0; i <= N; i++) {
      const s = i / N, u = p * s, off = Math.sin(u * nw - t * 5) * 0.097 * h * Math.min(1, u * d / (0.35 * h));
      SX[i] = ax + dx * u + nx * off; SY[i] = ay + dy * u + ny * off;
      SW[i] = h * (0.0193 + 0.039 * Math.sin(Math.min(1, s * 1.15) * 1.5708)) * swell(s) * thin * (1 - 0.95 * young * s * s);
    }
    /* the warm band, the body and the core: one polygon each, no seams */
    ctx.globalAlpha = clamp01(a) * 0.25; streamPoly(ctx, N + 1, nx, ny, 2.5, "#e8a43a");
    ctx.globalAlpha = clamp01(a); streamPoly(ctx, N + 1, nx, ny, 1, "#e8a43a"); streamPoly(ctx, N + 1, nx, ny, 0.35, "#fff7d6");
    /* flame tongues along the edges, leaning back toward him and upward, flickering; the seed shifts them 6 times a second */
    /* licks: thin and long, lying along the stream (within about 12 degrees), trailing back toward him, riding the swells */
    for (let i = 0; i < 8; i++) {
      const side = i % 2 ? 1 : -1, s0 = (sp * 1.15 + i * 0.37) % 1, k = Math.min(N, Math.max(2, Math.round(s0 * N))), w = SW[k];
      const len = SW[k] * (2.4 + 0.5 * Math.sin(t * 9 + i * 2.3)), ang = (0.12 + 0.08 * Math.sin(t * 7 + i * 1.9)) * -side;
      const ddx = -(ux * Math.cos(ang) - uy * Math.sin(ang)), ddy = -(uy * Math.cos(ang) + ux * Math.sin(ang));
      const cx = SX[k] + nx * side * w * 0.7, cy = SY[k] + ny * side * w * 0.7, wd = w * 0.28;
      fireTongue(ctx, cx, cy, ddx, ddy, len, wd, 0, "#e8a43a");
      fireTongue(ctx, cx + ddx * len * 0.6, cy + ddy * len * 0.6, ddx, ddy, len * 0.4, wd * 0.4, 0, i % 3 === 0 ? "#1ea064" : "#fff7d6");
    }
    /* the arriving end blooms into three short tongues rising from the arrival point, like a flame catching */
    const grow = clamp01(p * 3), ex = SX[N], ey = SY[N];
    for (let i = 0; i < 3; i++) {
      const len = h * (0.15 + 0.04 * Math.sin(t * 13 + i * 1.7)) * (i === 1 ? 1 : 0.75) * grow, tl = (i - 1) * 0.18;
      fireTongue(ctx, ex + (i - 1) * 0.035 * h, ey, tl, -1, len, 0.026 * h, Math.sin(t * 11 + i) * 0.2 * len, "#e8a43a");
    }
    ctx.restore();
  }
  /* fire round a standing figure (x, y = foot, height h): amt 0..1, a low band of licks and tongues rise from the ground and sway
     (0 to 0.5), hold, then sink into the figure rising and fading (after 0.6) */
  const FT = []; for (let i = 0; i < 16; i++) FT.push([0, 0]);
  const FT13 = FT.slice(0, 13); // the same points without the underside's three
  const FU = [0, 0.15, 0.35, 0.55, 0.75, 0.9];
  /* a flame tongue from (bx,by), height len, half-width w at the wide rounded base, belly, S-curve taper to a tip sw sideways; drawn from fraction u0 up (13 points).
     With dp > 0 the underside closes in a leaf point (16): the sides' lowest points sit lift above (bx,by) and curve to one
     tip dp below it, leaning by lean and swayed by ds */
  function flameS(ctx, bx, by, len, w, sw, col, u0, dp = 0, lift = 0, lean = 0, ds = 0) {
    const q = FT;
    for (let k = 0; k < 6; k++) {
      const u = u0 + (1 - u0) * FU[k], wd = w * Math.pow(1 - u, 0.75) * (1 + 0.25 * Math.sin(u * Math.PI));
      const c = bx + sw * (u * u * (3 - 2 * u) - 0.25 * Math.sin(u * TAU)), yy = by - len * u;
      q[k][0] = c - wd; q[k][1] = yy; q[12 - k][0] = c + wd; q[12 - k][1] = yy;
    }
    q[6][0] = bx + sw; q[6][1] = by - len;
    q[0][1] -= lift; q[12][1] -= lift;
    if (dp > 0) {
      const y0 = q[0][1], x0 = (q[0][0] + q[12][0]) / 2, hw = (q[12][0] - q[0][0]) / 2;
      const tipY = by - len * u0 + dp, D = tipY - y0;
      q[13][0] = x0 + 0.62 * hw + 0.6 * lean; q[13][1] = y0 + 0.6 * D;
      q[14][0] = x0 + lean + ds; q[14][1] = tipY;
      q[15][0] = x0 - 0.62 * hw + 0.6 * lean; q[15][1] = y0 + 0.6 * D;
    }
    fillPoly(ctx, dp > 0 ? q : FT13, col);
  }
  /* tongue base x (in h), height (in h) and side: two tall tongues each side, the outer ones tallest */
  const AX = [-0.27, -0.16, 0.16, 0.27], AH = [0.9, 0.6, 0.56, 0.84], AD = [-1, -1, 1, 1];
  const BX = [-0.2, -0.1, 0, 0.1, 0.2], BH = [0.1, 0.14, 0.08, 0.13, 0.11];
  /* underside tip depths below the base line, in h (tall, front, low band): a shallow bowl, each off the curve by its own amount */
  const DA = [0.032, 0.135, 0.187, 0.05], DF = [0.247, 0.191], DB = [0.149, 0.188, 0.276, 0.22, 0.086];
  function healWrap(ctx, x, y, h, amt, t, a, air = 0) {
    if (amt < 0.02) return;
    const sink = clamp01((amt - 0.6) / 0.4), grow = clamp01(amt * 2.2);
    const A = Math.min(1, amt * 3) * (1 - sink) * (a === undefined ? 1 : a);
    ctx.save(); ctx.globalAlpha = 0.7 * A;
    /* white-gold fire: a faint oval halo ring (body area cut out, 1 polygon), 4 tall tongues (0.56 to 0.9 h) each gold + white-gold core + one side lick (12),
       green tips on the two outer ones (2), 2 short front tongues (2), a low band of 5 licks at the feet (5), 4 embers above the head: 26 polygons.
       air 0..1 (the healed one off the ground, and always 1 for the child): the flames' underside closes into a shallow bowl of leaf points and the halo turns
       half a step, all in proportion; 0 is the flat ground base; the polygon count is the same */
    const wind = 0.04 * Math.sin(t * 1.7) + 0.03;
    const q = FQ, gs = grow * (1 - 0.5 * sink), cy = y - 0.5 * h - 0.5 * sink * h;
    ctx.globalAlpha = 0.15 * A; ctx.beginPath();
    for (let i = 0; i < 14; i++) { const g = i * TAU / 14 + air * TAU / 28, px = x + Math.cos(g) * 0.34 * h * grow, py = cy + Math.sin(g) * 0.58 * h * grow; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
    ctx.closePath();
    for (let i = 0; i < 14; i++) { const g = i * TAU / 14 + air * TAU / 28, px = x + Math.cos(g) * 0.24 * h * grow, py = cy + Math.sin(g) * 0.5 * h * grow; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
    ctx.closePath(); ctx.fillStyle = "#e8a43a"; ctx.fill("evenodd"); ctx.globalAlpha = 0.7 * A;
    const by = y - 0.5 * sink * h;
    /* one tongue with its underside: depth d (in h), k the layer's share of it; the tip leans to the middle */
    const leaf = (bx, len, w, sw, col, d, k, clk) => {
      const lift = Math.min(0.06 * h * gs, 0.12 * len);
      const lean = Math.max(-0.5 * w, Math.min(0.5 * w, (x - bx) * 0.35));
      flameS(ctx, bx, by, len, w, sw, col, 0, d * h * gs * k * air, lift * air, lean * air, 0.12 * w * Math.sin(clk * 0.6 + 1.3) * air);
    };
    for (let i = 0; i < 4; i++) {
      const ph = i * 1.9, d = AD[i], bx = x + AX[i] * h;
      const len = h * AH[i] * (0.9 + 0.1 * Math.sin(t * (7 + i * 1.3) + ph)) * gs, w = 0.16 * len;
      const sw = len * (d * 0.15 + wind + Math.sin(t * (3 + i * 0.9) + ph) * 0.05);
      const clk = t * (7 + i * 1.3) + ph;
      leaf(bx, len, w, sw, "#e8a43a", DA[i], 1, clk);
      leaf(bx, len * 0.6, w * 0.5, sw * 0.6, "#fff7d6", DA[i], 0.55, clk);
      const l2 = len * 0.3, sw2 = d * l2 * (0.5 + 0.15 * Math.sin(t * 8 + ph));
      flameS(ctx, bx + 0.5 * sw + d * 0.5 * w, by - 0.5 * len, l2, 0.16 * l2, sw2, "#e8a43a", 0, 0.2 * l2 * air);
      if (i === 0 || i === 3) flameS(ctx, bx, by, len, w, sw, "#1ea064", 0.82, 0.06 * len * air);
    }
    for (let i = 0; i < 2; i++) {
      const hh = i ? 0.19 : 0.24, len = h * hh * (0.9 + 0.1 * Math.sin(t * (9 + i * 2) + i * 2.4)) * gs;
      leaf(x + (i ? 0.07 : -0.05) * h, len, 0.16 * len, len * (0.12 * (i ? 1 : -1) + wind + Math.sin(t * (5 + i) + i) * 0.05), "#e8a43a", DF[i], 1, t * (9 + i * 2) + i * 2.4);
    }
    for (let i = 0; i < 5; i++) {
      const len = h * BH[i] * (0.9 + 0.1 * Math.sin(t * (10 + i * 1.7) + i * 2.1)) * gs;
      leaf(x + BX[i] * h, len, 0.5 * len, len * (wind * 2 + Math.sin(t * (6 + i) + i * 1.3) * 0.15), "#fff7d6", DB[i], 0.7, t * (10 + i * 1.7) + i * 2.1);
    }
    for (let i = 0; i < 4; i++) {
      const p = (t * 0.45 + i * 0.25) % 1, ex = x + (i - 1.5) * 0.09 * h + Math.sin(t * 3 + i * 2) * 0.02 * h, ey = y - h * (1.02 + 0.3 * p), e = 0.016 * h;
      ctx.globalAlpha = A * grow * (1 - p) * 0.9;
      q[0][0] = ex; q[0][1] = ey - e; q[1][0] = ex + e * 0.7; q[1][1] = ey;
      q[2][0] = ex; q[2][1] = ey + e; q[3][0] = ex - e * 0.7; q[3][1] = ey; q[4][0] = ex; q[4][1] = ey - e;
      fillPoly(ctx, q, "#fff7d6");
    }
    ctx.restore();
  }

  return { palmFlame, healStream, healWrap };
})();

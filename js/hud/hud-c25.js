/* hud-c25.js — the C25 HUD: span line (top), left wing (outside), right wing (ship), log (bottom centre).
   Line art only on a transparent 2D canvas. Every drawn value is read from one data object D (sampleData() for now).
   Geometry is the 2000x1009 sketch; each block is drawn under its own anchor transform (scale s, wings at the
   bottom corners, log + span line centred). Text keeps its anchor and grows with ts = max(s, 0.9).
   Static linework (ph 's') is cached per resize; values (ph 'd') are painted every draw. */
window.HudC25 = (function () {
  /* the wings draw in four RGB values only (owner, 2026-11-29); alpha varies freely, the RGB never */
  const GOLD = "240,190,80", C_TOP = "220,230,238", C_HULL = "118,134,206", REDT = "220,64,56";   // gold: engine, movement, power; cold white: human, sensing kit, labels; navy of the ship's underpart (hue 228, sat .42, lifted to read on the HUD): non-human crew, lower hull, locator; red: nose
  const C_MID = GOLD, C_HULL_GLOW = C_HULL, C_NOSE = REDT, RED = REDT, CREAM = C_TOP;   // the old names, now aliases of the four
  const GREY = new String(C_TOP), GREY_A = 0.55;   // labels: cold white at low alpha (a String object so rgba can tell it from C_TOP and scale its alpha)
  const LABEL = 10, VALUE = 12, HERO = 24;   // the three text sizes (sketch px): label, value, hero
  const QUIET = 0.42, NORMAL = 0.75, BRIGHT = 0.95;   // the three alphas: quiet (structure), normal, bright (live values)
  const HAIR = 1, STRONG = 1.5;   // the two stroke widths
  const LBL = () => ts > s + 1e-6 ? 9 : LABEL;   // the small-label size: LABEL, or 9 where the text has grown past its anchor (a small screen) so the packed rows still clear
  const PI = Math.PI, STRUCT = QUIET, RAIL = 796, TOP = 772, XL = 776, XR = 1224, FL = 959, HB0 = 584;
  const BAR_B = 58.7;
  const HXL = 26, HYL = 826;   // SKETCH v16: the hero readout's left (cap A's text x) / baseline; the bay is open again (no outer edge, no scale)
  const WSTEPS = [1, 1.25, 1.5, 1.75];
  let wsv = WSTEPS.indexOf(+Util.read(localStorage, Util.KEYS.HUD_WING)) >= 0 ? +Util.read(localStorage, Util.KEYS.HUD_WING) : 1, wk = wsv, hov = -1;   // wing scale: the stored step, and the drawn one (the largest step <= it that fits this screen)
  let cv = null, c = null, W = 0, H = 0, dpr = 1, s = 1, sB = 1, ts = 1, barB = BAR_B;
  let stat = null, ph = "d", D = null, LF = null, RF = null, dirty = false, lastSpan = null, lastLog = null, beadSig = "", lay = "s", cvF = null, cF = null, lastSlow = -1e9, fN = null, fB = [], fE = {};
  let painted = false;   // true once a frame has painted since mount
  let rec = null, recB = [], recSig = "[]";   // SKETCH rec-a: the record row's state (setRec), its clickable boxes and their rounded signature
  let probe = false;   // true only while report() repaints the live layer to record text boxes
  let txS = [], txD = [], shS = [], shD = [], spanLine = null;   // every drawn text with its screen box (static kept, live per frame), and the span line's screen extent, for report().textMin / textHits / paint
  let rbS = [], rbD = [], busEnd = null;   // right-wing text boxes (static, live) and the bus rail / split row end x, for report().right.boxes
  let lbS = [], lbD = [], ext = {};   // left-wing text boxes (static kept, live per frame) and drawn extents, for report().left.boxes
  let blk = 0, bxS = [], bxD = [];   // label boxes per block (static layer kept, live layer cleared each frame) for the collision pass

  /* ---------- the one data object ---------- */
  function rng(seed) { let q = seed >>> 0; return () => { q = (q * 1664525 + 1013904223) >>> 0; return q / 4294967296; }; }
  function sampleData() {
    const r = rng(7), spectrum = Array.from({ length: 32 }, (_, i) => 0.18 + 0.5 * r() * (0.6 + 0.4 * Math.sin(i * 0.7)));
    const r5 = rng(9), speed = Array.from({ length: 90 }, (_, i) => 0.012 + 0.063 * Math.pow(i / 89, 0.7) + 0.004 * (r5() - 0.5));   // SKETCH v18: a ramp ending at the speed (buffer holds speed * 0.1)
    const P = x => (x - 789) / 428;
    /* hull stress sampled along the length, u from -0.52 to 1.04 in steps of 0.01 */
    const g = (u, m, sg, a) => a * Math.exp(-((u - m) * (u - m)) / (2 * sg * sg));
    const stress = Array.from({ length: 157 }, (_, i) => { const u = -0.52 + i * 0.01;
      return Math.max(0.04, 0.22 + g(u, -0.32, 0.06, 0.28) + g(u, -0.08, 0.11, 0.45) + g(u, 0.36, 0.05, 0.62) + g(u, 0.43, 0.035, 0.30) - 0.2 * Math.max(0, u - 0.8) / 0.34); });
    const unread = [850, 854, 1019, 1075, 1118, 1161, 1177].map(P), you = P(1028.5);
    const next = unread.reduce((b, p, i) => Math.abs(p - you) < Math.abs(unread[b] - you) ? i : b, 0);
    return {
      /* left wing */
      contacts: 2, near: "e 1,440", blips: [[0.62, -0.08], [-0.35, 0.22]], bid: ["kth-04", "vael-11"], more: [{ b: [0.12, -0.5], id: "orr-02" }, { b: [-0.2, -0.3], id: "ns-14" }, { b: [0.3, -0.7], id: "ns-33" }, { b: [-0.6, -0.4], id: "ns-60" }], sites: [{ d: 0.55, met: true }, { d: 0.8, met: false }, { d: -0.7, met: false }], ball: [0.62, -0.45], sweep: -0.5, beacons: [[-0.25, 0.05], [0.1, 0.05]],
      spectrum, bars: spectrum.slice(0, 28), peaks: spectrum.slice(0, 28).map(v => Math.min(1, v * 1.25)), voice: "mainland", envName: "nomic", strH: Array.from({ length: 50 }, (_, i) => 12 + 30 * Math.pow(i / 49, 1.5) + 5 * Math.sin(i * 0.8)),
      str: 16, floor: 5, speed, speedAt: 0.75, resNow: 0.08, dose: "1.13", g: "-0.40", gFlip: 0.56, hullT: "-38°", hullTv: -38,
      lat: 0.41, vert: 0.19, width: "±13°",
      lampsL: [["nomic", 0], ["chaos", 1], ["span", 1], ["unfrm", 0], ["cntc", 1], ["bcn", 0], ["sig", 0],
               ["rad", 3], ["dbr", 0], ["shear", 0], ["flip", 2], ["rift", 0], ["curr", 0], ["well", 0]],
      /* right wing */
      volt: 28.1, cells: [3.52, 3.53, 3.51, 3.52, 3.47, 3.53, 3.52, 3.50], bus: 4.5,
      loads: [["drv", 0.8], ["thm", 1.5], ["lsp", 1.5], ["gnc", 0.7]], cabin: 21.4, cabSet: 21.0,
      fuel: 0.72, left: "2:00 left", thrust: 0.34, hot: 0.8, hullInt: 98, fin: 93, p: "101.0", rh: "41", rhv: 0.41,
      o2: "20.88", co2: "615", o2v: 0.65, co2v: 0.38, stress,
      lampsR: [["drv 1", 1], ["drv 2", 1], ["drv 3", 0], ["drv 4", 0], ["ring", 0], ["fin t", 0], ["fin b", 0],
               ["bus", 0], ["cell", 1], ["cool", 0], ["lsp", 1], ["seal", 0], ["nav", 1], ["jnt", 2]],
      /* log [text, mark], oldest first, the newest is the last (the live line) */
      log: [["entering the void — chaos 1.00 · incoherent field detected", ">"], ["span ranged 120 AU · both ends unlit", ">"],
            ["gravity flips sign every 2.5s", "!"], ["beacon read · The Nephilim · 10 of 17", ">"],
            ["next signal: The Shattered · 9.0 AU west", ">"]], now: "now",
      /* span line: marks as 0..1 of the span */
      spanDist: 38,
      read: [807, 826, 839, 843, 847, 859, 909, 1152, 1170, 1216].map(P),
      unread, you, span: { next }
    };
  }

  /* ---------- drawing kit (sketch coordinates; the anchor transform scales them) ---------- */
  const rgba = (col, a) => `rgba(${col},${col === GREY ? a * GREY_A : a})`;
  let TA = 1, TE = 0, TF = 0;   // the block transform's scale and offset in device px (set where the transform is), so axis-aligned strokes and text origins can land on the device pixel grid
  const snapC = (d, n) => n % 2 ? Math.floor(d) + 0.5 : Math.round(d);   // a stroke's centre on the device grid for an n-px-wide stroke
  function line(x1, y1, x2, y2, col, a, w) {
    w = w || HAIR; c.lineCap = "butt";
    if ((x1 === x2 || y1 === y2) && w <= STRONG) {   // crisp ink: whole-pixel width, centre on the grid
      const n = Math.max(1, Math.round(w * TA)); w = n / TA;
      if (y1 === y2) { y1 = y2 = (snapC(TF + TA * y1, n) - TF) / TA; } else { x1 = x2 = (snapC(TE + TA * x1, n) - TE) / TA; }
    }
    c.strokeStyle = rgba(col || GOLD, a == null ? STRUCT : a); c.lineWidth = w;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  }
  function fadeLine(x1, y1, x2, y2, col, a, ends) {   // a straight line whose alpha runs 0 to its own over 12 units at the named end(s): "a" = the (x1, y1) end, "b" = the (x2, y2) end, "ab" = both; static layer only
    const L = Math.hypot(x2 - x1, y2 - y1), f = Math.min(12 / L, 0.5), g = c.createLinearGradient(x1, y1, x2, y2), ca = rgba(col, a), c0 = rgba(col, 0);
    if (y1 === y2) { const n = Math.max(1, Math.round(HAIR * TA)); y1 = y2 = (snapC(TF + TA * y1, n) - TF) / TA; }
    const A = ends.indexOf("a") >= 0, B = ends.indexOf("b") >= 0;
    g.addColorStop(0, A ? c0 : ca); if (A) g.addColorStop(f, ca); if (B) g.addColorStop(1 - f, ca); g.addColorStop(1, B ? c0 : ca);
    c.lineCap = "butt"; c.strokeStyle = g; c.lineWidth = HAIR;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  }
  function inl(P, col) {   // SKETCH r4b: a hairline 4 units inside the wing along the path P (the wing is on the left of travel's normal (-dy, dx)), mitred at the bends, fading out at both ends; static layer only
    const N = P.length - 1, D = [], A = [];
    for (let i = 0; i < N; i++) { const dx = P[i + 1][0] - P[i][0], dy = P[i + 1][1] - P[i][1], l = Math.hypot(dx, dy); D.push([dx, dy]); A.push([P[i][0] - dy / l * 4, P[i][1] + dx / l * 4]); }
    const Q = [A[0]];
    for (let j = 1; j < N; j++) { const r = D[j - 1], s = D[j], k = r[0] * s[1] - r[1] * s[0];
      if (Math.abs(k) < 1e-6) { Q.push([A[j][0], A[j][1]]); continue; }
      const t = ((A[j][0] - A[j - 1][0]) * s[1] - (A[j][1] - A[j - 1][1]) * s[0]) / k; Q.push([A[j - 1][0] + r[0] * t, A[j - 1][1] + r[1] * t]); }
    Q.push([A[N - 1][0] + D[N - 1][0], A[N - 1][1] + D[N - 1][1]]);
    for (let i = 0; i < N; i++) fadeLine(Q[i][0], Q[i][1], Q[i + 1][0], Q[i + 1][1], col, QUIET, N === 1 ? "ab" : i === 0 ? "a" : i === N - 1 ? "b" : "");
  }
  function poly(pts, col, a, w, close, bevel) {
    c.strokeStyle = rgba(col || GOLD, a == null ? STRUCT : a); c.lineWidth = w || HAIR; c.lineJoin = bevel ? "bevel" : "round"; c.lineCap = bevel ? "butt" : "round";
    c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
    if (close) c.closePath(); c.stroke();
  }
  function arc(cx, cy, r, a0, a1, col, a, w, dash) {
    c.strokeStyle = rgba(col || GOLD, a == null ? STRUCT : a); c.lineWidth = w || HAIR; c.lineJoin = c.lineCap = "round"; if (dash) c.setLineDash(dash);
    c.beginPath(); c.arc(cx, cy, r, a0, a1); c.stroke(); c.setLineDash([]);
  }
  function dot(x, y, r, col, a) { c.fillStyle = rgba(col || GOLD, a == null ? 1 : a); c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); }
  /* text-path caches (same pixels): widths by font + spacing + string, the header boxes, the newest log line's cut; all cleared by clearTx() on rebuildStat and when fonts load */
  const twC = new Map(); let hdrC = null, hxC = null; const nwC = new Map(); const cutC = new Map();
  const clearTx = () => { twC.clear(); nwC.clear(); hdrC = null; hxC = null; cutC.clear(); };
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", clearTx);
  const setF = (font, ls) => { if (c.font !== font) c.font = font; if (c.letterSpacing !== ls) c.letterSpacing = ls; };
  function tw(font, ls, str) {
    const key = font + "|" + ls + "|" + str, hit = twC.get(key); if (hit !== undefined) return hit;
    setF(font, ls); const w = c.measureText(str).width;
    if (twC.size > 2000) twC.clear(); twC.set(key, w); return w;
  }
  function text(str, x, y, o) {
    o = o || {}; const size = o.size || LABEL, k = ts / s;
    const fnt = `${o.weight || "500"} ${size * k}px "IBM Plex Mono", monospace`, lsp = ((o.ls != null ? o.ls : (size <= 11 ? 0.8 : 0.2)) * k) + "px";
    setF(fnt, lsp);
    c.textAlign = o.align || "left"; c.textBaseline = "alphabetic";
    { const tc = o.col || GREY, ta = o.a != null ? o.a : 0.78, ea = tc === GREY ? ta * GREY_A : ta; c.fillStyle = `rgba(${tc},${Math.min(1, Math.max(ea, tc === REDT ? 0.7 : 0.55))})`; }   // legibility floor: no text under 0.55 effective alpha, red under 0.70
    const tm = (ph === "s" || probe) ? c.measureText(str) : null, w = tm ? tm.width : tw(fnt, lsp, str), x0 = x, y0 = y;
    if (ts > s + 1e-6) {   /* text grew past its anchor: clear earlier labels in the same block (gap 3) */
      const fs = size * k, al = c.textAlign, ls = bxS[blk] || (bxS[blk] = []), ld = bxD[blk] || (bxD[blk] = []), all = ls.concat(ld);
      for (let pass = 0; pass < 4; pass++) { let moved = false;
        for (const b of all) {
          const l = al === "right" ? x - w : al === "center" ? x - w / 2 : x, r = l + w, t = y - 0.75 * fs, bt = y + 0.22 * fs;
          const ov = Math.min(bt, b.bt) - Math.max(t, b.t); if (ov <= 1.5 || l > b.r + 3 || r < b.l - 3) continue;
          if (Math.abs(y - b.y) < 2) { x += (l + r) / 2 >= (b.l + b.r) / 2 ? b.r + 3 - l : b.l - 3 - r; }
          else if (l < b.r && r > b.l) y += y > b.y ? ov : -ov;
          else continue;
          moved = true; }
        if (!moved) break; }
      const l = al === "right" ? x - w : al === "center" ? x - w / 2 : x;
      (ph === "s" ? ls : ld).push({ l, r: l + w, t: y - 0.75 * fs, bt: y + 0.22 * fs, y });
    }
    if (blk === 1) { const l = c.textAlign === "right" ? x - w : c.textAlign === "center" ? x - w / 2 : x; (ph === "s" ? lbS : lbD).push({ s: str, l, r: l + w, t: y - 0.75 * size, b: y + 0.22 * size }); }
    if (blk === 2) { const l = c.textAlign === "right" ? x - w : c.textAlign === "center" ? x - w / 2 : x; (ph === "s" ? rbS : rbD).push({ s: str, l, r: l + w, t: y - 0.75 * size, b: y + 0.22 * size }); }
    if (ph === "s" || probe) {   /* screen box (and the same box at the 2000 x 1009 layout, unshifted) for report(); static once per resize, live only while report() probes */
      const al = c.textAlign, tl = al === "right" ? x - w : al === "center" ? x - w / 2 : x, ka = tm.actualBoundingBoxAscent, kd = tm.actualBoundingBoxDescent,
        tb = scrBox(tl, y - ka, tl + w, y + kd), sl = (al === "right" ? x0 - w / k : al === "center" ? x0 - w / k / 2 : x0);
      (ph === "s" ? txS : txD).push({ s: str.slice(0, 24), sk: size, px: size * ts, blk, l: tb[0], t: tb[1], r: tb[2], b: tb[3], sl, sr: sl + w / k, st: y0 - ka / k, sb: y0 + kd / k });
    }
    c.fillText(str, (Math.round(TE + TA * x) - TE) / TA, (Math.round(TF + TA * y) - TF) / TA); return w;   // origin on a whole device pixel
  }
  /* a drawn shape's box (ship silhouette, chevrons) for report().textHits: text meeting it counts as a hit */
  const shape = (nm, l, t, r, b) => { if (ph === "s" || probe) { const q = scrBox(l, t, r, b); (ph === "s" ? shS : shD).push({ s: nm, l: q[0], t: q[1], r: q[2], b: q[3] }); } };
  /* a sketch-coordinate box to screen CSS px under the canvas's current transform */
  function scrBox(l, t, r, b) {
    const m = c.getTransform(), x1 = m.a * l + m.c * t + m.e, x2 = m.a * r + m.c * t + m.e, x3 = m.a * l + m.c * b + m.e, x4 = m.a * r + m.c * b + m.e,
      y1 = m.b * l + m.d * t + m.f, y2 = m.b * r + m.d * t + m.f, y3 = m.b * l + m.d * b + m.f, y4 = m.b * r + m.d * b + m.f;
    return [Math.min(x1, x2, x3, x4) / dpr, Math.min(y1, y2, y3, y4) / dpr, Math.max(x1, x2, x3, x4) / dpr, Math.max(y1, y2, y3, y4) / dpr];
  }
  function W_(str, size) {
    const k = ts / s;
    return tw(`500 ${size * k}px "IBM Plex Mono", monospace`, ((size <= 11 ? 0.8 : 0.2) * k) + "px", str);
  }
  const glow = (col, f) => { c.save(); c.shadowColor = rgba(col, 0.45); c.shadowBlur = 5 * s; const r = f(); c.restore(); return r; };
  const dash = (pat, f) => { c.save(); c.setLineDash(pat); f(); c.restore(); };
  const lab = (str, x, y, o) => text(str, x, y, Object.assign({ size: LABEL, col: GREY, a: NORMAL }, o));
  const mic = (str, x, y, o) => text(str, x, y, Object.assign({ size: LBL(), col: GREY, a: 0.85 }, o));
  const head = (str, x, y, o) => lab(str, x, y, Object.assign({ col: GREY, a: 0.7, size: LBL() }, o));
  const big = (str, x, y, col) => glow(col || C_MID, () => text(str, x, y, { size: HERO, col: col || C_MID, a: 1 }));
  const rad = d => d * PI / 180;
  const pol = (cx, cy, r, d) => [cx + Math.cos(rad(d)) * r, cy + Math.sin(rad(d)) * r];
  const rv = (nm, v, x, y, al) => { const wn = W_(nm, LBL()), wv = W_(v, 10), x0 = al === "right" ? x - wn - 4 - wv : x;
    mic(nm, x0, y, { a: 0.8 }); text(v, x0 + wn + 4, y, { size: 10, col: C_TOP, a: BRIGHT }); };
  const stat_ = f => { if (ph === "s") f(); };   // static linework only
  const dyn = f => { if (ph === "d" && lay === "s") f(); };     // values and lamps, the slow canvas (~20 Hz)
  const dynF = f => { if (ph === "d" && lay === "f") f(); };    // moving parts (sweep, traces, red edge), the fast canvas every frame
  const resF = v => Math.max(0, Math.min(1, (Math.log10(Math.max(v, 0.001)) + 3) / 3));

  /* polyline helpers */
  const len = P => P.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0);
  function at(P, d) {
    for (let i = 1; i < P.length; i++) { const x0 = P[i - 1][0], y0 = P[i - 1][1], x1 = P[i][0], y1 = P[i][1], L = Math.hypot(x1 - x0, y1 - y0);
      if (d <= L || i === P.length - 1) { const t = Math.max(0, Math.min(1, d / L)); return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, (x1 - x0) / L, (y1 - y0) / L]; } d -= L; }
  }
  const sub = (P, s0, s1) => { const pts = []; for (let d = s0; d < s1; d += 2) pts.push(at(P, d).slice(0, 2)); pts.push(at(P, s1).slice(0, 2)); return pts; };
  function tickAt(P, side, u, L, col, a) {
    const T = len(P), q = at(P, T * (1 - u)), x = q[0], y = q[1], nx = side * -q[3], ny = side * q[2];
    line(x + nx, y + ny, x + nx * (L + 1), y + ny * (L + 1), col || GOLD, a == null ? 0.5 : a); return [x, y, nx, ny];
  }
  function scaleLab(P, side, u, str, dy, col) {
    const T = len(P), q = at(P, T * (1 - u)), nx = side * -q[3], ny = side * q[2];
    mic(str, q[0] + nx * 17, q[1] + ny * 17 + (dy == null ? 4 : dy), { align: side > 0 ? "right" : "left", col: col || GOLD, a: NORMAL });
  }

  /* ---------- shared wing geometry ---------- */
  const LS = [[486, RAIL], [491, 820], [504, 890], [525, 937], [556, 950]];   // resonance slope (left), top -> foot
  const RS = LS.map(p => [2000 - p[0], p[1]]);                                  // fuel slope (right)
  const LEAN = 5.5, lean = (x, f) => x + LEAN * (0.5 - f);   // right wing boxes lean like the fuel slope: the top edge sits LEAN/2 right of the footprint, the foot LEAN/2 left (f: 0 top to 1 foot)
  const KS = 24 / 462, ycL = x => TOP + (x - 24) * KS, ycR = x => TOP + (1976 - x) * KS;
  const half = p => p.map(q => [q[0] + 0.5, q[1] + 0.5]);
  const resN = v => Math.min(resF(v), 1 - Math.hypot(LS[1][0] - LS[0][0], LS[1][1] - LS[0][1]) / len(LS));   // SKETCH v6: the nose starts at the slope's first vertex, so the corner and its grey drop stay visible above it

  /* a stepped rail segment: base (poly + ticks) static, lit window + marker dynamic. o.v / o.win / o.mark in 0..1 */
  function edge(x0, x1, yc, o) {
    const off = o.off || 0, y = x => yc(x) + off, X = t => x0 + (x1 - x0) * t, ec = o.col || GOLD;
    if (ph === "s") {
      if (o.band === true) {   // SKETCH rightwing-x: a plain band (bus, volts): one faint 2 unit fill along the rail, no feet, ticks or notches; its lit share is filled in the lay "f" branch
        c.fillStyle = rgba(ec, 0.2); c.beginPath(); c.moveTo(x0, y(x0)); c.lineTo(x1, y(x1)); c.lineTo(x1, y(x1) + 2); c.lineTo(x0, y(x0) + 2); c.closePath(); c.fill();   // SKETCH rightwing-x: the band
      } else if (o.band) {   // SKETCH rightwing-w: one filled band along the top and round the chamfer, its comfort span (o.band = [a, b] on 0..1) brighter, filled notches at the majors; no stroked rail, feet, drop or hairline
        const xc = x1 - 7, ye = y(x1), xa = X(o.band[0]), xb = Math.min(xc, X(o.band[1]));   // SKETCH rightwing-w: band geometry
        c.fillStyle = rgba(ec, 0.2); c.beginPath(); c.moveTo(x0, y(x0)); c.lineTo(xc, y(xc)); c.lineTo(x1, ye + 7); c.lineTo(x1 - 2.4, ye + 7); c.lineTo(xc - 0.8, y(xc) + 2); c.lineTo(x0, y(x0) + 2); c.closePath(); c.fill();   // SKETCH rightwing-w: the band
        c.fillStyle = rgba(ec, 0.25); c.beginPath(); c.moveTo(xa, y(xa)); c.lineTo(xb, y(xb)); c.lineTo(xb, y(xb) + 2); c.lineTo(xa, y(xa) + 2); c.closePath(); c.fill();   // SKETCH rightwing-w: the comfort span
        c.fillStyle = rgba(ec, 0.45); for (let i = 0; i < o.n; i += o.maj) { const x = Math.round(X(i / o.n)); c.fillRect(x - 0.75, y(x) + 2, 1.5, 3); }   // SKETCH rightwing-w: notches at the majors
      } else if (o.cham) {   // SKETCH r4b: the outer end (o.cham "L" = left end, "R" = right end): a 7 unit chamfer, then a drop of 17 more that fades out, with the inner hairline following both
        const xc = o.cham === "L" ? x0 + 7 : x1 - 7, xe = o.cham === "L" ? x0 : x1, ye = y(xe), top = [xc, y(xc)], cor = [xe, ye + 7], end = [xe, ye + 24];
        if (o.cham === "L") poly([cor, top, [x1, y(x1)]].concat(o.noR ? [] : [[x1, y(x1) + 7]]), ec, STRUCT + 0.08, 1, false, true); else poly((o.noL ? [] : [[x0, y(x0) + 7]]).concat([[x0, y(x0)], top, cor]), ec, STRUCT + 0.08, 1, false, true);
        fadeLine(cor[0], cor[1], end[0], end[1], ec, STRUCT + 0.08, "b");
        const tp = [cor[0] + (top[0] - cor[0]) * 0.4, cor[1] + (top[1] - cor[1]) * 0.4];   // SKETCH r4b fix: the hairline stops round the chamfer, 2 units under the needle's travel and the scale's ticks, and never runs along the rail
        inl(o.cham === "L" ? [[xe, ye + 24], cor, tp] : [tp, cor, [xe, ye + 24]], ec);
      } else
      poly([[x0, y(x0) + (o.join === "L" || o.noEnd || o.noL ? 0 : o.cap ? 12 : 7)], [x0, y(x0)], [x1, y(x1)], [x1, y(x1) + (o.join === "R" || o.noEnd || o.noR ? 0 : o.cap ? 12 : 7)]], ec, STRUCT + 0.08);   // SKETCH v7: o.cap = the end ticks drop 12 px
      if (!o.band) for (let i = 0; i <= o.n; i++) { const x = Math.round(X(i / o.n)) + 0.5, M = i % o.maj === 0, m2 = o.mid && i % o.mid === 0, yy = y(x);   // SKETCH rightwing-w: no ticks on a band
        line(x, yy + 1.5, x, yy + (M ? 6 : m2 ? 4 : 2.5) + 0.5, o.tick || ec, M ? 0.45 : m2 ? 0.28 : 0.16); }
    } else if (lay === "f") {
      if (o.loc) {   // SKETCH v19c: the locator tape: ± bracket round the nearest beacon, filled diamond on it, hollow diamond on the second
        const dm = (xc, fill) => { const yc2 = y(xc) - 5.0; c.beginPath(); c.moveTo(xc, yc2 - 3.0); c.lineTo(xc + 3.0, yc2); c.lineTo(xc, yc2 + 3.0); c.lineTo(xc - 3.0, yc2); c.closePath();   // SKETCH v69e: half-size 3.0, centre 0.5 px lower   SKETCH v69f: closePath restored
          if (fill) { c.fillStyle = rgba(C_TOP, BRIGHT); c.fill(); }   // SKETCH v73a: the locked contact is C_TOP
           c.strokeStyle = rgba(o.loc[1], BRIGHT); c.lineWidth = HAIR; c.stroke(); };
        const xa = X(o.win[0]), xb = X(o.win[1]); 
        glow(o.loc[0], () => line(xa, y(xa), xb, y(xb), o.loc[0], BRIGHT, STRONG));
        dm(X(o.mark), true); if (o.pip != null) dm(X(o.pip), false); return y; }
      const ab = o.win || [0, o.v];
      if (o.band === true) glow(ec, () => { const xa = X(ab[0]), xb = X(ab[1]); c.fillStyle = rgba(ec, BRIGHT); c.beginPath(); c.moveTo(xa, y(xa)); c.lineTo(xb, y(xb)); c.lineTo(xb, y(xb) + 2); c.lineTo(xa, y(xa) + 2); c.closePath(); c.fill(); });   // SKETCH rightwing-x: the lit share as a bright fill of the band's shape
      else glow(ec, () => line(X(ab[0]), y(X(ab[0])), X(ab[1]), y(X(ab[1])), ec, BRIGHT, STRONG));   // SKETCH rightwing-x: the cabin keeps its stroke
      if (o.pip != null) { const xp = X(o.pip), yp = y(xp); line(xp, yp - 1, xp, yp - 5, GREY, 0.7, STRONG); }
      const xm = X(o.mark), ym = y(xm);
      glow(C_TOP, () => poly([[xm - 4, ym - (o.hc || 6)], [xm, ym - 1.5], [xm + 4, ym - (o.hc || 6)]], C_TOP, BRIGHT, STRONG));
    }
    return y;
  }
  /* a reading riding on a segment: parts [text, "m"|"n"], baseline 9 px above the edge */
  function rd(parts, x, yc, off, align, vc) {
    const ws = parts.map(p => W_(p[0], LBL())), tw = ws.reduce((a, b) => a + b, 0) + 4 * (parts.length - 1);
    let px = align === "right" ? x - tw : x; const yb = Math.round(yc(x) + off - 9);
    parts.forEach((p, i) => { p[1] === "n" ? text(p[0], px, yb, { size: 10, col: vc || C_TOP, a: BRIGHT }) : mic(p[0], px, yb, { a: 0.8 }); px += ws[i] + 4; });
  }
  /* lamp: st 0 dark, 1 lit, 2 burst (ring + rays), 3 burst + red core */
  function lamp(x, y, str, st, shape, lc, tc, fl) {   // SKETCH rightwing-w: fl = unlit is a dim dot
    const gx = x + 5, gy = y, r = shape === "d" ? 5.2 : 4.4, on = st > 0, red = st === 3, ty = gy + 3;
    const pth = () => { c.beginPath(); if (shape === "d") { c.moveTo(gx, gy - r); c.lineTo(gx + r, gy); c.lineTo(gx, gy + r); c.lineTo(gx - r, gy); c.closePath(); } else c.arc(gx, gy, r, 0, 2 * PI); };
    const g = (col, a, w) => { pth(); c.strokeStyle = rgba(col, a); c.lineWidth = w; c.lineJoin = "round"; c.stroke(); };
    const grown = ts > s + 1e-6;   // grown text: tag starts just past the glyph and drops the letter spacing so it clears the next lamp
    const tag = o => text(str, x + (grown ? 14 : 16), ty, Object.assign({ size: grown ? 8 : LABEL, col: GREY, a: 0.5 }, grown ? { ls: 0 } : {}, o));
    if (!on && fl) { dot(gx, gy, 3.4, lc, lc === C_HULL ? 0.55 : 0.42); tag({ col: C_TOP, a: 0.7 }); return; }   // SKETCH rightwing-w: unlit right lamps are dim filled dots
    if (!on) { g(lc === C_HULL ? C_HULL_GLOW : lc || GOLD, shape === "d" ? 0.17 : 0.5, 1); tag(shape === "d" ? { a: 0.28 } : { col: C_TOP, a: 0.7 }); return; }   // SKETCH r5b: unlit ring 0.5, unlit tag 0.7 (C_TOP, not GREY, so the 0.55 grey scale does not eat it)   // SKETCH v50: the diamond grid: unlit about half as bright
    const col = red ? RED : lc || CREAM, hi = red ? REDT : lc || CREAM;
    c.save(); c.shadowColor = rgba(hi, 0.8); c.shadowBlur = 8 * s; g(hi, 1, STRONG); c.restore();
    c.save(); c.shadowColor = rgba(hi, 0.7); c.shadowBlur = 6 * s; pth(); c.fillStyle = rgba(col, red ? 0.4 : shape === "d" ? 0.75 : 0.55); c.fill(); c.restore();
    dot(gx, gy, red ? 1.6 : 1.8, hi, 1);
    if (st >= 2) { const R1 = r + 2;
      c.save(); c.shadowColor = rgba(hi, 0.9); c.shadowBlur = 5 * s;
      arc(gx, gy, R1, 0, 2 * PI, hi, 1, STRONG);
      [45, 135, 225, 315].forEach(d => { const t = rad(d); line(gx + Math.cos(t) * (R1 + 1), gy + Math.sin(t) * (R1 + 1), gx + Math.cos(t) * (R1 + 3.5), gy + Math.sin(t) * (R1 + 3.5), hi, 1, STRONG); });
      c.restore(); }
    tag({ col: tc || CREAM, a: st >= 2 || shape === "d" ? 1 : BRIGHT });
  }
  function arcScale(cx, cy, r, a0, a1, st, maj, o) {
    const n = Math.round((a1 - a0) / st);
    for (let k = 0; k <= n; k++) { const d = a0 + k * st, M = k % maj === 0, m2 = o.mid && k % o.mid === 0, L = M ? o.LM : m2 ? 4 : 2;
      const p0 = pol(cx, cy, r, d), p1 = pol(cx, cy, r - L, d); line(p0[0], p0[1], p1[0], p1[1], o.col || GOLD, M ? o.aM : m2 ? 0.3 : 0.16); }
  }

  /* ======================= LEFT WING ======================= */
  const fanBox = {}, fb = (k, l, r, y, t, b) => { fanBox[k] = [l - 2, r + 2, (t == null ? y - 0.75 * LBL() : t) - 2, (b == null ? y + 0.22 * LBL() : b) + 2]; };   // glyph boxes [l, r, t, b] (2 px margin) of the text inside the half-disc, set when the slow layer paints; the fan strokes break around them
  let nearTop = 500, nearDm = 0;   // SKETCH v22b: the fan's outer range and the nearest distance, for the near bar
  const TXR = 352, RX = 320, RY = 946, SR = 81, FA0 = -140, FA1 = -40, DF = SR / 62, WB = [[128, 870], [255, 821]];   // the dial group sits down-left at 0.6 scale (dialF)
  const SH = 34, CX = 262.5, CY = 930, HR = 120, BX = 20 + SH, LRX = 128, LRY = 112;   // SKETCH v68a: height 104 -> 112 (outline y 818-930)   // SKETCH v67b: the locator's half-width and height
  const shp = f => { const o = []; for (let k = 0; k <= 10; k++) { const a = (-180 + 18 * k) * PI / 180; o.push([CX + Math.cos(a) * LRX * f, CY + Math.sin(a) * LRY * f]); } return o; };   // SKETCH v67b: the 10-sided half shape (half of a 20-gon, flat base on the foot line) at fraction f of the outline   // SKETCH v29: the whole sonar column moved right by SH
  ;   // SKETCH v28: column B moved right (rows +20, half-disc centre +23, R stays 76: R 80 touched the near row);   // SKETCH v24a: the sound half-disc: centre = the ship on the foot line, radius HR
  let ARCT = null; const arcR = y => { if (!ARCT) { ARCT = new Float32Array(114); for (let k = 0; k < 114; k++) ARCT[k] = fanX(818 + k, 1); } const f = Math.max(0, Math.min(112, y - 818)), k = f | 0; return ARCT[k] + (ARCT[k + 1] - ARCT[k]) * (f - k); }, arcL = y => 525 - arcR(y);   // SKETCH leftwing-g: the fan outline's right / left x at height y (818..930), from a table
  const fanX = (y, sd) => { const P = shp(1), h = sd < 0 ? P.slice(0, 6) : P.slice(5).reverse(); for (let k = 1; k < h.length; k++) if (y >= h[k][1]) { const q = h[k - 1], r = h[k]; return r[0] + (q[0] - r[0]) * (y - r[1]) / (q[1] - r[1]); } return h[h.length - 1][0]; };   // SKETCH leftwing-a: x of the fan's left (-1) or right (+1) outline at height y
  const dialF = f => {
    const a = TA, e = TE, g = TF;   // the snap vars follow the dial's scale about (RX, RY) and come back after
    TE = e + a * RX * (1 - DF); TF = g + a * RY * (1 - DF); TA = a * DF;
    c.save(); c.translate(RX, RY); c.scale(DF, DF); c.translate(-RX, -RY); f(); c.restore();
    TA = a; TE = e; TF = g;
  };
  const wbY = x => WB[0][1] + (x - WB[0][0]) * (WB[1][1] - WB[0][1]) / (WB[1][0] - WB[0][0]);
  const brgInt = b => Math.round(b) % 360;   // round first, then wrap: 359.5 and up reads 000
  const brgOf = b => ((Math.atan2(b[1], b[0]) * 180 / PI + 90) % 360 + 360) % 360;

  /* SKETCH v3 kit: top edge yT (H), one text rule `label value unit` (label/unit 10 GREY QUIET, value 12 CREAM NORMAL, one space apart) */
  const yT = x => ycL(x) - 6;
  const trip = (p, x, y, al, vs, cc, ls) => { vs = vs || VALUE; ls = ls || LABEL; const SP = W_(" ", ls), w = p.map((q, i) => W_(q, i % 2 === 1 ? vs : ls)), tw = w.reduce((a, b) => a + b, 0) + SP * (p.length - 1);
    let px = al === "right" ? x - tw : al === "center" ? x - tw / 2 : x; const l0 = px;
    p.forEach((q, i) => { text(q, px, y, i % 2 === 1 ? { size: vs, col: cc ? cc[1] : CREAM, a: cc && cc[2] != null ? cc[2] : NORMAL } : { size: ls, col: cc ? cc[0] : GREY, a: cc && cc[3] != null ? cc[3] : QUIET }); px += w[i] + SP; });
    return [l0, l0 + tw, y - 0.75 * vs, y + 0.22 * vs]; };   // SKETCH v12: vs = the value's size (default VALUE)   // the trip's box [l, r, t, b]
  /* nose text boxes [l, r, t, b]: the trip's box without drawing, and the boxes the 2nd readout and the bar label must keep clear of */
  let noseNB = []; const pkNB = [0, 0, 0, 0];
  const tripBox = (p, x, y, al) => { const SP = W_(" ", LABEL), tw = p.reduce((a, q, i) => a + W_(q, i === 1 ? VALUE : LABEL), 0) + SP * (p.length - 1), l0 = al === "right" ? x - tw : al === "center" ? x - tw / 2 : x;
    return [l0, l0 + tw, y - 0.75 * VALUE, y + 0.22 * VALUE]; };
  const nbHit = b => noseNB.some(o => Math.min(b[1], o[1]) - Math.max(b[0], o[0]) > -1 && Math.min(b[3], o[3]) - Math.max(b[2], o[2]) > -1)
    || (b[1] > 214 && b[0] < 486 && b[3] > ycL(Math.max(b[0], 214)) - 14 && b[2] < ycL(Math.min(b[1], 486)) + 2);   // the bearing tape's ticks run 14 px above to 2 px below its line
  function paintLeft() {
    const GOLD = C_TOP;   // the left wing senses the outside: its line-work is cold white (the nose resonance below names C_NOSE)
    /* SKETCH leftwing-q: the fewest lines, and only on the wing's outside, nothing inside it. The top edge is three separate edges (speed gold, compass blue, nose cap red), each ending in its own small corner, none touching another. On the wing's outer end two chamfered corners mark where the sound block and the lat block start. */
    const EY = 823.5;   // the one level under the speed caption, the sites row and the "2nd" row
    stat_(() => { const n = Math.max(1, Math.round(HAIR * TA)), sx = x => (snapC(TE + TA * x, n) - TE) / TA, sy = y => (snapC(TF + TA * y, n) - TF) / TA, a = STRUCT + 0.08;
      /* SKETCH leftwing-r: an outer-end corner in the speed edge's own corner language (edge() cham "L"): a 7 unit chamfer, a 17 unit drop that fades out, and a 26 unit arm along the block's top that fades out; the drop sits 6 left of the text column, as the speed edge's drop sits 6 left of its trace */
      const cnr = (x, y, col, a) => { const X = sx(x), Y = sy(y); poly([[X, Y + 7], [X + 7, Y], [X + 9, Y]], col, a, HAIR, false, true); fadeLine(X, Y + 7, X, Y + 24, col, a, "b"); fadeLine(X + 9, Y, X + 33, Y, col, a, "b"); };   // SKETCH leftwing-s: no inner hairline here (tried: 4 units in it sits 2 units off the labels and reads as a bar stuck to "voice" and "lat")
      cnr(24, EY, C_TOP, a + 0.14);   // outer end: the sound block starts here (cold white needs more alpha than gold to read as strong as the speed corner)
      /* SKETCH leftwing-z: no corner under "drift" (owner: the gold bottom-left corner does not belong); the lat / vert / drift block is set apart by the sound floor line above it and its gold numbers */
      poly([[404, yT(404) + 7], [404, yT(404)], [480, yT(480)]], C_NOSE, 0.9, STRONG, false, true); });   // top edge, third piece: the nose cap over the unread cells, its own corner 8 clear of the compass edge
    const footR = (pts, tEnd) => { const n = pts.length, k = pts[n - 1], p = pts[n - 2], dx = k[0] - p[0], dy = k[1] - p[1], l = Math.hypot(dx, dy), A = [k[0] - dx / l * 10, k[1] - dy / l * 10], B = [k[0] + 10, k[1]], r = pts.slice(0, n - 1); r.push(A);
      for (let i = 1; i <= 8; i++) { const t = tEnd * i / 8, u = 1 - t; r.push([u * u * A[0] + 2 * u * t * k[0] + t * t * B[0], u * u * A[1] + 2 * u * t * k[1] + t * t * B[1]]); } return r; };   // SKETCH v8: the last vertex becomes a quadratic curve with 10 px legs, drawn to tEnd
    const FT = len(LS), uR = resN(LF.resNow), b0 = api._forceBrg != null ? api._forceBrg : LF.blips[0] ? brgOf(LF.blips[0]) : LF.brg, b1 = LF.blips[1] ? brgOf(LF.blips[1]) : null;
    let redEnd = null;
    dynF(() => {   // SKETCH v32: the slope edge is the resonance meter: white all the way, red over it from the top for res x its length
      const E = footR(half(LS.concat([[HB0, FL]])), 1); poly(E, C_TOP, 0.6, STRONG);
      let rem = Math.min(1, Math.max(0, LF.resNow)) * len(E); const Er = E.slice().reverse(), R = [Er[0]];   // SKETCH v33: red rises from the foot
      const sT0 = at(LS, len(LS) * (1 - uR))[1] + 4, nR0 = Math.max(0, Math.floor((FL - sT0) / 15.5 + 1e-6)), PE0 = nR0 ? (FL - sT0) / nR0 : 13;   // SKETCH v48: one plate's height computed here (paintSig runs after this dyn, so LF.minPlate was unset)
      const yMin = LF.resNow > 0 ? FL - PE0 : 1e9;   // SKETCH v47: with a source the red is at least one plate tall (up to the lowest plate's top)
      for (let i = 1; i < Er.length && (rem > 0 || Er[i - 1][1] > yMin); i++) { const d = Math.hypot(Er[i][0] - Er[i - 1][0], Er[i][1] - Er[i - 1][1]), y0 = Er[i - 1][1], y1 = Er[i][1], uY = y0 <= yMin ? 0 : y1 <= yMin ? (y0 - yMin) / (y0 - y1) : 1, u = Math.min(1, Math.max(rem / d, uY)); R.push([Er[i - 1][0] + (Er[i][0] - Er[i - 1][0]) * u, Er[i - 1][1] + (Er[i][1] - Er[i - 1][1]) * u]); rem -= d; }
      if (R.length > 1) {   // SKETCH v40: the red reads at a glance: a soft glow, a 2.5 px brighter oxblood line, a white tick at the level
        poly(R, REDT, 0.16, 6.5); poly(R, REDT, 1, 2.5); LF.redPoly = R;   // SKETCH v63: kept so paintSig can redraw the line over the plate ends

        const q = R[R.length - 1], o = R[R.length - 2], dl = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1;
        redEnd = [q[0], q[1], (q[1] - o[1]) / dl, -(q[0] - o[0]) / dl]; } else redEnd = null;   // SKETCH r53: the one measurement: the nose marker sits where the red ends (x, y, normal toward the text side)
    });
    stat_(() => {
      line(HB0 + 10, FL + 0.5, XL - 4, FL + 0.5, GOLD, STRUCT); line(XL - 4, FL + 0.5, XL, FL + 9.5, GOLD, STRUCT);   // SKETCH r6b: a slanted end leaning as the slope foot does
    });
    /* SKETCH v19: no mirror of the right wing: the rise, rail, scale, marker and speed trace are gone; the speed reading is a compact gold movement block (rows 788 / 800 / 812, under cap A; drift and lat rows in paintDrift) */
    dyn(() => { const sT = Math.round(LF.speedAt * 100) + " %";   // SKETCH v70a: the speed reading sits above its rail like "cabin 21.4°" on the right (baseline 763 at x 24)   // SKETCH v54: the speed reading sits on its own piece clear of the size control, like "bus 3.6 kW" on the right
      rd([["speed", "m"], [sT, "n"]], 24, ycL, 0, "left", C_MID);
      /* SKETCH v70a: the speed history as a quiet cabin-style trace, 30-118 x 790-806: a 15-sample running mean on the history's own range, 2.0 dot at the newest point, base line 806.5, 7 ticks, hangers at 819 */
      const sh = LF.speed || [], sn = sh.length, T0 = 790, T1 = 806; line(30, 806.5, 118, 806.5, C_MID, 0.5, 1); for (let i = 0; i < 7; i++) line(30 + i * 88 / 6, 807, 30 + i * 88 / 6, 806 + (i % 3 ? 2.5 : 4), C_MID, i % 3 ? 0.35 : 0.65, 1);   /* SKETCH v72b: the cabin trace's ticks: major 4 / minor 2.5, alpha 0.45 / 0.2 */
      if (sn > 1) { const sm = sh.map((v, i) => { let a = 0, k = 0; for (let j = Math.max(0, i - 14); j <= i; j++) { a += sh[j]; k++; } return a / k; }), mn = Math.min(...sm), mx = Math.max(...sm), mean = sm.reduce((a, b) => a + b, 0) / sm.length, flat = mx - mn < 0.02, lo = flat ? mean - 0.01 : mn, hi = flat ? mean + 0.01 : Math.max(mx, lo + 0.02); c.strokeStyle = rgba(C_MID, 1); c.lineWidth = 1.3; c.beginPath();
        let ex = 0, ey = 0, yl = 1e9, yh = -1e9; sm.forEach((v, i) => { const x = 30 + i * 88 / (sn - 1), y = T1 - (v - lo) / (hi - lo) * (T1 - T0); i ? c.lineTo(x, y) : c.moveTo(x, y); ex = x; ey = y; yl = Math.min(yl, y); yh = Math.max(yh, y); }); c.stroke(); dot(ex, ey, 2.0, C_TOP, 0.9); }
      text("9 s", 30, 820, { size: LBL(), col: GREY, a: 0.8, align: "left" }); text("top 100", 118, 820, { size: LBL(), col: GREY, a: 0.8, align: "right" }); });
    stat_(() => { poly([[480, yT(480)], [486, yT(480) + 6], [486, RAIL]], C_TOP, 0.6, STRONG, false, true);   /* SKETCH leftwing-p: the cap line left of the chamfer is the nose box's red top (paintLeft's box lines) */
      inl([[480, yT(480)], [486, yT(480) + 6], [486.5, 796.5], [491.5, 820.5], [494.4, 836.2]], C_TOP);   // SKETCH r4b: the nose cap's inside corner is a bevelled chamfer with its inner hairline 4 units in, round the chamfer and down the slope side (the arm along the cap is dropped: under 6 units clear of the unread cells)
      const E = footR(half(LS.concat([[HB0, FL]])), 1); inl(E.slice(3).concat([[E[E.length - 1][0] + 40, E[E.length - 1][1]]]), C_TOP);   // SKETCH r4b: the slope foot's inner hairline hugs the bend and fades out along the floor
    });   // SKETCH v34: white like the slope edge, only the slope carries red   // SKETCH v9: red, same as the slope   // SKETCH v8: no left tick, a 6 px chamfer, the drop runs on into the slope   // SKETCH v7: cap C, the nose piece over the bar ids, ends in the v6 corner
    /* signal strength rail, bearing tape */
    /* the pointers run the full rail (95 = 95% along); the readings sit under the rail ends, clear of the pointer track */
    const dz = LF.dz, strD = dz ? dz.str * 8 : 0, strM = Math.max(0, Math.min(1, LF.str / 100)), strU = Math.max(0, Math.min(1, (LF.str + strD) / 100)), spM = Math.max(0, Math.min(1, LF.speedAt));   // the fill flickers, the pointer stays true
    const brgS = String(brgInt(b0)).padStart(3, "0"), brgM = b0 / 360, WD = parseFloat(String(LF.width).replace(/[^0-9.]/g, "")) || 0;
    /* SKETCH v66a: speed piece 24-120, own end feet */ const CL = 130, CR = 396, CW = CR - CL; edge(24, 120, ycL, { col: C_MID, cham: "L", off: 0, n: 20, maj: 5, v: spM, mark: spM, hc: 4.5 });   // SKETCH r5a: hc = a lower pointer chevron, 2+ units under the label's descender   // SKETCH v24c: cap A's ruler is the speed scale (lit to the speed, marker on it); the str tick is drawn below
    /* SKETCH v66a: compass piece 130-396, own end feet */ edge(CL, CR, ycL, { col: C_HULL, tick: C_HULL, loc: [C_HULL_GLOW, C_HULL_GLOW], off: -6, n: 24, maj: 6, mid: 3, win: [Math.max(0, brgM - WD / 360), Math.min(1, brgM + WD / 360)], mark: brgM, pip: b1 == null ? null : b1 / 360 });
    /* SKETCH leftwing-q: no joints, the speed edge, the compass edge and the nose cap are three separate edges with a gap between (was: a bevelled link 120 to 130, a cross-fade 396 to 410) */   // SKETCH r6a: the joints, speed to compass one bevelled link, compass to nose cap a cross-fade, no end ticks
    stat_(() => { const yR = x => ycL(x) - 13, yC = x => ycL(x) - 6;   // SKETCH v66a: the v65 join is gone, three separate pieces; was: one stepped top outline: the speed rail (high level) ends at 206, a 45 degree riser steps down to the compass level at 214, the compass line runs on through the tape to the nose cap at 410, no gaps
      });
    dyn(() => { { const xs = 24 + 96 * strM, ys = ycL(xs) - 0; /* SKETCH v66a: rail 24-120 */ line(xs, ys + 1, xs, ys + 5, C_TOP, BRIGHT, STRONG); /* SKETCH v67a: the pointer hangs under the line (above it was out of the box) */ }
      ext.str = [24 + 96 * spM - 4, 24 + 96 * spM + 4, 24, 120]; ext.brg = [CL + CW * brgM - 4, CL + CW * brgM + 4, CL, CR];
      const px = (x0, x1, m, off, dn) => { const x = x0 + (x1 - x0) * m, y = ycL(x) + off; return dn ? { l: x - 4, r: x + 4, t: y + 1.5, b: y + 6 } : { l: x - 4, r: x + 4, t: y - 6, b: y - 1.5 }; };   // SKETCH v67a: dn = the pointer hangs under its line
      if (blk === 1) { lbD.push(Object.assign({ s: "strptr" }, px(24, 120, spM, 0, true)), Object.assign({ s: "brgptr" }, px(CL, CR, brgM, -6)));
        if (LF.rep) LF.rep.strFrac = strM; } });
    const yL = x => ycL(x) + 2.5 + 0.72 * LBL();   // SKETCH r5a: the letters' tops sit 2 units under the ticks' ends (ycL + 0.5)
    dyn(() => ["n", "e", "s", "w", "n"].forEach((str, i) => { const x = CL + CW * i / 4, near = i === Math.round(brgM * 4); mic(str, x + (i === 4 ? -3 : 3), yL(x), near ? { align: i === 4 ? "right" : "left", col: C_TOP, a: 1 } : { align: i === 4 ? "right" : "left", a: 0.65 }); }));
    /* SKETCH v57: labelled boxes under the compass, in the right bus rail's box style: the contacts sorted by bearing, each run of one kind (id prefix ns / orr / vael / kth) is one box;
       widths follow the bearing span, a box under its label is pinned to the label (water-filling as the bus rail does) so the widths sum to the tape */
    dyn(() => { const T0 = CL, TW = CW, yb = x => ycL(x) - 6 + 20, Hh = 8, ids = ((LF.bid || []).length ? LF.bid : (LF.sig || []).filter(r => r.slot >= 0).sort((p, q) => q.s - p.s).map(r => r.id)).concat((LF.more || []).map(m => m.id));   // the nearest two blips carry the bid ids (a fixture without them: the strongest sig rows, same order)
      const cs = LF.blips.concat((LF.more || []).map(m => m.b)).map((b, i) => ({ k: String(ids[i] || "").replace(/-.*/, ""), a: brgOf(b) })).filter(o => o.k).sort((p, q) => p.a - q.a);
      const runs = []; cs.forEach(o => { const r = runs[runs.length - 1]; if (r && r.k === o.k) r.hi = o.a; else runs.push({ k: o.k, lo: o.a, hi: o.a }); });
      if (!runs.length) return;
      const mw = runs.map(r => W_(r.k, LBL()) + 5), sp = runs.map((r, i) => ((i + 1 < runs.length ? (r.hi + runs[i + 1].lo) / 2 : 360) - (i ? (runs[i - 1].hi + r.lo) / 2 : 0)) / 360 * TW);
      const pin = runs.map(() => false), ws = sp.slice();
      for (let p = 0; p < 5; p++) { let pf = 0, pk = 0, ch = false;
        runs.forEach((r, i) => { if (pin[i]) pf += mw[i]; else pk += sp[i]; });
        runs.forEach((r, i) => { if (pin[i]) return; ws[i] = (TW - pf) * sp[i] / pk; if (ws[i] < mw[i] - 1e-9) { pin[i] = true; ws[i] = mw[i]; ch = true; } });
        if (!ch) break; }
      const box = (xa, xb, a) => poly([[xa, yb(xa)], [xb, yb(xb)], [xb, yb(xb) + Hh], [xa, yb(xa) + Hh], [xa, yb(xa)]], C_HULL, a);
      let xc = T0; runs.forEach((r, i) => { const w = ws[i], xa = xc + 0.5, xb = xc + w - 1.5; box(xa, xb, 0.42); const xm = (xa + xb) / 2;
        mic(r.k, xm - W_(r.k, LBL()) / 2, Math.round(yb(xm) + 7), { a: 0.8 }); xc += w; }); });
    dyn(() => { const pad = Math.max(0, (12 - (214 - 204)) / 2);   // the two rail labels keep 12 px between them, each slid toward its own rail end
      const n0 = lbD.length;   // str label above its rail, brg label below its rail
      noseNB = [0, 1, 2, 3, 4].map(i => { const x = CL + CW * i / 4, w = W_(["n", "e", "s", "w", "n"][i], LBL()), l = x + (i === 4 ? -3 - w : 3), y = yL(x); return [l, l + w, y - 0.75 * LBL(), y + 0.22 * LBL()]; });
      const n1 = lbD.length;
      const LB = 11, VL = 14;   // SKETCH v20b: locator rows: labels 11 px, values 14 px
      let yR = Math.round(yT(220) + 38 - 6) + 14, SP = W_(" ", LB), sd = String(brgInt(b0)).padStart(3, "0"), wd = LF.width === "—" ? "" : LF.width;   // SKETCH v19c: one row under the tape "045 ±13°  ·  2nd 238", the range "1,440 m e" after it
      const bq = [[sd, 1]]; if (wd) bq.push([wd, 1]); if (b1 != null) { bq.push(["2nd", 0]); bq.push([String(brgInt(b1)).padStart(3, "0"), 1]); }   // SKETCH v66b: the bearing row ends at the compass piece's right end (396), 2nd beside it
      /* SKETCH v66c: the bearing row is two small right-aligned lines at 396, right of the locator's top arc: "045 +-13" then "2nd 238" (one line touched the arc / the vael box) */
      const VLr = 11, LBr = LBL();
      [[[["brg", 0]].concat(bq.filter((q, i) => i < (wd ? 2 : 1))), 767.5 /* SKETCH v69e: brg baseline 767.5 */], [bq.filter((q, i) => i >= (wd ? 2 : 1)), 821.5 /* SKETCH leftwing-p: 2.5 more up, so the nose's red line runs under it; SKETCH leftwing-k: 3 up, clear of the top plate id now drawn beside the fan */]].forEach(rw => { const qs = rw[0], y = rw[1]; if (!qs.length) return;   // SKETCH v69a: brg row up to baseline 768.5 (ink bottom 3.3 px over the compass marks), 2nd row down to 825 (top 4 px under the id boxes)
        const x0 = 394 - qs.reduce((a, q) => a + W_(q[0], q[1] ? VLr : LBr) + SP, -SP); let px = x0;
        qs.forEach(q => { text(q[0], px, y, q[1] ? { size: VLr, col: C_HULL_GLOW, a: BRIGHT } : { size: LBr, col: GREY, a: 1 }); px += W_(q[0], q[1] ? VLr : LBr) + SP; });
        noseNB.push([x0, px - SP, y - 0.75 * VLr, y + 0.22 * VLr]); });
      if (0) { const xp = 214 + 150 * b1 / 360, s2 = ["2nd", String(brgInt(b1)).padStart(3, "0")], y0 = Math.round(yT(xp) + 26);   // slid down to the first free y, or skipped
        for (let dy = 0; dy <= 30; dy++) { if (nbHit(tripBox(s2, xp, y0 + dy, "center"))) continue; noseNB.push(trip(s2, xp, y0 + dy, "center")); break; } }
      if (blk === 1 && LF.rep) LF.rep.lab = { str: lbD.slice(n0, n1), brg: lbD.slice(n1) }; });
    /* nose resonance on the slope: log axis */
    /* SKETCH v61: the log-axis ticks on the slope are gone; the res scale below carries one even minor set */
    const NUDGE1 = 8;
    stat_(() => {   // SKETCH v59: a res scale along the slope: 0, .50, 1.0 at the points the red reaches (foot up, res x length), ticks and numbers on the void side, cream
      const E = footR(half(LS.concat([[HB0, FL]])), 1), Er = E.slice().reverse(), LE = len(E);
      [[0, "0"], [0.5, ".50"], [1, "1.0"]].forEach(([v, s]) => { const q = at(Er, v * LE), ox = -q[3], oy = q[2];
        if (!(v === 1 && (1 - Math.min(1, Math.max(0, LF.resNow))) * LE <= 5.5 + 0.5)) line(q[0] - ox, q[1] - oy, q[0] + ox * 8, q[1] + oy * 8, CREAM, NORMAL);   // SKETCH v62: no 1.0 tick where the marker's box (+2 px) covers it
        const nd = v === 1 ? NUDGE1 : 0;   // SKETCH v61: "1.0" moves out along its tick so it clears the marker
        mic(s, q[0] + ox * (17 + nd), q[1] + oy * (17 + nd) + 4, { align: "left", col: CREAM, a: NORMAL }); });
      for (let m = 1; m <= 9; m++) { if (m === 5) continue; const q = at(Er, m / 10 * LE), ox = -q[3], oy = q[2]; line(q[0], q[1], q[0] + ox * 4, q[1] + oy * 4, CREAM, NORMAL); }   // SKETCH v61: a minor tick every 0.1 res, outer side, half the major's 8 px
    });
    dynF(() => {
      const rn = String(LF.resNow.toFixed(2));
      /* SKETCH v9: the slope is drawn red in full by the static layer, so no second red stroke here */
      /* SKETCH v8 blade edge: a dim hairline 3 px inside the slope, a notch every 12 px of slope length between the two */
      { const LL = LS.concat([[HB0, FL]]), d0 = FT * (1 - uR), d1 = len(LL) - 10, ip = d => { const q = at(LL, d); return [q[0] + q[3] * 4, q[1] - q[2] * 4]; }, inn = [];
        const dR = len(LL) - (LF.redPoly ? len(LF.redPoly) : 0), d2 = Math.min(d1, dR);   // SKETCH r5c: the hairline stops where the red overlay begins
        for (let d = d0; d < d2; d += 2) inn.push(ip(d)); if (d2 > d0) { inn.push(ip(d2)); poly(inn, GREY, 0.3); }
      }   // SKETCH v61: the notches on the plate side are gone (the scale's minor ticks replace them)
      if (!redEnd) return;
      const t = redEnd, x = t[0], y = t[1]; if (t[3] < 0.5) line(x + t[2], y + t[3], x + t[2] * 10, y + t[3] * 10, CREAM, BRIGHT);   // SKETCH r53: same tick as tickAt drew, now at the red's end; on the flat foot it would run into the lowest plate, so it is left out there
      { const nx = -t[2], ny = -t[3], x = t[0] + t[3] * 3, y = t[1] - t[2] * 3; c.fillStyle = rgba(GREY, 0.85); c.beginPath(); c.moveTo(x + nx * 8 + ny * 3.5, y + ny * 8 - nx * 3.5); c.lineTo(x + nx * 1.5, y + ny * 1.5); c.lineTo(x + nx * 8 - ny * 3.5, y + ny * 8 + nx * 3.5); c.closePath(); c.fill(); }   // SKETCH v62: the triangle sits 3 px down the slope, off the rail's bevel corner   // SKETCH v9: a solid 7 px chevron on the void side, tip into the slope   // SKETCH v8: a 6 px chevron on the void side, tip into the slope
      dot(x, y, 2.5, CREAM, 1);   // SKETCH v3 item 6: the ">" chevron is gone, the dot stays
    });
    /* the lobe's spectrum on the wedge base */
    stat_(() => { [].forEach((t, i, a) => { if (i % 2) return; const x0 = WB[0][0], y0 = WB[0][1], x1 = WB[1][0], y1 = WB[1][1], t1 = a[i + 1];
        line(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, x0 + (x1 - x0) * t1, y0 + (y1 - y0) * t1, GOLD, 0.24); }); });
    const FLR = LF.floor;
    if (0) dyn(() => {   // SKETCH v3: the old wedge spectrum, peak, floor, width and 2nd are off
      const x0 = 130, n = 21, st = 4.6, k = 2.6, TOPY = ts > s + 1e-6 ? 822 : 814, PK = 4;
      const lv = i => i === PK ? LF.str : 2.2 + 2.4 * LF.spectrum[(i * 7) % 32] + 10 * Math.exp(-Math.pow((i - PK) / 1.1, 2)) + 2.6 * Math.exp(-Math.pow((i - 12) / 1.0, 2));
      let pk;
      for (let i = 0; i < n; i++) { const x = Math.round(x0 + i * st) + 0.5, yb = wbY(x) - 3, v = lv(i), h = Math.min(v * k, yb - TOPY), up = v > FLR;
        if (i === PK) { glow(C_TOP, () => line(x, yb, x, yb - h, C_TOP, BRIGHT, STRONG)); pk = [x, yb - h]; }
        else line(x, yb, x, yb - h, GOLD, up ? 0.75 : 0.3, up ? STRONG : HAIR); }
      const xe = x0 + (n - 1) * st;
      dash([1, 3], () => line(x0 - 2, wbY(x0 - 2) - 3 - FLR * k, xe + 2, wbY(xe + 2) - 3 - FLR * k, GREY, 0.6));
      line(xe + 2, wbY(xe + 2) - 3 - FLR * k, xe + 5, wbY(xe + 5) - 3 - FLR * k, GREY, 0.6);   // hair leader from the floor line to its label
      mic("floor", xe + 6, wbY(xe + 6) - FLR * k, { a: 0.8 });
      glow(C_TOP, () => poly([[pk[0] - 4, pk[1] - 9], [pk[0], pk[1] - 4.5], [pk[0] + 4, pk[1] - 9]], C_TOP, BRIGHT, STRONG)); shape("chev:peak", pk[0] - 4, pk[1] - 9, pk[0] + 4, pk[1] - 4.5);
      rv("peak", String(LF.str), pk[0] + 8, pk[1] - 3, "left");
      /* the dial's small readings: lobe width and the second source, beside its contact count */
      rv("width", LF.width, 152, 948, "left");
      if (b1 != null) { const s2 = String(Math.round(b1)).padStart(3, "0"); rv("2nd", s2, 152, 960, "left"); mic("faint", 152 + W_("2nd", LBL()) + 4 + W_(s2, 10) + 6, 960, { a: 0.6 }); }
    });
    /* lamp bank: two rows of 7 */
        dyn(() => {   // the tag sits 14 right of the lamp's left edge
      const LL = LF.lampsL.filter(l => l[0] !== "rift");   // SKETCH v18b: "rift" can never light, so it is not drawn; the second row ends one lamp short
      /* SKETCH leftwing-o: both rows fill their box from the lat block to "outside": the row of 7 on a 63 pitch, the row of 6 on a 74.6 pitch, so both start at 141 and end at 548 */
      LL.forEach((l, i) => { const own = /^(nomic|chaos|unfrm|shear|flip|well)$/.test(l[0]) ? REDT : /^(cntc|bcn|sig|span)$/.test(l[0]) ? C_HULL_GLOW : C_TOP;   // SKETCH v73a: a lit lamp and its tag take the owner's hue (red nose, blue tech, white human); unlit stay white
        lamp(i < 7 ? 141 + 63 * i : 141 + 74.6 * (i - 7), i < 7 ? 975 : 991, l[0], l[1], "o", l[1] > 0 ? own : GOLD, l[1] > 0 ? own : undefined); }); });
    /* SKETCH v21a: the sound instrument is a fan (sector), apex low at (RX,RY) = the ship, opening up toward the locator tape. Left side -100.5 deg runs parallel to the nose slope, the flat side +3 deg parallel to the top edge (span 103.5 deg); the outer arc is the listening range SR; the sweep goes back and forth inside it; the 32 spectrum spikes and "str N" moved out (LF.spectrum, LF.str stay for the sound monitor) */
    /* SKETCH v21b: the sound monitor, bottom-left corner. Open frame: chamfered top-left, top line, right edge parallel to the nose slope (dx/dy 0.186) landing on the fan's left-side end (280, 931). Inside: the 28 signal bins as white bars on a baseline, the slow peak-hold ticks, "str N" over the peak bar, the nearest mark's voice (purple when a contact is the source), the live envelope, and 5 s of str along the bottom */
    const SM = { x0: 24, x1: 124, base: 920, hmax: 36, hy0: 923, hy1: 930 }; /* SKETCH v74a: column A ends at 124; the sound block is 12 px higher (chart 868-932) */ /* SKETCH v70a: framed chart 24-130 x 880-944 with a head row; SKETCH v66c: the sound monitor in 24-130 x 850-940 */   // SKETCH v35: from the wing's left edge down to the diamond rows   // SKETCH v26: column A under the pad row: x 26-200, y 858-950
    stat_(() => { /* SKETCH v26: no frame, no dividers: columns are separated by spacing only */
     /* SKETCH leftwing-l: the chart has no frame (top line, chamfer and left side gone: frame strokes are wasted ink); the skyline stands on its base line alone and is 6 taller */ line(SM.x0, SM.base, arcL(SM.base) - 3, SM.base, GOLD, 0.3, 1);   /* SKETCH leftwing-i: the box's top and the bins' base run on to the fan's arc */   // SKETCH r7b review: the bins keep their own base at 920 (on the 930 foot the 5 s str trace, y 923-930, ran through them)   // SKETCH r6b: the box is open on the right, its top-left corner chamfered; its foot is the sonar's foot line (one line, gold cross-fading into hull)
      fadeLine(24, CY, CX - LRX + 12, CY, GOLD, 0.3, "b"); });   // SKETCH r7b: the gold fades out over the same 12 units the sonar's hull foot fades in   // SKETCH v70a: the frame (as the right's life boxes) and one base line; was two floor lines
    dyn(() => {
      const bars = LF.bars || [], pks = LF.peaks || [], n = bars.length || 1, X1 = arcL(SM.base) - 3, pitch = (X1 - SM.x0) / n, bw = pitch;   /* SKETCH leftwing-j: the bins touch, one skyline with no gaps */   // SKETCH leftwing-i: the bins spread over the whole floor up to the fan's arc (X1)
      const sS = String(LF.str), sX = Math.round(arcL(864)) - 9 - W_(sS, 13), LX = 30 /* SKETCH leftwing-t: the label column lines up with the speed caption "9 s" (30), 6 clear of the corner drops on 24; the chart, its base and the foot line stay on 24, under the drop */, VX = LX + W_("voice ", LBL()), eOut = true, HM = 50;   /* SKETCH leftwing-k: three rows, one label column (voice 836, env 848 beside the title, str 860: a 12 pitch, 16 under the speed label so the two blocks stay apart) with the words in one column at VX; the str row is label, its 5 s trace, then the lead number (13) on the arc at sX */   // SKETCH leftwing-i: "str N" hugs the arc under the title, env is out of the chart, so the bins get the chart's full height
      let pk = 0; bars.forEach((v, i) => { if (v > bars[pk]) pk = i; });
      const vm = Math.max(0.02, ...bars, ...pks), hh = (v, i) => Math.min(1, v / vm) * HM;   // SKETCH v21c: the tallest bin or hold fills the monitor up to the 'str' label, the rest scale with it
      const nb = !!LF.blips[0], sy = SM.base - Math.max(0, Math.min(1, LF.str / 100)) * HM;
      /* SKETCH leftwing-j: the str level has a body: a faint fill from the level line down to the base whose right side is the fan's arc; the bins are one flush skyline, the tall ones (the voice's partials) bright, in the voice's colour when a contact is the source */
      c.fillStyle = rgba(C_TOP, 0.09); c.beginPath(); c.moveTo(SM.x0 + 1, sy); for (let y = sy; y < SM.base; y += 4) c.lineTo(arcL(y) - 3, y); c.lineTo(arcL(SM.base) - 3, SM.base); c.lineTo(SM.x0 + 1, SM.base); c.closePath(); c.fill();
      [[0, C_TOP, 0.32], [0.6, nb ? C_HULL_GLOW : C_TOP, nb ? 0.85 : 0.7]].forEach(q => { const dr = () => { c.fillStyle = rgba(q[1], q[2]); c.beginPath(); bars.forEach((v, i) => { const h = Math.max(1, hh(v, i)); if (h >= q[0] * HM) c.rect(SM.x0 + i * pitch, SM.base - h, pitch, h); }); c.fill(); }; if (q[0] && nb) glow(C_HULL_GLOW, dr); else dr(); });   // SKETCH leftwing-k: a contact's partials glow in its colour, as its lit id does
      bars.forEach((v, i) => { const x = SM.x0 + i * pitch, bs = SM.base;
        const ph_ = hh(Math.max(v, pks[i] || 0), i), pyk = Math.max(eOut ? 867 : 884, bs - ph_ - 2); /* SKETCH v70a: no tick above 896 (3 px under the env label, bottom 893; the spec said 895, which leaves 2.2) */ line(x, pyk, x + bw, pyk, C_TOP, 0.85, 1); });
      const px = SM.x0 + pk * pitch + pitch / 2, pt_ = hh(Math.max(bars[pk] || 0, pks[pk] || 0), pk), sv = "str " + LF.str, sw = W_(sv, 11);
      line(SM.x0 + 1, sy, arcL(sy) - 3, sy, C_TOP, 0.85, 1); c.fillStyle = rgba(C_TOP, 0.95); c.beginPath(); c.arc(arcL(sy) - 3, sy, 1.8, 0, 2 * PI); c.fill();   // SKETCH leftwing-k: the level line ends in a dot on the arc, as the speed and lim traces end
      mic("str", LX, 860, { align: "left", a: 0.5 }); text(sS, sX, 860, { size: 13, col: C_TOP, a: BRIGHT, align: "left" });
      /* SKETCH leftwing-k: the block's own 5 s str history (LF.strH) runs between the label and the number: a hair trace ranged on its own swing (8 at least, so a steady level is a flat line mid-row), ending in a dot before the number */
      { const H = LF.strH || [], m = H.length, xa = VX, xz = sX - 8; if (m > 1 && xz - xa > 12) { const lo = Math.min(...H), hi = Math.max(...H), sp = Math.max(8, hi - lo), mid = (lo + hi) / 2, ty = v => 855.5 - (v - mid) / sp * 8; c.strokeStyle = rgba(C_TOP, 0.6); c.lineWidth = HAIR; c.beginPath(); H.forEach((v, i) => { const x = xa + (xz - xa) * i / (m - 1); if (i) c.lineTo(x, ty(v)); else c.moveTo(x, ty(v)); }); c.stroke(); c.fillStyle = rgba(C_TOP, 0.95); c.beginPath(); c.arc(xz, ty(H[m - 1]), 1.8, 0, 2 * PI); c.fill(); } }
      head("sound", Math.round(arcL(848)) - 5 - W_("sound", LBL()), 848, { a: 1, col: C_TOP });   // SKETCH r5a: "sound" is the title, "str" a dim label with a bright value, both on baseline 846   // SKETCH v70a: head row: "str N" left, "sound" right, baseline 858; the old "str N" over the chart is gone   // SKETCH v45: str is the sound monitor's peak strength: a thin white level line at str/100 of hmax from the base, "str N" at its right end
      const vc = LF.voice || "void";
      mic("voice", LX, 836, { align: "left", a: 0.5 }); text(vc, VX, 836, { size: LBL(), col: nb ? C_HULL_GLOW : C_TOP, a: nb ? 0.95 : BRIGHT, align: "left" });   // SKETCH v73b: "voice" is a grey label, its word the accent
      if (LF.envName) { mic("env", LX, 848, { align: "left", a: 0.5 }); text(LF.envName, VX, 848, { size: LBL(), col: /^(nomic|chaos)$/.test(LF.envName) ? REDT : C_TOP, a: 0.9, align: "left" }); }   // SKETCH leftwing-k: env is a row like voice (grey label, word in the column); nomic and chaos take the nose's red, as their lamps do   // SKETCH v70a: inside the frame's top-left corner (was 867, outside)   // SKETCH v66c: env under voice
      /* SKETCH leftwing-g: the foot strip shows where the sound sits in pitch: a centre tick and its spread */
      { let sm = 0, sc = 0; for (let i = 0; i < bars.length; i++) { sm += bars[i]; sc += i * bars[i]; }
        if (sm >= 0.05) { const cc = sc / sm; let vr = 0; for (let i = 0; i < bars.length; i++) vr += bars[i] * (i - cc) * (i - cc); const sd = Math.sqrt(vr / sm), xb = b => 24 + (b + 0.5) * pitch, xa = Math.max(24, xb(cc - sd)), xz = Math.min(X1, xb(cc + sd));
          c.strokeStyle = rgba(C_TOP, 0.45); c.lineWidth = HAIR; c.beginPath(); c.moveTo(xa, 926.5); c.lineTo(xz, 926.5); c.stroke(); c.fillStyle = rgba(C_TOP, 0.95); c.fillRect(xb(cc) - 1, 923, 2, 7); } }
    });
    /* SKETCH v24a: the half-disc. Centre = the ship on the foot line, radius HR = the outer range ring. x = east-west offset (east right), height = the north offset (LF blips are [east, south], so height = -b[1]); contacts south of the ship sit on the base with a small tick down. Sweep covers 180 deg (-PI = west, 0 = east) */
    stat_(() => { /* SKETCH leftwing-u: the fan's outer outline is gone (owner: clutter, serves no purpose); the foot line, its two end feet and the bearing ticks stay */ fadeLine(CX - LRX, CY, CX + LRX, CY, C_HULL, 0.5, "a"); line(CX - LRX + 0.5, CY - 5, CX - LRX + 0.5, CY, C_HULL, 0.75, 1); line(CX + LRX - 0.5, CY - 5, CX + LRX - 0.5, CY, C_HULL, 0.75, 1); dot(CX, CY, 1.6, C_HULL, 0.6);   // SKETCH r4a: the rim is the strongest line, the foot line next, the same small foot up on both ends   // SKETCH v67b: the hard-edged half shape (outline + base) and 11 ticks, one per 18 deg from W to E, 4 px out
      /* SKETCH leftwing-u: the 9 bearing ticks went with the rim: with no line to stand on they read as stray dashes (SKETCH v68a had them point in) */ });
    /* r55: the layout of every contact, once per frame (cached on LF). Side = west left / east right; elevation = the mark's own vertical place (oy: higher on screen = higher on the disc), 12 to 78 deg, fixed per contact; radius = an inner "here" ring (0.28 HR) + sqrt of the distance, so near ones spread; marks closer than 4 px are nudged apart along their arc */
    const cposAll = () => {
      if (LF._lay) return LF._lay;
      const D2R = PI / 180, items = LF.blips.map((b, i) => ({ b, oy: (LF.belev || [])[i] })).concat((LF.more || []).map(m => ({ b: m.b, oy: m.oy })));
      const out = items.map(it => { const b = it.b, east = b[0] >= 0, r = Math.min(1, Math.hypot(b[0], b[1])), el = it.oy == null ? Math.atan2(Math.max(0, -b[1]), Math.abs(b[0])) / D2R : 12 + 66 * (1 - Math.max(0, Math.min(1, it.oy)));
        return { east, rr: (0.16 + 0.62 * Math.sqrt(r)) * HR /* SKETCH leftwing-w: 0.16..0.78 of the shape (was ..0.94): with the rim gone the largest ring (0.86) is the fan's edge, so every in-range mark sits inside it */ /* SKETCH v67b: 0.16..0.94 of the shape (was 0.28..0.9) so the spread fills it */, el: Math.max(12, Math.min(78, el)), below: false }; });
      const put = (p, el) => { p.el = el; p.ang = p.east ? -el * D2R : -PI + el * D2R; p.x = CX + Math.cos(p.ang) * p.rr * LRX / HR; p.y = CY + Math.sin(p.ang) * p.rr * LRY / HR; };   // SKETCH v67b: stretched to the shape (LRX x LRY)
      const done = [];
      out.map((p, i) => i).sort((i, j) => out[i].rr - out[j].rr || i - j).forEach(i => { const p = out[i], base = p.el, st = 4.5 / p.rr / D2R;
        for (let k = 0; k < 40; k++) { put(p, Math.max(12, Math.min(78, base + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * st))); if (!done.some(q => Math.hypot(q.x - p.x, q.y - p.y) < 4)) break; }
        done.push(p); });
      return (LF._lay = out);
    };
    const cpos = (b, i) => cposAll()[i]; LF._cp = cposAll; const rk = b => { const r = Math.min(1, Math.hypot(b[0], b[1])); return r > 0.94 ? QUIET / BRIGHT + (1 - QUIET / BRIGHT) * (1 - r) / 0.06 : 1; };   // hc-p4: _cp lets the rim texts read the drawn blips; rk fades a blip into the rim (1 at r 0.94, QUIET/BRIGHT at 1.0)
    const inTx = (x, y, r) => Object.values(fanBox).some(q => x > q[0] - r && x < q[1] + r && y > q[2] - r && y < q[3] + r), glw = (x, y, r, col, f) => { if (inTx(x, y, r)) { c.save(); c.globalAlpha *= 0.45; f(); c.restore(); } else glow(col, f); };   // SKETCH r4a fix: a contact on a text box gets no glow and goes see-through, so the number reads (paintLeft scope: the sweep block and the contacts block both use it)
    dynF(() => {
      const sw = LF.sweep, TAU = 2 * PI, PUR = C_HULL_GLOW, b0 = LF.blips[0], f0 = -PI, f1 = 0;
      const sa = -PI / 2 + (PI / 2) * Math.sin(sw), dir = Math.cos(sw) >= 0 ? 1 : -1;   // the scan sweeps back and forth across the half-disc
      const pt = (r, a) => [CX + Math.cos(a) * r * LRX / HR, CY + Math.sin(a) * r * LRY / HR];   // SKETCH v67b: on the shape's stretch
      c.save(); c.beginPath(); shp(1).forEach((p, k) => k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.rect(168, 913, 94, 16); c.clip("evenodd");   // r9a: the readout sits on the base line, the sweep leaves that strip bare. SKETCH v67b: the sweep is clipped to the shape (restored after the purple spoke)
      { const N = 12, dA = (35 * PI / 180) / N; let a1 = Math.max(f0, Math.min(f1, sa)); for (let i = 0; i < N; i++) { const a2 = Math.max(f0, Math.min(f1, sa - dir * (i + 1) * dA)); if (a1 !== a2) { c.beginPath(); c.moveTo(CX, CY); c.lineTo(CX + Math.cos(a1) * LRX, CY + Math.sin(a1) * LRY); c.lineTo(CX + Math.cos(a2) * LRX, CY + Math.sin(a2) * LRY); c.closePath(); c.fillStyle = rgba(C_HULL_GLOW, 0.3 * Math.pow(1 - i / N, 1.4)); c.fill(); } a1 = a2; } }   // SKETCH r4a: the trail is a wedge fading to nothing over 35 deg (12 slices), not cut around the text boxes (a hole reads as a plate)
      { const hb = Object.values(fanBox); if (hb.length) { c.save(); c.beginPath(); hb.forEach(q => c.rect(q[0], q[2], q[1] - q[0], q[3] - q[2])); c.clip(); c.globalAlpha *= 0.45; line(CX, CY, CX + Math.cos(sa) * LRX, CY + Math.sin(sa) * LRY, C_HULL_GLOW, BRIGHT, STRONG); c.restore(); } }   // SKETCH r5b: over a text box the lead edge is dim (0.45, no glow), as the contacts are
      c.save(); { const hb = Object.values(fanBox); if (hb.length) { c.beginPath(); c.rect(0, 0, 600, 1100); hb.forEach(q => c.rect(q[0], q[2], q[1] - q[0], q[3] - q[2])); c.clip("evenodd"); } }   // the lead edge and spoke break around the label boxes
      glow(C_HULL_GLOW, () => line(CX, CY, CX + Math.cos(sa) * LRX, CY + Math.sin(sa) * LRY, C_HULL_GLOW, BRIGHT, STRONG));   // the one bright leading edge
      if (b0) { const q = pt(HR, cpos(b0, 0).ang); line(CX, CY, q[0], q[1], PUR, 0.22, 1); }   // faint purple spoke on the nearest source's bearing
      c.restore(); c.restore();   // SKETCH v67b
      LF.blips.forEach((b, i) => { const p = cpos(b, i), x = p.x, y = p.y, r = Math.min(0.94, Math.hypot(b[0], b[1])), ag = Math.abs(sa - p.ang), fade = Math.exp(-ag * 0.9), near = 1 - 0.6 * r, un = !!(LF.bun || [])[i], cl = un ? C_MID : (i ? GREY : PUR);   /* SKETCH leftwing-x: a target not archived yet is yellow (its diamond, flare and below tick); archived keeps its colour */
        if (ag < 0.5) { const k = 3.2 + 2.6 * near + 2; c.beginPath(); c.moveTo(x, y - k); c.lineTo(x + k, y); c.lineTo(x, y + k); c.lineTo(x - k, y); c.closePath(); c.strokeStyle = rgba(cl, 0.5 * (1 - ag / 0.5)); c.lineWidth = HAIR; c.stroke(); }   // SKETCH v68a: the flare is the diamond's own outline 2 px larger, fading (no circle)
        if (p.below) line(x, y, x, y + 4, cl, 0.8, 1);
        if (i) { }   // the 2nd is drawn as a hollow diamond by the content block
        else { const k = 3.2 + 2.6 * near, ch = Math.max(0, Math.min(1, (LF.rec && LF.rec.cv) || 0)), st = Math.floor(LF.sigT * 14), hs = n => { const h = Math.sin(st * 12.9898 + n * 78.233) * 43758.5453; return h - Math.floor(h); };   // SKETCH leftwing-a: the global chaos wobbles the found contact: it wanders up to 2 px, flickers, and a red jitter ring (size and jitter grow with chaos) rings it; at chaos 0 nothing changes
          const wx = x + (hs(1) - 0.5) * 4 * ch, wy = y + (hs(2) - 0.5) * 4 * ch, fl = ch > 0.02 && hs(3) < ch * 0.45 ? 0.35 : 1;
          if (ch > 0.02 && hs(6) >= 0.5 * ch) { c.lineWidth = 1.5; c.beginPath(); c.arc(x + (hs(4) - 0.5) * 12 * ch, y + (hs(5) - 0.5) * 12 * ch, 5 + 9 * ch, 0, 2 * PI); c.strokeStyle = rgba(REDT, 0.85); c.stroke();   // SKETCH leftwing-b: the ping ring: red, 1.5 px, radius 5 + 9 chaos, centre up to 6 px x chaos off the contact, dark on 0.5 x chaos of the steps, a fainter second ring above chaos 0.5
            if (ch > 0.5) { c.beginPath(); c.arc(x + (hs(7) - 0.5) * 12 * ch, y + (hs(8) - 0.5) * 12 * ch, 5 + 9 * ch, 0, 2 * PI); c.strokeStyle = rgba(REDT, 0.35); c.stroke(); } }
          c.beginPath(); c.moveTo(wx, wy - k); c.lineTo(wx + k, wy); c.lineTo(wx, wy + k); c.lineTo(wx - k, wy); c.closePath(); c.fillStyle = rgba(un ? C_MID : C_TOP, Math.min(1, 0.5 + 0.5 * fade) * rk(b) * fl); glw(wx, wy, k, un ? C_MID : C_TOP, () => c.fill()); } });
      if (LF.dz && LF.dz.radar) LF.dz.radar.forEach((r, j) => { const st = Math.floor(LF.sigT * r.pat[0] * 2), w = r.a * (0.15 + 0.85 * r.s), n = r.s > 0.5 ? 2 : 1;   // faint ghosts that hop at the pattern's rate
        for (let q = 0; q < n; q++) { const h = Math.sin(st * 12.9898 + q * 78.233 + j * 37.7) * 43758.5453, u = h - Math.floor(h), h2 = Math.sin(st * 4.1414 + q * 19.19 + j) * 24634.63, v = h2 - Math.floor(h2), rr = 8 + (0.78 * HR - 8) * u /* SKETCH leftwing-w: inside the largest ring, as the contacts */, an = -PI + v * PI;
          dot(CX + Math.cos(an) * rr * LRX / HR, CY + Math.sin(an) * rr * LRY / HR, 1.6, C_TOP, Math.min(0.6, 0.1 + 0.5 * w) * (0.6 + 0.4 * Math.sin(LF.sigT * r.pat[0] * 6))); } });
    });
    dyn(() => {   // range arcs (half circles) at nice distances, the outer one the smallest nice value that holds the nearest source; the 9 px labels sit on the base, right-aligned just inside each arc's east end
      const b0 = LF.blips[0], ru = b0 ? Math.hypot(b0[0], b0[1]) : 0, dm = parseFloat(String(String(LF.near).split(" ")[1] || "").replace(/,/g, "")), mpu = ru > 0.05 && dm > 0 ? dm / ru : 22000;
      let top = 500; [500, 1000, 2000, 5000, 10000, 20000].some(v => { top = v; return v >= (ru > 0.05 && dm > 0 ? dm : mpu * 0.5); }); nearTop = top; nearDm = dm > 0 ? dm : 0;
      c.save(); c.beginPath(); c.rect(0, 0, 600, 1100); Object.values(fanBox).forEach(q => c.rect(q[0], q[2], q[1] - q[0], q[3] - q[2])); c.clip("evenodd");   // SKETCH r4a: the rings break around every text in the disc
      [top / 4, top / 2, top].forEach((v, i) => poly(shp(Math.min(0.86, v / mpu)), C_HULL, i === 2 ? 0.3 : 0.22, 1, true)); c.restore();
      [top / 4, top / 2, top].forEach((v, i) => { const f = Math.min(0.86, v / mpu), lab = (v >= 1000 ? v / 1000 + "k" : String(v)) + (i === 2 ? " m" : ""), lr = LRX * f;   // SKETCH v67b: rings are the 10-sided shape at f, not arcs
        const prev = i ? LRX * Math.min(0.86, [top / 4, top / 2][i - 1] / mpu) : 8, w = W_(lab, LBL());   // the label needs 4 px before the next arc inward (the centre for the first), else it is dropped
        const nWE = LF.blips.concat((LF.more || []).map(m => m.b)).filter(b => b[0] < 0).length, nEE = LF.blips.length + (LF.more || []).length - nWE;   // SKETCH v69d: the W n / E n boxes (drawn in the shoulders block), a label within 4 px of one is dropped
        const wwe = W_("W " + nWE, LBL()), wee = W_("E " + nEE, LBL()), lL = CX + lr - 3 - w, lR = CX + lr - 3;
        const hitWE = lL - 6 < CX - LRX + 10 + wwe && lR + 6 > CX - LRX + 10 || lL - 6 < CX + LRX - 10 && lR + 6 > CX + LRX - 10 - wee;   // SKETCH r5b: the real W / E text boxes (left end CX-LRX+10, right end CX+LRX-10), 6 clear
        if (CX + lr - 3 - w >= CX + prev + 4 && !hitWE) { text(lab, CX + lr - 3, CY - 3, { size: LBL(), col: GREY, a: 0.7, align: "right" }); fb("r" + i, lL, lR, CY - 3); } else delete fanBox["r" + i]; });
      /* SKETCH v67b: the W / E labels (with their counts) are drawn by the shoulders block below, on the base ends inside the shape */
    });
    dynF(() => {   // SKETCH v24a: the half-disc's content, all from LF: ticks every 30 deg, the spread wedge, the other contacts, the sites, the unread chevron
      const PUR = C_HULL_GLOW, TAU = 2 * PI, pt = (r, a) => [CX + Math.cos(a) * r * LRX / HR, CY + Math.sin(a) * r * LRY / HR];   // SKETCH v67b: on the shape's stretch
      const b0 = LF.blips[0], wd = parseFloat(String(LF.width).replace(/[^0-9.]/g, "")) || 0;
      /* SKETCH v67b: the ticks are drawn with the outline (every 18 deg, pointing out) */
      if (b0 && wd > 0) { const t = cpos(b0, 0).ang, a0 = Math.max(-PI, t - rad(wd)), a1 = Math.min(0, t + rad(wd)); if (a1 > a0) { c.save(); c.beginPath(); shp(1).forEach((p, k) => k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.clip(); c.beginPath(); c.moveTo(CX, CY); for (let k = 0; k <= 8; k++) { const q = pt(HR, a0 + (a1 - a0) * k / 8); c.lineTo(q[0], q[1]); } c.closePath(); c.fillStyle = rgba(PUR, 0.1); c.fill(); c.restore(); } }   // SKETCH v67b: straight fan, clipped to the shape   // the nearest one's +- spread from the ship, the same number the tape prints
      const sw = LF.sweep, sa = -PI / 2 + (PI / 2) * Math.sin(sw);
      const all = LF.blips.map((b, i) => ({ b, id: (LF.bid || [])[i], i, un: !!(LF.bun || [])[i] })).concat((LF.more || []).map((m, j) => ({ b: m.b, id: m.id, i: 2 + j, un: !!m.un })));
      all.forEach(m => { const p = cpos(m.b, m.i), x = p.x, y = p.y, r = Math.min(0.94, Math.hypot(m.b[0], m.b[1])), ag = Math.abs(sa - p.ang), fade = Math.exp(-ag * 0.9), near = 1 - 0.6 * r;
        { const d = (sa - p.ang) * (Math.cos(sw) >= 0 ? 1 : -1), e = d >= 0 ? Math.exp(-d * 1.6) : Math.exp(d * 6); c.beginPath(); c.ellipse(CX, CY, p.rr * LRX / HR, p.rr * LRY / HR, 0, p.ang - 0.087, p.ang + 0.087); c.strokeStyle = rgba(m.i < 2 ? PUR : GREY, (0.2 + 0.7 * e) * rk(m.b)); c.lineWidth = HAIR; c.stroke(); }   // SKETCH r4a: each contact's own range arc (10 deg) flares as the sweep passes it and decays until the next pass
        if (m.i === 1) { const k = 3.2 + 2.6 * near; c.beginPath(); c.moveTo(x, y - k); c.lineTo(x + k, y); c.lineTo(x, y + k); c.lineTo(x - k, y); c.closePath(); c.strokeStyle = rgba(m.un ? C_MID : PUR, (0.5 + 0.5 * fade) * rk(m.b)); c.lineWidth = HAIR; c.stroke(); if (p.below) line(x, y + k, x, y + k + 4, m.un ? C_MID : PUR, 0.8, 1); }   // the 2nd is a hollow diamond, as on the tape
        else if (m.i > 1) { const cg = m.un ? C_MID : GREY; if (ag < 0.5) { const k = 1.2 + 2 * near + 2; c.beginPath(); c.moveTo(x, y - k); c.lineTo(x + k, y); c.lineTo(x, y + k); c.lineTo(x - k, y); c.closePath(); c.strokeStyle = rgba(cg, 0.4 * (1 - ag / 0.5)); c.lineWidth = HAIR; c.stroke(); } glw(x, y, 1.2 + 2 * near, cg, () => dot(x, y, 1.2 + 2 * near, cg, near * (0.25 + 0.65 * fade) * rk(m.b))); if (p.below) line(x, y, x, y + 4, cg, 0.6, 1); }
      });
      (LF.sites || []).forEach(s => { const x = CX + Math.max(-0.94, Math.min(0.94, s.d)) * HR, y = CY /* SKETCH leftwing-y: a site sits ON the base line (was 4 above it, where it ran into the W n / E n counts, whose baseline is CY - 6) */;   // a site is one-dimensional (east or west), so it sits on the base at its x; met = hollow, unvisited = filled
        /* SKETCH v67b: sites are small diamonds, on the shape's width */
        const xs = CX + Math.max(-0.94, Math.min(0.94, s.d)) * LRX, k = 3.2; c.beginPath(); c.moveTo(xs, y - k); c.lineTo(xs + k, y); c.lineTo(xs, y + k); c.lineTo(xs - k, y); c.closePath();
        if (s.met) { c.strokeStyle = rgba(C_HULL_GLOW, 0.9 * rk([s.d, 0])); c.lineWidth = HAIR; c.stroke(); } else { c.fillStyle = rgba(C_MID, 0.9 * rk([s.d, 0])); c.fill(); } });   /* SKETCH leftwing-x: a site not discovered yet is yellow */
      if (b0 && nearDm > 0) { const p0 = cpos(b0, 0), cc = nearDm.toLocaleString("en-US") + " m", tl = 394 - W_(cc, 11) /* SKETCH v69c: the value alone */;   // SKETCH v67b: the leader from the locked contact to the near text (right of the shape, 396 right edge, mid-height 833)
        { const kx = 137 /* SKETCH leftwing-x: the key sits in the letter of space left of the value (x 134 to 140, the value starts at 144); it was still placed for the old right-aligned value and floated by the nose's "chaos" word */, ky = 832 - 3.9 /* the value's baseline is 832: mid-height of its digits */;   // SKETCH v69e: no leader at all: a key diamond (half-size 3.0) 3.5 px left of the value (the locked contact's fill) is the only link to the filled diamond
          c.beginPath(); c.moveTo(kx, ky - 3.0); c.lineTo(kx + 3.0, ky); c.lineTo(kx, ky + 3.0); c.lineTo(kx - 3.0, ky); c.closePath(); c.fillStyle = rgba((LF.bun || [])[0] ? C_MID : C_TOP, BRIGHT); c.fill();   /* SKETCH leftwing-x: the key follows the locked contact, yellow while it is not archived */   // same colour and alpha as the locked contact's fill on the tape (o.loc[1], BRIGHT)
          LF.leader = null;
          } } else LF.leader = null;
      /* SKETCH v68a: the unread-pull chevron at E is deleted */
    });
    dyn(() => {   // SKETCH v26: the shoulders above the arc: contacts in range per side (west / east of the ship), purple, with a bar of n
      const PUR = C_HULL_GLOW, all = LF.blips.concat((LF.more || []).map(m => m.b)), nW = all.filter(b => b[0] < 0).length, nE = all.length - nW;
      /* SKETCH v63: E text and bar 4 px left (right end 418; the id column starts at 423) */
      /* SKETCH v67b: W n / E n sit on the base ends inside the shape (text on the foot, bar just above it) */
      [["W", nW, CX - LRX + 4, "left"], ["E", nE, CX + LRX - 6, "right"]].forEach(q => { const t = q[0] + " " + q[1], w = W_(t, LBL()), bw = Math.min(6, q[1]) * 3, bx = q[3] === "left" ? q[2] : q[2] - bw;
        { const x0 = q[2] + (q[3] === "left" ? 6 : -6) - (q[3] === "left" ? 0 : w); text(q[0], x0, CY - 6, { size: LBL(), col: PUR, a: QUIET, align: "left" }); text(String(q[1]), x0 + w, CY - 6, { size: LBL(), col: PUR, a: 1, align: "right" }); }   // SKETCH r5b: the letter dim, the count full
        const tx = q[2] + (q[3] === "left" ? 6 : -6); fb(q[0], q[3] === "left" ? tx : tx - w, q[3] === "left" ? tx + w : tx, CY - 6); });   // SKETCH v68a: the 3 x 3 count squares are deleted
    });
    dynF(() => {   // SKETCH v67c: the signal strip under the foot line, W..E: summed per-contact strength by bearing, peak dot, "lim" on the limit line
      const SY0 = 938, SY1 = 959, SX0 = 134.5, SX1 = 390.5, LIM = 0.85, YL = 942, all = LF.blips.concat((LF.more || []).map(m => m.b)), amp = [];   // SKETCH v68b: the strip is 938-963 x 134.5-390.5, 25 px tall, the lim line at 942   // SKETCH v69a: strip 938-959 (21 px), lim line still 4 px under the top
      const lL = SX1 - W_("lim", 10), XE = lL - 2;   // "lim" is the dotted line's end cap, centred on it; the line stops 4 left of it, the trace 2
      line(SX0, SY1, SX1, SY1, C_HULL, 0.3, 1); dash([3, 3], () => line(SX0, YL, lL - 4, YL, C_HULL, 0.35, 1));
      text("lim", SX1, YL + 0.265 * 10, { size: 10, col: GREY, a: 0.55, align: "right" });   // SKETCH v68b: "lim" 10 px at the E end
      shape("sigstrip", SX0, SY0, XE, SY1);
      let pk = null;
      for (let x = SX0; x <= XE; x += 4) { let v = 0; all.forEach((b, i) => { const p = cpos(b, i); if (p) v += (1 - 0.6 * Math.min(1, Math.hypot(b[0], b[1]))) * Math.exp(-Math.pow((x - (CX + Math.cos(p.ang) * LRX)) / 14, 2)); });
        const y = SY1 - Math.min(1, v / LIM) * (SY1 - YL); amp.push([x, y]); if (!pk || y < pk[1]) pk = [x, y]; }   // SKETCH v68b: the trace spans the strip's height, the peak reaches the lim line
      if (pk && pk[1] < SY1 - 0.5) poly(amp, C_HULL, 0.8, 1);   // flat: the rule alone is the strip's baseline, not twice over
      if (pk && pk[1] < SY1 - 0.5) dot(pk[0], pk[1], 2, C_TOP, 1);
    });
    paintDrift();
    paintOutside();
    paintSig();
  }

  function paintDrift() {
    
    const GOLD = C_TOP;
    const cx = 113, cy = 840, r = 11, xg = 202, yr = 812, yb = 868, M = 46, yH = x => cy + (x - cx) * 0.052, xV = y => cx + (y - cy) * 0.2;   // SKETCH v12: lat rail 24-202 (cap A's width), vert rail centred on it   // SKETCH v3: cross at (110,848), lat on H, vert on V
    dynF(() => {
      const lat = LF.lat, vert = LF.vert;
      const mv = Math.hypot(lat, vert) * 5, mt = mv >= 9.95 ? "9.9+" : mv.toFixed(1);   // over the slot clamps to its max text
      const E = [], VR = 130, SX0 = Math.round(30 + W_("vert", LBL())) + 4 /* SKETCH leftwing-v: the lat and vert scales start 4 after "vert" (was after "drift", the longest, which left them 14 wide once the labels moved to 30); SKETCH leftwing-t: labels from 30, as the sound rows and "9 s" */, DX0 = Math.round(30 + W_("drift", LBL())) + 4 /* SKETCH leftwing-v: the drift row is a trace, not a scale: it starts 4 after its own label */, SX1 = VR - W_("+0.00", LBL()) - 4;   // SKETCH r8c: three fixed columns that grow with the text: labels from 24 (the longest, drift), the scales from SX0 (4 after it) to SX1, the values (label size) right-aligned at VR, left of the signature strip's rule (135), with 4 clear before them
      /* SKETCH v66c: the dotted pad is gone */
      { const hs = paintDrift.h || (paintDrift.h = { a: [], t: 0 }), now_ = performance.now() / 1000;   // SKETCH v29: the slip magnitude over the last 5 s as a continuous gold polyline, older fainter, the newest point a dot; the sketch's fake data wanders
        const smp = t => Math.min(1, Math.hypot(lat, vert) * (0.75 + 0.35 * Math.sin(t * 1.7) + 0.2 * Math.sin(t * 4.3 + 1)) / 0.6);
        if (!hs.a.length) for (let k = 49; k >= 0; k--) hs.a.push(smp(now_ - k * 0.1));
        if (now_ - hs.t >= 0.1) { hs.t = now_; hs.a.push(smp(now_)); if (hs.a.length > 50) hs.a.shift(); }
        /* SKETCH v70b: the 5 s trace sits on the drift row, 61-gx1 x 991-999 (bottom on the line's top side); SKETCH v70c: its right end comes from the longest value "9.9+ m" (4 px gap, 2 px dot radius), computed once */
        const gx0 = DX0 /* SKETCH v72a: 4 px after the label's right end */, gx1 = SX1 - 3, gy0 = 989, gy1 = 999;
        const hn = hs.a.length, tx = i => gx1 - (hn - 1 - i) * (gx1 - gx0) / 49, ty = i => gy1 - Math.max(0, Math.min(1, hs.a[i])) * (gy1 - gy0);   /* SKETCH v73a: absolute scale, 0 = no slip on the base line, band 989-999 */
        for (let i = 1; i < hn; i++) line(tx(i - 1), ty(i - 1), tx(i), ty(i), C_MID, 0.45 + 0.5 * i / hn, 1.3);
        dot(tx(hn - 1), ty(hn - 1), 2.0, C_MID, 1);
        }
      const sgn = v => (v >= 0 ? "+" : "−") + (Math.abs(v) >= 9.995 ? "9.9+" : Math.abs(v).toFixed(2));
      /* SKETCH v70b: lat / vert / drift as scale rows 20 px apart like the right's temp / p / rh: label, hair line 58-130 at +4.5, a +-1 scale (zero mark at 94, STRONG value tick), the value at the row's end */
      [["lat", lat, 956], ["vert", vert, 976], ["drift", null, 996]].forEach(k => { const nm = k[0], v = k[1], y = k[2];
        const lw = mic(nm, 30, y);   // SKETCH v73a: grey label   // SKETCH v72a2: drift has no unit
        const lx0 = v === null ? DX0 : SX0, lx1 = SX1, lz = (lx0 + lx1) / 2, lh = (lx1 - lx0) / 2 - 2.5;   // SKETCH r8b: the scale line stops short of the value column (wide enough for the longest claimed "+0.00") and starts after its label
        line(lx0, y + 4.5, lx1, y + 4.5, C_MID, 0.3); line(lx1 - 0.5, y + 2.5, lx1 - 0.5, y + 6.5, C_MID, 0.45);   /* SKETCH v74a: the line ends at 124 */   // SKETCH v72b: the end tick is a major (4 px, alpha 0.45)
        if (v === null) { text(mt, VR, y, { size: LBL(), col: C_MID, a: BRIGHT, align: "right" }); return; }
        line(lz, y + 2.5, lz, y + 6.5, C_MID, 0.45);   // SKETCH v72b: the zero mark is a major
        const x = lz + Math.max(-1, Math.min(1, v)) * lh;
        glow(C_MID, () => line(x, y + 2.5, x, y + 6.5, C_TOP, BRIGHT, STRONG));
        text(sgn(v), VR, y, { size: LBL(), col: C_MID, a: BRIGHT, align: "right" }); });
      const sg = v => (v >= 0 ? "+" : "\u2212") + (Math.abs(v) >= 9.995 ? "9.9+" : Math.abs(v).toFixed(2));
      if (blk === 1 && LF.rep) LF.rep.drift = { raw: 0, hits: 0 };   // SKETCH v3: no readout hole, the clip cuts nothing (raw 0, hits 0)
      if (blk === 1 && LF.rep) LF.rep.driftTxt = { main: mt, lat: sg(lat), vert: sg(vert) };
    });
  }

  /* outside row: rad, g, ext */
  /* nose panel, inside the outline between the dial block and the resonance slope: an alert block, a vibration plot along the nose's ruler (a few hundred seeded entries, the env.sig contacts as marks), and a stream of tiny records with a climbing total of ids (LF.sig rows come from leftNow) */
  const NSN = 220, nsX = new Float32Array(NSN), nsY = new Float32Array(NSN), nsL = new Uint8Array(NSN), NSC = 6, nsRows = new Array(18).fill(""), nsBase = [-1, -1, -1];
  let nsK = -1, nsSd = -1, nsTot = -1, nsTotS = "", nsKk = -1, nsFnt = "", nsLsp = "", nsRw = 0, nsAlId = "", nsAlV = -1, nsAlS = "";
  const NS_ALR = [[222, 858], [272, 858], [272, 918], [222, 918]], NS_GFX = [0, 0, 0, 0], NS_AL = [222, 272, 858, 918], NS_ST = [0, 0, 0, 0], NS_DIAL = [CX - LRX - 2, CX + LRX + 2, CY - LRY - 4, CY + 5];   // SKETCH v67b: the shape's box
  const nsH = (a, b, d) => { const h = Math.sin(a * 12.9898 + b * 78.233 + d * 37.719) * 43758.5453; return h - Math.floor(h); };
  const nsSeed = str => { let h = 7; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 9973; return h; };
  function paintSig() {   /* SKETCH v1: force bars off the slope, dotted threshold curve, two sail gauges */
    const rimGeo = () => {   // hc-p4: the rim marks (dynF) and their texts (dyn) share this: positions, the lift, and the drop within 4 px of a drawn blip
      const R = LF.rim, g = { sig: null, site: null, drop: [] }; if (!R) return g;
      const lay = LF._cp ? LF._cp() : [], near4 = (tx, ty, w) => lay.some(p => Math.hypot(Math.max(tx - p.x, p.x - (tx + w), 0), Math.max(ty - LBL() - p.y, p.y - ty, 0)) < 4);   // the text box (baseline ty) to a blip centre
      if (R.sig) { const q = R.sig, sd = q.dir === "east" ? 1 : -1, el = Math.max(12, Math.min(78, 12 + 66 * (1 - q.oy))) * PI / 180;
        g.sig = { n: q.n, x: CX + sd * Math.cos(el) * LRX * 0.86, y: CY - Math.sin(el) * LRY * 0.86, tx: CX + sd * Math.cos(el) * LRX * 0.68, ty: CY - Math.sin(el) * LRY * 0.68, /* SKETCH leftwing-w: the mark sits ON the largest ring (0.86, the rings' cap) instead of on the removed rim, where it floated; its text keeps its step inward (0.68, was 0.8) */ el: el * 180 / PI, sd, label: q.label }; }
      if (R.site) { const t = R.site, sd = t.east ? 1 : -1; g.site = { x: CX + sd * LRX, y: CY /* SKETCH leftwing-y: on the base line, as the sites in range */, met: t.met, tx: t.east ? 380.5 : 144.5, ty: 908, text: Math.round(t.dm / 1000) + "k m", east: t.east, sd }; }
      if (g.sig && g.site && g.sig.sd === g.site.sd && g.sig.el < 19) g.sig.ty = 896;   // SKETCH r5b: site text 911 -> 908 (6 clear of the E count), the lifted signal text 899 -> 896
      if (g.sig) { const w = W_(g.sig.label, LBL()), by = g.sig.ty + 3; if (near4(g.sig.tx - w / 2, by, w)) { g.drop.push("sig:" + g.sig.label); g.sig.hide = true; } }
      if (g.site) { const w = W_(g.site.text, LBL()); if (near4(g.site.east ? g.site.tx - w : g.site.tx, g.site.ty, w)) { g.drop.push("site:" + g.site.text); g.site.hide = true; } }
      return g;
    };
    dynF(() => {   // beyond-range rim marks (hc-p4): the nearest unread signal and the nearest gated site, each at or past radar range
      const G = rimGeo(), dia = (x, y, k, hol, col, al) => { col = col || C_HULL_GLOW; al = al || QUIET; c.beginPath(); c.moveTo(x, y - k); c.lineTo(x + k, y); c.lineTo(x, y + k); c.lineTo(x - k, y); c.closePath();
        if (hol) { c.strokeStyle = rgba(col, al); c.lineWidth = HAIR; c.stroke(); } else { c.fillStyle = rgba(col, al); c.fill(); } };
      if (G.sig) { const g = G.sig;
        /* SKETCH leftwing-x: the beyond-range signal is the nearest one not archived, so it is always yellow (NORMAL, so it reads as yellow and not brown) */ if (g.n === 0) dia(g.x, g.y, 4.3, false, C_MID, NORMAL); else if (g.n === 1) dia(g.x, g.y, 4.3, true, C_MID, NORMAL); else { c.beginPath(); c.arc(g.x, g.y, 2.1, 0, 2 * PI); c.fillStyle = rgba(C_MID, NORMAL); c.fill(); } }
      if (G.site) { if (G.site.met) dia(G.site.x, G.site.y, 3.2, true); else dia(G.site.x, G.site.y, 3.2, false, C_MID, NORMAL); if (!G.site.hide) { const q = G.site; line(q.x - q.sd * 2, q.y - 5, q.tx + q.sd * 3, q.ty + 1.5, C_HULL_GLOW, QUIET, HAIR); } }   // SKETCH r8b: a hairline leader seats the range text on its rim diamond
    });
    dyn(() => {   // the rim texts; one dropped for overlap is listed in report()
      const G = rimGeo(); if (LF.rep) LF.rep.rimDrop = G.drop;
      delete fanBox.sig; delete fanBox.site;
      const rimT = (str, xl, y, w) => { const k = str.indexOf(" "), o = { size: LBL(), col: C_HULL_GLOW, align: "left" }; if (k < 0) { text(str, xl, y, Object.assign(o, { a: 1 })); return; } text(str.slice(0, k), xl, y, Object.assign({}, o, { a: 1 })); text(str.slice(k + 1), xl + w, y, Object.assign({}, o, { a: NORMAL, align: "right" })); };   // SKETCH r5b: the value full, its unit dim   // SKETCH r7b: the unit one step up (NORMAL), still under the value
      if (G.sig && !G.sig.hide) { { const w = W_(G.sig.label, LBL()); rimT(G.sig.label, G.sig.tx - w / 2, G.sig.ty + 3, w); } const w = W_(G.sig.label, LBL()); fb("sig", G.sig.tx - w / 2, G.sig.tx + w / 2, G.sig.ty + 3); }
      if (G.site && !G.site.hide) { const w = W_(G.site.text, LBL()); rimT(G.site.text, G.site.east ? G.site.tx - w : G.site.tx, G.site.ty, w); fb("site", G.site.east ? G.site.tx - w : G.site.tx, G.site.east ? G.site.tx : G.site.tx + w, G.site.ty); }
    });
    dynF(() => {
      ext.dial = NS_DIAL;
      const P = C_TOP, SL = LS.concat([[HB0, FL]]), fs = LBL(), T = 0.6, N = 8, GAP = 4;
      const sx = y => { for (let i = 1; i < SL.length; i++) { const a = SL[i - 1], b = SL[i]; if (y <= b[1] || i === SL.length - 1) { const u = Math.max(0, Math.min(1, (y - a[1]) / (b[1] - a[1]))); return a[0] + (b[0] - a[0]) * u; } } return SL[0][0]; };
      const lr = (LF.sig || []).filter(r => r.slot >= 0).sort((a, b) => b.s - a.s).slice(0, 3), m = lr.length;
      const LOAD = lr.reduce((a, r) => a + (r.on ? r.s : 0), 0), CONT = lr.filter(r => r.on).length, IDS = LF.ids || 0, RES = LF.resNow;
      const kept = [{ s: "k:ruler+peak", l: 130, r: 255, t: 805, b: 872 }, { s: "k:drift", l: 25, r: 130, t: 795, b: 880 }, { s: "k:dialU", l: CX - LRX - 8, r: CX + LRX, t: CY - LRY - 8, b: CY - 24 }, { s: "k:dial", l: CX - LRX - 8, r: CX + LRX, t: CY - 24, b: CY + 5 }   /* SKETCH v67b: the shape's box */, { s: "k:lamps", l: 162, r: 474, t: 970, b: 994 }];
      /* bars: one thickness (BH) at a fixed pitch PT from the floor line up to 4 px under the resonance dot; the row count follows the dot and the top row fades in and out;
         the strongest contacts take the top rows, every other row is ambient resonance (resNow x its own wandering noise); every length eases */
      const XB = 362 + BX, LB = 55, XG = 0.8, LT = LB * T, PT = 13, dotY = at(LS, len(LS) * (1 - resN(RES)))[1], sT = dotY + 4, sB = FL;   // SKETCH v10: the cap meter and pulse trace sit under cap C; the first bar row starts 8 px under them (pushed down only as far as that needs)
      const now = performance.now() / 1000, st = paintSig.st || (paintSig.st = { L: [], t: now }), ke = 1 - Math.exp(-8 * Math.max(0, Math.min(0.1, now - st.t))); st.t = now;
      const nR = Math.max(0, Math.floor((sB - sT) / 15.5 + 1e-6)), PE = nR ? (sB - sT) / nR : PT, BH = PE,   // SKETCH r42: bar height = pitch, so the bars touch in one stepped block
            // SKETCH r40: one even pitch of about 16 px (15.5 min) from just under cap C to the foot (fewer rows, none squeezed)
          MINL = 18, fr = nR ? 1 : 0, bars = [], lbl = [], cd = [], rowsL = [];
      const aid = k => (nsH(k, 3, 5) < 0.5 ? "rs-" : "ns-") + String(1 + Math.floor(nsH(k, 7, 1) * 99)).padStart(2, "0");   // a fixed pseudo-id per ambient row slot
      const nz = k => { const ph = k * 2.399, p1 = 0.5 + (k * 0.37) % 1.5, p2 = 0.5 + (k * 0.61 + 0.4) % 1.5; return 0.5 + 0.5 * (0.6 * Math.sin(now * 6.2832 / p1 + ph) + 0.4 * Math.sin(now * 6.2832 / p2 + ph * 1.7)); };
      st.L.length = nR;
      const edge = (y0, y1) => { const p = [[sx(y0), y0]]; SL.forEach(v => { if (v[1] > y0 && v[1] < y1) p.push(v); }); p.push([sx(y1), y1]); return p; };
      const FA = 0.12;
      LF.minPlate = PE;   // SKETCH v47: one plate's height, read by the slope's red in paintLeft
      const DR = 1.3;   // SKETCH v63b: the plates meet the hard red's outer edge (2.5 px line, half = 1.25) and grow out of it, never under it.  SKETCH v63: DR = 0: the plates' right end follows the red's centre line exactly (no two points at one y with different x, so no sawtooth at the bend); was 6.  SKETCH v62: a plate's right end stops DR px (square to the slope / foot line) short of the red's centre: 0.5 shift + 1.25 stroke + glow, then 2 px clear
      const oe = (y0, y1) => { const sg = y => { for (let i = 1; i < SL.length; i++) if (y <= SL[i][1] || i === SL.length - 1) return i; }, off = i => DR * Math.hypot(SL[i][0] - SL[i - 1][0], SL[i][1] - SL[i - 1][1]) / (SL[i][1] - SL[i - 1][1]);
        const bS = i => (SL[i][0] - SL[i - 1][0]) / (SL[i][1] - SL[i - 1][1]);   // SKETCH v63b: at a knee the two pushed-in lines meet in ONE mitred point (no sawtooth)
        const p = [[sx(y0) - off(sg(y0)), y0]]; SL.forEach((v, i) => { if (i > 0 && v[1] > y0 && v[1] < y1) { if (i + 1 >= SL.length) { p.push([v[0] - off(i), v[1]]); return; } const d = Math.max(y0 - v[1], Math.min(y1 - v[1], (off(i) - off(i + 1)) / (bS(i) - bS(i + 1)))); p.push([v[0] + bS(i) * d - off(i), v[1] + d]); } }); p.push([sx(y1) - off(sg(y1)), y1]); return p; };   // SKETCH v62: the plates' right edge: the slope polyline pushed in square (two points at each knee), so the shallow foot segment gets a long horizontal step
      const GP = 2.45, CUT = 5.5, band = (y0, y1, col, xl) => { if (y1 <= y0) return; const e = oe(y0, y1); c.fillStyle = col; c.beginPath(); e.forEach((p, k) => k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
        c.lineTo(xl + CUT, y1); c.lineTo(xl, y0); c.closePath(); c.fill(); };   // SKETCH v8: the growing end leans like the slope
      let cand = null;
      const redY = (() => { const pts = half(LS.concat([[HB0, FL]])), n = pts.length, kk = pts[n - 1], pp = pts[n - 2], dx = kk[0] - pp[0], dy = kk[1] - pp[1], l = Math.hypot(dx, dy), A = [kk[0] - dx / l * 10, kk[1] - dy / l * 10], B = [kk[0] + 10, kk[1]], E = pts.slice(0, n - 1); E.push(A);
        for (let q = 1; q <= 8; q++) { const t = q / 8, u = 1 - t; E.push([u * u * A[0] + 2 * u * t * kk[0] + t * t * B[0], u * u * A[1] + 2 * u * t * kk[1] + t * t * B[1]]); }
        let rem = Math.min(1, Math.max(0, RES)) * len(E), yy = E[E.length - 1][1]; const Er = E.slice().reverse();
        for (let q = 1; q < Er.length && rem > 0; q++) { const d = Math.hypot(Er[q][0] - Er[q - 1][0], Er[q][1] - Er[q - 1][1]), u = Math.min(1, rem / d); yy = Er[q - 1][1] + (Er[q][1] - Er[q - 1][1]) * u; rem -= d; } return RES > 0 ? Math.min(yy, sB - PE) : yy; })();   // SKETCH v46: the y where the slope edge's red stops (same walk as the red in paintLeft)
      const nShow = RES > 0 ? Math.min(nR, Math.max(1, Math.floor((sB - redY) / PE + 1e-6))) : 0;   // SKETCH v46: the plates stack up from the foot inside the red only, strongest at the foot
      for (let k = nShow - 1; k >= 0; k--) { const i = k, yb = sB - k * PE, yt = yb - BH, con = i < m, f = con ? Math.min(1, lr[i].s) : 0, z = nz(k),
          tg = con ? MINL + (LB - MINL) * f * (1 + 0.1 * (z - 0.5)) : MINL + (LB - MINL) * Math.min(1, RES) * (0.2 + 0.8 * z);
        const L = st.L[k] = st.L[k] == null ? tg : st.L[k] + (tg - st.L[k]) * ke, vis = i === 0 ? fr * fr * (3 - 2 * fr) : 1, lit = con && XG + L > LT,
          xr = sx(yb) - XG;
        let xl = Math.min(sx(yt + BH / 2) - XG - LB, sx(yt) - XG - 0.5, xr - 0.5);
        xl = Math.max(xl, XB + 10 + (con ? W_(lr[i].id, 9) : W_(aid(k), 9)));   // SKETCH v31: the id lane: the labels stay right of X_B + 6, so a bar never starts under its own label
        noseNB.concat([pkNB]).forEach(o => { if (o[2] < yb + 1 && o[3] > yt - 1 && o[0] < xr && o[1] + 3 > xl) xl = Math.max(xl, o[1] + 3); });   // stop 3 px short of any text box the bar would cross
        const hid = xl >= xr - 1;
        const KNM = { "vael-11": "k", "kth-04": "u", "orr-02": "n" }, kindOf = (id, cl, k) => KNM[id] || (cl ? (/^(well|swell|hush|glint)$/.test(cl) ? "n" : /^(rift|shear|fault|flare|furnace)$/.test(cl) ? "k" : "u") : (h => h < 0.3 ? "n" : h < 0.7 ? "k" : "u")(nsH(k, 13, 2)));   // SKETCH r38: nomic / known incoherent / unknown incoherent (col-b variant B)
        const BLU = C_HULL, CRM = C_TOP, ROL = REDT /* SKETCH v63b: plate outline = the slope's hard red */, RFL = REDT, kd = kindOf(con ? lr[i].id : "", con ? lr[i].cls : "", k);
        const drawBar = (kk, xs, hug) => { kk = kk || kd; xs = xs == null ? xl : xs; const oo = oe(yt, yb), sr = oo[0][0], PAD = 0.2 * BH + 1;   // SKETCH leftwing-i: with hug (the first x the plate may reach, 5 right of its id) the core is the value over the whole stretch to the slope (floor 0.3) and the glass starts one fixed PAD left of it, on every plate
          const KC = { n: [ROL, RFL, CRM, 0.1, 0.8], k: [ROL, RFL, BLU, 0.1, 0.6], u: [ROL, RFL, REDT, 0.1, 1] /* SKETCH v64: the slope's hard red (was pink 240,138,132) */ }[kk], fr2 = Math.max(0, Math.min(1, (L - MINL) / (LB - MINL))), cl = hug == null ? Math.max(3, Math.min(sr - xs - 2, fr2 * (sr - xs))) : Math.max(3, (0.45 + 0.55 * Math.sqrt(fr2)) * (sr - hug - PAD), sr - hug - PAD - 16 /* SKETCH leftwing-m: on a long row (the nose's foot) the plate never stops more than 16 short of its id */) /* SKETCH leftwing-k: floor 0.45 (was 0.35), the quietest plate still covers half the way */ /* SKETCH leftwing-j: a root scale and a floor, so weak plates still fill most of the way to their ids */; if (hug != null) xs = Math.max(hug, sr - cl - PAD);   // SKETCH r43: glass plate: dark tint, bright core from the slope end (length = the value), 1 px outline (dashed for unknown) shared between touching bars
          band(yt, yb, rgba(KC[1], vis * KC[3]), xs); band(yt + 0.2 * BH, yb - 0.2 * BH, rgba(KC[2], vis * KC[4]), Math.max(xs + 1, sr - cl));
          c.save(); c.strokeStyle = rgba(KC[0], vis * 0.9); c.lineWidth = HAIR; if (kk === "u") c.setLineDash([3, 2]); c.beginPath(); c.moveTo(xs, yt); c.lineTo(sr, yt); oo.slice(1).forEach(p => c.lineTo(p[0], p[1])); c.lineTo(xs + CUT, yb); c.closePath(); c.stroke(); c.restore(); };
        const bar = { kd, s: "bar" + k, xl, xr: sx(yb) - XG, yt, h: BH, l: xl, r: sx(yb) - XG, t: yt, b: yb, L, lit, con }; bars.push(bar);
        rowsL.push({ kd, k, id: con ? lr[i].id : aid(k), xl, yt, con, lit, f, vis, hid, drawBar, bar, sl: sx(yt) - XG });
        if (con && vis > 0.5 && !(cand && cand.lit && !lit)) cand = { id: lr[i].id, f, xl, yt, lit }; }
      if (LF.redPoly && nShow > 0) poly(LF.redPoly, REDT, 1, STRONG);   // SKETCH v63: the plates now end on the red's centre line and paint after it: the red line on top so it reads continuous over them
      /* sails: leech from a straight diagonal (g 0) to a full round (g 1) */
      const sail = (T0, M, B, g) => { const k = 0.5523 * g; c.beginPath(); c.moveTo(T0[0], T0[1]); c.lineTo(B[0], B[1]);
        c.bezierCurveTo(B[0] + k * (M[0] - T0[0]), B[1] + k * (M[1] - T0[1]), M[0] + k * (B[0] - T0[0]), M[1] + k * (B[1] - T0[1]), M[0], M[1]); c.closePath();
        c.fillStyle = rgba(C_HULL, 0.3); c.fill(); c.strokeStyle = rgba(C_HULL, 0.55); c.lineWidth = HAIR; c.stroke(); };
      const seg = (x, by, parts) => { let xx = x; parts.forEach(p => { text(p[0], xx, by, { size: fs, col: P, a: p[1] ? 1 : 0.6 }); xx += W_(p[0] + " ", fs); }); };
      /* SKETCH v3 items 8-9: v2's quarter-round sail, mast on V (40 tall), foot on H (56 long, toward the nose), leech convex toward the nose, fills as v2; texts right-aligned 6 px left of the mast (at the text's mid-height) */
      const SB = [], SPT = [];
      const idf = 9, LABW = Math.max(W_("rs-00", idf), W_("ns-00", idf), W_("rs-00 1.00", fs)) + 1, lblL = y => Math.min(sx(y - 9), sx(y + 9)) - XG - LB * 1.05 - 4 - LABW;   // the id column's widest reach over the rows beside a point: the longest bar's left end, a 4 px gap, the widest label (id with value)
      const sail2 = (mx, my, nm, g, tx2, hh) => { hh = hh || 40;
        const geo = x => { const T0 = [x + 8, my + hh], M = [x, my], B = [x + 64, my + hh + 56 * 0.052], k = 0.5523 * g,
            Q = [B, [B[0] + k * (M[0] - T0[0]), B[1] + k * (M[1] - T0[1])], [M[0] + k * (B[0] - T0[0]), M[1] + k * (B[1] - T0[1])], M], pts = [T0];
          for (let j = 0; j <= 32; j++) { const t = j / 32, u = 1 - t; pts.push([0, 1].map(q => u * u * u * Q[0][q] + 3 * u * u * t * Q[1][q] + 3 * u * t * t * Q[2][q] + t * t * t * Q[3][q])); }
          return { T0, M, B, pts }; };
        mx += Math.min(...geo(mx).pts.map(p => lblL(p[1]) - 8 - p[0]));   // slide the sail toward the nose until its nearest point is 8 px clear of the id column
        const { T0, M, B, pts } = geo(mx); sail(T0, M, B, g);
        SPT.push({ s: nm, pts: pts.map(p => [+p[0].toFixed(2), +p[1].toFixed(2)]) }); const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
        SB.push({ s: nm, l: Math.min(...xs) - 0.5, r: Math.max(...xs) + 0.5, t: Math.min(...ys) - 0.5, b: Math.max(...ys) + 0.5 });
        tx2.forEach(q => { const xm = mx + (q[1] - 4.5 - my) * 0.2, bx = trip(q[0], TXR, q[1], "right"); SB.push({ s: nm + "text:" + q[0][0], l: bx[0], r: bx[1], t: bx[2], b: bx[3] }); }); };
      /* SKETCH v15c: load / contacts / near under the hero stack (rows 874 / 896 / 918, x = the hero's); load and contacts each end in one small bar (40 px at full, 6 px tall), 8 px after the value */
      const plB = (nm, x0, y0, room, f) => { const len = Math.max(8, Math.min(40, room - x0)), cl = Math.max(2, len * f), h = 7, sl = 0.2 * h, yt = y0 - 0.5, yb = yt + h;   // SKETCH v45: column B's glass plate (as the nose's): 1 px outline, tint 0.2, bright core = the value, ends slanted the mirrored way (it grows rightwards)
        const pg = (a, b) => { c.beginPath(); c.moveTo(x0 + sl, yt); c.lineTo(x0 + a + sl, yt); c.lineTo(x0 + a, yb); c.lineTo(x0, yb); c.closePath(); };
        pg(len); c.fillStyle = rgba(C_HULL, 0.2); c.fill(); const ci = 1.4; c.beginPath(); c.moveTo(x0 + sl + 1, yt + 1.4); c.lineTo(x0 + cl + sl - ci, yt + 1.4); c.lineTo(x0 + cl - ci, yb - 1.4); c.lineTo(x0 + 1, yb - 1.4); c.closePath(); c.fillStyle = rgba(C_HULL_GLOW, 0.85); c.fill();
        pg(len); c.strokeStyle = rgba(C_HULL_GLOW, 0.9); c.lineWidth = HAIR; c.stroke();
        SB.push({ s: nm, l: x0 - 0.5, r: x0 + len + sl + 0.5, t: yt - 0.5, b: yb + 0.5 }); };
      const rowB = (nm, y, p, f) => { const bx = trip(p, 216 + BX, y, "left", 14, [C_HULL, C_HULL_GLOW, 1, 0.75], 11); SB.push({ s: nm + "text", l: bx[0], r: bx[1], t: bx[2], b: bx[3] });
        plB(nm, bx[1] + 8, y - 6, XB - 4, f); };
      const RY = Math.round(yT(220) + 32) + 17.5 - 833.8 + 14;   // SKETCH v33: with unread gone the three rows close up under the bearing row (ring top 4 px under its box), same pitch
      /* SKETCH v66b: the blue rows are gone; their values sit on the locator: ring 1.85 on a ring inside it, "3 sites · 3 met" just above it, near at its top right */
      /* SKETCH v67b: the load ring is the 10-sided shape at LOAD/4 of the outline; its label sits on its top; the sites text sits on top of the outline */
      { const lf = Math.min(0.94, LOAD / 4), ryy = 925, rw = W_("ring", LBL()) + W_(" ", LBL()) + W_(LOAD.toFixed(2), 11), cpL = LF._cp ? LF._cp() : [];   // SKETCH r8b: the readout slides along the ring top off any contact mark, so its two words stay together
        const rcx = [-50, -42].map(o => CX + o).find(x0 => !cpL.some(q => q.x > x0 - rw / 2 - 7 && q.x < x0 + rw / 2 + 7 && q.y > ryy - 13 && q.y < ryy + 6)) || CX; const bx = trip(["ring", LOAD.toFixed(2)], rcx, ryy /* SKETCH v69e: never on the base */, "center", 11, [GREY, C_HULL_GLOW, 1, QUIET], LBL());   // SKETCH r5b: the value full, the word dim
        if (LOAD >= 0.02) { c.save(); c.beginPath(); c.rect(0, 0, 600, 1100); c.rect(bx[0] - 2, bx[2] - 2, bx[1] - bx[0] + 4, bx[3] - bx[2] + 4); c.clip("evenodd"); poly(shp(lf), C_HULL, 0.5, 1, true); c.restore(); } /* SKETCH r5b: the load ring breaks around its own text */ SB.push({ s: "ringText", l: bx[0], r: bx[1], t: bx[2], b: bx[3] }); fb("ring", bx[0], bx[1], 0, bx[2], bx[3]); }
      { const bx = trip(["sites", String(CONT), "· met", String(IDS)], 134, 818, "left", 11, [GREY, C_HULL_GLOW, NORMAL, BRIGHT], LBL()); SB.push({ s: "sitesText", l: bx[0], r: bx[1], t: bx[2], b: bx[3] }); }   // SKETCH v69a: baseline 816: top 4 px under the id boxes (was 814)
      { const nq = String(LF.near).split(" "), cc = [GREY, C_HULL_GLOW, NORMAL, BRIGHT];
        const vt = nearDm > 0 ? nearDm.toLocaleString("en-US") + " m" : null, b1 = vt ? (() => { const w1 = W_(vt, 11); text(vt, 144, 832, { size: 11, col: cc[1], a: cc[2] }); return [144, 144 + w1, 832 - 0.75 * 11, 832 + 0.22 * 11]; })() : null /* SKETCH leftwing-w: no "none" word: it could not line up with "sites" / "sound" on 134 (the voice word "mainland" ends near 138 on the row beside it), and the W n / E n counts already say when nothing is near; a distance still shows on 144 */; if (b1) SB.push({ s: "nearText", l: b1[0], r: b1[1], t: b1[2], b: b1[3] }); }
      /* one id label per bar row, right-aligned 4 px left of the bar's left end and centred on it: a contact shows its id (the lit, else the strongest, with its ".86" value, bright), an ambient row its fixed pseudo-id;
         never slid: the other things make room, and report() flags a label that meets other text or a sail */
      const ovl = (bx, o) => Math.min(bx[1], o.r) - Math.max(bx[0], o.l) > -1 && Math.min(bx[3], o.b) - Math.max(bx[2], o.t) > -1;
      const LWB = W_(RES.toFixed(2), HERO), LX0 = 474 - LWB, LVB = yT(474) + 10.5 + 5 + 0.75 * HERO   /* SKETCH v71b: the number sits under the seven unread cells (their lowest bottom is at the right end), as the right wing's "100 %" sits under its volts cells */;
      const nU = Math.min(7, spanNow().unread.length), UC = [0, 1, 2, 3, 4, 5, 6].map(i => { const xb = 474 - 9 * i, xa = xb - 6; return [xa, xb, yT(xa) + 4.5, yT(xb) + 10.5]; });   // SKETCH r5c: cells 2 units lower, clear of the cap line   // SKETCH v71b: 6 wide at pitch 9, inside the cap;  cell i (0 = next to the slope): [xa, xb, top at xa, bottom at xb]
      const UCB = { l: 413.5, r: 474.5, t: UC[6][2] - 0.5, b: UC[0][3] + 0.5 };
      const obsL = noseNB.map(o => ({ l: o[0], r: o[1], t: o[2], b: o[3] })).concat([{ l: pkNB[0], r: pkNB[1], t: pkNB[2], b: pkNB[3] }, { l: LX0, r: LX0 + LWB, t: LVB - 0.75 * HERO, b: LVB + 1 }, UCB], SB, kept);   // SKETCH v71a: the number's box ends 1 px under its baseline; the cells are one obstacle
      const taken = new Set(); let nxt = 0;   // SKETCH v34b: a label pushed lower pushes every label after it down one row too (order kept); labels pushed past the last row are dropped
      rowsL.forEach(r => { r.bar.xl = r.bar.l = r.bar.xr; });   // every bar starts hidden; the placed ones are restored below
      const used = new Set();   // SKETCH v35b: a label that does not fit the row it would take lets the next label try that row first (one swap), so no row beside the disc's "E n" stays empty
      const place = (r0, j) => { const r = rowsL[j];
        const isC = cand && r0.con && r0.yt === cand.yt, bright = isC && r0.lit,
          v = isC ? { s: r0.id + " " + (r0.f >= 1 ? "1.00" : r0.f.toFixed(2).slice(1)), fs } : { s: r0.id, fs };
        const al = (r0.con ? BRIGHT : 0.85) , by = (f2 => r.yt + BH / 2 + 0.265 * f2);
        const w = W_(v.s, v.fs), yy = by(v.fs), eX = (yy + 0.22 * v.fs > 879 && yy - 0.75 * v.fs < 894) ? CX + HR + 1 /* SKETCH v63: E n moved 4 px left, so the clamp follows (ids stay in one column, 5 px clear) */ : XB + 7, tx = r.hid ? r.sl - 3 : Math.max(r.xl - 4, eX + w, 423 + w /* SKETCH v67a: a row whose bar starts left of the others keeps the id column (left edge 423), so its id is not refused */), bx = [tx - w, tx, yy - 0.75 * v.fs, yy + 0.22 * v.fs], xi = r.yt < 930 ? Math.round(arcR(Math.min(930, r.yt + BH))) + 5 : 396;   // SKETCH leftwing-g: xi = the id's left edge beside the fan (396 clears the lim strip)   // SKETCH v34: per-row clamp: on rows level with the disc's "E n" label the id stays 3 px right of it
        if (r.hid || r.vis < 1 || obsL.concat(lbl).some(o => ovl(bx, o)) || nbHit(bx) || tx > r.sl - 3 || (!r.hid && r.bar.r - Math.max(r.xl, tx + 4) < MINL) || bx[0] < xi) return false;   // a row whose bar the slope already hides takes its label alone
        const dr0 = () => { const kc = !r0.con ? REDT : r0.kd === "n" ? C_TOP : r0.kd === "k" ? C_HULL_GLOW : REDT; if (isC) { const vs = v.s.slice(r0.id.length + 1); text(r0.id, xi, by(v.fs), { size: v.fs, col: kc, a: al }); text(vs, xi + W_(r0.id + " ", v.fs), by(v.fs), { size: v.fs, col: C_TOP, a: BRIGHT }); } else text(v.s, xi, by(v.fs), { size: v.fs, col: kc, a: al }); };   // SKETCH r43: real contacts bright, ambient one dim step, the value white   // SKETCH leftwing-g: the text hugs the fan (left-aligned at xi); the bar and the boxes stay as if it were at tx
        taken.add(j); nxt = j + 1; if (!r.hid) r.bar.xl = r.bar.l = Math.min(Math.max(r.xl, tx + 4), r.bar.r);   // a clamped label shortens its bar to start 4 px right of it
        if (!r.hid) { let xs = Math.min(r.bar.xl, xi + w + 5); obsL.forEach(o => { if (o.r + 3 > xs && o.r + 3 <= r.bar.xl && o.b > r.yt - 1 && o.t < r.yt + BH + 1) xs = o.r + 3; }); r.drawBar(r0.kd, null, xs); } /* SKETCH leftwing-i: the plate may reach 5 right of its id (3 past a text box lying in that stretch, the "2nd" bearing row); drawBar grows the whole bar, core and glass together, toward that point (r.bar.xl stays the flow's bookkeeping) */ if (bright) glow(P, dr0); else dr0();
        lbl.push({ s: "id:" + r0.id, l: bx[0], r: bx[1], t: bx[2], b: bx[3], ok: true }); return true; };
      rowsL.forEach((r0, ri) => { if (used.has(ri)) return;
        const j0 = Math.max(ri, nxt);
        for (let j = j0; j < rowsL.length; j++) { if (taken.has(j)) continue;   // SKETCH v34: a label that overlaps or is cut by the slope steps one row lower (with its bar) until it fits; past the last row it is dropped
          if (place(r0, j)) break;
          let q = ri + 1; while (used.has(q)) q++;
          if (q < rowsL.length && place(rowsL[q], j)) used.add(q); } });
      LF.plT = Math.min(...bars.filter(b => b.xl < b.xr - 1).map(b => b.t), ...lbl.filter(o => o.r > 398 && o.l < 491).map(o => o.t));   // hc3, hc5: the top of the plates actually drawn, bars and their id labels (Infinity if none), read by the field record
      if (blk === 1 && LF.rep) LF.rep.plT = isFinite(LF.plT) ? Math.round(LF.plT) : null;
      if (blk === 1 && LF.rep) LF.rep.bars = { dotY, sT, sB, rows: bars.map(b => ({ kd: b.kd, t: b.t, b: b.b, xl: b.xl, xr: b.xr, hid: b.xl >= b.xr - 1, L: b.L, con: b.con, lit: b.lit })), lab: lbl[0] || null, ids: lbl, sails: SB };
      /* SKETCH v10: cap info under cap C, following its slope: row 1 a 10-segment resonance meter (tiny label above its left end, the big value at its right end), row 2 the strongest contact's id and a live pulse trace from its pat; no boxes */
      { const g0 = lr[0], nr = [], yc = x => yT(x), X0 = 376 + SH, VS = 11, LS9 = 11, wv = W_(RES.toFixed(2), VS), X1 = 478 - wv - 5, n = 10, gp = 1, sw = (X1 - X0 - gp * (n - 1)) / n, fill = Math.min(1, Math.max(0, RES)) * n;
        const bx = (l, r, t, b) => nr.push({ l, r, t, b });
        const wb = LWB, vb = LVB;   // SKETCH v55: the one big lead number: the resonance at the right wing's "100 %" size, just inside the edge, "res" / "unread" under it as "fuel" / "full" are
        text(RES.toFixed(2), LX0, vb, { size: HERO, col: REDT /* SKETCH v64: the slope's red */, a: BRIGHT }); bx(LX0, LX0 + wb, vb - 0.75 * HERO, vb + 1);   // SKETCH v63: the digits sit on vb (no descenders): box bottom vb + 1, so it ends above the ledge (vb + 3) and the unread row
        /* SKETCH v71a: seven unread cells under the nose cap, as the right wing's volts cells (lit = unread, up to 7), and the count above the cap where the right shows its volts */
        UC.forEach(([xa, xb, ty, by_], i) => { const y = x => yT(x) + 4.5, on = i < nU;
          poly([[xa + 0.5, y(xa) + 6], [xa + 0.5, y(xa)], [xb + 0.5, y(xb)], [xb + 0.5, y(xb) + 6], [xa + 0.5, y(xa) + 6]], on ? CREAM : C_NOSE, on ? BRIGHT : 0.55);   // SKETCH v73b: unlit cells are nose red
          if (on) { c.fillStyle = rgba(REDT, 1); c.beginPath(); c.moveTo(xa + 1.5, y(xa + 1.5) + 1); c.lineTo(xb - 0.5, y(xb - 0.5) + 1); c.lineTo(xb - 0.5, y(xb - 0.5) + 5); c.lineTo(xa + 1.5, y(xa + 1.5) + 5); c.closePath(); c.fill(); } });   // the fill follows the sloped top
        bx(UCB.l, UCB.r, UCB.t, UCB.b);
        { const nt = String(nU), wn = W_(nt, 10), wu = W_("unread", LBL()), tw = wn + 4 + wu, yb = Math.round(yT(476) - 7), al = nU ? 1 : 0.5;
          text(nt, 474 - tw, yb, { size: 10, col: CREAM, a: BRIGHT * al }); mic("unread", 474 - tw + wn + 4, yb, { a: 0.8 * al });
          bx(474 - tw, 474, yb - 0.75 * 10, yb + 0.22 * 10); }
        const tb = bars[0], tr = rowsL[0], p = g0 ? g0.pat : null, per = p ? Math.max(0.2, p[0]) : 1;   // the pulse trace rides inside the top (strongest contact's) bar
        if (blk === 1 && LF.rep) LF.rep.nose = nr; }
    });
    /* the field record (hc3): chaos over unfrm, the last 30 s in the plate column, label left, live number right, one trace each scrolling toward the nose */
    { const x0 = 402, x1 = 487, yB = 925, yP = LF.plT == null ? yB : LF.plT - 2, h = Math.floor((yB - 833.5) / 2), PT = h + 3.5, ok = LF.rec && h >= 12 && yP > 842;   // fixed box at the calm foot (D40); hc5: a row draws whole or not at all, only while its bottom is above the plates' top (yP), and none when the plates reach the box top
      const rowOk = i => ok && (yP >= yB || 830 + i * PT + h <= yP);
      dynF(() => { if (ok) [LF.rec.c, LF.rec.u].forEach((buf, i) => { if (!rowOk(i)) return; const top = 830 + i * PT, bot = top + h, bh = bot - (top + 14), n = buf.length; let ex = 0, ey = 0;
        text(i ? "unfrm" : "chaos", Math.round(arcR(top + 11)) + 5, top + 9, { size: LBL(), col: GREY, a: 0.78 }); text(((i ? LF.rec.uv : LF.rec.cv) || 0).toFixed(2), x1, top + 9, { size: LBL(), col: REDT, a: 1, align: "right" });   // SKETCH r5c: values full red   // hc5: the texts ride the fast pass, which knows this frame's plates (the slow pass runs before them)
        c.strokeStyle = rgba(REDT, NORMAL); c.lineWidth = HAIR; c.beginPath();
        // SKETCH leftwing-g: one time scale 324..471 for both rows; a point draws only right of the fan's outline (+3), the pen lifts across the rest; a 6-cell level column with peak hold sits at x 477..487
        let br = true, pk = 0; const vp = []; buf.forEach((v, k) => { const x = 324 + k * 147 / (n - 1), q = Math.max(0, Math.min(1, v)), y = bot - q * bh; if (q > pk) pk = q; if (x < arcR(y) + 3) { br = true; vp.length = 0; return; } br ? c.moveTo(x, y) : c.lineTo(x, y); br = false; ex = x; ey = y; vp.push([x, y]); }); c.stroke(); if (ex) dot(ex, ey, 2.0, REDT, BRIGHT);
        /* SKETCH leftwing-l: the record has a body, as the plates' glass: a red tint from the trace down to the row's foot, its left side the fan's arc (the last unbroken run of the trace only) */
        if (vp.length > 1) { c.fillStyle = rgba(REDT, 0.18); c.beginPath(); vp.forEach((q, k) => k ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.lineTo(ex, bot); for (let y = bot; y > vp[0][1]; y -= 4) c.lineTo(arcR(y) + 3, y); c.closePath(); c.fill(); }
        const cv = Math.max(0, Math.min(1, (i ? LF.rec.uv : LF.rec.cv) || 0)), lv = Math.round(cv * 6), pj = Math.min(5, Math.floor(pk * 6));
        [0.55, 0.95, 0.14].forEach((al, s) => { c.fillStyle = rgba(REDT, al); c.beginPath(); for (let j = 0; j < 6; j++) if ((pk > 0.02 && j === pj ? 1 : j < lv ? 0 : 2) === s) c.rect(477, bot - 4 - j * 5.4, 10, 4); c.fill(); });
      }); });
    }
  }
  function paintOutside() {
    
    const GOLD = C_TOP;
    const yF = FL + 1, LY = 987, lv = (k, v, cx) => { mic(k, cx, LY, { align: "center" }); text(v, cx, LY + 13, { size: 10, col: C_TOP, a: BRIGHT, align: "center" }); };
    stat_(() => lab("outside", 572 - (ts > s + 1e-6 ? 12 : 0), LY, { a: 0.7, size: LBL() }));
    { const cx = 642, cy = 970, ri = 2, ro = 6.5, rr = 7.5;   // 2c2: one 14 high box (963-977, ring outer radius 7 with its stroke), three solid wedges, a hub dot, the dose ring a hairline with a brighter arc
      stat_(() => { [270 - 60, 270 + 60, 90].forEach(m => { c.beginPath(); c.arc(cx, cy, ro, rad(m - 25), rad(m + 25)); c.arc(cx, cy, ri, rad(m + 25), rad(m - 25), true); c.closePath();
          c.fillStyle = rgba(GOLD, 0.85); c.fill(); }); arc(cx, cy, rr, 0, 2 * PI, GOLD, 0.45, HAIR); });
      dyn(() => { dot(cx, cy, 1.2, C_TOP, 0.9); arc(cx, cy, rr, rad(-90), rad(-90 + Math.min(1, Math.max(0, +LF.dose) / 0.1) * 360), C_TOP, 1, STRONG); lv("rad", LF.dz && LF.dz.rad ? LF.dose.slice(0, -1) + (((+LF.dose.slice(-1) + Math.round(LF.dz.rad * 6)) % 10) + 10) % 10 : LF.dose, cx); }); }
    { const cx = 698, cy = 970, r = 7.5, a = Math.max(-8, Math.min(8, Math.min(8, Math.abs(+LF.g) * 13) * (+LF.g < 0 ? 1 : -1) + (LF.dz ? LF.dz.g * 3.5 : 0))) * 0.8;
      stat_(() => { line(cx + 0.5, yF, cx + 0.5, 962, GOLD, 0.3); arc(cx, cy, r, 0, 2 * PI, GOLD, 0.5, STRONG); line(cx + 0.5, cy - r, cx + 0.5, cy - r + 2.5, GOLD, 0.8, HAIR); });
      dynF(() => {
        glow(C_TOP, () => line(cx + 0.5, cy, cx + 0.5, cy - a, C_TOP, 1, STRONG));
        ext.g = [cx - 4, cx + 4, cy - Math.abs(a) - 1, cy + Math.abs(a) + 1];
        dot(cx, cy, 1.6, C_TOP, 0.9); });
      dyn(() => lv("g", LF.g, cx)); }   // SKETCH r8b: label and value on the slow layer with rad's, the fast layer dropped the value
    { const cx = 752, n = 4, f = (LF.hullTv + 100) / 200, lit = Math.round(f * n);   // 5f: 4 steps, 3 units each with 1 unit gaps, in the 962-977 box
      stat_(() => line(cx + 0.5, yF, cx + 0.5, 960, GOLD, 0.3));
      dyn(() => {
        for (let i = 0; i < n; i++) { c.fillStyle = rgba(GOLD, i < lit ? (i === lit - 1 ? 1 : 0.8) : 0.35); c.fillRect(cx - 5, 974 - i * 4, 10, 3); }
        line(cx - 9, 969.5, cx - 6, 969.5, GOLD, 0.8);
        const ym = 975 - Math.min(1, Math.max(0, f)) * 11; poly([[cx + 9, ym - 2], [cx + 6, ym], [cx + 9, ym + 2]], C_TOP, BRIGHT, HAIR);   // 2c2: clamped so the whole mark stays in 963-977
        lv("ext", LF.hullT, cx); });
    }
  }

  /* ======================= RIGHT WING ======================= */
  function paintRight() { 
    const RT = len(RS), x0f = 2000 - HB0;
    stat_(() => {
      const RK = [1514.5 - 1.23, 796.5 + 6 * 24 / 24.5 * 1], sl = half([[x0f, FL]].concat(RS.slice().reverse().slice(0, -1))).concat(half([RK])), tp = [1520, ycR(1520)];   // SKETCH r4b: the slope's top ends 6 units short and a straight chamfer meets the battery cap's edge 6 units in
      poly(sl.concat([tp]), GOLD, STRUCT, 1, false, true);
      line(sl[sl.length - 1][0], sl[sl.length - 1][1], tp[0], tp[1], GOLD, STRUCT + 0.08);   // SKETCH r5d: the chamfer is as bright as the rail it joins
      /* SKETCH r4b fix: no inner hairline at the slope's top: the battery cells start 3 units off the slope, so every arm there would run through them or the slope's ticks */
      inl([[x0f + 0.5 - 8, FL + 0.5], [x0f + 0.5, FL + 0.5], [sl[1][0] - 2.5, sl[1][1] + 0.8]], GOLD);   // the foot's inner hairline, hugging the bend and fading out 2 units before the "0" leader tick
      line(x0f, FL + 0.5, XR + 4, FL + 0.5, GOLD, STRUCT); line(XR + 4, FL + 0.5, XR, FL + 9.5, GOLD, STRUCT);   // SKETCH r6b: mirrored slanted end
      for (let i = 0; i <= 10; i++) tickAt(RS, -1, i / 10, i % 5 === 0 ? 7 : 3, GOLD, i % 5 === 0 ? 0.6 : 0.3);
      scaleLab(RS, -1, 0.5, "50"); scaleLab(RS, -1, 0, "0", 0);
    });
    /* rails: volts, bus, cabin */
    /* SKETCH rightwing-a: the top edge in three pieces like the left wing's (owner: "seperate the top edge like we have for the left"): volts 1520-1594 joined to the fuel slope, bus 1604-1870, cabin 1880-1976, 10 units apart (cabin keeps its 7 unit end feet; volts and bus are bands, no feet); the two connectors are gone */
    edge(1520, 1594, ycR, { join: "L", band: true, n: 8, maj: 4, hc: 5, v: (RF.volt - 24) / 8, mark: (RF.volt - 24) / 8 });
    edge(1604, 1870, ycR, { off: -6, band: true, n: 24, maj: 4, mid: 2, v: Math.min(1, RF.bus / 6), mark: Math.min(1, RF.bus / 6) });
    const tc = v => (v - 10) / 20;
    edge(1880, 1976, ycR, { col: C_TOP, cham: "R", band: [tc(18), tc(24)], n: 20, maj: 10, mid: 5, v: tc(RF.cabin), mark: tc(RF.cabin) });   // SKETCH rightwing-w: the cabin tile's top edge is a filled band
    dyn(() => {
      rd([[RF.volt.toFixed(1), "n"], ["V", "m"]], 1517, ycR, ts > s + 1e-6 ? -2 : 0, "left", C_MID);
      rd([["bus", "m"], [RF.bus.toFixed(1), "n"], ["kW", "m"]], 1606, ycR, -6, "left", C_MID);
      rd([["cabin", "m"], [RF.cabin.toFixed(1) + "\u00b0", "n"]], 1976, ycR, 0, "right", C_TOP);
    });
    /* cells */
    dyn(() => { const lo = Math.min.apply(null, RF.cells);
      RF.cells.forEach((v, i) => { const xa = 1517 + i * 10, ya = Math.ceil(ycR(xa) + 7.5), W = 7, Hh = 11, weak = v === lo;   // whole device pixels: all eight cells render alike
        const f = Math.max(0, Math.min(1, (v - 3.3) / 0.4)), fh = Math.round(f * (Hh - 2));
        const fy = ya + Hh - 1 - fh, g = y => (y - ya) / Hh;
        c.fillStyle = rgba(weak ? C_TOP : GOLD, 0.5); c.beginPath(); c.moveTo(lean(xa + 1, g(fy)), fy); c.lineTo(lean(xa + W - 1, g(fy)), fy); c.lineTo(lean(xa + W - 1, g(ya + Hh - 1)), ya + Hh - 1); c.lineTo(lean(xa + 1, g(ya + Hh - 1)), ya + Hh - 1); c.closePath(); if (fh > 0) c.fill();
        c.fillStyle = rgba(GOLD, 0.16); c.beginPath(); c.moveTo(lean(xa + 0.5, 0), ya + 0.5); c.lineTo(lean(xa + W - 0.5, 0), ya + 0.5); c.lineTo(lean(xa + W - 0.5, 1), ya + Hh - 0.5); c.lineTo(lean(xa + 0.5, 1), ya + Hh - 0.5); c.closePath(); c.fill(); }); });   // SKETCH rightwing-t: the cell is a dim slot, no outline
    /* bus split */
    /* the row always spans the rail 1604..1870 as a stacked bar on the rail's 0..6 kW scale: the filled part S (bus / 6, at most the rail) is split by kW (live: drv, thm, life as lsp, gnc),
       a load under its label width is pinned to the label and the rest share what is left in proportion to their kW (water-filling), so the widths sum to S;
       spare (no model: the rest of the 6 kW) gets what is left, at least its label and number wide */
    { const RX0 = 1604, RW = 266, y = x => ycR(x) - 6 + 9, Hh = 10;
      const box = (xa, xb, a) => { c.fillStyle = rgba(GOLD, a); c.beginPath(); c.moveTo(lean(xa, 0), y(xa)); c.lineTo(lean(xb, 0), y(xb)); c.lineTo(lean(xb, 1), y(xb) + Hh); c.lineTo(lean(xa, 1), y(xa) + Hh); c.closePath(); c.fill(); };   // SKETCH rightwing-v: bus segments are fills
      dyn(() => { const ls = RF.loads, mw = ls.map(l => W_(l[0], LBL()) + 10), spMin = W_("spare", LBL()) + W_("0.0", LBL()) + 16;   // SKETCH rightwing-v: spare text clear
        const S = Math.max(mw.reduce((a, b) => a + b, 0), Math.min(RW - spMin, RW * Math.min(1, RF.bus / 6)));
        const pin = ls.map(() => false), ws = mw.slice();
        for (let p = 0; p < 5; p++) { let pf = 0, pk = 0, pn = 0, ch = false;
          ls.forEach((l, i) => { if (pin[i]) pf += mw[i]; else { pk += l[1]; pn++; } });
          ls.forEach((l, i) => { if (pin[i]) return; ws[i] = pk > 0 ? (S - pf) * l[1] / pk : (S - pf) / pn; if (ws[i] < mw[i] - 1e-9) { pin[i] = true; ws[i] = mw[i]; ch = true; } });
          if (!ch) break; }
        let xc = RX0;
        ls.forEach((l, i) => { const w = ws[i], xa = xc + 1, xb = xc + w - 2; box(xa, xb, 0.3);   // SKETCH rightwing-v: 3-unit gap between segments
          const xm = (xa + xb) / 2; mic(l[0], xm - W_(l[0], LBL()) / 2 + 1.5, Math.round(y(xm) + 8), { a: 0.8 }); xc += w; });
        box(xc + 1, RX0 + RW, 0.1);   // SKETCH rightwing-v: spare is a dim slot, no dashes
        const xs = xc + 7 + (ts > s + 1e-6 ? 4 : 0), sp = Math.max(0, 6 - RF.bus).toFixed(1); mic("spare", xs, Math.round(y(xs) + 8), { a: 0.8 }); text(sp, xs + W_("spare", LBL()) + 4, Math.round(y(xs) + 8), { size: LBL(), col: GOLD, a: BRIGHT });
        busEnd = { rail: RX0 + RW, row: RX0 + RW, txtR: xs + W_("spare", LBL()) + 4 + W_(sp, LBL()) }; }); }
    /* cabin trace */
    { const xa = 1882, xb = 1970, yT = 790, yB = 806, Y = v => yB - (v - 20) / 2 * (yB - yT);
      stat_(() => { c.fillStyle = rgba(C_TOP, 0.14); c.fillRect(xa, yB, xb - xa, 2);   // SKETCH rightwing-t: the baseline is a track band
        c.fillStyle = rgba(C_TOP, 0.1); c.fillRect(xa, Math.round(Y(21)) - 0.5, xb - xa, 2);   // SKETCH rightwing-w: the set level as a faint 2 unit band
        c.fillStyle = rgba(C_TOP, 0.9); c.fillRect(xb + 1, Math.round(Y(21)) - 0.5, 4, 2); mic("30m", xa - (ts > s + 1e-6 ? 6 : 0), yB + 13, { a: 0.7 }); });   // SKETCH rightwing-w: the set tick is a 4 unit fill
      dynF(() => { const raw = RF.cabTrace, n = raw.length - 1, pts = raw.map((v, i) => { let a = 0, m = 0; for (let j = Math.max(0, i - 7); j <= Math.min(n, i + 7); j++) { a += raw[j]; m++; } return a / m; });   /* 15-sample mean: the 30 s samples read as a slow wave, not a zigzag */
        glow(C_TOP, () => poly(pts.map((v, i) => [xa + (xb - xa) * i / n, Y(v)]), C_TOP, NORMAL, 1));
        dot(xb, Y(pts[n]), 1.6, C_TOP, 1); });
      dyn(() => mic("set " + RF.cabSet.toFixed(1), xb + 6, yB + 13, { align: "right", a: 0.7 })); }   // the slow layer: the fast layer's label boxes pile up per frame and shove a right-aligned text off the wing
    /* fuel on the slope */
    dyn(() => {
      poly(sub(RS, RT * (1 - RF.fuel), RT).map(p => p[1] < 802.88 ? [1513.77, 802.88] : p).concat([[x0f, FL + 0.5]]), GOLD, BRIGHT, STRONG);   // SKETCH r4b fix: the fuel line stops at the chamfer's slope-side end, so no sharp old corner shows outside the chamfer
      const q = at(RS, RT * (1 - RF.fuel)), x = q[0], y = q[1], nx = q[3], ny = -q[2], px = x + nx * 13, py = y + ny * 13;
      const cy0 = Math.min(py + ny * 6 + nx * 4, py + ny * 6 - nx * 4, py), cellsNear = cy0 < 813.5;   // near the top of the edge the volts cells sit right of it: the pointer shows only its dot there, so no stray mark lands on the cells
      if (cellsNear) y < 802.88 ? dot(1513.77, 802.88, 2, C_TOP, 1) : dot(x, y, 2, C_TOP, 1);   // SKETCH r4b fix: the slope's top is the chamfer's slope-side end (1513.77, 802.88), not the old sharp vertex
      else {
        tickAt(RS, -1, RF.fuel, 9, C_TOP, BRIGHT);
        poly([[px + nx * 6 - ny * 4, py + ny * 6 + nx * 4], [px, py], [px + nx * 6 + ny * 4, py + ny * 6 - nx * 4]], C_TOP, BRIGHT, STRONG); dot(x, y, 2.5, C_TOP, 1);
        const lx = x + nx * 21, ly0 = Math.round(y + ny * 21) + 0.5; line(lx, ly0, lx + 9, ly0, C_TOP, 0.9); }
      /* SKETCH rightwing-s: the "100" label moved here from the static layer; it hides while the marker (dot, chevron, tick, plus 4 units) is within its rows, like a tape hiding the tick under its pointer */
      { const q1 = at(RS, 0), yl = q1[1] - q1[2] * 17 + 26, ys = cellsNear ? [y] : [y, py, py + ny * 6 + nx * 4, py + ny * 6 - nx * 4, y + ny * 21];
        if (Math.max.apply(null, ys) + 4 < yl - 8 || Math.min.apply(null, ys) - 4 > yl + 4) scaleLab(RS, -1, 1, "100", 26); }
      /* the number stack stays where the sketch puts it (the sample's 72 %), below the cells, whatever the fuel */
      const q72 = at(RS, RT * (1 - 0.72)), ly = Math.round(q72[1] - q72[2] * 21) + 0.5;
      const fx = 1536;
      big(Math.round(RF.fuel * 100) + " %", fx - (ts > s + 1e-6 ? 30 : 6), ly + 8);   // the number steps left off the ship's tail point (more where the text has grown); the rest of the stack stays
      const t0 = RF.left.split(" ")[0]; lab("fuel", fx, ly + 24); text(t0, fx, ly + 37, { size: 10, col: C_MID, a: BRIGHT }); if (RF.left.indexOf(" ") > 0) { mic("left", fx, ly + 48, { a: 0.8 }); }   // grown text: "left" drops to its own line so the countdown stays clear of the ship   // SKETCH rightwing-v: "left" on its own line at every size
      /* SKETCH rightwing-i: nozzle gimbal, gold: the angle, and the engine bell drawn swung about its throat (shown x3 so a few degrees read), lit while it burns, dim and centred when cold, fill only */
      { const GX = 1578, GY = ly + 24, gd = RF.gim || 0, on = RF.gOn, gr = Math.round(gd), gs = (gr > 0 ? "+" : gr < 0 ? "−" : "") + Math.abs(gr) + "°";
        text(gs, 1617, 877, { size: 10, col: GOLD, a: on ? BRIGHT : 0.5, align: "center" });   // SKETCH rightwing-o: only the angle above the bell, the word gmbl goes   // j2: the value on the label row, so the fuel countdown below-left never runs into it // SKETCH rightwing-q: gimbal angle on the bell
        const tx = 1626, ty = GY + 12, a = gd * 3 * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), P = (u, v) => [tx - u * ca - v * sa, ty - u * sa + v * ca];
        { const A = 18 * Math.PI / 180; c.fillStyle = rgba(GOLD, 0.1); c.beginPath(); c.moveTo(tx, ty); c.arc(tx, ty, 19, Math.PI - A, Math.PI + A); c.closePath(); c.fill(); }   // SKETCH rightwing-j: the gimbal's travel, +-6 deg (shown x3), a dim fan the bell swings inside
        if (on) { const L = (3 + 5 * (RF.gTh || 0)) * (0.82 + 0.18 * Math.sin(performance.now() / 25)), f0 = P(18, -3.5), f1 = P(18 + L, 0), f2 = P(18, 3.5), g0 = P(18, -1.6), g1 = P(18 + L * 0.6, 0), g2 = P(18, 1.6);   // SKETCH rightwing-j: the exhaust leaves along the bell's axis, so the plume swings with it
          c.fillStyle = rgba(GOLD, 0.6); c.beginPath(); c.moveTo(f0[0], f0[1]); c.lineTo(f1[0], f1[1]); c.lineTo(f2[0], f2[1]); c.closePath(); c.fill();
          c.fillStyle = rgba(C_TOP, 0.85); c.beginPath(); c.moveTo(g0[0], g0[1]); c.lineTo(g1[0], g1[1]); c.lineTo(g2[0], g2[1]); c.closePath(); c.fill(); }
        const bell = [P(0, -1.5), P(3, -2), P(18, -5), P(18, 5), P(3, 2), P(0, 1.5)];
        c.fillStyle = rgba(GOLD, on ? 0.8 : 0.3); c.beginPath(); bell.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill();
        const m0 = P(18, -5), m1 = P(18, 5); c.fillStyle = "rgba(0,0,0,0.55)"; c.beginPath(); c.ellipse((m0[0] + m1[0]) / 2, (m0[1] + m1[1]) / 2, 1.3, 4.6, a, 0, 6.2832); c.fill(); }   // the dark mouth of the bell
    });
    /* thrust heat on the right floor */
    { const x0 = x0f, x1 = XR, w = x0 - x1, yT = FL, Hh = 6;
      stat_(() => { line(x1, yT + Hh + 0.5, x0, yT + Hh + 0.5, GOLD, 0.5);
        for (let i = 0; i <= 10; i++) { const x = Math.round(x0 - w * i / 10) + 0.5, maj = i % 5 === 0; line(x, yT + Hh + 1, x, yT + Hh + (maj ? 3 : 2), GOLD, maj ? 0.7 : 0.4); }
      });
      dyn(() => { const xt = x0 - w * RF.thrust, xh = x0 - w * RF.hot, ht = "hot " + Math.round(RF.hot * 100);
        if (ts > s + 1e-6) mic(ht, x1 - 9, 984, { col: C_MID, a: BRIGHT });
        else mic(ht, Math.max(xh, x1 + 18 + W_(ht, LBL()) / 2), 984, { col: C_MID, a: BRIGHT, align: "center" });   // 5f: the reading sits under its own marker, clear of the log's "now"
        for (let x = x0 - 2; x > x1 + 1; x -= 3) { const on = x > xt, hot = x <= xh;
          const f = () => line(x - 0.5, yT + Hh, x - 2.5, yT + 1, on ? GOLD : hot ? C_TOP : GOLD, on ? (x - xt < 4 ? 1 : 0.8) : hot ? 0.5 : 0.3);
          on ? glow(GOLD, f) : f(); }
        dash([1, 2], () => line(x1, yT + Hh + 5.5, xh, yT + Hh + 5.5, C_TOP, 0.6));
        shape("heat bar", xt, yT - 1, x0, yT + Hh + 6); shape("heat hot", x1, yT + Hh + 4.5, xh, yT + Hh + 6.5);   // the filled bar and the hot dash count against text in report().textHits
        glow(C_TOP, () => line(Math.round(xt) + 0.5, yT - 1, Math.round(xt) + 0.5, yT + Hh + 2, C_TOP, 1, STRONG));
        line(Math.round(xh) + 0.5, yT - 1, Math.round(xh) + 0.5, yT + Hh + 3, C_TOP, 0.9);
        const tv = Math.round(RF.thrust * 100) + " %"; text(tv, x0 - (ts > s + 1e-6 ? 1 : 10), ts > s + 1e-6 ? 946 : 984, { size: 12, col: C_MID, a: 1, align: "right" });
        if (ts > s + 1e-6) lab("thrust heat", x0 - 1 - W_(tv, 12) - 8, 946, { align: "right" });   // 5f: the percent sits with the label on its row above the bar   // grown text: the label sits above the bar (the fill and the hot dash run under it), off the row the readings share
        else lab("thrust heat", x0 - 10 - W_(tv, 12) - 8, 984, { align: "right" }); }); }
    paintShip();
    paintLife();
    dyn(() => RF.lampsR.forEach((l, i) => { const own = l[0] === "lsp" ? C_TOP : /^(ring|seal|fin t|fin b|jnt)$/.test(l[0]) ? C_HULL : C_MID; lamp(1440 + (i % 7) * 56, i < 7 ? 975 : 991, l[0], l[1], "o", own, l[1] > 0 ? own : undefined, true); }));   // SKETCH rightwing-w: right rows get dot lamps
  }

  /* ship side view + hull stress strip (right wing, upper) */
  let shipC = null;   // the blueprint and everything derived from it, keyed on dpr * s: rebuilt only when the size changes
  function paintShip() {
    /* the real ship's line drawing (VoidshipHull.blueprint), true proportions, centred in the old box's column 1608..1867 and fitted between the bus strip and the stress row */
    const L = 105, YT = 804, fr = u => ((u >= 0.36 ? u : 0.36 + (u - 0.36) * 0.682) + 0.52) / 1.56;   // fr: the old marks' u (stern -0.52 .. nose tip 1.04) as a fraction of the ship's length
    if (!shipC || shipC.k !== dpr * s) {
      const bp = window.VoidshipHull.blueprint(L, dpr * s, { top: rgba(C_TOP, BRIGHT), hull: rgba(C_HULL, BRIGHT), mid: rgba(C_MID, BRIGHT), nose: rgba(C_NOSE, BRIGHT) }, HAIR);
      const xs0 = 1608 + (259 - (bp.tip - bp.stern)) / 2, xs1 = xs0 + bp.tip - bp.stern, X = xs0 - bp.stern, Yo = YT - bp.top, cx = X - bp.ox, cy = Yo - bp.oy, yb = Yo + bp.bottom;
      const edge = x => { const g = bp.canvas.getContext("2d"), px = Math.max(0, Math.min(bp.canvas.width - 1, Math.round((x - cx) * bp.canvas.width / bp.w))), d = g.getImageData(px, 0, 1, bp.canvas.height).data;
        for (let r = bp.canvas.height - 1; r >= 0; r--) if (d[r * 4 + 3] > 40) return cy + r * bp.h / bp.canvas.height; return yb; };   // the lowest line of the drawing at column x
      const lx = xs0 + 4;
      const sk = document.createElement("canvas"); sk.width = bp.canvas.width; sk.height = bp.canvas.height;   // scratch for one part's recoloured outline
      shipC = { k: dpr * s, bp, sk, sg: sk.getContext("2d"), xs0, xs1, X, Yo, cx, cy, yb, lx, ly: edge(lx),
        ticks: [-0.64, -0.13, 0.43].map(u => { const x = Math.round(xs0 + fr(u) * (xs1 - xs0)) + 0.5; return [x, edge(x)]; }) };
    }
    const { bp, sk, sg, xs0, xs1, X, Yo, cx, cy, yb, ticks } = shipC;
    const FIN = [1803, 812], finX = () => FIN[0] - (W_("fin", LBL()) + 4 + W_("100", 10)) / 2;   // SKETCH rightwing-p: the fin label centred over the fin's top (fixed "100" width so it never jitters)   // SKETCH rightwing-r: up 3, clear of the fin tower's top
    const rg = (x, y) => [X + (x - 640) * L / 590, Yo + (y - 330) * L / 590];   // the collar ring's corners (big ship, L 590 at 640,330)
    stat_(() => {
      /* SKETCH rightwing-o: the ship head and its leader go; the hull column sits left of the stress strip */
      c.drawImage(bp.canvas, cx, cy, bp.w, bp.h);
      mic("fin", finX(), FIN[1], { a: 0.8 });   // SKETCH rightwing-p: centred label
      shape("ship", xs0, YT, xs1, yb);
    });
    dyn(() => {
      { const hv = String(RF.hullInt); text(hv, 1630, 946, { size: 10, col: C_HULL, a: BRIGHT, align: "right" }); mic("hull", 1630 - W_(hv, 10) - 4, 946, { a: 0.8, align: "right" }); }   // SKETCH rightwing-o
      text(String(RF.fin), finX() + W_("fin", LBL()) + 4, FIN[1], { size: 10, col: C_HULL, a: BRIGHT });   // SKETCH rightwing-p: centred value
      /* SKETCH rightwing-k: comms uplink, cold white, in the hole above the ship: strength in dBm (LOS when lost) over the carrier as filled columns, a clean travelling wave when locked, low noise with a bright column hunting across when lost */
      { const KX = 1768, KY = 823, lk = Math.max(0, Math.min(1, RF.link || 0)), los = lk < 0.05, tk = performance.now() / 1000; // SKETCH rightwing-q: uplink value on the wave edge
        text(los ? "LOS" : Math.round(-120 + 60 * lk) + " dBm", KX, KY, { size: 10, col: C_TOP, a: los ? 0.55 : BRIGHT, align: "right" }); // SKETCH rightwing-q: the dish is the label   // SKETCH rightwing-w: right-aligned by the dish
        /* SKETCH rightwing-l: a filled dish at the right end, sweeping while it hunts and holding its bearing when locked, a fan of filled arcs off its mouth when locked; the carrier taller (noise floor ~4.5 at LOS) with a bright tall column hunting across */
        { const DX = 1778, DY = 838, ang = los ? 0.2 + 0.7 * Math.sin(tk * 1.4) : 0.25; // SKETCH rightwing-q: dish left
          c.save(); c.translate(DX, DY); c.rotate(ang); c.fillStyle = rgba(C_TOP, los ? 0.6 : BRIGHT);
          c.beginPath(); c.moveTo(-7, -3); c.quadraticCurveTo(0, 6, 7, -3); c.quadraticCurveTo(0, 2.5, -7, -3); c.closePath(); c.fill();
          c.fillRect(-0.8, 1.5, 1.6, 4); c.beginPath(); c.arc(0, -6, 1.3, 0, 6.283); c.fill();
          if (!los) for (let i = 0; i < 3; i++) { const r = 7 + i * 3 + ((tk * 8) % 3); c.fillStyle = rgba(C_TOP, (0.7 - i * 0.2) * lk); c.beginPath(); c.arc(0, -2, r + 1.2, -2.0, -1.14); c.arc(0, -2, r, -1.14, -2.0, true); c.closePath(); c.fill(); }
          c.restore(); c.fillStyle = rgba(C_TOP, 0.45); c.fillRect(DX - 4, DY + 7, 8, 1.5); }
        const y0 = 838, x0 = 1712, x1 = 1768, fr = Math.floor(tk * 20), hx = los ? x0 + (tk * 34) % (x1 - x0) : -99; // SKETCH rightwing-q: wave shorter
        for (let x = x0; x < x1; x += 2) { const n = Math.abs(Math.sin(x * 12.9898 + fr * 78.233) * 43758.5453) % 1, amp = lk * 8 * Math.abs(Math.sin((x - x0) * 0.35 - tk * 6)) + (1 - lk) * (1 + 3.5 * n), dh = Math.abs(x - hx), hot = dh < 7;
          c.fillStyle = rgba(C_TOP, hot ? 0.95 - dh * 0.09 : los ? 0.45 : 0.8); const hh = hot ? Math.max(amp, 9 - dh) : Math.max(0.8, amp); c.fillRect(x, y0 - hh, 1.4, hh * 2); } }
      /* SKETCH rightwing-m: micrometeoroid shield under the belly, hull blue: the rear wall and the Whipple bumper below it as filled strips; a strike is a bright streak from below that flashes on the bumper and sprays a filled fan up onto the wall, leaving a pit; "mmod" and the strikes this flight */
      { const MX0 = 1660, MX1 = 1700, YW = 897, YB = 904, tm = performance.now() / 1000, S = RF.mmS || [];
        c.fillStyle = rgba(C_HULL, 0.5); c.fillRect(MX0, YW, MX1 - MX0, 2.2); c.fillStyle = rgba(C_HULL, 0.95); for (let x = MX0; x < MX1; x += 5) c.fillRect(x, YB, 4, 1.8);
        for (const h of S) { const a = tm - h.t; c.fillStyle = rgba(C_TOP, 0.55); c.fillRect(h.x - 0.5, YB + 1.6, 1, 1);
          if (a < 0 || a > 0.7) continue;
          if (a < 0.1) { const f = a / 0.1; c.fillStyle = rgba(C_TOP, 0.95); c.beginPath(); c.moveTo(h.x - 2 + 2 * f, YB + 6 - 4.5 * f); c.lineTo(h.x - 3, YB + 7); c.lineTo(h.x - 1.6, YB + 7); c.closePath(); c.fill(); }
          if (a > 0.08) { const k = (a - 0.08) / 0.62, w = 2 + 6 * k; c.fillStyle = rgba(C_HULL, 0.75 * (1 - k)); c.beginPath(); c.moveTo(h.x, YB); c.lineTo(h.x - w, YW + 2.2); c.lineTo(h.x + w, YW + 2.2); c.closePath(); c.fill();
            c.fillStyle = rgba(C_TOP, 0.7 * (1 - k)); c.fillRect(h.x - w, YW, 2 * w, 2.2); }
          if (a > 0.08 && a < 0.4) { c.fillStyle = rgba(C_TOP, 0.95 * (1 - (a - 0.08) / 0.32)); c.beginPath(); c.arc(h.x, YB + 0.7, 2.4, 0, 6.283); c.fill(); } }
        /* SKETCH rightwing-o: the mmod text goes, the pits are the count */ }
      /* SKETCH rightwing-i: ram pressure q on the prow, red: the reading, and a bow shock ahead of the nose, three filled crescents that light and press flatter against the prow as q climbs (40 kPa full), fill only */
      { /* SKETCH rightwing-o */ const QX = 1848, QY = 832, q = RF.q || 0, k = Math.min(1, q / 40), qs = (q < 10 ? q.toFixed(1) : String(Math.round(q))) + " kPa";   // SKETCH rightwing-p: q and max over the prow   // SKETCH rightwing-r: ahead of the prow tip, over the bow shock, clear of "30m" and the spike   // SKETCH rightwing-u: back to round r's spot (QR 1864 sat on the stern), labels nose red
        mic("q", QX, QY, { a: 0.8, col: C_NOSE }); text(qs, QX + W_("q", LBL()) + 4, QY, { size: 10, col: C_NOSE, a: BRIGHT });   // SKETCH rightwing-u: label nose red
        const qm = RF.qMax || 0, ms = (qm < 10 ? qm.toFixed(1) : String(Math.round(qm))); mic("max", QX, QY + 12, { a: 0.8, col: C_NOSE }); text(ms, QX + W_("max", LBL()) + 4, QY + 12, { size: 10, col: C_NOSE, a: 0.6 });   // SKETCH rightwing-j: max-Q, the flight's peak, latched   // SKETCH rightwing-u: label nose red
        /* SKETCH rightwing-o */ const sx = 1846, sy = 860, lit = q <= 0.05 ? 0 : 1 + Math.round(k * 2), tq = performance.now() / 1000, rate = 2 + (RF.v || 0) * 10;
        for (let i = 0; i < 3; i++) { const x = sx + i * 5 - k * i * 2, bow = 6 - k * 3, hh = 11 - i * 1.5;
          c.fillStyle = rgba(C_NOSE, i < lit ? Math.max(0.2, 0.75 - i * 0.15 + 0.22 * Math.sin(tq * rate - i * 1.3)) : 0.16);   /* SKETCH rightwing-j: lit layers shimmer outward, faster with speed */ c.beginPath(); c.moveTo(x, sy - hh); c.quadraticCurveTo(x + bow * 2, sy, x, sy + hh); c.quadraticCurveTo(x + bow * 2 - 4, sy, x, sy - hh); c.closePath(); c.fill(); } }
    });
    /* SKETCH rightwing-n: propellant tank in the wedge by the fuel slope, gold, fill only: with no push the propellant floats and the ullage gas drifts through it as bubbles; under thrust or gravity it settles aft or down, its surface tilting with the push and rippling while it burns; "ull" and the gas fraction */
    dynF(() => { const TX0 = 1500, TX1 = 1540, TY0 = 899, TY1 = 929, CXT = 1520, CYT = 914, hw = 20, hh = 15, tm = performance.now() / 1000;
      const ff = 0.02 + 0.9 * Math.max(0, Math.min(1, RF.fuel == null ? 1 : RF.fuel)), dt = Math.min(0.1, tm - (PS.t || tm)); PS.t = tm;
      PS.x += (-(RF.pax || 0) * 1.6 - PS.x) * Math.min(1, dt * 3); PS.y += ((RF.pg || 0) - PS.y) * Math.min(1, dt * 3);
      const m = Math.hypot(PS.x, PS.y), set = Math.min(1, m / 0.35), tank = new Path2D(); tank.roundRect(TX0, TY0, TX1 - TX0, TY1 - TY0, 8);
      c.save(); c.fillStyle = rgba(C_MID, 0.13); c.fill(tank); c.clip(tank);
      if (set < 0.98) { c.fillStyle = rgba(C_MID, 0.75); c.fill(tank); const ur = Math.max(1.6, Math.sqrt((1 - ff) * 1150 / 3 / Math.PI));
        c.globalCompositeOperation = "destination-out"; c.fillStyle = `rgba(0,0,0,${1 - set * 0.85})`;
        for (let i = 0; i < 3; i++) { const bx = CXT + Math.sin(tm * (0.35 + i * 0.13) + i * 2.1) * Math.max(0, hw - ur - 2), by = CYT + Math.cos(tm * (0.29 + i * 0.11) + i * 1.3) * Math.max(0, hh - ur - 2);
          c.beginPath(); c.arc(bx, by, ur * (1 + 0.08 * Math.sin(tm * 3 + i)), 0, 6.283); c.fill(); }
        c.globalCompositeOperation = "source-over"; }
      if (set > 0.02) { const dx = PS.x / m, dy = PS.y / m, R = hw * Math.abs(dx) + hh * Math.abs(dy), off = R - 2 * R * ff, rip = (RF.pax || 0) > 0 ? 1.3 : 0.4;
        c.translate(CXT, CYT); c.rotate(Math.atan2(-dx, dy)); c.fillStyle = rgba(C_MID, 0.75 * set); c.beginPath(); c.moveTo(-40, 40);
        for (let x = -40; x <= 40; x += 2) c.lineTo(x, off + rip * Math.sin(x * 0.45 + tm * 6) + 0.5 * rip * Math.sin(x * 0.9 - tm * 9));
        c.lineTo(40, 40); c.closePath(); c.fill(); }
      c.restore();
      { const uv = Math.round((1 - ff) * 100) + " %", ux = 1520 - (W_("ull", LBL()) + 4 + W_(uv, 10)) / 2; mic("ull", ux, 941, { a: 0.8 }); text(uv, ux + W_("ull", LBL()) + 4, 941, { size: 10, col: C_MID, a: BRIGHT }); } });   // SKETCH rightwing-o: centred under the tank
    /* site damage (env.ship): a damaged part fills red (clipped to its own path) from the latest hit point, the red AREA being the damage fraction (the radius is the dm-quantile of the part's pixel distances from the hit point, cached per hit point), a ~3 px soft fringe; at critical (damage 0.85) the outline goes red too and the fill flickers. A hit pings a ring and grows the patch in over 0.4 s. Five repair units (env.ship.units) fly from the dock to the patch's edge, weld while the red shrinks under a navy rim, and fly home. Reduced motion: still patches, units jump, no ping, grow-in, breathe, trail, sparks or jolt */
    const hits = RF.ship ? RF.ship.hits : [];
    const patch = (part, tk, hx, hy) => {   // the part's drawn pixels sorted by distance from (hx, hy): ds distances, xs/ys spots (all relative to cx, cy)
      const key = Math.round(hx) + "|" + Math.round(hy), pm = shipC.pm || (shipC.pm = {});
      if (pm[part] && pm[part].key === key) return pm[part];
      const ox = Math.floor(tk.x0) - 1, oy = Math.floor(tk.y0) - 1, w = Math.ceil(tk.x1) - ox + 2, h = Math.ceil(tk.y1) - oy + 2, m = document.createElement("canvas"); m.width = w; m.height = h;
      const g = m.getContext("2d", { willReadFrequently: true }); g.translate(-ox, -oy); g.fillStyle = `rgb(${C_TOP})`; g.fill(tk.path);
      if (part !== "mid" && bp.tanks.mid) { const q = bp.tanks.mid; g.globalCompositeOperation = "destination-out"; g.fillRect(q.x0, q.y0, q.x1 - q.x0, q.y1 - q.y0); }
      const d = g.getImageData(0, 0, w, h).data, pts = [];
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3] > 127) { const x = ox + i + 0.5, y = oy + j + 0.5; pts.push([Math.hypot(x - (hx - cx), y - (hy - cy)), x, y]); }
      pts.sort((a, b) => a[0] - b[0]);
      return (pm[part] = { key, n: pts.length, ds: pts.map(p => p[0]), xs: pts.map(p => p[1]), ys: pts.map(p => p[2]) });
    };
    const rOf = (P, dm) => !P.n ? 0 : dm >= 1 ? P.ds[P.n - 1] + 1 : P.ds[Math.min(P.n - 1, Math.floor(dm * P.n))];
    const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    const E = {}, ES = { mid: {}, hull: {}, top: {}, nose: {} };   // E: per part this frame: hit point, patch, radius, damage (ES: the reused objects)
    /* SKETCH rightwing-o */ const PP = { mid: [1630, 922, "right"], top: [1630, 900, "right"], hull: [1630, 933, "right"], nose: [1630, 911, "right"] }, PN = { mid: "eng ", top: "top ", hull: "belly ", nose: "nose " };   // SKETCH rightwing-p: top and nose into the hull column
    const PARTS = ["mid", "hull", "top", "nose"];
    if (bp.tanks) dynF(() => {
      const rm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches, tt = performance.now() / 1000;
      PARTS.forEach(part => {
        const tk = bp.tanks[part]; if (!tk || !isFinite(tk.x0)) return;
        const dm = Math.min(1, RF.ship ? RF.ship.parts[part] || 0 : 0), ph = hits.filter(h => h.part === part), h0 = ph.reduce((a, h) => !a || h.t < a.t ? h : a, null);
        const age = h0 ? h0.t : 9, ping = !rm && age < 0.25 ? age / 0.25 : -1, rep = ph.some(h => h.fixed > 0.03) && dm > 0.001;
        const hx = h0 ? Math.max(cx + tk.x0 + 2, Math.min(cx + tk.x1 - 2, xs0 + (xs1 - xs0) * h0.u)) : cx + (tk.x0 + tk.x1) / 2, hy = h0 ? Math.max(cy + tk.y0 + 2, Math.min(cy + tk.y1 - 2, Yo + bp.top + (bp.bottom - bp.top) * h0.v)) : cy + (tk.y0 + tk.y1) / 2;
        const P = patch(part, tk, hx, hy), g = rm || age >= 0.4 ? 1 : age / 0.4, r = dm > 0.001 ? rOf(P, dm * g) : 0, heavy = dm >= 0.85, crit = heavy;   // the red area is dm of the part (growing in over 0.4 s); heavy: critical, flickers and sheds flecks
        const ee = E[part] = ES[part]; ee.hx = hx; ee.hy = hy; ee.P = P; ee.r = r; ee.dm = dm; ee.tk = tk;
        if (dm > 0.001) {
          const fl = shipC.fl || (shipC.fl = {}), f = fl[part] || (fl[part] = { next: 0, off: 0 });
          if (heavy && !rm && tt >= f.next) { f.off = tt + 0.025 + 0.02 * Math.random(); f.next = tt + 0.3 + 0.6 * Math.random(); }   // hard dips of 1-2 frames at 0.3-0.9 s gaps
          const dip = heavy && !rm && tt < f.off, a = heavy ? (dip ? 0.55 : 0.8) : 0.55, R = r + 1.5;
          c.save(); c.translate(cx, cy); c.clip(tk.path);
          if (part !== "mid" && bp.tanks.mid) { const m = bp.tanks.mid; if (!shipC.ex) { shipC.ex = new Path2D(); shipC.ex.rect(-1e4, -1e4, 2e4, 2e4); shipC.ex.rect(m.x0, m.y0, m.x1 - m.x0, m.y1 - m.y0); } c.clip(shipC.ex, "evenodd"); }   // not over the engine drawn on top of it
          c.translate(-cx, -cy);
          const gr = c.createRadialGradient(hx, hy, 0, hx, hy, R); gr.addColorStop(0, rgba(REDT, a)); gr.addColorStop(Math.max(0, (r - 2) / R), rgba(REDT, a)); gr.addColorStop(1, rgba(REDT, 0));
          c.fillStyle = gr; c.fillRect(hx - R, hy - R, 2 * R, 2 * R);
          if (rep) { c.strokeStyle = rgba(C_HULL, 0.95); c.lineWidth = STRONG; c.beginPath(); c.arc(hx, hy, Math.max(0.5, r - 0.5), 0, 6.2832); c.stroke(); }
          c.restore();
          const pc = Math.max(1, Math.round(dm * g * 100)), pp = PP[part];   // SKETCH rightwing-p: one right-aligned column at 1630, top / nose / eng / hull, the ship's own order
          if (!(heavy && !rm && Math.floor(tt * 3) % 2)) text(PN[part] + pc + "%" + (RF.ship && RF.ship.queued && RF.ship.queued[part] ? " q" : ""), pp[0], pp[1], { size: 9, ls: 0.3, col: REDT, a: BRIGHT, align: pp[2] });   // heavy: the readout blinks; q: queued for a unit
          const fk = (shipC.fk || (shipC.fk = {}))[part] || (shipC.fk[part] = []);
          if (heavy && !rm && P.n) {   // 3-5 flecks off the far edge of the part, drifting out and fading in 0.8 s
            while (fk.length && tt - fk[0].t0 > 0.8) fk.shift();
            if (!fk.length) for (let k = 3 + Math.floor(Math.random() * 3); k > 0; k--) { const i = Math.floor(P.n * (0.9 + 0.1 * Math.random())), an = Math.random() * 6.2832; fk.push({ x: cx + P.xs[i], y: cy + P.ys[i], vx: Math.cos(an) * 3.5, vy: Math.sin(an) * 3.5, t0: tt }); }
            fk.forEach(q => { const age = tt - q.t0; c.fillStyle = rgba(REDT, 0.9 * Math.max(0, 1 - age / 0.8)); c.fillRect(q.x + q.vx * age - 0.75, q.y + q.vy * age - 0.75, 1.5, 1.5); });
          } else fk.length = 0;
          if (crit) { sg.globalCompositeOperation = "source-over"; sg.clearRect(0, 0, sk.width, sk.height); sg.drawImage(bp.parts[part], 0, 0);
            sg.globalCompositeOperation = "source-in"; sg.fillStyle = `rgb(${REDT})`; sg.fillRect(0, 0, sk.width, sk.height); sg.globalCompositeOperation = "source-over";
            c.save(); c.globalAlpha = 0.8; c.drawImage(sk, cx, cy, bp.w, bp.h); c.restore(); }
        }
        if (ping >= 0 && h0) { c.strokeStyle = rgba(C_TOP, 0.9 * (1 - ping)); c.lineWidth = STRONG; c.beginPath(); c.arc(hx, hy, 2 + 16 * ping, 0, 6.2832); c.stroke(); }
        if (!rm) ph.forEach(h => {   // crack: 3-5 thin red lines shoot from the hit point toward the edge over ~0.2 s and fade
          if (h.t >= 0.2) return; const q = h.t / 0.2, sd = h.u * 91 + h.v * 57, n = 3 + Math.floor(hash(sd) * 3);
          const px = Math.max(cx + tk.x0 + 2, Math.min(cx + tk.x1 - 2, xs0 + (xs1 - xs0) * h.u)), py = Math.max(cy + tk.y0 + 2, Math.min(cy + tk.y1 - 2, Yo + bp.top + (bp.bottom - bp.top) * h.v));
          c.save(); c.translate(cx, cy); c.clip(tk.path); c.translate(-cx, -cy); c.strokeStyle = rgba(REDT, 0.9 * (1 - q)); c.lineWidth = HAIR; c.beginPath();
          for (let k = 0; k < n; k++) { const an = (k / n) * 6.2832 + hash(sd + k) * 1.2, l0 = 3 + 4 * q, l1 = 6 + 20 * q; c.moveTo(px + Math.cos(an) * l0, py + Math.sin(an) * l0); c.lineTo(px + Math.cos(an + 0.15) * l1, py + Math.sin(an + 0.15) * l1); }
          c.stroke(); c.restore(); });
        const sl = shipC.sl || (shipC.sl = {}), sp = sl[part] || (sl[part] = { dm: 0, t: -9 });   // seal: a navy sweep across the part and one soft white outline flash
        if (sp.dm > 0.001 && dm <= 0.001) sp.t = tt; sp.dm = dm;
        const sa = tt - sp.t;
        if (sa >= 0 && sa < 0.6) {
          if (!rm) { const sx = tk.x0 + (tk.x1 - tk.x0) * (sa / 0.5); if (sa < 0.5) { c.save(); c.translate(cx, cy); c.clip(tk.path); c.strokeStyle = rgba(C_HULL, 0.9); c.lineWidth = STRONG; c.beginPath(); c.moveTo(sx, tk.y0 - 1); c.lineTo(sx, tk.y1 + 1); c.stroke(); c.restore(); } }
          if (bp.parts && bp.parts[part]) { sg.globalCompositeOperation = "source-over"; sg.clearRect(0, 0, sk.width, sk.height); sg.drawImage(bp.parts[part], 0, 0);
            sg.globalCompositeOperation = "source-in"; sg.fillStyle = `rgb(${C_TOP})`; sg.fillRect(0, 0, sk.width, sk.height); sg.globalCompositeOperation = "source-over";
            c.save(); c.globalAlpha = 0.5 * (rm ? (sa < 0.3 ? 1 : 0) : 1 - sa / 0.6); c.drawImage(sk, cx, cy, bp.w, bp.h); c.restore(); }
        }
      });
    });
    /* the five repair units: docked as filled navy diamonds (an empty slot is its outline), out to a spot on the edge of their part's red patch (ease in-out on a gentle curve, ghost trail), welding there (a spark tick every 0.3 s, riding the shrinking edge), and home again */
    const DOCK = [1814, 907, 10],   // the free pocket under the ship's tail, right of the trigger (clear at 1920 and 1366)
 slot = i => [DOCK[0] + i * DOCK[2], DOCK[1]];
    const ROLE = [0, 0, 1, 1, 2];   // slots 1-2 welders (diamond + cross), 3-4 patchers (diamond + bar), 5 the scanner (hollow diamond + dot)
    const glyph = (x, y, a, hollow, role, white) => {
      c.beginPath(); c.moveTo(x, y - 4); c.lineTo(x + 3.5, y); c.lineTo(x, y + 4); c.lineTo(x - 3.5, y); c.closePath();
      if (hollow) { c.strokeStyle = rgba(C_HULL, a); c.lineWidth = HAIR; c.stroke(); return; }
      if (white) { c.fillStyle = rgba(C_TOP, a); c.fill(); return; }
      if (role === 2) { c.strokeStyle = rgba(C_HULL, a); c.lineWidth = HAIR; c.stroke(); c.fillStyle = rgba(C_TOP, 0.9 * a); c.fillRect(x - 0.8, y - 0.8, 1.6, 1.6); return; }
      c.fillStyle = rgba(C_HULL, a); c.fill();
      c.strokeStyle = rgba(C_TOP, 0.9 * a); c.lineWidth = HAIR; c.beginPath();
      if (role === 1) { c.moveTo(x - 2.2, y); c.lineTo(x + 2.2, y); } else { c.moveTo(x - 1.6, y); c.lineTo(x + 1.6, y); c.moveTo(x, y - 1.6); c.lineTo(x, y + 1.6); }
      c.stroke();
    };
    const IDLE_UNITS = [0, 1, 2, 3, 4].map(id => ({ id, state: "dock", part: null, t: 0, d: 1 }));
    dynF(() => {
      const rm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches, now = performance.now(), tt = now / 1000, dtf = Math.min(0.1, (now - (shipC.un || now)) / 1000); shipC.un = now;
      const us = (RF.ship && RF.ship.units) || IDLE_UNITS, S = shipC.us || (shipC.us = []);
      const ease = v => v < 0 ? 0 : v > 1 ? 1 : v * v * (3 - 2 * v);
      const fly = (f, to, e, sg, k) => { const dx = to[0] - f[0], dy = to[1] - f[1], bow = Math.sin(e * Math.PI) * (k || 0.2) * sg; return [f[0] + dx * e - dy * bow, f[1] + dy * e + dx * bow]; };
      const edgeOf = (u, n, j) => {   // a spot on the part's patch edge: the band of pixels at the radius, the one nearest this unit's bearing
        const e = E[u.part]; if (!e) return null; const P = e.P; if (!P.n) return [e.hx, e.hy];
        const i0 = Math.min(P.n - 1, Math.floor(Math.min(1, e.dm) * P.n)), B = Math.max(6, Math.round(P.n * 0.02)), th = (j + 0.5) / n * 6.2832 + u.id * 0.7 + (rm ? 0 : 0.35 * Math.sin(tt * 0.7 + u.id * 1.7));
        let best = null, bd = 9;
        for (let i = Math.max(0, i0 - B); i <= Math.min(P.n - 1, i0 + B); i++) {
          const an = Math.atan2(P.ys[i] - (e.hy - cy), P.xs[i] - (e.hx - cx)); let d = Math.abs(an - th) % 6.2832; if (d > 3.1416) d = 6.2832 - d;
          if (d < bd) { bd = d; best = i; } }
        return best == null ? [e.hx, e.hy] : [cx + P.xs[best], cy + P.ys[best]];
      };
      for (let i = 0; i < 5; i++) { const u = us[i]; if (u.state !== "dock") glyph(slot(i)[0], slot(i)[1], QUIET, true); }
      S.forEach(st => { if (!st || !st.pl) return;   // patcher plates left on the cleared area: full for 0.4 s, then fade over 1 s
        let w = 0; for (let k = 0; k < st.pl.length; k++) if (tt - st.pl[k].t0 < 1.4) st.pl[w++] = st.pl[k]; st.pl.length = w;
        st.pl.forEach(q => { const age = tt - q.t0; c.strokeStyle = rgba(C_HULL, 0.8 * (age < 0.4 ? 1 : 1 - (age - 0.4))); c.lineWidth = STRONG; c.beginPath(); c.moveTo(q.x - Math.cos(q.an) * q.len / 2, q.y - Math.sin(q.an) * q.len / 2); c.lineTo(q.x + Math.cos(q.an) * q.len / 2, q.y + Math.sin(q.an) * q.len / 2); c.stroke(); }); });
      us.forEach(u => {
        const sl = slot(u.id), st = S[u.id] || (S[u.id] = { state: "dock", pos: sl, from: sl }), ro = ROLE[u.id];
        if (st.state !== u.state || st.part !== u.part) {
          if (u.state === "out" && st.state === "dock") st.lt = tt;   // launch: a 2-frame white blink and a navy burst
          if (u.state === "dock" && st.state === "back") st.dk = tt;   // docked again: a gold tick
          if (u.state === "work" && st.state === "out") st.wt = tt;
          st.from = u.state === "back" || (u.state === "out" && st.state !== "dock") ? st.pos : sl; st.state = u.state; st.part = u.part; }   // a unit sent on to the next breach starts from where it is
        if (st.lt != null && tt - st.lt < 0.25) { const q = tt - st.lt;
          if (!rm && q < 0.034) glyph(sl[0], sl[1], BRIGHT, false, ro, true);
          if (!rm) { c.strokeStyle = rgba(C_HULL, 0.9 * (1 - q / 0.25)); c.lineWidth = HAIR; c.beginPath(); [-1.9, -1.57, -1.2].forEach(an => { c.moveTo(sl[0] + Math.cos(an) * (5 + 6 * q / 0.25), sl[1] + Math.sin(an) * (5 + 6 * q / 0.25)); c.lineTo(sl[0] + Math.cos(an) * (7 + 8 * q / 0.25), sl[1] + Math.sin(an) * (7 + 8 * q / 0.25)); }); c.stroke(); } }
        if (st.dk != null && tt - st.dk < 0.25) { c.strokeStyle = rgba(GOLD, 0.9 * (rm ? 1 : 1 - (tt - st.dk) / 0.25)); c.lineWidth = HAIR; c.beginPath(); c.moveTo(sl[0] - 1.5, sl[1] - 7); c.lineTo(sl[0] + 1.5, sl[1] - 7); c.moveTo(sl[0], sl[1] - 9); c.lineTo(sl[0], sl[1] - 5); c.stroke(); }
        if (u.state === "dock") { st.pos = sl; glyph(sl[0], sl[1], NORMAL, false, ro); return; }
        let mn = 0, j = 0; for (let k = 0; k < us.length; k++) { const o = us[k]; if (o.part === u.part && (o.state === "out" || o.state === "work")) { if (o === u) j = mn; mn++; } }
        const tp = u.state === "back" ? sl : edgeOf(u, mn, j) || sl;
        let p;
        if (rm) p = tp;
        else if (u.state === "work") { st.pos = [st.pos[0] + (tp[0] - st.pos[0]) * (1 - Math.exp(-dtf * 9)), st.pos[1] + (tp[1] - st.pos[1]) * (1 - Math.exp(-dtf * 9))]; p = st.pos;
          if (st.wt != null && st.dir && tt - st.wt < 0.3) { const w = tt - st.wt, o = 2 * Math.exp(-w * 14) * Math.cos(w * 26); p = [p[0] + st.dir[0] * o, p[1] + st.dir[1] * o]; } }   // lands ~2 px past the edge and settles (~0.25 s)
        else { const back = u.state === "back", sg = (u.id % 2 ? 1 : -1) * (back ? -1 : 1), cl = tm => Math.max(0, Math.min(1, tm / u.d)), at = tm => back ? fly(st.from, tp, 1 - Math.pow(1 - cl(tm), 3), sg, 0.34) : fly(st.from, tp, ease(cl(tm)), sg);   // home: a lazier, longer ease-out on a wider curve
          p = at(u.t);
          for (let k = 3; k >= 1; k--) { const q = at(Math.max(0, u.t - 0.045 * k)); if (u.t > 0.045 * k) glyph(q[0], q[1], 0.28 / k, false, ro); }
          const dl = Math.hypot(p[0] - st.pos[0], p[1] - st.pos[1]); if (u.state === "out" && dl > 0.01) st.dir = [(p[0] - st.pos[0]) / dl, (p[1] - st.pos[1]) / dl]; }
        st.pos = p;
        glyph(p[0], p[1], BRIGHT, false, ro);
        const e = E[u.part];
        if (!rm && u.state === "work" && ro === 0) {
          const sd = Math.floor(now / 60), an0 = u.id * 2.1 + Math.floor(u.t / 0.3) * 1.3;   // arc flicker: a 2-4 px jagged white line, redrawn every ~60 ms
          let ax = p[0], ay = p[1]; const aa = hash(sd + u.id) * 6.2832; c.strokeStyle = rgba(C_TOP, 0.95); c.lineWidth = HAIR; c.beginPath(); c.moveTo(ax, ay - 4);
          for (let k = 1; k <= 3; k++) { const l = 0.7 + hash(sd * 3 + k + u.id) * 0.9, a2 = aa + (hash(sd + k * 7) - 0.5) * 2.4; ax += Math.cos(a2) * l; ay += Math.sin(a2) * l; c.lineTo(ax, ay - 4); }
          c.stroke();
          if (u.t % 0.3 < 0.09) { c.strokeStyle = rgba(C_HULL, 0.9); c.beginPath(); [-0.45, 0, 0.45].forEach((d, k) => { const an = an0 + d, l0 = 5 + k % 2, l1 = 7 + 2 * (k % 2 ? 0 : 1); c.moveTo(p[0] + Math.cos(an) * l0, p[1] + Math.sin(an) * l0); c.lineTo(p[0] + Math.cos(an) * l1, p[1] + Math.sin(an) * l1); }); c.stroke(); }   // a short fan of spark ticks
        }
        if (!rm && u.state === "work" && ro === 1 && e && tt - (st.lp || 0) > 0.14) {   // lay a 3-5 px plate stroke along the edge, tangent to the patch
          st.lp = tt; (st.pl || (st.pl = [])).push({ x: p[0], y: p[1], an: Math.atan2(p[1] - e.hy, p[0] - e.hx) + 1.5708, len: 3 + 2 * hash(tt * 9 + u.id), t0: tt }); }
        if (u.state === "work" && ro === 2 && e) {   // a thin navy scan line across the part's bbox once per ~1.2 s, clipped to the part
          const f = rm ? 0.5 : (u.t % 1.2) / 1.2, sx = e.tk.x0 + (e.tk.x1 - e.tk.x0) * f;
          c.save(); c.translate(cx, cy); c.clip(e.tk.path); c.strokeStyle = rgba(C_HULL, 0.85); c.lineWidth = HAIR; c.beginPath(); c.moveTo(sx, e.tk.y0 - 1); c.lineTo(sx, e.tk.y1 + 1); c.stroke(); c.restore(); }
      });
    });
    stat_(() => mic("dc", DOCK[0] - 7, DOCK[1] + 3, { align: "right", a: 0.8 }));   // SKETCH rightwing-r: 4+ units from the first lamp
    if (hits.length && bp.parts) dyn(() => {
      const rm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
      const tint = (part, col) => { sg.globalCompositeOperation = "source-over"; sg.clearRect(0, 0, sk.width, sk.height); sg.drawImage(bp.parts[part], 0, 0);
        sg.globalCompositeOperation = "source-in"; sg.fillStyle = `rgb(${col})`; sg.fillRect(0, 0, sk.width, sk.height); sg.globalCompositeOperation = "source-over"; };
      hits.forEach(h => {
        if (rm || h.t >= 0.3) return;
        const jx = Math.round(h.t * 12) % 2 ? 1.5 : -1.5;   // the 1.5 px jolt: the part's outline in white, shaken
        tint(h.part, C_TOP); c.save(); c.globalAlpha = BRIGHT; c.drawImage(sk, cx + jx, cy - 1, bp.w, bp.h); c.restore();
      });
    });
    /* hull stress along the length, same x as the ship: 0 at B0, the limit (1.0) at B1 */
    const B0 = 963, B1 = 938, ys = v => B0 - (B0 - B1) * v;
    stat_(() => {
      /* SKETCH rightwing-t: the navy baseline is gone, the trace's area is filled in the dyn below */
      c.fillStyle = rgba(C_TOP, 0.1); c.fillRect(xs0, B1 - 1, Math.min(xs1 - 6, 1810) - xs0, 2);   // SKETCH rightwing-t: the limit is a faint track // SKETCH rightwing-x: a faint 2 unit band, no end post
      mic("lim", Math.min(xs1 - 6, 1810), B1 - 6, { a: 0.75, align: "right" }); // SKETCH rightwing-x: lim flush with the band end      /* SKETCH rightwing-q: the stress label moved into the dyn below, beside its value */
      glow(C_TOP, () => { poly([rg(868, 198), rg(920, 208)], C_TOP, BRIGHT, STRONG);
        poly([rg(868, 446), rg(920, 436)], C_TOP, BRIGHT, STRONG); });
      ticks.forEach(([x, yy]) => { glow(C_TOP, () => line(x - 0.5, yy - 3.5, x - 0.5, yy + 4.5, C_TOP, BRIGHT, STRONG)); });
    });
    dyn(() => {
      const pts = RF.stress.map((v, i) => [xs0 + (Math.min(xs1 - 6, 1810) - xs0) * i / (RF.stress.length - 1), ys(v)]), pk = RF.stress.indexOf(Math.max.apply(null, RF.stress)), kx = pts[pk][0], ky = pts[pk][1];
      c.fillStyle = rgba(C_HULL, 0.16); c.beginPath(); c.moveTo(pts[0][0], B0 + 1); pts.forEach(p => c.lineTo(p[0], p[1])); c.lineTo(pts[pts.length - 1][0], B0 + 1); c.closePath(); c.fill();   // SKETCH rightwing-t: the area under the trace
      glow(C_HULL, () => poly(pts, C_HULL, NORMAL, HAIR));
      glow(C_TOP, () => dot(kx, ky, 2, C_TOP, 1)); { const sv = Math.round(RF.stress[pk] * 100) + " %"; text(sv, 1630, 959, { size: 10, col: C_HULL, a: BRIGHT, align: "right" }); mic("stress", 1630 - W_(sv, 10) - 4, 959, { a: 0.8, align: "right" }); } });   // SKETCH rightwing-q: the peak's value in the hull column, as hull 100
  }

  /* life corner: one air-mix bar per crew (each = 100 % of that crew's air), then the paired temp / p / rh scales */
  function paintLife() {
    const BX0 = 1870, BX1 = 1976, BXR = BX1 - LEAN / 2, BW = BXR - BX0, BY = [860, 902], BH = 22, SX0 = 1858;   /* SKETCH rightwing-b: the life block lifted 20 to close the gap under the cabin trace */   // 1976: 24 from the right edge, the margin the left wing keeps from the left
    const SY = [946, 968, 990],   /* SKETCH rightwing-c: rows 22 apart, the last one back on the wing's floor, so no empty space under "rh" */ SL = [["temp", 500], ["p", 10000], ["rh", 100]];
    stat_(() => {
      head("life", BX1, BY[0] - 20, { a: 0.85, align: "right" });   // SKETCH rightwing-b: the block's head on the outer edge, as "cabin" heads its block
      SL.forEach((l, i) => { mic(l[0], SX0 - 4, SY[i], { align: "right" }); c.fillStyle = rgba(C_TOP, 0.14); c.fillRect(SX0, SY[i] + 4, BX1 - SX0, 4);   // SKETCH rightwing-u: 4 unit track   // SKETCH rightwing-c: each row is one track, a faint 4 unit band (a fill, not a line) the level bar fills   // SKETCH rightwing-x: track at SY+4
      });   // SKETCH rightwing-x: no graduation ticks, the row is the track and its fill
    });
    const tick = (i, v, col, txt, right) => { const u = Math.max(0, Math.min(1, v / SL[i][1])), x = Math.round(SX0 + (BX1 - SX0 - 1) * u) + 0.5, y = SY[i];
      const yb = right ? y + 6 : y + 4; c.fillStyle = rgba(col, NORMAL); c.fillRect(SX0, yb, Math.max(2, x + 0.5 - SX0), 2);   // SKETCH rightwing-x: a plain filled bar 1 unit lower, no cap;   // SKETCH rightwing-u: level fill
      text(txt, right ? BX1 : SX0, y, { size: 11, col, a: BRIGHT, align: right ? "right" : "left" }); };
    const box = (x, y, w, col, a) => { c.fillStyle = rgba(col, a); c.beginPath(); c.moveTo(lean(x, 0), y); c.lineTo(lean(x + w, 0), y); c.lineTo(lean(x + w, 1), y + BH); c.lineTo(lean(x, 1), y + BH); c.closePath(); c.fill(); };
    const pline = (x, y, col, a) => box(x - 0.75, y, 1.5, col, a);   // SKETCH rightwing-v: divider is a 1.5-unit fill
    const TX = BX0 + 6;   // text clears the leaning left edge by 2 at its top line
    dyn(() => {
      /* the edges measure from each gas's calm value and ignore its calm swing, so the bars sit still until a site disturbs the air */
      const dz = (v, c0, w) => { const d = v - c0; return Math.abs(d) <= w ? 0 : d - Math.sign(d) * w; };
      const pc = v => BW * Math.max(0, Math.min(100, v)) / 100, NS = 8, NV = 10, LA = ts > s + 1e-6 ? 9.1 : 8.3, LB = ts > s + 1e-6 ? 19.5 : 18.6;   // the two baselines: the text grows where a small screen scales it, so its pair sits lower; about 10 apart is 2 clear between the 9 and 10 px lines, centred in the bar (report() counts less as a hit) and keeps text()'s block-clear from pushing the value onto the bottom edge
      const cellUp = (y, txt, col) => { const tw = W_(txt, NS), xl = BXR + 1 - tw - 8, fT = -14 / BH;   // co2 / h2so4: a slanted hairline cell stood on the bar's top edge (the o2 cell's weight and alpha), the number inside it
        c.beginPath(); c.moveTo(lean(xl, 0), y); c.lineTo(lean(xl, fT), y - 14); c.lineTo(lean(BXR, fT), y - 14); c.lineTo(lean(BXR, 0), y);
        c.fillStyle = rgba(col, 0.28); c.fill();   // SKETCH rightwing-b: fill only, no outline
        text(txt, BXR + 1, y - 5, { size: NS, col, a: BRIGHT, align: "right", ls: 0 }); };
      /* human: n2 | o2 | trace */
      const o2 = 20.95 + dz(RF.o2n, 20.95, 0.05), n2 = 78, xo = BX0 + pc(n2), xt = BX0 + pc(n2 + o2), y0 = BY[0];
      box(BX0, y0, xo - BX0, C_TOP, 0.18); box(xo, y0, xt - xo, C_TOP, 0.28); box(xt, y0, BXR - xt, C_TOP, 0.28);   // SKETCH rightwing-b: fills a step brighter, they carry the shape now the outline is gone
      pline(xo, y0, C_TOP, 0.9);   // SKETCH rightwing-d: only the n2 | o2 divider; the o2 | trace divider sat 2 units in from the bar's end and read as a doubled edge
      text("human", TX, y0 + LA, { size: NS, col: C_TOP, a: BRIGHT, ls: 0 });
      text("n2 78", TX, y0 + LB, { size: NV, col: C_TOP, a: BRIGHT, ls: 0 });
      box(BXR - 2, y0, 2, C_TOP, 0.75);   // SKETCH rightwing-f: a lit end cap along the bar's leaning outer end
      cellUp(y0, "co2 " + (RF.co2n / 1e4).toFixed(2), C_TOP);
      text("o2", lean((xo + xt) / 2, (LA - 3) / BH), y0 + LA, { size: NS, col: C_TOP, a: 1, align: "center", ls: 0 });   // centred between the leaning edges at each text's own mid-height
      text(Math.round(RF.o2n) + "", lean((xo + xt) / 2, (LB - 3.5) / BH), y0 + LB, { size: NV, col: C_TOP, a: 1, align: "center", ls: 0 });
      /* lower: co2 | h2so4 | trace */
      const co = 96 + dz(RF.co2L, 96, 0.5), hs = 3.2 + dz(RF.h2so4, 3.2, 0.08), xh = BX0 + pc(co), xe = BX0 + pc(co + hs), y1 = BY[1];
      box(BX0, y1, xh - BX0, C_HULL, 0.18); box(xh, y1, xe - xh, C_HULL, 0.28); box(xe, y1, BXR - xe, C_HULL, 0.18);
      pline(xh, y1, C_HULL, 0.9);   // SKETCH rightwing-d: only the co2 | h2so4 divider; the h2so4 | trace divider doubled the bar's end
      text("lower", TX, y1 + LA, { size: NS, col: C_HULL, a: BRIGHT, ls: 0 });
      text("co2 " + Math.round(RF.co2L), TX, y1 + LB, { size: NV, col: C_HULL, a: BRIGHT, ls: 0 });
      box(BXR - 2, y1, 2, C_HULL, 0.85);   // SKETCH rightwing-f: lit end cap
      cellUp(y1, "h2so4 " + RF.h2so4.toFixed(1), C_HULL);
      /* the safe band under the breathed segment: o2 19.5 to 23.5, h2so4 2.0 to 4.5 */
      [[y0, xo, 19.5, 23.5, C_TOP], [y1, xh, 2.0, 4.5, C_HULL]].forEach(b => { const xa = lean(Math.min(BXR - 1, b[1] + pc(b[2])), 1), xb = lean(Math.min(BXR - 1, b[1] + pc(b[3])), 1), w = Math.max(2, xb - xa); c.fillStyle = rgba(b[4], 0.8); c.fillRect(Math.round(xa), b[0] + BH + 1, Math.round(w), 2); });   // SKETCH rightwing-v: safe band as one fill per bar
      tick(0, RF.cabin, C_TOP, String(Math.round(RF.cabin))); tick(0, RF.tL, C_HULL, String(Math.round(RF.tL)), 1);
      tick(1, RF.kpaN, C_TOP, String(Math.round(RF.kpaN))); tick(1, RF.kpaL, C_HULL, String(Math.round(RF.kpaL)), 1);
      tick(2, RF.rhN, C_TOP, String(Math.round(RF.rhN))); tick(2, RF.rhL, C_HULL, String(Math.round(RF.rhL)), 1);
    });
  }

  /* ======================= LOG (bottom centre) ======================= */
  function paintLog() {
    stat_(() => line(777, FL + 0.5, 1224, FL + 0.5, GOLD, STRUCT));
    dyn(() => {
      const src = window.Bridge && Bridge.log && Bridge.log.lines ? Bridge.log.lines() : D.log.map(l => ({ text: l[0], kind: l[1] === "!" ? "warn" : "", shown: l[0].length, typing: false }));
      const all = src.slice(-5), nw = all[all.length - 1], prior = all.slice(0, -1), n = prior.length, k = ts / s;
      const mark = l => /^(warn|err|crit)/.test(l.kind || "") ? "!" : ">", shownOf = l => l.text.slice(0, l.shown == null ? l.text.length : l.shown);
      const pcut = [];
      prior.forEach((l, i) => { const y = 905 + (i - (n - 4)) * 15, a = [0.55, 0.62, 0.7, 0.8][Math.max(0, Math.min(3, i - (n - 4)))];
        let pt = shownOf(l); const key = pt + "|" + k, hit = cutC.get(key);
        if (hit) { pt = hit.t; pcut[i] = hit.cut; }
        else { const room = 1206 - 806; c.font = `500 ${10 * k}px "IBM Plex Mono", monospace`; c.letterSpacing = (0.4 * k) + "px";
          let cu = false; if (c.measureText(pt).width > room) { cu = true; while (pt.length > 1 && c.measureText(pt + "…").width > room) pt = pt.slice(0, -1); pt += "…"; }
          c.letterSpacing = "0px"; pcut[i] = cu; if (l.typing !== true) { if (cutC.size > 200) cutC.clear(); cutC.set(key, { t: pt, cut: cu }); } }
        if (rec && rec.open) return;   // SKETCH rec-a: the open list takes these slots; lastLog still reports the lines
        c.save(); c.beginPath(); c.rect(780, y - 14, 1214 - 780, 20); c.clip();
        text(mark(l), 792, y, { size: 10, col: mark(l) === "!" ? CREAM : GOLD, a }); text(pt, 806, y, { size: 10, col: GREY, a, ls: 0.4 }); c.restore(); });
      const nowLeft = 1208 - W_(D.now, LBL());
      let end = null, cut = false;
      if (nw) {
        let nt = shownOf(nw); const room = nowLeft - 8 - 818;
        const nk = nt + "|" + k + "|" + room, nh = nwC.get(nk);
        if (nh) { nt = nh.t; cut = nh.cut; }
        else {
          c.font = `500 ${13 * k}px "IBM Plex Mono", monospace`; c.letterSpacing = (0.3 * k) + "px";
          if (c.measureText(nt).width > room) { cut = true; while (nt.length > 1 && c.measureText(nt + "…").width > room) nt = nt.slice(0, -1); nt += "…"; }
          c.letterSpacing = "0px";
          if (nwC.size > 200) nwC.clear(); nwC.set(nk, { t: nt, cut });
        }
        glow(CREAM, () => { text(mark(nw), 792, 988, { size: 13, col: mark(nw) === "!" ? CREAM : GOLD, a: 1 });
          const w = text(nt, 808, 988, { size: 13, col: CREAM, a: 1, ls: 0.3 });
          if (nw.typing) line(810 + w, 990.5, 818 + w, 990.5, CREAM, 0.9, STRONG);
          end = 818 + w; });
      }
      const X = x => W / 2 - 1000 * s + x * s;
      if (ph === "d") lastLog = { lines: all.map((l, i) => ({ text: l.text, kind: l.kind || "", shown: l.shown == null ? l.text.length : l.shown, cut: i === all.length - 1 ? cut : !!pcut[i] })),
        end: end == null ? null : X(end), nowLeft: X(nowLeft) };
      mic(D.now, 1208, 988, { a: NORMAL, align: "right" });   // shares the typed line's baseline
      /* the record row under the floor line (tabs left, play triangles right) and the open tab's rows */
      const boxes = [], hit = (key, l, t, r, b) => { const q = scrBox(l, t, r, b); boxes.push({ key, l: q[0], t: q[1], w: q[2] - q[0], h: q[3] - q[1] }); };
      if (rec) {
        const cxOf = i => 1208 - 3.5 * k - (5 - i) * 15 * k;
        const ht = rec.tris.find(t => t.key === rec.hov);
        let skip = Infinity;   // tabs reaching past this x give way to the hovered triangle's name
        if (ht) {
          const xr = cxOf(0) - 13.5 * k, xm = xr - tw(`500 ${10 * k}px "IBM Plex Mono", monospace`, (0.4 * k) + "px", ht.name) - 14 * k;
          skip = xm - 10 * k;
          text(">", xm, 971, { size: 10, col: GOLD, a: 0.8 });
          text(ht.name, xr, 971, { size: 10, col: C_TOP, a: BRIGHT, ls: 0.4, align: "right" });
        }
        let l = 792;
        rec.tabs.forEach(t => {
          const num = String(t.n), wn = W_(t.name, LBL()), r = l + wn + 4 * k + W_(num, 10), x0 = l;
          l = r + 14 * k;
          if (t.n > 0) hit(t.key, x0 - 4 * k, 960, r + 4 * k, 975);   // before the skip: a hidden tab keeps its button (focus, Shift+Tab)
          if (r > skip) return;
          const open = rec.open === t.name, lit = open || rec.hov === t.key;   // rec.open is the category name; keys are "cat-<name>"
          mic(t.name, x0, 971, t.n ? (lit ? { col: GOLD, a: BRIGHT } : {}) : { a: 0.55 });
          text(num, x0 + wn + 4 * k, 971, { size: 10, col: C_TOP, a: t.n ? BRIGHT : 0.55 });
          if (open) glow(GOLD, () => line(x0, FL + 0.5, r, FL + 0.5, GOLD, BRIGHT, 2));
        });
        rec.tris.forEach((t, i) => {
          const cx = cxOf(i), pts = [[cx - 3.5 * k, 967 - 4 * k], [cx - 3.5 * k, 967 + 4 * k], [cx + 3.5 * k, 967]];
          if (!t.on) { poly(pts, GOLD, QUIET, HAIR, true); return; }
          const fill = a => { c.fillStyle = rgba(GOLD, a); c.beginPath(); pts.forEach((p, j) => j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); };
          if (rec.hov === t.key) glow(GOLD, () => fill(BRIGHT)); else fill(NORMAL);
          hit(t.key, cx - 7.5 * k, 960, cx + 7.5 * k, 975);
        });
        if (rec.open) {
          const two = rec.rows.length > 4, R = two ? Math.min(6, Math.ceil(rec.rows.length / 2)) : rec.rows.length;
          rec.rows.slice(0, two ? 2 * R : R).forEach((o, i) => {
            const col = Math.floor(i / R), y = 950 - 15 * (R - 1 - i % R), xm = col ? 1002 : 792, xt = col ? 1016 : 806, room = (col ? 1206 : 990) - xt, hv = rec.hov === o.key;
            let pt = o.label; const ck = pt + "|" + k + "|" + room, ch = cutC.get(ck);
            if (ch) pt = ch.t;
            else { c.font = `500 ${10 * k}px "IBM Plex Mono", monospace`; c.letterSpacing = (0.4 * k) + "px";
              if (c.measureText(pt).width > room) { while (pt.length > 1 && c.measureText(pt + "…").width > room) pt = pt.slice(0, -1); pt += "…"; }
              c.letterSpacing = "0px"; if (cutC.size > 200) cutC.clear(); cutC.set(ck, { t: pt }); }
            text(">", xm, y, { size: 10, col: GOLD, a: 0.8 });
            text(pt, xt, y, { size: 10, col: hv ? GOLD : C_TOP, a: hv ? BRIGHT : NORMAL, ls: 0.4 });
            hit(o.key, col ? 998 : 788, y - 11, col ? 1210 : 996, y + 4);
          });
        }
      }
      recB = boxes;
      const sig = JSON.stringify(boxes.map(b => [b.key, Math.round(b.l), Math.round(b.t), Math.round(b.w), Math.round(b.h)]));
      if (sig !== recSig) { recSig = sig; document.dispatchEvent(new CustomEvent("hud:rec")); }
    });
  }

  /* ======================= LOG CONTROLLER ======================= */
  const HINTS = { burn: "hold anywhere · burn toward it", beacon: "click a beacon · set course · contact files it", fuel: "fuel refills when the burn stops" };
  let arrived = false, readSaid = false, inputT = -1e9;
  const hs = {};   /* hint id -> { count, text, n, t } */
  const clock = () => (api._clock ? api._clock() : performance.now());
  function nextLine() {
    const u = nearestUnread();
    return u ? "next signal: " + u.mark.name.toLowerCase() + " · " + u.label + " " + u.dir : null;
  }
  function pushHint(id) {
    const h = hs[id] || (hs[id] = { count: 0 });
    h.count++; h.text = HINTS[id]; h.n = null; h.t = null; Bridge.log.push(h.text, "loc");
  }
  function ctl() {
    if (!arrived || !window.Bridge || !Bridge.log || !Bridge.log.lines || !Bridge.hintNow) return;
    const id = Bridge.hintNow(), L = Bridge.log.lines(), now = clock();
    for (const k in hs) { const h = hs[k]; if (h.t == null) { for (let i = L.length - 1; i >= 0; i--) if (L[i].text === h.text) { h.n = L[i].n; h.t = now; break; } } }
    if (!id || !HINTS[id]) return;
    const h = hs[id];
    if (!h) { pushHint(id); return; }
    if (h.count >= 2 || h.t == null) return;
    const newer = L.filter(l => l.n > h.n).length;
    if (newer >= 5 || (inputT < h.t && now - h.t >= 20000)) pushHint(id);
  }
  function wire() {
    window.addEventListener("pointerdown", e => {   // first in line: a press on a mark steps the wing size and never reaches the steering
      const n = markAt(e); if (n < 0) return;
      e.stopImmediatePropagation(); e.preventDefault(); const m = marks()[n]; if (m.on) stepWing(m.d);
    }, true);
    window.addEventListener("pointermove", e => { hov = markAt(e); });
    ["pointerdown", "keydown"].forEach(t => window.addEventListener(t, () => { inputT = clock(); }, true));
    document.addEventListener("bridge:arrive", () => {
      if (!window.Bridge || !Bridge.log) return;
      arrived = true;
      const l = nextLine(); if (l) Bridge.log.push(l, "loc");
      const id = Bridge.hintNow && Bridge.hintNow(); if (id && HINTS[id]) pushHint(id);
    });
    document.addEventListener("xp:award", e => {
      if (!/^beacon-/.test(e.detail.id)) return;
      setTimeout(() => {
        if (!window.Bridge || !Bridge.log) return;
        const l = nextLine();
        if (l) Bridge.log.push(l, "loc");
        else if (!readSaid && live_()) { readSaid = true; const t = Bridge.activeMarks().length; Bridge.log.push("all signals read · " + t + " of " + t, "loc"); }
      }, 0);
    });
  }

  /* ======================= SPAN LINE (top centre) ======================= */
  const live_ = () => !!(window.Bridge && window.XP && Bridge.activeMarks && Bridge.CAM);
  function nearestUnread() {
    const B = window.Bridge;
    if (!live_()) return null;
    let best = null, bd = Infinity;
    for (const m of B.activeMarks()) {
      if (XP.has("beacon-" + m.id)) continue;
      const d = Math.abs(m.cam - B.camX); if (d < bd) { bd = d; best = m; }
    }
    if (!best) return null;
    return Object.assign({ mark: best, dir: best.cam < B.camX ? "west" : "east" }, spanDist(B.camX, best));
  }
  /* the span label's distance comes from HudModels.dist (shared with the bridge record rows) */
  function spanDist(camX, mark) {
    const B = window.Bridge;
    return window.HudModels.dist(mark.id, mark.cam, camX, B.CAM.max - B.CAM.min, B.LAND, B.SLOT);
  }
  /* the span line's marks and pin as 0..1 of the span: live from the bridge, else the sample */
  function spanNow() {
    if (!live_()) {
      const near = D.unread[D.span.next];
      return { read: D.read, unread: D.unread, near, you: D.you, dist: D.spanDist, unit: "AU", label: D.spanDist + " AU", nextId: null };
    }
    const B = window.Bridge, span = B.CAM.max - B.CAM.min, P = cam => (cam - B.CAM.min) / span, n = nearestUnread(), r = { read: [], unread: [], near: null, nextId: null, dist: null, unit: null, label: "" };
    for (const m of B.activeMarks()) {
      if (XP.has("beacon-" + m.id)) r.read.push(P(m.cam)); else r.unread.push(P(m.cam));
    }
    r.you = P(B.camX);
    if (n) { r.near = P(n.mark.cam); r.dist = n.dist; r.unit = n.unit; r.label = n.label; r.nextId = n.mark.id; }
    return r;
  }
  /* ======================= LEFT WING DATA ======================= */
  const LAMP_L = ["nomic", "chaos", "span", "unfrm", "cntc", "bcn", "sig", "rad", "dbr", "shear", "flip", "rift", "curr", "well"];
  /* the sample left wing in the shape the painters read (the fallback without Bridge / HudModels) */
  function leftSample() {
    const o = {}; ["contacts", "near", "blips", "ball", "sweep", "beacons", "spectrum", "str", "floor", "speed", "speedAt", "resNow", "dose", "g", "gFlip", "hullT", "hullTv", "lat", "vert", "width", "lampsL", "bid", "more", "sites"].forEach(k => { o[k] = D[k]; });
    o.brg = brgOf(D.blips[0]);
    o.rep = null;
    return o;
  }
  const dzO = {};   // per-instrument disturbance from the signatures, reused
  const sigRows = [], sigVis = [], sigMet = new Set(), dzRadar = [], DZK = ["drift", "drift2", "g", "rad", "str"];   // the signature monitor's fading rows (first-seen order), the visible three, the radar ghosts, the clamp keys
  const sigPool = [0, 1, 2, 3, 4, 5].map(() => ({ id: "", cls: "", inst: "", s: 0, a: 0, on: false, used: false, slot: -1, pat: [0, 0, 0] }));   // 3 live + fading
  const holdLat = { v: 0, t: -9 }, holdVert = { v: 0, t: -9 };
  const speedBuf = new Array(90).fill(0.03); let speedT = 0;
  const recC = new Array(300).fill(0), recU = new Array(300).fill(0); let recT = 0, recInit = false;   // hc3: field record, one value per 0.1 s (30 s): chaos with the ship's sensor noise, unfrm
  const strBuf = new Array(50).fill(0); let strT = 0;   // SKETCH v21b: str history, one value per 0.1 s (5 s)
  /* the left wing each frame, live from HudModels; spectrum and width come from the signal model */
  function leftNow(env) {
    const B = window.Bridge, HM = window.HudModels;
    if (!live_() || !HM || !env || !env.env || !env.st) return leftSample();
    const e = env.env, st = env.st, sys = HM.sys(), now = performance.now() / 1000, span = B.CAM.max - B.CAM.min, mpu = 408000 / span;
    const marks = B.activeMarks(), ct = HM.contacts(marks, B.camX), o = leftSample();
    const sg = env.r ? HM.signal(env.r, env.dt || 0, window.Instruments ? Instruments.now : now) : null;
    if (now - speedT >= 0.1) { speedT = now; speedBuf.push(st.speedN * 0.1); speedBuf.shift(); }
    o.speed = speedBuf; o.speedAt = st.speedN;
    o.contacts = ct.n;
    o.blips = [ct.nearest, ct.second].filter(Boolean).map(x => { const a = HM.blipAngle(x.mark, B.camX), r = x.dist / HM.RANGE; return [Math.cos(a) * r, Math.sin(a) * r]; });
    o.belev = [ct.nearest, ct.second].filter(Boolean).map(x => x.mark.oy);
    o.bid = [ct.nearest, ct.second].filter(Boolean).map(x => String(x.mark.id)); o.bun = [ct.nearest, ct.second].filter(Boolean).map(x => !!(window.XP && !XP.has("beacon-" + x.mark.id)));   /* SKETCH leftwing-x: un = not archived yet (drawn yellow) */   // SKETCH v23b: the ids of the first two, every other mark in range, and the sites in range
    o.more = marks.filter(m => Math.abs(m.cam - B.camX) < HM.RANGE && (!ct.nearest || m !== ct.nearest.mark) && (!ct.second || m !== ct.second.mark)).sort((p, q) => Math.abs(p.cam - B.camX) - Math.abs(q.cam - B.camX)).map(m => { const a = HM.blipAngle(m, B.camX), r = Math.abs(m.cam - B.camX) / HM.RANGE; return { b: [Math.cos(a) * r, Math.sin(a) * r], id: String(m.id), oy: m.oy, un: !!(window.XP && !XP.has("beacon-" + m.id)) }; });
    o.sites = (window.BridgeSites ? BridgeSites.SITES : []).filter(t => (!t.gate || (window.depthAlpha && depthAlpha(t.gate) > 0.5)) && Math.abs(t.x - B.camX) < HM.RANGE).map(t => { let h = 2166136261; for (let i = 0; i < t.id.length; i++) h = Math.imul(h ^ t.id.charCodeAt(i), 16777619) >>> 0; return { d: (t.x - B.camX) / HM.RANGE, met: sigMet.has("sg-" + String(h % 10000).padStart(4, "0")) }; });
    o.rec = { cv: e.chaos, uv: e.future, c: recC, u: recU };   // hc3: the field record, live values and the two 30 s buffers
    { const nu0 = nearestUnread(), rm = { sig: null, site: null };   // hc2-b: crude rim marks, each only at or past radar range
      if (nu0 && Math.abs(nu0.mark.cam - B.camX) >= HM.RANGE) rm.sig = { dir: nu0.dir, oy: nu0.mark.oy, label: nu0.label, n: o.contacts };
      let bs = null, bd = Infinity;
      (window.BridgeSites ? BridgeSites.SITES : []).forEach(t => { const dd = Math.abs(t.x - B.camX); if (t.x == null || !(!t.gate || (window.depthAlpha && depthAlpha(t.gate) > 0.5)) || dd < HM.RANGE || dd >= bd) return; bd = dd; bs = t; });
      if (bs) { let h = 2166136261; for (let i = 0; i < bs.id.length; i++) h = Math.imul(h ^ bs.id.charCodeAt(i), 16777619) >>> 0;
        rm.site = { d: bd, dm: bd * mpu, east: bs.x > B.camX, met: sigMet.has("sg-" + String(h % 10000).padStart(4, "0")) }; }
      o.rim = rm; }
    o.brg = ct.nearest ? ct.nearest.bearing : 0;
    o.near = ct.nearest ? (ct.nearest.mark.cam > B.camX ? "e " : "w ") + Math.round(ct.nearest.dist * mpu).toLocaleString("en-US") : "none";
    o.sweep = (now * 1.3) % (2 * PI);
    const un = marks.filter(m => !XP.has("beacon-" + m.id) && m.vis >= 0.5 && !m.fly), range = Math.min(B.W * 0.42, 560);
    const sc = un.map(m => B.markScreen(m)), cl = v => Math.max(-1, Math.min(1, v));
    o.beacons = sc.map(p => [cl((p.x - B.W / 2) / (B.W / 2)) * 0.9, cl((p.y - B.H / 2) / (B.H / 2)) * 0.9]);
    const nr = sc.filter(p => Math.abs(p.x - B.W / 2) < range && p.y > 0 && p.y < B.H).length;
    const nu = nearestUnread();
    o.ball = nu ? [nu.dir === "east" ? 0.8 : -0.8, 0.1] : null;
    o.str = HM.strength();
    if (sg) { o.spectrum = Array.from({ length: 32 }, (_, i) => sg.bars[Math.min(HM.BANDS - 1, Math.floor(i * HM.BANDS / 32))]);
      o.bars = Array.from(sg.bars); o.peaks = Array.from(sg.peaks); }   // SKETCH v21b: every bin and its slow peak-hold for the sound monitor
    if (env.r) o.voice = env.r.voice || "void";
    { const ev = [["nomic", e.nomic], ["jitter", e.jitter], ["frozen", e.frozen], ["sway", e.sway], ["chaos", e.chaos], ["echo", e.echo]].reduce((b, x) => (x[1] || 0) > (b[1] || 0) ? x : b, ["", 0]); o.envName = ev[1] > 0.05 ? ev[0] : ""; }
    if (now - strT >= 0.1) { strT = now; strBuf.push(o.str); strBuf.shift(); }
    o.strH = strBuf;
    if (!recInit) { recInit = true; recT = now; recC.fill(Math.max(0, Math.min(1, e.chaos + e.jitter * e.n1))); recU.fill(e.future); }
    else if (now - recT >= 0.1) { recT = now; recC.push(Math.max(0, Math.min(1, e.chaos + e.jitter * e.n1))); recC.shift(); recU.push(e.future); recU.shift(); }
    /* direction-finding spread from strength (D28); no contact, no spread */
    o.width = ct.nearest ? "±" + Math.round(Math.max(2, Math.min(45, 60 / Math.sqrt(Math.max(o.str, 1))))) + "°" : "—";
    o.resNow = e.res || 0;
    o.dose = sys ? (sys.dose < 0.1 ? sys.dose.toFixed(3) : sys.dose.toFixed(2)) : o.dose;
    o.g = (e.g || 0).toFixed(2);
    o.gFlip = (e.gAnom || 0) > 0.05 ? (now % 2.5) / 2.5 : 0;
    if (sys) { o.hullTv = Math.max(-100, Math.min(100, Math.round(sys.hullT))); o.hullT = o.hullTv + "°"; }
    /* aim Y clamped to the ship's y band as its steering does (voidship.js yLimits) */
    const vu = B.W / B.CAM.viewUnits, sh = B.ship, VB = window.Voidship && Voidship.BASE, bandMid = B.H * 0.42, bandHalf = VB ? B.H * VB.yBand - VB.size * 0.5 * Math.abs(Math.sin(sh && sh.pitch || 0)) : 0;
    const aim = sh && VB && sh.targetX != null && sh.targetY != null ? { dx: sh.targetX - sh.camX, dy: (Math.min(bandMid + bandHalf, Math.max(bandMid - bandHalf, sh.targetY)) - sh.y) / vu } : null;
    const tn = window.Instruments ? Instruments.now : now;
    const dr = HM.driftOf(B.vel, (st.vy || 0) / vu, st.angle, span, tn, aim);
    /* no contact: the rose shows the ship's own heading (toward the aim, else its facing), 0 north, 90 east */
    if (!ct.nearest) o.brg = brgOf(aim && Math.hypot(aim.dx, aim.dy) > 1e-6 ? [aim.dx, aim.dy] : [Math.cos(st.angle || 0) >= 0 ? 1 : -1, 0]);
    o.brg = ((o.brg % 360) + 360) % 360;
    if (o.blips[0]) o.brg = brgOf(o.blips[0]);   // the wing prints the first blip's bearing; the log and the report read the same value
    /* peak-hold (D32): the ship snaps to its aim so slip is a short spike; hold the largest |slip| per axis and let it fall linearly to the live value over 1.5 s */
    const hold = (h, v) => { const f = () => Math.max(0, 1 - (tn - h.t) / 1.5), shown = () => v + (h.v - v) * f();
      if (tn < h.t || Math.abs(v) >= Math.abs(shown())) { h.v = v; h.t = tn; } return shown(); };
    o.lat = hold(holdLat, dr.lat); o.vert = hold(holdVert, dr.vert);
    const hm = Math.hypot(o.lat, o.vert); if (Number.isFinite(o.brg) && Number.isFinite(hm)) { HM.live.brg = brgInt(o.brg); HM.live.slip = hm; } dr.min = Math.min(dr.min, hm); dr.max = Math.max(dr.max, hm);
    const ls = HM.leftLamps({ env: e, futureNow: B.futureNow, camX: B.camX, spanMin: B.CAM.min, spanMax: B.CAM.max, contacts: ct.n, beaconNear: nr > 0, str: o.str, dose: sys ? sys.dose : 0 }, now);
    /* error level (burst, and rad red) blinks at 1.1 Hz between its state and lit; lit does not blink */
    const on = Math.floor(now * 1.1 * 2) % 2 === 0;
    o.lampsL = ls.map((x, i) => [LAMP_L[i], x >= 2 && !on ? 1 : x]);
    /* signature rows: each id fades in over ~0.3 s and out over ~0.4 s; rows keep their slot (first-seen order) while live, a fading row stays until it reaches 0, at most three are shown (the most faded drop out); pooled, no per-frame allocation */
    { const dtf = Math.min(env.dt || 0.016, 0.1), ss = e.sig || []; o.sigT = now; o.site = e.site || "";
      for (let i = 0; i < sigRows.length; i++) sigRows[i].on = false;
      for (let i = 0; i < ss.length; i++) { const g = ss[i]; let r = null;
        for (let j = 0; j < sigRows.length; j++) if (sigRows[j].id === g.id) { r = sigRows[j]; break; }
        if (!r) { for (let j = 0; j < sigPool.length; j++) if (!sigPool[j].used) { r = sigPool[j]; break; }
          if (!r) continue;
          r.used = true; r.id = g.id; r.a = 0; r.slot = -1; r.met = sigMet.has(g.id); sigRows.push(r); }
        r.on = true; r.cls = g.cls; r.inst = g.inst; r.s = g.s; r.pat[0] = g.pat[0]; r.pat[1] = g.pat[1]; r.pat[2] = g.pat[2]; }
      for (let i = sigRows.length - 1; i >= 0; i--) { const r = sigRows[i]; if (r.slot < 0 && r.on) continue; r.a = r.on ? Math.min(1, r.a + dtf / 0.3) : Math.max(0, r.a - dtf / 0.4); if (!r.on && r.a <= 0) { r.used = false; r.slot = -1; sigRows.splice(i, 1); } }
      /* a row keeps its slot (0..2, the lowest free one) from when it first shows until its fade ends, so a live row never moves; a newcomer waits while all three are taken */
      for (let i = 0; i < sigRows.length; i++) { const r = sigRows[i]; if (r.slot >= 0) continue;
        for (let k = 0; k < 3; k++) { let free = true; for (let j = 0; j < sigRows.length; j++) if (sigRows[j].slot === k) { free = false; break; } if (free) { r.slot = k; break; } } }
      for (let i = 0; i < ss.length; i++) sigMet.add(ss[i].id); o.ids = sigMet.size;   // ids met: the HUD's own running set
      sigVis.length = 0; for (let i = 0; i < sigRows.length; i++) if (sigRows[i].slot >= 0) sigVis.push(sigRows[i]);
      o.sig = sigVis;
      /* the same contacts shake the white instruments (display only): each row's pattern, times strength and fade, summed per instrument and capped at 1; null when empty */
      if (!sigRows.length) o.dz = null;
      else { const z = dzO; z.drift = z.drift2 = z.g = z.rad = z.str = 0; dzRadar.length = 0;
        for (let i = 0; i < sigRows.length; i++) { const r = sigRows[i], w = r.a * (0.15 + 0.85 * r.s), p = r.pat, T = now;
          if (r.inst === "radar") { dzRadar.push(r); continue; }
          const v = 0.6 * Math.sin(T * p[0] * 5) + 0.4 * Math.sin(T * p[0] * p[1] * 5 + 1) + 0.2 * p[2] * Math.sin(T * 17 * p[2]);
          z[r.inst] += w * v;
          if (r.inst === "drift") z.drift2 += w * (0.6 * Math.cos(T * p[0] * 4.3) + 0.4 * Math.sin(T * p[0] * p[1] * 3.1)); }
        z.radar = dzRadar.length ? dzRadar : null;
        for (let i = 0; i < DZK.length; i++) z[DZK[i]] = Math.max(-1, Math.min(1, z[DZK[i]])); o.dz = z; } }
    o.rep = { str: o.str, brg: brgInt(o.brg), contacts: ct.n, second: ct.second ? Math.round(ct.second.bearing) : null, speed: st.speedN, resNow: o.resNow, dose: sys ? sys.dose : null,
      g: e.g || 0, gFlip: o.gFlip, ext: sys ? o.hullTv : null, lat: dr.lat, vert: dr.vert, cone: [dr.min, dr.max], lamps: ls,
      rec: [Math.max(...recC) - Math.min(...recC), Math.max(...recU) - Math.min(...recU)] };
    return o;
  }
  /* ======================= RIGHT WING DATA ======================= */
  const LAMP_R = ["drv 1", "drv 2", "drv 3", "drv 4", "ring", "fin t", "fin b", "bus", "cell", "cool", "lsp", "seal", "nav", "jnt"];
  /* the sample right wing in the shape the painters read (the fallback without Bridge / HudModels) */
  let qPeak = 0;   // SKETCH rightwing-j: the flight's max-Q, latched
  const PS = { x: 0, y: 0, t: 0 };   // SKETCH rightwing-n: the propellant's settling push, eased
  let mmLast = 0; const mmS = [];   // SKETCH rightwing-m: micrometeoroid strikes this flight, the last 24 kept for their pits
  function rightSample() {
    const o = {}; ["volt", "cells", "bus", "loads", "cabin", "cabSet", "fuel", "left", "hullInt", "fin", "thrust", "hot", "p", "rh", "rhv", "o2", "co2", "o2v", "co2v", "stress", "lampsR"].forEach(k => { o[k] = D[k]; });
    o.cabTrace = (() => { const a = []; for (let i = 0; i <= 30; i++) a.push(21 + 0.32 * Math.sin(i * 0.52 - 1.2));
      const fix = D.cabin - a[30]; return a.map((v, i) => v + fix * i / 30); })();
    o.rep = null;
    o.q = 8.6; o.qMax = 12.4; o.v = 0.4; o.gim = 2.4; o.gOn = true; o.gTh = 0.7; o.link = 0.85;   // SKETCH rightwing-i: ram pressure and nozzle gimbal fallbacks
    o.pg = 0; o.pax = 0;   // SKETCH rightwing-n: tank fallback, coasting in the void
    o.mmS =[1663, 1671, 1684, 1690, 1697].map(x => ({ x: x, t: -99 }));   // SKETCH rightwing-m: shield fallback, old pits
    o.kpaN = 101; o.rhN = 41; o.tL = 462; o.kpaL = 9200; o.rhL = 0; o.h2so4 = 3.2; o.co2L = 96; o.o2n = 20.88; o.co2n = 615;   // the life corner's raw numbers (the fallback)
    return o;
  }
  /* the right wing each frame, live from HudModels, the ship stats and tiles-sys */
  function rightNow(env) {
    const HM = window.HudModels;
    if (!live_() || !HM || !env || !env.env || !env.st) return rightSample();
    const sys = HM.sys(); if (!sys) return rightSample();
    const e = env.env, st = env.st, o = rightSample(), pnow = performance.now() / 1000, th = st.thrust || 0;
    const now = window.Instruments ? Instruments.now : pnow, r = env.r || {};   // one clock with critUntil and the cabin tile
    const bl = HM.busLoads(th, sys.hx, sys.omega, now, e), cl = HM.cells(th, bl.kW);
    o.volt = cl.volts; o.cells = cl.cells; o.bus = bl.kW;
    o.loads = [["drv", bl.drv], ["thm", bl.thm], ["lsp", bl.life], ["gnc", bl.gnc]].map(l => [l[0], l[1] * 8.4]);
    o.cabin = sys.cabT; o.cabSet = 21.0;
    o.cabTrace = HM.cabTrace(now, { frozen: e.frozen, chaos: r.chaos || 0, future: r.future || 0 }).samples;
    o.fuel = st.fuelN;
    if (st.burning && st.drain > 0) { const sec = Math.max(0, Math.round(st.fuel / st.drain)); o.left = Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0") + " left"; }
    else o.left = "full";
    o.hullInt = Math.round(sys.hullInt * 100);
    o.ship = e.ship || null;
    o.fin = Math.round(100 - 15 * Math.min(1, Math.abs(st.jet || 0)));   // fin load: dips with the vertical RCS jet
    const heat = Math.max(0, Math.min(1, Math.max(th, st.speedN || 0)));
    o.thrust = heat; o.hot = 0.8;
    { const v = (st.speedN || 0) * 240; o.q = 0.5 * 1.2 * (e.rho || 0) * v * v / 1000; qPeak = Math.max(qPeak, o.q); o.qMax = qPeak; o.v = st.speedN || 0; }   // SKETCH rightwing-i: dynamic pressure on the prow, q = rho v^2 / 2 in kPa (rho 1 = 1.2 kg/m3, full speed 240 m/s); 0 in the void
    { const dt = mmLast ? Math.min(0.25, pnow - mmLast) : 0, rate = 0.12 + 0.8 * (e.chaos || 0) + 2 * (st.speedN || 0); mmLast = pnow;   // SKETCH rightwing-m: strikes per second climb with the field's chaos and with speed
      if (Math.random() < rate * dt) { mmS.push({ x: 1660 + Math.random() * 40, t: pnow }); if (mmS.length > 24) mmS.shift(); }
      o.mmS = mmS; }
    o.pg = e.g || 0; o.pax = st.burning ? Math.max(0.3, th) : 0;   // SKETCH rightwing-n: what settles the propellant: gravity down, thrust aft
    o.link = e.link || 0;   // SKETCH rightwing-k: the uplink home, 1 at the uplink site and the mainland, 0 in open void
    o.gOn = !!st.burning; o.gTh = Math.max(0, Math.min(1, th)); o.gim = o.gOn ? Math.max(-1, Math.min(1, st.jet || 0)) * 6 : 0;   // SKETCH rightwing-i: the engine bell's pitch gimbal in degrees, steering with the vertical push while it burns, centred when cold
    o.p = sys.kpa.toFixed(1); o.rh = String(Math.round(sys.rh)); o.rhv = sys.rh / 100;
    o.o2 = sys.o2.toFixed(2); o.co2 = String(Math.round(sys.co2));
    o.o2v = Math.max(0, Math.min(1, (sys.o2 - 19) / 2.9)); o.co2v = Math.max(0, Math.min(1, sys.co2 / 1600));
    o.kpaN = sys.kpa; o.rhN = sys.rh; o.tL = sys.tL; o.kpaL = sys.kpaL; o.rhL = sys.rhL; o.h2so4 = sys.h2so4; o.co2L = sys.co2L; o.o2n = sys.o2; o.co2n = sys.co2;
    const si = { thrust: th, wear: sys.wear || 0, impact: sys.lastImpact, now: now, sway: e.sway || 0, jitter: e.jitter || 0 };
    o.stress = Array.from({ length: 157 }, (_, i) => HM.stress(-0.52 + i * 0.01, si));
    const ls = HM.rightLamps({ burning: st.burning, thrust: th, wear: sys.wear || 0, jet: st.jet, courseMark: st.courseMark, o2: sys.o2, co2: sys.co2, kpa: sys.kpa,
      busKW: bl.kW, thrustN: th, speedN: st.speedN || 0 }, now);
    const on = Math.floor(pnow * 1.1 * 2) % 2 === 0;
    o.lampsR = ls.map((x, i) => [LAMP_R[i], x >= 2 && !on ? 1 : x]);
    o.rep = { volts: o.volt, cells: o.cells.slice(), weakest: cl.weakest, bus: { life: bl.life, drv: bl.drv, thm: bl.thm, gnc: bl.gnc, kW: bl.kW }, cabT: sys.cabT, cabN: o.cabTrace.length,
      ship: e.ship ? { parts: Object.assign({}, e.ship.parts), hits: e.ship.hits.length, units: (e.ship.units || []).map(u => u.state + (u.part ? ":" + u.part : "")) } : null,
      fuel: o.fuel, left: o.left, hullInt: o.hullInt, fin: o.fin, heat: heat * 100, p: sys.kpa, rh: sys.rh, o2: sys.o2, co2: sys.co2, joint: HM.stress(HM.JOINT_U, si), ring: HM.stress(HM.RING_U, si), stressMin: Math.min.apply(null, o.stress), stressMax: Math.max.apply(null, o.stress), lamps: ls };
    return o;
  }
  const B_ = () => window.Bridge;
  function paintSpan() {
    const X0 = 200, X1 = 1800, Y = 88, X = p => Math.round(X0 + p * (X1 - X0)) + 0.5;
    const S = spanNow();
    if (ph === "d") lastSpan = { you: X(S.you), next: S.nextId, dist: S.near == null ? null : S.dist, unit: S.near == null ? null : S.unit, label: S.near == null ? null : S.label, dir: S.near == null ? null : (S.near < S.you ? "west" : "east"),
      unread: S.unread.length, read: S.read.length };
    if (ph === "d" && probe) spanLine = scrBox(X0 - 1, Y - (S.near != null ? 14 : 9), X1 + 1, Y + 10);
    stat_(() => {
      line(X0, Y + 0.5, X1, Y + 0.5, GOLD, NORMAL, STRONG); [X0, X1].forEach(x => line(x + 0.5, Y - 5, x + 0.5, Y + 6, GOLD, BRIGHT, STRONG));
      /* each read beacon is a level earned: a lit gold bead */
      /* every bead stays full size; ones under 12 px apart spread symmetric around their true x (a cluster stays centred) */
      const spread = (xs, D) => {
        let cl = xs.slice().sort((a, b) => a - b).map(x => ({ n: [x], m: x }));
        const ext = k => [k.m - (k.n.length - 1) * D / 2, k.m + (k.n.length - 1) * D / 2];
        for (let again = true; again;) {
          again = false;
          for (let i = 1; i < cl.length; i++) if (ext(cl[i])[0] - ext(cl[i - 1])[1] < D) {
            const n = cl[i - 1].n.concat(cl[i].n); cl.splice(i - 1, 2, { n: n, m: n.reduce((a, b) => a + b, 0) / n.length }); again = true; break;
          }
        }
        const out = []; cl.forEach(k => k.n.forEach((_, j) => out.push(k.m + (j - (k.n.length - 1) / 2) * D)));
        return out;
      };
      const bx = spread(S.read.map(p => X(p)), 12);
      c.save(); c.shadowColor = rgba(GOLD, 0.6); c.shadowBlur = 6 * s;
      bx.forEach(x => dot(x, Y + 0.5, 3.2, GOLD, 1));
      c.restore();
      spread(S.unread.map(p => X(p)), 10).forEach(x => { if (!bx.some(b => Math.abs(b - x) <= 9)) line(x, Y - 9, x, Y, GOLD, 1, STRONG); });
      const xl = live_() ? XP.level : S.read.length, nx = live_() ? XP.rankOf(xl).next : null;
      const bc = live_() ? Bridge.beaconCount() : { read: S.read.length, total: S.read.length + S.unread.length };
      text(bc.read + " / " + bc.total, X1, Y + 24, { size: 13, col: GOLD, a: 1, align: "right" });
      mic("read · lv " + xl + " · " + (nx == null ? "top rank" : "rank in " + (nx - xl)), X1, Y + 38, { align: "right" });
    });
    dyn(() => {
      const xy = X(S.you);
      if (S.near != null) {
        const xn = X(S.near);
        /* marks under the lit segment break it with a 5 px gap each side; a read one shows its dot in the gap */
        const lo = Math.min(xn, xy), hi = Math.max(xn, xy), GAP = 5;
        const rd = S.read.map(p => X(p)).filter(x => x > lo && x < hi), ur = S.unread.map(p => X(p)).filter(x => x > lo && x < hi);
        const brk = rd.concat(ur).sort((a, b) => a - b);
        glow(CREAM, () => { let a = lo; brk.forEach(x => { if (x - GAP > a) line(a, Y + 1, x - GAP, Y + 1, CREAM, BRIGHT, STRONG); a = Math.max(a, x + GAP); });
          if (hi > a) line(a, Y + 1, hi, Y + 1, CREAM, BRIGHT, STRONG); });
        rd.forEach(x => dot(x, Y + 0.5, 1.7, CREAM, 0.6));
        text(S.label, (xn + xy) / 2, Y + 18, { size: 11, col: CREAM, a: 1, align: "center" });
        text("+1 lv", xn, Y - 20, { size: 10, col: CREAM, a: 1, align: "center" });
        glow(CREAM, () => line(xn, Y - 14, xn, Y + 2, CREAM, 1, STRONG));
      }
      glow(CREAM, () => { line(xy, Y - 9, xy, Y + 10, CREAM, 1, STRONG); dot(xy, Y + 0.5, 4, CREAM, 1); });
      mic("you", xy + 8, Y - 5, { a: 0.9, col: CREAM });
    });
  }

  /* ======================= public API ======================= */
  /* each block draws in sketch coordinates under its own anchor: wings at the bottom corners, log + span centred */
  function paintAll() {
    const spanY = barB + 29.8 * s, s0 = s, ts0 = ts;
    blk = 0;
    const at_ = (ox, oyy, f) => { blk++; c.save(); c.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oyy); TA = dpr * s; TE = dpr * ox; TF = dpr * oyy; f(); c.restore(); };
    s = sB * wk; ts = Math.max(s, 0.9);   // the wings and the log draw at the HUD scale (uncapped base x step), anchored to their corners / bottom centre; the span line keeps the capped s
    at_(0, H - 1009 * s, paintLeft); at_(W - 2000 * s, H - 1009 * s, paintRight);
    at_(W / 2 - 1000 * s, H - 1009 * s - (wk > 1 ? 50 * s - 13 * sB : 0), paintLog);   // grown wings carry their floor line and readouts into the log's columns: the log rises above them
    s = s0; ts = ts0;
    at_(W / 2 - 1000 * s, spanY - 88.5 * s, paintSpan);
    if (ph === "d" && lay === "s") paintMarks();
  }
  /* ---- wing size: one SIZE - + stepper above the left wing's top-left, in screen px ---- */
  const wingOk = v => { const q = Math.min(W / 2000, H / 1009); return XL * q * v + 12 <= W / 2; };   // the left wing's inner edge (its floor line and readouts end at XL) keeps 12 px of the centre; the right wing mirrors it
  const wingFit = () => { wk = WSTEPS.filter(v => v <= wsv && (v === 1 || wingOk(v))).pop(); };
  const marks = () => { const sw = Math.min(W / 2000, H / 1009) * wk, y = H - 237 * sw - 33, i = WSTEPS.indexOf(wk), up = WSTEPS[i + 1];
    return [{ d: -1, x: 14 + 47, y, on: i > 0 }, { d: 1, x: 14 + 69, y, on: up != null && wingOk(up) }]; };   // cells 22 px wide, centred on x
  function paintMarks() {
    c.save(); c.setTransform(dpr, 0, 0, dpr, 0, 0); TA = dpr; TE = 0; TF = 0;
    const mk = marks(), Y = Math.round(mk[0].y) + 0.5, fx = 14.5, fy = Y - 10;
    /* SKETCH v3: a slanted tab about the old frame's centre, long sides on H (0.052), ends on V (0.2), fill alpha, no frame; two V hairlines split size / - / + */
    const tq = (x, v) => [x + 0.2 * (v - 10), Y + (x - 54.5) * 0.052 + v - 10];
    c.beginPath(); [[fx, 0], [fx + 80, 0], [fx + 80, 20], [fx, 20]].forEach((q, k) => { const p = tq(q[0], q[1]); if (k) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.closePath(); c.fillStyle = rgba(C_TOP, 0.12); c.fill();
    c.lineWidth = HAIR; c.strokeStyle = rgba(C_TOP, QUIET); c.beginPath(); [fx + 36, fx + 58].forEach(x => { const a = tq(x, 0), b = tq(x, 20); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }); c.stroke();
    c.font = '500 10px "IBM Plex Mono", monospace'; c.letterSpacing = "1px"; c.textBaseline = "alphabetic"; c.textAlign = "left"; c.fillStyle = rgba(GOLD, NORMAL); c.fillText("size", fx + 5, Y + 3.5);
    c.letterSpacing = "0px";
    mk.forEach((m, n) => { const h = hov === n && m.on, a = !m.on ? QUIET : h ? BRIGHT : NORMAL, X = Math.round(m.x) + 0.5;
      c.lineWidth = STRONG; c.strokeStyle = rgba(CREAM, a); c.beginPath(); c.moveTo(X - 4, Y); c.lineTo(X + 4, Y);
      if (m.d > 0) { c.moveTo(X, Y - 4); c.lineTo(X, Y + 4); }
      c.stroke(); });
    c.restore();
  }
  const markAt = e => { if (phone() || !painted || !cv || +getComputedStyle(cv).opacity < 0.5) return -1;
    if (e.target && e.target.closest && e.target.closest("a, button, .bnote, .genesis")) return -1;
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    return marks().findIndex(m => Math.abs(x - m.x) <= 11 && Math.abs(y - m.y) <= 12); };
  function stepWing(d) { const v = WSTEPS[WSTEPS.indexOf(wk) + d]; if (v == null || (d > 0 && !wingOk(v))) return; wsv = wk = v; Util.write(localStorage, Util.KEYS.HUD_WING, String(v)); dirty = true; }
  function mount(canvas) {
    cv = canvas; c = cv.getContext("2d"); if (!D) D = sampleData();
    cvF = document.createElement("canvas"); cvF.id = "bhud-fast"; cvF.setAttribute("aria-hidden", "true"); cv.parentNode.insertBefore(cvF, cv.nextSibling); cF = cvF.getContext("2d");   // the moving parts: stacked over #bhud, repainted every frame
    if (!LF) LF = leftSample();
    if (!RF) RF = rightSample();
    document.addEventListener("xp:award", () => { dirty = true; });
    document.addEventListener("site:genesis-done", () => { dirty = true; });
    wire();
  }
  const phone = () => !!(window.Bridge && Bridge.phone);   /* D25: a phone gets no HUD */
  function resize(w, h, d, bb) {
    if (phone()) return;
    W = w; H = h; dpr = d || 1; barB = bb == null ? BAR_B : bb; wingFit();
    sB = Math.min(W / 2000, H / 1009); s = Math.min(1, sB); ts = Math.max(s, 0.9);
    document.documentElement.style.setProperty("--hud-k", +(Math.max(1, sB) * wk).toFixed(4));   // the DOM parts' size factor, written on resize / step only
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + "px"; cv.style.height = H + "px";
    cvF.width = cv.width; cvF.height = cv.height; cvF.style.width = W + "px"; cvF.style.height = H + "px"; lastSlow = -1e9;
    rebuildStat();
  }
  function rebuildStat() {
    const live = c; clearTx();
    stat =document.createElement("canvas"); stat.width = cv.width; stat.height = cv.height;
    c = stat.getContext("2d"); bxS = []; lbS = []; rbS = []; txS = []; shS = []; ph = "s"; paintAll(); ph = "d"; c = live; dirty = false; fN = null;
  }
  function draw(env) {
    if (phone()) return;
    if (env && env.data) D = env.data;
    LF = leftNow(env);
    if (api._fix) Object.assign(LF, api._fix);   // SKETCH v15b: the shot script's fixture (dropped since v5, so the live speedAt etc. overrode it)
    RF = rightNow(env);
    ctl();
    if (live_()) { const bc = Bridge.beaconCount(), sig = bc.read + "/" + bc.total; if (sig !== beadSig) { beadSig = sig; dirty = true; } }   // the static span line follows the shared count
    if (dirty && stat) rebuildStat();
    paintLive(); painted = true;
  }
  function paintLive() {
    const t = performance.now(), slow = probe || !fN || t - lastSlow >= 50;   // slow canvas: text, lamps, static, ~20 Hz (a resize or a static rebuild zeroes lastSlow / fN)
    ph = "d";
    if (slow) { lastSlow = t; lay = "s";
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
      if (stat) c.drawImage(stat, 0, 0);
      bxD = []; lbD = []; rbD = []; txD = []; shD = []; ext = {}; paintAll();
      fN = [bxD.length, lbD.length, rbD.length, txD.length, shD.length]; fB = bxD.map(a => a.length); fE = Object.assign({}, ext); }
    else { bxD.length = fN[0]; bxD.forEach((a, i) => { a.length = fB[i] || 0; }); lbD.length = fN[1]; rbD.length = fN[2]; txD.length = fN[3]; shD.length = fN[4]; ext = Object.assign({}, fE); }   // the fast pass adds to the slow pass's report lists   // SKETCH r8c: the fast pass's own label boxes are dropped too (they piled up frame on frame and pushed every claimed fast-pass label away from its anchor)
    const live = c; lay = "f"; c = cF;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cvF.width, cvF.height);
    paintAll();
    c = live; lay = "s";
  }
  /* size checks in screen CSS px: smallest drawn/sketch font ratio, overlapping text pairs (other pairs closer than 4 * s, designed units only on overlap), text meeting the ship or a chevron, boxes and extents outside the canvas, the span line's box */
  function sizeChecks() {
    const tx = txS.concat(txD), sh = shS.concat(shD), hits = [], out = [], pad = 4 * s;   // same-row pairs, and stacked pairs overlapping horizontally, under 12 px apart at 2000 x 1009 are one unit (hit only if overlapping); every other pair counts when closer than 4 * s
    let textMin = null;
    tx.forEach((a, i) => {
      const q = a.px / a.sk; if (textMin == null || q < textMin) textMin = q;
      if (a.l < 0 || a.t < 0 || a.r > W || a.b > H) out.push(a.s);
      for (let j = i + 1; j < tx.length; j++) { const b = tx[j];
        if (a.s === b.s && Math.abs(a.l - b.l) < 0.5 && Math.abs(a.t - b.t) < 0.5) continue;
        const ox = Math.min(a.r, b.r) - Math.max(a.l, b.l), oy = Math.min(a.b, b.b) - Math.max(a.t, b.t);
        const g2 = Math.max(Math.max(a.sl, b.sl) - Math.min(a.sr, b.sr), Math.max(a.st, b.st) - Math.min(a.sb, b.sb));   // the pair's gap in the 2000 x 1009 layout
        if (Math.max(-ox, -oy) < (g2 < 12 && (Math.min(a.sb, b.sb) - Math.max(a.st, b.st) > 0 || Math.min(a.sr, b.sr) - Math.max(a.sl, b.sl) > 0) ? 1 : pad)) hits.push('"' + a.s + '" x "' + b.s + '" @' + Math.round((Math.max(a.l, b.l) + Math.min(a.r, b.r)) / 2) + "," + Math.round((Math.max(a.t, b.t) + Math.min(a.b, b.b)) / 2)); }
      sh.forEach(b => { if (Math.min(a.r, b.r) - Math.max(a.l, b.l) > -1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > -1) hits.push('"' + a.s + '" x ' + b.s + " @" + Math.round(a.l) + "," + Math.round(a.t)); }); });
    const sw = sB * wk, oy0 = H - 1009 * sw, wing = {};
    Object.keys(ext).forEach(k => { const e = ext[k]; wing["L." + k] = [e[0] * sw, oy0 + e[2] * sw, e[1] * sw, oy0 + e[3] * sw].map(v => +v.toFixed(1));
      if (k === "str" || k === "brg") return;   // bearing ticks: not screen boxes (see leftBoxes)
      if (e[0] * sw < 0 || e[1] * sw > W || oy0 + e[2] * sw < 0 || oy0 + e[3] * sw > H) out.push("ext:" + k); });
    if (busEnd) { wing.busRail = +(W - 2000 * sw + busEnd.rail * sw).toFixed(1); wing.busTxtR = +(W - 2000 * sw + busEnd.txtR * sw).toFixed(1); }
    let sb = spanLine ? spanLine.slice() : null;
    if (sb) tx.forEach(a => { if (a.blk === 4) { sb[0] = Math.min(sb[0], a.l); sb[1] = Math.min(sb[1], a.t); sb[2] = Math.max(sb[2], a.r); sb[3] = Math.max(sb[3], a.b); } });
    return { textMin: textMin == null ? null : +textMin.toFixed(3), textHits: hits, paint: { outside: out, wing }, spanBox: sb && { l: +sb[0].toFixed(1), t: +sb[1].toFixed(1), r: +sb[2].toFixed(1), b: +sb[3].toFixed(1) } };
  }
  /* the left wing's label boxes and drawn extents against the sketch bounds: overlaps between text boxes, extents outside */
  function leftBoxes() {
    const B_ = { x0: 0, x1: 800, y0: 755 /* SKETCH v70a: the speed reading (baseline 763, 10 px) tops at 756 */, y1: 1009 }, bx = lbS.concat(lbD), bad = [];
    let overlaps = 0, outside = 0;
    for (let i = 0; i < bx.length; i++) {
      const a = bx[i]; if (a.l < B_.x0 || a.r > B_.x1 || a.t < B_.y0 || a.b > B_.y1) { outside++; bad.push("out:" + a.s); }
      for (let j = i + 1; j < bx.length; j++) { const b = bx[j]; if (Math.min(a.r, b.r) - Math.max(a.l, b.l) > 0.5 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 0.5) { overlaps++; bad.push(a.s + "|" + b.s); } }
    }
    const lim = { str: [24, 204, 760, 1009], brg: [214, 486, 758, 1009]   /* SKETCH v69e: top 758 */, drift: [24, 205, 798, 893], nsGfx: [280, 466, 856, 930], nsAlert: [222, 272, 856, 920], nsStream: [222, 466, 928, 982], dial: [133, 393, 814, 965], g: [0, 800, 959, 985] };
    Object.keys(ext).forEach(k => { const e = ext[k], l = lim[k]; if (!l) return;
      const out = k === "str" || k === "brg" ? e[0] < e[2] - 4.5 || e[1] > e[3] + 4.5 : e[0] < l[0] - 0.5 || e[1] > l[1] + 0.5 || e[2] < l[2] - 0.5 || e[3] > l[3] + 0.5;
      if (out) { outside++; bad.push("ext:" + k + ":" + e.map(v => Math.round(v)).join(",")); } });
    const nd = LF && LF.rep && LF.rep.needle; if (nd && nd.len > nd.ring - 0.5) { outside++; bad.push("needle:" + nd.len + ">" + nd.ring); }
    const nm = LF && LF.rep && LF.rep.num;   // bearing number against the ring (+3), the spectrum box and the floor line
    if (nm && nd) { const dist = Math.hypot(Math.max(nm.l - 76, 0, 76 - nm.r), Math.max(nm.t - 850, 0, 850 - nm.b)); if (dist < nd.ring + 3 - 0.01) { overlaps++; bad.push("num:ring"); }
      if (nm.r > 127 && nm.b > 810) { overlaps++; bad.push("num:spectrum"); } }
    if (nd && nd.hdr) nd.hdr.forEach(r => { if (nd.tip[0] > r.l - 3 && nd.tip[0] < r.r + 3 && nd.tip[1] > r.t - 3 && nd.tip[1] < r.b + 3) { overlaps++; bad.push("needle:hdr"); } });
    const lab = LF && LF.rep && LF.rep.lab, ydr = LF && LF.rep && LF.rep.drift;
    const spT = lbD.filter(b => b.s === "speed" || / %$/.test(b.s)), strAbove = spT.length >= 2 && spT.every(b => b.b <= ycL(b.l) - 2 + 0.01);   // SKETCH v70a: 2 px clear above the rail (the rail is at off 0); was 834 // SKETCH v68b: "speed N %" sits above the speed trace's rail (835)
    const brgBelow = !!lab && lab.brg.length > 0 && lab.brg.filter(b => b.t < 790).every(b => b.t >= 758 - 0.01 && b.b <= 772 + 0.01 && b.r <= 394 + 0.01);   // SKETCH v69e: top bound 758   // SKETCH v68b: brg sits on the compass rail, baseline 776 (the 2nd-contact row below it is not this rule's)   // SKETCH v69a: brg baseline 768.5
    if (lab && !strAbove) { overlaps++; bad.push("strAbove"); }
    if (lab && !brgBelow) { overlaps++; bad.push("brgBelow"); }
    if (nd && nd.north && nd.len > nd.inner + 0.01) { outside++; bad.push("needle:inner"); }
    const nb = LF && LF.rep && LF.rep.bars;   // id labels: one per bar row, none on a bar, a sail or another label (text against text is in the pairs above)
    if (nb) { const vb = nb.rows.filter(r => !r.hid), ov = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 0.5 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 0.5;
      if (nb.ids.length < nb.rows.length) { overlaps++; bad.push("ids:" + nb.ids.length + "<" + nb.rows.length); }
      nb.ids.forEach(a => { if (!a.ok) { overlaps++; bad.push("idfit:" + a.s); }
        if (vb.some(r => ov(a, { l: r.xl, r: r.xr, t: r.t, b: r.b }))) { overlaps++; bad.push("idbar:" + a.s); }
        if (nb.sails.some(o => ov(a, o))) { overlaps++; bad.push("idsail:" + a.s); }
        nb.ids.forEach(b => { if (b !== a && a.s < b.s && ov(a, b)) { overlaps++; bad.push("idid:" + a.s + "|" + b.s); } }); }); }
    const lobe = LF && LF.rep && LF.rep.lobe;
    if (lobe && nd && nd.hdr && nd.hdr.some(r => lobe.top < r.b + 3 - 0.01)) { overlaps++; bad.push("lobe:hdr"); }
    if (ydr && ydr.hits > 0) { overlaps++; bad.push("drift:hits"); }
    const sl = lbD.find(b => b.s === "/100"), bl = lbD.find(b => b.s === "brg");
    const railGap = sl && bl ? +(bl.l - sl.r).toFixed(1) : null;
    ((LF && LF.rep && LF.rep.rimDrop) || []).forEach(s => bad.push("rim:dropped " + s));   // hc-p4: a rim text dropped within 4 px of a blip (not an overlap)
    return { overlaps, outside, strAbove, brgBelow, needle: nd ? { inner: nd.inner, len: nd.len } : null, drift: ydr || null, lobe: lobe || null, railGap, labels: bx.length, all: bx.map(a => ({ s: a.s, l: a.l, r: a.r, t: a.t, b: a.b })) /* SKETCH v69e: for check_v69 */, bad: bad.slice(0, 8) };
  }
  /* the right wing's text boxes: pairs touching (1 px pad); boxes past the 2000 x 1009 frame, or the bus split row's labels past the rail end */
  function rightBoxes() {
    const bx = rbS.concat(rbD), bad = [], re = busEnd ? busEnd.rail : 1870;
    let overlaps = 0, outside = 0;
    for (let i = 0; i < bx.length; i++) {
      const a = bx[i]; if (a.l < 1000 || a.r > 2000 || a.t < 0 || a.b > 1009) { outside++; bad.push("out:" + a.s); }
      for (let j = i + 1; j < bx.length; j++) { const b = bx[j]; if (Math.min(a.r, b.r) - Math.max(a.l, b.l) > -1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > -1) { overlaps++; bad.push(a.s + "|" + b.s); } }
    }
    if (busEnd && (busEnd.txtR > re || busEnd.row > re + 0.01)) { outside++; bad.push("bus:row"); }
    return { overlaps, outside, railEnd: re, rowEnd: busEnd ? busEnd.row : null, rowTextEnd: busEnd ? busEnd.txtR : null, labels: bx.length, bad: bad.slice(0, 8) };
  }
  function report() {
    if (c && LF && RF) { probe = true; try { paintLive(); } finally { probe = false; } }   // text boxes are recorded only here, never in a normal frame
    if (RF && RF.rep) RF.rep.boxes = rightBoxes();
    if (LF && LF.rep) { LF.rep.boxes = leftBoxes(); }
    const x0 = W / 2 - 1000 * s + 200.5 * s;
    const sc = sizeChecks();
    return { phone: phone(), painted, W, H, dpr, s, ts, barBottom: barB, span: Object.assign({ y: barB + 29.8 * s, x0, x1: x0 + 1600 * s }, lastSpan, { box: sc.spanBox }), log: lastLog, left: LF && LF.rep, right: RF && RF.rep, textMin: sc.textMin, textHits: sc.textHits, paint: sc.paint };
  }
  const api = { mount, draw, resize, report, sampleData, nearestUnread, wing: () => wk, k: () => Math.max(1, sB) * wk,
    setRec: r => { rec = r; }, recBoxes: () => phone() ? [] : recB.map(b => Object.assign({}, b)) };
  return api;
})();

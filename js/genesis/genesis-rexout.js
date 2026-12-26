/* genesis-rexout.js — Rex Immotus and Obrokxus come out of the womb already
   locked (beat `burst`), then fight in the open (beat `duel`); Rex crashes, drags himself to the cut and dies there, Obrokxus crushed beneath him,
   in the hole he tore, where he dies and stays as the gate while the womb sinks (beat `drop`, and after). Drawn in the
   held outside view, in front of the womb and the old ones. Positions are
   fractions of the frame, like the old ones' march in genesis-oldones.js.
   Everything steps in held beats; reduced motion: settled poses, no shake. */
window.GenRexOut = (function () {
  const G = window.Gen;
  const { clamp, mix } = Util;
  const smooth = t => t * t * (3 - 2 * t);

  const BURST = G.BEATS[G.idxOf("burst")].dur, SHED = G.BEATS[G.idxOf("shed")].dur, DUEL = G.BEATS[G.idxOf("duel")].dur, DROP = G.BEATS[G.idxOf("drop")].dur;
  const VK = 1.21;   // the void Rex's drawn height over the orange womb Rex's in the shed beat
  const VBODY = 1.338;   // the void body drawn at k = 1 is 911 px where the orange Rex is 681 px at the same h, so o.k = VK / VBODY
  const VKF = VK / VBODY;
  function vsit(h, o, fast) {   // how far the foot line sits above the void Rex's lowest stone point in pose o (what rexAnchors' melt.y was for the orange one): ay = floor - vsit puts his lowest stone on the floor
    if (fast) return -GenVoidForms.rexVoidPolys(o, 0, true).low * h * (o.k || VKF) / 1000;   // fast: no seams or reach in o (the walk's pose), so the stones' lowest point is all there is
    let lo = 1e9; GenVoidForms.rexVoidPolys(o).polys.forEach(l => { if (!l[2]) l[1].forEach(p => { lo = Math.min(lo, p[1]); }); });
    return -lo * h * (o.k || VKF) / 1000;
  }
  function seat(h, o) {   // vsit for a stepped pose (its adj carries base): seated as base is, so a lifted foot changes nothing above it
    if (!(o.adj && "base" in o.adj)) return vsit(h, o);
    const b = Object.assign({}, o, { adj: o.adj.base });
    return vsit(h, b) - (GenVoidForms.rexVoidPolys(o).lift - GenVoidForms.rexVoidPolys(b).lift) * h * (o.k || VKF) / 1000;   // the body lifts itself to its lowest stone: take the step's share back off
  }
  const TL = BURST + SHED;   // burst and shed are one timeline on the clock s since burst began; the duel starts at TL
  const DD = { crushB: 2.0, dieA: 0.6, dieB: 3.4, venomB: 4.0, camB: 3.5, sinkA: 3.5, meltA: 1.2, meltB: 5.6, floorT: 2.4 };   // drop seconds: the crush ends, the poison kills him (cool, joints dim), the camera is back at 1, the womb starts to sink
  /* the places: landX and grabX are fractions of the frame width (landX where the raised fist is once he lands, grabX where the hand closes on Obrokxus), landY the fist's height as a fraction of the frame; holeX how far in from the womb's middle (fraction of rx) the tear and its belly sit; the hole's middle is the womb's middle in y */
  const PL = { landX: 0.13, landY: 0.16, grabX: 0.16, holeX: 0.46 };
  const tearX = g => g.cx - PL.holeX * g.rx;

  /* drop: the crush ends and Rex dies of the poison lying in the hole, with Obrokxus crushed beneath him; the womb sinks round him and the
     torn rim stays open and dark: he is the gate. From cell 12 molten orange climbs his body from the floor in twelve held drawings (his own
     polygons coated in orange below a broken front, a low pool at his feet), he stays purple above it; once it covers him the orange lump slumps into the
     ramp in six held steps, held to DROP, when the ramp shows (d counts from the end of the duel, held at DROP) */
  function drop(ctx, d, dC) {   // d: the drawing's own time (the branch tests); dC: the same without the holds (the motion)
    const red = G.reduced, H = G.H, gz = wombG(), h = Math.min(2 * gz.ry, 0.86 * H);
    if (red) d = dC = DROP;
    const ease = (a, b) => smooth(clamp((dC - a) / (b - a), 0, 1));
    if (!red && DL.bh !== h) { OFFC = OFFC || document.createElement("canvas").getContext("2d"); DRY = []; CAP = null; const sv = G.shake; duel(OFFC, 50 / 12 + 1e-4); DRY.last = true; duel(OFFC, DUEL - 1 / 12 + 1e-4); G.shake = sv; DRY = null; }   // started cold (no duel before it): the duel drawn dry at a walk tick (solves the walk) and at its last tick settles the ball's place, as when it was played
    const gs = placed(ease(DD.sinkA, DROP - 0.1)), tx = tearX(gs);   // the womb as the places have it (sunk a little, as it always was; the sink is whole by the last drop tick, 5.917 s, so land tick 0 at d = DROP is the same womb, not a 6th step): the hole and the body ride it; bigTear draws the dark cut on the deflating womb
    const cell = Math.floor(d * 12), cc = dC * 12, tw = clamp((cc - 35) / 13, 0, 1), m = cc < 48 ? tw / 3 : clamp((cc - 40) / 4, 0, 6) / 6;   // cells 35 to 48 (about 1 s): the cover sinks into the slump (tw 0..1), a third of the way to the ramp at 48, whole at 64; cc: the continuous cell
    bigTear(ctx, gs, tx, 1, 0, gs.cy, gz.ry, cell > 35 ? undefined : TEAR_LIT);   // the length stays what it was before the sink; the sunk womb's clip trims an end that would pass its outline; lighter inside while purple Rex is drawn (until the slump)
    DC.venomA = 1;   // the infection never fades
    DC.seamMix = 0;   // he never changes colour: the orange front climbs him instead
    DC.cool = ease(0.6, 1.4);   // the stones go cold between them
    const held = f => { const k = Math.floor(cc); return mix(f(k), f(k + 1), smooth(cc - k)); };   // eased between the values held on cells
    DC.crack = held(k => k < 7.2 ? (k === 0 || k === 3 || k === 6 ? 1 : 0.7) : 1);   // the seams pulse wider twice before the cooling
    DC.chunks = CH.map(chunkOf); DC.melt = 0; DC.meltSink = false; DC.pose2 = undefined; DC.mix = 0; DC.rot = true;
    const glow = 0;
    DC.pose = "vBall"; DC.fist = 1; DC.raise = 1; DC.venAt = () => 99;   // as the duel's last tick draws him (the star and blisters are whole)   // he stays the ball the duel ended in, wrapped round Obrokxus
    const tl = LV.kx * tx + LV.ex, ref = GenVoidForms.rexVoidAnchors(0, 0, h, DC, ANC), sitD = vsit(h, DC);
    let ax = tl - ref.waist.x, ay = 0.87 * G.H - sitD + 0.03 * h;   // the duel's last cell: the ball's place
    if (DL.bh === h) { ax = DL.bx; ay = DL.by; }   // the ball stays where the duel settled it (the live womb deflates each frame, so tl never repeats: matching on it fell back to the formula, a jump)
    const ay0 = ay;
    GenVoidForms.rexVoidAnchors(ax, ay, h, DC, ANC);
    DBG.drop = { g: Object.assign({}, gs), tx, ax, ay, h, pose: DC.pose, sc: OBS * h, dirf: 1, glow, th: 0, cold: DL.bh !== h, venAt1: DC.venAt(1), venAt9: DC.venAt(9), cam: [G.cam, G.zoom, G.zoomDraw] };   // debug record: what drop drew last
    const sc = OBS * h;   // crushed under his fist, as on the duel's last frame (same place, facing and size)
    const F = 0.87 * G.H, sk = h * DC.k / 1000, P0 = GenVoidForms.rexVoidPolys(DC), ps = P0.polys;
    let by = ay;   // the height he is drawn at
    if (!red) {   // the breaths as a small bow of the trunk, set after ay, Obrokxus and ps (the front climbs the unbowed figure); collar and caps a quarter cell behind the chest
      const bow = lag => [[4, 7, 0.035], [9, 11, 0.028]].reduce((v, [a, b, an]) => v + (cc - lag > a && cc - lag < b ? an * Math.sin(Math.PI * (cc - lag - a) / (b - a)) ** 2 : 0), 0), an = bow(0), an2 = bow(0.25);
      if (an || an2) { DC.adj = dropBow(an, an2, undefined); by += (GenVoidForms.rexVoidPolys(DC, 0, true).lift - P0.lift) * sk; }   // the body lifts itself to its lowest stone (the back forearm): take the bow's share back off, so hips, feet and hands stay
    }
    foot();
    const amp = held(k => k < 1 ? 1 : k < 7.2 ? 0.5 : k < 16.8 && k % 3 === 0 ? 0.5 : 0);   // thrash halves, then a twitch every 3rd cell, then still
    for (let i = 0; i < 16; i++) { const t = i / 15; TP[i * 2] = ANC.grip.x + (1 - t) * 0.9 * sc; TP[i * 2 + 1] = ANC.grip.y + amp * 0.09 * sc * Math.sin(Math.PI * t) * Math.sin(t * 6); }   // the duel's last spine (grip under the chest, tail ahead)
    const dc = Math.floor(d * 12) / 12, DRAW_AT = [12, 14, 17, 19, 21, 23, 27, 29, 34, 36, 39, 41];   // the front's twelve shapes (cells): it runs from each to the next; each of six steps is half up, then whole two cells later
    const eF = dc >= 5.4 ? 1 : 0;   // 1 from cell 65: the ramp is whole and drop's end picture stands; before it the orange climbs him (drawn below)
    if (!red && (d < DROP || G.linear("land") <= 0)) {   // through the whole beat: the ramp covers it; while he flows in, not under the fill (the shards rest a little below the floor line), and once the ramp is closed only above F
      if (eF >= 1) { ctx.save(); ctx.beginPath(); ctx.rect(-1e4, -1e4, 2e4, 1e4 + F); ctx.clip(); rubble(ctx, 1e3); ctx.restore(); }
      else rubble(ctx, 1e3);
    }
    if (!red && DL.Fs) { debris(ctx, 1e4, DL.Fs, h, ease(3.0, 6.0), DC.seamMix); chips(ctx, h, DL.Fs, ease(3.0, 6.0), DC.seamMix); }   // the pieces he shed lie where they fell, melt with his plates and sink
    if ((G.beat === G.idxOf("drop") || G.linear("land") <= 0) && eF >= 1) mass(ctx, F);   // the land's ramp (land has it from then on)
    if (!red && eF < 1) {   // Rex stays purple; the orange climbs his body from the floor (his own polygons coated below a broken front, a low pool), then the lump slumps sagged into the ramp
      const sl = rexSil(ps, ax, ay0, h, sk, F), dx = sl.xs[1] - sl.xs[0];
      const j = DRAW_AT.filter(c => cell >= c).length, jn = DRAW_AT.filter(c => cc >= c).length;
      const jc = jn > 0 && jn < 12 ? jn + (cc - DRAW_AT[jn - 1]) / (DRAW_AT[jn] - DRAW_AT[jn - 1]) : jn, n = jc / 2;   // the continuous drawing number: j at each listed cell
      const yb = F - n / 6 * (F - sl.top + 0.03 * h), r = (sl.x1 - sl.x0) / h, sa = frontShape(Math.floor(jc), r), sb = frontShape(Math.ceil(jc), r);   // the front: a sixth of him higher per step (the sixth clears his top), its broken line morphing from shape to shape
      const along = (sh, u) => { let i = 1; while (i < sh.length - 1 && sh[i][0] < u) i++; return mix(sh[i - 1][1], sh[i][1], (u - sh[i - 1][0]) / (sh[i][0] - sh[i - 1][0])); };
      const front = x => {
        const u = clamp((x - sl.x0) / Math.max(1, sl.x1 - sl.x0), 0, 1);
        return yb + h * mix(along(sa, u), along(sb, u), jc - Math.floor(jc));
      };
      const fh = 0.03 * h * Math.min(n, 2), lw = 0.10 * h + 0.05 * h * n, le = lw / 2;   // the pool at his feet: low, flat under him, a little longer to the west
      const foot = x => x < sl.x0 ? F - fh * Math.max(0, 1 - (sl.x0 - x) / lw) : x > sl.x1 ? F - fh * Math.max(0, 1 - (x - sl.x1) / le) : F;
      const pool = x => x >= sl.x0 && x <= sl.x1 ? F - fh : foot(x);
      const xw = mix(sl.x0 - 0.4 * h, -56 - 1.3 * F, m), xe = mix(sl.x1 + 0.2 * h, G.W + 80 + 0.9 * F, m);   // how far the slumped lump has run: it ends in the same slopes
      const ramp = x => Math.min(F, GenPaint.rexSurfY(G.cam + (x - G.W * 0.5) / G.W));
      const fy = x => Math.min(F, front(x)), mode = cell > 35 ? "slump" : j === 12 ? "cover" : "climb";
      let pts, sq = 1, poke = 0;
      const coat = cut => {   // his outer contour (holes closed, strands out) in the ramp's two swatches, below the line `cut` (whole when null), never below F
        ctx.save(); ctx.beginPath();
        if (cut) { ctx.moveTo(cut[0][0], F); cut.forEach(q => ctx.lineTo(q[0], q[1])); ctx.lineTo(cut[cut.length - 1][0], F); } else ctx.rect(-1e4, -1e4, 2e4, 1e4 + F);
        ctx.closePath(); ctx.clip();
        ctx.drawImage(sl.img, sl.ox, sl.oy);   // lit, and the shade plane shifted down and right by the mound's offset: one flat plane, no islands
        ctx.restore();
      };
      if (cell > 35) {   // one lump: its start shape sagged (no vertical wall, steeper on the first step), then mixed to the ramp
        const k = cc < 48 ? 0.8 * tw : mix(0.8, 1, smooth(clamp((cc - 48) / 4, 0, 1)));   // the lump rises to four fifths as high as him, then to full over cells 48 to 52, and the coat still shows above it (it buries him from below, no pop from the cover)
        sq = 1 - 0.3 * k;   // the coat squashes toward the floor with the same k (anchored at F); the ridge follows the squashed top
        const r = 0.25 + 2.2 * m, sag = sl.xs.map((x, i) => k * (F - Math.min(pool(x), F - sq * (F - sl.y[i]))));
        for (let i = 1; i < sag.length; i++) sag[i] = Math.max(sag[i], sag[i - 1] - dx / r);
        for (let i = sag.length - 2; i >= 0; i--) sag[i] = Math.max(sag[i], sag[i + 1] - dx / r);
        pts = sl.xs.map((x, i) => [x, Math.min(F, Math.max(mix(F - sag[i], ramp(x), m), F - (x - xw) / 1.3, F - (xe - x) / 0.9))]);
        if (k < 1) { ctx.save(); ctx.translate(0, F); ctx.scale(1, sq); ctx.translate(0, -F); coat(null); ctx.restore(); }   // (the purple body is not drawn in the slump) the same two-swatch coat still shows above the lump (no rim)
        GenPaint.fillRidge(ctx, pts, F, "#c9581f", "#8a3512");   // the ramp's own two swatches
        if (k < 1) {   // in the columns where he still stands above the lump, the lump under him is plain shade: its light cap would cross him as a level stripe
          ctx.save(); ctx.beginPath(); let np = 0;
          const ks = Math.round(0.05 * G.H / dx), st = c => F - sq * (F - sl.raw[c]) + 0.035 * G.H;
          const bt = (c, a) => Math.max(pts[c][1], c - ks >= 0 && sl.raw[c - ks] < F ? st(c - ks) : Math.max(pts[c][1] + 0.06 * G.H * (1 - (c - a) / ks), st(a) + (a + ks - c) * dx)) - 1;   // the shade starts where his own top, shifted by the cap's offset, puts it: barely above the lump he keeps the lump's cap (no notch cut into it), tall above it he loses it all; west of his shifted tip the cap runs out on a slant, not a step
          for (let i = 0, a = -1; i <= pts.length; i++) {
            const pk = i < pts.length && F - sq * (F - sl.raw[i]) < pts[i][1] - 1;
            if (pk) { np++; if (a < 0) a = i; }
            else if (a >= 0) { if (i - a >= 4) { ctx.moveTo(pts[a][0] - dx / 2, F); ctx.lineTo(pts[a][0] - dx / 2, bt(a, a)); for (let c = a; c < i; c++) ctx.lineTo(pts[c][0], bt(c, a)); ctx.lineTo(pts[i - 1][0] + dx / 2, bt(i - 1, a)); ctx.lineTo(pts[i - 1][0] + dx / 2, F); ctx.closePath(); } a = -1; }   // a run under four columns is a spike: no tick cut into the cap for it
          }
          ctx.fillStyle = "#8a3512"; ctx.fill(); ctx.restore(); poke = np;   // the whole column, the gaps under his overhangs too: no cap block under his chin
        }
      } else {
        pts = sl.xs.map(x => [x, fy(x)]);
        if (j === 0) rexAtCut(ctx, ax, by, h, DC, sc, 1, glow, false);
        else {
          if (j < 12) {   // above the front: Rex as the duel left him
            ctx.save(); ctx.beginPath(); ctx.moveTo(pts[0][0], -1e4); pts.forEach(q => ctx.lineTo(q[0], q[1])); ctx.lineTo(pts[pts.length - 1][0], -1e4); ctx.closePath(); ctx.clip();
            rexAtCut(ctx, ax, ay, h, DC, sc, 1, glow, false);
            ctx.restore();
          }
          GenPaint.fillRidge(ctx, sl.xs.map(x => [x, pool(x)]), F, "#c9581f", "#8a3512");   // the pool
          coat(j < 12 ? pts : null);   // the coat: his own polygons below the front, down to the floor
        }
      }
      let ab = 0, e = 0, wo = 0, wr = 0, we = 1e9, ee = -1e9; const hf = F - 0.5 * (F - sl.top);
      ps.forEach(l => l[1].forEach(p => { const x = ax - p[0] * sk, i = clamp(Math.round((x - sl.xs[0]) / dx), 0, pts.length - 1); if (ay - p[1] * sk < pts[i][1] - 1e-6) ab++; }));
      pts.forEach((q, i) => { if (q[1] < hf) wo++; if (sl.raw[i] < hf) wr++; if (q[1] < F - 0.5) { we = Math.min(we, q[0]); ee = Math.max(ee, q[0]); } if (m === 1) e = Math.max(e, Math.abs(q[1] - ramp(q[0]))); });
      DBG.drop.hug = { cell, j, mode, share: (F - yb) / (F - sl.top), west: we, east: ee, wOrange: wo * dx, wRex: wr * dx, h, above: ab, builds: sl.builds, front: frontShape(Math.round(jc), r).map(q => { const x = sl.x0 + q[0] * (sl.x1 - sl.x0); return [Math.round(x), +((front(x) - F) / h).toFixed(3)]; }), shade: [0.05 * G.H / h, 0.035 * G.H / h], masses: sl.masses, solid: sl.solid, orphans: sl.orphans, strands: sl.nh, island: sl.isl / h, litPieces: sl.litPieces, litFlipped: sl.litFlipped, squash: sq, poke, rampErr: e, nan: pts.some(q => !(q[1] === q[1])) };   // debug record for dumps
    }
    DC.adj = undefined;   // the bow is this drawing's only: the duel and land never inherit it
  }
  const FRONTS = [   // the front's drawn shapes, one per drawing (j 1 to 11): [where the cuts break, as shares of his width; the slope of each cut in px]. Tilted treads no longer than a quarter of his width and short steep risers of uneven size, climbing ahead on his east flank: a faceted lip, never one long straight or level line, never a peak in the middle
    [[0.2, 0.26, 0.46, 0.52, 0.74, 0.8], [-0.35, -1.5, 0.3, -1.6, -0.4, -1.3, 0.35]], [[0.14, 0.2, 0.4, 0.62, 0.68, 0.88], [0.3, -1.4, -0.4, 0.35, -1.7, -0.3, 1.2]], [[0.22, 0.29, 0.5, 0.56, 0.78, 0.84], [-0.4, -1.3, 0.4, -1.5, -0.3, -1.4, 0.45]], [[0.12, 0.18, 0.38, 0.6, 0.66, 0.86], [-0.3, -1.6, 0.35, -0.45, -1.3, 0.3, 1.4]],
    [[0.24, 0.3, 0.52, 0.58, 0.76, 0.83], [0.35, -1.5, -0.35, -1.4, 0.4, -1.6, -0.3]], [[0.16, 0.22, 0.44, 0.66, 0.72, 0.9], [-0.4, -1.7, 0.3, -0.4, -1.2, 0.35, 1.3]], [[0.26, 0.33, 0.5, 0.56, 0.8, 0.86], [-0.3, -1.4, 0.45, -1.6, -0.35, -1.3, 0.3]], [[0.1, 0.17, 0.36, 0.58, 0.64, 0.84], [0.4, -1.5, -0.3, 0.4, -1.6, -0.4, 1.1]],
    [[0.2, 0.27, 0.48, 0.54, 0.74, 0.8], [-0.45, -1.3, 0.3, -1.7, -0.3, -1.2, 0.4]], [[0.15, 0.21, 0.42, 0.64, 0.7, 0.88], [-0.3, -1.6, 0.4, -0.35, -1.4, 0.3, 1.3]], [[0.25, 0.31, 0.5, 0.57, 0.78, 0.85], [0.3, -1.4, -0.4, -1.5, 0.35, -1.3, -0.3]]];
  function frontShape(j, r) {   // the points [share of his width, offset in h] of drawing j for a body r h wide: the cuts as set above, the line centred on the step's height
    const f = FRONTS[clamp(j, 1, FRONTS.length) - 1], u = [0].concat(f[0], 1), pts = [[0, 0]];
    for (let i = 1; i < u.length; i++) pts.push([u[i], pts[i - 1][1] + f[1][i - 1] * (u[i] - u[i - 1]) * r]);
    const mid = (Math.min(...pts.map(q => q[1])) + Math.max(...pts.map(q => q[1]))) / 2;
    return pts.map(q => [q[0], q[1] - mid]);
  }
  const SIL = { key: "", xs: null, raw: null, y: null, img: null, ox: 0, oy: 0, nh: 0, isl: 0, top: 0, x0: 0, x1: 0, builds: 0 };
  /* the coat as one canvas (built once): his outer contour with the holes closed, in the lit and shade swatches (each body mass lit where it is not under its own copy shifted down and right, flat, no island under 0.03 h) */
  const MASSES = [   // the body's big masses, back to front: [name, shade dx, shade dy (shares of G.H), his parts]
    ["farArm", 0.022, 0.016, ["farUpper", "farFore", "farShoulder"], 0.30, 0.65],   // + the band breaks (shares of the mass's height): the offset is x1.5, x1, x0.5 down the three bands
    ["farLeg", 0.022, 0.016, ["farThigh", "farShin", "farFoot"], 0.45, 0.80],
    ["nearLeg", 0.022, 0.016, ["nearThigh", "nearShin", "nearFoot"], 0.35, 0.70],
    ["trunk", 0.05, 0.035, ["belly", "chest"], 0.40, 0.75],
    ["nearArm", 0.05, 0.035, ["nearUpper", "nearFore", "nearShoulder"], 0.28, 0.60, 0.55]];   // the front mass, as big as the trunk: a broad light plane on the shoulder that tapers to nothing at 0.55 of its height (a thin edge the whole way down read as a pole)
  function coatImg(all, bb, h, parts) {
    const m = Math.ceil(0.02 * h + 0.05 * G.H) + 2, ox = Math.floor(bb[0]) - m, oy = Math.floor(bb[1]) - m, w = Math.ceil(bb[2]) + m - ox, ht = Math.ceil(bb[3]) + m - oy, N = w * ht;
    const mk = () => { const c = document.createElement("canvas"); c.width = w; c.height = ht; return c; }, cv = mk(), g = cv.getContext("2d", { willReadFrequently: true });
    g.translate(-ox, -oy); g.lineJoin = "miter"; g.miterLimit = 2; g.lineWidth = 0.02 * h; g.fillStyle = g.strokeStyle = "#000"; g.fill(all); g.stroke(all);   // the stroke closes the seams between plates
    const d = g.getImageData(0, 0, w, ht).data, sol = new Uint8Array(N), out = new Uint8Array(N), q = new Int32Array(N);
    let a = 0, b = 0; for (let i = 0; i < N; i++) sol[i] = d[i * 4 + 3] >= 128 ? 1 : 0;
    const push = i => { if (!sol[i] && !out[i]) { out[i] = 1; q[b++] = i; } };
    for (let x = 0; x < w; x++) { push(x); push(N - w + x); } for (let y = 0; y < ht; y++) { push(y * w); push(y * w + w - 1); }
    while (a < b) { const i = q[a++], x = i % w; if (x > 0) push(i - 1); if (x < w - 1) push(i + 1); if (i >= w) push(i - w); if (i < N - w) push(i + w); }   // the outside, flooded
    for (let i = 0; i < N; i++) if (!out[i]) sol[i] = 1;   // every hole closed
    const cls = new Uint8Array(N), mk0 = new Uint8Array(N), mst = [];   // 0 none, 1 lit, 2 shade
    for (let i = 0; i < N; i++) if (sol[i]) cls[i] = 2;   // a solid pixel in no mass is shade
    MASSES.forEach(M => {   // back to front: each mass is lit where it is not under its own shifted copy, and overwrites the ones behind it
      const c = mk(), cg = c.getContext("2d", { willReadFrequently: true }), ms = new Uint8Array(N), mo = new Uint8Array(N); let n = 0, lit = 0, a2 = 0, b2 = 0;
      cg.translate(-ox, -oy); cg.lineJoin = "miter"; cg.miterLimit = 2; cg.lineWidth = 0.02 * h; cg.fillStyle = cg.strokeStyle = "#000";
      M[3].forEach(nm => { if (parts[nm]) { cg.fill(parts[nm]); cg.stroke(parts[nm]); } });
      const md = cg.getImageData(0, 0, w, ht).data;
      for (let i = 0; i < N; i++) ms[i] = md[i * 4 + 3] >= 128 ? 1 : 0;
      const pm = i => { if (!ms[i] && !mo[i]) { mo[i] = 1; q[b2++] = i; } };
      for (let x = 0; x < w; x++) { pm(x); pm(N - w + x); } for (let y = 0; y < ht; y++) { pm(y * w); pm(y * w + w - 1); }
      while (a2 < b2) { const i = q[a2++], x = i % w; if (x > 0) pm(i - 1); if (x < w - 1) pm(i + 1); if (i >= w) pm(i - w); if (i < N - w) pm(i + w); }
      for (let i = 0; i < N; i++) if (!mo[i]) ms[i] = 1;   // the mass's own holes closed
      let my0 = ht, my1 = -1; for (let i = 0; i < N; i++) if (ms[i]) { const y = Math.floor(i / w); if (y < my0) my0 = y; if (y > my1) my1 = y; }
      for (let i = 0; i < N; i++) if (ms[i] && sol[i]) {
        const x = i % w, y = (i - x) / w, f = (y - my0) / Math.max(1, my1 - my0), s = M[6] ? 1.5 * Math.max(0, 1 - f / M[6]) : f < M[4] ? 1.5 : f < M[5] ? 1 : 0.5;   // three hard bands down the mass: wide light up top, thin near the floor
        const mx = Math.round(M[1] * G.H * s), my = Math.round(M[2] * G.H * s), sh = x >= mx && y >= my && ms[i - mx - my * w]; cls[i] = sh ? 2 : 1; n++; if (!sh) lit++; mk0[i] = 1; }
      mst.push({ name: M[0], px: n, lit: n ? +(lit / n).toFixed(3) : 0 });
    });
    let solid = 0, orphans = 0; for (let i = 0; i < N; i++) if (sol[i]) { solid++; if (!mk0[i]) orphans++; }
    const min = 0.03 * h, seen = new Uint8Array(N); let small = 1e9;
    const LIT_MIN = 0.005 * h * h, litPieces = []; let litFlipped = 0;   // a lit piece under this many px is a mark, not a limb: it becomes shade
    for (let s = 0; s < N; s++) { if (cls[s] !== 1 || seen[s]) continue;
      a = 0; b = 0; q[b++] = s; seen[s] = 1;
      while (a < b) { const i = q[a++], x = i % w;
        if (x > 0 && cls[i - 1] === 1 && !seen[i - 1]) { seen[i - 1] = 1; q[b++] = i - 1; } if (x < w - 1 && cls[i + 1] === 1 && !seen[i + 1]) { seen[i + 1] = 1; q[b++] = i + 1; }
        if (i >= w && cls[i - w] === 1 && !seen[i - w]) { seen[i - w] = 1; q[b++] = i - w; } if (i < N - w && cls[i + w] === 1 && !seen[i + w]) { seen[i + w] = 1; q[b++] = i + w; } }
      if (b < LIT_MIN) { for (let k = 0; k < b; k++) cls[q[k]] = 2; litFlipped++; } else litPieces.push(b); }
    litPieces.sort((u, v) => v - u);
    const pass = (c, flip) => { seen.fill(0); small = 1e9;   // islands of class c: flipped to the other class when under 0.03 h across
      for (let s = 0; s < N; s++) { if (cls[s] !== c || seen[s]) continue;
        let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1; a = 0; b = 0; q[b++] = s; seen[s] = 1;
        while (a < b) { const i = q[a++], x = i % w, y = (i - x) / w; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
          if (x > 0 && cls[i - 1] === c && !seen[i - 1]) { seen[i - 1] = 1; q[b++] = i - 1; } if (x < w - 1 && cls[i + 1] === c && !seen[i + 1]) { seen[i + 1] = 1; q[b++] = i + 1; }
          if (i >= w && cls[i - w] === c && !seen[i - w]) { seen[i - w] = 1; q[b++] = i - w; } if (i < N - w && cls[i + w] === c && !seen[i + w]) { seen[i + w] = 1; q[b++] = i + w; } }
        const sz = Math.min(x1 - x0 + 1, y1 - y0 + 1);
        if (sz < min && flip) for (let k = 0; k < b; k++) cls[q[k]] = 3 - c; else small = Math.min(small, sz); } };
    pass(1, true); pass(2, true); pass(1, false); let s1 = small; pass(2, false);
    const paint = (col) => { const c = mk(), id = c.getContext("2d").createImageData(w, ht);
      for (let i = 0; i < N; i++) if (cls[i]) { const k = cls[i] === 2 ? col.s : col.l, o = i * 4, al = d[o + 3]; id.data[o] = k[0]; id.data[o + 1] = k[1]; id.data[o + 2] = k[2]; id.data[o + 3] = al >= 128 ? al : 255; }
      c.getContext("2d").putImageData(id, 0, 0); return c; };
    return { ox, oy, masses: mst, solid, orphans, isl: Math.min(s1, small), litPieces, litFlipped, img: paint({ l: [201, 88, 31], s: [138, 53, 18] }) };   // the ramp's two swatches
  }
  /* Rex's silhouette top on the ramp grid: the smallest screen y of any polygon at each column (F where none), then fattened (the lowest point within 0.03 h either side, lifted 0.02 h); he does not move in drop, so built once */
  function rexSil(ps, ax, ay, h, sk, F) {
    const key = [ax, ay, h, G.W].join();
    if (SIL.key === key) return SIL;
    const xs = GenPaint.gridXs(-56, G.W + 80, 6).map(q => q[0]), dx = xs[1] - xs[0], raw = xs.map(() => F);
    ps.forEach(l => { const q = l[1].map(p => [ax - p[0] * sk, ay - p[1] * sk]); for (let i = 0; i < q.length; i++) {
      const a = q[i], b = q[(i + 1) % q.length], lo = Math.max(0, Math.ceil((Math.min(a[0], b[0]) - xs[0]) / dx)), hi = Math.min(xs.length - 1, Math.floor((Math.max(a[0], b[0]) - xs[0]) / dx));
      for (let c = lo; c <= hi; c++) { const u = b[0] === a[0] ? 0 : (xs[c] - a[0]) / (b[0] - a[0]); raw[c] = Math.min(raw[c], a[1] + (b[1] - a[1]) * u); } } });
    const r = Math.round(0.03 * h / dx);
    const y = raw.map((_, i) => { let v = F; for (let k = Math.max(0, i - r); k <= Math.min(xs.length - 1, i + r); k++) v = Math.min(v, raw[k]); return v < F ? v - 0.02 * h : F; });
    let top = F, x0 = 0, x1 = 0, f = true;
    y.forEach((v, i) => { top = Math.min(top, v); if (v < F) { if (f) x0 = xs[i]; x1 = xs[i]; f = false; } });
    const all = new Path2D(), bb = [1e9, 1e9, -1e9, -1e9], parts = {}; let nh = 0;   // his polygons in screen coordinates, all but the strands, and the same by body part
    ps.forEach(l => { if (l[2] === 1) { nh++; return; }   // l[2] = 1: a hanging strand (tagged by the rig)
      l[1].forEach((p, i) => { const X = ax - p[0] * sk, Y = ay - p[1] * sk;
        if (l[3]) { const pp = parts[l[3]] || (parts[l[3]] = new Path2D()); if (i) pp.lineTo(X, Y); else pp.moveTo(X, Y); }
        if (i) all.lineTo(X, Y); else all.moveTo(X, Y);
        bb[0] = Math.min(bb[0], X); bb[1] = Math.min(bb[1], Y); bb[2] = Math.max(bb[2], X); bb[3] = Math.max(bb[3], Y); });
      all.closePath(); if (l[3] && parts[l[3]]) parts[l[3]].closePath(); });
    Object.assign(SIL, { key, xs, raw, y, top, x0, x1, nh, builds: SIL.builds + 1 }, coatImg(all, bb, h, parts));
    return SIL;
  }
  /* the ramp: the land's band-0 surface, min(F, rexSurfY), drawn from the end of the drop on (land has it from then on) */
  function mass(ctx, F) {
    const W = G.W, pts = GenPaint.gridXs(-56, W + 80, 6).map(q => [q[0], Math.min(F, GenPaint.rexSurfY(G.cam + (q[0] - W * 0.5) / W))]);
    GenPaint.fillRidge(ctx, pts, F, "#c9581f", "#8a3512");
  }
  function mixHex(a, b, t) {
    const v = i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t);
    return "rgb(" + v(1) + "," + v(3) + "," + v(5) + ")";
  }

  /* FOOT is where the cut meets the floor (cutGeom reports it) */
  const FOOT = { x: 0, y: 0, nx: 0, ny: 0 };   // nx, ny: where the stream starts, the neck's top
  const WG = { cx: 0, cy: 0, rx: 0, ry: 0 };
  function foot() {   // where the cut meets the floor (cutGeom reads FOOT every frame)
    const W = G.W, H = G.H, fy = 0.87 * H;
    let tx = (CLX[CK] + CRX[CK]) / 2, ty = CY[CK];
    if (ty > fy - 2) {   // the tip is below the floor: the neck sits on the cut 0.12 H above where the cut meets the floor
      let k = CK;
      while (k > 0 && CY[k] > fy - 0.12 * H) k--;
      tx = (CLX[k] + CRX[k]) / 2; ty = CY[k];
      if (ty > fy - 2) ty = fy - 2;
    }
    FOOT.x = tx + 0.01 * W; FOOT.y = fy; FOOT.nx = tx; FOOT.ny = ty;
  }

  /* ---- burst: calm womb, the fist, the giant tear, Rex hauls out, the zoom in ---- */
  /* peek (the cut is open, he peeks), slip (slips out), fly (flies west, the camera pulls back), barge (Rex forces through), grab (the fist closes; stop: the hit-stop ends), land (he lands), set (close on the fist: strain),
     bite (the red starts), recoil (Rex rips the arm back), off (Obrokxus springs off), hover (he is where the duel finds him) */
  const TRY = 49 / 12;   // the try-out of his new body, ob1 to barge: 4.1 s rounded to a whole number of 1/12 s steps, so every 12 fps frame after it keeps its grid
  const BS = { peek: 1.4, slip: 2.5, fly: 4.0, ob0: 4.6, ob1: 7.4, calm: 7.9, hold: 7.7, pull: 8.3 + TRY, barge: 8.55 + TRY, chg0: 8.9 + TRY, chg1: 10.4 + TRY, grab: 10.6 + TRY, stop: 10.7 + TRY, land: 10.95 + TRY, rise: 11.25 + TRY, set: 11.55 + TRY, bite: 12.6 + TRY, recoil: 14.2 + TRY, off: 14.3 + TRY, hover: 15.0 + TRY, held: 15.6 + TRY, turn: 15.8 + TRY };   // ob0, ob1: Obrokxus's change (chaos 0 to 1); calm: he holds red until here; pull: the close camera is back at 1x; the peek ends in a short hold (PEEK_HOLD) with the head out   // chg0, chg1: Rex's change in the air; hover: Obrokxus is up and west; held: he has landed beside Rex; turn: unused
  const PH = BS.barge - 3.55, OSL = 1.8;   // from barge on every clock that feeds a drawing runs on what it was before the emergence was added: time after barge plus 3.55 (PH is a whole number of 1/12 s steps), his old slip OSL
  const WEST = 4.0;  // when Obrokxus reaches the west of the frame (his flight out of the tear lasts slip to here); he waits there until Rex barges
  const PEEK_HOLD = 0.2;   // the head stays out this long at the end of the peek (s)
  const ST = { x: 0.09, y: 0.09 };   // where Obrokxus hangs as the burst ends and the duel opens (W, H fractions: up and west of the fist)
  const CUT_AT = 0.8, CUT_OPEN = 0.6;   // when the cut starts to open from a point (s) and how long it takes to its rest shape
  const GP = { pose: "grip", fist: 1, face: -1 };
  const ANC = {};
  const SW = T => 0.26 + 0.08 * Math.sin(2 * Math.PI * (T - 11.95 - TRY) / 1.4);   // the holding arm's bend (pose2 curl mix) once Obrokxus is off, by seconds from the start of burst: it keeps swinging in and out, never straight
  const OBS = 0.24;  // Obrokxus's length in Rex's heights, the same in every shot of the fight (about 2.5 fist widths)

  function wombG() {   // the womb as drawFlesh gets it in burst, not deflated: the fight's places do not move
    const k = G.wombDeflate; G.wombDeflate = 0;
    const g = GenFlesh.fleshGeom(0);
    G.wombDeflate = k;
    return g;
  }
  function placed(sink) {   // the womb the places (cut, neck, foot) are laid out on: wombG with the top dropped 15% of the height, the base kept, 10% wider (sink 0..1)
    const g = wombG();
    if (!sink) return g;
    const ry2 = g.ry * (1 - 0.15 * sink);
    return { cx: g.cx, cy: g.cy + (g.ry - ry2), rx: g.rx * (1 + 0.10 * sink), ry: ry2 };
  }
  function landing(g) {   // where he lands holding Obrokxus: origin (x, y), the fist (gx, gy) and the chest (cx, cy); fills ANC. The fist is placed in the frame (his legs are cropped by the bottom edge)
    const h = Math.min(2 * g.ry, 0.86 * G.H);
    GP.pose = "grip"; GP.raise = 1; GP.pose2 = undefined; GP.mix = 0;
    const a = GenDuo.rexAnchors(0, 0, h, GP, ANC), x = PL.landX * G.W - a.grip.x, y = PL.landY * G.H - a.grip.y;
    const gr = GenDuo.rexAnchors(x, y, h, GP, ANC);
    return { x, y, h, gx: gr.grip.x, gy: gr.grip.y, cx: gr.chest.x, cy: gr.chest.y };
  }

  /* the cut: one tall pointed gash of straight segments, one flat red-black fill, no stroke. place() lays it out for this frame (u: how far it has opened along its
     length, 0..1; bulge 0..1 pushes the edges apart round screen height by, up to the old belly's width); cutPath traces it, cutGeom reports it */
  const CK = 12, CLX = new Float32Array(CK + 1), CRX = new Float32Array(CK + 1), CY = new Float32Array(CK + 1);
  const CJ = [1, 0.8, 1.1, 0.7, 1.05, 0.85, 1.15, 0.75, 1, 0.8, 1.1, 0.9, 1], CJR = [1, 1.1, 0.8, 1.05, 0.75, 1.1, 0.9, 1.15, 0.8, 1, 0.85, 1.1, 1];
  const CUT = { x: 0, w: 0 };
  let CGAP = 0;   // the widest gap of the cut in units of Wm: max over the points of env * (CJ + CJR)
  for (let k = 0; k <= CK; k++) CGAP = Math.max(CGAP, Math.sin(Math.PI * Math.pow(k / CK, 1.159)) * (CJ[k] + CJR[k]));
  let CRK = 1;   // 0..1: 0 is the slit Obrokxus squeezes out of (2 of his thicknesses long, 0.6 of one wide), 1 the full cut; only burst sets it below 1
  function place(g, tx, u, bulge, by, ryL) {
    const H = G.H, ck = CRK, hh = Math.min(2 * (ryL || g.ry), 0.86 * H), LF = 0.88 * 2 * (ryL || g.ry), WF = 0.113 * hh, L = u * (ck >= 1 ? LF : 0.14 * OBS * hh + (LF - 0.14 * OBS * hh) * ck), Wm = u * (ck >= 1 ? WF : 0.042 * OBS * hh / CGAP + (WF - 0.042 * OBS * hh / CGAP) * ck), top = g.cy - L / 2;   // the slit: 2 of his thicknesses long (0.14 sc), 0.6 of one at its widest (0.042 sc); sc = OBS * hh
    let w = 0;
    for (let k = 0; k <= CK; k++) {
      const t = k / CK, env = Math.sin(Math.PI * Math.pow(t, 1.159));   // widest a little below the middle
      const y = top + L * t + (k % 3 - 1) * 0.012 * L * env, dx = (k % 4 - 1.5) * 0.02 * L * env + 0.03 * L * (t - 0.5) * env;
      const e = (y - by) / (0.2 * L), bg = bulge > 0 && L > 0 ? bulge * 0.23 * hh * Math.exp(-e * e) * env : 0;
      CLX[k] = tx - (Wm * env * CJ[k] + bg) + dx; CRX[k] = tx + (Wm * env * CJR[k] + bg) + dx; CY[k] = y;
      w = Math.max(w, CRX[k] - CLX[k]);
    }
    CUT.x = tx; CUT.w = w;
  }
  function cutPath(ctx) {
    ctx.beginPath();
    ctx.moveTo(CLX[0], CY[0]);
    for (let k = 1; k <= CK; k++) ctx.lineTo(CLX[k], CY[k]);
    for (let k = CK; k >= 0; k--) ctx.lineTo(CRX[k], CY[k]);
    ctx.closePath();
  }
  function cutGeom(out) {
    out.x = CUT.x; out.top = CY[0]; out.bot = CY[CK]; out.w = CUT.w; out.tipX = (CLX[CK] + CRX[CK]) / 2; out.tipY = CY[CK];
    out.footX = FOOT.x; out.footY = FOOT.y; out.neckX = FOOT.nx; out.neckY = FOOT.ny;
    out.wcx = WG.cx; out.wcy = WG.cy; out.wrx = 0.94 * WG.rx; out.wry = 0.94 * WG.ry;   // the womb's clip, as bigTear draws it
    return out;
  }
  const TEAR_LIT = "#34090b";   // the duel's inside of the cut while purple Rex stands in front of it: halfway from #150204 to the womb's face beside it (#521012)
  function bigTear(ctx, g, tx, u, bulge, by, ryL, inside) {
    if (!(u > 0)) return;
    WG.cx = g.cx; WG.cy = g.cy; WG.rx = g.rx; WG.ry = g.ry;
    place(g, tx, u, bulge, by, ryL);
    ctx.save();
    const lv = GenFlesh.fleshGeom(0);   // the live womb: the dark cut is painted on it, so it sags and slides with it (the places above stay put)
    LV.kx = 1; LV.ky = 1; LV.ex = 0; LV.ey = 0;
    if (lv.cx !== g.cx || lv.cy !== g.cy || lv.rx !== g.rx || lv.ry !== g.ry) {
      const kx = lv.rx / g.rx, ky = lv.ry / g.ry;
      LV.kx = kx; LV.ky = ky; LV.ex = lv.cx - g.cx * kx; LV.ey = lv.cy - g.cy * ky;
      ctx.transform(kx, 0, 0, ky, LV.ex, LV.ey);
    }
    ctx.beginPath(); ctx.ellipse(g.cx, g.cy, 0.94 * g.rx, 0.94 * g.ry, 0, 0, 6.2832); ctx.clip();   // never outside the womb
    ctx.fillStyle = inside || "#150204";
    cutPath(ctx); ctx.fill();
    ctx.restore();
  }
  /* what of Rex is still inside the womb shows only through the cut: east of the cut's centre line is clipped to the cut, west of it is out in the open.
     ob (optional, with sc): Obrokxus on the path TP drawn behind him inside the same clips */
  const OBO = { path: null, face: 1, glow: 1, rimK: 0 };
  const LV = { kx: 1, ky: 1, ex: 0, ey: 0 };   // how bigTear moved the cut onto the live womb this frame (identity when the womb is not deflating)
  function cutClip(ctx, east, whole) {   // ctx.save() then the clip; the caller restores. whole: seated, clipped by the cut alone. The clip is the live cut, as bigTear paints it
    ctx.save();
    const m0 = ctx.getTransform();
    ctx.transform(LV.kx, 0, 0, LV.ky, LV.ex, LV.ey);
    ctx.beginPath();
    if (whole) cutPath(ctx), ctx.clip();
    else if (east) { ctx.rect(CUT.x, -G.H, G.W, 3 * G.H); ctx.clip(); cutPath(ctx); ctx.clip(); }
    else { ctx.rect(-G.W, -G.H, G.W + CUT.x, 3 * G.H); ctx.clip(); }
    ctx.setTransform(m0);
  }
  function rexAtCut(ctx, x, y, h, o, sc, face, glow, only, tf, tfR) {   // only: just inside the cut, none of him in the open; tf(ctx): a transform applied inside the clip; tfR(ctx): one applied to Rex alone, after Obrokxus is drawn
    for (let e = only ? 1 : 0; e < 2; e++) {
      cutClip(ctx, e === 1, !!only);
      if (tf) tf(ctx);
      if (sc && IMP !== 1) { OBO.path = TP; OBO.face = face; OBO.glow = glow; GenDuo.drawObrok1(ctx, 0, 0, sc, OBO); }
      if (tfR) tfR(ctx);
      if (IMP === 2) { ctx.restore(); continue; }   // the impact frame's Obrokxus layer: no Rex
      seen(ctx, o, x, y, h);
      if (o.k) {   // the void Rex: venom is red seams on his joins (his own venom times venomA), cool a flat tint of his stones
        o.tint = o.cool > 0 ? ["#59606a", 0.6 * o.cool] : undefined;
        const v0 = o.venom; o.venom = v0 * (o.venomA === undefined ? 1 : o.venomA);
        GenVoidForms.drawRexVoid(ctx, x, y, h, o);
        o.venom = v0;
      } else GenDuo.drawRex(ctx, x, y, h, o);
      ctx.restore();
    }
  }

  /* shed's recovery from the recoil as one travelled step, from r 0.3 on the pose clock: the far foot swings in an arc to its clutch place, down by 0.58, then the near foot, down by 0.8; a planted foot holds.
     Bones keep the drawing's own lengths and bend, so it starts on the drawing before it and ends on the clutch's legs */
  function recoilWalk(r, h, OX, ox, low) {
    const V = GenVoidForms.VPOSE, C = V.clutch, k = VGP.k, f = VGP.face === -1 ? -1 : 1;
    const at = (x, o) => GenVoidForms.rexVoidAnchors(x, 0, h, Object.assign({ k, face: VGP.face }, o), {});
    const e = 0.75 * 0.75 * (0.75 - 1), m0 = smooth(0.75) + e;   // the mix and origin as drawn at r 0.3, the live overshoot included
    const was = at(OX + h * (0.12 * smooth(0.75) + 0.085 * e), { pose: "pry", pose2: "recoil", mix: m0 });
    const end = at(OX + h * 0.17, { pose: "clutch" }), here = at(ox, { pose: "clutch" });
    const q1 = clamp((r - 0.3) / 0.28, 0, 1), q2 = clamp((r - 0.58) / 0.22, 0, 1), arc = q => Math.sin(Math.PI * q) ** 2;
    const up0 = C.legB[5] - mix(V.pry.legB[5], V.recoil.legB[5], m0);   // the recoil pose already has the far foot off the floor
    const near = { x: mix(was.footF.x, end.footF.x, smooth(q2)), up: 0.06 * arc(q2) };
    const far = { x: mix(was.footB.x, end.footB.x, smooth(q1)), up: up0 * (1 - smooth(q1)) + 0.07 * arc(q1) };
    const under = VGP.adj;
    const solve = dy => J => {
      if (under) under(J);
      UPPER.forEach(n => { J[n] = J[n].map((v, i) => i % 2 ? v + dy : v); });
      [["F", near], ["B", far]].forEach(([s, to]) => {
        const [hx, hy0, kx, ky, ox0, oy0] = J["leg" + s], a = Math.hypot(kx - hx, ky - hy0), b = Math.hypot(ox0 - kx, oy0 - ky), side = (ox0 - hx) * (ky - hy0) - (oy0 - hy0) * (kx - hx) < 0 ? -1 : 1;
        const hy = hy0 + dy, fx = C["leg" + s][4] + f * (to.x - here["foot" + s].x) / (h * k) - 0.08 * to.up, fy = C["leg" + s][5] - to.up;
        const D = Math.hypot(fx - hx, fy - hy), ux = (fx - hx) / D, uy = (fy - hy) / D;
        const d = D < a + b ? (a * a - b * b + D * D) / (2 * D) : D * a / (a + b), p = (D < a + b ? Math.sqrt(Math.max(0, a * a - d * d)) : 0) * side;
        J["leg" + s] = [hx, hy, hx + ux * d - uy * p, hy + uy * d + ux * p, fx, fy];
        J["foot" + s] = C["foot" + s].map((v, i) => v + (i % 2 ? fy - C["leg" + s][5] : fx - C["leg" + s][4]));
      });
    };
    // the hips take the drop (low) and rise over the hanging forearm, so that the lower of the two soles is on the floor; that rise eases in over the first 0.1 s
    const dy = low / (h * k * 1.09), R = GenVoidForms.rexVoidPolys(Object.assign({}, VGP, { adj: solve(dy) }));
    const lowest = feet => R.polys.reduce((m, l) => l[2] || (feet && !/Foot$/.test(l[3])) ? m : Math.min(m, ...l[1].map(p => p[1])), 1e9);
    const need = (lowest(true) - lowest()) / 1090 * smooth(clamp((r - 0.3) / 0.1, 0, 1));
    // the forearm swings up fast, so the hips do not follow it down: from the top of the rise (0.0435 at r 0.46) they are let go slowly, gone by 0.65
    const held = r < 0.46 ? 0 : 0.0435 * (1 - smooth(clamp((r - 0.46) / 0.19, 0, 1)));
    return solve(dy - Math.max(need, held));
  }

  /* Rex, with Obrokxus coiled in the near fist (glowing); the fingers go over him */
  function body(ctx, o, gx, gy, h, glow, bite, gait, hd) {   // Rex in pose options o with his near fist at (gx, gy), Obrokxus gripped in it (bite: coiled round the wrist, legs running with gait; hd 0.1: head bent down biting the forearm, else raised)
    const V = !!o.k;   // the void Rex: anchors and drawing from GenVoidForms, poison as red seams on his joins, no orange fingers
    if (V) GenVoidForms.rexVoidAnchors(0, 0, h, o, ANC); else GenDuo.rexAnchors(0, 0, h, o, ANC);
    const x = gx - ANC.grip.x, y = gy - ANC.grip.y, t = G.reduced ? 0 : G.t - TFZ - (shake() ? shake().h : 0), sc = OBS * h;
    if (o.fist > 0) { o.warm = glow; o.warmX = gx; o.warmY = gy; } else o.warm = 0;
    if (IMP !== 2) { if (V) { o.tint = undefined; GenVoidForms.drawRexVoid(ctx, x, y, h, o); } else GenDuo.drawRex(ctx, x, y, h, o); }
    seen(ctx, o, x, y, h);
    if (o.fist > 0 && IMP !== 1) {
      if (bite) {
        for (let i = 0; i < 16; i++) {
          const v = (i / 15 - 0.5) * 2, a = Math.abs(v);
          if (v <= 0) { TP[i * 2] = gx - 0.1 * sc * a * a * Math.sin(3.4 * a + t * 7); TP[i * 2 + 1] = gy - v * 0.5 * sc; }
          else if (hd === 0.1) { const u = 1 - v; TP[i * 2] = gx + sc * (0.14 * u * v + 0.26 * v * v); TP[i * 2 + 1] = gy + sc * (-0.36 * u * v + 0.04 * v * v); }   // biting: the neck arches out of the grip and down, the head on the near forearm
          else { TP[i * 2] = gx - 0.2 * sc * v * v; TP[i * 2 + 1] = gy - 0.65 * sc * v; }   // head raised clear of the fist
          if (SQM.a > 0) { const e = Math.sin(Math.PI * i / 15) * SQM.a * 0.07 * sc; TP[i * 2] += e * Math.sin(SQM.p + i * 0.9); TP[i * 2 + 1] += e * Math.cos(SQM.p * 1.3 + i * 0.7); }   // the squirm: a body wave along the path
        }
        if ((SQM.k > 0 || SQM.w > 0) && V) {   // the strike: the tail whips round and the sting goes into Rex's wrist, the rest of the tail follows
          const wx = x + ANC.wristF.x - TP[0], wy = y + ANC.wristF.y - TP[1], k = SQM.k * SQM.k * (3 - 2 * SQM.k), wl = Math.hypot(wx, wy) || 1;
          const cx = -wx / wl * 0.3 * sc * SQM.w, cy = (-wy / wl * 0.3 - 0.12) * sc * SQM.w;   // the wind-up: the tail coils back from the wrist and up, the strike drives it from there
          for (let i = 0; i < 8; i++) { const w = (1 - i / 8) * (1 - i / 8); TP[i * 2] += w * (cx * (1 - k) + wx * k); TP[i * 2 + 1] += w * (cy * (1 - k) + wy * k); }
        }
        GenDuo.drawObrok1(ctx, 0, 0, sc, { path: TP, face: -1, glow, gait, rimK: 0 });
        if (SQM.k > 0 && V || SQM.w > 0) {   // the sting tip drawn 1.5x his normal tail tip, in his red with a dark edge, so it reads at the home camera
          let dx = TP[0] - TP[4], dy = TP[1] - TP[5]; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
          ctx.fillStyle = "#e8544e"; ctx.strokeStyle = "#3a1214"; ctx.lineWidth = Math.max(1, 0.006 * sc); ctx.lineJoin = "round";
          ctx.beginPath(); ctx.moveTo(TP[0] - dx * 0.04 * sc - dy * 0.045 * sc, TP[1] - dy * 0.04 * sc + dx * 0.045 * sc); ctx.lineTo(TP[0] + dx * 0.165 * sc, TP[1] + dy * 0.165 * sc);
          ctx.lineTo(TP[0] - dx * 0.04 * sc + dy * 0.045 * sc, TP[1] - dy * 0.04 * sc - dx * 0.045 * sc); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
      } else GenDuo.drawObrok1(ctx, gx, gy, sc, { pose: "held", face: -1, glow, t, rimK: 0 });
      if (!V) GenDuo.drawRexFingers(ctx, x, y, h, o);
    } else if (o.fist > 0 && !V && IMP === 1) GenDuo.drawRexFingers(ctx, x, y, h, o);
  }
  const DV = { pose: "dive", face: -1, fist: 0 };
  function obPath(hx, hy, sc, mode, wig) {   // Obrokxus's spine, tail tip first, the head at (hx, hy): mode 0 peeking out west, tail inside; 1 running west, head turned back
    for (let i = 0; i < 16; i++) {
      const t = i / 15;
      let x = hx + (1 - t) * sc, y = hy + (1 - t) * 0.04 * sc + 0.1 * sc * Math.sin(Math.PI * t) * Math.sin(wig + t * 6);
      if (mode && t > 0.8) { const u = (t - 0.8) / 0.2; x = hx + 0.2 * sc + 0.14 * sc * u * u; y = hy - 0.02 * sc - 0.16 * sc * u; }
      TP[i * 2] = x; TP[i * 2 + 1] = y;
    }
  }
  const COILA = [];   // the sketch's coil (the curve of genesis-voidforms.js, y flipped so the tail coils low and torso and head rise, x mirrored for west) as 15 segment angles, tail first, at equal chord steps
  (function () {
    const C = [[0.50, 0.27], [0.66, 0.24], [0.72, 0.10], [0.58, 0.03], [0.38, 0.03], [0.14, 0.12], [0.05, 0.28], [0.14, 0.42], [0.36, 0.47],
      [0.58, 0.43], [0.69, 0.52], [0.65, 0.64], [0.56, 0.71], [0.42, 0.77], [0.30, 0.85], [0.30, 0.94], [0.42, 1.0]], d = [], per = 30;
    for (let i = 0; i < C.length - 1; i++) {
      const p0 = C[Math.max(i - 1, 0)], p1 = C[i], p2 = C[i + 1], p3 = C[Math.min(i + 2, C.length - 1)];
      for (let j = 0; j < per + (i === C.length - 2 ? 1 : 0); j++) {
        const t = j / per, t2 = t * t, t3 = t2 * t, q = [0, 0];
        for (let c = 0; c < 2; c++) q[c] = 0.5 * (2 * p1[c] + (p2[c] - p0[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t3);
        d.push(q);
      }
    }
    const n = d.length, walk = D => { const o = [0]; let j = 0; for (let k = 0; k < 15; k++) { let m = j + 1; while (m < n - 1 && Math.hypot(d[m][0] - d[j][0], d[m][1] - d[j][1]) < D) m++; o.push(m); j = m; } return o; };
    let lo = 0.005, hi = 0.5;
    for (let it = 0; it < 40; it++) { const mid = (lo + hi) / 2; if (walk(mid)[15] >= n - 1) hi = mid; else lo = mid; }
    const ix = walk(hi);
    for (let k = 0; k < 15; k++) COILA.push(Math.atan2(-(d[ix[k + 1]][1] - d[ix[k]][1]), -(d[ix[k + 1]][0] - d[ix[k]][0])));
    for (let i = 2; i >= 0; i--) {   // the tail end of the coil was a hook (bends of -1.28 and -1.41 rad between its first three segments): each bend now at most 0.2, 0.28, 0.35 rad toward the tip, the rest of the coil untouched
      const b = COILA[i + 1] - COILA[i], bw = b - 2 * Math.PI * Math.round(b / (2 * Math.PI)), cap = 0.2 + 0.075 * i;
      COILA[i] = COILA[i + 1] - Math.max(-cap, Math.min(cap, bw));
    }
  })();
  const QL = new Float64Array(15), QS = new Float64Array(15), QA = new Float64Array(15), QB = new Float64Array(15),QC = new Float64Array(32), wrapA = a => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));
  function chain(ang, hx, hy, out) { out[30] = hx; out[31] = hy; for (let i = 14; i >= 0; i--) { out[i * 2] = out[i * 2 + 2] - QL[i] * Math.cos(ang[i]); out[i * 2 + 1] = out[i * 2 + 3] - QL[i] * Math.sin(ang[i]); } }
  const SPAS = [2.95, 3.6, 4.25, 4.95, 5.55, 6.3];   // his spasms (authored times, 0.55 to 0.75 s apart): each jack-knifes him toward the coil within 0.1 s and opens him over 0.35 s
  function obPain(s) { return smooth(clamp((s - BS.slip - 0.15) / 0.55, 0, 1)) * (1 - smooth(clamp((s - BS.ob1 + 0.9) / 0.6, 0, 1))); }   // 0 until slip + 0.15, 1 by slip + 0.7, 1 until ob1 - 0.9, back to 0 at ob1 - 0.3 (the pain ends with the change)
  function obSpasm(s) { let m = 0; for (let k = 0; k < SPAS.length; k++) { const d = s - SPAS[k]; if (d > 0) m = Math.max(m, d < 0.1 ? smooth(d / 0.1) : 1 - smooth(clamp((d - 0.1) / 0.35, 0, 1))); } return m; }   /* the release over 0.35 s: on twos one half-open drawing between tight and open (rs21f: tight to open in one read as a glitch), and done before the next open hold (0.5 s left a curl, open, curl flash) */
  const SPE = [1.5, 1.9, 2.26], QD = new Float64Array(15);   // the early spasms, at the start of his three stalls in the tear (each lashes open as the stall ends); per segment, how far outside the tear it is (0 at the lips, 1 half a body length out)
  const obSpasmE = s => { let m = obSpasm(s); for (let k = 0; k < SPE.length; k++) { const d = s - SPE[k]; if (d > 0) m = Math.max(m, 0.67 * (d < 0.12 ? smooth(d / 0.12) : 1 - smooth(clamp((d - 0.12) / 0.25, 0, 1)))); } return m; };   // a third of the way to the coil (the later ones go half)
  const obPainE = s => Math.max(obPain(s), smooth(clamp((s - BS.peek) / (BS.slip - 0.3 - BS.peek), 0, 1)) * (1 - smooth(clamp((s - BS.slip - 0.05) / 0.35, 0, 1))));   // the pain while he comes through: 0 at the first frame his head is out, 1 by slip - 0.3, then it hands over to obPain by slip + 0.4 (0 there, so obPain alone from then on)
  function obOutW(sc) { for (let i = 0; i < 15; i++) QD[i] = smooth(clamp((BC.tx - 0.5 * (TP[i * 2] + TP[i * 2 + 2])) / (0.5 * sc), 0, 1)); }
  const OBT = new Float64Array(15), OBD = new Float64Array(15);
  function obAdd(a, s, wsp, wt) {   // adds the pain to segment angles a (tail first): two waves travelling tail-ward (2.3 and 3.7 cycles a second), the spasms, the big convulsion at ob1; with wt (before slip + 0.4) the emergence's pain, each segment weighted by wt
    const pn = wt ? obPainE(s) : obPain(s), hs = 0.5 * (wt ? obSpasmE(s) : obSpasm(s)) * pn, sp = hs * wsp, u = (s - BS.ob1 + 0.95) / 0.35;
    const cv = u > 0 && u < 1 ? 0.6 * smooth(clamp(u / (0.08 / 0.35), 0, 1)) * (1 - smooth(clamp((u - 0.4) / 0.6, 0, 1))) : 0;
    const o0 = OBT; for (let i = 0; i < 15; i++) o0[i] = a[i];
    for (let i = 0; i < 15; i++) {
      const am = 0.35 - 0.23 * i / 14, q = 14 - i, w = wt ? wt[i] : 1;
      a[i] += w * pn * am * (0.55 * Math.sin(14.45 * s - 0.45 * q) + 0.5 * Math.sin(23.25 * s - 0.7 * q + 1.3));
      if (sp > 0) a[i] += w * sp * wrapA(COILA[i] - a[i]);
      if (cv > 0) a[i] += cv * (0.45 * Math.sin(Math.PI * i / 14) + 0.5 * Math.sin(34 * (s - BS.ob1 + 0.95) - 0.6 * q) * (0.4 + 0.6 * (1 - i / 14)));
    }
    for (let i = 0; i < 15; i++) OBD[i] = wrapA(a[i] - o0[i]);
    const pw = smooth(clamp((s - BS.peek) / 0.3, 0, 1)) * (1 - smooth(clamp((s - BS.ob1 + 0.3) / 0.3, 0, 1)));   // the purple tail's life: on from slip, blended out over 0.3 s up to the red change (ob1), gone in the roam
    let lash = 0; if (pw > 0) { for (let k = 0; k < SPAS.length; k++) { const d = s - SPAS[k]; if (d > 0 && d < 0.3) lash += (k % 2 ? -1 : 1) * Math.sin(Math.PI * smooth(d / 0.3)); } if (wt) for (let k = 0; k < SPE.length; k++) { const d = s - SPE[k]; if (d > 0 && d < 0.3) lash += (k % 2 ? -1 : 1) * Math.sin(Math.PI * smooth(d / 0.3)); } }
    for (let i = 0; i < 10; i++) {   // the tail half: each joint's added bend averaged with its neighbours and capped (0.25 rad at joint 9, 0.4 at the tip), then a travelling curvature wave (1.3 cycles a second, one wavelength on the tail half, 0.06 to 0.22 rad toward the tip) and the lash at each spasm, so it lives without a kink or hook
      const m = (OBD[Math.max(i - 1, 0)] + 2 * OBD[i] + OBD[i + 1]) * 0.25, cap = 0.25 + 0.15 * (1 - i / 9), f = 1 - i / 9;
      a[i] = o0[i] + clamp(m, -cap, cap);
      if (pw > 0) a[i] += (wt ? wt[i] : 1) * pw * ((0.15 + 0.4 * f) * Math.sin(8 * s - 0.44 * (9 - i)) + 0.6 * f * f * lash);
    }
    if (hs > 0) a[14] += (wt ? wt[14] : 1) * hs * (-0.7 + 0.25 * Math.sin(48 * s));   // the head throw and shake stay on every spasm, also at the spot where the body goes by the coil
  }
  const STK = [0, 0.10, 0.20, 0.28, 0.42, 0.50, 0.60, 0.68, 0.78, 0.86, 0.96, 1.04, 1.10], STV = [0.8, 0.18, 0.18, 1.8, 1.8, 0.18, 0.18, 1.8, 1.8, 0.18, 0.18, 1.8, 1.0];   // time after the peek, the warp's speed at each knot (eased between knots): he crawls at 0.10 to 0.20, 0.50 to 0.60 and 0.86 to 0.96 s and runs at 1.8 to catch up after each
  const STC = (() => { const c = new Float64Array(13); for (let k = 1; k < 13; k++) c[k] = c[k - 1] + (STK[k] - STK[k - 1]) * 0.5 * (STV[k - 1] + STV[k]); return c; })();   // the warp's progress at each knot (an eased run's mean is the middle of its ends); divided by the last it makes 1 at slip
  function obStall(s) { const t = s - BS.peek; if (t >= STK[12]) return 1; for (let k = 1; k < 13; k++) if (t < STK[k]) { const L = STK[k] - STK[k - 1], u = clamp((t - STK[k - 1]) / L, 0, 1); return (STC[k - 1] + L * (STV[k - 1] * u + (STV[k] - STV[k - 1]) * (u * u * u - 0.5 * u * u * u * u))) / STC[12]; } return 1; }
  function obEmerge(sc, s) {   // before slip: the peek's path (in TP, tail first, tail in the tear) thrashes outside the tear only; the tail end stays where the path puts it, so he stays held by the tear
    for (let i = 0; i < 15; i++) { const dx = TP[i * 2 + 2] - TP[i * 2], dy = TP[i * 2 + 3] - TP[i * 2 + 1]; QA[i] = Math.atan2(dy, dx); QL[i] = Math.hypot(dx, dy); }
    obOutW(sc); obAdd(QA, s, 1, QD);
    let x = TP[0], y = TP[1];
    for (let i = 0; i < 15; i++) { x += QL[i] * Math.cos(QA[i]); y += QL[i] * Math.sin(QA[i]); TP[i * 2 + 2] = x; TP[i * 2 + 3] = y; }
  }
  function obWrithe(sc, s) {   // the flight's path (in TP) with the pain on it, the head kept where the path puts it; every segment at its rest length (the one the pose uses), eased in over 0.2 s after slip
    const hx = TP[30], hy = TP[31], em = s < BS.slip + 0.4, tx0 = TP[0], ty0 = TP[1];
    for (let i = 0; i < 15; i++) { const dx = TP[i * 2 + 2] - TP[i * 2], dy = TP[i * 2 + 3] - TP[i * 2 + 1]; QA[i] = Math.atan2(dy, dx); QL[i] = Math.hypot(dx, dy); }
    if (em) obOutW(sc);
    obPath(0, 0, sc, 1, (BS.barge - PH) * 9);
    const k = smooth(clamp((s - BS.slip) / 0.2, 0, 1));
    for (let i = 0; i < 15; i++) QL[i] = mix(QL[i], Math.hypot(TP[i * 2 + 2] - TP[i * 2], TP[i * 2 + 3] - TP[i * 2 + 1]), k);
    if (em) {   // the first 0.4 s after slip: the emergence's thrash (outside-the-tear weights fading to 1, held by the tail end) hands over to the flight's, the head's place easing from the held one to the path's
      const kk = smooth(clamp((s - BS.slip) / 0.4, 0, 1));
      let ux = tx0, uy = ty0, px = tx0, py = ty0;
      for (let i = 0; i < 15; i++) { ux += QL[i] * Math.cos(QA[i]); uy += QL[i] * Math.sin(QA[i]); }
      for (let i = 0; i < 15; i++) QD[i] += (1 - QD[i]) * kk;
      obAdd(QA, s, 1, QD);
      for (let i = 0; i < 15; i++) { px += QL[i] * Math.cos(QA[i]); py += QL[i] * Math.sin(QA[i]); }
      chain(QA, hx + (1 - kk) * (px - ux), hy + (1 - kk) * (py - uy), TP);
      return;
    }
    obAdd(QA, s, 1);
    chain(QA, hx, hy, TP);
  }
  function coilR(s) {   // how far he has gathered into the coil: 0 in the flight; at the spot it breathes between 0.35 and 1 on the spasm rhythm (tight at each clench); the convulsion at ob1 throws him open, then he comes back to the old loosening for the last 0.3 s
    if (s < WEST || s >= BS.barge) return 0;
    if (s < BS.ob1) { const f = 0.35 + 0.2 * (1 - smooth(clamp((s - 6.9) / 0.4, 0, 1))); return smooth(clamp((s - WEST) / 0.8, 0, 1)) * (f + (1 - f) * obSpasm(s)); }   /* the loosest he gets between clenches: 0.55 (at 0.35 the stretched pose flashed for one drawing between the half-coils, rs21g), back to 0.35 by 7.3 so the tick-88 pose the roam starts from is as before */
    return 0.35 * (1 - smooth(clamp((s - BS.ob1) / 0.6, 0, 1)));   // from ob1 he uncoils for good and flees
  }
  function obPeekBlend(sc, s) {   // slip to slip + 0.9: the flight's path (in TP) takes the peek's last pose over by segment angle (the way round fixed by the flight's angle), lengths blended, the head kept where the flight puts it, so nothing goes back toward the tear
    const hx = TP[30], hy = TP[31];
    for (let i = 0; i < 15; i++) { const dx = TP[i * 2 + 2] - TP[i * 2], dy = TP[i * 2 + 3] - TP[i * 2 + 1]; QS[i] = Math.atan2(dy, dx); QL[i] = Math.hypot(dx, dy); }
    obPath(0, 0, sc, 0, s * 9);
    const w = 1 - smooth(clamp((s - BS.slip) / 0.9, 0, 1));
    for (let i = 0; i < 15; i++) { const dx = TP[i * 2 + 2] - TP[i * 2], dy = TP[i * 2 + 3] - TP[i * 2 + 1]; QA[i] = QS[i] + w * wrapA(Math.atan2(dy, dx) - QS[i]); QL[i] = mix(QL[i], Math.hypot(dx, dy), w); }
    chain(QA, hx, hy, TP);
  }
  function obPose(c, sc, s) {   // his path from WEST - 0.4 to barge; from ob1 the roam (obRoam) replaces the body
    obBase(c, sc, s);
    if (s > BS.ob1) obRoam(c, sc, s);
    let len = 0; for (let i = 0; i < 15; i++) len += Math.hypot(TP[i * 2 + 2] - TP[i * 2], TP[i * 2 + 3] - TP[i * 2 + 1]);
    DBG.ob = { hx: TP[30], hy: TP[31], len, w: BC.W };   // debug record for dumps: his head and his length this frame
  }
  const RA = [], RR = [], RD = [];   // his spine at tick 88 and at rest (the old pose at barge), head last; RD: arc length from each point to the head along the tick-88 spine
  const RPK = [[93, 0], [94, 3], [95, 9], [96, 19], [97, 34], [98, 55], [99, 82], [100, 114], [101, 148], [102, 178], [103, 203], [104, 224], [105, 242], [106, 259], [107, 276], [108, 294], [109, 314], [110, 340.2], [111, 371.6], [112, 411.5], [113, 458.6], [114, 513.1], [115, 571.8], [116, 632.6], [117, 692.4], [118, 749], [119, 802.4], [120, 852.7], [121, 900.9], [122, 947.1], [123, 991.1], [124, 1034.1], [125, 1077], [126, 1120], [131, 1324.2035], [138, 1624.2035], [139, 0.1081], [140, 0.2184], [141, 0.345], [142, 0.5216], [143, 0.685], [144, 0.815], [145, 0.91], [146, 0.97], [147, 1]];   // one eased lunge west (93 to 100, never back), settling to a slow glide (17 px a tick), a quickening into the circle (peak 61 px a tick at 116, no tick more than 1.4 times the last), easing to 41 px a tick (to 126), the half circle (to 131), the low pass east (to 138), then (entries after 138 are fractions of the way from the low pass's end to the leg's end, RL.ue) the hairpin and the run along his rest pose, slowing into his spot, arriving on 147; tick to how far along the trail the head is (px at W 2000)
  const CB = [], KT = [], KV = [], WO = [], BA = [], BL = [];   // the coil as obBase wrote it this frame (the change blends out of it); the RPK keys with values in px; the body wave's offsets; the roam body's segment angles and lengths
  let ROAMP = 0;   // how far along the trail the head is this frame (px at W 2000); the legs' clock reads it
  const RL = { c: [], sx: 0, sy: 0 };   // the last leg of the trail, built in obRoam from the rest pose (px at W 2000, relative to his spot): hairpin centre x and radius, section ends u1 to u3, end ue, chord lengths c (canvas px), k
  function roamP(u) {   // the trail's point at arc length u from his spot, px at W 2000 (west of the spot, x negative; up, y negative)
    if (u <= 240) { const t = 1 - u / 240, g = u * t * t; return [-u + RL.sx * g, RL.sy * g]; }   // leaves along his head's heading and bends onto the west line by 240 (g: 0 at both ends, slope 1 at the start, 0 at the end)
    if (u <= 1120) { const f = (u - 240) / 140; return [-240 - 140 * Math.sin(f), -140 + 140 * Math.cos(f)]; }
    if (u <= 1324.2035) { const f = (u - 1120) / 65; return [-240 - 65 * Math.sin(f), 65 - 65 * Math.cos(f)]; }   // the low pass stays 130 px under his spot: the deck's top line is 186 px below it at zoom 1.4
    if (u <= 1624.2035) return [-240 + u - 1324.2035, 130];
    if (u <= RL.u1) return [-240 + u - 1324.2035, 130];   // the low pass on east, then a tight hairpin up and back that ends heading along his rest pose's tail chord
    if (u <= RL.u2) { const f = (u - RL.u1) / RL.r; return [RL.cx + RL.r * Math.sin(f), 130 - RL.r + RL.r * Math.cos(f)]; }
    if (u <= RL.u3) return [RL.Ex + (u - RL.u2) * RL.ux, RL.Ey + (u - RL.u2) * RL.uy];
    if (u >= RL.ue) return [(RR[30] - RA[30]) / RL.k, (RR[31] - RA[31]) / RL.k];
    let d = (u - RL.u3) * RL.k, i = 0;   // the last stretch runs along the rest pose itself, tail end first
    for (; i < 14 && d > RL.c[i]; i++) d -= RL.c[i];
    const f = RL.c[i] ? Math.min(1, d / RL.c[i]) : 0;
    return [(RR[i * 2] + (RR[i * 2 + 2] - RR[i * 2]) * f - RA[30]) / RL.k, (RR[i * 2 + 1] + (RR[i * 2 + 3] - RR[i * 2 + 1]) * f - RA[31]) / RL.k];
  }
  function obRoam(c, sc, s) {   // from ob1 he roams: the head runs the trail (RPK), each spine point sits on the trail its arc length behind the head (east of the start the trail is his tick-88 spine), whose last leg runs along the rest pose itself (arrives on 147), the blend into it only closing a float hair over 146 to 147
    for (let i = 0; i < 32; i++) CB[i] = TP[i];
    obBase(c, sc, 88 / 12);   // the coil's tight joints held to 50 degrees, so the trail has none: angles and lengths are read before any point moves (bendClamp reads them off moved points, which stretched him 10%)
    { const A = [], L = []; for (let i = 0; i < 15; i++) { const dx = TP[i * 2 + 2] - TP[i * 2], dy = TP[i * 2 + 3] - TP[i * 2 + 1]; A[i] = Math.atan2(dy, dx); L[i] = Math.hypot(dx, dy); }
      for (let i = 13, pa = A[14]; i >= 0; i--) { pa += clamp(wrapA(A[i] - pa), -0.87, 0.87); TP[i * 2] = TP[i * 2 + 2] - L[i] * Math.cos(pa); TP[i * 2 + 1] = TP[i * 2 + 3] - L[i] * Math.sin(pa); } }
    for (let i = 0; i < 32; i++) RA[i] = TP[i];
    { const a0 = Math.atan2(RA[31] - RA[29], RA[30] - RA[28]); RL.sx = clamp(Math.cos(a0) + 1, 0, 0.8); RL.sy = Math.sin(a0); }
    obBase(c, sc, 151 / 12); for (let i = 0; i < 32; i++) RR[i] = TP[i];
    const k = BC.W / 2000, n = s * 12;
    let a = 0, p = 0;
    for (let i = 15; i >= 0; i--) { RD[i] = a; if (i) a += Math.hypot(RA[i * 2] - RA[i * 2 - 2], RA[i * 2 + 1] - RA[i * 2 - 1]); }
    {
      RL.k = k; let lr = 0;
      for (let i = 0; i < 15; i++) { RL.c[i] = Math.hypot(RR[i * 2 + 2] - RR[i * 2], RR[i * 2 + 3] - RR[i * 2 + 1]); lr += RL.c[i] / k; }
      const tx = (RR[0] - RA[30]) / k, ty = (RR[1] - RA[31]) / k, cl = RL.c[0] || 1, ux = (RR[2] - RR[0]) / cl, uy = (RR[3] - RR[1]) / cl;
      let fe = Math.atan2(-uy, ux); if (fe < 0) fe += 2 * Math.PI;
      const D = 12, r = (130 - ty + D * uy) / (1 - Math.cos(fe)), Ex = tx - D * ux, Ey = ty - D * uy;
      RL.ux = ux; RL.uy = uy; RL.fe = fe; RL.r = r; RL.Ex = Ex; RL.Ey = Ey; RL.tx = tx; RL.ty = ty; RL.cx = Ex - r * Math.sin(fe);
      RL.u1 = 1624.2035 + (RL.cx - 60); RL.u2 = RL.u1 + r * fe; RL.u3 = RL.u2 + D; RL.ue = RL.u3 + lr;
    }
    for (let i = 0; i < RPK.length; i++) { KT[i] = RPK[i][0]; KV[i] = RPK[i][0] > 138 ? 1624.2035 + RPK[i][1] * (RL.ue - 1624.2035) : RPK[i][1]; }
    const pAt = nn => {   // a cubic through the keys with the neighbours' slope at each (none at the two ends): no speed kink at a key
      if (nn <= KT[0]) return 0;
      let i = 0; while (i < KT.length - 2 && nn > KT[i + 1]) i++;
      const m = j => j <= 0 || j >= KT.length - 1 ? 0 : (KV[j + 1] - KV[j - 1]) / (KT[j + 1] - KT[j - 1]);
      const h = KT[i + 1] - KT[i], t = clamp((nn - KT[i]) / h, 0, 1), t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * KV[i] + (t3 - 2 * t2 + t) * h * m(i) + (3 * t2 - 2 * t3) * KV[i + 1] + (t3 - t2) * h * m(i + 1);
    };
    p = pAt(n); ROAMP = p;
    const lead = clamp(pAt(n + 1.5) - p, 0, 90) * k * (1 - smooth(clamp((n - 139) / 4, 0, 1)));   // the head's turns lead: its last three points look 1.5 ticks down the trail (at most 90 px), so it points into the bend before the body gets there; from 139 to 143 the lead fades out, or the head ran 1.5 ticks ahead of the trail and reached the rest pose on 145
    const w = smooth(clamp(n - 146, 0, 1)), PX = [], PY = [];
    for (let j = 0; j < 16; j++) {
      const q = p * k - RD[j] + lead * clamp((j - 12) / 3, 0, 1); let x, y;
      if (q >= 0) { const r = roamP(q / k); x = RA[30] + r[0] * k; y = RA[31] + r[1] * k; }
      else { let d = -q, i = 15; for (; i > 1; i--) {   /* stops on the last segment (i 1): a float hair past the whole length once walked to i 0 and read RA[-2], NaN, and he vanished for ticks 89 to 93 */ const l = Math.hypot(RA[i * 2] - RA[i * 2 - 2], RA[i * 2 + 1] - RA[i * 2 - 1]); if (d <= l) break; d -= l; } const l = Math.hypot(RA[i * 2] - RA[i * 2 - 2], RA[i * 2 + 1] - RA[i * 2 - 1]) || 1, f = Math.min(1, d / l); x = RA[i * 2] + (RA[i * 2 - 2] - RA[i * 2]) * f; y = RA[i * 2 + 1] + (RA[i * 2 - 1] - RA[i * 2 + 1]) * f; }
      PX[j] = x; PY[j] = y;
    }
    {   // the body wave: a sideways S travelling from the head to the tail (the head stays on its path), in from the change and out before the hairpin's end
      const we = smooth(clamp((n - 90) / 4, 0, 1)) * (1 - smooth(clamp((n - 141) / 4, 0, 1))), am = 0.09 * RD[0], ph = 0.8 * n + 0.012 * p;   // twice the old amplitude; the phase also runs with the head's travel, so the wave races tail-ward in a dart
      for (let j = 0; j < 16; j++) {
        const ax = PX[Math.min(j + 1, 15)] - PX[Math.max(j - 1, 0)], ay = PY[Math.min(j + 1, 15)] - PY[Math.max(j - 1, 0)], l = Math.hypot(ax, ay) || 1;
        const o = we * am * smooth(clamp((15 - j) / 5, 0, 1)) * Math.sin(ph - 0.7 * (15 - j)) / l;
        WO[j * 2] = -ay * o; WO[j * 2 + 1] = ax * o;
      }
      for (let j = 0; j < 16; j++) { PX[j] += WO[j * 2]; PY[j] += WO[j * 2 + 1]; }
    }
    TP[30] = PX[15]; TP[31] = PY[15];   // from the head back: every chord at its rest length along the sampled direction, then no joint past 50 degrees (the head's path stays)
    let pa = Math.atan2(PY[14] - TP[31], PX[14] - TP[30]);
    for (let j = 14; j >= 0; j--) { const a = pa + clamp(wrapA(Math.atan2(PY[j] - TP[j * 2 + 3], PX[j] - TP[j * 2 + 2]) - pa), -0.87, 0.87), r = RD[j] - RD[j + 1]; TP[j * 2] = TP[j * 2 + 2] + r * Math.cos(a); TP[j * 2 + 1] = TP[j * 2 + 3] + r * Math.sin(a); pa = a; }
    const wb = 1 - smooth(clamp((n - 88.8) / 4.2, 0, 1));
    if (wb > 0) {   // out of the coil he was in (CB, still writhing) into the roam body, by segment angle and length from the head back, over ticks 89 to 93
      for (let j = 0; j < 15; j++) { const dx = TP[j * 2 + 2] - TP[j * 2], dy = TP[j * 2 + 3] - TP[j * 2 + 1]; BA[j] = Math.atan2(dy, dx); BL[j] = Math.hypot(dx, dy); }
      TP[30] = mix(TP[30], CB[30], wb); TP[31] = mix(TP[31], CB[31], wb);
      let pd = 0;
      for (let j = 14; j >= 0; j--) {
        const a0 = BA[j], d = j === 14 ? wrapA(Math.atan2(CB[31] - CB[29], CB[30] - CB[28]) - a0) : pd + wrapA(Math.atan2(CB[j * 2 + 3] - CB[j * 2 + 1], CB[j * 2 + 2] - CB[j * 2]) - a0 - pd), a = a0 + wb * d, l = mix(BL[j], Math.hypot(CB[j * 2 + 2] - CB[j * 2], CB[j * 2 + 3] - CB[j * 2 + 1]), wb);
        pd = d; TP[j * 2] = TP[j * 2 + 2] - l * Math.cos(a); TP[j * 2 + 1] = TP[j * 2 + 3] - l * Math.sin(a);
      }
    }
    if (w > 0) {   // into the rest pose by segment angle and length from the head back (each turn continues the one ahead of it, so no joint folds), so he never shrinks between the two shapes and ends on the rest pose exactly
      let ox = TP[30], oy = TP[31], pd = 0; TP[30] = mix(ox, RR[30], w); TP[31] = mix(oy, RR[31], w);
      for (let j = 14; j >= 0; j--) {
        const dx = ox - TP[j * 2], dy = oy - TP[j * 2 + 1], ex = RR[j * 2 + 2] - RR[j * 2], ey = RR[j * 2 + 3] - RR[j * 2 + 1];
        const a0 = Math.atan2(dy, dx), rt = Math.atan2(ey, ex), d = j === 14 ? wrapA(rt - a0) : pd + wrapA(rt - a0 - pd), a = a0 + w * d, l = mix(Math.hypot(dx, dy), Math.hypot(ex, ey), w);
        pd = d;
        ox = TP[j * 2]; oy = TP[j * 2 + 1]; TP[j * 2] = TP[j * 2 + 2] - l * Math.cos(a); TP[j * 2 + 1] = TP[j * 2 + 3] - l * Math.sin(a);
      }
    }
  }
  function obBase(c, sc, s) {   // the flight's stretched path blended by segment angle into the coil and back, lengths fixed to his stretched ones at barge (so nothing stretches and barge starts exactly as before); shudder before the first crack, a flex after the last
    obPath(c.x - 0.5 * sc, c.y, sc, 1, wph(s));
    const hx = TP[30], hy = TP[31];   // his head, the path's last point (turned back in the run)
    for (let i = 0; i < 15; i++) { const dx = TP[i * 2 + 2] - TP[i * 2], dy = TP[i * 2 + 3] - TP[i * 2 + 1]; QS[i] = Math.atan2(dy, dx); QL[i] = Math.hypot(dx, dy); }
    obPath(0, 0, sc, 1, (BS.barge - PH) * 9);
    const r = coilR(s);
    for (let i = 0; i < 15; i++) { const dx = TP[i * 2 + 2] - TP[i * 2], dy = TP[i * 2 + 3] - TP[i * 2 + 1]; QB[i] = Math.atan2(dy, dx); QL[i] = Math.hypot(dx, dy); }   // rest lengths from the start (the flight's own were stretched)
    for (let i = 0; i < 15; i++) {
      const w = smooth(clamp(r * 1.5 - 0.5 * i / 14, 0, 1));
      const su = QB[i] + wrapA(QS[i] - QB[i]);   // both ends unwound against the barge angle, so the way round is the same every frame
      QA[i] = su + w * (QB[i] + wrapA(COILA[i] - QB[i]) - su);
    }
    obAdd(QA, s, s < WEST ? 1 : 1 - smooth(clamp((s - WEST) / 0.4, 0, 1)));   // the clenches at the spot come from coilR
    { const gl = Math.sin(Math.PI * clamp((s - 8.0) / 0.3, 0, 1)); gl > 0 && (QA[14] -= 0.5 * gl * gl, QA[13] -= 0.2 * gl * gl); }   // once, at 8.0 to 8.3 s, he glances back toward the womb
    chain(COILA, 0, 0, QC);   // the coil at his lengths, head at the origin: where its middle falls puts the coil's head
    let cx = 0, cy = 0; for (let i = 0; i < 16; i++) { cx += QC[i * 2] / 16; cy += QC[i * 2 + 1] / 16; }
    const wh = smooth(clamp(r * 1.5 - 0.5, 0, 1));
    chain(QA, mix(hx, c.x - cx, wh), mix(hy, c.y - cy, wh), TP);
    const lim = s > BS.ob1 ? mix(Math.PI, 0.87, smooth(clamp((s - BS.ob1) / 0.2, 0, 1))) : Math.PI;   // in the try no joint turns more than 50 degrees (eased in over 0.2 s from the convulsion's coil)
    if (lim < Math.PI) bendClamp(lim);
  }
  function bendClamp(lim) {   // from the head back: each segment's angle is held within lim of the one ahead of it, lengths and head kept, so the front never folds over the trunk (all angles and lengths are read before any point moves, so the chain keeps its length)
    const A = [], L = [];
    for (let i = 0; i < 15; i++) { const dx = TP[i * 2 + 2] - TP[i * 2], dy = TP[i * 2 + 3] - TP[i * 2 + 1]; A[i] = Math.atan2(dy, dx); L[i] = Math.hypot(dx, dy); }
    for (let i = 13, pa = A[14]; i >= 0; i--) {
      pa += clamp(wrapA(A[i] - pa), -lim, lim);
      TP[i * 2] = TP[i * 2 + 2] - L[i] * Math.cos(pa); TP[i * 2 + 1] = TP[i * 2 + 3] - L[i] * Math.sin(pa);
    }
  }
  function gRate(t) { const b = clamp(0.5 + 0.75 * (0.6 * Math.sin(18.2 * t) + 0.4 * Math.sin(29.5 * t + 1.1)), 0, 1); return 1 + obPain(t) * (0.5 + 0.5 * b) * (1 - 0.7 * obSpasm(t)); }   // the leg clock's speed while he hurts: 1.5 to 2 times the run's in uneven bursts (two sines, about 2.9 and 4.7 a second), caught back toward the run's speed at each spasm
  let gEnd = null;
  function gExtra(t) { const n = Math.max(1, Math.ceil((t - BS.slip) * 90)), dt = (t - BS.slip) / n; let a = 0; for (let k = 0; k < n; k++) a += (gRate(BS.slip + (k + 0.5) * dt) - 1) * dt; return a; }   // the turns the pain has added to the run's clock by t
  function gRateE(t) { const b = clamp(0.5 + 0.75 * (0.6 * Math.sin(18.2 * t) + 0.4 * Math.sin(29.5 * t + 1.1)), 0, 1); return 1 + obPainE(t) * (0.5 + 0.5 * b) * (1 - 0.7 * obSpasmE(t)); }   // gRate with the emergence's pain
  function gIntE(a, b) { const n = Math.max(1, Math.ceil((b - a) * 90)), dt = (b - a) / n; let r = 0; for (let k = 0; k < n; k++) r += (gRateE(a + (k + 0.5) * dt) - 1) * dt; return r; }
  let gC = null;   // [scale, whole cycles]: the extra turns of the emergence's pain, scaled so that by slip + 0.4 they exceed the old ones by a whole number of 1/3 s cycles (same legs from then on)
  function gY(t) {
    if (gC === null) { const i1 = gIntE(BS.peek, BS.slip + 0.4), j = gExtra(BS.slip + 0.4), T = Math.max(1, Math.round((i1 - j) * 3)) / 3; gC = [(T + j) / i1, T]; }
    if (t >= BS.slip + 0.4) return gC[1];
    return gC[0] * gIntE(BS.peek, t) - (t > BS.slip ? gExtra(t) : 0);
  }
  function gaitAt(t) {   // his leg clock: the run (t - slip) with the pain's extra turns on it (never still), and a last small turn over the final 0.3 s so it meets the clock after barge exactly (a whole number of 1/3 s cycles apart)
    if (t >= BS.barge) return t - PH - OSL;
    if (t < BS.slip) return t - BS.slip + gY(t);
    if (gEnd === null) { const e = gExtra(BS.barge), d = BS.barge - PH - OSL - (BS.barge - BS.slip + e); gEnd = [e, d - Math.round(d * 3) / 3]; }
    return t - BS.slip + gExtra(t) + gY(t) + gEnd[1] * smooth(clamp((t - BS.barge + 0.3) / 0.3, 0, 1));
  }
  function wph(t) { const K = 2 * Math.PI * Math.round(PH * 9 / (2 * Math.PI)), o = PH * 9 - K; return t * 9 - K - o * smooth(clamp((t - BS.barge + 0.3) / 0.3, 0, 1)) - 0.48 * Math.sin(2 * Math.PI * clamp((t - BS.ob1) / 0.5, 0, 1)); }   // his body wave's phase before barge: the continuous clock, turned over the last 0.3 s onto the phase the wave had after barge before the emergence was added


  const RV = { pose: "reach", face: -1, fist: 0 };
  const SQM = { a: 0, k: 0, w: 0, p: 0 }, SPT = [12.65 + TRY, 12.75 + TRY, 12.97 + TRY, 13.18 + TRY, 13.79 + TRY], SPA = [0.012, 0.006, 0.006, 0.006, 0.006];   // (HIT0 12.65 + 1.45 s x each pool's seamArrive: wrist 0, elbow 0.0695, shoulder 0.2188, neck/chest 0.368, hip 0.7825)   // Obrokxus in the fist: a the squirm (0..1), k the strike (0..1, the tail tip on Rex's wrist), p its phase; the kicks in Rex's arm: when (the sting, the front at each joint) and how big (of H)
  const BC = { tx: 0, h: 0, M0: 0, M1: 0, M2: 0, YG: 0, cy: 0, H: 0, W: 0, sq: 0, sc: 0, gx: 0, gy: 0 }, BP = { x: 0, y: 0 }, BT = { x: 0, y: 0 };   // the burst's per-frame scratch: his path's anchors, and two points
  const RVK = { pose: "dive", face: -1, fist: 0, mix: 0, k: VKF }, CHG = { at: chgAt, ground: 0, dur: BS.chg1 - BS.chg0, key: 0 }, CO = [0, 0], FH = { x: 0, y: 0 }, CC = { x: 0, y: 0 };   // the void Rex in the flight; his change (RVK.chg); scratch
  const RVC = { pose: "dive", face: -1, fist: 0, mix: 0, venom: 0, warm: 0, k: VKF, g0: 1 / VK, chg: CHG }, RBL = { h: -1, fs: 0 };   // the change's own options (the flight's, never touched); the rubble's floor for one size
  const VGP = { k: VKF, pose: "grip", fist: 1, face: -1 }, VCR = { k: VKF, pose: "crouch", face: -1, fist: 1, raise: 0 }, VCL = { k: VKF, pose: "clutch", face: -1 };   // the void Rex from the grab on: the landing, hold and recoil; the crouch he lands in; the clutch the duel opens in
  RVK.chg = CHG;
  const tick = t => Math.floor(t * 12 + 1e-6);   // the 1/12 s grid: tick n covers [n/12, (n+1)/12)
  const VHIT = BS.bite + 0.05, VSV0 = tick(VHIT) + 1, VSVAT = m => m < VSV0 ? 0 : 0.25 * Math.max(0.003, Math.min(1, Math.max(0, ((m - VSV0) - (m - VSV0) % 2 + 1) / 12 / 1.45 + (VSV0 / 12 - VHIT) / 1.45)));   // the shed's svAt again, for the tick the level reaches 0.25
  let VTW = VSV0; while (VSVAT(VTW) < 0.25 - 1e-9) VTW++;
  const VST = [47, 53, 59, 65, 73, 80, 88], venRest = a => { const D = Math.round(TL * 12); for (let j = 0; j < 7; j++) { const b = j ? D + VST[j - 1] + 4 : VTW; if (a >= b && a < D + VST[j]) return (a - b) / (D + VST[j] - b); } return -1; };   // o.venRest: while the poison waits (from the tick a level is full to the tick the next group starts, on the tick count since burst began) 0..1 through the wait, else -1
  const sn12 = t => tick(t) / 12;
  const SRC0 = 0, SRC = [0, 0, 2, 2, 4, 4, 6, 6, 8, 8, 10, 10, 12, 12, 14, 14, 16, 16, 19, 19, 20, 20, 22, 23, 24, 24, 26, 26, 28, 28, 30, 31, 32, 33, 34, 35, 36, 36, 37, 37, 39, 39, 41, 41, 44, 44, 45, 45, 47, 47, 49, 49, 52, 52, 53, 53, 55, 55, 57, 57, 60, 60, 61, 61, 63, 63, 65, 67, 67, 68, 68, 70, 70, 72, 72, 75, 76, 77, 77, 79, 79, 81, 81, 83, 83, 85, 85, 87, 88,   // ticks 0 to 88 (s 0 to 7.4): holds and snaps on the code's own event times (slit's peek held in twos, each stall and spasm at its onset then its peak held 2, the slip and 6 ticks of flight on ones, twos after)
    89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128,   // ticks 89 to 128: on ones, the roam (obRoam) is authored per tick
    129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143, 144, 145, 146,   // ticks 129 to 146: on ones, the roam runs on (obRoam)
    147, 148, 149, 150, 151, 152, 152, 156, 157, 158, 160, 162, 164, 165, 166, 166, 168, 170, 171, 171, 171, 174, 177, 177, 177, 178, 179, 181, 181, 181, 182, 183, 184, 184, 186, 189, 189, 189, 190, 190, 191, 191, 192, 192, 193, 193, 194, 194,   // the retimed stretch (output ticks 147 to 194, s 12.25 to 16.25): the source tick each output tick draws
    195, 195, 197, 197, 199, 200, 201, 201, 201, 204, 205, 206, 206, 208, 209, 209, 211, 211, 213, 215, 216, 216, 218, 218, 218, 220, 221, 222, 223, 223, 225, 226, 227, 227, 229, 229, 231, 231, 233, 233, 235, 235, 237, 237, 239, 240,   // ticks 195 to 240 (s 16.25 to 20.083): held grip on twos, bite on ones, the hit drawing 201 held 3, spasms at onset and peak, venom full held 3, recoil and let-go on ones, hover, cracks and turn on twos
    241, 241, 243, 243, 245, 245, 247, 248, 249, 250, 251, 252, 252, 254, 255, 256, 257, 258, 259, 259, 261, 261, 263, 263, 265, 265, 267, 267, 269, 270, 271, 272, 272, 274, 275, 275, 275, 278, 278, 279, 279, 280, 280, 281, 281, 282, 282, 283, 283.5, 284, 284, 285, 285,
    286, 287, 288, 288, 288, 289, 289, 290, 291, 292, 293, 294, 294, 294, 295, 295, 296, 297, 298, 299, 300, 300, 300, 301, 301, 302, 303, 304, 305, 306, 306, 306, 307, 308, 309, 311,
    312, 313, 314, 314, 314, 315, 315, 317, 318, 319, 320, 321, 321, 321, 322, 323, 324, 326, 327, 328, 329, 329, 329, 330, 332, 334, 335,   // the slow giant: rise and turn 278 to 293 (16 ticks), then 7 steps of 9 ticks from 294, plants held 3 on 296, 305, 314, 323, 332, 341, 350 (the fold from 357)
    336, 336, 338, 338, 338, 340, 340, 343, 344, 344, 344, 347, 347, 347, 350, 351];   // ticks 241 to 372 (s 20.083 to 31.083, the duel, 132 ticks): kneel on twos, his flee on ones, the arm out on ones then pulses on twos, grab on ones, the pin 275 held 3, the slow rise and turn, each walk step 9 ticks with its foot plant on its own tick, the fold's knee 338 held 3 (output 359), the ball on threes (362), the settle (366)
  const DROP0 = Math.round((TL + DUEL) * 12);   // the first drop tick (373)
  SRC.push.apply(SRC, [394, 395, 396, 397, 398, 399, 400,   // drop (output ticks 373 to 444, 6 s), source tick 394 + k: the thrash on ones (k 0 to 6)
    401, 401, 403, 403, 405, 405, 406, 406, 408, 408, 409, 409,   // cooling, each twitch cell (k 9, 12, 15) on its own pair
    411, 411, 411,   // the melt starts (k 17) held 3
    413, 413, 415, 415, 417, 417, 419, 419, 421, 421,   // the heat on twos to k 27
    423, 423, 423, 426, 426, 429, 429, 432, 432,   // the flow on twos and threes
    434, 434, 434,   // the lurch (k 40) held 3
    437, 437, 440, 440, 442, 442, 444, 444,
    446, 446, 446,   // the lurch (k 52) held 3
    449, 449, 451, 451, 453, 453, 455, 455, 457, 457,
    459, 459, 459, 461, 461, 463, 465].map(v => v - 21));   // the ramp formed (k 65) held 3, then on twos to k 71 on the last drop tick (465), so land picks up at k 72 with no jump; the literals are 394 + k, moved 21 earlier with the walk
  const LAND0 = DROP0 + 72;   // the first land tick (445)
  SRC.push.apply(SRC, [466, 466, 468, 468, 470, 470, 472, 472, 474, 474, 476, 476, 478, 478, 480, 480, 482, 482, 484, 484, 486, 486, 488, 488, 490,   // land (output ticks 466 to 549, 7 s), source tick 466 + k: the ramp spreads and the floor clip lowers on twos (k 0 to 24)
    491, 491, 491,   // the spread done (k 25) held 3
    492, 492, 494, 494, 496, 496,   // the cool begins, glint and strata sink on twos to k 30
    497, 497, 497,   // the first crack (k 31) held 3
    498, 498, 498, 501, 501, 501, 504, 504, 504, 507, 507, 507, 510, 510, 510, 513, 513, 513, 516, 516, 516, 519, 519, 519, 522, 522, 522, 525, 525, 525, 528, 528, 528,   // cooling and cracks on threes (k 32 to 62)
    531, 531, 531, 531,   // the cool done (k 65) held 4
    532, 532, 532, 532, 540, 540, 540, 540, 549, 549].map(v => v - 21));   // only the womb still moves, on fours; the last tick is k 83 (the land's end state); the literals are 466 + k, moved 21 earlier with the walk (they were left behind: land opened 21 ticks into its spread)
  let PT = 0;   // the plume's clock: the output tick before the stretch (so the vapour rises on every tick, also while a drawing is held), the source time inside it
  function src(s) { const n = tick(s) - SRC0; return n >= 0 && n < SRC.length ? SRC[n] / 12 : s; }   // the scene time the stretch draws at (the held poses and snaps); s itself outside it
  const RUNA = [], RUNB = [];   // per table index: the first index of its run of equal values, and of the next run
  for (let i = 0, a = 0; i < SRC.length; i++) { if (SRC[i] !== SRC[a]) a = i; RUNA[i] = a; }
  for (let i = SRC.length - 1, b = SRC.length; i >= 0; i--) { RUNB[i] = b; if (SRC[i - 1] !== SRC[i]) b = i; }
  function srcC(s) {   // src without the holds: it runs on from each run's value to the next one's; flat in the hit-stops and the last run
    const n = tick(s) - SRC0; if (!(n >= 0 && n < SRC.length)) return s;
    const a = RUNA[n], b = RUNB[n], k = a + SRC0; if (b === SRC.length || k === 169 || k === 174 || k === 201 || k === 275) return SRC[n] / 12;
    return (SRC[a] + (SRC[b] - SRC[a]) * (s * 12 - SRC0 - a) / (b - a)) / 12;
  }
  const stopK = k => k === 169 || k === 174 || k === 201;   // the hit-stop runs below tick 241, by their first output tick
  const KN = [], KNV = [], KI = [], KM = [];   // srcS's knots: table indices and their source ticks (the run starts, but after a hit-stop its end, at rest, in place of the first two), each index's knot number, and each knot's tangent (source ticks per output tick)
  for (let i = 0, drop = 0; i < SRC.length; i++) {
    const rest = stopK(i - 3 + SRC0);
    if (rest || (RUNA[i] === i && !(drop && drop--))) { KN.push(i); KNV.push(SRC[rest ? i - 3 : i]); }
    if (rest) drop = 1;
    KI[i] = KN.length - 1;
  }
  const secant = j => (KNV[j + 1] - KNV[j]) / (KN[j + 1] - KN[j]);
  const corner = j => KN[j] + SRC0 === 152;   // the barge's cut: each side takes its own segment's slope
  for (let j = 0; j < KN.length; j++) KM[j] = stopK(KN[j] + SRC0) || (j && stopK(KN[j - 1] + SRC0)) ? 0 : (secant(Math.max(j - 1, 0)) + secant(Math.min(j, KN.length - 2))) / 2;   // flat into and out of a hit-stop
  for (let j = 0; j < KN.length - 1; j++) {   // Fritsch-Carlson: no overshoot, so the clock never runs back
    const d = secant(j), h = Math.hypot(corner(j) ? 1 : KM[j] / d, corner(j + 1) ? 1 : KM[j + 1] / d);
    if (h > 3) { KM[j] *= 3 / h; KM[j + 1] *= 3 / h; }
  }
  function srcS(s) {   // the smooth clock: srcC from tick 241; below, a monotone cubic through the run starts, flat in the hit-stops
    const n = tick(s) - SRC0; if (!(n >= 0 && n + SRC0 < 241)) return srcC(s);
    const j = KI[n], a = KN[j], w = KN[j + 1] - a, u = s * 12 - SRC0 - a;
    if (stopK(a + SRC0) || u < 1e-6) return KNV[j] / 12;
    const t = u / w, d = secant(j), m0 = corner(j) ? d : KM[j], m1 = corner(j + 1) ? d : KM[j + 1];
    return (KNV[j] * (1 + t * t * (2 * t - 3)) + KNV[j + 1] * t * t * (3 - 2 * t) + w * t * (t - 1) * (m0 * (t - 1) + m1 * t)) / 12;
  }
  const swing = u => u <= 0 ? 0 : u < 0.2 ? -0.06 * smooth(u / 0.2) : u < 0.8 ? -0.06 + 1.14 * smooth((u - 0.2) / 0.6) : u < 1.35 ? 1.08 - 0.08 * smooth((u - 0.8) / 0.55) : 1;   // the rise's mix: dips, overshoots, settles (flat tangents at each turn)
  const byAngle = (m, an = "crouch", bn = "grip") => J => {   // J's joints set from pose an to pose bn by angle and length (the bones keep theirs)
    const A = GenVoidForms.VPOSE[an] || GenDuo.rexJoints({ pose: an }), B = GenVoidForms.VPOSE[bn] || GenDuo.rexJoints({ pose: bn });
    Object.keys(J).forEach(n => {
      const a = A[n], b = B[n], r = J[n] = a.slice();
      r[0] += (b[0] - a[0]) * m; r[1] += (b[1] - a[1]) * m;
      for (let k = 2; k < a.length; k += 2) {
        const ux = a[k] - a[k - 2], uy = a[k + 1] - a[k - 1], wx = b[k] - b[k - 2], wy = b[k + 1] - b[k - 1], d = Math.atan2(wy, wx) - Math.atan2(uy, ux);
        const an = Math.atan2(uy, ux) + Math.atan2(Math.sin(d), Math.cos(d)) * m, ln = Math.hypot(ux, uy) + (Math.hypot(wx, wy) - Math.hypot(ux, uy)) * clamp(m, 0, 1);   // lengths stop at the pose's own
        r[k] = r[k - 2] + Math.cos(an) * ln; r[k + 1] = r[k - 1] + Math.sin(an) * ln;
      }
    });
    ["B", "F"].forEach(k => { const U = J["up" + k], E = J["fore" + k]; if (!U || !E) return; const dx = U[4] - E[0], dy = U[5] - E[1]; J["fore" + k] = E.map((v, i) => v + (i % 2 ? dy : dx)); });   // the forearm stays on the upper arm's end
  };
  const overshoot = (m, an, bn) => m >= 0 && m <= 1 ? undefined : byAngle(m, an, bn);   // the pose mix stops at 0 and 1, so past them the joints are set by byAngle
  const UPPER = ["chest", "waist", "collar", "capB", "capF", "upB", "upF", "foreB", "foreF"];
  const replant = (J, sx, sy) => ["F", "B"].forEach(m => {   // the foot stays: the knee is solved again from the moved hip with the leg's own bone lengths and bend
    const [hx, hy, kx, ky, fx, fy] = J["leg" + m], a = Math.hypot(kx - hx, ky - hy), b = Math.hypot(fx - kx, fy - ky), X = hx + sx, Y = hy + sy, D = Math.hypot(fx - X, fy - Y), ux = (fx - X) / D, uy = (fy - Y) / D;
    const u = D < a + b ? (a * a - b * b + D * D) / (2 * D) : D * a / (a + b), p = (D < a + b ? Math.sqrt(Math.max(0, a * a - u * u)) : 0) * ((fx - hx) * (ky - hy) - (fy - hy) * (kx - hx) < 0 ? -1 : 1);
    J["leg" + m] = [X, Y, X + ux * u - uy * p, Y + uy * u + ux * p, fx, fy];
  });
  const TORSO = UPPER.filter(n => n !== "waist");
  const pivotBy = (J, names, px, py, an) => {   // rigid turn of those pieces about (px, py), an in screen radians (+ clockwise); rig y is 1.09 screen
    const f = VGP.face === -1 ? -1 : 1, c = Math.cos(an), sn = Math.sin(an);
    names.forEach(n => { const P = J[n]; J[n] = P.map((v, i) => { const dx = f * (P[i - i % 2] - px), dy = 1.09 * (P[i - i % 2 + 1] - py); return i % 2 ? py + (dx * sn + dy * c) / 1.09 : px + f * (dx * c - dy * sn); }); });
  };
  const waistMid = J => [0, 1].map(q => { const v = J.waist.filter((_, i) => i % 2 === q); return v.reduce((a, b) => a + b, 0) / v.length; });
  const dropBow = (an, an2, under) => J => {   // the trunk bows about the waist (chest and shoulders an, collar and caps an2, rig radians); both hands hold the fist, so the forearms stay and each upper arm runs from its moved shoulder to the same elbow
    if (under) under(J);
    const s = VGP.face === -1 ? -1 : 1, [px, py] = waistMid(J), U = { F: J.upF.slice(), B: J.upB.slice() }, dir = (x, y) => Math.atan2(1.09 * y, x);   // s: undoes pivotBy's mirroring (J is the rig, facing +x)
    pivotBy(J, ["chest", "upF", "upB"], px, py, s * an); pivotBy(J, ["collar", "capB", "capF"], px, py, s * an2);
    ["F", "B"].forEach(k => {   // turned, never stretched: the few px the reach changes by stay inside the stones' overlap at the elbow (a two-bone solve would swing these folded arms 17 degrees)
      const [x, y, , , ex, ey] = U[k], X = J["up" + k][0], Y = J["up" + k][1];
      J["up" + k] = U[k].map((v, i) => v + (i % 2 ? Y - y : X - x));
      pivotBy(J, ["up" + k], X, Y, s * (dir(ex - X, ey - Y) - dir(ex - x, ey - y)));
    });
  };
  /* the rise's step east, over u 0..1 of its window, drawn at origin ax (from ax0 to ax1): the west foot lifts, passes the east one and plants,
     then the east foot; a planted sole stays where the window began (crouch at ax0) or where the step ends (grip at ax1), each at the size he has then */
  const kAt = (s, mv) => VKF * (1 / VK + (1 - 1 / VK) * (s < BS.chg1 ? 0 : GenVoidForms.growK(BS.chg1, BS.bite, mv)));   // from chg1 he starts at the womb's size and grows to full by the bite (the grip stays put)
  const walkStep = (u, h, ax, ax0, ax1, under) => {
    const k = VGP.k, f = VGP.face === -1 ? -1 : 1, X = px => f * px / (h * k), Y = px => px / (h * k * 1.09);
    const at = (x, o) => { const P = Object.assign({}, VGP, o), y = -seat(h, P); return GenVoidForms.rexVoidAnchors(x, y, h, P, {}); };   // each pose seated on the floor as it is drawn
    const t0 = BS.rise - 0.15, A = at(ax0, { pose: "crouch", pose2: undefined, mix: 0, adj: undefined, k: kAt(t0, t0) }), B = at(ax1, { pose: "grip", pose2: undefined, mix: 0, adj: undefined, k: kAt(BS.set, BS.set) }), now = at(ax, { adj: under }), C = { F: [0, 0], B: [0, 0] }, T = {};   // C: what the closed loop adds to each foot, px; T: where each sole should land
    // outside the adj: an anchors call inside it would overwrite the joints being set
    const step = J => {
    if (under) under(J);
    const wind = Math.sin(Math.PI * clamp(u / 0.3, 0, 1)), lead = X(0.01 * h * Math.sin(Math.PI * u)), sx = X(-0.015 * h * wind);
    let sy = Y(0.02 * h * wind), drop = 0;
    const legs = ["F", "B"].map(m => {
      const n = "foot" + m, [hx, hy, kx, ky, fx, fy] = J["leg" + m], a = Math.hypot(kx - hx, ky - hy), b = Math.hypot(fx - kx, fy - ky);
      const dx = X(T[n].x - now[n].x + C[m][0]), dy = Y(T[n].y - now[n].y + C[m][1]);
      const gx = fx + dx, gy = fy + dy, reach = Math.max(0.998 * (a + b), Math.hypot(fx - hx, fy - hy));
      drop = Math.max(drop, gy - hy - sy - Math.sqrt(Math.max(0, reach * reach - (gx - hx - sx) ** 2)));   // a leg that would overreach lowers the hips just enough
      J[n] = J[n].map((v, i) => v + (i % 2 ? dy : dx));
      return { m, a, b, gx, gy, side: (fx - hx) * (ky - hy) - (fy - hy) * (kx - hx) < 0 ? -1 : 1, hx, hy };
    });
    sy += drop;
    UPPER.forEach(n => { J[n] = J[n].map((v, i) => v + (i % 2 ? sy : sx + lead)); });
    legs.forEach(({ m, a, b, gx, gy, side, hx, hy }) => {   // a two-bone solve, with the leg's own bone lengths and bend
      const x = hx + sx, y = hy + sy, D = Math.hypot(gx - x, gy - y), ux = (gx - x) / D, uy = (gy - y) / D;
      const d = D < a + b ? (a * a - b * b + D * D) / (2 * D) : D * a / (a + b), p = (D < a + b ? Math.sqrt(Math.max(0, a * a - d * d)) : 0) * side;
      J["leg" + m] = [x, y, x + ux * d - uy * p, y + uy * d + ux * p, gx, gy];
    });
    };
    step.base = under;   // the figure is seated as without the step: a lifted foot does not move it down
    [["F", clamp((u - 0.15) / 0.35, 0, 1)], ["B", clamp((u - 0.55) / 0.4, 0, 1)]].forEach(([m, q]) => {
      const n = "foot" + m, r = smooth(clamp(q / 0.8, 0, 1)), lift = smooth(clamp(q / 0.3, 0, 1)) * (1 - smooth(clamp((q - 0.8) / 0.2, 0, 1)));   // over the target first, then down in the last fifth
      T[n] = { x: mix(A[n].x, B[n].x, r), y: mix(A[n].y, B[n].y, r) - 0.07 * h * lift };
    });
    for (let pass = 0; pass < 3; pass++) {   // closed loop: ask where the soles land with the step on, and add what they miss by
      const got = at(ax, { adj: step });
      ["F", "B"].forEach(m => { const n = "foot" + m; C[m][0] += T[n].x - got[n].x; C[m][1] += T[n].y - got[n].y; });
    }
    return step;
  };
  let IMP = 0;   // an impact-frame pass is drawing: 1 Rex, his chips and the rubble only, 2 Obrokxus only (no tear)
  let IMPH = 0;   // the impact half this frame shows: 0 none, 1 first half of the tick, 2 second
  const IMPV = [null, null];   // the two offscreen layers (Rex, Obrokxus), made once
  let TFZ = 0;   // how long the tail wave has stood still: the hit-stops (output ticks 151 to 153, 156 to 158 and 183 to 185)
  const hitStop = s => { const n = tick(s); return (Math.min(Math.max(n - 169, 0), 2) + Math.min(Math.max(n - 174, 0), 2) + Math.min(Math.max(n - 201, 0), 2)) / 12; };   // on the tick: body() already holds the wave's clock at the tick's start, so each stop cancels the two ticks that repeat its first (the wave holds on 169 to 171 and 174 to 176, with the body)
  function flyHand(t, o, raw) {   // where his holding hand is at time t of the flight (barge to grab), on 1/12 s steps (raw: on the true clock)
    const q = raw ? t : sn12(t), u = clamp((q - BS.barge + 1 / 6) / (0.3 + 1 / 6), 0, 1), f = clamp((q - BS.barge - 0.3) / (BS.grab - BS.barge - 0.3), 0, 1);   // the first leg runs to where the second starts, never stopping between (it leaves at 0.4 of its start speed)
    o.x = f > 0 ? mix(BC.tx - 0.7 * BC.h, PL.grabX * BC.W, f) : mix(BC.tx - 0.05 * BC.h, BC.tx - 0.7 * BC.h, u * (1.6 - 0.6 * u)); o.y = mix(BC.cy, BC.YG, f) + 0.09 * BC.H * Math.sin(Math.PI * f); return o;
  }
  function chgAt(c) {   // the pivot he is drawn at for the change at c: his grip rides the hand's path across the break, so the change figure never jumps
    const t = BS.chg0 + c * (BS.chg1 - BS.chg0), hd = flyHand(t, FH, !G.reduced),   // continuous, dry runs too: the rubble's rest points are cached off it
      ch = GenVoidForms.rexChangeAnchor(BC.h, RVC, c, "grip", CC);
    CO[0] = hd.x - ch.x; CO[1] = hd.y - ch.y; return CO;
  }
  function rubbleFloor(L) { if (RBL.h !== L.h || RBL.y !== L.y) { RBL.h = L.h; RBL.y = L.y; RBL.fs = L.y + vsit(L.h, RC); } return RBL.fs; }   // keyed on L.y too: a height-only resize in a portrait frame moves the floor but not h
  function rubble(ctx, c) {   // the orange shards he shed in the change, from c 1 (rubble) on, at the place the change dropped them: everything from the womb and the frame size, so burst, duel and drop agree (c above 2 is at rest). Drawn behind both fighters
    const g = wombG(), L = landing(g), h = L.h, H = G.H;
    BC.tx = tearX(g); BC.h = h; BC.cy = g.cy; BC.YG = 0.42 * H; BC.H = H; BC.W = G.W;
    const key = G.W * 100003 + H + h;   // the frame size: the anchors, the floor and the shards' rest points hold while it does
    if (CHG.key !== key) {
      CHG.ground = rubbleFloor(L); CHG.key = key;
    }
    GenVoidForms.drawRexRubble(ctx, 0, 0, h, RVC, c);
  }
  const OB1 = { path: null, face: -1, glow: 1, gait: undefined, chaos: 1, rimK: 0 };
  const ERP = [], ERO = { u: 1, t: 0, seed: 7, old: { base: "#653a8c", dark: "#241634", edge: "#523070" }, neu: { base: "#a4272d", dark: "#861f25", edge: "#2a080b" } };   // the void's bites: his purple set before, his red set after
  for (let i = 0; i < 15; i++) ERP.push({ x: 0, y: 0, ang: 0, len: 0, w0: 0, w1: 0, lv: 0, rd: 0, cf: 1 });
  const obReach = s => { const sw = obStall(s); return mix(0.15, 0.65, Math.min(1, sw * 2)) + 0.1 * Math.sin(Math.PI * sw); };   // how far west of the tear's lips his head is, in his lengths (as the peek's head path)
  function obOut0(need) {   // when a segment whose middle is `need` lengths behind the head passes the tear's lips (measured on the real path): in the peek while the head reaches it (the thrash moves the last of those, 0.7 lengths back, 0.065 lengths early), else in the flight just after slip
    if (need > 0.72) return BS.slip + 0.158 + (need - 0.767) * 0.525;
    let lo = BS.peek, hi = BS.slip;
    for (let i = 0; i < 14; i++) { const m = 0.5 * (lo + hi); if (obReach(m) >= need - (need > 0.68 ? 0.065 : 0)) hi = m; else lo = m; }
    return hi;
  }
  const obOW = u => u <= 0.6 ? 0.004 + 0.024 * Math.pow(u / 0.6, 0.8) : u <= 0.9 ? 0.028 + 0.009 * Math.sin((u - 0.6) / 0.3 * Math.PI) - 0.004 * (u - 0.6) / 0.3 : 0.024 - 0.012 * (u - 0.9) / 0.1;   // his half-width along him (in his lengths), as drawObrok1's
  function obErode(s, sc) {   // per segment from the tail: the void's hold (from the frame the segment passes the tear's lips, full in 1 s, head first out at the end) and his change to red; fills ERP from his spine TP
    const D = BS.ob1 - BS.ob0, d0 = BS.ob1 + 0.1, gap = (BS.barge - 0.5 - d0) / 14;
    for (let k = 0; k < 15; k++) {
      const um = (k + 0.5) / 15, tS = BS.ob0 + D * 0.6 * (1 - um), p = ERP[k], ax = TP[k * 2], ay = TP[k * 2 + 1], dx = TP[k * 2 + 2] - ax, dy = TP[k * 2 + 3] - ay;
      p.lv = Math.min(clamp((s - obOut0(1 - um)) / 1, 0, 1), 1 - clamp((s - d0 - (14 - k) * gap) / 0.35, 0, 1));
      p.rd = s >= BS.ob0 ? smooth(clamp((s - tS) / 0.15, 0, 1)) : 0;
      p.cf = 1 - clamp((s - tS) / 0.35, 0, 1);   // the chips' size: 1 while purple, to 0 over 0.35 s from the part's change to red (tS)
      p.x = ax + 0.5 * dx; p.y = ay + 0.5 * dy; p.ang = Math.atan2(dy, dx); p.len = Math.hypot(dx, dy); p.w0 = obOW((k + 1) / 15) * sc; p.w1 = obOW(k / 15) * sc;
    }
    ERO.u = Math.max(0.8, 0.01 * sc); ERO.t = PT; ERO.fy = 0.87 * G.H;   // the floor line: no chip is drawn below it
  }
  const RXP = [], RXE = { base: "#c9581f", dark: "#8a3512", edge: "#1c0f0b" }, RXO = { u: 1, t: 0, seed: 11, old: RXE, neu: RXE };   // Rex's erode: his 12 bones, his orange stone set, no change to a second colour
  for (let i = 0; i < 12; i++) RXP.push({ x: 0, y: 0, ang: 0, len: 0, w0: 0, w1: 0, lv: 0, rd: 0, cf: 1, tl: 1 });
  const RXT = ctx => GenVoidForms.voidErodeClip(ctx, RXP, RXO);
  function rexErode(sq, h, tx, gx, gy, pre) {   // from the barge (his fist in the void) to chg1: a bone is held once its middle is west of the tear; it lets go (bites close, chips shrink away in 0.35 s) at its plate's time, all gone by chg1; before chg0 the bones are the dive pose drawn at (gx, gy)
    const c = clamp((sq - BS.chg0) / (BS.chg1 - BS.chg0), 0, 1), p = chgAt(c);
    if (pre) { GenVoidForms.rexVoidAnchors(0, 0, h, RV, ANC); GenVoidForms.rexErodeParts(RXP, gx - ANC.grip.x, gy - ANC.grip.y, h, RV, 0); }
    else GenVoidForms.rexErodeParts(RXP, p[0], p[1], h, RVC, c);
    for (let k = 0; k < 12; k++) {
      const q = RXP[k], cf = 1 - clamp((sq - (BS.chg0 + q.tl * (BS.chg1 - BS.chg0))) / 0.35, 0, 1);
      q.lv = Math.min(clamp((tx - q.x) / (0.25 * h), 0, 1), cf); q.rd = 0; q.cf = cf;
    }
    RXO.u = Math.max(0.8, 0.006 * h); RXO.t = ((DRY || G.reduced ? tick(sq) : sq * 12) - 18) / 12/* the chip clock keeps its phase from before the roam grew 18 ticks */; RXO.nocut = sq >= BS.chg1; RXO.fy = 0.87 * G.H;
  }
  function shk(s, t, v, d = 0.25) { if (s >= t && s - t < d) G.shake = Math.max(G.shake, v); }
  function cen(t, o) {   // his middle on the way west, then to where the hand closes
    if (t < BS.barge) {
      const u = clamp((t - BS.slip) / (WEST - BS.slip), 0, 1), pn = obPain(t), sc = BC.sc, on = smooth(clamp((t - WEST) / 0.3, 0, 1)), sp = obSpasm(t);
      o.x = mix(BC.M0, BC.M1, 1 - (1 - smooth(u)) * (1 - smooth(u))); o.y = BC.cy - 0.12 * BC.H * Math.sin(Math.PI * u * (1 + u - u * u));   // the arc's phase u + u^2 - u^3: slope 1 at u 0 (as sin), 0 at u 1 (he arrives with no vertical speed)
      if (t >= WEST) {   // at the spot he drifts and jolts with the spasms (the jolts fade in from 4.3 to 4.5 s), easing back onto his point as the pain falls; in the flight he only decelerates west, no sinking
        const jl = smooth(clamp((t - 4.3) / 0.2, 0, 1));
        o.x += pn * sc * (on * (0.04 * Math.sin(5.1 * t + 0.4) + 0.02 * Math.sin(8.3 * t)) - 0.08 * sp * jl);
        o.y += pn * sc * (on * (0.04 * Math.sin(4.3 * t + 2) + 0.02 * Math.sin(9.1 * t + 1)) + 0.06 * sp * jl);
      }
      return o;   // the try's offset rides the body in obPose, head first
    }
    const p = fleeP(t); o.x = mix(BC.M1, BC.M2, p); o.y = mix(BC.cy, BC.YG, p); return o;
  }
  function fleeP(t) {   // how far along from the spot to the catch he is: 0 until barge, then from rest the speed rises, holds, and eases to rest at the catch at grab
    if (t <= BS.barge) return 0;
    if (t >= BS.grab) return 1;
    const P = 0, V0 = 0, R = 0.5, E = 0.2;
    const T2 = BS.grab - BS.barge, VP = (1 - P - R * V0 / 2) / (T2 - R / 2 - E / 2), d = t - BS.barge;   // panic: the speed rises over R s after barge to VP, holds, then eases to rest over the last E s
    if (d < R) { const u = d / R; return P + V0 * d + (VP - V0) * R * (u * u * u - u * u * u * u / 2); }
    const pA = P + V0 * R + (VP - V0) * R / 2, c = d - R;
    if (c < T2 - R - E) return pA + VP * c;
    const w = (c - (T2 - R - E)) / E;
    return pA + VP * (T2 - R - E) + VP * E * (w - (w * w * w - w * w * w * w / 2));
  }
  const lowE = (t, H) => 80 / 900 * H * (smooth(clamp((t - 18.75) / 0.2, 0, 1)) - smooth(clamp((t - 19.4) / 0.2, 0, 1)));   // his flight lowered 80 px (at 900) from s 18.75 to 19.4 so he is whole in the frame (shed 6.0 to 6.4), eased back by 19.6
  function pos(t, o) {   // where he is once he springs off the fist, to where the duel finds him
    const f = smooth(clamp((t - BS.off) / (BS.hover - BS.off), 0, 1));
    o.x = mix(BC.gx, ST.x * BC.W, f); o.y = mix(BC.gy, ST.y * BC.H, f) + lowE(t, BC.H) + 0.04 * BC.H * Math.sin(Math.PI * f) * Math.sin(f * 15); return o;
  }
  const lipW = (x, tx, sc) => { const q = Math.abs(x - tx) / (0.2 * sc); return q < 1 ? 0.5 * (1 + Math.cos(Math.PI * q)) : 0; };   // the weight of the move at x
  function obLip(sc, tx, cy) {   // hold his spine to the slit's centre where it passes the lips: where it crosses x = tx (the tail's line extended once the tail has passed) it is moved to cy, the move easing out to nothing 0.2 sc either side; x untouched, so the times he crosses the lips are the same
    const gate = clamp(1 + (TP[0] - tx) / (0.1 * sc), 0, 1);   // lets go of the tail: full while the tail tip is at or east of the wall, nothing 0.1 sc past it
    if (gate <= 0) return;
    let k = 0, r = NaN;
    for (let j = 0; j < 15; j++) { const xa = TP[j * 2] - tx, xb = TP[j * 2 + 2] - tx; if (xa > 0 && xb <= 0) { k = j; r = xa / (xa - xb); break; } }
    if (r !== r) { const dx = TP[2] - TP[0]; if (Math.abs(dx) < 1e-6) return; r = (tx - TP[0]) / dx; }
    const y = TP[k * 2 + 1] + r * (TP[k * 2 + 3] - TP[k * 2 + 1]), f = Math.max(0.3, (1 - r) * lipW(TP[k * 2], tx, sc) + r * lipW(TP[k * 2 + 2], tx, sc)), off = gate * (y - cy) / f;   // f: how much of a move of the points shows at the crossing, so the crossing lands on cy
    for (let i = 0; i < 16; i++) TP[i * 2 + 1] -= off * lipW(TP[i * 2], tx, sc);
  }
  function burst(ctx, sOut) {
    const s = src(sOut);   // inside the stretch everything below reads the source time
    PT = tick(sOut) < 147 ? sn12(sOut) : s;
    const H = G.H, W = G.W, red = G.reduced, g = wombG(), tx = tearX(g);
    const sS = red || DRY ? s : srcS(sOut);   // the pose clock of the shed: it passes through the drawings without stopping
    const h = Math.min(2 * g.ry, 0.86 * H);
    if (red) { bigTear(ctx, g, tx, 1, 0, g.cy); const L = landing(g); VGP.venom = 0.25; VGP.venAt = undefined; VGP.venRest = -1; VGP.crack = 0; VGP.mix = 0; VGP.pose = "grip"; VGP.pose2 = undefined; VGP.raise = 1; VGP.fist = s >= BURST ? 0 : 1; const A = GenVoidForms.rexVoidAnchors(L.x, L.y + vsit(h, RC) - vsit(h, VGP), h, VGP, ANC); body(ctx, VGP, A.grip.x, A.grip.y, h, 0.2, false);
      if (s >= BURST) {   // the shed: he lies landed where the duel starts him, facing Rex
        const sc = OBS * h, hd = heldAt(L, sc), hx = hd.x + 0.5 * sc;
        for (let i = 0; i < 16; i++) { TP[i * 2] = hx - (1 - i / 15) * sc; TP[i * 2 + 1] = hd.y; }
        OB1.path = TP; OB1.face = 1; OB1.glow = 0.2;OB1.gait = undefined; GenDuo.drawObrok1(ctx, 0, 0, sc, OB1);
      }
      return; }
    const open = tick(s) >= 18 ? 1 : 0;   // the wall is whole through tick 17; the slit is fully open from tick 18 (1.5 s, as his body first shows), one drawing (the camera still starts closing at CUT_AT)
    const pass = Math.min(clamp((sS - BS.barge) / 0.4, 0, 1), clamp((BS.grab + 0.8 - sS) / 0.8, 0, 1));   // open as wide as he is tall while he passes, eased back within 0.8 s; on the smooth clock, as byB and CRK
    const sb = red || DRY ? sn12(s) : s < BS.barge ? s : s < BS.grab ? clamp(sS, BS.barge, BS.grab) : Math.max(sS, BS.grab), byB = s < BS.barge ? g.cy : s < BS.grab ? mix(g.cy, 0.42 * H, (sb - BS.barge) / (BS.grab - BS.barge)) : mix(0.42 * H, 330 / 900 * H, clamp((sb - BS.grab) / 0.8, 0, 1));   // follows the hand up, then eases back with the bulge to where the duel holds the tear
    CRK = s < BS.barge ? 0 : clamp((sb - BS.barge + 1 / 6) / 0.3, 0, 1);   // closed as in the try until the barge; Rex is already 2/12 s into his arrival on the cut frame and rips it to the full cut within 0.15 s
    if (!IMP) bigTear(ctx, g, tx, open, pass, byB, undefined);                      // and swells round him while Rex passes through
    CRK = 1;
    if (s < BS.peek) return;
    OB1.path = TP; OB1.face = -1;
    shk(s, BS.barge, 1.4, 0.35); shk(s, BS.grab, 0.6); shk(s, BS.land, 0.9); shk(s, BS.bite, 0.5); shk(s, BS.recoil, 0.9);
    const sq = sn12(s), sc = OBS * h, cy = g.cy, st = tick(sq) % 3;
    const glow = s < BS.set ? 1 : clamp(1 - 0.8 * ((G.zoomDraw || G.zoom || 1) - 1) / Math.max(0.001, clamp(1.7 * H / h, 1, 1.8) - 1), 0.2, 1);   // as the duel's, so the two match
    const M0 = tx + 0.05 * sc, M1 = 0.25 * W, M2 = PL.grabX * W, YG = 0.42 * H;   // where his middle is when he slips out, when Rex barges, when Rex's hand closes; the height of the hand at the grab
    BC.M0 = M0; BC.M1 = M1; BC.M2 = M2; BC.YG = YG; BC.cy = cy; BC.H = H; BC.W = W; BC.sq = sq; BC.sc = sc; BC.tx = tx; BC.h = h;
    const mv = red || DRY ? sq : sS;   // from barge on Rex's motion reads this (branch tests stay on s)
    if (s >= BS.chg1 && IMP !== 2) {   // the shed stone lies behind both fighters (the part east of the cut only inside the tear until the grab)
      const rc = 1 + Math.max(0, mv - BS.chg1) / CHG.dur;   // never under 1, where there is no rubble: it blinked out for one frame at this very tick (likely float rounding in mv, not proven)
      if (s < BS.grab) for (let e = 0; e < 2; e++) { cutClip(ctx, e === 1, false); rubble(ctx, rc); ctx.restore(); }
      else rubble(ctx, rc);
    }
    if (s < BS.grab) {
      for (let e = 0, ne = s < BS.barge ? 2 : 1; e < ne; e++) {   // before the barge in two passes: the part east of the cut shows only inside the tear
      if (ne === 2) cutClip(ctx, e === 1, false); else ctx.save();
      if (s < BS.slip) {   // peeking out: head swinging low, then high
        const m = Math.min(sS, BS.slip), sw = obStall(m);   // how far through the tear: uneven, three stalls and lurches, 1 at slip
        obPath(tx - mix(0.15, 0.65, Math.min(1, sw * 2)) * sc - 0.1 * sc * Math.sin(Math.PI * sw), cy + 0.07 * H * Math.cos(Math.PI * sw) * smooth(clamp(sw / 0.25, 0, 1)), sc, 0, m * 9);
        obEmerge(sc, m); obLip(sc, tx, cy);
        OB1.glow = glow; OB1.gait = gaitAt(m); OB1.chaos = 0;   // purple, as he was in the womb
        obErode(m, sc); ctx.save(); GenVoidForms.voidErodeClip(ctx, ERP, ERO);
        GenVoidForms.drawObrokVoid(ctx, 0, 0, sc, OB1);
        ctx.restore(); GenVoidForms.drawVoidErode(ctx, ERP, ERO);
      } else {
        const m = Math.min(sS, BS.barge), so = tick(sOut) >= 89 && tick(sOut) < 147 ? sOut : s < BS.barge ? m : s;   // his roam (ticks 89 to 146) on the continuous clock, every frame, not on the tick table
        const fl = s < BS.barge, fm = clamp(mv, BS.barge, BS.grab), c = cen(fl ? m : fm, BP);   // fm: his flight from Rex, barge to grab, on the smooth clock
        if (fl) { const p = smooth(clamp((m - BS.slip) / (WEST - BS.slip), 0, 1)); c.x -= 0.54 * sc * (1 - p); c.y += (0.18 * sc - 0.07 * H) * (1 - p); }   // the flight's head (the path's last point, turned back: 0.16 sc west of and 0.18 sc above its middle) starts at the peek's last head place and loses that offset by WEST, so the head only ever moves west
        if (s < WEST - 0.4 || s >= BS.barge) { obPath(c.x - 0.5 * sc, c.y, sc, 1, fl ? wph(m) : (fm - PH) * 9); if (s < BS.slip + 0.9) obPeekBlend(sc, Math.min(sS, BS.slip + 0.9)); if (s < BS.barge) obWrithe(sc, m); if (s < BS.slip + 1.2) obLip(sc, tx, cy); } else obPose(c, sc, so);
        OB1.glow = glow; OB1.gait = fl ? gaitAt(m) : fm - PH - OSL; OB1.gaitFree = OB1.legPh = undefined; if (s > BS.ob1 && s < BS.barge) { OB1.gait = gaitAt(so) + ROAMP / 1500; OB1.gaitFree = true; OB1.legPh = 0.8; }   // the roam's legs on the continuous clock, a ripple down the body, quicker with the head's travel (darts)
        OB1.chaos = clamp((m - BS.ob0) / (BS.ob1 - BS.ob0), 0, 1);   // the change runs on the continuous clock
        OB1.fall = 1.5 * H;   // his pieces fall this far, out of the frame
        const fire = fl && s < BS.barge - 0.1;
        if (fire) { obErode(m, sc); ctx.save(); GenVoidForms.voidErodeClip(ctx, ERP, ERO); }
        GenVoidForms.drawObrokVoid(ctx, 0, 0, sc, OB1);
        OB1.fall = 0;
        if (fire) { ctx.restore(); GenVoidForms.drawVoidErode(ctx, ERP, ERO); }
      }
      ctx.restore();
      }
    }
    if (s < BS.barge) return;
    RVK.k = VGP.k = VCR.k = VCL.k = kAt(s, mv);
    const L = landing(g), SK = 0.05 * W, SH = 0.2 * W, OX = L.x - SK + SH;   // the floor origin where he lands, and where the skid leaves him; SH: the step east in the rise that brings the held fist and Obrokxus into the frame
    const Fs = L.y + vsit(h, RC), dFl = vsit(h, VCL) - vsit(h, RC);   // the floor the void body stands on (as the duel's Fs); dFl: what the clutch adds so the last frame is the duel's first
    let wFl = 0;
    const oy = o => Fs - seat(h, o) + dFl * wFl;   // the origin height that puts his lowest stone on the floor
    const fistAt = (o, x) => { const a = GenVoidForms.rexVoidAnchors(x, oy(o), h, o, ANC); BT.x = a.grip.x; BT.y = a.grip.y; return BT; };
    VCR.face = -1; VCR.fist = 1; VGP.raise = 0;
    if (s < BS.grab) {   // Rex forces through the cut, fist, forearm, shoulder first (2.8-3.1, the body stays inside), then the dive carries him out; the leading arm is straight
      const m = Math.min(mv, BS.grab), u = clamp((m - BS.barge + 1 / 6) / 0.3, 0, 1), f = clamp((m - BS.barge - 0.3) / (BS.grab - BS.barge - 0.3), 0, 1);
      RV.pose = "dive"; RV.pose2 = undefined; RV.mix = 0; RV.fist = 0; RV.venom = 0; RV.warm = 0;
      RVK.pose2 = undefined; RVK.mix = 0; RVK.fist = 0; RVK.venom = 0; RVK.raise = undefined;
      const x0 = tx - 0.05 * h, x1 = tx - 0.7 * h; let gx = f > 0 ? mix(x1, PL.grabX * W, f) : mix(x0, x1, smooth(u)), gy = mix(cy, YG, f) + 0.09 * H * Math.sin(Math.PI * f);   // a long heavy leap: the arc rises high before the hand comes down on him
      let bm = 0;   // before chg0 he drives on the true clock (no held steps); over the last 0.18 s the fist comes to the change's hand and the body to the change's size, so the change takes over from an identical figure
      if (s < BS.chg0) {
        const t = Math.min(sS, BS.chg0); bm = smooth(clamp((t - (BS.chg0 - 0.18)) / 0.18, 0, 1));
        const smth = !(red || DRY), a = flyHand(smth ? sS : t, FH, true), b = smth ? a : flyHand(BS.chg0, CC, false);
        gx = mix(a.x, b.x, bm); gy = mix(a.y, b.y, bm);
        if (smth) gx -= 0.1 * h * bm;   // the change's hand reaches 0.1 h further west of its grip than the stone's fingers: the stone's fingertips run on to where they start
      }
      const ero = sq < BS.chg1 + 0.6;   // past chg1 only the chips are drawn, shrinking away (the last bone lets go at about 10.25 s)
      if (ero) rexErode(mv, h, tx, gx, gy, s < BS.chg0);
      if (s < BS.chg0) {
        const m = mix(1, RVC.g0, bm); ctx.save(); ctx.translate(gx, gy); ctx.scale(m, m); ctx.translate(-gx, -gy);   // the stone is drawn whole until chg0, where the change body takes over on one tick (no cross-fade)
        rexAtCut(ctx, gx - GenDuo.rexAnchors(0, 0, h, RV, ANC).grip.x, gy - ANC.grip.y, h, RV, 0, 1, glow, false, ero ? RXT : undefined); if (ero) GenVoidForms.drawVoidErode(ctx, RXP, RXO);
        ctx.restore();
        return;
      }
      CHG.key = 0;   // this frame's anchors are the flight's, not the rubble's
      CHG.ground = rubbleFloor(L);   // the change in the air (his grip on the hand's path), then the void Rex
      for (let e = 0; e < 2; e++) {   // still through the cut as before: the part east of the cut shows only inside the tear
        cutClip(ctx, e === 1, false);
        if (sq < BS.chg1) RXT(ctx);
        if (s < BS.chg1) { const c = clamp((mv - BS.chg0) / (BS.chg1 - BS.chg0), 0, 1), [x, y] = chgAt(c); GenVoidForms.drawRexChange(ctx, x, y, h, RVC, c); seen(ctx, RVC, x, y, h, c); }
        else body(ctx, RVK, gx, gy, h, glow, false, 0, 0);
        ctx.restore();
      }
      if (ero) GenVoidForms.drawVoidErode(ctx, RXP, RXO);
      return;
    }
    const HIT0 = BS.bite + 0.05, HIT1 = HIT0 + 0.08, STK = s < HIT0 + 0.35 ? clamp((s - (HIT0 - 0.2)) / 0.2, 0, 1) : 1 - clamp((s - (HIT0 + 0.35)) / 0.2, 0, 1);   // coil back 12.2 to 12.45, the strike 12.45 to HIT0 (0.2 s), held in 0.35 s, pulled out over 0.2 s; a hit-stop to HIT1
    const SV0 = tick(HIT0) + 1, svAt = m => m < SV0 ? 0 : 0.25 * Math.max(0.003, clamp(((m - SV0) - (m - SV0) % 2 + 1) / 12 / 1.45 + (SV0 / 12 - HIT0) / 1.45, 0, 1)), sv = tick(s);   // the infection: none until the impact drawing (tick 183, the star pops whole), then on twos to arm and shoulder taken (0.25) at 16.67 s
    VGP.venom = svAt(sv); VGP.venRest = venRest(sv); VGP.venAt = lv => { let c = 0; while (c < 30 && svAt(sv - c) >= lv) c++; return c >= 30 ? 99 : c - 1; };
    VGP.crack = clamp((s - HIT0) / 2.65, 0, 1);   // the seams split open: 0 at the sting to 1 at 1.2 s after the front reaches 1
    SQM.a = 0; SQM.k = 0; SQM.w = 0;
    VGP.pose2 = undefined; VGP.mix = 0; VGP.fist = 1;
    if (s < BS.land) {   // the fist closes on him in the air, a hit-stop, then the leap runs on and the feet hit
      const t = Math.min(sS, BS.land), m = Math.min(mv, BS.land), a = smooth(clamp((t - BS.grab) / (BS.land - BS.grab), 0, 1)), T = fistAt(VCR, L.x);   // on the smooth clock from the grab (0.35 s), not the 12 fps one: the dive to crouch and the fall to the floor are one continuous move
      RVK.pose = "dive"; RVK.pose2 = "crouch"; RVK.mix = a; RVK.fist = 1; RVK.venom = 0; RVK.raise = 0;
      const ap = 0.6 * clamp((t - BS.grab) / (BS.land - BS.grab), 0, 1) + 0.4 * a;   // the place eases less than the pose, so the fall stays under 0.04 h a frame
      const gx = mix(M2, T.x, ap), gy = mix(YG, T.y, ap) + 0.012 * H * (1 - a);   // lowered a few px so his top stays inside the frame in the first moments after the grab
      SQM.a = 1; SQM.p = (m - 1.5) * 9;   // the squirm keeps its phase from before the roam grew 18 ticks, and runs on into the landing's
      body(ctx, RVK, gx, gy, h, glow, true, m - PH - OSL, 0.4);
      return;
    }
    if (s < BS.set) {   // the landing: crouched on the floor, skidding west with dust at the feet, then the rise
      const sm = red || DRY ? sq : Math.min(sS, BS.set), k = smooth(clamp((sm - BS.land) / (BS.rise - BS.land), 0, 1)), ro = clamp((sm - BS.rise) / (BS.set - BS.rise), 0, 1);
      VGP.pose = "crouch"; VGP.pose2 = ro > 0 ? "grip" : undefined; VGP.mix = red || DRY ? smooth(ro) : swing((sS - BS.rise) / (BS.set - BS.rise)); VGP.raise = 0;   // unclamped sS: the rise runs on into the planted hold
      VGP.adj = overshoot(VGP.mix);
      const t0 = BS.rise - 0.15, u = clamp((sm - t0) / (BS.set - t0), 0, 1), walk = !red &&!DRY && sm >= t0;   // walk: the rise as a step, not a slide
      const ax0 = L.x - SK * smooth(clamp((t0 - BS.land) / (BS.rise - BS.land), 0, 1)), ax = walk ? mix(ax0, OX, smooth(u)) : L.x - SK * k + SH * smooth(u);
      if (walk) VGP.adj = walkStep(u, h, ax, ax0, OX, VGP.adj);
      else if (!red && !DRY) {   // the skid's brace: the trunk leans back west and the hips sink, deepest mid-skid, gone by the walked step
        const e = Math.sin(Math.PI * clamp((sm - BS.land) / (t0 - BS.land), 0, 1)), under = VGP.adj;
        VGP.adj = J => {
          if (under) under(J);
          const sy = 0.03 * e / (VGP.k * 1.09);
          pivotBy(J, UPPER, ...waistMid(J), -0.1 * e);
          UPPER.forEach(n => { J[n] = J[n].map((v, i) => i % 2 ? v + sy : v); });
          replant(J, 0, sy);
        };
      }
      const T = fistAt(VGP, ax);
      SQM.a = 1; SQM.p = (sm - 1.5) * 9;
      body(ctx, VGP, T.x, T.y, h, glow, true, sm - PH - OSL, 0.4);
      VGP.adj = undefined;
      const a = s - BS.land;
      for (let i = 0; i < 7 && IMP !== 2; i++) {
        const q = red || DRY ? tick(a) / 12 : sm - BS.land, r = (0.014 + 0.005 * (i % 3)) * h, x = ax + (0.05 + 0.1 * i * Math.min(q, 0.5)) * h, y = Fs - (0.02 + 0.04 * (i % 3)) * h * Math.min(q, 0.6);
        ctx.save(); ctx.translate(x, y); ctx.rotate(i + q * 3);
        ctx.fillStyle = i % 2 ? "#b4461e" : "#7a5a4a"; ctx.fillRect(-r, -r * 0.7, 2 * r, 1.4 * r);
        ctx.restore();
      }
      return;
    }
    const sg = (tick(sq) % 2) * 2 - 1;
    chips(ctx, h, Fs, 0, 0, false);   // the bitten chips on the floor, behind both
    VGP.pose = "grip"; VGP.raise = 0; VGP.pose2 = "pry"; VGP.mix = 0;
    const ru = (sS - BS.rise) / (BS.set - BS.rise), rising = !red && !DRY && s < BS.recoil && ru < 1.35;   // the last of the rise's overshoot settles here
    if (rising) { VGP.pose = "crouch"; VGP.pose2 = "grip"; VGP.mix = swing(ru); VGP.adj = overshoot(VGP.mix); }
    if (rising) VGP.adj = walkStep(1, h, OX, OX, OX, VGP.adj);   // the soles stay where the step planted them while the rise settles
    const HG = fistAt(VGP, OX); BC.gx = HG.x; BC.gy = HG.y;   // the held fist
    if (s < BS.recoil) {   // planted, one elbow bend, the fist before the chest; the arm trembles, the fingers flinch open; from the bite the free hand rises to pry
      const hold = s >= HIT0 && s < HIT1, om = sOut * 12;   // om: output time in ticks
      let tr = (tick(sOut) <= 196 ? 0 : s >= HIT1 && s < HIT0 + 0.35 ? 0.006 : 0.004) * H * (hold ? (Math.floor(HIT0 * 12 + 1e-6) % 2) * 2 - 1 : sg);
      if (!red && !DRY) {   // the sway: two sines, about 3 and 4.6 Hz; 0 in the hit-stop, fading over 2 ticks at each end
        let mR = tick(sOut); while (SRC[mR] / 12 < BS.recoil) mR++;
        const fade = clamp((om - 197) / 2, 0, 1) * clamp((om < 202.5 ? 201 - om : om - 204) / 2, 0, 1) * clamp((mR - om) / 2, 0, 1);
        const amp = (0.004 + (om >= 204 ? 0.002 * clamp((HIT0 + 0.35 - sS) * 6, 0, 1) : 0)) * H;
        tr = amp * fade * (Math.sin(2 * Math.PI * 3 * sOut) + Math.sin(2 * Math.PI * 4.6 * sOut + 1)) / 2;
      }
      const gq = s < HIT0 ? Math.min(sS, HIT0) : hold ? Math.floor(HIT0 * 12 + 1e-6) / 12 : Math.min(sS, BS.recoil) - 1 / 12;   // hit-stop: his legs and Rex's tremble stand still for 0.08 s
      let kk = 0; for (let i = 0; i < SPT.length; i++) { const d = (red || DRY ? s : Math.min(sS, BS.recoil)) - SPT[i]; if (d >= 0 && d < 0.17) kk += SPA[i] * H * (red || DRY ? 1 - d / 0.17 : d < 0.03 ? d / 0.03 : (0.17 - d) / 0.14) * (i % 2 ? -1 : 1); }   // the kick at the sting, then a small spasm as the front passes each joint
      SQM.a = 1 - clamp((s - (BS.bite - 0.5)) / 0.1, 0, 1); SQM.k = STK; SQM.w = s < HIT0 ? smooth(clamp((s - (HIT0 - 0.45)) / 0.25, 0, 1)) : 0; SQM.p = ((red || DRY ? sq : Math.min(sS, BS.recoil)) - 1.5) * 9;
      if (!rising) VGP.mix = smooth(clamp((Math.min(sS, BS.recoil) - BS.bite) / 0.4, 0, 1));
      const ft = Math.min(sS, BS.recoil) - BS.bite;
      VGP.fist = red || DRY ? (sq >= BS.bite + 0.7 && sq < BS.bite + 0.8) || (sq >= BS.bite + 1.0 && sq < BS.bite + 1.1) || (sq >= BS.bite + 1.25 && sq < BS.bite + 1.35) ? 0.55 : 1
        : 1 - 0.45 * Math.max(...[0.7, 1.0, 1.25].map(a => smooth(clamp((ft - a) / 0.06, 0, 1)) * smooth(clamp((a + 0.16 - ft) / 0.06, 0, 1))));   // each flinch eases in and out over 0.06 s
      const mm = om < 201 ? om : om < 204 ? 201 : om < 207 ? 201 + ((om - 204) / 3) ** 2 * (15 - 3 * (om - 204)) : om;   // the shift's clock stands in the hit-stop and leaves it from rest, back in step by tick 207
      const j = red || DRY ? Math.floor((tick(sOut) - 183) / 2) : (mm - 183) / 2;   // the planted hold's weight shift (stepped: on twos, output ticks 185 to 194; smooth: it goes on at a third of its size to tick 207)
      const hv = j > 0 && j < 6 ? Math.sin(Math.PI * j / 6) : !red && !DRY && j >= 6 && j < 12 ? Math.sin(Math.PI * j / 6) / 3 : 0;
      if (hv) {
        const k = VGP.k, sx = -0.027 * hv * Math.sin(j * 1.3 + 1) / k, sy = 0.015 * hv * Math.sin(j * 2.3) / (k * 1.09), an = 0.07 * hv * Math.sin(j * 1.9 + 0.6);   // the hips and trunk in rig units, the near forearm in radians
        const under = VGP.adj;   // the rise's overshoot, when still settling
        VGP.adj = J => {
          if (under) under(J);
          ["chest", "waist", "collar", "capB", "capF", "upB", "upF", "foreB", "foreF"].forEach(m => { J[m] = J[m].map((v, i) => v + (i % 2 ? sy : sx)); });
          const ex = J.upF[4], ey = J.upF[5], c = Math.cos(an), sn = Math.sin(an), F = J.foreF;
          J.foreF = F.map((v, i) => i % 2 ? ey + (F[i - 1] - ex) * sn + (v - ey) * c : ex + (v - ex) * c - (F[i + 1] - ey) * sn);
          replant(J, sx, sy);
        };
        if (under && "base" in under) VGP.adj.base = under.base;   // still seated as the step under it is
        fistAt(VGP, OX);   // HG is fistAt's scratch: it now holds the swayed fist, so the soles keep their origin and Obrokxus goes with the hand
      }
      if (tr || kk) {   // the tremble and the kicks move his body, not the figure: the origin stays
        const under = VGP.adj, an = 0.03 * tr / (0.006 * H);
        VGP.adj = J => {
          if (under) under(J);
          if (an) {   // the bitten near forearm about its elbow, the chest a third as far
            pivotBy(J, TORSO, ...waistMid(J), an / 3);
            pivotBy(J, ["foreF"], J.upF[4], J.upF[5], an);
          }
          if (kk) {
            const sx = (VGP.face === -1 ? -1 : 1) * kk / (h * VGP.k), sy = 0.7 * kk / (h * VGP.k * 1.09);
            UPPER.forEach(n => { const q = n === "waist" ? 0.5 : 1; J[n] = J[n].map((v, i) => v + q * (i % 2 ? sy : sx)); });
            replant(J, sx / 2, sy / 2);
          }
        };
        if (under && "base" in under) VGP.adj.base = under.base;
        fistAt(VGP, OX);   // HG again: the moved fist, so the soles keep their origin
      }
      const gx = HG.x, gy = HG.y;
      if (SHC) return chipArm(gx, gy, h);
      body(ctx, VGP, gx, gy, h, glow, true, gq - PH - OSL, s < HIT0 ? 0.4 : 0.1);
      chips(ctx, h, Fs, 0, 0, true);
      VGP.adj = undefined;
      return;
    }
    /* the recoil: the arm is ripped back and the fist flies open, then he staggers a step east clutching the forearm; he springs off and flies up and west */
    const live = !red && !DRY;
    const mixAt = q => {   // [from, to, mix] at q s into the recoil: it passes through the recoil pose with speed, overshoots the clutch and settles by 1.1
      if (q < 0.4) { const u = clamp(q / 0.4, 0, 1); return ["pry", "recoil", smooth(u) + (live ? u * u * (u - 1) : 0)]; }
      if (!live) return q < 0.8 ? ["recoil", "clutch", smooth((q - 0.4) / 0.4)] : ["clutch", undefined, 0];
      const w = (q - 0.4) / 0.4;
      return q >= 1.1 ? ["clutch", undefined, 0] : ["recoil", "clutch", w < 1 ? 1.08 * smooth(w) + w * (1 - w) * (1 - w) : 1.08 - 0.08 * smooth((q - 0.8) / 0.3)];
    };
    const recoilAt = r => {   // VGP set for r s into the recoil; returns his origin's x and the hips' drop, and the fist
      const u = clamp(r / 0.4, 0, 1), w = clamp((r - 0.4) / 0.4, 0, 1);
      const ox = OX + h * (0.12 * smooth(u) + 0.05 * smooth(w) + (live ? 0.085 * (r < 0.4 ? u * u * (u - 1) : w * (1 - w) * (1 - w)) : 0));   // smooth: one curve, no stop at 0.4
      [VGP.pose, VGP.pose2, VGP.mix] = mixAt(r);
      wFl = smooth(clamp(r / 0.8, 0, 1)); VGP.adj = undefined;
      let low = 0.009 * H * clamp(1 - Math.abs(r - 0.43) / 0.12, 0, 1);   // a few px lower while the recoil pose passes through its tallest moment (r 0.4 to 0.46), so his top stays in the frame
      if (live) {   // the trunk past the clutch, and the arms one tick behind it
        const over = overshoot(VGP.mix, VGP.pose, VGP.pose2), [an, bn = an, m] = mixAt(r - 1 / 12), arms = byAngle(m, an, bn);
        VGP.adj = J => {
          if (over) { const T = {}; UPPER.forEach(n => { T[n] = 0; }); over(T); Object.assign(J, T); }
          const T = { upF: 0, upB: 0, foreF: 0, foreB: 0 }; arms(T);
          ["F", "B"].forEach(n => {   // each arm hangs from its own shoulder, the forearm from the elbow
            let [x, y] = J["up" + n];
            ["up", "fore"].forEach(p => { const q = T[p + n], dx = x - q[0], dy = y - q[1]; J[p + n] = q.map((v, i) => v + (i % 2 ? dy : dx)); x = J[p + n][4]; y = J[p + n][5]; });
          });
        };
      }
      if (live && r >= 0.3 && r < 0.8) { VGP.adj = recoilWalk(r, h, OX, ox, low); low = 0; }   // on the step the hips take that drop, not the soles
      const om = sOut * 12, breath = live ? smooth(clamp((r - 0.8) / 0.3, 0, 1)) * smooth(clamp((240.5 - om) / 4, 0, 1)) : 0;   // settled: a slow breath, 0 again for the duel's first pose
      if (breath) {
        const under = VGP.adj, sy = 0.006 * breath * Math.sin(2 * Math.PI * 0.8 * (r - 0.8)) / (VGP.k * 1.09);
        VGP.adj = J => {
          if (under) under(J);
          UPPER.forEach(n => { J[n] = J[n].map((v, i) => i % 2 ? v + sy : v); });
          replant(J, 0, sy);
        };
      }
      return [ox, low, GenVoidForms.rexVoidAnchors(ox, oy(VGP), h, VGP, ANC).grip];
    };
    const off = live && s >= BS.off ? Object.assign({}, recoilAt(BS.off - BS.recoil)[2]) : null;   // the fist he springs off
    const [, low, grip] = recoilAt(sS - BS.recoil);
    VGP.fist = s < BS.off ? 1 : 0;
    SQM.k = 0; SQM.p = (tick(sq) - 18) / 12 * 9;   // the tail let go of the wrist at 13.2 s
    const A0 = { grip };   // the same origin held or bare: after the spring-off body() draws him with no fist and no Obrokxus
    if (SHC) return chipArm(A0.grip.x, A0.grip.y + low, h);
    body(ctx, VGP, A0.grip.x, A0.grip.y + low, h, glow, true, sq - PH - OSL, 0.1);    VGP.adj = undefined;
    chips(ctx, h, Fs, 0, 0, true);
    if (s >= BS.off) {
      const fq = live ? Math.min(sS, BS.hover) : sq, wig = (live ? (fq - PH) * 12 : Math.floor((sq - PH) * 12 + 1e-6)) * 1.7;
      const V = 0.25 * W;   // px/s west as he passes the top of the flight, so he turns there without stopping
      if (sq < BS.hover) {
        const p = pos(fq, BP);
        if (live) {   // from the fist he really left, and still going west at the top
          const u = clamp((fq - BS.off) / (BS.hover - BS.off), 0, 1), left = 1 - smooth(u);
          p.x += (off.x - BC.gx) * left + V * (BS.hover - BS.off) * u * u * (1 - u); p.y += (off.y - BC.gy) * left;
        }
        for (let i = 0; i < 16; i++) { const t = i / 15; TP[i * 2] = p.x + (1 - t) * sc; TP[i * 2 + 1] = p.y + 0.1 * sc * Math.sin(Math.PI * t) * Math.sin(wig + t * 6); }
        const open = live ? smooth(clamp((fq - BS.off) / 0.25, 0, 1)) : 1;
        if (open < 1) {   // he uncoils from body()'s bite shape on the wrist
          const tm = G.t - TFZ - (shake() ? shake().h : 0);
          for (let i = 0; i < 16; i++) {
            const v = (i / 15 - 0.5) * 2, a = Math.abs(v), u = 1 - v;
            const cx = v <= 0 ? off.x - 0.1 * sc * a * a * Math.sin(3.4 * a + tm * 7) : off.x + sc * (0.14 * u * v + 0.26 * v * v), cy = v <= 0 ? off.y - v * 0.5 * sc : off.y + sc * (-0.36 * u * v + 0.04 * v * v);
            TP[i * 2] = mix(cx, TP[i * 2], open); TP[i * 2 + 1] = mix(cy, TP[i * 2 + 1], open);
          }
        }
        OB1.glow = glow; OB1.gait = fq - PH - OSL; OB1.gaitFree = live;
      } else {   // he comes down on the floor west of Rex and rests there, facing west as the duel opens
        const o = live ? sOut : sn12(sOut), k = clamp((o - BS.hover) / (BS.held - BS.hover), 0, 1), hd = heldAt(L, sc), dir = -1;   // the dive is on ones, on the output tick
        const cxs = mix(ST.x * W + 0.5 * sc, hd.x, smooth(Math.pow(k, 0.75))) - (live ? V * (BS.held - BS.hover) * k * (1 - k) * (1 - k) : 0), cys = mix(ST.y * H + lowE(BS.hover, H), hd.y, smooth(Math.pow(k, 1.2)));
        const B = Math.sin(Math.PI * k), ph = 0.85 * B, w = smooth(clamp((k - 0.6) / 0.4, 0, 1)), wg = (live ? (o - PH) * 12 : Math.floor((o - PH) * 12 + 1e-6)) * 1.7;   // B: how deep in the dive; ph: head down; w: from the dive's shape to the rest on the floor
        const two = live ? sOut * 6 : Math.floor(tick(sOut) / 2), br = Math.sin(two * 1.05), fl = two % 6 < 1 ? 0.05 * (live ? Math.sin(Math.PI * (two % 6)) : 1) : 0;   // at rest: a breath and a tail flick (stepped: on twos)
        const rise = q => 0.21 * (1 + 0.1 * br) * smooth(clamp((q - 0.6) / 0.4, 0, 1)) + 0.07 * (1 + 0.3 * br) * Math.sin(Math.PI * clamp(q / 0.45, 0, 1)) + fl * Math.pow(1 - clamp(q / 0.2, 0, 1), 2);   // in his lengths: a hump behind, the head third raised
        const RX = [0];
        for (let i = 1; i < 16; i++) { const dy = rise(i / 15) - rise((i - 1) / 15); RX.push(RX[i - 1] + Math.sqrt(Math.max(0, 1 / 225 - dy * dy))); }   // each segment keeps its length
        for (let i = 0; i < 16; i++) {
          const q = i / 15, a = mix(q - 0.5, RX[i] - (RX[7] + RX[8]) / 2, w) * sc;
          const b = ((1 - w) * 0.1 * Math.sin(Math.PI * q) * Math.sin(wg + q * 6) + 0.18 * B * ((2 * q - 1) * (2 * q - 1) - 1 / 3) - w * rise(q)) * sc;
          TP[i * 2] = cxs + dir * (a * Math.cos(ph) - b * Math.sin(ph)); TP[i * 2 + 1] = Math.min(hd.y, cys + a * Math.sin(ph) + b * Math.cos(ph));   // never under the floor
        }
        OB1.face = dir; OB1.glow = glow; OB1.gait = k < 1 ? o - (live ? PH + OSL : BS.hover) : undefined; OB1.gaitFree = live;      }
      GenDuo.drawObrok1(ctx, 0, 0, sc, OB1); OB1.gaitFree = OB1.legPh = undefined;
    }
  }

  /* ---- duel: Obrokxus poisons him and flees flying, Rex recoils, leaps, catches him, crashes, and drags himself back to the cut ---- */
  /* stagger (to wind), wind-up (to leap), leap (to catch), catch (hit-stop to hit, then pulled in to carry), crash (to fall), drag into the cut (to seat), collapsed */
  const TM = { open: 0.8, recoil: 1.2, step1: 1.0, step2: 1.6, brace: 3.1, wind: 3.3, leap: 40 / 12, catch: 3.7, hit: 3.7, carry: 3.8333, fall: 4.0, pin: 34 / 12, Q0: 31 / 12, coil: 35 / 12, lie: 5.05, drag: 5.85, seat: 8.85, wide0: 0.8, wide1: 2.0, gate0: 10, flee: 0.9, reach: 1.15, grab: 2.45, pull: 2.65 };   // r32: pin: the fist is hauled in and pins him on the floor; Q0 to coil: Rex drops into the coil (held five steps to leap, the wind-up; the pounce itself is eight fast steps); leap: the pounce; fall: he lands on the fist
  // flee: Obrokxus leaves west; reach: the near arm grows west in three heaves; grab: it holds out off screen; pull: it comes back in two steps with him coiled in the hand; brace: he kneels braced until here (the pull's end) and then crouches; wind: crouched; leap: he leaves the floor; catch: both arms close on Obrokxus; carry: the crash begins; fall: he lies on him; lie: the drag starts; seat: the drag ends
  const HOVER = { x: 0.1, y: 0.4 }, CATCH = { x: 0.1, y: 0.4 };   // where Obrokxus circles to and where Rex catches him (W, H fractions); duel sets CATCH from the leap each frame
  const DC = { k: VKF, pose: "crawl", face: 1, fist: 1, venom: 0.9, crack: 1, cool: 0, venomA: 1 };
  const TP = [];
  for (let i = 0; i < 16; i++) TP.push(0, 0);
  const DU = { k: VKF, pose: "grip", face: -1, fist: 0, raise: 1 }, AD = {}, AC = {}, AR = {}, AE = {};
  const hold = d => Math.floor(d * 12 + 1e-6) / 12;
  /* rotten chunks: [duel tick, part, seed]. A part is rotten 12 ticks after it is fully taken; the yank's hardest pull (34) snaps one off the stretched forearm, each walk plant (47 to 88) one; 8 small chips are left among them, and the curl (103) breaks none */
  const CH = [[34, "nearFore", 37], [51, "nearFore", 10], [55, "nearShoulder", 11], [67, "chest", 6], [71, "nearFore", 5], [75, "belly", 5], [83, "nearThigh", 29], [91, "farShoulder", 3, 0.55],
    [47, "nearShoulder", 3, 0.4], [53, "nearFore", 5, 0.4], [59, "belly", 3, 0.35], [65, "belly", 1, 0.3], [73, "farFore", 7, 0.3], [80, "farFore", 2, 0.3], [88, "farFore", 5, 0.26]];   // chips off the outline corners, one every 4 ticks (seed % 3 picks which of a plate's three outermost corners); the last seven are the larger pieces, one per walk plant (seed: the corner's vertex, size: the share along each edge)
  const chunkOf = c => ({ part: c[1], seed: c[2], size: c[3] });
  const CHC = {}; let DRY = null, CAP = null, OFFC = null;
  function chunkGeo(W, H, h, i) {   // chunk i's piece in screen px at its break tick: the duel drawn dry (to a 1x1 canvas) at that tick and the piece taken from the pose it had; cached per frame size
    const key = W + "|" + H + "|" + h + "|" + i; if (CHC[key]) return CHC[key];
    const c = CH[i]; OFFC = OFFC || document.createElement("canvas").getContext("2d");
    DRY = [chunkOf(c)]; if (c[3]) DRY.walkAt = outAt(c); CAP = null;   // a larger piece is taken from the walk pose at its break, where the warning showed it
    const sv = G.shake; duel(OFFC, c[0] / 12 + 1e-4); G.shake = sv; DRY = null;
    const r = pieceOf(c, CAP);
    if (CAP) { const o = CAP.o, f = o.face === -1 ? -1 : 1, sk = CAP.h * (o.k || VKF) / 1000, xs = [];
      GenVoidForms.rexVoidPolys(o).polys.forEach(l => { if (!l[2]) l[1].forEach(p => xs.push(CAP.ax - f * p[0] * sk)); });
      const x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs); r.mid = (x0 + x1) / 2; r.bw = x1 - x0; r.lim = LV.kx * CUT.x + LV.ex; }   // the body's middle and width at the break, and the cut's x: where a piece may be thrown
    return (CHC[key] = r);
  }
  function pieceOf(c, CAP) {   // the piece of CH row c in screen px, in the pose CAP
    const r ={ polys: [], face: [], ends: null, ux: 0, uy: -1, col: "#43174f", fcol: "#c45ae0" };   // polys: the piece's convex strips; face: its broken-face strips (the raw inside, thickness 0.016 h); ends: the break line's two ends; ux, uy: outward
    if (CAP) { const o = Object.assign({}, CAP.o, { chunks: [Object.assign(chunkOf(c), { face: 16 / (CAP.o.k || VKF) })] }), pc = GenVoidForms.rexVoidPolys(o).chunks[0], f = o.face === -1 ? -1 : 1, sk = CAP.h * (o.k || VKF) / 1000, cs = Math.cos(CAP.th), sn = Math.sin(CAP.th);
      const mp = p => { let x = CAP.ax - f * p[0] * sk; const y = CAP.ay - p[1] * sk; if (CAP.sx !== undefined) x = CAP.hx + (x - CAP.hx) * CAP.sx; if (!CAP.th) return [x, y]; const dx = x - CAP.px, dy = y - CAP.py; return [CAP.px + dx * cs - dy * sn, CAP.py + dx * sn + dy * cs]; };
      if (pc) { r.col = pc.col; r.fcol = pc.fcol; r.polys = pc.polys.map(P => P.map(mp)); r.face = pc.face.map(P => P.map(mp)); r.ends = pc.ends ? pc.ends.map(mp) : null; const dx = -f * pc.ux, dy = -pc.uy; r.ux = dx * cs - dy * sn; r.uy = dx * sn + dy * cs; } }
    return r;
  }
  const OUT = new Map(), outAt = c => { let n = OUT.get(c); if (n === undefined) OUT.set(c, n = SRC.findIndex(v => v >= Math.round(TL * 12) + c[0])); return n; };   // the output tick that first draws CH row c's break; kept per row
  const turn = (p, an, o) => { const c = Math.cos(an), s = Math.sin(an); return [o[0] + (p[0] - o[0]) * c - (p[1] - o[1]) * s, o[1] + (p[0] - o[0]) * s + (p[1] - o[1]) * c]; };
  const half = (P, nx, ny, d) => { const r = []; P.forEach((a, j) => { const b = P[(j + 1) % P.length], fa = a[0] * nx + a[1] * ny - d, fb = b[0] * nx + b[1] * ny - d; if (fa <= 0) r.push(a); if (fa * fb < 0) r.push([a[0] + (b[0] - a[0]) * fa / (fa - fb), a[1] + (b[1] - a[1]) * fa / (fa - fb)]); }); return r; };   // P cut to n.p <= d
  const fillAll = (ctx, Ps, c) => { ctx.fillStyle = c; Ps.forEach(P => { if (P.length < 3) return; ctx.beginPath(); P.forEach((p, j) => { if (j) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.fill(); }); };
  const crumb = (ctx, x, y, r, an, c) => fillAll(ctx, [[0, 2.3, 4.1].map(q => [x + r * Math.cos(an + q), y + r * Math.sin(an + q)])], c);
  const mid = pts => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
  function wedge(g, w) {   // a tapering shape along the cut, inside the piece: closed at the cut's lower end, w wide at the upper one
    const e = g.ends.slice().sort((p, q) => q[1] - p[1]), lo = e[0], hi = e[1], dot = p => p[0] * g.ux + p[1] * g.uy;
    let ap = [].concat.apply([], g.polys).reduce((m, p) => dot(p) < dot(m) ? p : m);
    if (Math.hypot(ap[0] - lo[0], ap[1] - lo[1]) < 4 || Math.hypot(ap[0] - hi[0], ap[1] - hi[1]) < 4) ap = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2];
    return [lo, ap, hi, [hi[0] + g.ux * w, hi[1] + g.uy * w], [ap[0] + g.ux * w * 0.6, ap[1] + g.uy * w * 0.6]];
  }
  function crack(g, i, age, lead, start, T, big) {   // the thin crack that runs ahead of a break: kinked segments along the cut's line, growing from the lower end to the upper one over T ticks (not on the hit-stop n 275-277); a larger piece's kink straightens into the opening wedge by 3.5
    const [lo, ap, hi] = wedge(g, 0), px = G.W / 1920, r = big ? clamp((lead - 3.5) / 2.5, 0, 1) : 1, st = x => clamp(x - 275, 0, 3);
    const gr = clamp((age - st(start + age) + st(start)) / (T - st(start + T) + st(start)), 0, 1); if (!gr) return [];
    const along = (a, b, t, off) => { let x = a[1] - b[1], y = b[0] - a[0]; if (x * g.ux + y * g.uy < 0) { x = -x; y = -y; } return [a[0] + (b[0] - a[0]) * t + x * off * r, a[1] + (b[1] - a[1]) * t + y * off * r]; };   // off: a share of the segment, into the piece
    const P = big ? [lo, along(lo, ap, 0.5, 0.1 + 0.03 * (i % 3)), ap, hi] : [lo, along(lo, hi, 0.3 + 0.05 * (i % 3), 0.14), along(lo, hi, 0.68, 0.03 + 0.02 * (i % 2)), hi];
    const thin = [2, 3.2, 3, 2.4], wide = [0, 0.9, 1.8, 3];   // px at 1920: the crack's widths, and the wedge's at 3.5
    const E = P.map((p, j) => {   // the other edge
      let nx = 0, ny = 0; [j - 1, j].forEach(k => { if (k < 0 || k > 2) return; let x = P[k][1] - P[k + 1][1], y = P[k + 1][0] - P[k][0]; const l = Math.hypot(x, y) || 1; if (x * g.ux + y * g.uy < 0) { x = -x; y = -y; } nx += x / l; ny += y / l; });
      const l = Math.hypot(nx, ny) || 1, a = r * thin[j] * px, b = big ? (1 - r) * wide[j] * px : 0;
      return [p[0] + nx / l * a + g.ux * b, p[1] + ny / l * a + g.uy * b];
    });
    const len = [0, 1, 2].map(j => Math.hypot(P[j + 1][0] - P[j][0], P[j + 1][1] - P[j][1])), L = len[0] + len[1] + len[2], A = [P[0]], B = [E[0]];
    for (let j = 0, d = gr * L; j < 3 && d > 0; d -= len[j], j++) {
      const t = Math.min(1, d / (len[j] || 1)), at = Q => [mix(Q[j][0], Q[j + 1][0], t), mix(Q[j][1], Q[j + 1][1], t)], p = at(P), e = at(E);
      A.push(p); B.push([mix(p[0], e[0], d < len[j] ? gr : 1), mix(p[1], e[1], d < len[j] ? gr : 1)]);   // the running tip is pointed
    }
    const out = [A.concat(B.reverse())], bl = big ? px * 16 * r * clamp((gr * L - len[0]) / (0.25 * L), 0, 1) : 0;
    if (bl > 0) { const q = P[1], tx = (P[1][0] - P[0][0]) / (len[0] || 1), ty = (P[1][1] - P[0][1]) / (len[0] || 1);   // one side branch off the first kink, into the piece
      out.push([[q[0] - tx * 1.6 * px, q[1] - ty * 1.6 * px], [q[0] + (g.ux * 0.8 + tx * 0.6) * bl, q[1] + (g.uy * 0.8 + ty * 0.6) * bl], [q[0] + tx * 1.6 * px, q[1] + ty * 1.6 * px]]); }
    return out;
  }
  function warn(ctx, cap, h) {   // ahead of every break (a larger piece 18 ticks, a chip 6) a crack runs on the live pose; a larger piece's opens into its cut in the last 3.5 ticks and drops crumbs
    const now = G.secs("burst") * 12;
    for (let i = 0; i < CH.length; i++) {
      const big = !!CH[i][3], span = big ? 18 : 6, brk = outAt(CH[i]), lead = brk - now; if (lead <= 1e-6 || lead > span) continue;
      const g = pieceOf(CH[i], cap); if (!g.polys.length || !g.ends) continue;
      const open = big && lead <= 3.5, W = open ? [wedge(g, G.W / 1920 * (3 + 11 * (1 - lead / 3.5)))] : crack(g, i, span - lead, lead, brk - span, span * 2 / 3, big);
      ctx.save(); ctx.beginPath(); g.polys.forEach(P => { P.forEach((p, j) => { if (j) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath(); }); ctx.clip();   // the gap never leaves the plate
      if (!open) CH.forEach((c, j) => { if (j === i || c[1] !== CH[i][1] || outAt(c) > now) return; ctx.beginPath(); ctx.rect(-G.W, -G.H, 3 * G.W, 3 * G.H); pieceOf(c, cap).polys.forEach(P => { P.forEach((p, k) => { if (k) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath(); }); ctx.clip("evenodd"); });   // nor runs over a hole an earlier break left in it
      fillAll(ctx, W, g.fcol); ctx.restore();
      if (open) for (let j = 0; j < 1 + i % 2; j++) { const t = 3.5 - lead - 0.8 - j * 1.1; if (t > 0) crumb(ctx, W[0][0][0] + g.ux * h * (0.01 + 0.006 * j) * t, W[0][0][1] + h * (0.006 * t + 0.012 * t * t), h * (0.012 - 0.002 * j), i + j + t, g.col); }
    }
  }
  function toss(g, i, c, D, h) {   // the throw off him: D px down to the floor in T ticks (at least 8.5) under one gravity, 0.3 to 0.6 body widths out, away from him unless that lands past the cut
    const gv = 0.012 * h, T = Math.max(8.5, Math.sqrt(2 * Math.max(0, D) / gv) + 1), vy = (D - gv * T * T / 2) / T, X = (0.3 + 0.3 * (i * 0.618 % 1)) * g.bw;
    let dir = c[0] >= g.mid ? 1 : -1; if (dir > 0 && c[0] + X + 0.05 * h > g.lim) dir = -1;
    return { T, dir, x: t => dir * X * t / T, y: t => vy * t + gv / 2 * t * t };
  }
  const AIRC = ["#c45ae0", "#43174f"];   // in the air: the large face, the shaded face
  const landed = (u, c, k) => { const j = Math.floor(clamp(u / 2, 0, 3)); return j >= 3 ? c : j ? mixHex(AIRC[k], c, j / 3) : AIRC[k]; };   // u ticks on the floor: back to the infected fill in flat steps over 6 ticks
  function slab(ctx, i, a, g, floor, h, sd, mc, air) {   // a larger piece, a ticks (continuous) after its break: sags about the cut's lower end, falls turning, breaks into stones on the floor
    const pts = [].concat.apply([], g.polys), cen = mid(pts), e = (g.ends || [cen, cen]).slice().sort((p, q) => q[1] - p[1]), le = e[0];
    const bs = cen[0] >= le[0] ? 1 : -1, R = 2 + (i % 3) * 0.35, ang = 0.24 + 0.05 * (i % 2), C = g.thr && g.thr.floor === floor ? g.thr : null;   // the throw, kept with the piece per floor (chunkGeo rebuilds the piece on a resize)
    if (C && air !== undefined && air !== (a - R - C.th.T < 0)) return;
    const sag = t => { const k = clamp(t / R, 0, 1), j = clamp(t / 0.5, 0, 1); return p => { const q = turn(p, bs * ang * k * k, le); return [q[0] + g.ux * 0.008 * h * j, q[1] + Math.max(0, g.uy) * 0.008 * h * j + 0.008 * h * k * k]; }; };
    const S = sag(R), c4 = S(cen), posed = pts.map(S);
    const size = (Math.max.apply(null, pts.map(p => p[0])) - Math.min.apply(null, pts.map(p => p[0]))) / h, turns = clamp(0.2 / (size || 1), 1.2, 2.6);
    const spin = C ? C.spin : toss(g, i, c4, floor - Math.max.apply(null, posed.map(p => p[1])), h).dir * turns;
    const th = C ? C.th : toss(g, i, c4, floor - Math.max.apply(null, posed.map(p => turn(p, spin, c4)[1])), h), T = th.T, tl = T;
    if (!C) g.thr = { floor, spin, th };
    if (API.probeWant && !DRY && a - R < T) LF.air[i] = 1;
    const fall = t => { const spun = p => turn(S(p), spin * t / T, c4), up = Math.min(th.y(t), floor - Math.max.apply(null, pts.map(p => spun(p)[1]))); return p => { const q = spun(p); return [q[0] + th.x(t), q[1] + up]; }; };
    const t = a - R, u = t - tl;
    if (air !== undefined && air !== (u < 0)) return;
    const lump = (Ps) => {   // lit side left, shade side right
      const all = [].concat.apply([], Ps), xs = all.map(p => p[0]), x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs);
      fillAll(ctx, Ps, mc(landed(u, "#43174f", 0))); fillAll(ctx, Ps.map(P => half(P, -1, 0, -(x0 + 0.4 * (x1 - x0)))), mc(landed(u, "#200a28", 1)));
    };
    const down2 = P => P.map(p => [p[0], p[1] + sd]);
    if (u < 0) {
      const Tp = t < 0 ? sag(a) : fall(t);
      lump(g.polys.map(P => down2(P.map(Tp))));
    } else {
      const F = fall(tl), L = g.polys.map(P => P.map(F)), all = [].concat.apply([], L), xs = all.map(p => p[0]), x0 = Math.min.apply(null, xs), w = Math.max.apply(null, xs) - x0, n = 2 + (i >> 1) % 2, sl = i % 2 ? 0.35 : -0.35, ym = mid(all)[1];
      const v = clamp(u / 1.8, 0, 1), ez = v * (2 - v);
      for (let k = 0; k < n; k++) {
        const at = j => x0 + w * (j / n + (j === 1 ? 0.07 * (i % 3 - 1) : 0)) + sl * ym;
        const st = L.map(P => { if (k > 0) P = half(P, -1, -sl, -at(k)); if (k < n - 1 && P.length) P = half(P, 1, sl, at(k + 1)); return P; }).filter(P => P.length > 2);
        if (!st.length) continue;
        const sp = [].concat.apply([], st), c = mid(sp), dd = flat(sp, c), R2 = st.map(P => P.map(p => turn(p, dd * ez, c)));
        const dy = (floor - Math.max.apply(null, [].concat.apply([], R2).map(p => p[1]))) * ez - 4 * v * (1 - v) * h * (0.02 + 0.012 * ((i + k) % 3)), dx = (k - (n - 1) / 2) * h * 0.035 * ez;
        lump(R2.map(P => down2(P.map(p => [p[0] + dx, p[1] + dy]))));
      }
      if (!G.reduced && u < 3) {   // the dust: low dark wedges along the floor
        const m = 3 + i % 3, q = u / 3, cx = mid(all)[0];
        for (let j = 0; j < m; j++) { const dir = j % 2 ? 1 : -1, x = cx + dir * w * 0.3, len = h * (0.05 + 0.025 * ((i + j) % 3)) * (0.4 + 0.9 * q) + j * 0.01 * h, hh = h * (0.035 - 0.005 * j) * (1 - q); fillAll(ctx, [[[x, floor + sd], [x + dir * len, floor + sd - hh], [x + dir * len * 1.3, floor + sd]]], mc("#200a28")); }
        if (u < 2) G.shake = Math.max(G.shake, 0.2);
      }
    }
    if (t <= 0) return;
    for (let j = 0; j < 2 + (i + 1) % 3; j++) {   // crumbs leave with it and trail above
      const s = posed[(j * 3 + i) % posed.length], y = Math.min(floor, s[1] + (0.7 - 0.11 * j) * th.y(Math.min(t, 2.5 * T)));
      crumb(ctx, s[0] + (0.4 + 0.2 * j) * th.x(Math.min(t, T)), y - (y < floor ? 0 : h * 0.006) + sd, h * (0.014 - 0.002 * j), i + j + 2 * Math.min(t, T), mc(g.col));
    }
  }
  function flat(pts, cb) {   // the least turn about cb that lays the longest edge of the convex hull flat on the floor
    const q = pts.slice().sort((p, r) => p[0] - r[0] || p[1] - r[1]), cr = (o, p, r) => (p[0] - o[0]) * (r[1] - o[1]) - (p[1] - o[1]) * (r[0] - o[0]), hu = [];
    [q, q.slice().reverse()].forEach(L => { const s0 = hu.length; L.forEach(p => { while (hu.length >= s0 + 2 && cr(hu[hu.length - 2], hu[hu.length - 1], p) <= 0) hu.pop(); hu.push(p); }); hu.pop(); });
    let be = 0, bi = 0; hu.forEach((p, j) => { const n = hu[(j + 1) % hu.length], l = Math.hypot(n[0] - p[0], n[1] - p[1]); if (l > be) { be = l; bi = j; } });
    const e0 = hu[bi], e1 = hu[(bi + 1) % hu.length], ea = Math.atan2(e1[1] - e0[1], e1[0] - e0[0]), nz = d => Math.atan2(Math.sin(d), Math.cos(d));
    const ok = d => { const a0 = turn(e0, d, cb); return q.every(p => turn(p, d, cb)[1] <= a0[1] + 1e-6); };   // the whole piece above the edge: it lies on that edge, never on a tip
    let d1 = nz(-ea), d2 = nz(-ea + Math.PI); if (!ok(d1)) d1 = 9; if (!ok(d2)) d2 = 9; return Math.abs(d1) <= Math.abs(d2) ? d1 : d2;
  }
  function frags(ctx, i, a, g, cen, floor, h, sd, mc, air) {   // the loose stones CH row i's break throws besides its own piece (one for the first four breaks, else two); a: ticks since the break
    for (let j = 0; j < (CH[i][0] < 55 ? 1 : 2); j++) {
      const R = k => { const v = Math.sin((i * 101 + j * 47 + k) * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
      const t = G.reduced ? 100 : a - 1.5 * (j + 1); if (t < 0) continue;
      const C = g.fr && g.fr[j] && g.fr[j].floor === floor ? g.fr[j].th : null;   // this stone's throw, kept as slab keeps its own
      if (C && air !== undefined && air !== (!G.reduced && t < C.T)) continue;
      const P = [0, 1, 2, 3, 4].map(k => { const q = (k + 0.4 * R(k) - 0.2) * 2 * Math.PI / 5, r = 0.82 + 0.18 * R(k + 5); return [r * Math.cos(q), r * Math.sin(q)]; });
      const xs = P.map(p => p[0]), ys = P.map(p => p[1]), L = (0.055 + 0.03 * R(10)) * h, sx = L / (Math.max.apply(null, xs) - Math.min.apply(null, xs)), sy = L * (0.6 + 0.25 * R(11)) / (Math.max.apply(null, ys) - Math.min.apply(null, ys));
      P.forEach(p => { p[0] *= sx; p[1] *= sy; });
      let e = 0, el = 0; P.forEach((p, k) => { const n = P[(k + 1) % 5], l = Math.hypot(n[0] - p[0], n[1] - p[1]); if (l > el) { el = l; e = k; } });
      const p0 = P[e], p1 = P[(e + 1) % 5], af = Math.PI / 2 - Math.atan2(p0[0] - p1[0], p1[1] - p0[1]);   // the angle it lands at: its longest side flat on the floor
      const turn = an => { const co = Math.cos(an), si = Math.sin(an); return P.map(p => [p[0] * co - p[1] * si, p[0] * si + p[1] * co]); }, low = Q => Q.reduce((m, p) => Math.max(m, p[1]), -1e9);
      const th = C || toss(g, 1 + Math.floor(R(12) * 997), cen, floor - cen[1] - low(turn(af)), h), flies = !G.reduced && t < th.T;
      if (!C) (g.fr = g.fr || [])[j] = { floor, th };
      if (air !== undefined && air !== flies) continue;
      const u = G.reduced ? 100 : t - th.T, tf = Math.min(t, th.T), Q = turn(af + th.dir * (0.12 + 0.18 * R(13)) * (tf - th.T));
      let X = th.x(th.T) * (0.6 + 0.9 * R(14)); if (th.dir > 0) X = Math.min(X, Math.max(0, g.lim - 0.05 * h - cen[0]));
      const x = cen[0] + X * tf / th.T, y = flies ? Math.min(cen[1] + th.y(t), floor - low(Q)) : floor - low(Q), W = Q.map(p => [x + p[0], y + p[1] + sd]);
      fillAll(ctx, [W], mc(landed(u, "#43174f", 0))); fillAll(ctx, [half(W, -1, 0, -x)], mc(landed(u, "#200a28", 1)));
    }
  }
  const CHIPS = [[204, 0.3, 0.03], [209, 0.75, 0.045], [219, 0.5, 0.037]];   // the chips his bite knocks off the near forearm: [output tick, share of the bone from the elbow, longest side in h]
  const CHS = {}; let SHC = null;
  function chipArm(gx, gy, h) {   // the dry shed stops here: the bone's point in the pose about to be drawn
    const a = GenVoidForms.rexVoidAnchors(0, 0, h, VGP, ANC), e = a.elbowF, w = a.wristF;
    SHC.p = [gx - a.grip.x + mix(e.x, w.x, SHC.u), gy - a.grip.y + mix(e.y, w.y, SHC.u)]; VGP.adj = undefined;
  }
  function chipFrom(h) {   // each chip's start: the shed drawn dry (to a 1x1 canvas) at its tick; cached per frame size
    const key = G.W + "|" + G.H + "|" + h; if (CHS[key]) return CHS[key];
    OFFC = OFFC || document.createElement("canvas").getContext("2d");
    const sv = G.shake, pt = PT, im = IMP, vg = Object.assign({}, VGP); IMP = 1;   // IMP: the dry frames leave the cut as it is
    const dry = DRY; let r; DRY = null;   // the shed is measured as it plays, also when a dry run asks first
    try { r = CHIPS.map(c => { SHC = { u: c[1], p: null }; burst(OFFC, c[0] / 12 + 1e-4); return SHC.p; }); } finally { DRY = dry; }
    SHC = null; IMP = im; PT = pt; G.shake = sv; Object.assign(VGP, vg);
    return (CHS[key] = r);
  }
  function chips(ctx, h, floor, sink, melt, air) {   // sink, melt, air: as in debris
    if (G.reduced || SHC) return;
    const from = chipFrom(h), mc = c => melt > 0 ? mixHex(c, "#c9581f", Math.min(0.92, melt)) : c, sd = sink * 0.1 * h;
    CHIPS.forEach((c, j) => {
      const t = G.secs("burst") * 12 - c[0]; if (t < 0) return;
      const R = k => { const v = Math.sin((j * 47 + k) * 12.9898 + 7.7) * 43758.5453; return v - Math.floor(v); };
      const P = [0, 1, 2, 3, 4].map(k => { const q = (k + 0.4 * R(k) - 0.2) * 2 * Math.PI / 5, r = 0.82 + 0.18 * R(k + 5); return [r * Math.cos(q), r * Math.sin(q) * (0.6 + 0.25 * R(11))]; });
      let e = 0, el = 0; P.forEach((p, k) => { const n = P[(k + 1) % 5], l = Math.hypot(n[0] - p[0], n[1] - p[1]); if (l > el) { el = l; e = k; } });
      P.forEach(p => { p[0] *= c[2] * h / el; p[1] *= c[2] * h / el; });
      const p0 = P[e], p1 = P[(e + 1) % 5], af = Math.PI / 2 - Math.atan2(p0[0] - p1[0], p1[1] - p0[1]);   // it lands with its longest side flat
      const turned = an => P.map(p => turn(p, an, [0, 0])), low = Q => Q.reduce((m, p) => Math.max(m, p[1]), -1e9), cen = from[j];
      const th = toss({ bw: 0.45 * h, mid: Infinity, lim: 0 }, j, cen, floor - cen[1] - low(turned(af)), h), flies = t < th.T;   // mid at infinity: always thrown west
      if (air !== undefined && air !== flies) return;
      const tf = Math.min(t, th.T), Q = turned(af + th.dir * (0.2 + 0.1 * R(13)) * (tf - th.T)), x = cen[0] + th.x(tf), y = flies ? Math.min(cen[1] + th.y(t), floor - low(Q)) : floor - low(Q), W = Q.map(p => [x + p[0], y + p[1] + sd]);
      fillAll(ctx, [W], mc(landed(t - th.T, "#43174f", 0))); fillAll(ctx, [half(W, -1, 0, -x)], mc(landed(t - th.T, "#200a28", 1)));
    });
  }
  function debris(ctx, kq, floor, h, sink, melt, air) {   // every chunk broken by tick kq, on the continuous output clock; sink 0..1 into the floor, melt: the seamMix; air: true only those falling, false only those on the floor, undefined all
    for (let i = 0; i < CH.length; i++) {
      let a = kq - CH[i][0]; if (a < 0) continue;
      if (!G.reduced) a = Math.max(0, G.secs("burst") * 12 - outAt(CH[i]));   // the duel's held drawings never stop a piece in the air
      const g =chunkGeo(G.W, G.H, h, i), PS = g.polys; if (!PS.length) continue;
      const pts = [].concat.apply([], PS), np = pts.length, cen = [pts.reduce((s, p) => s + p[0], 0) / np, pts.reduce((s, p) => s + p[1], 0) / np], ux = g.ux, uy = g.uy, id = p => p;
      const rot = (p, an, o) => { const c = Math.cos(an), s = Math.sin(an); return [o[0] + (p[0] - o[0]) * c - (p[1] - o[1]) * s, o[1] + (p[0] - o[0]) * s + (p[1] - o[1]) * c]; };
      const low = T => pts.reduce((m, p) => Math.max(m, T(p)[1]), -1e9);
      const hs = (g.ends || [cen, cen]).slice().sort((p, q) => p[1] - q[1])[0], sg = (-(cen[1] - hs[1]) * ux + (cen[0] - hs[0]) * uy) >= 0 ? 1 : -1;   // the hinge: the break line's end higher on screen; sg: the way the piece turns away from the body
      const T4 = [0.3, 0.65, 1.0].map((an, k) => { const sl = [0.004, 0.012, 0.024][k] * h; return p => { const q = rot(p, sg * an, hs); return [q[0] + ux * sl, q[1] + uy * sl]; }; });
      frags(ctx, i, a, g, cen, floor, h, sink * 0.1 * h, c => melt > 0 ? mixHex(c, "#c9581f", Math.min(0.92, melt)) : c, air);
      if (CH[i][3]) { slab(ctx, i, G.reduced ? 100 : a, g, floor, h, sink * 0.1 * h, c => melt > 0 ? mixHex(c, "#c9581f", Math.min(0.92, melt)) : c, air); continue; }
      const H1 = T4[2], F = 4, C = !G.reduced && g.thr && g.thr.floor === floor ? g.thr.th : null;
      if (C && air !== undefined && air !== (a < F + C.T)) continue;
      const ground = (T, ly) => { const dy = floor - low(T) - ly; return p => { const q = T(p); return [q[0], q[1] + dy]; }; };
      const c4 = H1(cen), spun = t => p => rot(H1(p), sg * 0.35 * t, c4);
      let th = null, tc = 0;
      if (C) { th = C; tc = C.T; } else if (!G.reduced) { th = toss(g, i, c4, floor - low(H1), h); th = toss(g, i, c4, floor - low(spun(th.T)), h); tc = th.T; g.thr = { floor, th }; }
      const Tf = t => { const R = spun(t), up = Math.min(th.y(t), floor - low(R)); return p => { const q = R(p); return [q[0] + th.x(t), q[1] + up]; }; };   // the throw from the last hinge pose, turning 0.35 rad per tick
      if (API.probeWant && !DRY && a < F + tc) LF.air[i] = 1;
      if (air !== undefined && air !== (!G.reduced && a < F + tc)) continue;
      const Ti = G.reduced ? id : ground(Tf(tc), 0), cI = Ti(cen), rest =(Tb, cb) => {   // rest: the longest edge of the convex hull flat on the floor, by the least turn
        const q = pts.map(Tb).sort((p, r) => p[0] - r[0] || p[1] - r[1]), cr = (o, p, r) => (p[0] - o[0]) * (r[1] - o[1]) - (p[1] - o[1]) * (r[0] - o[0]), hu = [];
        [q, q.slice().reverse()].forEach(L => { const s0 = hu.length; L.forEach(p => { while (hu.length >= s0 + 2 && cr(hu[hu.length - 2], hu[hu.length - 1], p) <= 0) hu.pop(); hu.push(p); }); hu.pop(); });
        let be = 0, bi = 0; hu.forEach((p, j) => { const n = hu[(j + 1) % hu.length], l = Math.hypot(n[0] - p[0], n[1] - p[1]); if (l > be) { be = l; bi = j; } });
        const e0 = hu[bi], e1 = hu[(bi + 1) % hu.length], ea = Math.atan2(e1[1] - e0[1], e1[0] - e0[0]), nz = d => Math.atan2(Math.sin(d), Math.cos(d));
        const ok = d => { const a0 = rot(e0, d, cb); return q.every(p => rot(p, d, cb)[1] <= a0[1] + 1e-6); };   // the whole piece above the edge: it lies on that edge, never on a tip
        let d1 = nz(-ea), d2 = nz(-ea + Math.PI); if (!ok(d1)) d1 = 9; if (!ok(d2)) d2 = 9; return Math.abs(d1) <= Math.abs(d2) ? d1 : d2; };
      const fillP = (Ps, c, T, dy) => { ctx.fillStyle = c; Ps.forEach(P => { ctx.beginPath(); P.forEach((p, j) => { const q = T(p); if (j) ctx.lineTo(q[0], q[1] + dy); else ctx.moveTo(q[0], q[1] + dy); }); ctx.closePath(); ctx.fill(); }); };
      const mc = c => melt > 0 ? mixHex(c, "#c9581f", Math.min(0.92, melt)) : c, sd = sink * 0.1 * h;
      let T;
      if (G.reduced) { const dd = rest(id, cen); T = ground(p => rot(p, dd, cen), 0); }   // reduced motion: on the floor from the break tick
      else if (a < F) { const K = [[0, 0, 0], [0, 0, 2.5], [0.3, 0.004 * h, 0], [0.65, 0.012 * h, 0], [1, 0.024 * h, 0]], k = Math.floor(a), [an, sl, px] = K[k].map((v, j) => mix(v, K[k + 1][j], a - k)); T = p => { const q = rot(p, sg * an, hs); return [q[0] + ux * (sl + px), q[1] + uy * (sl + px)]; }; }
      else if (a - F < tc) T = Tf(a - F);
      else { const s = a - F - tc, dd = rest(Ti, cI), k = clamp((s - 0.5) / 2, 0, 1); T = ground(p => rot(Ti(p), dd * k, cI), 0.03 * h * Math.sin(Math.PI * clamp(s / 1.5, 0, 1))); }
      const flies = !G.reduced && a < F + tc, on = G.reduced ? 100 : a - F - tc, xs0 = pts.map(p => T(p)[0]), xm = Math.min.apply(null, xs0) + 0.4 * (Math.max.apply(null, xs0) - Math.min.apply(null, xs0));
      fillP(PS, mc(landed(on, g.col, 0)), T, sd);
      if (flies || on < 6) fillAll(ctx, PS.map(P => half(P.map(p => { const q = T(p); return [q[0], q[1] + sd]; }), -1, 0, -xm)), mc(landed(on, g.col, 1)));
      if (!G.reduced && a >= F + tc) {   // impact: one or two splinters jump out sideways over 2 ticks and lie beside the piece
        const u = clamp(a - F - tc, 0, 2), dd = rest(Ti, cI), Tr = p => rot(Ti(p), dd, cI), xs = pts.map(p => Tr(p)[0]), x0 = (Math.min.apply(null, xs) + Math.max.apply(null, xs)) / 2, hw = (Math.max.apply(null, xs) - Math.min.apply(null, xs)) / 2;
        const ar = pts.length ? Math.abs(PS.reduce((s, P) => s + P.reduce((z, p, j) => { const n = P[(j + 1) % P.length]; return z + p[0] * n[1] - n[0] * p[1]; }, 0) / 2, 0)) : 1, L = Math.sqrt(ar / 1.2), fl = floor + sd;
        for (let k = 0; k < 1 + i % 2; k++) {
          const dir = k === 0 ? -1 : k === 1 ? 1 : (i % 2 ? 1 : -1), xe = x0 + dir * (hw + L * [0.5, 0.5, 1.4][k]), fr = mix(0.45, 1, u / 2), x = cI[0] + (xe - cI[0]) * fr, yb = fl - 0.05 * h * (1 - u / 2) * (1 - u / 2);
          const A = [x, yb], B = [x + dir * L, yb], C = [x, yb - 0.8 * L];
          fillP([[A, B, C]], mc(k === 1 ? "#200a28" : g.col), id, 0);
        }
      }
    }
  }

  function fly(d, out) {   // where Obrokxus is, from the fist that opens at 0.8: one rippling arc out of Rex's reach to the catch point, where he hangs while Rex winds up and leaps
    const W = G.W, H = G.H, q = Math.min(Math.max(hold(d), TM.open), TM.wind), u = (q - TM.open) / (TM.wind - TM.open);   // before the open he hangs where the burst left him
    out.x = mix(ST.x, CATCH.x, u) * W; out.y = (mix(ST.y, CATCH.y, u) - 0.08 * Math.sin(Math.PI * u)) * H + 0.02 * H * Math.sin(Math.PI * u) * Math.sin(u * 15);
    return out;
  }
  const FP = { x: 0, y: 0 }, FQ = { x: 0, y: 0 }, CZ = { k: VKF, pose: "crawl", face: 1, fist: 1, venom: 0.9, crack: 1, cool: 0, venomA: 1 };
  const RC = { k: VKF, pose: "recoil", face: -1 }, RO = { k: VKF, pose: "crawl", face: 1 };

  const DL = { W: 0, H: 0, h: 0, Fs: 0, F1: 0, y0: 0, yL: 0, sitCl: 0, hP: 0, cPull: 0, cP: 0, hB0: 0, hB1: 0, cL1: 0, hvx: 0, hvy: 0, wP: 0, dK: [0, 0, 0, 0, 0, 0] };   // duel's layout values that change only with the frame size and Rex's height (the same key as CHG.key); the pose, time and venom never enter
  const DBG = { duel: null, drop: null };   // debug records, overwritten each frame by duel() and drop()
  const MK = [1, 1, 1, 1, 1, 0.8], FK = [1, 1.1, 1.2, 1.35, 1.55, 1.8], nk = 6, sFK = 8.0;
  function duel(ctx, d, fresh) {   // fresh: this output tick is the first to draw at d
    const W = G.W, H = G.H, red = G.reduced, g = wombG(), tx = tearX(g);
    const L = landing(g), h = L.h, z1 = cam().z1;
    if (!red && !DRY) for (let i = 0, kq = Math.round(hold(d) * 12); i < CH.length; i++) if (CH[i][0] <= kq) chunkGeo(W, H, h, i);   // new chips are measured here, before this frame sets DU and PV: the dry run writes both, so run later (from debris) it drew one frame with only that chip cut
    const glow0 = red ? 0.2 : clamp(1 - 0.8 * ((G.zoomDraw || G.zoom || 1) - 1) / Math.max(0.001, z1 - 1), 0.2, 1);   // near 1 wide, about 0.2 close
    if (!IMP) bigTear(ctx, g, tx, 1, red ? 0 : Math.min(clamp((d - TM.fall) / 0.4, 0, 1), clamp((TM.seat + 0.4 - d) / 0.4, 0, 1)), mix(330 / 900 * H, 0.8 * H, clamp((d - TM.carry) / (TM.fall - TM.carry), 0, 1)), undefined, tick(red ? TM.seat + 2.6 : hold(d)) >= VST[1] ? TEAR_LIT : undefined);   // the cut opens as wide as his chest at the floor while he is dragged in, eased back as he settles; lighter inside from the walk plant that first puts him over it
    if (!red && IMP !== 2) rubble(ctx, 1e3);
    const q = red ? TM.seat + 2.6 : hold(d), sc = OBS * h, tk = red ? 0 : G.t;
    const qc = red || DRY ? q : Math.max(q, Math.min(TM.pin, G.secs("burst") - TL));   // the same time without the steps, up to the pin (until there every drawing lands on its own tick); q itself after it, in the dry run and in reduced motion
    if (!red) for (const t of [TM.open, TM.step1, TM.step2]) if (d >= t && d - t < 0.25) G.shake = Math.max(G.shake, 0.35);   // each step lands with a jolt
    if (!red && d >= TM.pin && d < TM.pin + 0.25) G.shake = Math.max(G.shake, 0.7);                                            // the pin: the fist comes down
    if (!red && d >= 97 / 12 && d < 97 / 12 + 0.25) G.shake = Math.max(G.shake, 0.6);   // the knee gives
    if (!red && d >= 104 / 12 && d < 104 / 12 + 0.4) G.shake = Math.max(G.shake, 1.0);   // he settles into the ball
    const vq = tick(q), vAt = m => 0.25 + (0.65 / 7) * [47, 53, 59, 65, 73, 80, 88].reduce((a, t) => a + (m < t ? 0 : Math.min(1, (2 * Math.floor((m - t) / 2) + 2) / 6)), 0), ven = vAt(vq);   // the infection: arm and shoulder from the shed (0.25), then each footstep plant starts a spread of one step in three held values (thirds, on twos, whole 4 ticks on) to 0.9 by tick 94 (local duel ticks; output ticks 280 to 351 are source ticks 270 to 311 through SRC, less the duel start 223)
    let wig = red || q >= 103 / 12 - 0.04 ? 0 : qc * 12 * 1.7;   // the tail goes still once he lies on it
    if (!red && !DRY) { const n = tick(G.secs("burst")); if (n >= 277 && n <= 292) wig = (srcC(G.secs("burst")) - TL) * 12 * 1.7 + (n < 278 ? 0 : (2 * Math.PI - 5.1) * Math.max(0, 1 - (G.secs("burst") * 12 - 278) / 14)); }   // from the lift to the walk it lashes on the continuous clock
    const spine = (hx, hy, dir, len) => { for (let i = 0; i < 16; i++) { const t = i / 15; TP[i * 2] = hx - dir * (1 - t) * len; TP[i * 2 + 1] = hy + 0.1 * len * Math.sin(Math.PI * t) * Math.sin(wig + t * 6); } };
    const rx = L.x - 0.05 * W + 0.2 * W + 0.17 * h, ry = L.y;   // Fs: the floor he stands on; F1: the floor he crashes onto
    const sit = o => vsit(h, o);
    const rel = (p1, p2, m, k, f) => { RO.pose = p1; RO.pose2 = p2; RO.mix = m; RO.rot = DU.rot; RO.face = f || 1; RO.raise = 1; return GenVoidForms.rexVoidAnchors(0, 0, h, RO, AE)[k].x; };   // an anchor's x from the origin, in a pose or a blend
    if (DL.W !== W || DL.H !== H || DL.h !== h) {   // a new frame size: the layout values again
      DL.W = W; DL.H = H; DL.h = h; DL.Fs = L.y + vsit(h, RC); DL.F1 = 0.87 * H;
      DL.y0 = DL.Fs - sit({ k: VKF, pose: "leap", face: -1 }); DL.yL = DL.F1 - sit({ k: VKF, pose: "prone", face: -1 }); DL.sitCl = sit({ k: VKF, pose: "clutch", face: -1 });
      DL.hP = rel("crawlPlant", undefined, 0, "handB"); DL.cPull = rel("crawlPull", "crawlPlant", 1 - MK[nk - 1], "collar"); DL.cP = rel("prone", undefined, 0, "collar");
      for (let k = 0; k < nk; k++) DL.dK[k] = DL.hP - rel("crawlPlant", "crawlPull", MK[k], "handB");
      let wP = 1e9; for (const l of GenVoidForms.rexVoidPolys({ k: VKF, pose: "prone", face: -1, rot: true, raise: 1 }).polys) for (const p of l[1]) wP = Math.min(wP, p[0]); DL.wP = wP * h * VKF / 1000;   // prone's west-most point from its origin (face -1)
      DL.hB0 = rel("prone", "lowCurl", 0, "handB", -1); DL.hB1 = rel("prone", "lowCurl", 1, "handB", -1); DL.cL1 = rel("prone", "lowCurl", 1, "collar", -1);
      const hv = GenVoidForms.rexVoidAnchors(0, 0, h, { k: VKF, pose: "leap", face: -1 }, AR).handF; DL.hvx = hv.x; DL.hvy = hv.y;   // the hand's offset from the origin; the origin itself moves with the drag
    }
    const Fs = DL.Fs, F1 = DL.F1;
    DU.chunks = DRY || CH.filter(c => c[0] <= Math.round(q * 12)).map(chunkOf); DU.venom = ven; { const cr = t => vq >= t - 5 && vq < t ? (vq - t + 6) / 6 : 0; DU.venCr = { farShoulder: cr(65), farUpper: cr(67), farFore: vq >= 67 && vq < 69 ? (vq - 66) / 3 : 0 }; }   // the head's, the last green arm's and its forearm's takeover creeps over the ticks before their level step (65, 67, 69; the forearm starts once the upper arm is whole)
    DU.venRest = venRest(Math.round(TL * 12) + vq); DU.venAt = lv => { let c = 0; while (c < 30 && vAt(vq - c) >= lv) c++; return c >= 30 ? 99 : c - 1; }; DU.crack = 1; DU.fist = q >= TM.fall ? 1 : 0; DU.raise = 1; DU.face = -1; DU.cool = 0; DU.pose2 = undefined; DU.mix = 0; DU.rot = true; DU.adj = undefined; delete DU.warm;
    /* the drag's plan, from the cut back: the last pull ends with his collar at the cut where drop expects it; each pull moves the origin by what the fixed hand allows */
    const tl = LV.kx * tx + LV.ex;
    const hP = DL.hP, xEnd = tl + 0.02 * h - DL.cPull;
    let xs = xEnd; for (let k = 0; k < nk; k++) xs -= DL.dK[k];
    const cP = DL.cP, xL = xs;   // xL: where the drag starts (east-facing prone origin); xl: the same collar when he lies facing west
    const tT = TM.fall - TM.leap, PN = { x: 0, y: 0 }, HP = { x: 0, y: 0 }, PV = { x: 0, y: 0 };   // the pounce's flight (leap to fall); PN: where the fist pins him; HP: the hip's x at the start of the coil
    const hip0 = rx + rel("kneel", undefined, 0, "waist", -1);
    let xl = hip0 - 0.35 * h - rel("prone", undefined, 0, "waist", -1);   // where he lies at 5.05: the pounce carries his hip 0.35 h west (lowCurl's hip is prone's); prone's reaching hands then pass the left edge by about 0.1 W (0.04 * W - DL.wP would keep them in, but leaves no travel)
    let cx = xl + rel("prone", undefined, 0, "collar", -1);    // the collar's x from the landing to the lie
    PN.x = xl - 0.1 * h; PN.y = Fs - 0.03 * h;   // the fist 0.1 h west of his collar
    if (PN.x < 0.06 * W) { PN.x = 0.06 * W; xl = PN.x + 0.1 * h; cx = xl + rel("prone", undefined, 0, "collar", -1); }
    CATCH.x = PN.x / W; CATCH.y = PN.y / H;
    DU.face = -1;
    delete DU.jj; delete DU.reach; delete DU.adjA;   // before any sit(DU): last frame's reach arm, aimed down at the pin, would count as his lowest stone and lift the whole body off the floor
    const hk = qc * 12, hv = hk > 18 && hk < 31 ? Math.sin(Math.PI * (hk - 18) / 13) : 0;   // the long hold's living motion: 0 at its start and end poses
    let ax, ay, ob = false, dirf = -1, th = 0, sx = 1;   // th: his pitch about the hip PV (canvas rotate, + = nose up, he faces west); the arm is solved against it and Obrokxus is drawn outside it
    const coilP = (m) => { DU.pose = "kneel"; DU.pose2 = "coil"; DU.mix = m; };
    const an = (p1, p2, m, k) => { RO.pose = p1; RO.pose2 = p2; RO.mix = m; RO.rot = true; RO.face = 1; RO.raise = 1; const a = GenVoidForms.rexVoidAnchors(0, 0, h, RO, AE)[k]; return { x: a.x, y: a.y }; };
    const walkAdj = (kq, sm) => {   // the poison in his pose: n plants taken so far; for 5 ticks from the newest plant (t 0-1 a hard jerk, t 2-4 a tremble of the part just taken that dies on tick 4); the marks ease out over k91-94 so the fold starts from the unmarked pose; sm (the keys of the blended walk): the trunk and hip come in over several ticks
          const n = VST.filter(t => kq >= t).length, t = n > 0 ? kq - VST[n - 1] : 9, hd = t <= 4, jerk = hd && t <= 1, tr = t === 2 ? 1 : t === 3 ? -0.5 : 0, w = clamp((94 - kq) / 4, 0, 1);
          let hun = (n > 0 ? 5 * (n - 1) : 0) * Math.PI / 180 + (hd && n <= 2 ? (jerk ? 18 - 5 * (n - 1) : 4 * tr) : 0) * Math.PI / 180;
          let sag = 0.01 * Math.max(0, n - 2);   // from plant 3 his hips sink more with each plant
          let dip = hd && n === 3 ? (jerk ? 0.08 : 0.015 * tr) : 0;
          const dead = n >= 4, stiff = n >= 5;
          let arm = (n === 4 && hd ? (jerk ? 35 : t === 2 ? 14 : 6) : 8) * Math.PI / 180;
          let drop = n === 4 && jerk ? 0.05 : 0.025, wd = 1, ws = 1, hitch = null, newest = 0;   // the far shoulder's drop, the dead arm's weight, the stiff leg's weight and (sm) its hip hitch and newest plant's hit
          if (sm) {   // every plant adds its own share: a hit curve E and a ramp R, plus tired breathing; the dip goes in with the sag so no bone stretches
            const E = i => [0, 0.55, 1, 0.82, 0.60, 0.40, 0.24, 0.12, 0.04][kq - VST[i]] || 0, R = i => { const s = kq - VST[i]; return s < 0 ? 0 : s >= 4 ? 1 : [0, 0.30, 0.70, 0.93][s]; };
            const br = Math.sin(2 * Math.PI * kq / 13), sum = a => VST.reduce((q, v, i) => i >= a ? q + R(i) : q, 0);
            hun = (5 * sum(1) + 18 * E(0) + 13 * E(1) + (0.4 + 0.12 * n) * br) * Math.PI / 180;
            sag = 0.01 * sum(2) + 0.002 * br + 0.08 * E(2); dip = 0;
            const td = kq - VST[3];   // the far arm: thrown back, a slow start down, fastest near the bottom, a little past its rest place, then swaying with his breath
            wd = [0, 0.6][td] ?? 1;
            arm = (td >= 10 ? 8 + 0.8 * Math.sin(2 * Math.PI * kq / 13 + 1) : [8, 33, 35, 33, 27, 18, 9, 4.5, 6.5, 8][td] || 8) * Math.PI / 180;
            drop = 0.025 * R(3) + 0.025 * E(3); ws = R(4); newest = E(n - 1);
            hitch = swing => 0.02 * VST.reduce((q, v, i) => i >= 4 ? q + (i - 1) * E(i) : q, 0) + (swing ? 0.015 * (n - 5 + R(n - 1)) : 0);
          }
          return J => {
            const O = {}, up = ["chest", "waist", "collar", "capB", "capF", "upB", "upF", "foreB", "foreF"];
            Object.keys(J).forEach(k => { O[k] = J[k].slice(); });
            const mv = (k, dx, dy) => { J[k] = J[k].map((v, i) => v + (i % 2 ? dy : dx)); }, rotP = (k, px, py, a) => { const c = Math.cos(a), s = Math.sin(a); J[k] = J[k].map((v, i, r) => { const x = r[i - i % 2] - px, y = r[i - i % 2 + 1] - py; return i % 2 ? py + x * s + y * c : px + x * c - y * s; }); };
            if (dip) {   // plant 3: the near knee buckles and the hip dips
              up.forEach(k => mv(k, 0, dip)); J.legF[1] += dip; J.legB[1] += dip; J.legF[2] += 2 * dip; J.legF[3] += 0.5 * dip;
            }
            if (sag) {   // the hips drop, the ankles stay, each knee bends out on the side it was on
              up.forEach(k => mv(k, 0, sag));
              [J.legF, J.legB].forEach(L => {
                const l1 = Math.hypot(L[2] - L[0], L[3] - L[1]), l2 = Math.hypot(L[4] - L[2], L[5] - L[3]), sd = (L[4] - L[0]) * (L[3] - L[1]) - (L[5] - L[1]) * (L[2] - L[0]) >= 0 ? 1 : -1;
                L[1] += sag;
                const dx = L[4] - L[0], dy = L[5] - L[1], D = Math.hypot(dx, dy) || 1, ca = clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1), sa = sd * Math.sqrt(1 - ca * ca);
                L[2] = L[0] + l1 * (ca * dx - sa * dy) / D; L[3] = L[1] + l1 * (ca * dy + sa * dx) / D;
              });
            }
            if (dead) {   // plant 4 on: the far shoulder drops; the arm is thrown down and back in the flinch, then hangs dead a little behind the body
              const own = [J.upB.slice(), J.foreB.slice()];
              mv("capB", 0, drop); J.upB[1] += drop;
              const sx = J.upB[0], sy = J.upB[1], l1 = Math.hypot(O.upB[4] - O.upB[0], O.upB[5] - O.upB[1]), l2 = Math.hypot(O.foreB[4] - O.foreB[0], O.foreB[5] - O.foreB[1]);
              if (wd < 1) {   // on the way there: each bone turns about its root (the short way) and its length is mixed, so none shortens
                const turn = (P, x, y, l) => [2, 4].reduce((q, i) => { const dx = P[i] - P[0], dy = P[i + 1] - P[1], p = Math.atan2(dy, dx), d = Math.PI / 2 + arm - p, a = p + Math.atan2(Math.sin(d), Math.cos(d)) * wd, r = Math.hypot(dx, dy), len = r + (l * i / 4 - r) * wd; return q.concat(x + len * Math.cos(a), y + len * Math.sin(a)); }, [x, y]);
                J.upB = turn(own[0], sx, sy, l1); J.foreB = turn(own[1], J.upB[4], J.upB[5], l2);
              } else {
                J.upB = [sx, sy, sx, sy + l1 / 2, sx, sy + l1]; J.foreB = [sx, sy + l1, sx, sy + l1 + l2 / 2, sx, sy + l1 + l2];
                rotP("upB", sx, sy, arm); rotP("foreB", sx, sy, arm);
              }
            }
            if (stiff) {   // plant 5 on: the far leg swings stiff; the knee locks, and the hip hitches on the plant and on every step that leg swings (a limp)
              const swing = J.legB[5] < Math.max(J.legB[5], J.legF[5]) - 0.01;
              if (hitch) J.legB[1] -= hitch(swing) * ws; else if (hd) J.legB[1] -= jerk ? 0.02 * (n - 2) : 0.015 * tr; else if (swing) J.legB[1] -= 0.015 * (n - 4);
              const f = hitch ? (0.85 + 0.15 * newest) * ws : jerk ? 1 : 0.85, L = J.legB;
              L[2] += ((L[0] + L[4]) / 2 - L[2]) * f; L[3] += ((L[1] + L[5]) / 2 - L[3]) * f;
            }
            if (hun) { const px = J.waist[4], py = J.waist[5]; up.forEach(k => rotP(k, px, py, hun)); }   // the torso hunches forward about the hip
            Object.keys(J).forEach(k => { J[k] = J[k].map((v, i) => O[k][i] + (v - O[k][i]) * w); });
          };
    };
    const FD = [[95, "wDown", "wBuckle", 0.5, -0.16], [96, "wBuckle", undefined, 0, -0.12], [97, "wBuckle", "vBall", 0.2, -0.08], [98, "wBuckle", "vBall", 0.4, -0.05], [99, "vTuck", undefined, 0, -0.05], [100, "wBuckle", "vBall", 0.7, 0], [101, "wBuckle", "vBall", 0.8, 0], [102, "wBuckle", "vBall", 0.9, 0], [103, "vBall", undefined, 0, 0]];
    const pinX = () => {   // the planted ankle of the last step stays where it is
      const cw = DL.walk[49], cs0 = Math.cos(cw.t), sn0 = Math.sin(cw.t), fa = an("wHug", cw.p2, cw.wt, "footF"), wa0 = an("wHug", cw.p2, cw.wt, "waist");
      return cw.ax + wa0.x + (fa.x - wa0.x) * cs0 - (fa.y - wa0.y) * sn0;
    };
    const keyVec = (K, J, th, x, y) => {   // a key's pose as angles and lengths, each angle the short way on from K's last key
      const v = [th, x, y];
      Object.keys(J).forEach(k => { const r = J[k]; v.push(r[0], r[1]); for (let i = 2; i < r.length; i += 2) { const dx = r[i] - r[i - 2], dy = r[i + 1] - r[i - 1]; let an = Math.atan2(dy, dx); const q = K.length && K[K.length - 1].v[v.length]; if (K.length) an = q + Math.atan2(Math.sin(an - q), Math.cos(an - q)); v.push(an, Math.hypot(dx, dy)); } });
      return v;
    };
    const keyTan = K => {   // each key's tangent: one-sided at the two ends, none where the value turns back
      const N = K.length;
      K.forEach((k, j) => { k.m = k.v.map((x, i) => {
        if (!j || j === N - 1) { const o = K[j ? j - 1 : 1]; return (o.v[i] - x) / (o.n - k.n); }
        const a = K[j - 1], b = K[j + 1], h0 = k.n - a.n, h1 = b.n - k.n, d0 = (x - a.v[i]) / h0, d1 = (b.v[i] - x) / h1;
        return d0 * d1 <= 0 ? 0 : 3 * (h0 + h1) / ((2 * h1 + h0) / d0 + (h1 + 2 * h0) / d1); }); });
    };
    const keyRead = (K, u) => {   // the pose between the keys round u
      let j = 0; while (j < K.length - 2 && u >= K[j + 1].n) j++;
      const a = K[j], b = K[j + 1], H1 = b.n - a.n, t = (u - a.n) / H1, t2 = t * t, t3 = t2 * t;
      const v = a.v.map((x, i) => (2 * t3 - 3 * t2 + 1) * x + (t3 - 2 * t2 + t) * H1 * a.m[i] + (3 * t2 - 2 * t3) * b.v[i] + (t3 - t2) * H1 * b.m[i]);
      const J = {}; let i = 3;
      Object.keys(a.J).forEach(k => { const r = J[k] = [v[i++], v[i++]]; for (let p = 2; p < a.J[k].length; p += 2) { const an = v[i++], ln = v[i++]; r.push(r[p - 2] + Math.cos(an) * ln, r[p - 1] + Math.sin(an) * ln); } });
      [["foreB", "upB"], ["foreF", "upF"], ["footB", "legB"], ["footF", "legF"]].forEach(q => {   // a row that hangs on another's end stays there
        const c = q[0], o = q[1], off = d => mix(a.J[c][d] - a.J[o][4 + d], b.J[c][d] - b.J[o][4 + d], t), dx = J[o][4] + off(0) - J[c][0], dy = J[o][5] + off(1) - J[c][1];
        J[c] = J[c].map((x, n) => x + (n % 2 ? dy : dx));
      });
      return { a, b, t, v, J };
    };
    /* between the walk's drawings (output ticks): every source cell's first tick is a key (a repeated wPass is one). The hip travels on its own curve, the feet are fixed points on the floor, the legs are solved between them */
    const walkKeys = () => {
      if (DL.kk === DL.wk) return DL.keys;
      const D = Math.round(TL * 12), K = [];
      for (let c = 44; c <= 94; c++) {
        const n = SRC.indexOf(D + c), w = c > 44 ? DL.walk[c - 45] : null, pw = c > 45 ? DL.walk[c - 46] : null;
        if (n < 0 || (w && pw && w.c > 3 && w.p2 === pw.p2 && Math.abs(w.ax - pw.ax) < 0.5)) continue;
        const o = { k: VKF, pose: "wHug", pose2: w ? w.p2 : "wContact", mix: w ? w.wt : DL.walk[0].wt, rot: true, face: 1, raise: 1, adj: w ? walkAdj(c, true) : undefined };
        const J = GenVoidForms.rexVoidJoints(o), th = w ? w.t : -0.04;
        if (o.mix > 0 && o.mix < 1) ["B", "F"].forEach(k => { const U = J["up" + k], E = J["fore" + k], dx = U[4] - E[0], dy = U[5] - E[1]; J["fore" + k] = E.map((v, i) => v + (i % 2 ? dy : dx)); });   // the forearm as the mid blend draws it
        const ax = w ? w.ax : hip0 - rel("wHug", "wContact", o.mix, "waist", 1), ay = w ? w.ay : DL.Fs - sit(o) + 0.02 * h;
        const p = { k: VKF, face: 1, raise: 1, rot: true, jj: J }, A = GenVoidForms.rexVoidAnchors(ax, ay, h, p, AE), W0 = { x: A.waist.x, y: A.waist.y }, cs = Math.cos(th), sn = Math.sin(th);
        const ft = ["footB", "footF"].map(f => { const x = A[f].x - W0.x, y = A[f].y - W0.y; return { x: W0.x + x * cs - y * sn, y: W0.y + x * sn + y * cs }; });
        K.push({ n, c, J, v: keyVec(K, J, th, W0.x, W0.y), ft, cc: w ? w.c : 9 });
      }
      keyTan(K);
      const N = K.length;
      /* the hip's x: one curve over the whole walk, its speed V·r·g: r falls 1.1 to 0.9, g smoothsteps in over the first l ticks and out over the last l */
      const n0 = K[0].n, x0 = K[0].v[1], L = K[N - 1].n - n0, l = 6, d = 0.2 / L, V = (K[N - 1].v[1] - x0) / (L - l);   // r averages 1, so r·g integrates to L - l
      const ramp = (r, q, p) => l * (r * (p * p * p - p * p * p * p / 2) + q * l * (0.75 * p * p * p * p - 0.4 * p * p * p * p * p));   // r·g summed from a resting end, p of the way through its ramp
      K.hx = u => {
        const s = u - n0;
        return x0 + V * (s < l ? ramp(1.1, -d, s / l) : s > L - l ? L - l - ramp(0.9, d, (L - s) / l) : ramp(1.1, -d, 1) + 1.1 * (s - l) - d / 2 * (s * s - l * l));
      };
      /* each foot's plants (keys on the floor that stay within 12 px, held at the first one; the walk's two ends at their own) and the arcs between them; per foot a list of [n, x, y, mx, my] */
      const floor = Math.max(...K.map(k => Math.max(k.ft[0].y, k.ft[1].y)));
      K.path = [0, 1].map(f => {
        const P = [];
        for (let j = 0; j < N;) {
          const p = K[j].ft[f]; let e = j;
          while (e + 1 < N && Math.hypot(K[e + 1].ft[f].x - p.x, K[e + 1].ft[f].y - p.y) < 12) e++;
          if (e > j && (p.y > floor - 18 || !j)) { const q = e === N - 1 ? K[e].ft[f] : p; P.push([K[j].n, q.x, q.y, 1], [K[e].n, q.x, q.y, 1]); j = e + 1; }
          else { P.push([K[j].n, p.x, p.y, !j || j === N - 1 ? 1 : 0]); j++; }
        }
        P.forEach((k, j) => { [1, 2].forEach(i => {
          let m = 0;
          if (!k[3]) { const a = P[j - 1], b = P[j + 1], h0 = k[0] - a[0], h1 = b[0] - k[0], d0 = (k[i] - a[i]) / h0, d1 = (b[i] - k[i]) / h1; if (d0 * d1 > 0) m = 3 * (h0 + h1) / ((2 * h1 + h0) / d0 + (h1 + 2 * h0) / d1); }
          k[i + 3] = m; }); });
        return P;
      });
      DL.kk = DL.wk; return (DL.keys = K);
    };
    let WB = null;   // the blend this frame: the two keys' cells and the way between them
    const foldKeys = () => {   // the walk's last key, then one key on each tick that first draws an FD row
      if (DL.fk === DL.wk) return DL.fkeys;
      const last = walkKeys()[walkKeys().length - 1], D = Math.round(TL * 12), K = [{ n: last.n, c: last.c, J: last.J, v: last.v }];
      FD.forEach(([c, pose, pose2, m, th]) => {
        const n = SRC.indexOf(D + c); if (n < 0) return;
        const raw = GenVoidForms.rexVoidJoints({ k: VKF, pose, pose2, mix: m, rot: true, face: 1, raise: 1 }), J = {};
        Object.keys(last.J).forEach(k => { J[k] = raw[k]; });   // the rows in the walk's order
        if (m > 0 && m < 1) ["B", "F"].forEach(k => { const U = J["up" + k], E = J["fore" + k], dx = U[4] - E[0], dy = U[5] - E[1]; J["fore" + k] = E.map((v, i) => v + (i % 2 ? dy : dx)); });   // the forearm as the mid blend draws it
        K.push({ n, c, J, v: keyVec(K, J, th, 0, 0) });   // the foot pin places him, so no hip x or y
      });
      keyTan(K); K[0].m = last.m;   // the walk's own speed carries across
      DL.fk = DL.wk; return (DL.fkeys = K);
    };
    const foldAt = (K, u) => {   // the fold's own pose and place at u
      const { a, b, t, v, J } = keyRead(K, u), ct = mix(a.c, b.c, t);
      DU.jj = J; DU.adj = undefined; DU.pose = "wHug"; DU.pose2 = undefined; DU.mix = 0; DU.face = 1; DU.fist = 1; dirf = 1; sx = 1; th = v[0];
      const A = GenVoidForms.rexVoidAnchors(0, 0, h, DU, AE), wx = A.waist.x, dx = A.footF.x - wx, dy = A.footF.y - A.waist.y, cs = Math.cos(th), sn = Math.sin(th);
      ax = pinX() - wx - (dx * cs - dy * sn);
      ay = mix(Fs, F1 + 0.03 * h, clamp((ct - 94) / 9, 0, 1)) - sit(DU) + dy * (1 - cs) - dx * sn;
      WB = { a: a.c, b: b.c, t };
    };
    const foldBlend = u => {
      const K = foldKeys(); if (u >= K[K.length - 1].n) return;
      if (DL.sk !== DL.wk) {   // the seam, once per layout: the walk's last frame less the fold's first (the walk solves its legs to feet 35 px west of the fold's pin, so the two differ in the legs, the hip and the place)
        walkBlend(K[0].n); const Jw = DU.jj, xw = ax, yw = ay, J = {}; foldAt(K, K[0].n);
        Object.keys(Jw).forEach(k => { J[k] = Jw[k].map((v, i) => v - DU.jj[k][i]); });
        DL.seam = { J, x: xw - ax, y: yw - ay }; DL.sk = DL.wk;
      }
      foldAt(K, u);
      const w = 1 - smooth(clamp((u - K[0].n) / (K[1].n - K[0].n), 0, 1)), s = DL.seam;   // the fold starts on the walk's last frame and loses that difference by its first key, so nothing steps in one frame
      if (w > 0) { Object.keys(s.J).forEach(k => { DU.jj[k] = DU.jj[k].map((v, i) => v + s.J[k][i] * w); }); ax += s.x * w; ay += s.y * w; }
    };
    const legSolve =(a, b, t, J, T, th, Wx, Wy) => {   // the legs solved from the hip to the feet at T; returns how far the hip came down
      /* the legs: two bones from the hip to the foot, solved in the joints' units (screen: x = X - 0.08 Y, y = 1.09 Y), turned back by th about the hip */
      const S = h * VKF, cs = Math.cos(th), sn = Math.sin(th), wx = J.waist[2], wy = J.waist[3];
      const legs = ["B", "F"].map((k, f) => {
        const G = J["leg" + k], F = J["foot" + k], len = i => mix(Math.hypot(a.J["leg" + k][i + 2] - a.J["leg" + k][i], a.J["leg" + k][i + 3] - a.J["leg" + k][i + 1]), Math.hypot(b.J["leg" + k][i + 2] - b.J["leg" + k][i], b.J["leg" + k][i + 3] - b.J["leg" + k][i + 1]), t);
        const side = o => { const r = o.J["leg" + k]; return (r[4] - r[0]) * (r[3] - r[1]) - (r[5] - r[1]) * (r[2] - r[0]); };
        return { G, F, f, l1: len(0), l2: len(2), sd: (a.c === 31 && b.c === 32 || a.c === 33 && b.c === 37) && side(a) * side(b) < 0 ? Math.sign(side(a)) * Math.cos(Math.PI * t) : mix(side(a), side(b), t) >= 0 ? 1 : -1, ox: F[0] - G[4], oy: F[1] - G[5] };   // ox, oy: the foot row's place from the leg's end; sd: the knee's side; from the kneel to the crouch, and off the pin, the far knee swings round through the viewer's side, so it passes the hip-to-foot line foreshortened instead of flipping
      });
      let low = 0;   // how far the hip comes down (joint units) so both feet are in reach
      const goal = q => { const dx = T[q.f].x - Wx, dy = T[q.f].y - Wy - low * 1.09 * S, Y = (dy * cs - dx * sn) / (1.09 * S) + low, X = (dx * cs + dy * sn) / S + 0.08 * (Y - low) + 0.08 * low; return [wx + X - q.ox, wy + Y - q.oy]; };
      for (let it = 0; it < 3; it++) {
        let need = 0;
        legs.forEach(q => {
          const g = goal(q), hx = q.G[0] + 0.08 * low, R = (q.l1 + q.l2) * 0.999, over = g[1] - (q.G[1] + low) - Math.sqrt(Math.max(0, R * R - (g[0] - hx) * (g[0] - hx))), c = 0.008;
          const soft = over <= -c ? 0 : over >= c ? over : (over + c) * (over + c) / (4 * c);   // eased in, so the hip does not knock
          need = Math.max(need, soft);
        });
        low += need;
      }
      const goals = legs.map(goal);
      Object.keys(J).forEach(k => { if (k.slice(0, 4) !== "foot") J[k] = J[k].map((x, i) => x + (i % 2 ? low : 0.08 * low)); });
      legs.forEach((q, i) => {
        const k = i ? "F" : "B", G = J["leg" + k], g = goals[i], dx = g[0] - G[0], dy = g[1] - G[1], D = Math.hypot(dx, dy) || 1;
        const ca = clamp((q.l1 * q.l1 + D * D - q.l2 * q.l2) / (2 * q.l1 * D), -1, 1), sa = q.sd * Math.sqrt(1 - ca * ca), kx = G[0] + q.l1 * (ca * dx - sa * dy) / D, ky = G[1] + q.l1 * (ca * dy + sa * dx) / D;
        const d = Math.hypot(g[0] - kx, g[1] - ky) || 1, l2 = Math.abs(q.sd) < 1 ? d : q.l2, ex = kx + l2 * (g[0] - kx) / d, ey = ky + l2 * (g[1] - ky) / d, mx = ex + q.ox - q.F[0], my = ey + q.oy - q.F[1];
        J["leg" + k] = [G[0], G[1], kx, ky, ex, ey]; J["foot" + k] = q.F.map((x, n) => x + (n % 2 ? my : mx));
      });
      return low;
    };
    /* the yank, the stand-up and the turn (output ticks 272 to 292): the kneel, then the RT drawings as keys, the walk's key 0 last */
    const riseKeys = () => {
      if (DL.rk === DL.wk) return DL.rkeys;
      const w0 = walkKeys()[0], K = [];
      [[272, 31], [273, 31], [274, 32], [275, 33], [277, 33], [279, 37], [280, 38], [282, 39], [284, 40], [286, 41], [288, 42], [291, 43], [w0.n, 44]].forEach(([n, k]) => {
        const c = k < 32 ? [k, "kneel", undefined, 0, 0, 0, -1] : RT[Math.max(0, k - 33)], J = {}, th = k === 44 ? c[5] : c[6] * c[5];   // th as the rig sees it, before the mirror
        const raw = k === 44 ? w0.J : GenVoidForms.rexVoidJoints({ k: VKF, pose: c[1], pose2: c[2], mix: c[3], rot: true, face: 1, raise: 1, adj: k > 31 && k < 37 ? squat(k < 33 ? 0.165 : 0.19, 1) : undefined });
        Object.keys(w0.J).forEach(m => { J[m] = raw[m]; });
        if (k !== 44 && c[3] > 0 && c[3] < 1) ["B", "F"].forEach(m => { const U = J["up" + m], E = J["fore" + m], dx = U[4] - E[0], dy = U[5] - E[1]; J["fore" + m] = E.map((v, i) => v + (i % 2 ? dy : dx)); });   // the forearm as the mid blend draws it
        const o = { k: VKF, pose: "wHug", jj: J, rot: true, face: 1, raise: 1 }, A = GenVoidForms.rexVoidAnchors(0, 0, h, o, AE), wx = A.waist.x, wy = A.waist.y, ay = Fs - sit(o) - c[4] * h, cs = Math.cos(th), sn = Math.sin(th);
        const v = keyVec(K, J, th, 0, c[4]);
        ["footB", "footF"].forEach(f => { const m = GenVoidForms.rexVoidAnchors(0, 0, h, o, AE)[f], x = m.x - wx, y = m.y - wy; v.push(x * cs - y * sn, ay + wy + x * sn + y * cs); });   // the ankles: x from the hip, y on the screen
        K.push({ n, c: k, J, v, hy: ay + wy });
      });
      keyTan(K);
      const z = K[K.length - 1];
      z.m = z.m.map((m, i) => i === 1 || i === 2 || i >= w0.m.length ? (i >= w0.m.length ? 0 : m) : w0.m[i]);
      DL.rk = DL.wk; return (DL.rkeys = K);
    };
    const riseBlend = u => {
      const K = riseKeys(); if (u < K[0].n) return;
      const { a, b, t, v, J } = keyRead(K, u), turn = Math.PI * smooth(clamp((u - 288.5) / 3, 0, 1)), face = u < 290 ? -1 : 1;
      DU.jj = J; DU.adj = undefined; DU.pose = "wHug"; DU.pose2 = undefined; DU.mix = 0; DU.face = face; DU.fist = 1; dirf = face; sx = Math.max(0.06, Math.abs(Math.cos(turn))); th = face * v[0];
      const f = v.slice(-4), T = [{ x: f[0], y: f[1] }, { x: f[2], y: f[3] }];
      const A = GenVoidForms.rexVoidAnchors(0, 0, h, Object.assign({}, DU, { face: 1 }), AE), Wy = u < 275 ? mix(a.hy, b.hy, smooth(t)) : Fs - sit(DU) - v[2] * h + A.waist.y;   // kneel to crouch: the hip goes straight between its two heights (a leg swinging under him would lift him off the floor)
      const low = legSolve(a, b, t, J, T, v[0], 0, Wy), B = GenVoidForms.rexVoidAnchors(0, 0, h, DU, AE);
      ax = hip0 - B.waist.x; ay = Wy + low * 1.09 * h * VKF - B.waist.y;
    };
    const walkBlend = u => {
      const K = walkKeys(); if (u < K[0].n) { riseBlend(u); return; }
      if (u > K[K.length - 1].n) { foldBlend(u); return; }
      const { a, b, t, v, J } = keyRead(K, u);
      DU.jj = J; DU.adj = undefined; DU.pose = "wHug"; DU.pose2 = undefined; DU.mix = 0; DU.face = 1; dirf = 1; sx = 1; th = v[0];
      const Wx = K.hx(u), Wy = v[2];
      const T = K.path.map(P => {
        let j = 0; while (j < P.length - 2 && u >= P[j + 1][0]) j++;
        const p = P[j], q = P[j + 1], H = q[0] - p[0], e = (u - p[0]) / H, e2 = e * e, e3 = e2 * e;
        const at = i => (2 * e3 - 3 * e2 + 1) * p[i] + (e3 - 2 * e2 + e) * H * p[i + 3] + (3 * e2 - 2 * e3) * q[i] + (e3 - e2) * H * q[i + 3];
        return { x: at(1), y: Math.min(at(2), mix(p[2], q[2], e)) };   // never under the floor line
      });
      const low = legSolve(a, b, t, J, T, th, Wx, Wy), S = h * VKF;
      const A = GenVoidForms.rexVoidAnchors(0, 0, h, DU, AE);
      ax = Wx - A.waist.x; ay = Wy + low * 1.09 * S - A.waist.y;
      WB = { a: a.c, b: b.c, t };
    };
    {   // before the coil ends, so the walk's blend has its drawings from its first tick
      const p = [DU.pose, DU.pose2, DU.mix, DU.face];
    if (DL.wk !== W + "," + H + "," + h + "," + hip0 + "," + tl) {   // solve the stride once per layout: bisect u so the k94 hip lands at the cut
      DL.wk = W + "," + H + "," + h + "," + hip0 + "," + tl;
      const CN = [6, 6, 6, 8, 7, 8, 9], WT = [1, 0.95, 0.9, 0.85, 0.8, 0.75, 0.7];
      const sim = (u) => {
        const out = [], w1 = Math.min(1, u * WT[0]), a0 = an("wHug", "wContact", w1, "footB"), w0 = an("wHug", "wContact", w1, "waist");   // the k44 pose carries the first step's own mix (RT below), so the hip does not jump west on k45
        let Xp = hip0 + (a0.x - w0.x) * Math.cos(-0.04) - (a0.y - w0.y) * Math.sin(-0.04), wax = 0;   // the k44 back foot's x
        for (let i = 0; i < 7; i++) {
          const S = i % 2 === 1, t = -0.06 - 0.08 * i / 6, wt = Math.min(1, u * WT[i]), cs = Math.cos(t), sn = Math.sin(t);
          const back = S ? "footF" : "footB", front = S ? "footB" : "footF";
          for (let c = 0; c < CN[i]; c++) {
            const p2 = (c === 0 ? "wContact" : c < 3 ? "wDown" : c === 3 ? "wPassH" : "wPass") + (S ? "S" : "");
            DU.pose = "wHug"; DU.pose2 = p2; DU.mix = wt; DU.face = 1;
            const wa = an("wHug", p2, wt, "waist"), fa = an("wHug", p2, wt, c < 2 ? back : front), dx = fa.x - wa.x, dy = fa.y - wa.y;
            if (c === 2) Xp = wax + wa.x + dx * cs - dy * sn;   // the front foot lands: ax holds, its ankle is the new plant
            else wax = Xp - wa.x - (dx * cs - dy * sn);
            out.push({ p2, wt, t, ax: wax, ay: Fs - vsit(h, DU, 1) + dy * (1 - cs) - dx * sn, hx: wax + wa.x, c });
          }
        }
        return out;
      };
      let lo = 0, hi = 1.5;
      const wl = W + "," + H + "," + h + "," + hip0;
      let ok = false;
      {   // Newton (hip within 1e-6 px of the cut), warm from the last stride while the cut drifts with the womb, cold from 0.75; bisection only if it fails
        const warm = DL.wl === wl && DL.sl > 0; let u = warm ? DL.u : 0.75, w = sim(u), f = w[49].hx - tl;
        if (!warm) DL.sl = (sim(u + 1e-4)[49].hx - w[49].hx) / 1e-4;
        for (let n = 0; n < 12 && Math.abs(f) > 1e-6 && DL.sl > 0; n++) { const un = u - f / DL.sl, wn = sim(un), fn = wn[49].hx - tl; if (un !== u && fn !== f) DL.sl = (fn - f) / (un - u); u = un; w = wn; f = fn; }
        if (Math.abs(f) <= 1e-6 && DL.sl > 0 && u >= 0 && u <= 1.5) { DL.u = u; DL.walk = w; DL.wl = wl; ok = true; }
      }
      if (!ok) {
        for (let n = 0; n < 30; n++) { const m = (lo + hi) / 2; if (sim(m)[49].hx < tl) lo = m; else hi = m; }
        DL.u = (lo + hi) / 2; DL.walk = sim(DL.u); DL.wl = wl; DL.sl = (sim(DL.u + 1e-4)[49].hx - DL.walk[49].hx) / 1e-4;
      }
    }
      [DU.pose, DU.pose2, DU.mix, DU.face] = p;
    }
    const RT = [[33, "crouch", undefined, 0, 0, 0, -1], [34, "crouch", undefined, 0, 0, 0, -1], [35, "crouch", undefined, 0, 0, 0, -1], [36, "crouch", undefined, 0, 0, 0, -1], [37, "crouch", "wHold", 0.6, 0, -0.03, -1], [38, "wHold", undefined, 0, 0, 0.04, -1], [39, "wHold", undefined, 0, 0, 0, -1], [40, "wHold", undefined, 0, -0.02, 0, -1],
      [41, "wHold", undefined, 0, 0, 0, -1], [42, "wHug", undefined, 0, -0.01, 0, -1], [43, "wHug", undefined, 0, -0.01, 0, 1], [44, "wHug", "wContact", DL.walk ? DL.walk[0].wt : 0.5, -0.02, -0.04, 1]];
    const squat = (d, f) => J => {   // the weight lands in a wide braced squat: hips down, a knee bent out over each foot, both soles flat on the floor; d: 0.165 holds the hips at the k32 coil's height (0.09 let them pop up 0.16 h at the grab), 0.19 sinks them under the pull; f: how much of the foot slide
      ["chest", "waist", "collar", "capB", "capF", "upB", "upF", "foreB", "foreF"].forEach(k => { J[k] = J[k].map((v, i) => i % 2 ? v + d : v); });
      const leg = (k, fk, s, sg) => {   // a two-bone solve (thigh = shin = 0.25): the hip drops d, the ankle slides s along the floor, the knee goes out to the sg side and up, the foot row follows its ankle
        const L = J[k], hx = L[0], hy = L[1] + d, fx = L[4] + s, fy = L[5], dx = fx - hx, dy = fy - hy, D = Math.min(0.498, Math.hypot(dx, dy)), p = Math.sqrt(0.0625 - D * D / 4);
        J[k] = [hx, hy, (hx + fx) / 2 + sg * dy / D * p, (hy + fy) / 2 - sg * dx / D * p, fx, fy]; J[fk] = J[fk].map((v, i) => i % 2 ? v : v + s);
      };
      leg("legF", "footF", 0.132 * f, 1); leg("legB", "footB", -0.139 * f, -1);   // 0.132 and -0.139 put both feet where the kneel left them on k32 (kneel to coil 0.25, measured from the hip): no foot moves at the grab
    };
    if (q < TM.Q0) {                                               // kneel with the poisoned arm hanging
      const u = smooth(Math.min(1, qc / 0.7));
      if (q < TM.recoil) { DU.pose = "clutch"; DU.pose2 = "kneel"; DU.mix = u; } else { DU.pose = "kneel"; DU.pose2 = undefined; DU.mix = 0; }
      ob = q >= TM.grab;   // he is in the hand from the grab on
      ax = rx; ay = Fs - sit(DU) + (q < TM.recoil ? (ry - Fs + DL.sitCl) * (1 - u) : 0);   // frame 0 sits exactly where the burst's last frame stood
      if (q >= TM.recoil && q < 1.5) ax += (rel("clutch", "kneel", 1, "waist", -1) - rel("kneel", undefined, 0, "waist", -1)) * (1 - smooth(clamp((qc - 1.25) / 0.25, 0, 1)));   // the rot blend at mix 1 stands a little west of plain kneel (the 1.25 pop: the body jumped east): the hip keeps its x and eases onto kneel's by 1.5
      if (red || DRY) { ax += 0.006 * h * hv * Math.sin(hk * 1.3 + 1); ay += 0.005 * h * hv * Math.sin(hk * 2.3); }   // the hold breathes: a small shift
      else if (hv) {   // one slow weight shift, the hips over planted feet (0.012 h west, then east), the trunk and arms a tick behind and leaning against it
        const sway = t => { const u = clamp((t - 18) / 12, 0, 1); return Math.sin(Math.PI * u) * Math.sin(2 * Math.PI * u) / 0.7698; }, l0 = GenVoidForms.rexVoidPolys(DU).lift;   // still, at no speed, at both ends; +: west (the rig's +x)
        DU.adjA = (J, A) => {
          const dx = 0.012 / VKF * sway(hk), lag = sway(hk - 1), ux = 0.012 / VKF * lag, was = {};
          Object.keys(J).forEach(n => { was[n] = J[n]; });
          const [bx, by, kx, ky, fx, fy] = J.legB, tl = Math.hypot(bx - kx, by - ky), d = Math.hypot(bx + dx - kx, by - ky);
          replant(J, dx, 0); J.legB = [kx + (bx + dx - kx) * tl / d, ky + (by - ky) * tl / d, kx, ky, fx, fy];   // the back knee stays on the floor, the thigh turns about it
          J.waist = J.waist.map((v, i) => i % 2 ? v : v + dx);
          TORSO.forEach(n => { J[n] = J[n].map((v, i) => i % 2 ? v : v + ux); });
          pivotBy(J, TORSO, ...waistMid(J), 0.02 * lag);
          const move = (k, n, i) => { const p = A[k], mx = J[n][i] - was[n][i], my = J[n][i + 1] - was[n][i + 1]; p.x += mx - 0.08 * my; p.y += my; };   // 0.08: GenVoidForms' LEAN, the anchors' x = px - LEAN * py
          ["chest", "waist", "collar"].forEach(n => move(n, n, 2));
          ["B", "F"].forEach(k => { move("shoulder" + k, "up" + k, 0); move("elbow" + k, "up" + k, 4); move("wrist" + k, "fore" + k, 4); move("hand" + k, "fore" + k, 4); });
          move("grip", "foreF", 4);
        };
        ay += (GenVoidForms.rexVoidPolys(DU).lift - l0) * h * VKF / 1000;   // the sway never lifts the figure off its soles
      }
    } else {                                                       // coil over the pinned fist, rise and turn, the walk, then the fold into the ball
      ob = true;
      const kq = Math.round(q * 12);
      if (kq < 33) {   // down into the coil (k31-32): the approved start
        coilP(clamp((q - TM.Q0) / (TM.coil - TM.Q0), 0, 1));
        ax = hip0 - rel(DU.pose, DU.pose2, DU.mix, "waist", -1); ay = Fs - sit(DU);
      } else if (kq <= 44) {   // the yank, pin and hit-stop planted in the crouch (k33-36: both soles on the floor, hips low), then rise and turn (k37-44): [k, pose1, pose2, mix, hip dy up (h), pitch, face]
        const c = RT[clamp(kq, 33, 44) - 33];
        DU.pose = c[1]; DU.pose2 = c[2]; DU.mix = c[3]; DU.face = c[6]; dirf = c[6]; th = c[5]; DU.fist = 1;
        const half = kq === 37 && fresh;   // the stand-up's middle drawing, the first tick of k37: squat, foot slide, pose mix and pitch all halfway
        if (half) { DU.mix = c[3] / 2; th = c[5] / 2; }
        if (kq === 42 && Math.abs(d * 12 - 42.5) < 0.01 || kq === 43 && fresh) sx = 0.55;   // the turn's two middle drawings, narrowed about the hip: the k42 pose half-turned west (SRC 283.5), then the k43 pose half-turned east (the first of its two ticks)
        ax = hip0 - rel(DU.pose, DU.pose2, DU.mix, "waist", c[6]);   // the hip stays at hip0 through the mirror
        if (kq < 37 || half) DU.adj = squat(half ? 0.095 : kq < 34 ? 0.165 : 0.19, half ? 0.5 : 1);
        ay = Fs - sit(DU) - c[4] * h;
      } else if (kq <= 94) {   // the walk (k45-94): seven plain heavy steps east, a planted foot every cell
        const cw = DL.walk[clamp(kq, 45, 94) - 45];
        DU.pose = "wHug"; DU.pose2 = cw.p2; DU.mix = cw.wt; DU.face = 1; dirf = 1; th = cw.t; DU.fist = 1;
        ax = cw.ax; ay = cw.ay;
        DU.adj = walkAdj(kq);
        if (!red && cw.c === 0 && kq <= 94) G.shake = Math.max(G.shake, 0.3);
      } else {   // the fold (k95-102) and the ball (k103 on): the knee gives, he sinks over his planted feet round Obrokxus and curls into a ball that stays a ball
        const Xp = pinX();
        const c = FD[clamp(kq, 95, 103) - 95];
        DU.pose = c[1]; DU.pose2 = c[2]; DU.mix = c[3]; DU.face = 1; dirf = 1; th = c[4]; DU.fist = 1;
        const wa = an(c[1], c[2], c[3], "waist"), fb = an(c[1], c[2], c[3], "footF"), cs = Math.cos(th), sn = Math.sin(th), dx = fb.x - wa.x, dy = fb.y - wa.y;
        ax = Xp - wa.x - (dx * cs - dy * sn);
        ay = mix(Fs, F1 + 0.03 * h, clamp((kq - 94) / 9, 0, 1)) - sit(DU) + dy * (1 - cs) - dx * sn;   // the floor eases from the walk's to the cut's
      }
    }
    const bu = !red && (!DRY || DRY.walkAt) && DL.walk && q >= TM.Q0 ? (DRY ? DRY.walkAt : G.secs("burst") * 12) : -1;   // the blend's clock, in ticks; -1 on the stepped path
    if (bu >= 0) walkBlend(bu);
    const lw = bu >= 277 && bu < 280 ? smooth((bu - 277) / 3) : -1;   // the lift off the pin: how far the fist and elbow are from the pin to the held place
    if (th) { const w = GenVoidForms.rexVoidAnchors(ax, ay, h, DU, AE).waist; PV.x = w.x; PV.y = w.y; }   // the pivot: his hip, without the reach arm
    DU.venomA = 1;   // the shed ends with the bite's 0.5 already on him, so the duel starts from it
    delete DU.reach;
    const RB = 0.3;   // the arm blends in over RB from the reach
    if (!red && q >= TM.reach && Math.round(q * 12) < 103) {                // the near arm aims west (face -1: the rig's +x) and grows off screen in pulses, snags, and is pulled back in two steps
      GenVoidForms.rexVoidAnchors(ax, ay, h, DU, AR);
      const nat = Math.atan2(AR.wristF.y - AR.elbowF.y, -(AR.wristF.x - AR.elbowF.x)), aim = -0.15, da = Math.atan2(Math.sin(aim - nat), Math.cos(aim - nat));   // the forearm's own angle now (the rig's convention), and the turn to the aim by the short way
      const bw = smooth(clamp((qc - TM.reach) / RB, 0, 1));
      const ang = nat + da * bw, hp = DU.reach = { k: 1, ang: aim };   // kNeed is measured at the aim, so it does not move with the blend
      GenVoidForms.rexVoidAnchors(ax, ay, h, DU, AR);
      const hx1 = AR.handF.x, hl = Math.hypot(AR.handF.x - AR.wristF.x, AR.handF.y - AR.wristF.y);
      hp.k = 2; GenVoidForms.rexVoidAnchors(ax, ay, h, DU, AR);
      const per = AR.handF.x - hx1, kNeed = Math.min(8, 1 + Math.max(0, (-2.5 * hl - hx1) / (per || -1)));   // the hand ends 2.5 hand lengths past the left edge (the camera is wide, edge at x = 0)
      let k = kNeed;
      if (qc < TM.reach + RB) k = 1;   // the first pulse starts once the arm lies straight
      else if (q < TM.grab) k = 1 + (kNeed - 1) * GenVoidForms.growK(TM.reach + RB, TM.grab, qc);
      hp.k = k; hp.ang = ang + 0.07 * hv * Math.sin(hk * 1.9 + 0.6);   // the hold (k18-31): the arm tip sways a few degrees, nothing at its ends
      if (q < TM.Q0) {   // the swing west passes straight down: the long arm would point under the floor and the rig would lift the whole body for it (the 1.25 pop). The arm draws in until it clears the floor, and any lift left is taken back off
        delete DU.reach; const lp0 = GenVoidForms.rexVoidPolys(DU).lift; DU.reach = hp;
        let lr = GenVoidForms.rexVoidPolys(DU).lift;
        if (lr > lp0 + 0.5) { let a = 0.3 * k, b = k; for (let it = 0; it < 10; it++) { hp.k = (a + b) / 2; if (GenVoidForms.rexVoidPolys(DU).lift > lp0 + 0.5) b = hp.k; else a = hp.k; } hp.k = a; lr = GenVoidForms.rexVoidPolys(DU).lift; }   // the longest arm that clears it
        ay += (lr - lp0) * h * VKF / 1000;
      }
      if (q >= TM.Q0) {   // the yank: the fist is hauled in two steps from off screen to the floor west of his feet and stays there (k34-55), then eases back to his own hand (k56-58); the arm is solved to reach it from wherever the body is
        const kq = Math.round(q * 12), ra = v => Math.atan2(v.y, DU.face * v.x), ad = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), sl = h * VKF / 1000, ay0 = ay;
        delete DU.reach; const lp = GenVoidForms.rexVoidPolys(DU).lift; GenVoidForms.rexVoidAnchors(ax, ay, h, DU, AR);   // the plain pose: its own lift (sit() has it already) and arm lengths
        const CHx = AR.chest.x, CHy = AR.chest.y, Lu = Math.hypot(AR.elbowF.x - AR.shoulderF.x, AR.elbowF.y - AR.shoulderF.y), Lf = Math.hypot(AR.handF.x - AR.elbowF.x, AR.handF.y - AR.elbowF.y), PHx = AR.handF.x, PHy = AR.handF.y, SHx = AR.shoulderF.x, SHy = AR.shoulderF.y;
        DU.reach = hp; hp.k = kNeed; hp.ang = aim; GenVoidForms.rexVoidAnchors(ax, ay, h, DU, AR);
        const ho = { x: AR.handF.x, y: AR.handF.y }, e0 = clamp((qc - TM.Q0) / (TM.pin - TM.Q0), 0, 1), e = bu >= 0 ? e0 * e0 : e0;   // blended: it speeds up all the way and hits the floor at full speed
        let tx1 = mix(ho.x, PN.x, e), ty1 = mix(ho.y, PN.y, e);
        if (th && kq < 36) { const c = Math.cos(-th), sn = Math.sin(-th), vx = tx1 - PV.x, vy = ty1 - PV.y; tx1 = PV.x + vx * c - vy * sn; ty1 = PV.y + vx * sn + vy * c; }   // the body is drawn turned by th about PV: aim the unturned arm at the target turned back
        let hb = 0;   // the held place's x in the body frame, before the path: it picks the held elbow side
        if (kq >= 35 || lw >= 0) {   // S6: from k35 he holds Obrokxus out in front of his chest (body frame, so no turn-back), sinking as the walk wears him down, pulled in to the chest as he folds
          const ct = WB ? mix(WB.a, WB.b, WB.t) : kq, sk = 0.03 * h * clamp((ct - 56) / 38, 0, 1), fo = clamp((ct - 94) / 8, 0, 1);
          let hx = mix(SHx + dirf * (0.35 * Lu + 0.25 * Lf), CHx + dirf * 0.12 * h, fo), hy = mix(SHy + 0.75 * Lu - 0.8 * Lf, CHy + 0.06 * h, fo) + sk;   // held up close: upper arm hangs down and forward, forearm raised, fist in front of the shoulder (stays on screen as he walks to the east edge), pulled in to the chest at the fold
          hb = hx;
          if (lw >= 0) {   // one eased path as drawn, from the pin spot to the held place, then turned back into the body frame
            const c = Math.cos(th), sn = Math.sin(th), vx = hx - PV.x, vy = hy - PV.y, wx = mix(PN.x, PV.x + vx * c - vy * sn, lw) - PV.x, wy = mix(PN.y, PV.y + vx * sn + vy * c, lw) - PV.y;
            hx = PV.x + wx * c + wy * sn; hy = PV.y - wx * sn + wy * c;
          } else if (kq === 37) { const w = fresh ? 0.25 : 0.5; hx = mix(tx1, hx, w); hy = mix(ty1, hy, w); }   // first tick: the fist halfway from the pin spot to the second's
          tx1 = hx; ty1 = hy;
        }
        const lift = () => { ay = ay0 + (GenVoidForms.rexVoidPolys(DU).lift - lp) * sl; GenVoidForms.rexVoidAnchors(ax, ay, h, DU, AR); };   // the body lifts itself when the arm points below his stones: take that extra lift back off so the fist is solved where it will be drawn
        if (kq < 34 && bu < 0 || (kq <= 34 || lw >= 0) && Math.hypot(tx1 - AR.shoulderF.x, ty1 - AR.shoulderF.y) >= Lu + Lf) {   // out of reach: the whole arm straight, stretched
          for (let it = 0; it < 6; it++) {
            lift();
            const vt = { x: tx1 - AR.shoulderF.x, y: ty1 - AR.shoulderF.y }, vh = { x: AR.handF.x - AR.shoulderF.x, y: AR.handF.y - AR.shoulderF.y };   // from the shoulder: the elbow anchor slides out with the reach, so measuring from it never settles (k ran away and the page froze)
            hp.ang += ad(ra(vt), ra(vh));
            hp.k = Math.max(1, hp.k * Math.hypot(vt.x, vt.y) / (Math.hypot(vh.x, vh.y) || 1));
            if (kq >= 34) hp.k = Math.min(3, hp.k);
          }
        } else {   // in reach: two bones, the elbow on the west/up side of the shoulder-to-fist line, a bent arm curled round him
          hp.k = 1; hp.up = hp.ang;
          for (let it = 0; it < 6; it++) {
            lift();
            const S = AR.shoulderF, lu = Math.hypot(AR.elbowF.x - S.x, AR.elbowF.y - S.y), lf = Math.hypot(AR.handF.x - AR.elbowF.x, AR.handF.y - AR.elbowF.y);
            let bx = tx1 - S.x, by = ty1 - S.y; const D0 = Math.hypot(bx, by) || 1; bx /= D0; by /= D0;
            const sg = lw >= 0 ? (hb - S.x < 0 ? -1 : 1) : kq >= 35 && bx < 0 ? -1 : 1;   // held: the elbow hangs below the shoulder-to-fist line (side n = (-by, bx) points down when bx >= 0); in the lift the held side all the way, the arm being straight at the pin
            const D = clamp(D0, Math.abs(lu - lf) + 0.02 * h, lu + lf - 0.001), ca = clamp((lu * lu + D * D - lf * lf) / (2 * lu * D), -1, 1), sa = Math.sqrt(1 - ca * ca);
            const sol = g => { const x = S.x + lu * (ca * bx - g * sa * by), y = S.y + lu * (ca * by + g * sa * bx); return [ra({ x: x - S.x, y: y - S.y }), ra({ x: tx1 - x, y: ty1 - y })]; };   // upper arm and forearm angles with the elbow on side g
            const [ua, fa] = sol(sg);
            hp.up += ad(ua, ra({ x: AR.elbowF.x - S.x, y: AR.elbowF.y - S.y }));
            hp.ang += ad(fa, ra({ x: AR.handF.x - AR.elbowF.x, y: AR.handF.y - AR.elbowF.y }));
          }
        }
        lift();
      }
      if (!G.reduced && q >= TM.grab && q < TM.grab + 0.25) G.shake = Math.max(G.shake, 0.35);
    }
    GenVoidForms.rexVoidAnchors(ax, ay, h, DU, AR);
    if (q < TM.grab) {                                           // Obrokxus darts west on a low arc and leaves the screen; then the screen holds without him until the hand closes on him
      if (q < TM.flee) {
        const hd = heldAt(L, sc), u = Math.min(1, qc / TM.flee), dir = -1;
        FP.x = mix(hd.x - 0.5 * sc, -1.5 * sc, u); FP.y = mix(hd.y, 0.55 * H, u) - 0.08 * H * Math.sin(Math.PI * u) + 0.02 * H * Math.sin(Math.PI * u) * Math.sin(u * 15);
        spine(FP.x, FP.y, dir, sc);
        OB1.path = TP; OB1.face = dir; OB1.glow = glow0; OB1.gait = qc;
        if (IMP !== 1) GenDuo.drawObrok1(ctx, 0, 0, sc, OB1);
      }
    } else {                                                     // caught, pulled to the chest, then under it: only his tail shows, lashing twice, then still; he travels with the chest
      const c = q >= TM.fall + 8 / 12 - 1e-6 ? 1 : 0, pk = Math.round(q * 12), la = q >= TM.fall && pk - 48 < 8 ? (pk - 48 === 2 || pk - 48 === 6 ? 1 : 0) : c ? 0 : q >= TM.pin ? (pk % 2 ? 1.5 : 0.5) : 0;   // the tail jerks up on each tightest squeeze; pinned under the fist it thrashes, high and low on alternate steps
      const ox = AR.grip.x, oy = AR.grip.y;   // dead: he stays pinned at PN through the press, then rides in the fist as it eases back to the hand (k56-58)
      const os = bu >= 277 && bu < 279 ? smooth((bu - 277) / 2) : -1;   // he turns from pinned to held up
      if (pk >= 103) { for (let i = 0; i < 16; i++) { const t = i / 15; TP[i * 2] = ox + (1 - t) * 0.9 * sc; TP[i * 2 + 1] = oy + 0.09 * sc * Math.sin(Math.PI * t) * Math.sin(t * 6); } }   // inside the ball, still: drop's first spine
      else if (pk >= 35 || os >= 0) {   // held up in the fist: head and front legs out of the top, the tail lashing below; a thrash every cell, bigger on the squeeze (k40), the walk's hard steps and the fold
        const cw = Math.cos(th), sw = Math.sin(th), nx = hip0 + (ox - hip0) * sx, gx = PV.x + (nx - PV.x) * cw - (oy - PV.y) * sw, gy = PV.y + (nx - PV.x) * sw + (oy - PV.y) * cw;   // the grip as drawn (Rex is narrowed about hip0 and turned by th about PV, Obrokxus is not)
        let P0; if (os >= 0) { spine(gx, gy, 1, 0.9 * sc); for (let i = 0; i < 16; i++) { const t = i / 15; TP[i * 2 + 1] -= 0.5 * 0.35 * sc * (1 - t) * (1 - t); } P0 = TP.slice(); }   // the pinned spine, his head on the grip
        const TH = [0.25, -0.2, 0.35, -0.3], jk = pk === 40 || pk === 66 || pk === 96 ? 1.8 : 1;
        const at = f => WB ? mix(f(WB.a), f(WB.b), WB.t) : f(pk), J = c => c === 40 || c === 66 ? 1.8 : 1;   // in the walk and the fold his swings mix from one key's to the next
        const dm = at(c => c >= 95 ? Math.max(0.3, 1 - (c - 94) / 9) : 1);
        const sw1 = WB ? at(c => TH[c % 4] * J(c)) : TH[pk % 4] * jk, sw2 = WB ? at(c => TH[(c + 1) % 4] * J(c)) : TH[(pk + 1) % 4] * jk; if (WB) wig = at(c => c * 1.7);
        const a = th + dirf * sx * (0.35 + sw1 * dm), len = 0.9 * sc, ux = Math.sin(a), uy = -Math.cos(a);   // the body axis, tail to head, leaning out over his knuckles
        for (let i = 0; i < 16; i++) { const t = i / 15, v = (t - 0.55) * len, w = 0.12 * len * Math.sin(Math.PI * t) * Math.sin(wig + t * 6) * dm, cu = (1 - t) * (1 - t) * 0.3 * len * sw2 * dm * 3;
          TP[i * 2] = gx + ux * v - uy * (w + cu); TP[i * 2 + 1] = gy + uy * v + ux * (w + cu); }
        if (os >= 0) {   // from the head down, each segment turns from pinned to held up; then he is set so the point he is gripped by (his head, then 0.55 along him) stays on the fist
          const at55 = () => [mix(TP[16], TP[18], 0.25), mix(TP[17], TP[19], 0.25)], H1 = at55(), hd = TP.slice();
          let x = mix(P0[30], hd[30], os), y = mix(P0[31], hd[31], os); TP[30] = x; TP[31] = y;
          for (let i = 14; i >= 0; i--) {
            const dx = P0[i * 2] - P0[i * 2 + 2], dy = P0[i * 2 + 1] - P0[i * 2 + 3], ex = hd[i * 2] - hd[i * 2 + 2], ey = hd[i * 2 + 1] - hd[i * 2 + 3], p = Math.atan2(dy, dx), d = Math.atan2(ey, ex) - p;
            const an = p + Math.atan2(Math.sin(d), Math.cos(d)) * os, l = mix(Math.hypot(dx, dy), Math.hypot(ex, ey), os);
            x += Math.cos(an) * l; y += Math.sin(an) * l; TP[i * 2] = x; TP[i * 2 + 1] = y;
          }
          const tg = mix(1, 0.55, os) * 15, j = Math.min(14, Math.floor(tg)), mx = mix(gx, H1[0], os) - mix(TP[j * 2], TP[j * 2 + 2], tg - j), my = mix(gy, H1[1], os) - mix(TP[j * 2 + 1], TP[j * 2 + 3], tg - j);
          for (let i = 0; i < 16; i++) { TP[i * 2] += mx; TP[i * 2 + 1] += my; }
        }
        if (WB && WB.b === 103) {   // the fold's last tick: from the head down, each segment turns into the ball's spine
          const bx = i => ox + (1 - i / 15) * 0.9 * sc, by = i => oy + 0.09 * sc * Math.sin(Math.PI * i / 15) * Math.sin(i / 15 * 6), s = WB.t;
          let px = TP[30], py = TP[31], x = mix(px, bx(15), s), y = mix(py, by(15), s); TP[30] = x; TP[31] = y;
          for (let i = 14; i >= 0; i--) {
            const dx = TP[i * 2] - px, dy = TP[i * 2 + 1] - py, ex = bx(i) - bx(i + 1), ey = by(i) - by(i + 1), p = Math.atan2(dy, dx), d = Math.atan2(ey, ex) - p;
            const an = p + Math.atan2(Math.sin(d), Math.cos(d)) * s, l = mix(Math.hypot(dx, dy), Math.hypot(ex, ey), s);
            px = TP[i * 2]; py = TP[i * 2 + 1]; x += Math.cos(an) * l; y += Math.sin(an) * l; TP[i * 2] = x; TP[i * 2 + 1] = y;
          }
        }
      } else {
      spine(c ? ox : q >= TM.pin ? PN.x : AR.handF.x, c ? oy : q >= TM.pin ? PN.y : AR.handF.y, c ? -dirf : 1, 0.9 * sc);   // pinned under the fist from the grab until he lands, then under the chest; his body always trails west of the hand, clear of Rex's forearm, so he is seen
      for (let i = 0; i < 16; i++) { const t = i / 15; TP[i * 2 + 1] -= la * 0.35 * sc * (1 - t) * (1 - t); }   // the tail end (t = 0) lifts
      }
    }
    if (Math.round(q * 12) >= 103 && (!DRY || DRY.last)) { DL.bx = ax; DL.by = ay; DL.bh = h; }   // the ball as the duel draws it on its last ticks: drop starts from it (the chunks' dry runs at tick 103 must not overwrite it)
    if (DRY) { CAP = { ax, ay, h, th, px: PV.x, py: PV.y, o: Object.assign({}, DU) }; return; }
    if (!red) for (let e = 0; e < 2; e++) { cutClip(ctx, e === 1); debris(ctx, Math.round(q * 12), Fs, h, 0, 0, false); ctx.restore(); } chips(ctx, h, Fs, 0, 0);   // the pieces on the floor, behind the fighters
    const fl =q < TM.catch ? glow0 : glow0 * (1 - 0.75 * clamp((q - TM.carry) / 1.2, 0, 1));   // the glow dims at the crush and stays dim
    DBG.duel = { g: Object.assign({}, g), tx, ax, ay, h, pose: DU.pose, sc: ob ? sc : 0, dirf, glow: fl, th, pv: { x: PV.x, y: PV.y }, du: DU, venAt1: DU.venAt(1), venAt9: DU.venAt(9), cam: [G.cam, G.zoom, G.zoomDraw] };   // debug record: what the duel drew last
    rexAtCut(ctx, ax, ay, h, DU, ob ? sc : 0, dirf, fl, false, undefined, th || sx !== 1 ? (c2 => { if (th) { c2.translate(PV.x, PV.y); c2.rotate(th); c2.translate(-PV.x, -PV.y); } if (sx !== 1) { c2.translate(hip0, 0); c2.scale(sx, 1); c2.translate(-hip0, 0); } }) : undefined);   // one transform for Rex alone: narrowed about hip0, then turned about PV (rexAtCut takes no twelfth argument)
    if (!red) for (let e = 0; e < 2; e++) { cutClip(ctx, e === 1); warn(ctx, { ax, ay, h, th, px: PV.x, py: PV.y, sx, hx: hip0, o: DU }, h); ctx.restore(); }   // over him: the gap is clipped inside the plate, so under him it would not show; each half through his own clip of the cut, so none of it shows where he is hidden
    if (!red) for (let e = 0; e < 2; e++) { cutClip(ctx, e === 1); debris(ctx, Math.round(q * 12), Fs, h, 0, 0, true); ctx.restore(); }   // the pieces in the air, over both fighters
    delete DU.adjA;
  }

  /* ---- where Obrokxus lands west of Rex and holds (burst's last part, and the duel's opening) ---- */
  const SE = { x: 0, y: 0 };
  const rexX = L => L.x - 0.05 * G.W + 0.2 * G.W + 0.17 * L.h;   // where burst's last frame stood Rex and where the duel opens him
  function heldAt(L, sc) {   // where Obrokxus holds, still, facing him: his middle x and spine y, on the floor west of the void Rex
    const W = G.W, cx = Math.max(0.5 * sc + 0.02 * W, rexX(L) - 0.55 * VK / VBODY * L.h - 0.03 * W - 0.5 * sc);
    SE.x = cx; SE.y = L.y - 0.05 * sc - 0.1 * G.H; return SE;
  }
  /* zoom and its focus for genesis.js, burst/shed (one timeline) and duel */
  function cam(unstepped) {   // unstepped: the camera as before the stretch's stepping, for the aim the lagging zoom follows
    const s = G.secs("burst");
    const n = tick(s);
    if (s >= BS.barge && s <= BS.grab && !G.reduced) G.zoom = 1;   // the hard cut: the lagging zoom is exactly 1 from the barge on
    if (!unstepped && !G.reduced && n >= SRC0 && n < SRC0 + SRC.length) {   // the stretch: the camera is locked, cut or eased on the clock, never filtered
      if (n < 152) return stretchCam(s * 12);   // the camera is the one thing not on twos: eased every frame on the continuous clock (the characters keep their holds)
      if (n >= Math.round(TL * 12)) return duelCam(s);   // the duel: eased on the continuous clock too
      if (n < 172) return camAt(0);   // locked wide (the drawn zoom is G.zoomDraw, the target; G.zoom runs on as before)
      return tlCam(s, smooth(clamp((s * 12 - 171) / 3, 0, 1)));   // the pull-back, eased, whole on tick 174
    }
    if (s < TL) return s <= BS.grab ? (s < CUT_AT || s >= BS.barge || G.reduced ? camAt(0) : emCam(s)) : tlCam(s);   // wide on the tear up to the grab, then the pull-back to the frame the void Rex needs
    return duelCam(s);
  }
  function stretchCam(m) {   // m: burst ticks (fractional), 0 to 152: zoom in 12 to 23 (1 to 2.6), 43 to 53 (to 3.0), pull-back 66 to 100 (to 1.4, the focus from following him to fixed together), then 147 to 152 out to the barge's wide frame, all ease in-out
    const e = (a, b, t0, t1) => mix(a, b, smooth(clamp((m - t0) / (t1 - t0), 0, 1)));
    const z = e(1, 2.6, 12, 23) + e(0, 0.4, 43, 53) + e(0, -1.6, 66, 100) + e(0, -0.4, 147, 152);
    const t = m / 12, A = emCam(t, z, m >= 100), W = G.W, H = G.H;
    if (m > 66 && m < 100) { const B = emCam(t, z, true), u = smooth((m - 66) / 34); A.fx = mix(A.fx, B.fx, u); A.fy = mix(A.fy, B.fy, u); }
    if (m > 147) { const u = smooth(clamp((m - 147) / 5, 0, 1)); A.fx = W / 2 + (1 - u) * (A.fx - W / 2); A.fy = H / 2 + (1 - u) * (A.fy - H / 2); }
    return A;
  }
  function duelCam(s) {
    const d = s - TL, c = camAt(s - SHED);
    if (d >= 1 || !(c.z1 > 1)) return c;
    const e = smooth(clamp(d, 0, 1)), hs = G.reduced ? Math.floor(e * 12) / 12 : e;
    const z = 1 + (tlCam(1e3).z - 1) * (1 - hs);   // the duel's opening: the void Rex is taller than the womb's, so no close frame; the zoom starts where shed's pull-back ended (pivot the frame's middle) and eases to 1 (held steps in reduced motion)
    return { z, z0: c.z0, z1: c.z1, fx: G.W / 2, fy: G.H / 2, gx: c.gx, gy: c.gy };
  }
  const EF = { x: 0, y: 0 };
  function emCam(s, zs, fixed) {   // zs: the stepped zoom on the output tick (the stretch); without it the smooth one   // the emergence: push in on the tear from the cut's opening, follow Obrokxus (continuous clock) out and west, hold close for the change, pull back to 1x by BS.pull
    const c0 = camAt(0), g = wombG(), W = G.W, H = G.H;
    if (!(g.ry > 0 && W > 0 && H > 0)) return c0;
    const sc = OBS * Math.min(2 * g.ry, 0.86 * H), tx = tearX(g), M0 = tx + 0.05 * sc, M1 = 0.25 * W;
    const u = clamp((s - BS.slip) / (WEST - BS.slip), 0, 1);
    const WN = 0.17, NS = 8;   // the target is his place averaged over s +- WN (a function of s alone), so the clamp's knee never steps the camera's speed
    let ex = 0, ey = 0;
    for (let i = 0; i <= NS; i++) { const uu = clamp((s - WN + 2 * WN * i / NS - BS.slip) / (WEST - BS.slip), 0, 1); ex += mix(M0, M1, 1 - (1 - smooth(uu)) * (1 - smooth(uu))); ey += g.cy - 0.12 * H * Math.sin(Math.PI * uu * (1 + uu - uu * uu));
      const tt = s - WN + 2 * WN * i / NS, pf = fleeP(tt);   // he flees west from ob1: the focus follows, a little west of him (lead room)
      ex += pf * (PL.grabX * W - M1) - 0.03 * W * smooth(clamp((tt - BS.ob1) / 0.5, 0, 1)); ey += pf * (0.42 * H - g.cy);
    }
    EF.x = ex / (NS + 1); EF.y = ey / (NS + 1);
    if (fixed) { EF.x = BC.M1 - 110 * W / 2000; EF.y = BC.cy - 30 * W / 2000; }   // the roam's camera: still, a little west and above his spot   // the middle of his flight (u 0 before the slip)
    const zAt = t => t < BS.peek ? mix(1, 2.6, smooth(clamp((t - CUT_AT) / (BS.peek - CUT_AT), 0, 1)))
      : t < BS.ob0 ? mix(2.6, 3.0, smooth(clamp((t - BS.slip) / (BS.ob0 - BS.slip), 0, 1)))
      : 3.0;   // the zoom wanted on screen: held close until BS.hold (the finished red form is held close), then eased back to exactly 1 by pull
    G.zoom = zAt(s);
    const z = zs || G.zoom, zd = z;   // genesis.js eases G.zoom towards the target at rate 3, which lags the pull-back by about a second: the emergence sets it, so the frame is the one described here
    if (!(z > 1.0001)) return { z, z0: c0.z0, z1: c0.z1, fx: W / 2, fy: H / 2, gx: c0.gx, gy: c0.gy };
    /* the world point at the frame's centre: his, easing to the frame's middle as the zoom eases to 1; clamped so the visible world stays in the frame (the centre, not the pivot) */
    const ze = zs || zAt(Math.min(s, BS.hold)), kb = 1;   // the pull-back eases the centre home in time, not through the zoom: the centre at the hold times kb
    const a = smooth(clamp((s - CUT_AT) / 0.6, 0, 1)), mx = 0.5 * W * (1 - 1 / ze), my = 0.5 * H * (1 - 1 / ze);
    const soft = (v, lim) => { const k = 80, b = Math.max(0, lim - k), m = Math.abs(v); return m <= b ? v : Math.sign(v) * (b + (lim - b) * (1 - Math.exp(-(m - b) / Math.max(1, lim - b)))); };   // a knee of 80 px before the limit: same slope where it starts, never past the limit
    const dx = kb * soft(a * (EF.x - W / 2), mx), dy = kb * soft(a * (EF.y - H / 2), my);
    const px = W / 2 + zd * dx / (zd - 1), py = H / 2 + zd * dy / (zd - 1);   // the pivot that puts that point in the middle (inside the frame: |d| <= W/2 (1 - 1/Z))
    const f = Math.max(0.001, clamp((zd - c0.z0) / Math.max(0.001, c0.z1 - c0.z0), 0, 1));
    return { z, z0: c0.z0, z1: c0.z1, fx: W / 2 + (px - W / 2) / f, fy: H / 2 + (py - H / 2) / f, gx: c0.gx, gy: c0.gy };
  }
  let VTOP = null;
  function tlCam(s, uo) {  // after the grab: the zoom eases by set to the one that keeps the void Rex's top 0.04 H inside the frame (never below 1), the pivot from the tear to the frame's middle, then holds
    const g = wombG(), W = G.W, H = G.H, c0 = camAt(BURST);
    if (!(g.ry > 0 && W > 0 && H > 0)) return c0;
    if (!VTOP) VTOP = Math.max.apply(null, GenVoidForms.rexVoidPolys({ pose: "clutch", face: -1, raise: 1 }).polys.map(l => Math.max.apply(null, l[1].map(p => p[1]))));
    const L = landing(g), yt = L.y - VTOP * L.h * VK / VBODY / 1000, dy = H / 2 - yt;
    const zs = clamp(dy > 0 ? 0.46 * H / dy : c0.z, 1, c0.z);
    const u = uo != null ? uo : G.reduced ? 1 : smooth(clamp((s - BS.grab) / (BS.set - BS.grab), 0, 1)), z = mix(1, zs, u), f = clamp((z - c0.z0) / Math.max(0.001, c0.z1 - c0.z0), 0, 1);
    const px = mix(tearX(g), W / 2, u), py = mix(g.cy, H / 2, u), fo = Math.max(f, 0.001);
    return { z, z0: c0.z0, z1: c0.z1, fx: W / 2 + (px - W / 2) / fo, fy: H / 2 + (py - H / 2) / fo, gx: c0.gx, gy: c0.gy };
  }
  function camAt(s) {
    const g = wombG(), W = G.W, H = G.H;
    if (!(g.ry > 0 && W > 0 && H > 0)) return { z: s >= BURST + DUEL ? 1.25 : 1, z0: 1, z1: 1, fx: W / 2, fy: H / 2 };   // a seek straight to drop must not start at 1 and push in to the duel's 1.25; before the first resize a NaN here would stick in G.zoom for good
    const L = landing(g), h = L.h, gr = { x: (L.gx + L.cx) / 2, y: (L.gy + L.cy) / 2 };   // the camera closes between the landed fist and his chest
    /* the wide view is the 1x frame; the push-in to the fist is done 0.3 s before the beat ends */
    const z0 = 1, z1 = clamp(1.7 * H / h, 1, 1.8);   // 1.8 keeps the fist and the chest both in the close frame
    const hs = t => { const e = smooth(clamp(t, 0, 1)); return G.reduced ? Math.floor(e * 12) / 12 : e; };   // held steps in reduced motion only
    const wide = mix(z1, 1, 0.3);   // the recoil's push-in stops here
    let k = 0, zg = 0;   // the 1x frame before the duel (burst and shed pull back in tlCam)
    const d = s - BURST;
    if (s >= BURST) { k = d < 1 ? ((wide - 1) / (z1 - 1)) * (1 - hs(d)) : 0; zg = d >= TM.gate0 ? 0.25 * hs((d - TM.gate0) / (DUEL - TM.gate0)) : 0; }   // the duel: close, the pull-back to the wide shot, wide to the slam, then in on the gate (at most 1.5)
    if (s >= BURST + DUEL) { k = 0; zg = 0.25 * Math.min(G.reduced ? 11 / 12 : 1, 1 - hs((s - BURST - DUEL - DD.dieA) / (DD.camB - DD.dieA))); }   // drop: starts where the duel ends (the whole 0.25 push, 1.25, about the gate; in reduced motion its last held step, 11/12 of it) and pulls back to 1 as he dies
    /* the close view: the pivot that puts the fist in the middle of the frame at z1 (fx, fy are that pivot) */
    /* a pivot outside the frame pulls the view past the painted scene: clamp it, the fist then sits off-centre */
    const px = clamp((0.5 * W - z1 * gr.x) / (1 - z1), 0, W), py = clamp((0.5 * H - z1 * gr.y) / (1 - z1), 0, H);
    let fx = px, fy = py;
    if (s < BURST && z1 > 1.001) {   // the peek and the pull-back pivot on the tear (genesis.js blends the pivot as W/2 + f (fx - W/2), f from the eased zoom)
      const fz = clamp(((G.zoomDraw || G.zoom || 1) - z0) / (z1 - z0), 0, 1);
      if (fz > 0.05) { fx = 0.5 * W + (tearX(g) - 0.5 * W) / fz; fy = 0.5 * H + (g.cy - 0.5 * H) / fz; }
    }
    const zz = mix(z0, z1, k) + zg;
    if (s >= BURST && d >= TM.gate0 && zz > 1) {   // the push-in on the gate pivots on the east edge at the hole's height (genesis.js blends the pivot as W/2 + f (fx - W/2), f = (z - z0) / (z1 - z0)), so the body keeps its east cut and only grows west
      const zd = G.zoomDraw ? zz : G.zoom > 1 ? G.zoom : zz;   // the stretch draws G.zoomDraw (this zz), so f comes from it and the pivot holds inside the tick; in the gate push-in and the drop genesis.js's blend uses the eased G.zoom, which lags the target: take f from it (in both, so the cut between them does not move the pivot), or the pivot slips east of W and the ground leaves a gap at the east edge
      const f = clamp((zd - z0) / Math.max(0.001, z1 - z0), 0, 1);
      if (f > 0) { fx = 0.5 * W + 0.5 * W / f; fy = 0.5 * H + (g.cy - 0.5 * H) / f; }
    }
    return { z: zz, z0, z1, fx, fy, gx: L.gx, gy: L.gy };
  }

  const LF = { n: null, hip: null, fist: null, ob: null, air: {} }, PBA = {}, API = { probeWant: false }; let BASE = null;   // the probe's record of the last frame drawn, filled only while GenRexOut.probeWant is set (cshot.py --dump sets it)
  function seen(ctx, o, x, y, h, c) {   // Rex's hip and near fist in scene px, under whatever transform he is drawn with; c: the change figure at c
    if (!API.probeWant || DRY || !BASE) return;
    const ch = n => { const q = GenVoidForms.rexChangeAnchor(h, o, c, n, {}); return { x: x + q.x, y: y + q.y }; };
    const a = c !== undefined ? { grip: ch("grip"), waist: ch("waist") } : o.k ? GenVoidForms.rexVoidAnchors(x, y, h, o, PBA) : GenDuo.rexAnchors(x, y, h, o, PBA), M = BASE.inverse().multiply(ctx.getTransform()), at = p => { const q = M.transformPoint(p); return [q.x, q.y]; };
    LF.fist = at(a.grip); LF.hip = a.waist ? at(a.waist) : null;
    const T = ctx.getTransform(), cv = k => { const p = c !== undefined ? ch(k) : a[k]; if (!p || !isFinite(p.x)) return null; const q = T.transformPoint(p); return [q.x, q.y]; };
    LF.soles = [cv("footF"), cv("footB")]; LF.hands = [cv("grip"), cv("handF"), cv("handB")]; LF.chest = cv("chest");
    const ang = (p, q) => p && q ? Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI : null, J = {};
    ["F", "B"].forEach(m => { J["uArm" + m] = ang(cv("shoulder" + m), cv("elbow" + m)); J["fArm" + m] = ang(cv("elbow" + m), cv("wrist" + m)); });
    J.torso = ang(cv("waist"), cv("chest"));
    if (c === undefined) {   // the rig's own rows (a copy: adj writes into the joints it is given)
      const o2 = o.jj ? Object.assign({}, o, { jj: JSON.parse(JSON.stringify(o.jj)) }) : o, R = o.k ? GenVoidForms.rexVoidJoints(o2) : GenDuo.rexJoints(o2), turn = Math.atan2(T.b, T.a) * 180 / Math.PI;
      for (const n in R) for (let i = 0; i + 3 < R[n].length; i += 2) J[n + i / 2] = ang([R[n][i], R[n][i + 1]], [R[n][i + 2], R[n][i + 3]]) + turn;
    }
    LF.joints = J;
  }
  function probe() { return !API.probeWant || LF.n === null ? null : { n: LF.n, hip: LF.hip, fist: LF.fist, ob: LF.ob, pieces: Object.keys(LF.air).length, soles: LF.soles, hands: LF.hands, chest: LF.chest, joints: LF.joints, cam: LF.cam, src: LF.src }; }
  function draw(ctx) {
    const s = G.secs("burst"), W = G.W, H = G.H, red = G.reduced;
    IMPH = 0;   // before any return: a jump out of an impact frame must not leave the field up
    if (s <= 0) return;
    if (API.probeWant) { LF.n = s * 12; LF.src = src(s); LF.hip = LF.fist = LF.ob = LF.soles = LF.hands = LF.chest = LF.joints = null; LF.air = {}; BASE = ctx.getTransform(); LF.cam = { x: BASE.e, y: BASE.f, zoom: BASE.a }; }
    if (s >= TL + DUEL) { const n = tick(s) - SRC0; const d = n < SRC.length ? (SRC[n] - DROP0) / 12 : s - TL - DUEL; drop(ctx, d, red ? d : srcC(s) - TL - DUEL); return; }   // drop (on the table: the drawing's own time), then the land and after: he stays in the hole
    TFZ = s < (SRC0 + SRC.length) / 12 ? hitStop(s) : 0;   // the wave's own clock rejoins the true one at the stretch's end
    if (s < TL) { burst(ctx, s); if (API.probeWant && s >= BS.peek && TP.length) LF.ob = [TP[30], TP[31]]; impactLayers(ctx, s); return; }   // burst and shed: one timeline
    duel(ctx, src(s) - TL, src(s - 1 / 12) < src(s)); if (API.probeWant) LF.ob =[TP[30], TP[31]]; impactLayers(ctx, s);   // the duel on the table too: the drawing's own time
  }

  /* the impact frames (output ticks 151, the grab, 156, the landing, 183, the bite, and 257, the pin): the real figures at this tick, same camera and shake, drawn again into two offscreen layers (Rex with his chips and rubble, Obrokxus) and filled flat; impact() lays them over a flat field after everything else */
  function impactLayers(ctx, s) {
    const au = shake(), n = tick(s);
    if (!au || (n !== 169 && n !== 174 && n !== 201 && n !== 275)) return;
    IMPH = au.h < 1 / 24 ? 1 : 2;
    const cv = ctx.canvas, m = ctx.getTransform();
    for (let i = 0; i < 2; i++) {
      if (!IMPV[i]) IMPV[i] = document.createElement("canvas");
      const c = IMPV[i];
      if (c.width !== cv.width || c.height !== cv.height) { c.width = cv.width; c.height = cv.height; }
      const o = c.getContext("2d");
      o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, c.width, c.height); o.setTransform(m);
      try {   // a throw in the pass must not leave IMP set (every later frame would skip the tear, rubble or Obrokxus)
        IMP = i + 1; if (s < TL) burst(o, s); else duel(o, src(s) - TL); IMP = 0;
        o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = "source-in";
        o.fillStyle = i ? "#e2303c" : IMPH === 1 ? "#090a0e" : "#4d6f58";   // Obrokxus red; Rex black on the moss, BARK_LIT on the black
        o.fillRect(0, 0, c.width, c.height);
      } finally { IMP = 0; o.restore(); }
    }
  }
  function impact(ctx) {   // genesis.js calls it last in the scene, at the base transform: the flat field over the whole canvas, then the two silhouettes
    if (!IMPH) return false;
    ctx.save();
    ctx.fillStyle = IMPH === 1 ? "#7c8a3e" : "#090a0e";
    ctx.fillRect(-20, -20, G.W + 40, G.H + 40);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.drawImage(IMPV[0], 0, 0); ctx.drawImage(IMPV[1], 0, 0);
    ctx.restore();
    return true;   // genesis.js drops the overlay's scrim while it shows
  }

  const SHX = { 30: 14, 31: -9, 32: 5, 33: -2, 152: -14, 153: 9, 154: -5, 155: 2, 172: 14, 173: -9, 271: 5, 272: -2, 278: 14, 279: -9, 280: 5, 281: -2 }, SHY = { 250: 5, 251: -2, 253: 5, 254: -2, 260: 5, 261: -2, 296: 4, 297: -2, 305: 4, 306: -2, 314: 4, 315: -2, 323: 4, 324: -2, 332: 4, 333: -2, 341: 4, 342: -2, 350: 4, 351: -2, 359: 9, 360: -5, 361: 2, 366: 14, 367: -9, 368: 5, 369: -2, 177: 14, 178: -9, 179: 5, 180: -2, 204: 14, 205: -9, 206: 5, 207: -2 };   // the authored shake, px at 1080 high, by output tick
  function shake() {   // null outside the stretch (genesis.js keeps its random shake there); inside, the authored offset
    const n = tick(G.secs("burst"));
    if (G.reduced || n < SRC0 || n >= SRC0 + SRC.length) return null;
    const k = G.H / 1080, h = G.secs("burst") - n / 12;   // h: how far into the tick (never a wrapped remainder at an edge)
    const y = n >= 296 && n <= 351 ? mix(SHY[n] || 0, SHY[n + 1] || 0, smooth(clamp(h * 12, 0, 1))) : SHY[n] || 0;   // the walk's shake builds up in the tick before each plant and settles after it (approved); the other impacts stay held
    return { x: (SHX[n] || 0) * k, y: y * k, h };
  }

  function landNow() { const s = G.secs("burst"), n = tick(s); return !G.reduced && n >= LAND0 && n < SRC.length ? srcC(s) - LAND0 / 12 : null; }   // genesis.js: the land's seconds on the table's continuous clock (null off it)

  return Object.assign(API, { draw, cam, cutPath, cutGeom, src, shake, impact, landNow, probe, DBG });
})();

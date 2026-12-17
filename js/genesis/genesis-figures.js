/* genesis-figures.js — flat silhouettes for the cutscene's cast. Every
   painter takes screen coordinates: `y` is the FOOT line (hem/feet) and
   `h` the figure's full height in px. Lit left third, hard shade right.
   genesis-titans.js adds drawTitan and drawHound to the same object. */
window.GenFig = window.GenFig || {};
(function (F) {
  const G = window.Gen;
  const { clamp, mix, smooth } = Util;
  const { litShade, circle } = Paint;
  const { flatGlow, mixHex } = GenPaint;

  function tracePoly(ctx, pts) {
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
  }
  function fillPoly(ctx, pts, fill) {
    ctx.beginPath(); tracePoly(ctx, pts);
    ctx.fillStyle = fill; ctx.fill();
  }
  function shadedPoly(ctx, pts, xSplit, lit, shade) {
    litShade(ctx, () => { ctx.beginPath(); tracePoly(ctx, pts); }, xSplit, lit, shade);
  }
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
  F.fillPoly = fillPoly; F.shadedPoly = shadedPoly; F.quad = quad; F.withTilt = withTilt;

  /* ---- gods: light spill, optional wings, robe, arms (one may reach
     toward a target), head, optional crown ---- */
  F.drawGod = function drawGod(ctx, x, y, h, style, o) {
    o = o || {};
    /* a named god has its own painter (genesis-gods.js); the robed
       figure below is the fallback */
    const own = o.kind && F.GOD_PAINT && F.GOD_PAINT[o.kind];
    if (own) { own(ctx, x, y, h, style, o); return; }
    const a = o.a ?? 1, f = o.face || 1, ph = o.ph || 0, tilt = o.tilt || 0;
    if (a < 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    withTilt(ctx, x, y, tilt * f, () => {
      flatGlow(ctx, x, y - 0.25 * h, 0.36 * h, style.glow, 0.22);

      if (o.wings) {
        ctx.globalAlpha = a * 0.75;
        for (const s of [-1, 1]) {
          const flap = 0.05 * h * Math.sin(G.t * 2.2 + ph);
          fillPoly(ctx, [
            [x + s * 0.18 * h, y - 0.66 * h],
            [x + s * 0.55 * h, y - 0.95 * h + flap],
            [x + s * 0.66 * h, y - 0.70 * h + flap * 0.5],
            [x + s * 0.50 * h, y - 0.48 * h],
          ], style.shade);
        }
        ctx.globalAlpha = a;
      }

      const sw = 0.02 * h * Math.sin(G.t * 1.3 + ph);
      shadedPoly(ctx, [
        [x - 0.31 * h + sw, y], [x - 0.22 * h, y - 0.30 * h], [x - 0.18 * h, y - 0.66 * h],
        [x - 0.07 * h, y - 0.74 * h], [x + 0.07 * h, y - 0.74 * h], [x + 0.18 * h, y - 0.66 * h],
        [x + 0.22 * h, y - 0.30 * h], [x + 0.31 * h + sw, y],
        [x + 0.16 * h, y - 0.035 * h], [x, y], [x - 0.16 * h, y - 0.035 * h],
      ], x - 0.09 * h, style.lit, style.shade);

      const shL = [x - 0.18 * h, y - 0.66 * h], shR = [x + 0.18 * h, y - 0.66 * h];
      let hL = [x - 0.28 * h, y - 0.34 * h], hR = [x + 0.28 * h, y - 0.34 * h];
      let reachHand = null, reachAmt = 0;
      if (o.reach && o.reach.amt > 0) {
        reachAmt = o.reach.amt;
        const sh = f === 1 ? shR : shL, rest = f === 1 ? hR : hL;
        const dx = o.reach.x - sh[0], dy = o.reach.y - sh[1], len = Math.hypot(dx, dy) || 1;
        const tx = sh[0] + dx / len * 0.44 * h, ty = sh[1] + dy / len * 0.44 * h;
        reachHand = [mix(rest[0], tx, reachAmt), mix(rest[1], ty, reachAmt)];
        if (f === 1) hR = reachHand; else hL = reachHand;
      }
      fillPoly(ctx, quad(shL[0], shL[1], hL[0], hL[1], 0.075 * h), style.lit);
      fillPoly(ctx, quad(shR[0], shR[1], hR[0], hR[1], 0.075 * h), style.shade);
      if (reachHand) {
        flatGlow(ctx, reachHand[0], reachHand[1], 0.07 * h, style.glow, reachAmt);
        ctx.globalAlpha = reachAmt * a;
        circle(ctx, reachHand[0], reachHand[1], 0.025 * h, style.core);
        ctx.globalAlpha = a;
      }

      const hx = x, hy = y - 0.86 * h;
      flatGlow(ctx, hx, hy, 0.44 * h, style.glow, 0.85);
      litShade(ctx, () => { ctx.beginPath(); ctx.arc(hx, hy, 0.11 * h, 0, Math.PI * 2); },
        x + 0.02 * h, style.core, mixHex(style.core, style.lit, 0.35));

      if (o.crown) {
        ctx.globalAlpha = 0.9 * a;
        if (o.crown === "bars") {
          const sway = (3 * Math.PI / 180) * Math.sin(G.t * 0.9 + ph);
          for (const d of [-52, -26, 0, 26, 52]) {
            const ang = -Math.PI / 2 + d * Math.PI / 180 + sway;
            fillPoly(ctx, quad(
              hx + Math.cos(ang) * 0.15 * h, hy + Math.sin(ang) * 0.15 * h,
              hx + Math.cos(ang) * 0.31 * h, hy + Math.sin(ang) * 0.31 * h, 0.02 * h
            ), style.core);
          }
        } else if (o.crown === "rings") {
          const breathe = 1 + 0.25 * Math.sin(G.t * 1.1 + ph);
          ctx.globalAlpha = 0.6 * a;
          ctx.strokeStyle = style.core; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.ellipse(hx, hy, 0.20 * h, 0.06 * h * breathe, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(hx, hy, 0.29 * h, 0.09 * h * breathe, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.globalAlpha = 0.9 * a;
        } else if (o.crown === "orbit") {
          const base = G.t * 1.6 + ph;
          for (let k = 0; k < 3; k++) {
            const ang = base + k * (Math.PI * 2 / 3);
            circle(ctx, hx + Math.cos(ang) * 0.21 * h, hy + Math.sin(ang) * 0.21 * h, 0.022 * h, style.core);
          }
        } else if (o.crown === "clock") {
          ctx.globalAlpha = 0.7 * a;
          ctx.strokeStyle = style.core; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(hx, hy, 0.21 * h, 0, Math.PI * 2); ctx.stroke();
          ctx.globalAlpha = 0.9 * a;
          const hAng = G.t * 2.4;
          ctx.beginPath(); ctx.moveTo(hx, hy);
          ctx.lineTo(hx + Math.cos(hAng) * 0.19 * h, hy + Math.sin(hAng) * 0.19 * h);
          ctx.stroke();
        } else if (o.crown === "petals") {
          for (let k = 0; k < 6; k++) {
            const ang = k * (Math.PI * 2 / 6) + G.t * 0.3;
            const bx = hx + Math.cos(ang) * 0.15 * h, by = hy + Math.sin(ang) * 0.15 * h;
            const tx = hx + Math.cos(ang) * 0.30 * h, ty = hy + Math.sin(ang) * 0.30 * h;
            const px = -Math.sin(ang) * 0.02 * h, py = Math.cos(ang) * 0.02 * h;
            fillPoly(ctx, [[bx - px, by - py], [bx + px, by + py], [tx, ty]], style.core);
          }
        } else if (o.crown === "spikes") {
          for (let k = 0; k < 7; k++) {
            const ang = -Math.PI / 2 - (200 * Math.PI / 180) / 2 + (200 * Math.PI / 180) * (k / 6);
            const len = mix(0.09 * h, 0.16 * h, k / 6) * (0.8 + 0.2 * Math.sin(G.t * 9 + k));
            const bx = hx + Math.cos(ang) * 0.12 * h, by = hy + Math.sin(ang) * 0.12 * h;
            const tx = hx + Math.cos(ang) * (0.12 * h + len), ty = hy + Math.sin(ang) * (0.12 * h + len);
            const px = -Math.sin(ang) * 0.025 * h, py = Math.cos(ang) * 0.025 * h;
            fillPoly(ctx, [[bx - px, by - py], [bx + px, by + py], [tx, ty]], k % 2 === 0 ? style.core : style.lit);
          }
        }
      }
    });
    ctx.restore();
  };
  /* jump squash for a warlock: tt = seconds from lift-off (negative before), tl = seconds from touch-down
     (null for none). Crouch 0.18 s before, stretch easing out over 0.2 s, landing squash with one small overshoot over 0.25 s. */
  F.jumpSquash = function jumpSquash(tt, tl) {
    if (tt >= -0.18 && tt < 0) { const k = smooth((tt + 0.18) / 0.18); return [1 + 0.10 * k, 1 - 0.15 * k]; }
    if (tt >= 0 && tt < 0.2) { const k = smooth(1 - tt / 0.2); return [1 - 0.05 * k, 1 + 0.08 * k]; }
    if (tl != null && tl >= 0 && tl < 0.25) {
      const u = tl / 0.25;
      let d = (1 - u) * Math.cos(u * 1.5 * Math.PI);
      if (d < 0) d *= 0.35;
      return [1 + 0.12 * d, 1 - 0.18 * d];
    }
    return null;
  };
  /* warlock looks: one caricature silhouette each, in figure space
     ([across toward the facing side, up], units of h; a third value marks a
     hem point that sways and lifts). robe + hood fill as one lit/shade
     shape; marks sit on it, in order: [fill, shape] with fill "lit",
     "shade", "core", "void", "fold", "glow", "steel" (a point list painted
     through the body's lit/shade split in steel), a [lit, shade] colour pair (a point
     list painted through the same split in those two colours) or a colour, and shape a point
     list, {e:[cx,cy,rx,ry]}, {c:[cx,cy,r]} or {r:[cx,cy,rx,ry,w]} (a stroked ring, line width w in units of h).
     rigid: true = the figure is never scaled (no slump squash): it only moves and turns. xsOut: true = the xsFace split sits outside the body, so each pair paints only its showing colour.
     back: an optional list of marks drawn behind the body. xs: optional, where the light split sits, in h from the centre (default -0.07).
     xsFace: xs flips with the facing; past the figure's width it picks the first colour of every pair facing right, the second facing left.
     noStaff: optional, true draws no shaft and no gem (the figure hangs without a staff). */
  F.WARLOCK_LOOKS = {
    /* Mordrial r50: one closed white hooded cloak, big square shoulders, a straight taper to a hem barely wider, split white on the
       screen left and red on the right whichever way he faces (every body fill is a pair), an empty black face with a flat chin, no hands.
       Cast: the cloak parts on black and a half white half red star hangs in it. No arms, staff, eyes or halo; the split sits beyond him (xsFace). */
    mordrial: {
      xs: 0.6, xsFace: true, xsOut: true, lit: "#ece2d4", shade: "#a3101c",
      rigid: true,
      robe: [[-0.004, 1.285], [-0.066, 1.222], [-0.112, 1.130], [-0.120, 1.045], [-0.122, 1.000], [-0.200, 0.972], [-0.272, 0.925], [-0.298, 0.845], [-0.280, 0.730], [-0.236, 0.570], [-0.200, 0.400], [-0.196, 0.240], [-0.250, 0.105], [-0.400, -0.010, 1], [-0.140, 0.055], [0.004, 0.000, 1], [0.034, 0.180], [0.016, 0.360], [0.032, 0.560], [0.020, 0.760], [0.038, 0.905], [0.036, 1.172]],
      hood: [[-0.004, 1.285], [-0.066, 1.222], [-0.112, 1.130], [-0.120, 1.045], [-0.122, 1.000], [0.018, 0.905], [0.016, 1.172]],
      marks: [
        [["#a3101c", "#ece2d4"], [[-0.004, 1.285], [0.016, 1.172], [0.018, 0.905], [0.000, 0.760], [0.012, 0.560], [-0.004, 0.360], [0.014, 0.180], [0.004, 0.000, 1], [0.110, 0.052], [0.225, 0.002, 1], [0.192, 0.150], [0.188, 0.320], [0.200, 0.440], [0.238, 0.580], [0.280, 0.735], [0.298, 0.845], [0.274, 0.922], [0.204, 0.970], [0.134, 1.000], [0.134, 1.045], [0.124, 1.130], [0.072, 1.215]]],
        [["#c4b7a8", "#a3101c"], [[-0.070, 0.790], [-0.112, 0.620], [-0.090, 0.420], [-0.110, 0.230], [-0.140, 0.055], [-0.068, 0.028], [-0.056, 0.230], [-0.038, 0.420], [-0.058, 0.620]]],
        [["#a3101c", "#c4b7a8"], [[0.080, 0.790], [0.120, 0.620], [0.090, 0.420], [0.102, 0.230], [0.110, 0.052], [0.056, 0.026], [0.054, 0.230], [0.036, 0.420], [0.062, 0.620]]],
        [["#5c0810", "#ece2d4"], [[0.072, 1.215], [0.100, 1.120], [0.106, 1.035], [0.092, 0.965], [0.170, 0.925], [0.216, 0.850], [0.206, 0.740], [0.162, 0.580], [0.126, 0.420], [0.120, 0.220], [0.110, 0.052], [0.225, 0.002, 1], [0.192, 0.150], [0.188, 0.320], [0.200, 0.440], [0.238, 0.580], [0.280, 0.735], [0.298, 0.845], [0.274, 0.922], [0.204, 0.970], [0.134, 1.000], [0.134, 1.045], [0.124, 1.130]]],
        [["#ece2d4", "#5c0810"], [[-0.066, 1.222], [-0.084, 1.120], [-0.092, 1.035], [-0.080, 0.965], [-0.160, 0.925], [-0.210, 0.850], [-0.200, 0.740], [-0.156, 0.580], [-0.124, 0.420], [-0.124, 0.230], [-0.140, 0.055], [-0.400, -0.010, 1], [-0.250, 0.105], [-0.196, 0.240], [-0.200, 0.400], [-0.236, 0.570], [-0.280, 0.730], [-0.298, 0.845], [-0.272, 0.925], [-0.200, 0.972], [-0.122, 1.000], [-0.120, 1.045], [-0.112, 1.130]]],
        ["void", [[0.016, 1.172], [-0.036, 1.112], [-0.050, 1.040], [-0.034, 0.968], [-0.004, 0.912], [0.040, 0.912], [0.066, 0.968], [0.080, 1.040], [0.066, 1.112]]],
      ],
      parts: {
        stand: [],
        cast: [
          ["void", [[0.018, 0.885], [-0.058, 0.790], [-0.082, 0.680], [-0.052, 0.500], [-0.002, 0.300], [0.056, 0.500], [0.094, 0.680], [0.074, 0.790]]],
          [["#a3101c", "#ece2d4"], [[0.006, 0.800], [0.022, 0.696], [0.062, 0.680], [0.022, 0.664], [0.006, 0.560]]],
          [["#ece2d4", "#a3101c"], [[0.006, 0.800], [-0.010, 0.696], [-0.050, 0.680], [-0.010, 0.664], [0.006, 0.560]]],
        ],
        tip: { stand: [0.006, 0.680], cast: [0.006, 0.680] },
      },
    },
    /* Cadmus: the tall thin one. A long cloak down his back to one low point, its hem shadow a wedge across the front, a thin train,
       three shallow hem teeth; a narrow peaked hood; one curved bone horn grows out of the dark of the face, over the hood edge (tip 1.36 h); r31: the horn gets three ridge marks, a hem band closes the cape's wedge fold.
       Face: a flat-topped triangle void in a deep cowl (the fold cut deeper) with a lit lining strip on its right, to a pointed chin, two level almond eyes in his own orange; one horn grows straight out of the dark of his face (base in the void's top corner), over the hood edge; two hanging creases to the hem notches (r37); r38: the two creases in hard reds, bigger; r39: wider, as tapered bands to the hem notches; r2 polish (2026-12-10): horn root 1.6x with lit and shade sides and three ridges; hood one leaning peak with a deeper cowl; back flap in two facets; robe in a lit front panel, a shade wedge and a darkest wedge to the hem notches; slight A-line, a shorter ground point; r3 (2026-12-10, "the horn ... is 2 big"): horn about half as tall and thinner (tip 1.284, under the hood peak), two ridges; face void a bit bigger; a notch in the back flap's hem; ground point -0.27; r4 polish (2026-12-10, "still need more poliush"): a front shoulder that tapers down the chest (lit top plane, the hood throws a dark band under it), a fold from the back flap's hem notch and its tip turned over, a lit cap plane on the hood peak; r5 (2026-12-10, "work further on the face and horn"): a hard darkest-red cowl, a brow dip in the void's top edge, slanted blade eyes, the horn a smooth tapering crescent whose narrow root grows from under a dark cowl socket, two ridges; r6 (2026-12-10, r5 rejected: "the horn doesnt come out right and his face is just a weird triangle, with a weird shadow on top"): no dark cowl band; the face a hooded shield (arched brim, cheeks, jaw to a pointed chin) with the lit lining on its right, r5's blade eyes; the horn a short crescent breaking out through a torn hole in the hood above the face, a lit cloth lip lifted beside it, three ridges; r7 (2026-12-10, "the horn is not coming from his face dude, or forehead"): the horn grows from the middle of his forehead, in the dark of the face above the eyes (the face's brim arched higher to give a forehead), sweeping forward over the hood edge and curling up; the torn hole and lip gone; r8 (2026-12-10, "ur classic dude with 1 horn instead of 2 ... the horn should not be centred"): one classic devil horn at the right side of his head, its root hidden behind the hood (a back mark), sweeping out over the hood's front slope and curling up, three ridges; r9 (2026-12-10, r8 "coming out of the clothing"): the horn's root in the dark of his head at the temple (the face's upper-right corner, drawn under the void), out over the lining and hood edge, curling up; no back mark; r10 ("smaller ... the perspective is wrong"): from the same root the horn turns up at once (front view), tip 1.258, two ridges; r11 ("it needs to come from his forehead ... from the dark of his face, and it gets like cut"): the whole rounded root in the dark of the forehead above the right eye, drawn over the void, rising over the brim, tip 1.272; r12 ("rotate it out a bit"): r11's horn turned 15 degrees outward about its root; r13 ("a tiny bit more to the right"): the whole horn moved 0.008 right, 0.002 down; r14 ("curl a bit more"): bent about its root, the middle out and the tip hooked up (tip 1.266); r15 (r14 "odd against the dark face"): two flat dark steps on the root; r16 (r15 "feels like a gradient"): one hard shadow in one dark value instead, the whole root over the void plus a wedge tapering out along the horn's under (shade) side; r17 ("polish the red ... weird square dark shadow"): the hood's right side rounded out (no straight drop), a lit drape under the chin along the face's edge, a mid-red brow plane over the face and a mid-red chest plane, a dark sliver where the hood turns away, the flat band under the hood now a tapered hem shadow; r18 (owner's pick "staff in hand"): an arm out to the staff, a wide sleeve with a lit top plane and a hanging mouth, a hand in the void's black closed round the shaft (`arm.t` along the staff); r19 (pick "body shape"): the front edge pulled in at the waist (0.073 at 0.55) and swept out to a hem point at the staff's foot (0.24), one deep fold opening into that flare; r20 (pick "hood edge"): the hood's flat bottom shelf now curves down over the shoulder (0.982 at the chin to 0.918 at the outline), the hood shadow following it, r4's lit shoulder laid along the hood's end, the sleeve leaving from under the shadow; r21 (pick "chest crease"): the long diagonal slash across the chest replaced by two thin creases from the armpit; r22 (r21 "not sure it got better"): the creases gone too, the cloth under the arm falls into one broad darkest-red core shadow down the front edge from the armpit to the waist, meeting r19's fold; r24 (sketch, after r23's wraith head was rejected): the hood peak pulled forward over the face, the head in two reds (lit left of one line from the peak, shade right; the mid brow band and lit peak cap gone), the void a kite tilted up under the brim with no lit lining on its right, eyes 20% bigger, horn unchanged. r26 (whole new figure from the owner's wraith reference): robe falls near-straight, one mantle draped from the hood, lower on the arm side, its own edge torn in uneven tips (three long strips) over a thin shadow, uneven torn hem slivers and two trailing back strands, tapered vertical bands tucked under the tips and running into the hem valleys, a darkest-red rim round the void, small slanted almond eyes, the arm a thin ragged strip; horn and void unchanged. xs: his column is thin, so the light split sits further in (a third of it lit, not a sliver). r27 (r26 "taller thinner, the arm sucks"): everything under the hood 1.12x taller and 0.82x narrower, the head lifted rigidly with the hood base (peak 1.453), the back shoulder one slope, the staff raised and moved in; the arm a long thin sleeve with a lit top plane, torn strips hanging from its underside, long void fingers round the shaft. */
    /* r35: the hood traced from the owner's hood photo (flat polygons read off the photo): a small rounded crown, long folds fanning down from it, a tall ragged dark slit from under the crown to the chest, the hood running straight into the shoulders with no neck, a torn uneven hem with its cast shadow on the mantle; the r34 horn, moved (0.010, 0.007), root in the dark. */
    /* r30: no eyes, a tall narrow void slot in a dark lining, the hood falls in torn panels over the chest and shoulder, a lit fold down the front edge, the horn moved into the hood's side under a raised bump */
    /* r29 head (r28 study h4, owner's pick): a leaning peak with a hooked front, lit/mid/shade planes cut on diagonals,
       a scowling wedge void, slanted orange eyes each in a flat #a3101c ring; the r16 horn unchanged */
    cadmus: {
      xs: 0.30, xsFace: true,
      robe: [[-0.120, 1.060], [-0.155, 0.905], [-0.188, 0.790], [-0.186, 0.620], [-0.176, 0.470], [-0.212, 0.270], [-0.246, 0.022, 1], [-0.252, -0.043, 1], [-0.095, 0.130], [-0.060, 0.018, 1], [-0.009, 0.085], [0.026, 0.004, 1], [0.048, 0.180], [0.170, 0.028, 1], [0.152, 0.918], [0.136, 1.020], [0.100, 1.060]],
      hood: [[0.0134, 1.4460], [-0.0054, 1.4370], [-0.0244, 1.4250], [-0.0379, 1.4100], [-0.0527, 1.3875], [-0.0730, 1.3650], [-0.0864, 1.3425], [-0.1026, 1.3200], [-0.1013, 1.2975], [-0.1030, 1.2750], [-0.1080, 1.2300], [-0.1150, 1.1850], [-0.1230, 1.1400], [-0.1320, 1.0950], [-0.1410, 1.0500], [-0.1480, 1.0050], [-0.1530, 0.9600], [-0.1550, 0.9050], [-0.1410, 0.9480], [-0.1140, 0.9400], [-0.0980, 0.8500], [-0.0840, 0.9330], [-0.0700, 0.9530], [-0.0400, 0.9430], [-0.0300, 0.9030], [-0.0200, 0.9580], [0.0100, 0.9700], [0.0240, 0.9380], [0.0360, 0.9730], [0.0660, 0.9880], [0.0800, 0.9530], [0.0920, 1.0030], [0.1220, 1.0220], [0.1320, 0.9900], [0.1360, 1.0200], [0.1280, 1.0500], [0.1140, 1.0950], [0.1030, 1.1400], [0.0940, 1.1850], [0.0890, 1.2300], [0.0880, 1.2750], [0.0890, 1.2975], [0.0931, 1.3200], [0.0931, 1.3425], [0.0850, 1.3650], [0.0688, 1.3875], [0.0540, 1.4100], [0.0458, 1.4250], [0.0364, 1.4370], [0.0270, 1.4460]],
      marks: [
        ["#801019", [[0.0134, 1.446], [-0.032, 1.300], [-0.058, 1.150], [-0.100, 0.980], [-0.122, 0.830], [-0.085, 0.690], [-0.060, 0.560], [-0.092, 0.420], [-0.080, 0.260], [-0.095, 0.130], [-0.060, 0.018, 1], [-0.009, 0.085], [0.026, 0.004, 1], [0.048, 0.180], [0.170, 0.028, 1], [0.152, 0.918],
          [0.136, 1.020], [0.128, 1.050], [0.114, 1.095], [0.103, 1.140], [0.094, 1.185], [0.089, 1.230], [0.088, 1.275], [0.089, 1.2975], [0.0931, 1.320], [0.0931, 1.3425], [0.085, 1.365], [0.0688, 1.3875], [0.054, 1.410], [0.0458, 1.425], [0.0364, 1.437], [0.027, 1.446]]],
        [["#5c0810", "#a3101c"], [[0.027, 1.446], [0.045, 1.340], [0.046, 1.300], [0.030, 1.200], [0.0271, 1.0584], [0.031, 0.905], [0.050, 0.780], [0.022, 0.620], [0.000, 0.480], [0.030, 0.340], [0.012, 0.200], [-0.009, 0.085], [0.026, 0.004, 1], [0.048, 0.180], [0.170, 0.028, 1], [0.152, 0.918],
          [0.136, 1.020], [0.128, 1.050], [0.114, 1.095], [0.103, 1.140], [0.094, 1.185], [0.089, 1.230], [0.088, 1.275], [0.089, 1.2975], [0.0931, 1.320], [0.0931, 1.3425], [0.085, 1.365], [0.0688, 1.3875], [0.054, 1.410], [0.0458, 1.425], [0.0364, 1.437], [0.027, 1.446]]],
        /* D38 curved folds: each rises from inside a hem tooth and ends on a kink of the plane line above it */
        ["#801019", [[-0.070, 0.060], [-0.074, 0.200], [-0.081, 0.330], [-0.092, 0.420], [-0.062, 0.400], [-0.046, 0.320], [-0.036, 0.200], [-0.032, 0.070]]],
        ["#801019", [[-0.178, 0.800], [-0.158, 0.660], [-0.145, 0.480], [-0.150, 0.300], [-0.138, 0.190], [-0.125, 0.097], [-0.170, 0.047], [-0.190, 0.200], [-0.185, 0.340], [-0.178, 0.500], [-0.182, 0.650]]],
        ["void", [[0.0507, 1.3459], [0.0372, 1.3398], [0.0075, 1.2568], [-0.0006, 1.1745], [0.0163, 1.0725], [0.0271, 1.0584], [0.0345, 1.0928], [0.0372, 1.1785], [0.0683, 1.2163], [0.0710, 1.3317]]],
        ["#e2c79c", [[0.0340, 1.2750], [0.0319, 1.2811], [0.0334, 1.2870], [0.0360, 1.2905], [0.0398, 1.2951], [0.0519, 1.2957], [0.0629, 1.2975], [0.0738, 1.3005], [0.0836, 1.3036], [0.0923, 1.3104], [0.1010, 1.3159], [0.1076, 1.3265], [0.1131, 1.3394], [0.1149, 1.3513], [0.1134, 1.3693], [0.1162, 1.3524], [0.1153, 1.3369], [0.1111, 1.3238], [0.1056, 1.3121], [0.0968, 1.3030], [0.0892, 1.2962], [0.0781, 1.2907], [0.0682, 1.2864], [0.0560, 1.2823], [0.0450, 1.2793]]],
        ["#a8825a", [[0.0340, 1.2750], [0.0361, 1.2701], [0.0395, 1.2662], [0.0454, 1.2635], [0.0502, 1.2634], [0.0625, 1.2687], [0.0736, 1.2742], [0.0835, 1.2809], [0.0935, 1.2875], [0.1036, 1.2966], [0.1102, 1.3082], [0.1157, 1.3200], [0.1177, 1.3343], [0.1174, 1.3523], [0.1134, 1.3693], [0.1162, 1.3524], [0.1153, 1.3369], [0.1111, 1.3238], [0.1056, 1.3121], [0.0968, 1.3030], [0.0892, 1.2962], [0.0781, 1.2907], [0.0682, 1.2864], [0.0560, 1.2823], [0.0450, 1.2793]]],
        ["void", [[0.0220, 1.2530], [0.0560, 1.2590], [0.0420, 1.3030], [0.0200, 1.2990]]],
      ],
      staff: { x0: 0.24, x1: 0.30, top: 1.04 },
      arm: { t: 0.77 },
      head: "fork",
    },
    /* Aelius: his first look, the shared cone hood and robe in green with the void face and two lit eyes, a plain staff;
       three gold feather points step out behind the back hem (folded wings in the cloak, back marks) with a darker quill line along each feather (r32). A small gold diamond clasp sits under the face (r33), a drape fold sits on the lit side of the robe, and the hood has a lit green lining at the face edge (r32). Face: a gothic-arch void in a recessed band with a gold keystone at the arch top, two small lancet eyes in his own ice blue.
       Aelius r5 (2026-12-10, owner: "just make a small green dude ... with the assets from the original warlocks before we
       started working on them todya"): this block is his 12-09 look (5c252397, pale gold), drawn small at hAel 0.09 (genesis-saga.js).
       Aelius r7 (2026-12-11, from the owner's robed-figure reference, "use thius image and that pose"): one dark green shroud
       from a rounded, forward-bowed hood to a ragged hem pooling on the ground; hands clasped at the chest out of a crossing
       sleeve (pale hands, a thin pale lining at the face edge as the one white note); the cloth shaped by hard shadows: a mid
       band beside the light split, three long fold strips to the hem, the deep shadow under the bowed hood, tatters off the
       front sleeve. The face a dark hollow low in the hood, two tiny ice-blue eyes looking down; the small gold diamond clasp
       stays. No staff and no gold feathers (staff.none: the gem point sits at the clasped hands). Still hAel 0.07.
       Aelius r8 (2026-12-16, "polish it, make it more inline with the lines we use for the other other warlcoks"; r7 is the
       fallback, 84da4405): the same side pose in Cadmus's line language: three flat greens in tall planes from hood to hem
       with wandering plane lines, two tapered folds, a toothed hem with one long point behind, and the cloak's opening down
       his front (his dark inside, the far panel in the darkest green). xsFace: the front plane is the lit one facing left. */
    aelius: {
      xs: 0.5, xsFace: true,
      robe: [[-0.154, 0.745], [-0.178, 0.650], [-0.182, 0.530], [-0.190, 0.410], [-0.212, 0.285], [-0.244, 0.165], [-0.296, 0.065], [-0.395, -0.025, 1],
        [-0.262, 0.036, 1], [-0.210, -0.014, 1], [-0.146, 0.074], [-0.070, -0.016, 1], [-0.010, 0.052], [0.066, -0.012, 1], [0.104, 0.056], [0.150, 0.000, 1],
        [0.186, 0.060], [0.262, -0.008, 1], [0.222, 0.130], [0.196, 0.290], [0.200, 0.430], [0.206, 0.530], [0.198, 0.600], [0.172, 0.665], [0.142, 0.722], [0.100, 0.800]],
      hood: [[0.046, 1.000], [-0.012, 0.990], [-0.066, 0.958], [-0.106, 0.900], [-0.126, 0.825], [-0.154, 0.745], [-0.178, 0.650], [-0.100, 0.620], [0.060, 0.620],
        [0.118, 0.705], [0.142, 0.722], [0.162, 0.770], [0.174, 0.835], [0.166, 0.900], [0.140, 0.945], [0.100, 0.968]],
      marks: [
        /* the far panel (the cloak's dark inside), then the dark of him in the opening */
        ["#0a3f27", [[0.100, 0.760], [0.142, 0.722], [0.172, 0.665], [0.198, 0.600], [0.206, 0.530], [0.200, 0.430], [0.196, 0.290], [0.222, 0.130], [0.262, -0.008],
          [0.186, 0.060], [0.150, 0.000], [0.104, 0.056], [0.066, -0.012], [0.040, 0.020], [0.050, 0.600]]],
        ["void", [[0.112, 0.700], [0.148, 0.655], [0.184, 0.600], [0.174, 0.480], [0.152, 0.350], [0.160, 0.200], [0.144, 0.080], [0.104, 0.056], [0.066, 0.020], [0.050, 0.500]]],
        /* the near panel's middle plane, then its dark front plane */
        ["#167e4f", [[0.046, 1.000], [-0.010, 0.944], [-0.046, 0.860], [-0.076, 0.760], [-0.122, 0.640], [-0.098, 0.510], [-0.116, 0.380], [-0.146, 0.250], [-0.128, 0.150], [-0.146, 0.074],
          [-0.070, -0.016], [-0.010, 0.052], [0.066, -0.012], [0.114, 0.170], [0.096, 0.320], [0.112, 0.440], [0.152, 0.520], [0.170, 0.585], [0.148, 0.650], [0.118, 0.712],
          [0.142, 0.722], [0.162, 0.770], [0.174, 0.835], [0.166, 0.900], [0.140, 0.945], [0.100, 0.968]]],
        [["#10603c", "#1ea064"], [[0.100, 0.968], [0.048, 0.912], [0.022, 0.830], [0.018, 0.735], [-0.022, 0.630], [-0.034, 0.510], [-0.006, 0.380], [-0.032, 0.250], [-0.018, 0.140], [-0.010, 0.052],
          [0.066, -0.012, 1], [0.114, 0.170], [0.096, 0.320], [0.112, 0.440], [0.152, 0.520], [0.170, 0.585], [0.148, 0.650], [0.118, 0.712],
          [0.142, 0.722], [0.162, 0.770], [0.174, 0.835], [0.166, 0.900], [0.140, 0.945]]],
        /* two folds, each from a bend down to a hem tooth */
        ["#167e4f", [[-0.182, 0.530], [-0.160, 0.400], [-0.178, 0.270], [-0.206, 0.140], [-0.262, 0.036], [-0.218, -0.006], [-0.176, 0.110], [-0.160, 0.250], [-0.140, 0.400], [-0.152, 0.480]]],
        [["#0a3f27", "#167e4f"], [[-0.006, 0.380], [0.026, 0.265], [0.010, 0.145], [0.013, 0.033], [0.047, 0.004, 1], [0.058, 0.140], [0.060, 0.260], [0.036, 0.335]]],
        ["void", [[0.086, 0.898], [0.130, 0.902], [0.155, 0.860], [0.162, 0.805], [0.135, 0.737], [0.102, 0.752], [0.074, 0.818]]],
        ["#7ad8ff", [[0.088, 0.810], [0.100, 0.822], [0.113, 0.806], [0.100, 0.797]]],
        ["#7ad8ff", [[0.125, 0.802], [0.136, 0.813], [0.147, 0.798], [0.136, 0.789]]],
        /* the far hand folded under the near one */
        ["#9db0a1", [[0.200, 0.578], [0.224, 0.568], [0.236, 0.540], [0.224, 0.514], [0.190, 0.504], [0.164, 0.518], [0.158, 0.552], [0.196, 0.538]]],
        ["#d9e2d4", [[0.146, 0.584], [0.174, 0.594], [0.206, 0.578], [0.224, 0.546], [0.196, 0.538], [0.152, 0.552]]],
        ["#ecd486", [[0.118, 0.734], [0.118, 0.682], [0.100, 0.708]]],
        ["#b4913f", [[0.118, 0.734], [0.136, 0.708], [0.118, 0.682]]],
      ],
      staff: { x0: 0.18, x1: 0.20, top: 0.555, none: true },
    },
    /* Velindra: a closed cloak hanging in the air, widest at her folded knees, closing to one low point. */
    velindra: {
      back: [
        [["#7e76a0", "#18141f"], [[-0.0548, 0.3624], [-0.033, 0.2334], [-0.0212, 0.1559], [-0.032, 0.085], [-0.032, 0.085], [-0.012, 0.155], [-0.018, 0.235], [-0.035, 0.365]]],
        [["#18141f", "#7e76a0"], [[-0.035, 0.365], [-0.018, 0.235], [-0.012, 0.155], [-0.032, 0.085], [-0.032, 0.085], [-0.0028, 0.1541], [-0.003, 0.2366], [-0.0152, 0.3676]]],
        [["#7e76a0", "#18141f"], [[-0.065, 0.3643], [-0.0551, 0.2152], [-0.0569, 0.1375], [-0.084, 0.06], [-0.084, 0.06], [-0.048, 0.135], [-0.04, 0.215], [-0.045, 0.365]]],
        [["#18141f", "#7e76a0"], [[-0.045, 0.365], [-0.04, 0.215], [-0.048, 0.135], [-0.084, 0.06], [-0.084, 0.06], [-0.0391, 0.1325], [-0.0249, 0.2148], [-0.025, 0.3657]]],
        [["#b4aad4", "#262132"], [[-0.0756, 0.3691], [-0.0976, 0.2092], [-0.1217, 0.1204], [-0.168, 0.045], [-0.168, 0.045], [-0.112, 0.115], [-0.08, 0.205], [-0.052, 0.365]]],
        [["#262132", "#b4aad4"], [[-0.052, 0.365], [-0.08, 0.205], [-0.112, 0.115], [-0.168, 0.045], [-0.168, 0.045], [-0.1023, 0.1096], [-0.0624, 0.2008], [-0.0284, 0.3609]]],
        [["#b4aad4", "#262132"], [[-0.0629, 0.3674], [-0.0731, 0.2176], [-0.088, 0.1186], [-0.122, 0.03], [-0.122, 0.03], [-0.078, 0.115], [-0.056, 0.215], [-0.04, 0.365]]],
        [["#262132", "#b4aad4"], [[-0.04, 0.365], [-0.056, 0.215], [-0.078, 0.115], [-0.122, 0.03], [-0.122, 0.03], [-0.068, 0.1114], [-0.0389, 0.2124], [-0.0171, 0.3626]]]
      ],
      xs: 0.80, xsFace: true,
      robe: [[-0.14, 1.0763], [-0.12, 1.1568], [-0.104, 1.2462], [-0.08, 1.3267], [-0.04, 1.425], [0.046, 1.3312], [0.106, 1.2328], [0.11, 1.1657], [0.106, 1.0897], [0.134, 0.9913], [0.158, 0.8751], [0.18, 0.7499], [0.2, 0.6292], [0.114, 0.495], [0.05, 0.3699], [-0.004, 0.2447], [-0.026, 0.2894], [-0.052, 0.1776], [-0.07, 0.276], [-0.092, 0.2491], [-0.128, 0.1195], [-0.152, 0.2134], [-0.192, 0.2983], [-0.244, 0.3743], [-0.312, 0.4414], [-0.268, 0.5621], [-0.234, 0.6873], [-0.2, 0.8304], [-0.168, 0.9645], [-0.14, 1.0763]],
      hood: [[-0.14, 1.0763], [-0.12, 1.1568], [-0.104, 1.2462], [-0.08, 1.3267], [-0.04, 1.425], [0.046, 1.3312], [0.106, 1.2328], [0.11, 1.1657], [0.106, 1.0897], [0.046, 1.0137], [-0.045, 1.0495]],
      marks: [
        [["mid", "mid"], [[-0.14, 1.0763], [-0.12, 1.1568], [-0.104, 1.2462], [-0.08, 1.3267], [-0.04, 1.425], [0.046, 1.3312], [0.106, 1.2328], [0.11, 1.1657], [0.106, 1.0897], [0.134, 0.9913], [0.158, 0.8751], [0.18, 0.7499], [0.2, 0.6292], [0.114, 0.495], [0.05, 0.3699], [-0.004, 0.2447], [-0.026, 0.2894], [-0.052, 0.1776], [-0.07, 0.276], [-0.092, 0.2491], [-0.128, 0.1195], [-0.152, 0.2134], [-0.192, 0.2983], [-0.244, 0.3743], [-0.312, 0.4414], [-0.268, 0.5621], [-0.234, 0.6873], [-0.2, 0.8304], [-0.168, 0.9645], [-0.14, 1.0763]]],
        [["shade", "lit"], [[0.078, 0.9645], [0.074, 0.8751], [0.05, 0.7499], [0.01, 0.6068], [-0.038, 0.4548], [-0.082, 0.3028], [-0.128, 0.1195], [-0.092, 0.2491], [-0.07, 0.276], [-0.052, 0.1776], [-0.026, 0.2894], [-0.004, 0.2447], [0.05, 0.3699], [0.114, 0.495], [0.2, 0.6292], [0.18, 0.7499], [0.158, 0.8751], [0.134, 0.9913], [0.106, 1.0897]]],
        [["deep", "shade"], [[-0.004, 0.2447], [0.05, 0.3699], [0.114, 0.495], [0.2, 0.6292], [0.126, 0.6292], [0.062, 0.4995], [0.008, 0.3654]]],
        [["deep", "mid"], [[0.2, 0.6292], [0.146, 0.741], [0.118, 0.893], [0.128, 0.7231]]],
        [["deep", "deep"], [[0.078, 0.9645], [0.074, 0.8751], [0.05, 0.7499], [0.01, 0.6068], [-0.038, 0.4548], [-0.082, 0.3028], [-0.128, 0.1195], [-0.092, 0.2491], [-0.07, 0.276], [-0.026, 0.419], [0.028, 0.5711], [0.072, 0.7231], [0.098, 0.8483], [0.094, 0.9645]]],
        [["lit", "shade"], [[-0.14, 1.0763], [-0.168, 0.9645], [-0.2, 0.8304], [-0.234, 0.6873], [-0.268, 0.5621], [-0.312, 0.4414], [-0.196, 0.5085], [-0.164, 0.6515], [-0.14, 0.7946], [-0.128, 0.9198], [-0.095, 0.9913], [-0.05, 1.0495]]],
        [["shade", "deep"], [[-0.312, 0.4414], [-0.244, 0.3743], [-0.192, 0.2983], [-0.152, 0.2134], [-0.128, 0.1195], [-0.112, 0.2581], [-0.142, 0.3654], [-0.2, 0.4593]]],
        [["shade", "deep"], [[-0.312, 0.4414], [-0.196, 0.5085], [-0.098, 0.6515], [-0.03, 0.8572], [-0.126, 0.665], [-0.222, 0.5353]]],
        [["deep", "deep"], [[-0.14, 1.0763], [-0.07, 1.0003], [0.025, 0.9511], [0.094, 0.9511], [0.118, 1.0405], [0.106, 1.0897]]],
        [["mid", "mid"], [[-0.14, 1.0763], [-0.12, 1.1568], [-0.104, 1.2462], [-0.08, 1.3267], [-0.04, 1.425], [0.046, 1.3312], [0.106, 1.2328], [0.11, 1.1657], [0.106, 1.0897], [0.046, 1.0137], [-0.045, 1.0495]]],
        [["lit", "shade"], [[-0.14, 1.0763], [-0.12, 1.1568], [-0.104, 1.2462], [-0.08, 1.3267], [-0.04, 1.425], [-0.03, 1.2864], [-0.03, 1.1612], [-0.045, 1.0495]]],
        [["shade", "lit"], [[0.046, 1.3312], [0.106, 1.2328], [0.11, 1.1657], [0.106, 1.0897], [0.046, 1.0137], [0.004, 1.0987], [-0.008, 1.1881], [0.01, 1.2686]]],
        ["void", [[0.04, 1.2999], [0.098, 1.2265], [0.096, 1.1657], [0.078, 1.1031], [0.047, 1.0405], [0.018, 1.1031], [0.008, 1.1881], [0.022, 1.2551]]],
      ],
      noStaff: true,
      flow: true,
    },
  };
  function warlockMarks(ctx, marks, M, h, style, xs, side) {
    const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    const rgb = (a) => "#" + a.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
    const dim = (c, k) => rgb(hx(c).map((v) => v * k));
    const FILL = { lit: style.lit, shade: style.shade, core: style.core, void: "rgba(8,10,12,1)", fold: "rgba(0,0,0,0.32)", mid: style.shade, deep: style.shade };
    /* tokens drawn from the style: mid halfway from lit to shade, deep darker than shade (hex styles only) */
    if (/^#[0-9a-f]{6}$/i.test(style.shade) && /^#[0-9a-f]{6}$/i.test(style.lit) && /^#[0-9a-f]{6}$/i.test(style.core)) {
      FILL.mid = rgb(hx(style.lit).map((v, i) => (v + hx(style.shade)[i]) / 2));
      /* darker still on a near-black style (Velindra's tainted overlay, drawn translucent over her purple), so it reads there too */
      FILL.deep = dim(style.shade, Math.max(...hx(style.shade)) < 0x40 ? 0.25 : 0.6);
    }
    for (let [fill, s] of marks) {
      if (fill === "glow") { const c = M(s.c[0], s.c[1]); flatGlow(ctx, c[0], c[1], s.c[2] * h, style.glow, 0.35); continue; }
      if (fill === "steel") { const pts = s.map((p) => M(p[0], p[1], p[2])); litShade(ctx, () => { ctx.beginPath(); tracePoly(ctx, pts); }, xs, "#aab0c4", "#5d6379"); continue; }
      if (Array.isArray(fill)) { fill = fill.map((c) => FILL[c] || c); const pts = s.map((p) => M(p[0], p[1], p[2])); if (side === 0 || side === 1) { fillPoly(ctx, pts, fill[side]); continue; } litShade(ctx, () => { ctx.beginPath(); tracePoly(ctx, pts); }, xs, fill[0], fill[1]); continue; }
      const col = FILL[fill] || fill;
      if (s.c) { const c = M(s.c[0], s.c[1]); circle(ctx, c[0], c[1], s.c[2] * h, col); }
      else if (s.e) { const c = M(s.e[0], s.e[1]); ctx.beginPath(); ctx.ellipse(c[0], c[1], s.e[2] * h, s.e[3] * h, 0, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); }
      else if (s.r) { const c = M(s.r[0], s.r[1]); ctx.save(); ctx.beginPath(); ctx.ellipse(c[0], c[1], s.r[2] * h, s.r[3] * h, 0, 0, Math.PI * 2); ctx.strokeStyle = col; ctx.lineWidth = s.r[4] * h; ctx.stroke(); ctx.restore(); }
      else fillPoly(ctx, s.map((p) => M(p[0], p[1], p[2])), col);
    }
  }
  function warlockHead(ctx, kind, baseX, baseY, tipX, tipY, h) {
    if (!kind) return;
    const sl = Math.hypot(tipX - baseX, tipY - baseY) || 1;
    const ux = (tipX - baseX) / sl, uy = (tipY - baseY) / sl, nx = -uy, ny = ux;
    const P = (lat, fwd) => [tipX + nx * lat * h + ux * fwd * h, tipY + ny * lat * h + uy * fwd * h];
    const WOOD = "#2a2320";
    if (kind === "ring") {
      ctx.save(); ctx.strokeStyle = WOOD; ctx.lineWidth = 0.02 * h;
      ctx.beginPath(); ctx.arc(tipX, tipY, 0.07 * h, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    } else if (kind === "fork") {
      [-1, 1].forEach((s) => fillPoly(ctx, [P(s * 0.012, -0.09), P(s * 0.085, -0.03), P(s * 0.075, 0.10), P(s * 0.05, 0.02), P(-s * 0.004, -0.06)], s < 0 ? "#6b4f3a" : WOOD));
    }
  }
  /* ---- warlocks: hooded cloaked mortal-scale figures with a staff;
     returns the staff-gem position so callers can beam from it ---- */
  F.drawWarlock = function drawWarlock(ctx, x, y, h, style, o) {
    o = o || {};
    const a = o.a ?? 1, f = o.face || 1, tilt = (o.tilt || 0) + (style.look === "D" && o.pose !== "cast" ? 0.1 : 0);
    const look = F.WARLOCK_LOOKS[style.shape];
    /* Cadmus never moves his arm to cast: he keeps the held staff, and only the gem flares (o.cast, 0 to 1) */
    const pose = look && look.arm && o.pose === "cast" ? "stand" : o.pose;
    const hot = o.cast != null ? clamp(o.cast, 0, 1) : o.pose === "cast" ? 1 : 0;
    /* per-warlock motion memory (keyed by o.key): the walk ease-in/out, and the vertical speed for the airborne hem */
    const FLOW_V0 = 0.9; /* h per second: T = vx / (|vx| + v0), about 0.6 at her 1.1 to 1.8 h/s in fifth */
    const wk = F.wkMem || (F.wkMem = {});
    const wm = wk[o.key || ""] || (wk[o.key || ""] = { amt: 0, t: G.t, y, vy: 0, x, vx: 0, tr: 0, trv: 0, tr2: 0, cast: 0 });
    let mdt = G.t - wm.t;
    if (mdt < 0 || mdt > 0.1) { wm.amt = pose === "walk" ? 1 : 0; wm.y = y; wm.vy = 0; wm.x = x; wm.vx = 0; wm.tr = 0; wm.trv = 0; wm.tr2 = 0; wm.cast = pose === "cast" ? 1 : 0; mdt = 0; }
    if (mdt > 0 && look && look.flow) {
      /* Velindra: smoothed horizontal speed (h/s), a damped spring on it in world x (1.1 Hz, zeta 0.45), a lagged copy, the cast ease */
      wm.vx += ((x - wm.x) / mdt - wm.vx) * Math.min(1, mdt * 12);
      const vh = wm.vx / h, T = vh / (Math.abs(vh) + FLOW_V0), om = 2 * Math.PI * 1.1;
      const n = Math.ceil(mdt * 120), sdt = mdt / n;
      for (let i = 0; i < n; i++) { wm.trv += (om * om * (T - wm.tr) - 2 * 0.45 * om * wm.trv) * sdt; wm.tr += wm.trv * sdt; }
      wm.tr2 += (wm.tr - wm.tr2) * (1 - Math.exp(-mdt / 0.15));
      wm.cast = clamp(wm.cast + (pose === "cast" ? 1 : -1) * mdt / 0.3, 0, 1);
    }
    wm.x = x;
    if (mdt > 0) {
      wm.amt = clamp(wm.amt + ((pose === "walk" && !(o.air > 0.01)) ? 1 : -1) * mdt / 0.15, 0, 1);
      wm.vy += ((y - wm.y) / mdt - wm.vy) * Math.min(1, mdt * 12);
    }
    wm.t = G.t; wm.y = y;
    /* step phase from the ground covered: one footfall per 0.45 h; the dip is sharp, the top rounded */
    const th = Math.PI * x / (0.45 * h);
    const bob = look && look.flow ? 0 : wm.amt * 0.025 * h * Math.abs(Math.sin(th));
    /* hem: walking, it swings with the step a quarter cycle late; still, a slow drift, each warlock out of phase */
    const idle = 0.008 * h * Math.sin(G.t * 2 * Math.PI / 2.75 + (o.ph || 0));
    const hs = mix(idle, -0.035 * h * Math.cos(2 * th), wm.amt);
    /* airborne: the hem trails the vertical motion (lifts when falling, drops when rising), clamped */
    const hemLift = clamp(wm.vy / (6 * h), -1, 1) * 0.05 * h * clamp((o.air || 0) * 5, 0, 1);
    const yy = y - bob;
    const sx = style.gnarl ? 0.92 : 1, sy = style.gnarl ? 1.08 : 1; /* Mordrial: slimmer and taller */
    let gx = 0, gy = 0, faceT = 0;
    if (a < 0.01) return { gx, gy };
    ctx.save();
    ctx.globalAlpha = a;
    withTilt(ctx, x, y, tilt * f, () => {
      /* slump 0..1: knees buckle, body squashes to 0.75 and the hem spreads to 1.15, anchored at the feet; a `rigid` look keeps its drawn shape */
      if (o.slump && !(look && look.rigid)) { ctx.translate(x, y); ctx.scale(1 + 0.15 * o.slump, 1 - 0.25 * o.slump); ctx.translate(-x, -y); }
      /* jump squash/stretch (o.sq = [x scale, y scale]), anchored at the feet like the slump */
      if (o.sq) { ctx.translate(x, y); ctx.scale(o.sq[0], o.sq[1]); ctx.translate(-x, -y); }
      const cloakPts = [
        [x - 0.25 * h - hs, yy - hemLift], [x - 0.19 * h, yy - 0.40 * h], [x - 0.15 * h, yy - 0.72 * h],
        [x, yy - 0.78 * h], [x + 0.15 * h, yy - 0.72 * h], [x + 0.19 * h, yy - 0.40 * h],
        [x + 0.25 * h + hs, yy - hemLift],
        [x + 0.12 * h, yy - 0.03 * h], [x, yy], [x - 0.12 * h, yy - 0.03 * h],
      ];
      const hoodPts = [
        [x - 0.15 * h, yy - 0.72 * h], [x - 0.06 * h, yy - 0.92 * h],
        [x + f * 0.03 * h, yy - 1.0 * h], [x + 0.06 * h, yy - 0.92 * h], [x + 0.15 * h, yy - 0.72 * h],
      ];
      /* Mordrial turned toward the camera: M maps a figure-space point (lx across, ly up) to the canvas */
      const M = (lx, ly) => [x + f * lx * sx * h, yy - ly * sy * h];
      let Mf = null;
      if (look && look.flow) {
        /* Velindra hangs from a thread: one field moves every point, so shared corners stay closed (units h; lx toward the face, ly up) */
        const ph = o.ph || 0, w = 2 * Math.PI * G.t / 4.2 + ph;
        const br = Math.sin(2 * Math.PI * G.t / 3.1 + ph);
        const Vr = clamp(wm.vy / (3 * h), -1, 1), C = wm.cast;
        const sm = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
        Mf = (lx, ly) => {
          const up = clamp((ly - 0.9) / 0.5, 0, 1), d = clamp((1.10 - ly) / 1.0, 0, 1), c = clamp((0.36 - ly) / 0.33, 0, 1);
          const belly = ly < 0.5 ? sm((ly - 0.12) / 0.38) : sm((1 - ly) / 0.5);
          const q = clamp(f * mix(wm.tr, wm.tr2, c), -1, 1);
          let dx = 0.075 * Math.pow(d, 1.7) * Math.sin(w - 1.4 * d) - 0.010 * up * Math.sin(w);
          dx += 0.035 * c * c * Math.sin(w - 2.3);
          dx += 0.016 * belly * clamp(-lx / 0.31, 0, 1) * br;
          dx += -0.26 * q * Math.pow(d, 1.5) + 0.03 * q * up;
          const dy = 0.014 * Math.sin(w + 1.2) + 0.05 * Math.abs(q) * d * d + 0.07 * Vr * d * d;
          dx += 0.05 * C * clamp((ly - 0.6) / 0.8, 0, 1) - 0.05 * C * Math.pow(d, 1.5);
          return M(lx * (1 - 0.08 * C * belly) + dx, ly + dy);
        };
      }
      const lookB = style.look === "B", lookC = style.look === "C", lookD = style.look === "D";
      let drawD2 = null;
      let ring, strip;
      if (style.gnarl) {
        const hemY = 0.012, mp = (a) => a.map((p) => M(p[0], p[1]));
        if (lookD) {
          /* look D is drawn in its own block below: no shared cloak or hood shape */
          cloakPts.length = 0; hoodPts.length = 0;
        } else if (lookC) {
          /* look C, traced from the owner's reference: far shoulder high, near side sloping to a wide hem, a hood bag whose front is an S-curve */
          cloakPts.length = 0; hoodPts.length = 0;
          cloakPts.push(...mp([[-0.25, 0.04], [-0.25, 0.20], [-0.25, 0.45], [-0.23, 0.62], [-0.19, 0.74], [-0.12, 0.76],
            [0.0, 0.70], [0.10, 0.66], [0.19, 0.63], [0.22, 0.55], [0.24, 0.42], [0.25, 0.30], [0.26, 0.18], [0.28, 0],
            [0.12, hemY], [0, 0.01], [-0.12, 0.03]]));
          hoodPts.push(...mp([[-0.16, 0.74], [-0.13, 0.82], [-0.105, 0.91], [-0.05, 0.975], [0.07, 0.995], [0.14, 0.99],
            [0.20, 0.955], [0.24, 0.905], [0.235, 0.87], [0.215, 0.835], [0.19, 0.795], [0.17, 0.755], [0.135, 0.71],
            [0.12, 0.665], [0.05, 0.655], [-0.05, 0.665], [-0.12, 0.68]]));
        } else if (!lookB) {
          /* look A: a rounded hood hanging forward, its opening angled to the staff side */
          cloakPts.length = 0; hoodPts.length = 0;
          cloakPts.push(...mp([[-0.19, 0], [-0.185, 0.40], [-0.175, 0.66], [-0.10, 0.73], [0, 0.74], [0.11, 0.73], [0.17, 0.66], [0.18, 0.40], [0.19, 0],
            [0.10, hemY], [0, 0], [-0.10, hemY]]));
          hoodPts.push(...mp([[-0.175, 0.66], [-0.24, 0.78], [-0.21, 0.90], [-0.10, 0.97], [0.03, 0.98], [0.12, 0.94], [0.17, 0.86], [0.175, 0.76], [0.17, 0.66]]));
          ring = { cx: 0.06, cy: 0.81, rx: 0.10, ry: 0.135 };
          strip = { top: 0.69, c0: 0.07, c1: 0.04, hw0: 0.04, hw1: 0.065 };
        } else {
          /* look B: Ulden's hood, a tall rounded dome pinched at the front of the neck, flaring into the shoulder, bulging out at the far back */
          cloakPts.length = 0; hoodPts.length = 0;
          cloakPts.push(...mp([[-0.25, 0], [-0.24, 0.30], [-0.22, 0.56], [0, 0.66], [0.24, 0.56], [0.235, 0.30], [0.25, 0],
            [0.12, hemY], [0, 0], [-0.12, hemY]]));
          hoodPts.push(...mp([[-0.22, 0.56], [-0.27, 0.76], [-0.22, 0.92], [-0.11, 1.0], [0.03, 1.0], [0.12, 0.95], [0.17, 0.84], [0.17, 0.70], [0.2, 0.58]]));
          ring = { cx: 0.06, cy: 0.82, rx: 0.09, ry: 0.14 };
          strip = { top: 0.675, c0: 0.1, c1: 0.09, hw0: 0.035, hw1: 0.06 };
        }
      }
      if (look) {
        const hem = Mf ? (p) => Mf(p[0], p[1]) : (p) => { const q = M(p[0], p[1]); if (p[2]) { q[0] += Math.sign(q[0] - x) * hs * p[2]; q[1] -= hemLift * p[2]; } return q; };
        cloakPts.length = 0; hoodPts.length = 0;
        cloakPts.push(...look.robe.map(hem)); hoodPts.push(...look.hood.map(hem));
      }
      const traceCloak = () => { ctx.beginPath(); tracePoly(ctx, cloakPts); tracePoly(ctx, hoodPts); };
      /* where the light split sits: 0.07 h left of the centre, or the look's own `xs` (a thin body needs it further in) */
      const xsL = x + (look && look.xsFace ? f : 1) * (look && look.xs != null ? look.xs : -0.07) * h;
      /* a split outside the body: paint only the colour that shows, so the other never leaks at the edges or through alpha */
      const side = look && look.xsFace && look.xsOut ? (f > 0 ? 0 : 1) : undefined;
      if (look && o.under) o.under(Mf || M, h);
      if (look && !lookD && look.back) warlockMarks(ctx, look.back, Mf || M, h, style, xsL, side);
      if (o.split) {
        ctx.save();
        traceCloak(); ctx.clip();
        ctx.fillStyle = "#c8202a"; ctx.fillRect(-1e5, -1e5, x + 1e5, 2e5);
        ctx.fillStyle = "#b8b0a6"; ctx.fillRect(x, -1e5, 2e5, 2e5);
        ctx.fillStyle = "rgba(0,0,0,0.28)"; ctx.fillRect(x - 0.07 * h, -1e5, 2e5, 2e5);
        ctx.restore();
      } else if (!lookD) {
        const cl = (look && look.lit) || style.lit, cs = (look && look.shade) || style.shade;
        if (side === undefined) litShade(ctx, traceCloak, xsL, cl, cs);
        else { traceCloak(); ctx.fillStyle = side ? cs : cl; ctx.fill(); }
      }

      const cast = pose === "cast";
      if (lookD) {
        /* look D, from the owner's sketch: a round-hemmed robe shaded by form, a tall forward hood with a deep void, a banded left sleeve holding a sword */
        const det = h >= 120, deep = "#4a080e", WH = "#e8e2d8", FOLD = "rgba(40,4,8,0.5)";
        const BODY = [[0.13,0.0,1],[0.27,0.02],[0.35,0.09],[0.33,0.17],[0.24,0.26],[0.15,0.34],[0.14,0.42],[0.135,0.52],[0.13,0.62],
          [0.05,0.68],[-0.07,0.70],[-0.15,0.66],[-0.17,0.56],[-0.165,0.43],[-0.165,0.33],[-0.26,0.25],[-0.34,0.15],
          [-0.37,0.07],[-0.30,0.01],[-0.19,0.0,1],[-0.12,0.016],[-0.06,0.0,1],[0.01,0.018],[0.07,0.0,1]];
        const HOOD = [[-0.08,0.63],[-0.135,0.72],[-0.14,0.83],[-0.09,0.925],[-0.02,0.985],[0.07,1.0],[0.15,0.975],[0.21,0.925],
          [0.24,0.88],[0.228,0.85],[0.222,0.78],[0.215,0.70],[0.20,0.635],[0.15,0.585],[0.06,0.58],[-0.04,0.59]];
        const SHADE = f > 0
          ? [[-0.02,-0.05,1],[-0.05,0.10],[-0.06,0.24],[-0.03,0.38],[-0.01,0.52],[-0.03,0.62],[-0.05,0.74],[-0.04,0.86],[0.02,0.95],[0.10,1.02],[0.16,1.1,1],[0.6,1.1,1],[0.6,-0.05,1]]
          : [[0.07,-0.05,1],[0.10,0.10],[0.09,0.24],[0.06,0.38],[0.065,0.52],[0.05,0.60],[0.0,0.70],[-0.03,0.80],[-0.02,0.90],[0.03,0.98],[0.06,1.1,1],[-0.6,1.1,1],[-0.6,-0.05,1]];
        const FOLDS = [
          [[0.09,0.50],[0.11,0.50],[0.13,0.30],[0.17,0.06],[0.135,0.035],[0.10,0.25,1]],
          [[-0.01,0.42],[0.01,0.42],[0.03,0.22],[0.04,0.03],[0.0,0.03],[-0.005,0.22,1]],
          [[-0.12,0.42],[-0.10,0.42],[-0.14,0.22],[-0.16,0.03],[-0.20,0.05],[-0.155,0.22,1]],
          [[-0.245,0.16],[-0.10,0.205],[0.06,0.20],[0.205,0.16],[0.06,0.175],[-0.10,0.18,1]]];
        const HEM_UNDER = [[-0.37,0.10],[-0.28,0.035],[-0.10,0.05],[0.04,0.05],[0.2,0.05],[0.32,0.07],[0.36,0.11],[0.37,-0.05,1],[-0.40,-0.05,1]];
        const HEM_HI = [[-0.33,0.17],[-0.28,0.25],[-0.20,0.31],[-0.25,0.24],[-0.31,0.165,1]];
        const CHIN_SHADOW = [[0.135,0.62],[0.03,0.58],[-0.08,0.59],[-0.06,0.55],[0.04,0.535],[0.14,0.555]];
        const CROWN_HI = [[-0.14,0.80],[-0.10,0.90],[-0.02,0.97],[0.07,0.99],[0.02,0.965],[-0.07,0.905],[-0.11,0.80,1]];
        const HOOD_CREASE = [[0.03,0.97],[0.05,0.965],[0.0,0.84],[0.02,0.68],[-0.005,0.68],[-0.025,0.84,1]];
        const LINING = [[0.225,0.86],[0.17,0.86],[0.13,0.82],[0.115,0.75],[0.125,0.68],[0.16,0.645],[0.20,0.64],[0.21,0.72],[0.218,0.80]];
        const VOID = [[0.212,0.835],[0.175,0.835],[0.145,0.80],[0.135,0.745],[0.14,0.69],[0.15,0.63],[0.17,0.595],[0.20,0.62],[0.205,0.74]];
        const TRIM = [[0.225,0.855],[0.17,0.85],[0.125,0.80],[0.115,0.74],[0.122,0.70]];
        const poseShift = (P) => P.map((p) => { const w = Math.max(0, Math.min(1, (p[0] + 0.10) / 0.19)); return [p[0] + 0.035 * w, p[1] + 0.065 * w].concat(p[2] ? [1] : []); });
        const sh = (P) => (cast ? poseShift(P) : P);
        const SLEEVE = sh([[-0.09,0.675],[-0.02,0.665],[0.04,0.615],[0.085,0.545,1],[0.05,0.45,1],[-0.02,0.43],[-0.10,0.46],[-0.155,0.53],[-0.165,0.61]]);
        const SLEEVE_CAST = sh([[0.05,0.45],[-0.02,0.42],[-0.10,0.45],[-0.16,0.52],[-0.11,0.43],[-0.02,0.38],[0.07,0.41,1]]);
        const SLEEVE_UNDER = sh([[-0.165,0.61],[-0.155,0.53],[-0.10,0.46],[-0.02,0.43],[0.05,0.45,1],[0.06,0.48],[-0.02,0.465],[-0.10,0.50],[-0.145,0.57]]);
        const STRIPES = sh0([[[-0.17,0.55],[-0.12,0.585],[-0.075,0.645],[-0.06,0.70]],
          [[-0.12,0.46],[-0.06,0.505],[-0.02,0.575],[-0.005,0.66]],
          [[-0.05,0.41],[0.0,0.46],[0.035,0.525],[0.05,0.60]]]);
        function sh0(A) { return A.map(sh); }
        const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const mpc = (p) => { const q = M(p[0], p[1]); if (p[2]) q.push(1); return q; };
        const smoothPath = (P, closed) => {
          const n = P.length; ctx.beginPath();
          if (!closed) ctx.moveTo(P[0][0], P[0][1]);
          for (let i = closed ? 0 : 1; i < (closed ? n : n - 1); i++) {
            const p = P[i];
            let a = mid(P[(i + n - 1) % n], p), b = mid(p, P[(i + 1) % n]);
            if (!closed && i === 1) a = P[0];
            if (!closed && i === n - 2) b = P[n - 1];
            if (p[2]) { (closed && i === 0) ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]); continue; }
            (closed && i === 0) ? ctx.moveTo(a[0], a[1]) : ctx.lineTo(a[0], a[1]);
            ctx.quadraticCurveTo(p[0], p[1], b[0], b[1]);
          }
          if (closed) ctx.closePath(); else ctx.lineTo(P[n - 1][0], P[n - 1][1]);
        };
        const fillS = (pts, col) => { smoothPath(pts.map(mpc), true); ctx.fillStyle = col; ctx.fill(); };
        const strokeS = (pts, w, col) => { smoothPath(pts.map(mpc), false); ctx.lineWidth = w * h; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = col; ctx.stroke(); };
        const clipS = (pts) => { smoothPath(pts.map(mpc), true); ctx.clip(); };
        ctx.save();
        fillS(BODY, style.lit);
        ctx.save(); clipS(BODY);
        fillS(SHADE, style.shade);
        FOLDS.forEach((d, i) => { if (det || i < 2) fillS(d, FOLD); });
        fillS(HEM_UNDER, deep);
        if (det && f > 0) fillS(HEM_HI, "#de3038");
        fillS(CHIN_SHADOW, deep);
        fillS(SLEEVE_CAST, deep);
        ctx.restore();
        fillS(SLEEVE, f > 0 ? style.lit : style.shade);
        ctx.save(); clipS(SLEEVE);
        fillS(SLEEVE_UNDER, f > 0 ? style.shade : deep);
        STRIPES.forEach((d, i) => { if (det || i < 2) strokeS(d, det ? 0.03 : 0.034, f > 0 ? WH : "#bdb4a8"); });
        ctx.restore();
        fillS(HOOD, style.lit);
        ctx.save(); clipS(HOOD);
        fillS(SHADE, style.shade);
        if (det && f > 0) fillS(CROWN_HI, "#de3038");
        if (det) fillS(HOOD_CREASE, FOLD);
        ctx.restore();
        if (det) fillS(LINING, deep);
        fillS(VOID, "#000000");
        strokeS(TRIM, det ? 0.022 : 0.028, WH);
        ctx.restore();
        drawD2 = () => {
          const hx = cast ? 0.177 : 0.225;
          ctx.save();
          fillS([[0.12, 0.40], [hx - 0.02, 0.385, 1], [hx - 0.025, 0.315, 1], [0.12, 0.32]], f > 0 ? style.shade : deep);
          ctx.restore();
          if (det) fillPoly(ctx, [[hx - 0.03, 0.38], [hx + 0.03, 0.37], [hx + 0.035, 0.32], [hx - 0.02, 0.31]].map((p) => M(p[0], p[1])), "#4a3a30");
          /* the sword is built in canvas space so the squash cannot bend it */
          const hand = cast ? [0.14, 0.565] : [0.105, 0.50], [Hx, Hy] = M(hand[0], hand[1]);
          let angDeg = cast ? 30 : 58;
          if (cast && o.reach) angDeg = Math.max(10, Math.min(45, Math.atan2(Hy - o.reach.y, f * (o.reach.x - Hx)) * 180 / Math.PI));
          const ang = angDeg * Math.PI / 180, ux = f * Math.cos(ang), uy = -Math.sin(ang);
          let nx = -uy, ny = ux; if (ny > 0) { nx = -nx; ny = -ny; }
          const P = (u, n) => [Hx + (ux * u + nx * n) * h, Hy + (uy * u + ny * n) * h];
          const g0 = 0.042, L = 0.40, w = 0.013, G = 0.0475;
          fillPoly(ctx, [P(-0.05, 0.008), P(0.035, 0.008), P(0.035, -0.008), P(-0.05, -0.008)], "#3a281c");
          if (det) {
            const pm = P(-0.055, 0); circle(ctx, pm[0], pm[1], 0.012 * h, "#2b2622");
            fillPoly(ctx, [P(g0, 0), P(g0, w), P(g0 + 0.85 * L, 0.75 * w), P(g0 + L, 0)], "#d8dce2");
            fillPoly(ctx, [P(g0, 0), P(g0, -w), P(g0 + 0.85 * L, -0.75 * w), P(g0 + L, 0)], "#6a7078");
          } else fillPoly(ctx, [P(g0, w), P(g0 + 0.85 * L, 0.75 * w), P(g0 + L, 0), P(g0 + 0.85 * L, -0.75 * w), P(g0, -w)], "#c9ccd2");
          fillPoly(ctx, [P(0.030, -G), P(0.048, -0.8 * G), P(0.048, 0.8 * G), P(0.030, G), P(0.040, 0)], "#2b2622");
          fillPoly(ctx, [P(-0.03, -0.02), P(0.03, -0.022), P(0.036, 0.016), P(0, 0.026), P(-0.032, 0.018)], "#4a3a30");
        };
      } else if (lookC) {
        /* look C: folds and collar light, the black wedge void, then the white bands (near rim over the void's top edge, far rim down the silhouette) */
        const WH = "#e8e2d8", MK = "#7a1018", P = (a) => a.map((p) => M(p[0], p[1]));
        const band = (pts, w, ticks) => {
          const c = P(pts), L = [], R = [], N = [];
          c.forEach((p, i) => {
            const a0 = c[Math.max(i - 1, 0)], a1 = c[Math.min(i + 1, c.length - 1)];
            const dx = a1[0] - a0[0], dy = a1[1] - a0[1], dl = Math.hypot(dx, dy) || 1;
            N.push([-dy / dl, dx / dl]);
            L.push([p[0] + N[i][0] * w * h / 2, p[1] + N[i][1] * w * h / 2]);
            R.push([p[0] - N[i][0] * w * h / 2, p[1] - N[i][1] * w * h / 2]);
          });
          fillPoly(ctx, L.concat(R.reverse()), WH);
          if (!ticks || h < 120) return;
          let d = 0.03 * h, acc = 0;
          for (let i = 0; i < c.length - 1; i++) {
            const sl = Math.hypot(c[i + 1][0] - c[i][0], c[i + 1][1] - c[i][1]);
            while (d - acc < sl) {
              const t = (d - acc) / sl, px = mix(c[i][0], c[i + 1][0], t), py = mix(c[i][1], c[i + 1][1], t);
              const nx = mix(N[i][0], N[i + 1][0], t), ny = mix(N[i][1], N[i + 1][1], t), k = 0.3 * w * h;
              fillPoly(ctx, quad(px - nx * k, py - ny * k, px + nx * k, py + ny * k, 0.008 * h), MK);
              d += 0.05 * h;
            }
            acc += sl;
          }
        };
        ctx.save(); traceCloak(); ctx.clip();
        const folds = [[[0.05, 0.70], [0.11, 0.69], [0.17, 0.30], [0.11, 0.28]]];
        if (h >= 120) folds.push([[-0.02, 0.975], [0.0, 0.985], [-0.09, 0.84], [-0.115, 0.83]], [[-0.19, 0.64], [-0.17, 0.64], [-0.25, 0.10], [-0.27, 0.10]],
          [[-0.10, 0.62], [-0.08, 0.62], [-0.13, 0.05], [-0.15, 0.05]], [[0.22, 0.52], [0.24, 0.52], [0.30, 0.18], [0.28, 0.18]]);
        folds.forEach((d) => fillPoly(ctx, P(d), "rgba(40,4,8,0.5)"));
        ctx.save();
        ctx.beginPath(); ctx.rect(-1e5, -1e5, x - 0.07 * h + 1e5, 2e5); ctx.clip();
        fillPoly(ctx, P([[0.13, 0.705], [0.06, 0.69], [-0.02, 0.70], [-0.06, 0.725], [-0.06, 0.705], [-0.02, 0.68], [0.06, 0.67]]), "#de3038");
        ctx.restore();
        fillPoly(ctx, P([[0.215, 0.88], [0.20, 0.82], [0.18, 0.76], [0.155, 0.72], [0.12, 0.705], [0.095, 0.73],
          [0.10, 0.79], [0.13, 0.84]]), "#000000");
        band([[0.235, 0.89], [0.15, 0.86], [0.09, 0.80]], 0.012, true);
        band([[0.09, 0.985], [0.17, 0.95], [0.225, 0.89], [0.21, 0.83], [0.185, 0.78], [0.16, 0.72]], 0.012, true);
        band([[-0.16, 0.76], [0.12, 0.34]], 0.014, true);
        band(cast ? [[0.12, 0.44], [0.21, 0.40]] : [[0.15, 0.42], [0.24, 0.38]], 0.02, true);
        ctx.restore();
      } else if (style.gnarl) {
        /* flat white lining (front opening, trims with dark-red marks), diagonal folds, then the hood's deep void in its white rim; no eyes */
        const WH = "#e8e2d8", MK = "#7a1018", sc = Math.min(sx, sy);
        const mark = (cx, cy, dx, dy) => fillPoly(ctx, quad(cx - dx, cy - dy, cx + dx, cy + dy, 0.009 * h), MK);
        /* trim pattern: alternating chevron and dash; (ax, ay) is the band's direction on the canvas */
        const pat = (cx, cy, ax, ay, i) => {
          const s = 0.0135 * h, bx = -ay, by = ax;
          if (i % 2) { mark(cx, cy, bx * s, by * s); return; }
          const ap = [cx + ax * s * 0.8, cy + ay * s * 0.8];
          [-1, 1].forEach((k) => fillPoly(ctx, quad(cx - ax * s * 0.5 + bx * s * k, cy - ay * s * 0.5 + by * s * k, ap[0], ap[1], 0.009 * h), MK));
        };
        ctx.save(); traceCloak(); ctx.clip();
        if (!lookB) {
          [[-0.115, 0.62, -0.15, 0.08], [-0.145, 0.45, -0.18, 0.10], [0.11, 0.60, 0.16, 0.10], [0.14, 0.40, 0.17, 0.15]].forEach((d) => {
            fillPoly(ctx, [M(d[0], d[1]), M(d[0] + 0.016, d[1]), M(d[2] + 0.016, d[3]), M(d[2], d[3])], "rgba(70,6,12,0.55)");
          });
        }
        /* front opening, off-centre toward the staff side: lining wider on the far side, thin on the near, trim bands outside */
        const cAt = (ly) => mix(strip.c1, strip.c0, ly / strip.top), wAt = (ly) => mix(strip.hw1, strip.hw0, ly / strip.top);
        const edge = (side, off) => [strip.top, 0.0].map((ly) => M(cAt(ly) + side * (wAt(ly) * (side < 0 ? 1.4 : 0.6) + off), ly));
        const eL = edge(-1, 0), eR = edge(1, 0), bL = edge(-1, 0.03), bR = edge(1, 0.03);
        fillPoly(ctx, [eL[0], eR[0], eR[1], eL[1]], WH);
        fillPoly(ctx, [bL[0], eL[0], eL[1], bL[1]], WH);
        fillPoly(ctx, [eR[0], bR[0], bR[1], eR[1]], WH);
        for (let ly = 0.07, i = 0; ly < strip.top - 0.03; ly += 0.06, i++) {
          [-1, 1].forEach((side) => {
            const p = M(cAt(ly) + side * (wAt(ly) * (side < 0 ? 1.4 : 0.6) + 0.015), ly);
            pat(p[0], p[1], 0, -1, i);
          });
        }
        /* hem band */
        fillPoly(ctx, [M(-0.4, 0), M(0.4, 0), M(0.4, 0.05), M(-0.4, 0.05)], WH);
        for (let lx = -0.22, i = 0; lx < 0.23; lx += 0.055, i++) { const p = M(lx, 0.025); pat(p[0], p[1], 1, 0, i); }
        /* hood: far side a broad red panel with a fold, then the opening turned to the staff side under an overhanging brim */
        fillPoly(ctx, [M(-0.32, 1.1), M(-0.09, 1.1), M(-0.11, 0.84), M(-0.16, 0.68), M(-0.32, 0.68)], "rgba(70,6,12,0.3)");
        [[-0.08, 0.96, -0.12, 0.82], [-0.12, 0.82, -0.165, 0.68]].forEach((d) => {
          const p = M(d[0], d[1]), q = M(d[2], d[3]); fillPoly(ctx, quad(p[0], p[1], q[0], q[1], 0.011 * h), "rgba(70,6,12,0.75)");
        });
        const rc = M(ring.cx, ring.cy), rX = ring.rx * sx * h, rY = ring.ry * sy * h;
        ctx.save();
        ctx.beginPath(); ctx.ellipse(rc[0], rc[1], rX, rY, 0, 0, Math.PI * 2); ctx.clip();
        ctx.fillStyle = WH; ctx.fillRect(rc[0] - rX, rc[1] - rY, 2 * rX, 2 * rY);
        /* the void, shifted so only a crescent of lining shows on the far side */
        const dv = 0.0135 * sx * h, sv = 0.0215 * sx * h;
        ctx.beginPath(); ctx.ellipse(rc[0] + f * dv, rc[1], rX - sv, rY, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#12040a"; ctx.fill(); ctx.clip();
        ctx.fillStyle = "#080204"; ctx.fillRect(rc[0] - f * rX, rc[1] - rY, f * 0.7 * rX, 2 * rY);
        fillPoly(ctx, [[rc[0] - f * rX, rc[1] - rY], [rc[0] + f * rX, rc[1] - rY], [rc[0] + f * 0.3 * rX, rc[1] - 0.2 * rY], [rc[0] - f * 0.4 * rX, rc[1] + 0.25 * rY]], "#2a0508");
        ctx.restore();
        /* trim band along the brim edge only */
        ctx.beginPath(); ctx.ellipse(rc[0], rc[1], rX, rY, 0, Math.PI * 1.08, Math.PI * 1.92);
        ctx.strokeStyle = WH; ctx.lineWidth = 0.03 * h; ctx.stroke();
        for (let k = 0; k < 8; k++) {
          const an = Math.PI * (1.14 + k * 0.1), ca = Math.cos(an), sa = Math.sin(an);
          const tx = -rX * sa, ty = rY * ca, tl = Math.hypot(tx, ty) || 1;
          pat(rc[0] + ca * rX, rc[1] + sa * rY, tx / tl, ty / tl, k);
        }
        ctx.restore();
      } else if (look) {
        /* a third value on a mark point is the hem weight, as on the robe (Velindra's cloak planes sway with her hem) */
        const Mh = (lx, ly, w) => { const q = M(lx, ly); if (w) { q[0] += Math.sign(q[0] - x) * hs * w; q[1] -= hemLift * w; } return q; };
        warlockMarks(ctx, look.marks, Mf || Mh, h, style, xsL, side);
        if (look.parts) warlockMarks(ctx, pose === "cast" ? look.parts.cast : look.parts.stand, Mf || Mh, h, style, xsL, side);
        /* Cadmus's cloak is open down the front: one void wedge over the robe and its marks, under the arm */
        /* the opening follows the arm: a narrow slit under the chin, widest at the arm root, narrowing to the hem */
        if (look.arm) {
          const ay = 0.80, ct = 0.93;
          /* the cloak is longer than his legs: its dark inside carries on below them, under the void */
          fillPoly(ctx, [[-0.009, 0.085], [0.004, 0.45], [0.056, 0.45], [0.060, 0.145], [0.048, 0.18], [0.026, 0.004, 1]].map((p) => Mh(p[0], p[1], p[2])), "#3e060b");
          fillPoly(ctx, [[0.030, 1.05], [0.036, 0.95], [0.040, ct], [0.128, ay + 0.04], [0.134, ay - 0.03], [0.062, ay - 0.15], [0.056, 0.50], [0.042, 0.26], [0.027, 0.37], [0.012, 0.31], [0.004, 0.50], [0.006, ay - 0.04], [0.016, ct]].map((p) => Mh(p[0], p[1])), "rgba(8,10,12,1)");
        }
      } else {
      const hdx = x + f * 0.045 * h, hdy = yy - 0.83 * h;
      flatGlow(ctx, hdx, hdy, 0.10 * h, style.glow, 0.35);
      ctx.beginPath(); ctx.ellipse(hdx, hdy, 0.065 * h, 0.085 * h, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(8,10,12,1)"; ctx.fill();
      circle(ctx, x + f * 0.03 * h - 0.02 * h, yy - 0.84 * h, 0.012 * h, style.core);
      circle(ctx, x + f * 0.03 * h + 0.02 * h, yy - 0.84 * h, 0.012 * h, style.core);
      }

      let baseX, baseY, tipX, tipY;
      const partsOn = !!(look && look.parts);
      if (partsOn) {
        [tipX, tipY] = M(...look.parts.tip[pose === "cast" ? "cast" : "stand"]);
      } else if (look && look.flow) {
        baseX = baseY = tipX = tipY = 0; /* no staff */
      } else if (pose === "cast") {
        baseX = x + f * 0.16 * sx * h; baseY = yy - 0.30 * h;
        tipX = x + f * 0.42 * sx * h; tipY = yy - 1.05 * sy * h;
        if (o.reach) {
          /* the staff turns about its foot */
          const len = Math.hypot(tipX - baseX, tipY - baseY);
          const dx = o.reach.x - baseX, dy = o.reach.y - baseY, dl = Math.hypot(dx, dy) || 1;
          tipX = baseX + dx / dl * len; tipY = baseY + dy / dl * len;
        }
      } else {
        baseX = x + f * (look ? look.staff.x0 : 0.20) * sx * h; baseY = yy;
        const rawX = x + f * (look ? look.staff.x1 : 0.27) * sx * h, rawY = yy - (look ? look.staff.top : 0.98) * sy * h;
        const sway = (3 * Math.PI / 180) * clamp(hs / (0.035 * h), -1, 1); /* follows the hem swing */
        const dx = rawX - baseX, dy = rawY - baseY;
        tipX = baseX + dx * Math.cos(sway) - dy * Math.sin(sway);
        tipY = baseY + dx * Math.sin(sway) + dy * Math.cos(sway);
      }
      /* a look with staff.none (Aelius r7) holds no staff: the gem point sits at his clasped hands in every pose */
      const noStaff = !!(look && look.staff && look.staff.none);
      if (noStaff) { baseX = tipX = x + f * look.staff.x1 * sx * h; baseY = tipY = yy - look.staff.top * sy * h; }
      if (partsOn) {
        /* parts, no staff */
      } else if (noStaff) {
        /* nothing to draw */
      } else if (look && look.noStaff) {
        /* no shaft: the tip point is still returned */
      } else if (style.gnarl || style.claw) {
        /* gnarled wood: wobbling edges of uneven width, a few knots */
        const sl = Math.hypot(tipX - baseX, tipY - baseY) || 1;
        const ux = (tipX - baseX) / sl, uy = (tipY - baseY) / sl, nx = -uy, ny = ux;
        const L = [], R = [];
        for (let i = 0; i <= 8; i++) {
          const t = i / 8, w = (0.013 + 0.007 * Math.sin(i * 2.1 + 1) + 0.011 * (i === 2 || i === 4 || i === 6)) * h;
          const c = 0.016 * h * Math.sin(i * 1.7) * (1 - 0.5 * t);
          const px = baseX + (tipX - baseX) * t + nx * c, py = baseY + (tipY - baseY) * t + ny * c;
          L.push([px + nx * w, py + ny * w]); R.push([px - nx * w, py - ny * w]);
        }
        fillPoly(ctx, L.concat(R.slice().reverse()), "#3a281c");
        if (look) {
          /* hard light: the half between the centre line and the lit side */
          const Cc = L.map((p, i) => [(p[0] + R[i][0]) / 2, (p[1] + R[i][1]) / 2]);
          fillPoly(ctx, Cc.concat(R.slice().reverse()), "#5e4230");
        }
        [1.5, 3.2, 4.6, 5.5, 7].forEach((i) => {
          const t = i / 8, c = 0.016 * h * Math.sin(i * 1.7) * (1 - 0.5 * t);
          const px = baseX + (tipX - baseX) * t + nx * c, py = baseY + (tipY - baseY) * t + ny * c;
          const q = 0.012 * h, r = 0.006 * h;
          fillPoly(ctx, [[px - nx * q - ux * r, py - ny * q - uy * r], [px + nx * 0.3 * q + ux * r, py + ny * 0.3 * q + uy * r],
            [px + nx * 0.3 * q + ux * r * 1.8, py + ny * 0.3 * q + uy * r * 1.8], [px - nx * q, py - ny * q]], "#24170f");
        });
      } else if (look) {
        /* hard shaft: a lit strip on the -n side, a shade strip on the +n side */
        const sl = Math.hypot(tipX - baseX, tipY - baseY) || 1;
        const ux = (tipX - baseX) / sl, uy = (tipY - baseY) / sl, nx = -uy, ny = ux;
        const Pt = (lat, fwd) => [tipX + nx * lat * h + ux * fwd * h, tipY + ny * lat * h + uy * fwd * h];
        const B = (lat) => [baseX + nx * lat * h, baseY + ny * lat * h];
        const W = 0.016;
        fillPoly(ctx, [B(-W), Pt(-W * 0.8, -0.02), Pt(0, -0.02), B(0)], "#6b4f3a");
        fillPoly(ctx, [B(0), Pt(0, -0.02), Pt(W * 0.8, -0.02), B(W)], "#2a2320");
      } else {
      ctx.save();
      ctx.strokeStyle = "#2a2320"; ctx.lineWidth = 0.03 * h; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(baseX, baseY); ctx.lineTo(tipX, tipY); ctx.stroke();
      ctx.restore();
      }
      if (look && look.arm) {
        /* Cadmus's arm out to the staff: bare, no sleeve, from under the cloak; drawn over the staff so it follows the sway */
        const sl = Math.hypot(tipX - baseX, tipY - baseY) || 1;
        const ux = (tipX - baseX) / sl, uy = (tipY - baseY) / sl, nx = -uy * f, ny = ux * f;
        const t = look.arm.t, sX = baseX + (tipX - baseX) * t, sY = baseY + (tipY - baseY) * t;
        const P = (lat, fwd) => [sX + nx * lat * h + ux * fwd * h, sY + ny * lat * h + uy * fwd * h];
        /* a bare void arm out of the front opening: upper arm down and forward to the elbow, forearm up to the grip, then a black claw round the staff */
        const Wc = P(-0.034, 0), Rt = M(0.100, 0.80);
        const El = [(Rt[0] + Wc[0]) / 2 - f * 0.04 * h, Math.min((Rt[1] + Wc[1]) / 2 - 0.05 * h, Wc[1] - 0.02 * h)];
        /* a segment a to b, half widths wa and wb: the tapered quad */
        const seg = (a, b, wa, wb) => {
          const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, qx = -dy / d, qy = dx / d;
          return [[a[0] + qx * wa * h, a[1] + qy * wa * h], [b[0] + qx * wb * h, b[1] + qy * wb * h], [b[0] - qx * wb * h, b[1] - qy * wb * h], [a[0] - qx * wa * h, a[1] - qy * wa * h]];
        };
        fillPoly(ctx, seg(Rt, El, 0.035, 0.024), "rgba(8,10,12,1)");
        fillPoly(ctx, seg(El, Wc, 0.024, 0.016), "rgba(8,10,12,1)");
        fillPoly(ctx, [P(-0.038, -0.016), P(-0.014, -0.022), P(0.004, -0.014), P(0.004, 0.016), P(-0.038, 0.018)], "rgba(8,10,12,1)");
        [-0.016, -0.001, 0.014].forEach((g) => {
          fillPoly(ctx, [P(0, g - 0.0055), P(0.022, g - 0.0045), P(0.034, g + 0.0035), P(0.036, g + 0.013), P(0.026, g + 0.006), P(0.018, g + 0.0015), P(0, g + 0.0045)], "rgba(8,10,12,1)");
        });
        /* the staff's shade strip runs through the top far half of the fist */
        fillPoly(ctx, [P(0, 0), P(0.016, 0), P(0.016, 0.008), P(0, 0.008)], "#2a2320");
        /* three bone talons round the staff, over the void claw */
        [-0.016, -0.001, 0.014].forEach((g) => {
          fillPoly(ctx, [P(0, g - 0.008), P(0.024, g - 0.006), P(0.044, g + 0.004), P(0.047, g + 0.016), P(0.034, g + 0.009), P(0.020, g + 0.004), P(0, g + 0.007)], "#e2c79c");
        });
      }

      if (lookC && h >= 120) {
        const hx = cast ? 0.177 : 0.225;
        fillPoly(ctx, [[hx - 0.03, 0.38], [hx + 0.03, 0.37], [hx + 0.035, 0.32], [hx - 0.02, 0.31]].map((p) => M(p[0], p[1])), "#4a3a30");
      }
      if (drawD2) drawD2();
      const glowC = lookD ? "255,138,42" : style.glow;
      gx = tipX; gy = tipY;
      if (Mf) { const gp = Mf(0.05, 1.17); gx = gp[0]; gy = gp[1]; faceT = tilt * f; } /* her beams start at the middle of her dark face */
      if (pose !== "dead" && !look) {
        flatGlow(ctx, gx, gy, pose === "cast" ? 0.22 * h : 0.16 * h, glowC, pose === "cast" ? 1 : 0.8);
      }
      if (look && !partsOn) warlockHead(ctx, look.head, baseX, baseY, tipX, tipY, h);
      if (style.gnarl && !partsOn) {
        /* wooden talons curling round the gem, over the glow */
        const sl = Math.hypot(tipX - baseX, tipY - baseY) || 1;
        const ux = (tipX - baseX) / sl, uy = (tipY - baseY) / sl, nx = -uy, ny = ux;
        [[-1, 1], [-0.45, 0.8], [0.45, 0.8], [1, 1]].forEach((d) => {
          const s = d[0], k = d[1];
          const P = (lat, fwd) => [tipX + nx * lat * h + ux * fwd * h, tipY + ny * lat * h + uy * fwd * h];
          const bx = -0.11, w = 0.014;
          fillPoly(ctx, [
            P(s * w, bx), P(s * 0.075 * k, -0.04), P(s * 0.06 * k, 0.04), P(s * 0.025, 0.115 * k),
            P(s * 0.045 * k, 0.03), P(s * 0.05 * k, -0.035), P(-s * w, bx),
          ], "#3a281c");
        });
      }
      if (style.claw && !partsOn) {
        /* a small claw: three short curled tines gripping the gem */
        const sl = Math.hypot(tipX - baseX, tipY - baseY) || 1;
        const ux = (tipX - baseX) / sl, uy = (tipY - baseY) / sl, nx = -uy, ny = ux;
        const P = (lat, fwd) => [tipX + nx * lat * h + ux * fwd * h, tipY + ny * lat * h + uy * fwd * h];
        [-1, 1].forEach((s) => {
          fillPoly(ctx, [P(s * 0.012, -0.075), P(s * 0.066, -0.02), P(s * 0.064, 0.035), P(s * 0.032, 0.075),
            P(s * 0.044, 0.028), P(s * 0.044, -0.012), P(-s * 0.002, -0.06)], "#3a281c");
        });
        fillPoly(ctx, [P(-0.012, -0.05), P(0.012, -0.05), P(0.014, 0.05), P(0.04, 0.095), P(-0.004, 0.08), P(-0.014, 0.04)], "#3a281c");
      }
      if (lookD) {
        circle(ctx, gx, gy, 0.045 * h, "#ff8a2a");
        circle(ctx, gx - 0.012 * h, gy - 0.012 * h, 0.016 * h, "#ffe2be");
        ctx.save(); ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = Math.max(1, 0.008 * h); ctx.lineCap = "round";
        [[0.075, 3.6, 4.9], [0.1, 5.3, 6.1]].forEach((r) => { ctx.beginPath(); ctx.arc(gx, gy, r[0] * h, r[1], r[2]); ctx.stroke(); });
        ctx.restore();
      } else if (partsOn) {
        /* no crystal */
      } else if (look && look.noStaff) {
        /* no gem */
      } else if (look) {
        /* hard crystal: lit rhombus, core on its two lit-side triangles; casting adds four hard shards behind it */
        const sl = Math.hypot(tipX - baseX, tipY - baseY) || 1;
        const ux = (tipX - baseX) / sl, uy = (tipY - baseY) / sl, nx = -uy, ny = ux;
        const P = (lat, fwd) => [tipX + nx * lat * h + ux * fwd * h, tipY + ny * lat * h + uy * fwd * h];
        const k = 1 + 0.35 * hot;
        const top = P(0, 0.075 * k), lft = P(-0.034 * k, 0), rgt = P(0.034 * k, 0), bot = P(0, -0.04 * k), mid = P(0, 0);
        if (hot > 0.05) {
          [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach((d) => {
            const r = 0.07 + 0.09 * hot;
            fillPoly(ctx, [P(d[0] * 0.07 + d[1] * 0.012, d[1] * 0.07 + d[0] * 0.012), P(d[0] * r, d[1] * r),
              P(d[0] * 0.07 - d[1] * 0.012, d[1] * 0.07 - d[0] * 0.012)], style.core);
          });
        }
        fillPoly(ctx, [top, lft, bot, rgt], style.lit);
        fillPoly(ctx, [top, lft, mid], style.core);
        fillPoly(ctx, [lft, bot, mid], style.core);
      } else circle(ctx, gx, gy, 0.045 * h, style.core);
    });
    ctx.restore();
    if (faceT) {   /* the face leans with the body: the point handed to the beams leans too */
      const dx = gx - x, dy = gy - y, cs = Math.cos(faceT), sn = Math.sin(faceT);
      gx = x + dx * cs - dy * sn; gy = y + dx * sn + dy * cs;
    }
    return { gx, gy };
  };
  /* ---- troops: tiny soldiers drawn by the dozen, no glow ---- */
  F.drawTroop = function drawTroop(ctx, x, y, s, rgb, o) {
    o = o || {};
    let a = o.a ?? 1;
    const f = o.face || 1, ph = o.ph || 0;
    const walk = o.walk || 0;
    let thrust = o.thrust || 0;
    const lunge = o.lunge || 0;
    const pose = o.pose || "march";
    const down = o.down ?? 1;
    if (pose === "dead") a *= 0.55;
    else if (pose === "fight") { x += f * 0.25 * s * lunge; thrust = lunge; }
    if (a < 0.01) return;
    const fill = "rgba(" + rgb + "," + a + ")";
    ctx.save();
    withTilt(ctx, x, y, pose === "dead" ? f * (Math.PI / 2) * down : 0, () => {
      circle(ctx, x, y - 0.86 * s, 0.15 * s, fill);
      ctx.fillStyle = fill;
      ctx.fillRect(x - 0.15 * s, y - 0.72 * s, 0.30 * s, 0.36 * s);

      ctx.strokeStyle = fill; ctx.lineWidth = 0.09 * s;
      ctx.beginPath();
      ctx.moveTo(x, y - 0.36 * s); ctx.lineTo(x + f * 0.16 * s * Math.sin(walk), y);
      ctx.moveTo(x, y - 0.36 * s); ctx.lineTo(x - f * 0.16 * s * Math.sin(walk), y);
      ctx.stroke();

      if (pose !== "dead") {
        const spBase = [x + f * 0.14 * s, y - 0.20 * s];
        const spEnd = [x + f * (0.26 * s + 0.18 * s * thrust), y - 1.15 * s];
        ctx.strokeStyle = fill; ctx.lineWidth = Math.max(1, 0.06 * s);
        ctx.beginPath(); ctx.moveTo(spBase[0], spBase[1]); ctx.lineTo(spEnd[0], spEnd[1]); ctx.stroke();
        const dx = spEnd[0] - spBase[0], dy = spEnd[1] - spBase[1], len = Math.hypot(dx, dy) || 1;
        const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
        fillPoly(ctx, [
          [spEnd[0] - nx * 0.06 * s, spEnd[1] - ny * 0.06 * s],
          [spEnd[0] + nx * 0.06 * s, spEnd[1] + ny * 0.06 * s],
          [spEnd[0] + ux * 0.12 * s, spEnd[1] + uy * 0.12 * s],
        ], fill);
      }

      if (o.shield) {
        circle(ctx, x + f * 0.14 * s, y - 0.52 * s, 0.13 * s, "rgba(" + rgb + "," + (a * 0.55) + ")");
      }

      if (pose !== "dead" && o.banner) {
        const top = [x - f * 0.20 * s, y - 1.7 * s];
        fillPoly(ctx, quad(x - f * 0.20 * s, y, top[0], top[1], 0.06 * s), fill);
        const wv = 0.06 * s * Math.sin(G.t * 4 + ph);
        fillPoly(ctx, [
          top,
          [top[0] + f * 0.55 * s, top[1] + 0.08 * s + wv],
          [top[0] + f * 0.50 * s, top[1] + 0.38 * s + wv],
          [top[0], top[1] + 0.32 * s],
        ], fill);
      }
    });
    ctx.restore();
  };

  /* ---- a plain mortal: pale, unlit, no crown or glow ---- */
  F.drawMortal = function drawMortal(ctx, x, y, h, o) {
    o = o || {};
    const a = o.a ?? 1, f = o.face || 1, tilt = o.tilt || 0;
    if (a < 0.01) return;
    const walk = o.walk || 0;
    const LIT = "#c9c4b8", SHADE = "#8a857c";
    ctx.save();
    ctx.globalAlpha = a;
    withTilt(ctx, x, y, tilt * f, () => {
      litShade(ctx, () => {
        ctx.beginPath();
        ctx.arc(x, y - 0.90 * h, 0.09 * h, 0, Math.PI * 2);
        tracePoly(ctx, [
          [x - 0.11 * h, y - 0.80 * h], [x + 0.11 * h, y - 0.80 * h],
          [x + 0.08 * h, y - 0.45 * h], [x - 0.08 * h, y - 0.45 * h],
        ]);
      }, x - 0.03 * h, LIT, SHADE);

      const swing = f * 0.12 * h * Math.sin(walk);
      fillPoly(ctx, quad(x - 0.04 * h, y - 0.45 * h, x - swing, y, 0.06 * h), SHADE);
      fillPoly(ctx, quad(x + 0.04 * h, y - 0.45 * h, x + swing, y, 0.06 * h), SHADE);

      ctx.strokeStyle = SHADE; ctx.lineWidth = 0.05 * h;
      ctx.beginPath();
      ctx.moveTo(x - 0.11 * h, y - 0.80 * h); ctx.lineTo(x - 0.11 * h + swing, y - 0.45 * h);
      ctx.moveTo(x + 0.11 * h, y - 0.80 * h); ctx.lineTo(x + 0.11 * h - swing, y - 0.45 * h);
      ctx.stroke();
    });
    ctx.restore();
  };
})(window.GenFig);

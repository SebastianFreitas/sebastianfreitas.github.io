window.GenRoles = (function () {
  "use strict";

  const STEP = 0.25;
  let figs = null, figKey = "";

  const BLINK = 0.2;

  function hash(i) {
    const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  }

  function lerp(a, b, u) { return a + (b - a) * u; }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  // r65 ROUGH: where each east-goer stands, [x / W, foot y / H, scale, behind]: each with a role. behind is what it stands
  // behind: "" nothing, "near" the near flesh sheet, "far" both sheets, "pile" the dust pile.
  // The slab keeps GenRootMass's spot (its CX, GROUND): it turns into the mass there.
  const SPOT = {
    gentleman: [0.142, 0.80, 0.85, "near"],   // leans out from behind the dark column on the left
    tower: [0.066, 0.80, 0.85, ""],           // a post at the far left
    mass: [0.305, 0.76, 0.85, "far"],          // half behind the thin dark fold right of the left lobe
    roller: [0.215, 0.915, 1.15, ""],         // foreground left, on the dark rim
    needle: [0.345, 0.90, 1, ""],             // foreground left
    bundle: [0.462, 0.82, 1, "pile"],        // behind the dust pile's left shoulder
    eye: [0.435, 0.56, 1, ""],                // at the ring, left
    slab: [0.50, 0.90, 0.85, ""],
    blinker: [0.607, 0.905, 1, ""],           // foreground, right of the slab
    comb: [0.635, 0.775, 0.85, ""],           // at the ring, lower right
    chime: [0.705, 0.70, 1, ""],              // at the ring, right
    prism: [0.78, 0.76, 0.85, ""],            // right of the chime
    knot: [0.707, 0.914, 0.85, "far"],        // nested in the small pocket at the bottom right
    swarmling: [0.79, 0.50, 0.9, ""],       // hovers between the blue specks and the ring
    mound: [0.88, 0.70, 0.85, "near"],        // half out from behind the right wall
    veil: [0.81, 0.925, 1, ""],               // foreground right
    bloom: [0.875, 0.86, 1, ""],               // foreground right corner
  };

  // r66: how each one reaches its spot, [fromX / W, fromFootY / H, t0 (s), steps, hide]: from t0, a straight line in `steps` held
  // steps, one every 0.2 s; hide is the sheet it is clipped to only on the way. A kind missing here keeps the walk-in from the side.
  const ENTER = {
    // guards: along the dark rim from the frame's side, posts taken together at 2.2 to 2.6 s
    slab:      [1.06, 0.90, 0.0, 13, ""],
    blinker:   [1.06, 0.905, 0.2, 11, ""],
    needle:    [-0.06, 0.90, 0.4, 9, ""],
    roller:    [-0.06, 0.915, 0.8, 7, ""],
    veil:      [1.06, 0.925, 1.0, 6, ""],
    bloom:     [1.06, 0.86, 1.4, 5, ""],
    tower:     [-0.06, 0.80, 1.8, 3, ""],
    // tenders: through the cavity to the ring's place, there by 4.2 to 4.6 s
    eye:       [-0.06, 0.56, 2.0, 11, "near"],   // floats in behind the left dark column
    comb:      [1.06, 0.775, 2.2, 10, "near"],   // walks out from behind the right wall
    chime:     [0.705, -0.02, 2.6, 9, ""],       // comes straight down from above the frame
    prism:     [1.06, 0.76, 2.8, 7, "near"],     // out from behind the right wall, after the comb
    swarmling: [0.90, -0.04, 3.0, 8, ""],        // drifts down from the top right
    // the ones that hide: out of hiding last
    mass:      [0.305, 0.95, 4.8, 5, ""],        // rises in the lobe's mouth from below its bottom lip (its own "far" clip hides it)
    knot:      [0.707, 1.03, 5.0, 3, ""],        // rises into its pocket from below it
    bundle:    [0.505, 0.82, 5.4, 3, ""],        // slides out from behind the middle of the dust pile
    mound:     [1.02, 0.70, 5.4, 5, ""],         // pushes out from behind the right wall
    gentleman: [0.108, 0.80, 6.4, 3, ""],        // steps out from wholly behind the left column, last
  };

  function build(W, H) {
    const roster = (window.GenOld && GenOld.ROSTER) || [];
    const east = roster.filter((o) => o.side === 1);
    const n = east.length;
    if (!n) { figs = []; return; }
    let maxHf = 0;
    for (const o of east) if (o.hf > maxHf) maxHf = o.hf;
    const spot = (i) => SPOT[east[i].kind] || [0.10 + 0.80 * (i + 0.5) / n, i % 2 === 0 ? 0.90 : 0.97, i % 2 === 0 ? 0.85 : 1, ""];
    // the story's dressing clock: one at a time along the line (left to right), the headless gentleman last, 2.8 s in all
    const dOrder = east.map((o, i) => i).sort((a, b) => (east[a].kind === "gentleman") - (east[b].kind === "gentleman") || spot(a)[0] - spot(b)[0]);
    const dGap = n > 1 ? 2.8 / (n - 1) : 0;
    figs = east.map((o, i) => {
      const [fx, fy, sc, behind] = spot(i);
      const sx = W * fx;
      const h = Math.max(H * 0.08, H * 0.20 * o.hf / maxHf) * sc * 1.35;
      const startX = sx < W / 2 ? -0.1 * W : 1.1 * W;
      let t0 = 0.15 * i;
      let enter = null;
      const en = ENTER[o.kind];
      if (en) {
        t0 = en[2];
        enter = { x: en[0] * W, y: en[1] * H, steps: en[3], hide: en[4] };
      }
      return {
        enter,
        ob: Object.assign({}, o, { dressed: false }),
        obD: Object.assign({}, o, { dressed: true }),
        dsnap: dOrder.indexOf(i) * dGap,
        i, sx, y: fy * H, h, startX, t0, behind,
      };
    }).sort((a, b) => a.y - b.y);   // drawn far to near
  }

  // dt (the circle's story only) is the dressing clock: the old ones are bare while dt < their step, dressed after; no gestures.
  // Without dt (the roles beat) they stay bare to the end, so they dress once, in the story (owner 2026-12-07)
  function draw(ctx, W, H, t, reduced, dt, S) {
    if (!W || !H || !window.GenEye || !window.GenOld) return;
    if (t < 0) t = 0;
    GenEye.draw(ctx, W, H, 99, reduced, S !== undefined, true);   // the pile is painted below, after the figures behind it; in the circle (S set) the circle draws the star

    const key = W + "x" + H;
    if (key !== figKey) { figKey = key; build(W, H); }
    if (!figs || !figs.length) { GenEye.drawPile(); return; }

    const k = Math.floor((t - 2.8) / 1.2);
    const inWindow = t >= 2.8;
    const poolX = S !== undefined ? 0.565 * W : 0.30 * W;   // what they watch: the star's pool, then (in the story) the circle

    function drawOne(f) {
      let x, y = f.y, h = f.h, phase = 0, gest = 0, look;
      if (reduced) {
        if (S !== undefined && window.GenRootMass && f.ob.kind === GenRootMass.KIND) return;
        x = f.sx;
        look = poolX;
        const pose = { phase, look, sy: 1, kneel: 0, gest: 0, make: -1 };
        const ro = S === undefined ? f.ob : f.obD;   // the roles beat's still is bare, the story's still dressed
        ctx.save();
        try {
          GenOld.drawKind(ctx, ro.kind, ro, x, y, h, pose);
        } catch (e) { /* skip a figure whose painter throws */ }
        ctx.restore();
        return;
      }

      if (t < f.t0) return;
      // r52a (root): the old one that turns into the mass is drawn by GenRootMass once it has snapped, and never dresses
      const turner = S !== undefined && f.ob.kind === (window.GenRootMass && GenRootMass.KIND);
      if (turner && GenRootMass.owns(S)) return;
      let moving, arrived;
      if (f.enter) {
        const nst = clamp(Math.floor((t - f.t0) / 0.2 + 1e-6), 0, f.enter.steps);
        x = lerp(f.enter.x, f.sx, nst / f.enter.steps);
        y = lerp(f.enter.y, f.y, nst / f.enter.steps);
        arrived = nst >= f.enter.steps;
        moving = !arrived;
      } else {
        const u = clamp((t - f.t0) / 1.6, 0, 1);
        const uq = Math.floor(u * 8) / 8;
        x = lerp(f.startX, f.sx, uq);
        moving = u > 0 && u < 1;
        arrived = u >= 1;
      }
      if (moving) {
        phase = Math.floor(t / STEP) * Math.PI / 2;
        look = f.sx;
      } else {
        phase = 0;
        look = poolX;
      }

      const story = dt !== undefined;
      const dressed = story && !turner && dt >= f.dsnap + BLINK;
      const blinking = story && !turner && dt >= f.dsnap && dt < f.dsnap + BLINK;
      if (blinking) return;

      // the last gesture window (7.6 s) is skipped: nothing may pop at the cut into the circle
      if (!story && arrived && inWindow && t < 7.6 && (f.i + k) % 3 === 0) {
        const win = t - (2.8 + k * 1.2);
        gest = win < 0.4 ? 1 : 0;
      }

      const ob = dressed ? f.obD : f.ob;
      const pose = { phase, look, sy: 1, kneel: 0, gest, make: -1 };
      ctx.save();
      try {
        GenOld.drawKind(ctx, ob.kind, ob, x, y, h, pose);
      } catch (e) { /* skip a figure whose painter throws */ }
      ctx.restore();

      if (gest > 0) {
        const tw = h * 0.14, th = h * 0.18;
        const tx = x + h * 0.12, ty = y - h * 0.62;
        ctx.fillStyle = "#5c4a44";
        ctx.fillRect(tx, ty, tw, th);
        ctx.fillStyle = "#3e3234";
        ctx.fillRect(tx + tw * 0.4, ty, tw * 0.6, th);
      }
    }

    // behind the flesh: the clip is fixed in the scene, so a figure walking in goes behind it
    function drawBehind(f) {
      ctx.save();
      if (f.behind === "far") GenSoup.clipHoles(ctx, W, H, "far");
      GenSoup.clipHoles(ctx, W, H, "near");
      drawOne(f);
      ctx.restore();
    }
    // r66: a figure with an entry hide passes behind that flesh while on its way, so it is drawn in the near pass then
    const hiding = (f) => !reduced && f.enter && f.enter.hide === "near" && t < f.t0 + f.enter.steps * 0.2;
    for (const f of figs) if (f.behind === "far") drawBehind(f);
    for (const f of figs) if (f.behind === "near" || (!f.behind && hiding(f))) drawBehind(f);
    for (const f of figs) if (f.behind === "pile") drawOne(f);
    GenEye.drawPile();
    for (const f of figs) if (!f.behind && !hiding(f)) drawOne(f);
  }

  return { draw };
})();

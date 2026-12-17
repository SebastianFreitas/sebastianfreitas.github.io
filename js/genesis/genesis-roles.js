window.GenRoles = (function () {
  "use strict";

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

  // r84: what the old ones do in the story, key poses per kind (built below, a round per group): s is story seconds. x, y (fractions, as SPOT; foot y) are where it
  // stands from s, reached in 5 held steps over the second before; a key without them keeps the last place. look (an x fraction of W),
  // gest and sy snap at s and hold. A kind missing here stays at its SPOT. Corrupt (S >= 29) turns every look to the disc.
  const CX = 0.56;
  const STORY = {
    // r84a: rot (deg about the foot), dy (fraction of h, + down) and b (what it stands behind) snap and hold, as look
    gentleman: [{ s: 3.3, b: "" }, { s: 4.2, x: 0.165, d: 0.8, look: 0.228 }, { s: 21.8, x: 0.150, d: 0.8 }, { s: 28.0, x: 0.165, d: 0.6 }],
    roller:    [],
    tower:     [{ s: 4.4, x: 0.095, d: 0.8, b: "near" }],
    needle:    [{ s: 6.4, x: 0.085, y: 0.80, d: 3.0, b: "near" }],
  };
  // the gentleman and roller deliver the spire's seven stages: stage k snaps at DT[k] (see BUILD)
  const DT = [4.6, 7.0, 9.4, 11.8, 14.2, 16.6, 19.0];
  DT.forEach((T, k) => {
    STORY.roller.push({ s: T - 0.2, x: 0.262, d: 0.4 }, { s: T, rot: 12 }, { s: T + 0.4, rot: 0 }, { s: T + 1.6, x: 0.30 - 0.016 * k, d: 0.6 });
  });
  STORY.roller.push({ s: 22, x: 0.30, d: 1.0 }, { s: 24, x: 0.19, d: 1.0 }, { s: 26, x: 0.26, d: 1.0, look: 0.22 });
  for (const p of [7.0, 11.4, 15.8]) STORY.tower.push({ s: p, x: 0.128, rot: 5, look: 0.5, d: 0.4 }, { s: p + 1.4, x: 0.095, rot: 0, d: 0.4 });
  STORY.tower.push({ s: 20.5, x: 0.066, b: "", d: 1.0 });
  for (let s = 22, a = true; s < 29; s += 3, a = !a) STORY.tower.push({ s, look: a ? 0.22 : 0.50 });
  for (const p of [9.0, 13.4, 17.8]) STORY.needle.push({ s: p, x: 0.122, rot: -8, d: 0.4 }, { s: p + 1.4, x: 0.085, rot: 0, d: 0.4 });
  STORY.needle.push({ s: 20.5, x: 0.10, y: 0.90, b: "", rot: -12, look: 0.22, d: 1.0 });

  // r84b: mass (sinks as the heap grows), bundle (out from the pile, a bead at a time), eye and swarmling (the pair that look and ferry)
  const BEADS = [6.4, 9.6, 13.6, 17.6, 22.0, 24.0, 25.6, 27.0];
  const ARR = [0, 1, 2, 3, 4, 5, 6, 7].map((n) => 6.8 + 2.4 * n);
  STORY.mass = [{ s: 0, look: 0.305 }].concat([5.4, 8.6, 12.6, 16.6, 21.0].map((s, k) => ({ s, dy: [0.08, 0.15, 0.22, 0.28, 0.34][k] })));
  STORY.bundle = [{ s: 5.0, x: 0.405, y: 0.90, d: 1.0, b: "" }];
  BEADS.forEach((B, j) => STORY.bundle.push({ s: B - 0.2, dy: -0.06, rot: j % 2 ? -6 : 6 }, { s: B + 0.2, dy: 0, rot: j % 2 ? 6 : -6 }));
  STORY.eye = [{ s: 0, look: CX }, { s: 4, rot: -10 }, { s: 6, sy: 0.92 }];
  for (let s = 4; s < 29; s += 2) if (!ARR.some((A) => s >= A + 0.4 && s <= A + 1.6)) STORY.eye.push({ s, look: [0.50, 0.56, 0.62, 0.68, 0.62, 0.56][((s < 16 ? s - 4 : s - 16) / 2) % 6] });
  for (const s of [8, 16, 24]) STORY.eye.push({ s, dy: -0.12 }, { s: s + 1, dy: 0 });
  ARR.forEach((A) => STORY.eye.push({ s: A + 0.4, rot: -18, look: 0.86 }, { s: A + 1.6, rot: -10, look: CX }));
  STORY.eye.sort((a, b) => a.s - b.s);
  STORY.swarmling = [];
  ARR.forEach((A) => STORY.swarmling.push({ s: A - 1.2, x: 0.79, y: 0.42, d: 1.0, look: 0.79 }, { s: A, x: 0.86, y: 0.30, d: 1.2, look: 0.86 }));
  for (let s = 23.6, a = 1; s < 29; s += 2, a = -a) STORY.swarmling.push({ s, dy: 0.05 * a });
  STORY.swarmling.sort((a, b) => a.s - b.s);   // the dy keys are pushed after the trips

  // r84c: the chime and prism climb the disc's right rim in turns; the knot and veil peek in turns from the pocket and the right wall
  STORY.chime = [{ s: 6, x: 0.715, y: 0.64, look: CX }, { s: 10, y: 0.58 }, { s: 14, y: 0.52 }];
  STORY.prism = [{ s: 8, x: 0.745, y: 0.68, look: CX }, { s: 12, y: 0.62 }, { s: 16, x: 0.76, y: 0.56 }];
  [6, 10, 14].forEach((A) => STORY.chime.push({ s: A, rot: 7 }, { s: A + 0.4, rot: 0 }));
  [8, 12, 16].forEach((A) => STORY.prism.push({ s: A, rot: -7 }, { s: A + 0.4, rot: 0 }));
  [18, 22, 26].forEach((A) => STORY.chime.push({ s: A, look: 0.76 }, { s: A + 2, look: CX }));
  [20, 24, 28].forEach((A) => STORY.prism.push({ s: A, look: 0.715 }, { s: A + 2, look: CX }));
  STORY.chime.sort((a, b) => a.s - b.s);   // the rot keys are pushed after the climb keys
  STORY.prism.sort((a, b) => a.s - b.s);
  STORY.knot = [];
  STORY.veil = [{ s: 6.0, x: 0.955, y: 0.77, d: 2.0, b: "near" }];
  [5.0, 9.8, 14.6, 19.4, 24.2].forEach((P) => STORY.knot.push({ s: P, dy: -0.45, look: 0.94 }, { s: P + 0.8, dy: 0 }));
  STORY.knot.push({ s: 28, dy: -0.3, look: 0.94 });
  [7.4, 12.2, 17.0, 21.8, 26.6].forEach((P) => STORY.veil.push({ s: P, x: 0.915, rot: 6, look: 0.707, d: 0.4 }, { s: P + 1.0, x: 0.955, rot: 0, d: 0.4 }));
  STORY.veil.push({ s: 28, x: 0.915, d: 0.4 });

  // r84d: the blinker and comb call and answer; the mound shuffles between pieces of its heap and the bloom edges up it; corrupt
  STORY.comb = []; STORY.blinker = [];
  for (let n = 0; n < 8; n++) {
    const R = 4 + 3 * n;
    STORY.comb.push({ s: R, x: 0.60, d: 0.6, look: 0.607 }, { s: R + 2.0, x: 0.65, d: 0.6 });
    STORY.blinker.push({ s: R, look: 0.635 }, { s: R + 1.0, dy: -0.18, rot: -10, x: 0.622, d: 0.4 }, { s: R + 1.4, dy: 0, rot: 0, x: 0.607, d: 0.4 });
  }
  STORY.comb.push({ s: 27.4, x: 0.63, d: 0.6, look: CX });   // the last round runs past S 26, so both rest after it
  STORY.blinker.push({ s: 27.4, x: 0.60, d: 0.6, look: CX });
  const HT = [6.0, 8.8, 11.6, 14.4, 17.2, 20.0];
  STORY.mound = [{ s: 5.5, x: 0.835, y: 0.885, d: 2.0, b: "", look: 0.91 }, { s: 21, x: 0.835, d: 0.6 }];
  STORY.bloom = [{ s: 22.5, x: 0.81, y: 0.835, d: 0.6, rot: -4 }];   // r94: on the floor left of the dwelling, off its top
  HT.forEach((T, k) => {
    if (k) STORY.mound.push({ s: T - 0.6, x: 0.835 + 0.025 * (k % 2), d: 0.6 });
    STORY.bloom.push({ s: T + 1.0, x: 0.78 + 0.004 * (k + 1) });
  });
  // corrupt (S >= 29): the actions are done or held; the movers shift a step toward the disc, the floaters sink a little
  for (const kind of ["comb", "blinker", "mound", "bloom", "gentleman", "roller", "tower", "needle", "mass", "bundle", "chime", "prism", "eye", "swarmling"]) {
    const T = STORY[kind].sort((a, b) => a.s - b.s), last = (f) => { const q = T.filter((k) => k[f] !== undefined).pop(); return q ? q[f] : undefined; };
    if (["chime", "prism", "eye", "swarmling"].includes(kind)) { const dy = (last("dy") || 0) - 0.04; T.push({ s: 31, dy }, { s: 35, dy: dy - 0.04 }); continue; }
    const rx = last("x") !== undefined ? last("x") : SPOT[kind][0], dir = rx > CX ? -1 : 1;
    T.push({ s: 31, x: rx + dir * 0.012, d: 0.2 }, { s: 35, x: rx + dir * 0.024, d: 0.2 });
  }

  // r87: the gentleman's performance, channels of keys [s, value]; each segment between two keys is crossed in 3 held steps that snap
  // (never tweened, art-style "snap with no in-betweens"). arm 0..1 raises his front hand (dressed: the cane's grip) toward the spire;
  // cane turns the cane in degrees about the grip (-135 points it up-right); hat 0..1 tips the hat; tap 0..1 lifts the cane; lean, degrees about the foot
  const GK = { arm: [], cane: [], hat: [], tap: [], lean: [] };
  DT.forEach((T, k) => {
    const turn = k >= 2 && k <= 5, dressed = k >= 4;   // collar stages; dressed from S 14.0
    GK.arm.push([T + 0.05, 0], [T + 0.35, 1], [T + 1.30, 1]);
    if (turn && !dressed) GK.arm.push([T + 1.45, 0.85], [T + 1.60, 1]); else GK.arm.push([T + 1.60, 1]);
    GK.arm.push([T + 1.95, 0]);
    if (dressed) {
      GK.cane.push([T + 0.05, 0], [T + 0.35, -135], [T + 1.30, -135]);
      if (turn) GK.cane.push([T + 1.45, -155], [T + 1.60, -135]);
      GK.cane.push([T + 1.95, 0]);
    }
  });
  GK.arm.push([31.0, 0], [31.25, 0.6], [35.0, 0.6], [35.4, 0]);
  GK.cane.push([31.0, 0], [31.25, -90], [35.0, -90], [35.4, 0]);
  GK.hat.push([16.15, 0], [16.35, 0.3], [16.55, 0], [24.3, 0], [24.6, 0.5], [25.0, 0.5], [25.3, 0], [35.4, 0], [35.9, 1]);
  GK.tap.push([14.02, 0], [14.10, 1], [14.20, 0], [18.55, 0], [18.65, 1], [18.75, 0], [18.85, 1], [18.95, 0],
    [22.9, 0], [23.0, 1], [23.1, 0], [26.4, 0], [26.5, 1], [26.6, 0], [26.7, 1], [26.8, 0]);
  GK.lean.push([4.45, 0], [4.65, 5], [4.95, 0], [6.55, 0], [6.75, -5], [6.95, -5], [7.15, 0], [8.95, 0], [9.10, 4], [9.30, 0],
    [11.35, 0], [11.55, -5], [11.65, -5], [11.85, 0], [21.8, 0], [22.1, -6], [22.5, -6], [22.8, 0], [24.3, 0], [24.6, 8], [25.0, 8], [25.3, 0],
    [29.0, 0], [29.15, -6], [31.0, -6], [31.25, -2], [35.4, -2], [35.9, 6]);
  for (const c in GK) GK[c].sort((a, b) => a[0] - b[0]);
  function chan(K, S) {
    if (!K.length) return 0;
    for (let i = 1; i < K.length; i++) if (S < K[i][0]) return S <= K[i - 1][0] ? K[i - 1][1] : lerp(K[i - 1][1], K[i][1], (Math.floor((S - K[i - 1][0]) / (K[i][0] - K[i - 1][0]) * 3) + 1) / 3);
    return K[K.length - 1][1];
  }
  // r106 adds story keys to the needle pitch/splay and the mass bristle/hunch/lift/turn tables below and drops the r92 keys listed in the r106 needle and mass blocks (after the mound's);
  // the needle's step poses (r92): pitch in degrees (+ lowers the beak toward the dwelling, - rocks it back on the rear barb),
  // splay -1..1 (barbs fold at -, spread at +); each key snaps at its s and holds, no tween
  const NK = {
    pitch: [[3, 0], [5.0, -8], [7.0, 14], [10.0, -10], [12.4, 16], [15.4, -6], [19.0, 22], [21.8, 0], [24.5, -12], [27.2, 8], [29.0, 38], [30.2, 10], [33.0, -8], [36.0, 12], [38.5, 0]],
    splay: [[3, 0], [5.5, 1], [8.5, -0.6], [11.0, 0.8], [14.0, -0.6], [16.5, 1], [19.8, -0.6], [22.5, 0], [25.5, 1], [28.0, -0.6], [31.0, 1], [34.0, -0.6], [37.0, 0]],
    // the mound (r92): lean in degrees toward the bloom (+, about its foot; the bloom edges up at S 7, 9.8 ... 21), shrug 0..1 shifts the
    // top of the heap sideways a step and lifts it, open 0..1 opens a hole on its front; every key snaps and holds, no hold over 3.5 s
    mlean: [[3, 0], [7.1, 3], [8.4, 0], [9.9, 3], [11.2, 0], [12.7, 3], [14.0, 0], [15.5, 3], [16.8, 0], [18.3, 3], [19.6, 0], [21.1, 5], [22.6, 0], [25.5, -3], [28.5, 0], [29.2, -5], [32.0, 0], [35.5, 4], [38.0, 0]],
    shrug: [[3, 0], [4.5, 1], [5.8, 0], [8.2, 1], [9.4, 0], [11.0, 1], [12.2, 0], [13.8, 1], [14.9, 0], [16.5, 1], [17.6, 0], [19.4, 1], [20.5, 0], [23.5, 1], [24.7, 0], [26.7, 1], [27.9, 0], [30.5, 1], [32.0, 0], [34.0, 1], [35.2, 0], [37.5, 1], [38.7, 0]],
    open: [[3, 0], [8.0, 1], [9.0, 0], [13.0, 1], [14.0, 0], [17.5, 1], [18.5, 0], [23.0, 1], [24.5, 0], [27.0, 1], [28.5, 0], [33.0, 1], [34.5, 0], [38.0, 1]],
    // the mass (r92): bristle 0..1 lengthens its fur spikes, hunch 0..1 squats the body, lift 0..1 raises one lobe like a limb,
    // turn 0/1 swings its face to the root mass at its right; every key snaps and holds, no hold over 3.5 s
    bristle: [[3, 0], [5.6, 1], [7.0, 0], [9.4, 1], [10.8, 0], [13.2, 1], [14.6, 0], [17.0, 1], [18.4, 0], [22.2, 1], [23.6, 0], [26.5, 1], [28.0, 0], [31.5, 1], [33.0, 0], [36.5, 1], [38.0, 0]],
    hunch: [[3, 0], [8.0, 1], [9.2, 0], [12.0, 1], [13.0, 0], [15.8, 1], [17.0, 0], [20.0, 1], [21.4, 0], [24.8, 1], [26.0, 0], [29.0, 1], [30.4, 0], [34.5, 1], [36.0, 0]],
    lift: [[3, 0], [6.6, 1], [7.8, 0], [11.2, 1], [12.4, 0], [19.0, 1], [20.2, 0], [28.4, 1], [29.8, 0], [34.0, 1], [35.3, 0]],
    turn: [[3, 0], [10.0, 1], [11.5, 0], [16.2, 1], [17.6, 0], [23.2, 1], [24.4, 0], [30.8, 1], [32.2, 0], [37.2, 1], [38.5, 0]],
  };
  // the prism's job (r101): it pumps the blue in. Numbers are real S from genesis-rootstory.js: BLOBS leave at B (13.33 + 1.5 n), the red lifts
  // grip at G (LIFTS + 1.0 = 26 + 2.5 n). pturn 0/1 turns it to the blue specks on its right, pflare 0..1 splays its points, psq 0/1 squashes it,
  // pfold 0..1 folds them tight, phunch 0/1 a lower hunch; each key snaps and holds, no hold over 3 s
  const PB = [13.33, 14.83, 16.33, 17.83, 19.33, 20.83], PG = [26, 28.5, 31, 33.5, 36, 38.5];
  NK.pturn = [[2.0, 1], [4.6, 0], [6.2, 1], [7.6, 0], [10.0, 1], [11.6, 0]];
  NK.pflare = [[3, 0]]; NK.psq = [[3, 0]]; NK.pfold = [[3, 0]]; NK.phunch = [[3, 0], [29.0, 1]];
  PB.forEach((B) => {
    NK.pflare.push([B - 0.35, 1], [B, 0], [B + 0.7, 0.5]);
    NK.psq.push([B - 0.35, 1], [B, 0]);
  });
  NK.pflare.push([23.5, 0]);
  PG.forEach((G) => NK.pfold.push([G, 1], [G + 0.8, 0.5]));
  function prismPose(S) {
    return { pturn: stepChan(NK.pturn, S), pflare: stepChan(NK.pflare, S), psq: stepChan(NK.psq, S), pfold: stepChan(NK.pfold, S), phunch: stepChan(NK.phunch, S) };
  }
  // the chime's job (r101): it answers each grey ball. L = CARRIES + 2.25 in genesis-rootstory.js (the grey-ball landings); G as above.
  // cg 0..1 opens the gaps in its stack, ct 0..1 tilts its top part toward the disc, cu1 / cu2 0/1 turn the top / next part to the disc,
  // cq 0/1 clenches it (squashed, narrowed), cd 0/1 droops the top part; each key snaps and holds, no hold over 3 s
  const CL = [5.5, 7.75, 9.75, 11.75, 13.75, 15.75];
  NK.cg = [[3, 0]]; NK.ct = [[2.5, 1], [4.5, 0]]; NK.cu1 = [[3, 0], [18.0, 1], [21.0, 0]]; NK.cu2 = [[3, 0], [19.5, 1], [21.0, 0]];
  NK.cq = [[3, 0]]; NK.cd = [[3, 0], [29.0, 1]];
  CL.forEach((L) => {
    NK.cg.push([L + 0.15, 1], [L + 0.55, 0.5], [L + 0.95, 0]);
    NK.ct.push([L + 0.15, 1], [L + 0.55, 0.5], [L + 0.95, 0]);
  });
  PG.forEach((G) => NK.cq.push([G + 0.15, 1], [G + 0.75, 0]));
  function chimePose(S) {
    return { cg: stepChan(NK.cg, S), ct: stepChan(NK.ct, S), cu1: stepChan(NK.cu1, S), cu2: stepChan(NK.cu2, S), cq: stepChan(NK.cq, S), cd: stepChan(NK.cd, S) };
  }
  // the comb's job (r101): it rakes each new branch. L as above (CARRIES + 2.25), G as above, blue S 18-21. kr 0..1 shears its tines toward the
  // disc, ku 0..1 draws them up short, kb 0/1 bunches them, kw 0/1 splays them wide; each key snaps and holds, no hold over 3 s
  NK.kr = [[3, 0]]; NK.ku = [[3, 0], [18.3, 1], [19.8, 0.5], [21.3, 0]]; NK.kb = [[3, 0]]; NK.kw = [[3, 0], [37.0, 1], [38.0, 0]];
  CL.forEach((L) => NK.kr.push([L + 0.3, 0.5], [L + 0.7, 1], [L + 1.3, 0]));
  PG.forEach((G) => NK.kb.push([G + 0.3, 1], [G + 0.9, 0]));
  function combPose(S) {
    return { kr: stepChan(NK.kr, S), ku: stepChan(NK.ku, S), kb: stepChan(NK.kb, S), kw: stepChan(NK.kw, S) };
  }
  // the roller's job (r102): it delivers the spire's stages, then braces. DT = the spire stage times (4.6 + 2.4 k, above), G as above, first red
  // dots 24 to 26.25. rtw degrees of twist added to the bare wheel's turn, rpt points length (1 rest), rsq squash (1 rest, flatter and wider
  // below); each key snaps and holds. From 29 the half-up pose (0.92, 0.9) is its rest
  NK.rtw = [[0, 0], [1.5, 15], [3.0, 0]]; NK.rpt = [[0, 1]]; NK.rsq = [[0, 1]];
  DT.forEach((T) => {
    NK.rtw.push([T - 0.6, -15], [T, 15], [T + 1.0, 0]);
    NK.rpt.push([T - 0.6, 0.75], [T, 1.3], [T + 1.0, 1]);
  });
  NK.rpt.push([24.3, 1.3], [25.2, 1]);
  PG.forEach((G) => {
    NK.rsq.push([G + 0.45, 0.8], [G + 1.1, 0.92]);
    NK.rpt.push([G + 0.45, 0.75], [G + 1.1, 0.9]);
  });
  function rollerPose(S) { return { rtw: stepChan(NK.rtw, S), rpt: stepChan(NK.rpt, S), rsq: stepChan(NK.rsq, S) }; }
  // the blinker's job (r102): it calls the comb and watches. R = its calls (4 + 3 n, STORY.blinker above), L and G as above, blue S 18 to 21,
  // tear bursts TB = TEARS + 1.0. bh height (1 rest), bw width (1 rest), bl top lean (+ toward the disc, - away), bs 0/1 eye shut; each key snaps
  // and holds, no hold over 3 s. Its dressing blink (dress time 11 + 1.225, index 7 of 17 east-goers) is real S 23.45 to 23.85: no key in 23.35 to 23.95
  // (the R 22 squash moves from 23.6 to 23.95). Red keys win over a call key within 0.3 s (the R 25 squash and rest are dropped). From 29 the rest is 0.85
  const TB = [31.5, 33, 34.5, 36, 37.5, 39];
  NK.bh = [[0, 1]]; NK.bw = [[0, 1]]; NK.bl = [[0, 0], [18.15, 0.5], [19.65, 1], [21.15, 0]]; NK.bs = [[0, 0], [2.0, 1], [2.25, 0]];
  for (let n = 0; n < 8; n++) {
    const R = 4 + 3 * n;
    NK.bh.push([R + 0.15, 1.25]); NK.bw.push([R + 0.15, 0.8]);
    if (R === 25) continue;   // red at 26.6 and 27.3 wins
    const q = R === 22 ? R + 1.95 : R + 1.6;
    NK.bh.push([q, 0.8], [R + 2.2, 1]); NK.bw.push([q, 1.2], [R + 2.2, 1]);
  }
  NK.bw.push([26.6, 1], [27.3, 1]);
  CL.forEach((L) => NK.bs.push([L + 0.6, 1], [L + 0.85, 0]));
  TB.forEach((T) => NK.bs.push([T + 0.15, 1], [T + 0.45, 0]));
  NK.bh.push([29.0, 0.85]);
  PG.forEach((G) => {
    const r = G + 1.3 >= 29 ? 0.85 : 1;
    NK.bh.push([G + 0.6, 1.3], [G + 1.3, (1.3 + r) / 2]);
    NK.bl.push([G + 0.6, -1], [G + 1.3, -0.5]);
  });
  ["bh", "bw", "bl", "bs"].forEach((k) => NK[k].sort((a, b) => a[0] - b[0]));
  function blinkerPose(S) { return { bh: stepChan(NK.bh, S), bw: stepChan(NK.bw, S), bl: stepChan(NK.bl, S), bs: stepChan(NK.bs, S) }; }
  // the bloom's job (r102): it feeds the mound's tiers, then shrinks from the red. HT = the mound's tiers (above), G and first red as above.
  // za arch 0..1 (back rises, bulbs lift; dressed: stalk rises), zs swell (1 rest; near bulb, dressed: front bulb), zk sink 0..1 (bulbs pressed
  // into the back, body lower), zd droop 0/1 (dressed stalk bends down). Its dressing blink (dress index 14 of 17, dress time 2.45) is real S
  // 25.9 to 26.3 (dress time runs at half pace from S 21): no key in 25.8 to 26.4. From 29 the rest is half sunk, and the dressed stalk droops
  NK.za = [[0, 0], [2.4, 0.5], [4.0, 0]]; NK.zs = [[0, 1]]; NK.zk = [[0, 0]]; NK.zd = [[0, 0], [29.0, 1]];
  HT.forEach((T) => {
    NK.za.push([T - 0.6, 1], [T + 0.2, 0]);
    NK.zs.push([T + 0.2, 1.3], [T + 1.0, 1]);
  });
  NK.zs.push([24.6, 0.75], [26.5, 1]); NK.zk.push([24.6, 0.5]);
  PG.forEach((G) => NK.zk.push([G + 0.75, 1], [G + 1.45, 0.5]));
  function bloomPose(S) { return { za: stepChan(NK.za, S), zs: stepChan(NK.zs, S), zk: stepChan(NK.zk, S), zd: stepChan(NK.zd, S) }; }
  // the eye's job (r104): it watches the work and flinches at the red. L = CL (grey-ball landings), blue S 18 to 21, first red dots 24 to 26.25,
  // G = PG (the ripple's eye step is G + 0.9), tear bursts TB. open 1 rest (bare: the ring arc's ends pinch in below 1; dressed: the lid drops
  // below 1, rises above), pupil 1 rest (size). Its dressing blink (dress index 4 of 17, dress time 11.7) is real S 22.4 to 22.8: no key in 22.3
  // to 22.9. A tear pair is dropped when either key is within 0.3 s of a red key. From 29 the rest is open 0.75, pupil 0.85; each key snaps
  // and holds, no hold over 3 s
  NK.eo = [[0, 1], [4.4, 1.2], [5.2, 1], [18.3, 1.25], [21.3, 1]]; NK.ep = [[0, 1], [4.4, 1.3], [5.2, 1]];
  CL.forEach((L) => NK.ep.push([L + 0.1, 1.4], [L + 0.9, 1]));
  NK.ep.push([18.3, 1.5], [19.8, 1.2], [21.3, 1], [24.3, 0.6], [25.4, 0.9], [29.0, 0.85]); NK.eo.push([29.0, 0.75]);
  const ER = [];
  PG.forEach((G) => {
    NK.eo.push([G + 0.9, 0.35], [G + 1.5, 0.7]);
    NK.ep.push([G + 0.9, 0.6], [G + 1.5, 0.85]);
    ER.push(G + 0.9, G + 1.5);
  });
  TB.forEach((T) => {
    if (ER.some((r) => Math.abs(r - (T + 0.25)) <= 0.3 + 1e-9 || Math.abs(r - (T + 0.6)) <= 0.3 + 1e-9)) return;
    NK.ep.push([T + 0.25, 1.3], [T + 0.6, 0.85]);
  });
  ["eo", "ep"].forEach((k) => NK[k].sort((a, b) => a[0] - b[0]));
  function eyePose(S) { return { open: stepChan(NK.eo, S), pupil: stepChan(NK.ep, S), px: stepChan(NK.ex, S) }; }
  // the tower's job (r104): it stands watch, leans in, rocks back. L = CL, blue S 18 to 21, first red dots 24 to 26.25, G = PG (the ripple's
  // tower step is G + 1.05), tear bursts TB. lean degrees toward the disc, tall height scale, slit the slit eye's height (0.15 a closed line).
  // Its dressing blink (rank 0, the leftmost east-goer: dress time 11 to 11.2) is real S 21.0 to 21.4: no key in 20.9 to 21.5, so the blue's
  // rest is 21.5. From 29 the rest is lean -3, slit 0.6. A tear pair is dropped when either key is within 0.3 s of a red key
  NK.tl = [[0, 0]]; NK.tt = [[0, 1]]; NK.ts = [[0, 1], [3.6, 0.15], [3.85, 1]];
  CL.forEach((L) => { NK.tl.push([L + 0.35, 6], [L + 1.2, 0]); NK.ts.push([L + 0.35, 1.4], [L + 1.2, 1]); });
  NK.tt.push([18.45, 1.12], [21.5, 1]); NK.ts.push([18.45, 1.3], [21.5, 1], [24.45, 0.3], [25.6, 0.6], [29.0, 0.6]); NK.tl.push([29.0, -3]);
  const TRK = [];
  PG.forEach((G) => {
    NK.tl.push([G + 1.05, -8], [G + 1.7, -4]);
    NK.tt.push([G + 1.05, 0.9], [G + 1.7, 0.96]);
    TRK.push(G + 1.05, G + 1.7);
  });
  TB.forEach((T) => {
    if (TRK.some((r) => Math.abs(r - (T + 0.35)) <= 0.3 + 1e-9 || Math.abs(r - (T + 0.6)) <= 0.3 + 1e-9)) return;
    NK.ts.push([T + 0.35, 0.15], [T + 0.6, 0.6]);
  });
  ["tl", "tt", "ts"].forEach((k) => NK[k].sort((a, b) => a[0] - b[0]));
  function towerPose(S) { return { lean: stepChan(NK.tl, S), tall: stepChan(NK.tt, S), slit: stepChan(NK.ts, S) }; }
  // the swarmling's job (r104): it spreads to the blue and scatters from the red. L = CL, blue S 18 to 21, first red dots 24 to 26.25, G = PG
  // (the ripple's swarmling step is G + 1.2), tear bursts TB. spread 1 rest (orbit radius / canopy and bell width), bunch 0 rest (+ toward the
  // disc, on its left), lead 1 rest (lead speck / top bell size). Its dressing blink (dress index 12 of 17, dress time 11 + 2.1) is real S
  // 25.2 to 25.6: no key in 25.1 to 25.7, so the first red's return is at 25.8. From 29 the rest is spread 0.8, bunch -0.3. A tear key is
  // dropped when within 0.3 s of a red key. The rest from 21.0 to 24.6 is the spec's own 3.6 s hold
  NK.sw = [[0, 1]]; NK.sb = [[0, 0]]; NK.sl = [[0, 1]];
  CL.forEach((L) => { NK.sw.push([L + 0.5, 0.75], [L + 1.1, 1]); NK.sb.push([L + 0.5, 0.6], [L + 1.1, 0]); });
  NK.sw.push([18.0, 1.3], [19.5, 1.5], [21.0, 1], [24.6, 1.4], [25.8, 0.9], [29.0, 0.8]);
  NK.sl.push([19.5, 1.3], [21.0, 1], [24.6, 0.7], [25.8, 1]); NK.sb.push([29.0, -0.3]);
  const SRK = [];
  PG.forEach((G) => {
    NK.sw.push([G + 1.2, 0.7], [G + 1.8, 0.85]);
    NK.sb.push([G + 1.2, -0.8], [G + 1.8, -0.4]);
    SRK.push(G + 1.2, G + 1.8);
  });
  TB.forEach((T) => {
    if (SRK.some((r) => Math.abs(r - (T + 0.3)) <= 0.3 + 1e-9 || Math.abs(r - (T + 0.65)) <= 0.3 + 1e-9)) return;
    NK.sl.push([T + 0.3, 1.5], [T + 0.65, 1]);
  });
  ["sw", "sb", "sl"].forEach((k) => NK[k].sort((a, b) => a[0] - b[0]));
  function swarmlingPose(S) { return { spread: stepChan(NK.sw, S), bunch: stepChan(NK.sb, S), lead: stepChan(NK.sl, S) }; }
  // r105 polish: filler keys so no old one holds over 3 s between S 3 and 40 (values already used in the same channel; clear of each dressing blink:
  // roller 21.35-21.75, comb 23.8-24.2, chime 24.15-24.55, bloom 25.9-26.3, swarmling 25.2-25.6)
  NK.sw.push([22.4, 1.1], [23.5, 0.95]); NK.sb.push([22.4, 0.3], [23.5, 0]); NK.sl.push([23.0, 1.2], [24.1, 1]);
  NK.ts.push([26.6, 0.45], [28.3, 0.6], [30.7, 0.45], [31.4, 0.6]);
  NK.ct.push([22.6, 0.5], [23.5, 0]); NK.cq.push([24.8, 0.5], [25.5, 0]);
  NK.kr.push([22.7, 0.5], [23.5, 0]); NK.kb.push([25.15, 0.5], [25.6, 0]);
  NK.rtw.push([22.1, -10], [22.8, 0]); NK.rpt.push([23.3, 0.85], [23.9, 1]);
  NK.za.push([22.4, 0.5], [23.2, 0]); NK.zs.push([23.6, 1.15]);
  ["sw", "sb", "sl", "ts", "ct", "cq", "kr", "kb", "rtw", "rpt", "za", "zs"].forEach((k) => NK[k].sort((a, b) => a[0] - b[0]));
  // the knot's job (r105): it opens to look at each peek P (STORY.knot), twists at the landings CL, swells at the blue (S 18 to 21), shuts at
  // the red. G = PG (the ripple's knot step is G + 1.35), tear bursts TB. twist degrees (0 rest), ring ellipse height scale (1 rest), swell size
  // scale (1 rest). Its dressing blink (rank 10, dress time 11 + 1.75) is real S 24.5 to 24.9: no key in 24.4 to 25.0, so the last peek's
  // opening is at 24.35 and its shut at 25.05. From 29 the rest is swell 0.85, ring 0.8. A landing pair is dropped when within 0.3 s of a
  // peek key; a tear pair when within 0.3 s of a red key
  NK.nt = [[0, 0]]; NK.nr = [[0, 1]]; NK.nz = [[0, 1]];
  const NPK = [];
  [5.0, 9.8, 14.6, 19.4, 24.2].forEach((P) => {
    const a = P === 24.2 ? [24.35, 25.05, 25.7] : [P + 0.15, P + 0.85, P + 1.5];
    NK.nr.push([a[0], 1.3], [a[1], 0.6], [a[2], 1]);
    NPK.push(P, P + 0.8, a[0], a[1], a[2]);
  });
  CL.forEach((L) => {
    if (NPK.some((r) => Math.abs(r - (L + 0.3)) <= 0.3 + 1e-9 || Math.abs(r - (L + 0.9)) <= 0.3 + 1e-9)) return;
    NK.nt.push([L + 0.3, 20], [L + 0.9, 0]);
  });
  NK.nz.push([18.3, 1.15], [21.3, 1], [25.1, 0.8], [26.4, 1], [29.0, 0.85]); NK.nr.push([29.0, 0.8]);
  NK.nt.push([22.8, 20], [23.5, 0]);
  const NRK = [];
  PG.forEach((G) => {
    NK.nt.push([G + 1.35, -25], [G + 2.0, -10]);
    NK.nz.push([G + 1.35, 0.7], [G + 2.0, 0.85]);
    NRK.push(G + 1.35, G + 2.0);
  });
  TB.forEach((T) => {
    if (NRK.some((r) => Math.abs(r - (T + 0.5)) <= 0.3 + 1e-9 || Math.abs(r - (T + 0.8)) <= 0.3 + 1e-9)) return;
    NK.nr.push([T + 0.5, 1.3], [T + 0.8, 0.8]);
  });
  ["nt", "nr", "nz"].forEach((k) => NK[k].sort((a, b) => a[0] - b[0]));
  function knotPose(S) { return { twist: stepChan(NK.nt, S), ring: stepChan(NK.nr, S), swell: stepChan(NK.nz, S) }; }
  // the bundle's job (r105): it pulls in at each bead B (BEADS), puffs at the blue (S 18 to 21), cowers at the red. G = PG (the ripple's bundle
  // step is G + 1.5), tear bursts TB. gather 0 rest (lobes / crown and muff pulled to the core), puff 1 rest (size, foot planted), gaze 1 rest
  // (pale eye ring / top crown lobe). Its dressing blink (rank 5, dress time 11 + 0.875) is real S 22.75 to 23.15: no key in 22.65 to 23.25,
  // so the bead at 22.0's release (22.5) is the last before it and the bead at 24.0's pull-in (23.8) the first after. From 29 the rest is
  // gather 0.4, puff 0.9. A tear key is dropped when within 0.3 s of a red key
  NK.ug = [[0, 0]]; NK.up = [[0, 1]]; NK.uz = [[0, 1]];
  BEADS.forEach((B) => NK.ug.push([B - 0.2, 1], [B + 0.5, 0]));
  NK.up.push([4.8, 1.1], [5.9, 1], [18.2, 1.15], [21.2, 1], [29.0, 0.9]); NK.uz.push([18.2, 1.4], [19.7, 1.2], [21.2, 1], [24.7, 0.6], [25.9, 0.9]);
  NK.ug.push([29.0, 0.4]);
  const URK = [];
  PG.forEach((G) => {
    NK.ug.push([G + 1.5, 1], [G + 2.1, 0.6]);
    NK.up.push([G + 1.5, 0.85], [G + 2.1, 0.92]);
    URK.push(G + 1.5, G + 2.1);
  });
  TB.forEach((T) => {
    if (URK.some((r) => Math.abs(r - (T + 0.3)) <= 0.3 + 1e-9 || Math.abs(r - (T + 0.65)) <= 0.3 + 1e-9)) return;
    NK.uz.push([T + 0.3, 1.5], [T + 0.65, 1]);
  });
  ["ug", "up", "uz"].forEach((k) => NK[k].sort((a, b) => a[0] - b[0]));
  function bundlePose(S) { return { gather: stepChan(NK.ug, S), puff: stepChan(NK.up, S), gaze: stepChan(NK.uz, S) }; }
  // the mound's job (r105): it swells at each tier T (HT), points at the blue (S 18 to 21), hunches at the red. G = PG (the ripple's mound
  // step is G + 1.65), tear bursts TB. rise height scale (1 rest, foot planted), wide width scale (1 rest), point 0..1 (the heap's top / the
  // hood's peak narrows). Its dressing blink (rank 15, dress time 11 + 2.625) is real S 26.25 to 26.65: no key in 26.15 to 26.75. From 29 the
  // rest is rise 0.9, wide 1.08. A tear pair is dropped when either key is within 0.3 s of a red key
  NK.mh = [[0, 1]]; NK.mw = [[0, 1]]; NK.mt = [[0, 0]];
  HT.forEach((T) => { NK.mh.push([T + 0.2, 1.12], [T + 0.9, 1]); NK.mw.push([T + 0.2, 0.94], [T + 0.9, 1]); });
  NK.mt.push([18.2, 1], [21.2, 0]);
  NK.mh.push([24.4, 0.88], [25.5, 1], [29.0, 0.9]); NK.mw.push([24.4, 1.1], [25.5, 1], [29.0, 1.08]);
  const MRK = [];
  PG.forEach((G) => {
    NK.mh.push([G + 1.65, 0.8], [G + 2.3, 0.9]);
    NK.mw.push([G + 1.65, 1.2], [G + 2.3, 1.1]);
    NK.mt.push([G + 1.65, 1], [G + 2.3, 0.5]);
    MRK.push(G + 1.65, G + 2.3);
  });
  TB.forEach((T) => {
    if (MRK.some((r) => Math.abs(r - (T + 0.4)) <= 0.3 + 1e-9 || Math.abs(r - (T + 0.7)) <= 0.3 + 1e-9)) return;
    NK.mt.push([T + 0.4, 1], [T + 0.7, 0]);
  });
  ["mh", "mw", "mt"].forEach((k) => NK[k].sort((a, b) => a[0] - b[0]));
  // the needle's job (r106): it stitches each spire stage T (DT, from genesis-rootstory) in (dj jab along its own axis, pitch + lowers the beak
  // at the dwelling), aims up at the blue (S 18 to 21), stabs back at the red (G + 1.8, half step G + 2.3), then trembles (dq quiver, from 29).
  // r106 merges these with the r92 pitch/splay keys: an r92 key is dropped when a story key of the same channel lies within 0.3 s, when it is
  // in the dressing blink's no-key window (needle rank 3, dress time 11.525: blink 22.05 to 22.45, no key 21.95 to 22.55), and (pitch) when it
  // lands inside a red pose's hold. A tear pair is dropped when either key is within 0.3 s of a red key
  const NR = { pitch: [[3, 0]], splay: [[3, 0]], dj: [[3, 0]], dq: [[3, 0]] };
  const nput = (S, pi, sp, jb, qv) => { if (pi != null) NR.pitch.push([S, pi]); if (sp != null) NR.splay.push([S, sp]); if (jb != null) NR.dj.push([S, jb]); if (qv != null) NR.dq.push([S, qv]); };
  // r107: the needle no longer stitches the spire stages (the DT jabs are gone); its blue aim and red stab-back stay
  nput(18.3, -35, 1); nput(20.1, -35, 1); nput(21.0, 0, 0);
  nput(22.9, null, 1); nput(23.6, null, 0);
  nput(24.4, -20, null, -0.6, 1); nput(25.5, -8, null, 0, 0);
  const NDK = [];
  PG.forEach((G) => { nput(G + 1.8, -40, 1, 1); nput(G + 2.3, -15, 0.4, 0); NDK.push(G + 1.8, G + 2.3); });
  nput(29.0, -15, 0.4, 0, 1);
  TB.forEach((T) => {
    if (NDK.some((r) => Math.abs(r - (T + 0.2)) <= 0.3 + 1e-9 || Math.abs(r - (T + 0.6)) <= 0.3 + 1e-9)) return;
    nput(T + 0.2, null, -0.6); nput(T + 0.6, null, 0.4);
  });
  const NDROP = { pitch: [], splay: [] };
  ["pitch", "splay", "dj", "dq"].forEach((k) => {
    const st = NR[k].sort((a, b) => a[0] - b[0]).filter((e, i, a) => i === 0 || e[0] - a[i - 1][0] >= 0.1 - 1e-9);
    const old = (NK[k] || []).filter((e) => {
      const drop = st.some((s) => Math.abs(s[0] - e[0]) <= 0.3 + 1e-9) || (e[0] >= 21.95 && e[0] <= 22.55) ||
        (k === "pitch" && PG.some((G) => e[0] >= G + 1.8 && e[0] < G + 2.3));
      if (drop && e[0] > 3) NDROP[k].push(e[0]);
      return !drop;
    });
    NK[k] = old.concat(st).sort((a, b) => a[0] - b[0]);
  });
  // the mass's job (r106): it mimics the root mass's carry arm. CG = grey-carry grips (genesis-rootstory.js CARRIES t = 3.25, 5.5, ... 13.5, grip c = t + 1.0),
  // carry k lands at CL[k]. It puts out a limb (ar reach 0..1) when the arm grips, carries it up (lift), presses down (hunch) as the ball lands;
  // swells in the blue (S 18 to 21, as size 1.25), shrinks and bristles at the red (G + 1.95, half step G + 2.4) and reaches after each tear.
  // From 29 the rest is size 0.85, turn 1. r106 merges these with the r92 bristle/hunch/lift/turn keys: an r92 key is dropped when a story key of
  // the same channel lies within 0.3 s, or in the dressing blink's no-key window (mass rank 2, dress time 11.35: blink 21.7 to 22.1, no key
  // 21.6 to 22.2), or (turn) when it turns the mass away during the red (decision 2). A tear pair is dropped when either key is within 0.3 s of a red key
  const CG = [4.25, 6.5, 8.5, 10.5, 12.5, 14.5];
  const MR = { bristle: [[3, 0]], hunch: [[3, 0]], lift: [[3, 0]], turn: [[3, 0]], ar: [[3, 0]], as: [[3, 1]] };
  const mput = (S, o) => { Object.keys(o).forEach((k) => MR[k].push([S, o[k]])); };
  CG.forEach((g, k) => {
    const L = CL[k];
    mput(g, { turn: 1, ar: 1, lift: 0, bristle: 1 }); mput(g + 0.6, { ar: 0.5, lift: 1 });
    mput(L, { lift: 0, ar: 0, hunch: 1, bristle: 0 }); mput(L + 0.5, { hunch: 0, turn: 0 });
  });
  mput(17.0, { bristle: 0.5 });
  mput(18.2, { as: 1.25, turn: 1, bristle: 0 }); mput(19.0, { ar: 1 }); mput(19.8, { ar: 0, lift: 1 }); mput(20.6, { lift: 0, bristle: 0.5 });
  mput(21.2, { as: 1, turn: 0, bristle: 0 });
  mput(22.8, { bristle: 1 }); mput(23.5, { bristle: 0 });
  mput(24.4, { as: 0.85, hunch: 1, bristle: 1, turn: 0 }); mput(25.4, { hunch: 0, bristle: 0.3 });
  const MSK = [];
  PG.forEach((G) => {
    mput(G + 1.95, { as: 0.75, bristle: 1, hunch: 1, turn: 1 }); mput(G + 2.4, { as: 0.85, bristle: 0.5, hunch: 0.5 }); MSK.push(G + 1.95, G + 2.4);
  });
  mput(29.0, { as: 0.85, turn: 1 });
  TB.forEach((T) => {
    if (MSK.some((r) => Math.abs(r - (T + 0.25)) <= 0.3 + 1e-9 || Math.abs(r - (T + 0.6)) <= 0.3 + 1e-9)) return;
    mput(T + 0.25, { ar: 1 }); mput(T + 0.6, { ar: 0 });
  });
  const MDROP = { bristle: [], hunch: [], lift: [], turn: [] };
  ["bristle", "hunch", "lift", "turn", "ar", "as"].forEach((k) => {
    const st = MR[k].sort((a, b) => a[0] - b[0]).filter((e, i, a) => i === 0 || e[0] - a[i - 1][0] >= 0.1 - 1e-9);
    const old = (NK[k] || []).filter((e) => {
      const drop = st.some((s) => Math.abs(s[0] - e[0]) <= 0.3 + 1e-9) || (e[0] >= 21.6 && e[0] <= 22.2) ||
        (k === "turn" && (e[0] === 32.2 || e[0] === 38.5));
      if (drop && MDROP[k] && e[0] > 3) MDROP[k].push(e[0]);
      return !drop;
    });
    NK[k] = old.concat(st).sort((a, b) => a[0] - b[0]);
  });
  // glances (r106): an old one snaps to look at whoever acts 0.1 to 0.3 s after the act, holds 0.6 to 0.8 s, then snaps back to the value it held
  // just before. Acts: the roller's spire stage 2 (S 7.0), the mass's carry grips 8.5 and 12.5 (CG), the mound's last tier (HT 17.2, rise 17.4),
  // the needle's stabs back at G 26 and 33.5 (G + 1.8). tl + toward the disc, bl + toward it, cu1 1 toward it, sb - away, pturn 1 to its right
  [
    ["tl", [[7.1, 6], [7.8, 0], [28.05, 6], [28.85, -4], [35.55, 6], [36.35, -4]]],
    ["uz", [[7.2, 1.4], [7.9, 1], [8.6, 1.4], [9.3, 1], [12.6, 1.4], [13.3, 1]]],
    ["eo", [[7.25, 1.2], [8.05, 1], [8.65, 1.2], [9.45, 1], [12.65, 1.2], [13.45, 1], [27.95, 1.2], [28.75, 0.7], [35.45, 1.2], [36.25, 0.7]]],
    ["bl", [[8.75, 1], [9.5, 0], [12.75, 1], [13.5, 0], [28.0, 0.5], [28.7, -0.5], [35.5, 0.5], [36.2, -0.5]]],
    ["cu1", [[8.8, 1], [9.6, 0], [12.8, 1], [13.6, 0]]],
    ["pturn", [[17.5, 1], [18.3, 0]]],
    ["sb", [[17.55, -0.6], [18.35, 0]]]
  ].forEach((g) => { NK[g[0]] = NK[g[0]].concat(g[1]).sort((a, b) => a[0] - b[0]); });
  // r107: five old ones stop reacting to the build, the carries and the blue and do their own thing until S 29 (their keys from 3 to 29 are
  // replaced, red keys from 29 stay). ox (W) / oy (h, + down) are held offsets from the story's place, read in drawOne.
  // swarmling dozes (low and folded) and drifts in held steps with two jolts awake; knot and bundle squabble over a speck (us, in W from the
  // bundle's x; the bundle walks 0.115 W to the knot and back); eye watches the circle (pupil never reacts, only its opening changes); bloom
  // bends, opens and closes on the specks at its own rhythm; blinker (r109c) walks right in front of the knot, stands at +0.12 W looking about four times while the bundle visits, and is home by S 28.95
  const R7 = (k, rows) => { NK[k] = NK[k].filter((e) => e[0] <= 3 || e[0] >= 29).concat(rows).sort((a, b) => a[0] - b[0]); };
  const keyRows = (a, f) => a.map((e) => [e[0], f ? f(e[1]) : e[1]]);
  NK.qx = [[0, 0]]; NK.qy = [[0, 0]]; NK.lx = [[0, 0]]; NK.ux = [[0, 0]]; NK.us = [[0, 0]];
  R7("sw", [[5.2, 0.6], [10.6, 1.3], [11.2, 0.6], [19.3, 1.3], [19.9, 0.6], [28.4, 1]]);
  R7("sb", [[5.2, 0.8], [10.6, 0], [11.2, 0.8], [14.5, 0.5], [19.3, 0], [19.9, 0.8], [25.9, 0.9], [28.4, 0]]);
  R7("sl", [[6.3, 1.2], [8.9, 1], [11.8, 1.2], [17.2, 1], [21.8, 1.2], [24.0, 1]]);
  R7("qx", [[6.3, 0.03], [8.9, 0.06], [11.8, 0.09], [14.5, 0.06], [17.2, 0.03], [21.8, 0], [23.5, 0.05], [24.0, -0.04], [27.0, -0.02], [28.4, 0]]);
  R7("qy", [[5.2, 0.3], [10.6, -0.15], [11.2, 0.3], [19.3, -0.15], [19.9, 0.3], [28.4, 0]]);
  R7("eo", [[5.1, 1.25], [9.2, 0.4], [13.2, 1.3], [16.5, 0.5], [22.0, 1.3], [24.9, 0.35]]);   // r108: wide swings, six uneven holds
  R7("ep", []);
  R7("bl", [[8.6, 1], [10.1, -1], [11.5, 0.5], [16.9, 1], [21.0, 1], [22.0, -1], [27.4, 0.5], [28.6, 0]]);
  R7("bh", [[15.3, 1.15], [25.8, 1.15], [28.0, 1]]);
  R7("bw", []); R7("bs", []);
  R7("lx", [[5.0, 0.03], [5.6, 0.06], [6.2, 0.09], [6.8, 0.12], [7.4, 0.18], [12.0, 0.15], [12.6, 0.12],
    [27.75, 0.12], [28.5, 0.09], [28.7, 0.05], [28.85, 0.02], [28.95, 0]]);   // r109c: steps aside right, stands at +0.12 W (in front of the knot) while the bundle visits, then walks home in held steps once the bundle's right edge has passed each landing
  const BLC = [4.2, 7.1, 9.3, 12.8, 15.4, 18.9, 21.2, 23.8, 27.2];
  const blm = { za: [], zs: [], zk: [], zb: [] };
  BLC.forEach((c) => {
    const o = c === 23.8 ? [0, 0.7, 1.5, 2.7] : c === 27.2 ? [0, 0.7, 1.4, 1.7] : [0, 0.7, 1.5, 2.0];
    blm.za.push([c + o[0], 1], [c + o[3], 0]); blm.zk.push([c + o[1], 1], [c + o[2], 0.2]); blm.zs.push([c + o[2], 1.2], [c + o[3], 1]); blm.zb.push([c + o[0], -36], [c + o[3], -12]);
  });
  R7("za", blm.za); R7("zs", blm.zs); R7("zk", blm.zk);
  const SQE = [10.0, 12.6, 15.1, 17.9, 20.2, 23.4, 26.0];
  const sq = { nz: [[4.8, 1.1], [5.9, 1], [8.4, 1.1]], nt: [[8.1, 10]], nr: [[6.1, 1.2], [7.6, 1]], ug: [[4.9, 0.3], [5.9, 0]], up: [], us: [[9.3, 0.062]] };
  SQE.forEach((e) => {
    sq.up.push([e, 1.25], [e + 1.75, 1]); sq.ug.push([e + 0.95, 0.5], [e + 1.75, 0]);
    sq.nz.push([e + 0.85, 1.3], [e + 1.65, 1]); sq.nt.push([e + 0.85, 20], [e + 1.65, 0]); sq.us.push([e, 0.062], [e + 0.85, 0.072], [e + 1.65, 0.062]);
  });
  sq.us.push([27.75, 0]);
  R7("nz", sq.nz); R7("nt", sq.nt); R7("nr", sq.nr); R7("ug", sq.ug); R7("up", sq.up); R7("uz", []); R7("us", sq.us);
  R7("ux", [[8.05, 0.075], [8.65, 0.15], [9.3, 0.215], [27.75, 0.15], [28.2, 0.075], [28.6, 0]]);
  // r108: the eye's pupil sits off-centre toward the disc (ex scales the drawer's offset), the bloom bends (zb, degrees, - leans left to the specks),
  // the blinker looks about at its far points (lk, degrees), giver and taker lean (ul bundle, kl knot, degrees); read in drawOne, before S 29 only
  NK.ex = [[0, 1], [5.1, 1.4], [29.0, 1]]; NK.zb = [[0, 0]]; NK.lk = [[0, 0]]; NK.ul = [[0, 0]]; NK.kl = [[0, 0]];
  R7("zb", blm.zb); R7("lk", [[8.6, -25], [10.1, 25], [11.5, 0], [15.5, -25], [16.6, 25], [17.5, 0], [21.0, 25], [22.0, -25], [22.6, 0], [24.5, 25], [25.4, -20], [26.0, 0]]);
  R7("ul", SQE.reduce((a, e) => a.concat([[e + 0.65, 14], [e + 1.75, 0]]), [])); R7("kl", SQE.reduce((a, e) => a.concat([[e - 0.2, -14], [e + 0.85, 0]]), []));
  // r110: needle, prism, chime, comb and mass each do something of their own on top of their jobs (held snaps, read in drawOne before S 29, all 0 from 28.9):
  // nox / pox (W), noy / poy (H, - up) and nor / por / cor (degrees, + clockwise) are the needle's and prism's travel and lean and the chime's lean back; ksw (degrees) swings the
  // comb about the middle of its top bar; mdx (W, + right) slides the mass behind its fold and pops it out. Needle: no key in 21.95 to 22.55, chime 24.05 to
  // 24.65, comb 23.7 to 24.3, prism 24.75 to 25.35, mass 21.6 to 22.2 (their dressing blinks, 21 + 0.35 rank)
  NK.nox = [[0, 0], [22.6, 0.015], [23.05, 0.03], [23.5, 0.065], [23.85, 0.047], [24.4, 0.065], [24.85, 0.047], [25.3, 0.065], [26.15, 0.047], [26.7, 0.03], [27.2, 0.015], [27.7, 0]];
  NK.noy = [[0, 0], [22.6, -0.014], [23.05, -0.028], [23.5, -0.042], [27.2, -0.02], [27.7, 0]];
  NK.nor = [[0, 0], [23.85, 30], [24.4, 0], [24.85, 35], [25.3, 0], [26.15, 28], [26.7, 0]];
  NK.pox = [[0, 0], [19.4, 0.02], [19.8, 0.04], [20.2, 0.015], [20.6, -0.01], [21.8, 0.02], [22.2, 0], [22.9, 0.035], [23.3, 0.015], [23.6, -0.01], [24.7, 0.015], [25.4, 0]];
  NK.poy = [[0, 0], [20.2, -0.018], [20.6, -0.037], [21.8, 0], [23.3, -0.018], [23.6, -0.037], [24.7, 0]];
  NK.por = [[0, 0], [20.6, -20], [21.8, 0], [23.6, -18], [24.7, 0]];
  NK.cor = [[0, 0], [21.1, 12], [22.25, 0], [23.9, 10], [24.68, 0]];
  NK.ksw = [[0, 0], [8.3, 15], [8.7, -18], [9.1, 22], [9.5, -14], [9.9, 0], [18.5, -20], [18.9, 16], [19.3, -24], [19.7, 12], [20.1, 0], [25.6, 18], [26.0, -22], [26.4, 14], [26.8, 0]];
  NK.mdx = [[0, 0], [15.65, 0.021], [16.35, -0.025], [16.9, 0.021], [17.5, -0.02], [18.0, 0], [22.65, 0.021], [23.35, -0.025], [24.15, 0]];
  function stepChan(K, S) {
    let v = 0;
    for (let i = 0; i < K.length && K[i][0] <= S; i++) v = K[i][1];
    return v;
  }
  function needlePose(S) { return { pitch: stepChan(NK.pitch, S), splay: stepChan(NK.splay, S), jab: stepChan(NK.dj, S), quiver: stepChan(NK.dq, S) }; }
  function moundPose(S) { return { lean: stepChan(NK.mlean, S), shrug: stepChan(NK.shrug, S), open: stepChan(NK.open, S), rise: stepChan(NK.mh, S), wide: stepChan(NK.mw, S), point: stepChan(NK.mt, S) }; }
  function massPose(S) { return { bristle: stepChan(NK.bristle, S), hunch: stepChan(NK.hunch, S), lift: stepChan(NK.lift, S), turn: stepChan(NK.turn, S), reach: stepChan(NK.ar, S), size: stepChan(NK.as, S), held: 1 }; }
  function gentPose(S) { return { arm: chan(GK.arm, S), cane: chan(GK.cane, S), hat: chan(GK.hat, S), tap: chan(GK.tap, S), lean: chan(GK.lean, S) }; }

  // r85: each builder's structure on a fixed scene anchor (ax W, ay H: its ground point), built in stages [snap S, polys]; a stage
  // snaps in whole. A poly is [tone, flat [x, y, ...] in units of the builder's h from the anchor (y down +), flags {front, hole, flat}].
  const box = (x0, y0, x1, y1) => [x0, y0, x1, y0, x1, y1, x0, y1];
  // a faceted lump, n corners, its top narrowed by pinch; tilt in degrees
  function lobe(cx, cy, rx, ry, tilt, n, pinch) {
    const c = Math.cos(tilt * Math.PI / 180), s = Math.sin(tilt * Math.PI / 180), out = [];
    for (let j = 0; j < n; j++) {
      const a = -Math.PI / 2 + 2 * Math.PI * j / n, uy = Math.sin(a), px = Math.cos(a) * rx * (uy < 0 ? 1 + pinch * uy : 1), py = uy * ry;
      out.push(cx + px * c - py * s, cy + px * s + py * c);
    }
    return out;
  }
  // r90: the gentleman's dwelling takes the pillar's own thickness: every chamber, seam, hole and collar is generated per row from the
  // pillar's two edges (spanAt), so its silhouette is the pillar's; shapes are lists of [u, y, ex]: u 0..1 across the span, y in h units
  // from the floor (up negative), ex an overhang past the right edge in W
  const FLESH = "#26080d";   // the soup's near sheet fill (genesis-soup.js backdropItems), what the lips must match
  // the pillar: the near sheet's middle hole (genesis-soup.js NEAR_HOLES[1], same formula); its left edge is the pillar's right face
  let pilKey = "", pilPts = [];
  function pillar(W, H) {
    const key = W + "x" + H;
    if (key === pilKey) return pilPts;
    pilKey = key; pilPts = [];
    const TAU = Math.PI * 2, hs = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    const p1 = hs(810) * TAU, p2 = hs(811) * TAU, p3 = hs(812) * TAU, N = 120;
    for (let i = 0; i < N; i++) {
      const t = TAU * i / N, c = Math.cos(t), s = Math.sin(t);
      const ux = (c < 0 ? -1 : 1) * Math.pow(Math.abs(c), 2 / 3.6), uy = (s < 0 ? -1 : 1) * Math.pow(Math.abs(s), 2 / 3.6);
      const k = 1 + 0.05 * Math.sin(4 * t + p1) + 0.035 * Math.sin(7 * t + p2) + 0.02 * Math.sin(11 * t + p3);
      pilPts.push([W * (0.515 + 0.385 * (1 + (k - 1) * 0.2) * ux), H * (0.49 + 0.455 * k * uy)]);
    }
    return pilPts;
  }
  function edgeAt(W, H, y) {   // the pillar's edge facing the room at row y, or null
    const P = pillar(W, H); let x = null;
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) { const v = a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); if (x === null || v < x) x = v; }
    }
    return x;
  }
  // r93: the right flesh pillar lies between the middle hole's right edge (rightAt) and the right hole's left edge (nearAt,
  // genesis-soup.js NEAR_HOLES[2], same formula); the mound's dwelling is a section of it
  function rightAt(W, H, y) {   // the middle hole's right edge at row y, or null
    const P = pillar(W, H); let x = null;
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) { const v = a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); if (x === null || v > x) x = v; }
    }
    return x;
  }
  let nKey = "", nPts = [];
  function nearAt(W, H, y) {   // the right hole's left edge at row y, or null
    const key = W + "x" + H;
    if (key !== nKey) {
      nKey = key; nPts = [];
      const TAU = Math.PI * 2, hs = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
      const p1 = hs(820) * TAU, p2 = hs(821) * TAU, p3 = hs(822) * TAU, N = 56;
      for (let i = 0; i < N; i++) {
        const t = TAU * i / N, c = Math.cos(t), s = Math.sin(t);
        const ux = (c < 0 ? -1 : 1) * Math.pow(Math.abs(c), 2 / 3), uy = (s < 0 ? -1 : 1) * Math.pow(Math.abs(s), 2 / 3);
        const k = 1 + 0.05 * Math.sin(2 * t + p1) + 0.035 * Math.sin(3 * t + p2) + 0.02 * Math.sin(5 * t + p3);
        nPts.push([W * (0.985 + 0.045 * (1 + (k - 1) * 0.5) * ux - 0.010 * k * uy), H * (0.47 + 0.43 * k * uy)]);
      }
    }
    let x = null;
    for (let i = 0; i < nPts.length; i++) {
      const a = nPts[i], b = nPts[(i + 1) % nPts.length];
      if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) { const v = a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); if (x === null || v < x) x = v; }
    }
    return x;
  }
  // the pillar's left face: the right crossing of the near sheet's hole to its left (genesis-soup.js NEAR_HOLES[0], same formula), else the frame
  let lKey = "", lPts = [];
  function leftAt(W, H, y) {
    const key = W + "x" + H;
    if (key !== lKey) {
      lKey = key; lPts = [];
      const TAU = Math.PI * 2, hs = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
      const p1 = hs(800) * TAU, p2 = hs(801) * TAU, p3 = hs(802) * TAU, N = 56;
      for (let i = 0; i < N; i++) {
        const t = TAU * i / N, c = Math.cos(t), s = Math.sin(t);
        const ux = (c < 0 ? -1 : 1) * Math.pow(Math.abs(c), 2 / 3), uy = (s < 0 ? -1 : 1) * Math.pow(Math.abs(s), 2 / 3);
        const k = 1 + 0.05 * Math.sin(2 * t + p1) + 0.035 * Math.sin(3 * t + p2) + 0.02 * Math.sin(5 * t + p3);
        lPts.push([W * (0.022 + 0.056 * (1 + (k - 1) * 0.5) * ux + 0.012 * k * uy), H * (0.52 + 0.40 * k * uy)]);
      }
    }
    let x = 0;
    for (let i = 0; i < lPts.length; i++) {
      const a = lPts[i], b = lPts[(i + 1) % lPts.length];
      if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) x = Math.max(x, a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]));
    }
    return x;
  }
  // a shape from [u, y, ex] points: x = left edge + u * (pillar width at that row), ex an overhang past the right edge in W
  const spanPts = (sp, list) => { const o = []; for (const [u, y, ex = 0] of list) { const s = sp(y); o.push(s[0] + u * (s[1] - s[0]) + ex * sp.k, y); } return o; };
  // a slab between a top and a bottom edge (both left to right), its sides following the pillar's edges row by row
  const slab = (top, bot, n = 6, nicks = [], bul = [[], []]) => (sp) => {   // nicks: [y, depth in u] spot-black notches cut into the right (shade) edge
    // bul: [right, left] lists of round bumps [centre 0..1 down the side, half-width 0..1 of it, overhang in W] (r94 fix: five points
    // each, a half-ellipse past the pillar's edge, at most 0.012 W)
    const t = top[top.length - 1], b = bot[bot.length - 1], list = top.slice(), rs = nicks.slice();
    const rows = (bl, y0, y1) => {
      const ys = []; for (let i = 1; i < n; i++) ys.push(y0 + (y1 - y0) * i / n);
      for (const [c, w] of bl) for (const k of [-0.9, -0.5, 0, 0.5, 0.9]) ys.push(y0 + (y1 - y0) * (c + w * k));
      return ys.sort((p, q) => p - q);
    };
    const ex = (bl, y0, y1, y) => bl.reduce((m, [c, w, a]) => { const u = (y - y0 - (y1 - y0) * c) / ((y1 - y0) * w); return Math.max(m, Math.abs(u) < 1 ? a * Math.sqrt(1 - u * u) : 0); }, 0);
    for (const y of rows(bul[0], t[1], b[1])) rs.push([y, 0, ex(bul[0], t[1], b[1], y)]);
    for (const [y, d, e] of rs.sort((p, q) => p[0] - q[0])) { if (d) list.push([1, y], [1 - d, y + 0.012], [1, y + 0.024]); else list.push([1, y, e]); }
    for (let i = bot.length - 1; i >= 0; i--) list.push(bot[i]);
    const y0 = top[0][1], y1 = bot[0][1];
    for (const y of rows(bul[1], y0, y1).reverse()) list.push([0, y, -ex(bul[1], y0, y1, y)]);
    return spanPts(sp, list);
  };
  // r94 fix: the tweed and cap chambers' side bulges
  const BUL_T = [[[0.22, 0.15, 0.011], [0.68, 0.2, 0.012]], [[0.18, 0.12, 0.007], [0.5, 0.14, 0.012], [0.85, 0.12, 0.009]]];
  const BUL_C = [[[0.3, 0.18, 0.012], [0.75, 0.16, 0.008]], [[0.25, 0.14, 0.009], [0.62, 0.2, 0.012]]];
  const shape = (list) => (sp) => spanPts(sp, list);
  const collar = (y, w, u = 0.5) => (sp) => { const s = sp(y), m = s[0] + u * (s[1] - s[0]); return box(m - w / 2, y - 0.016, m + w / 2, y + 0.016); };
  const HOOP = [[0, 0.17], [45, 0.155], [-45, 0.15], [90, 0.14], [-90, 0.135], [135, 0.13], [-135, 0.125]];
  const NEST = [4, 3, 4, 3, 2, 1], shear = (p) => p.map((v, i) => (i % 2 ? v : v + 0.08 * p[i + 1]));
  const scl = (p) => p.map((v) => v * 1.6), ml = (...a) => scl(lobe(...a));
  const BUILD = {
    gentleman: { ax: 0.13, ay: 0.80, st: [   // ax: the pillar's edge when the sheet is known (forms() reads edgeAt)
      [DT[0], [["coal", [0.22, 0, 0.62, 0, 0.58, 0.03, 0.22, 0.03], { flat: true }], ["slate", slab([[0, -0.06], [0.5, -0.04], [1, -0.07]], [[0, 0], [1, 0]])],
        ["coal", slab([[0.05, -0.10], [0.5, -0.11], [0.95, -0.09]], [[0.05, -0.05], [0.95, -0.05]], 2)]]],
      // r91: four different tops. pod: a dome of three flat facets; hole sills are thin lit slivers on a hole's left and bottom edge;
      // veil: the flesh over the chamber's row, opened in two held steps on the settle snap (half, gone); lips are the flesh seams
      [DT[1], [["mourning", slab([[0, -0.41], [0.22, -0.47], [0.62, -0.51], [1, -0.43]], [[0, -0.10], [0.3, -0.06], [0.7, -0.045], [1, -0.11]], 6, [[-0.25, 0.05]]),
        { hole: shape([[0.3, -0.30], [0.55, -0.33], [0.72, -0.28], [0.65, -0.17], [0.35, -0.15]]),
          hole2: shape([[0.80, -0.24], [0.90, -0.22], [0.88, -0.13], [0.80, -0.15]]) }],
        ["slate", shape([[0.26, -0.31], [0.31, -0.135], [0.66, -0.155], [0.65, -0.17], [0.35, -0.15], [0.3, -0.30]]), { sill: true }],
        ["slate", shape([[0.77, -0.24], [0.77, -0.12], [0.89, -0.115], [0.88, -0.13], [0.80, -0.15], [0.80, -0.24]]), { sill: true }],
        [null, slab([[0, -0.41], [0.22, -0.47], [0.62, -0.51], [1, -0.43]], [[0, -0.10], [0.3, -0.06], [0.7, -0.045], [1, -0.11]]), { veil: true }]]],
      // shelf: concave top (sags in the middle), a thin overhang lip 0.01 W past the right edge
      [DT[2], [["coal", slab([[0, -0.77], [0.3, -0.735], [0.55, -0.715], [0.8, -0.74], [1, -0.76, 0.01]], [[0, -0.50], [0.5, -0.47], [1, -0.52]]),
        { hole: shape([[0.15, -0.62], [0.68, -0.635], [0.7, -0.59], [0.18, -0.58]]),
          hole2: shape([[0.80, -0.66], [0.90, -0.64], [0.88, -0.60], [0.79, -0.62]]) }],
        ["slate", shape([[0.11, -0.625], [0.11, -0.60], [0.15, -0.562], [0.7, -0.572], [0.7, -0.59], [0.18, -0.58], [0.15, -0.62]]), { sill: true }],
        ["slate", shape([[0.76, -0.66], [0.76, -0.59], [0.89, -0.585], [0.88, -0.60], [0.79, -0.62], [0.80, -0.66]]), { sill: true }],
        [null, slab([[0, -0.77], [0.3, -0.735], [0.55, -0.715], [0.8, -0.74], [1, -0.76, 0.01]], [[0, -0.50], [0.5, -0.47], [1, -0.52]]), { veil: true }],
        [null, slab([[0, -0.55], [0.25, -0.52], [0.5, -0.56], [0.8, -0.52], [1, -0.55]], [[0, -0.50], [0.18, -0.45], [0.22, -0.36], [0.27, -0.45], [0.55, -0.42], [0.78, -0.40], [0.84, -0.31], [0.9, -0.40], [1, -0.38]]), { lip: true }],
        ["linen", collar(-0.485, 0.14), { collar: true }]]],
      // leaning slit chamber: the top slants up to the left
      [DT[3], [["navy", slab([[0, -1.08], [0.4, -1.02], [1, -0.94]], [[0, -0.82], [0.5, -0.795], [1, -0.80]], 6, [[-0.90, 0.05]]),
        { hole: shape([[0.25, -0.97], [0.38, -0.99], [0.62, -0.87], [0.5, -0.85]]) }],
        ["slate", shape([[0.21, -0.975], [0.49, -0.83], [0.64, -0.855], [0.62, -0.87], [0.5, -0.85], [0.25, -0.97]]), { sill: true }],
        [null, slab([[0, -1.08], [0.4, -1.02], [1, -0.94]], [[0, -0.82], [0.5, -0.795], [1, -0.80]]), { veil: true }],
        [null, slab([[0, -0.84], [0.3, -0.82], [0.55, -0.87], [0.8, -0.82], [1, -0.85]], [[0, -0.68], [0.3, -0.72], [0.45, -0.70], [0.5, -0.655], [0.56, -0.70], [0.8, -0.745], [1, -0.76]]), { lip: true }],
        ["linen", collar(-0.80, 0.10), { collar: true }]]],
      // crooked cap: the top a crooked point
      [DT[4], [["mourning", slab([[0, -1.15], [0.22, -1.21], [0.4, -1.27], [0.52, -1.35], [0.6, -1.26], [0.85, -1.19], [1, -1.13]], [[0, -1.08], [0.4, -1.04], [1, -1.09]]),
        { hole: shape([[0.40, -1.20], [0.52, -1.26], [0.66, -1.20], [0.55, -1.17]]) }],
        ["slate", shape([[0.36, -1.205], [0.55, -1.16], [0.69, -1.20], [0.66, -1.20], [0.55, -1.17], [0.40, -1.20]]), { sill: true }],
        [null, slab([[0, -1.15], [0.22, -1.21], [0.4, -1.27], [0.52, -1.35], [0.6, -1.26], [0.85, -1.19], [1, -1.13]], [[0, -1.08], [0.4, -1.04], [1, -1.09]]), { veil: true }],
        [null, slab([[0, -1.14], [0.3, -1.11], [0.55, -1.15], [0.85, -1.10], [1, -1.13]], [[0, -1.10], [0.3, -1.06], [0.4, -0.99], [0.46, -1.06], [0.7, -1.01], [0.86, -0.93], [0.92, -1.0], [1, -0.95]]), { lip: true }],
        ["linen", collar(-1.045, 0.085), { collar: true }]]],
      [DT[5], [["linen", collar(-1.32, 0.09), { collar: true }], ["coal", shape([[0.42, -1.32], [0.55, -1.32], [0.60, -1.44], [0.56, -1.44]])]]],
      [DT[6], [["coal", slab([[0, -1.47], [0.4, -1.47], [0.8, -1.455], [1, -1.44, 0.02]], [[0, -1.40], [0.5, -1.41], [1, -1.42, 0.02]], 2)],
        [null, slab([[0, -1.60], [0.3, -1.56], [0.6, -1.62], [1, -1.57]], [[0, -1.49], [0.12, -1.43], [0.15, -1.38], [0.2, -1.46], [0.5, -1.50], [0.72, -1.41], [0.76, -1.34], [0.82, -1.44], [0.9, -1.46], [0.93, -1.40], [0.97, -1.47], [1, -1.47]]), { lip: true }]]],
    ] },
    roller: { ax: 0.252, ay: 0.925, st: [0, 1, 2, 3, 4, 5, 6].map((k) => {
      const dx = 0.688 - 0.229 * k, th = [0.26, 0.18, 0.165, 0.15, 0.135, 0.12, 0.105][k];
      const band = [dx - (k === 6 ? 0.17 : 0.115), 0, dx + (k === 0 ? 0.17 : 0.115), 0, dx + 0.115, -0.06, dx - 0.115, -0.06];
      const tooth = k ? [dx - 0.09, -0.06, dx + 0.07, -0.06, dx + 0.07, -0.06 - th, dx + 0.03, -0.06 - th]
        : [dx - 0.10, -0.06, dx + 0.09, -0.06, dx + 0.09, -0.32, dx + 0.04, -0.32];
      return [DT[k] + 1.6, [[k % 2 ? "navy" : "slate", band], [k ? "gunmetal" : "pewter", tooth, k ? {} : { hole: box(dx - 0.01, -0.14, dx + 0.05, -0.20) }]]];
    }) },
    mass: { ax: 0.19, ay: 0.775, st: [
      // r85b: the rim at 1.6 x the design's size, in the lighter furs against the floor, over a dark flat pit
      // r86: moved left onto open floor, clear of the bundle's hoop, and narrowed to 0.7 x across
      [5.4, [["seal", ml(0, -0.12, 0.43, 0.16, 0, 11, 0), { flat: true }], ["beaver", ml(-0.24, -0.30, 0.14, 0.30, -16, 9, 0.4)]]],
      [8.6, [["camel", ml(0.22, -0.34, 0.13, 0.34, 14, 9, 0.4)]]],
      [12.6, [["sable", ml(-0.31, -0.14, 0.13, 0.18, -28, 9, 0.3), { front: true, hole: ml(-0.31, -0.14, 0.05, 0.07, -28, 9, 0.3) }]]],
      [16.6, [["beaver", ml(0.29, -0.16, 0.12, 0.20, 26, 9, 0.3), { front: true }]]],
      [21.0, [["camel", ml(0, -0.06, 0.29, 0.12, 0, 11, 0.2), { front: true, hole: scl(box(-0.08, -0.07, 0.07, -0.04)) }]]],
    ] },
    bundle: { ax: 0.405, ay: 0.90, st: HOOP.map(([d, r], j) => {
      const a = d * Math.PI / 180, x = -0.36 * Math.sin(a), y = -0.53 + 0.36 * Math.cos(a);
      const p = [[["brass", "pewter", "gunmetal"][j % 3], lobe(x, y, r, r, j * 11, 7, 0.1), { hole: lobe(x, y, 0.38 * r, 0.38 * r, j * 11, 7, 0.1) }]];
      if (!j) p.unshift(["gunmetal", [-0.30, 0, -0.10, 0, -0.12, -0.10]], ["gunmetal", [0.10, 0, 0.27, 0, 0.12, -0.08]]);
      return [BEADS[j], p];
    }).concat([[BEADS[7], [["brass", lobe(0, -0.89, 0.16, 0.085, 0, 8, 0), { hole: box(-0.07, -0.875, 0.07, -0.905) }]]]]) },
    swarmling: { ax: 0.86, ay: 0, st: [[ARR[0], [["seal", shear([-0.62, -0.05, 0.62, -0.05, 0.62, 0.06, 0.50, 0.10, -0.50, 0.10, -0.62, 0.06])]]]]
      .concat(NEST.map((c, n) => [ARR[n + 1], Array.from({ length: c }, (_, i) => {
        const x = (i - (c - 1) / 2) * 0.28, y = 0.26 + 0.20 * n;
        return [["tweed", "beaver", "seal"][n % 3], shear([x, y - 0.16, x + 0.112, y, x, y + 0.16, x - 0.112, y])];
      })]))
      .concat([[ARR[7], [["pewter", shear([-0.06, 1.40, 0.06, 1.40, 0.025, 1.75, 0, 2.05])]]]]) },
    mound: { ax: 0.905, ay: 0.885, st: [
      // r86: four receding tiers (each narrower, set back), a level top shelf; the lower tiers build first
      // r93: the hump is a dwelling sunk in the right flesh pillar (spans from rightAt / nearAt): a sagging belly with a mouth at the floor,
      // a terraced chamber with two offset hole rows, a chamber topped by uneven teeth, a bulged cap with a hanging lobe; each opens in
      // two held steps (whole, half, gone) under its veil; lit sills are stepped slivers
      // r93 fix: four chambers climb the pillar, drawn behind the mound's body (not front); each chamber about 0.4 h tall
      [HT[0], [["coal", shape([[0.05, 0.005], [0.5, 0.01], [0.95, 0], [0.8, 0.035], [0.55, 0.045], [0.2, 0.03]]), { flat: true }],
        ["plum", slab([[0, -0.43], [0.25, -0.37], [0.5, -0.31], [0.78, -0.37], [1, -0.44]], [[0, -0.02], [0.3, 0.015], [0.7, 0.025], [1, -0.01]]),
          { hole: shape([[0.52, -0.05], [0.64, -0.19], [0.82, -0.21], [0.96, -0.10], [0.86, -0.02], [0.6, -0.01]]),   // r94: the mouth in the right half, beside the mound
            hole2: shape([[0.66, -0.31], [0.88, -0.32], [0.86, -0.25], [0.68, -0.26]]) }],
        ["tweed", shape([[0.52, -0.05], [0.6, -0.01], [0.86, -0.02], [0.96, -0.10], [0.92, -0.10], [0.84, -0.05], [0.74, -0.05], [0.70, -0.035], [0.62, -0.035], [0.58, -0.045]]), { sill: true }],
        [null, slab([[0, -0.43], [0.25, -0.37], [0.5, -0.31], [0.78, -0.37], [1, -0.44]], [[0, -0.02], [0.3, 0.015], [0.7, 0.025], [1, -0.01]]), { veil: true }]]],
      [HT[1], [["oxblood", slab([[0, -0.88], [0.2, -0.84], [0.28, -0.79], [0.45, -0.83], [0.6, -0.76], [0.78, -0.81], [1, -0.86]], [[0, -0.50], [0.4, -0.54], [0.75, -0.49], [1, -0.53]], 6, [[-0.7, 0.05]]),
          { hole: shape([[0.08, -0.76], [0.30, -0.75], [0.40, -0.70], [0.14, -0.70]]),
            hole2: shape([[0.58, -0.66], [0.88, -0.68], [0.86, -0.60], [0.60, -0.61]]) }],
        ["tweed", shape([[0.14, -0.70], [0.40, -0.70], [0.42, -0.675], [0.34, -0.68], [0.30, -0.66], [0.22, -0.675], [0.16, -0.685]]), { sill: true }],
        ["tweed", shape([[0.60, -0.61], [0.86, -0.60], [0.88, -0.575], [0.80, -0.58], [0.76, -0.56], [0.68, -0.575], [0.62, -0.585]]), { sill: true }],
        [null, slab([[0, -0.88], [0.2, -0.84], [0.28, -0.79], [0.45, -0.83], [0.6, -0.76], [0.78, -0.81], [1, -0.86]], [[0, -0.50], [0.4, -0.54], [0.75, -0.49], [1, -0.53]]), { veil: true }],
        [null, slab([[0, -0.53], [0.4, -0.55], [0.75, -0.52], [1, -0.55]], [[0, -0.46], [0.15, -0.42], [0.2, -0.34], [0.26, -0.42], [0.45, -0.43], [0.7, -0.42], [0.78, -0.35], [0.84, -0.43], [1, -0.45]]), { lip: true }]]],
      [HT[3], [["tweed", slab([[0, -1.24], [0.1, -1.34], [0.18, -1.25], [0.34, -1.38], [0.44, -1.27], [0.62, -1.34], [0.72, -1.25], [0.88, -1.37], [1, -1.26]], [[0, -0.93], [0.4, -0.91], [0.7, -0.94], [1, -0.92]], 6, [], BUL_T),
          { hole: shape([[0.2, -1.18], [0.7, -1.20], [0.78, -1.08], [0.30, -1.04]]) }],
        ["oxblood", shape([[0.30, -1.04], [0.78, -1.08], [0.76, -1.05], [0.66, -1.06], [0.62, -1.03], [0.5, -1.04], [0.46, -1.02], [0.36, -1.02]]), { sill: true }],
        [null, slab([[0, -1.24], [0.1, -1.34], [0.18, -1.25], [0.34, -1.38], [0.44, -1.27], [0.62, -1.34], [0.72, -1.25], [0.88, -1.37], [1, -1.26]], [[0, -0.93], [0.4, -0.91], [0.7, -0.94], [1, -0.92]], 6, [], BUL_T), { veil: true }],
        [null, slab([[0, -0.96], [0.3, -0.94], [0.55, -0.97], [1, -0.95]], [[0, -0.88], [0.4, -0.85], [0.46, -0.80], [0.5, -0.74], [0.55, -0.80], [0.7, -0.85], [0.78, -0.78], [0.82, -0.72], [0.88, -0.79], [0.93, -0.84], [1, -0.86]]), { lip: true }]]],
      [HT[5], [["plum", slab([[0, -1.62], [0.2, -1.74], [0.4, -1.80], [0.55, -1.72], [0.75, -1.78], [1, -1.66]], [[0, -1.42], [0.3, -1.40], [0.5, -1.43], [0.7, -1.40], [1, -1.42]], 6, [[-1.6, 0.05]], BUL_C),
          { hole: shape([[0.18, -1.62], [0.75, -1.64], [0.8, -1.54], [0.28, -1.50]]) }],
        ["tweed", shape([[0.28, -1.50], [0.8, -1.54], [0.78, -1.51], [0.7, -1.52], [0.66, -1.49], [0.52, -1.49], [0.48, -1.47], [0.34, -1.47]]), { sill: true }],
        [null, slab([[0, -1.62], [0.2, -1.74], [0.4, -1.80], [0.55, -1.72], [0.75, -1.78], [1, -1.66]], [[0, -1.42], [0.3, -1.40], [0.5, -1.43], [0.7, -1.40], [1, -1.42]], 6, [[-1.6, 0.05]], BUL_C), { veil: true }],
        [null, slab([[0, -1.45], [0.5, -1.46], [1, -1.45]], [[0, -1.40], [0.2, -1.41], [0.3, -1.34], [0.36, -1.41], [0.66, -1.42], [0.76, -1.36], [0.82, -1.41], [1, -1.41]]), { lip: true }]]],
    ] },
  };

  // r87: a gentleman stage rises from a seed on the roller's back (tau = S - T, h units), all in held steps, never tweened: the seed
  // holds 0.35 s, climbs in 4 held steps (0.15 s each) on an arc, growing, to a hover 0.16 h over its place, holds, then one snap
  // past its place (0.028 h) and one back home; collars clasp from 1.6x wide with one snap past (0.9x) and back
  const SEED = [0.26, 0.02], HOVER = 0.16;
  function lift(tau, c, sx) {   // [dx, dy, scale] about the stage's centre c; sx: the seed's x in h units from the dwelling; null = home
    if (tau < 0.35) return [sx - c[0], SEED[1] - c[1], 0.35];
    if (tau < 0.95) { const u = (Math.floor((tau - 0.35) / 0.15) + 1) / 4; return [(sx - c[0]) * (1 - u), lerp(SEED[1] - c[1], -HOVER, u) - 0.10 * Math.sin(Math.PI * u), lerp(0.35, 1, u)]; }
    if (tau < 1.10) return [0, -HOVER, 1];
    if (tau < 1.22) return [0, 0.028, 1];
    return null;
  }

  // r94: the mound's holes light in held steps, each on its own clock (0.8-2.2 s per state, no tweens); hole i starts lit when i is even
  const holeLit = (i, tau) => {
    for (let k = 0, t = 0; k < 80; k++) {
      const s = Math.sin((i * 7.13 + k * 1.37 + 3.1) * 127.1) * 43758.5453;
      t += 0.8 + 1.4 * (s - Math.floor(s));
      if (tau < t) return (k + i) % 2 === 0;
    }
    return false;
  };

  function forms(ctx, S, W, H, f, front, reduced) {
    const B = BUILD[f.ob.kind];
    if (!B || !window.GenEldPal || S === undefined) return;
    let lits = null;   // r94: per hole of the mound, lit or not now; never all alike
    if (f.ob.kind === "mound") {
      if (!B.hl) { B.hl = []; for (const st of B.st) { st.hi = B.hl.length; for (const [, , fl = {}] of st[1]) { if (fl.hole) B.hl.push(st[0]); if (fl.hole2) B.hl.push(st[0]); } } }
      lits = B.hl.map((T, i) => (reduced ? i % 2 === 0 : S < T ? null : holeLit(i, S - T - 0.6)));
      const on = lits.filter((v) => v !== null);
      if (on.length > 1 && on.every((v) => v === on[0])) lits[lits.findIndex((v) => v !== null)] = !on[0];
    }
    const h = f.h, ay = B.ay * H, isG = f.ob.kind === "gentleman";
    const isM = f.ob.kind === "mound";
    const ax = (isG && edgeAt(W, H, ay)) || (isM && rightAt(W, H, ay)) || B.ax * W;   // the dwelling's anchor: the pillar's edge at the floor
    let sh = 0;   // the stage's x shift in h units, so it follows the pillar's edge at its own height
    // the pillar's edges at row y (h units from the floor), in h units from ax less the stage's shift, so at() lands them on the pillar
    // r94 fix: the mound's chambers stretch in y so the cap's top (-1.80 h) reaches the gentleman's top (-1.62 of his h, which is 0.26/0.12 of the mound's, from his floor 0.80 H)
    const ys = isM ? (0.085 * H + 1.62 * h * 0.26 / 0.12) / (1.80 * h) : 1;
    const sp = isM ? (y) => { const r = ay + y * h * ys, l = rightAt(W, H, r), e = nearAt(W, H, r); return [((l === null ? ax : l) - ax) / h, ((e === null ? W : e) - ax) / h]; }
      : (y) => { const r = ay + y * h, e = edgeAt(W, H, r); return [((leftAt(W, H, r) || 0) - ax) / h - sh, ((e === null ? ax : e) - ax) / h - sh]; };
    sp.k = W / h;
    let tdx = 0, tdy = 0;   // r108b: a travelling old one's dwelling moves with its body (same offsets as drawOne, before S 29)
    if (f.ts && S < 29) {
      const kd = f.ob.kind;
      if (kd === "swarmling") { tdx = stepChan(NK.qx, S) * W; tdy = stepChan(NK.qy, S) * h; }
      else if (kd === "blinker") tdx = stepChan(NK.lx, S) * W;
      else if (kd === "bundle") tdx = stepChan(NK.ux, S) * W;
    }
    const at = (p, m) => { const q = []; for (let i = 0; i < p.length; i += 2) { const r = m ? m(p[i], p[i + 1]) : [p[i], p[i + 1]]; q.push([ax + tdx + (r[0] + sh) * h, ay + tdy + r[1] * h * ys]); } return q; };
    const area = (q) => q.reduce((s, a, i) => { const b = q[(i + 1) % q.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
    const gent = f.ob.kind === "gentleman" && !reduced;
    for (const polys0 of B.st) {
      const T = polys0[0], polys = polys0[1];
      if (!reduced && S < T) continue;
      const tau = S - T;
      let xf = null, cw = 1, c = null;
      if (isG) {
        if (!polys0.c) {   // the bounding-box centre of the poly that rises, cached on the stage
          let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
          sh = 0;
          for (const [, pts0, fl = {}] of polys) if (!fl.flat && !fl.collar && !fl.lip) for (let pts = typeof pts0 === "function" ? pts0(sp) : pts0, i = 0; i < pts.length; i += 2) { x0 = Math.min(x0, pts[i]); x1 = Math.max(x1, pts[i]); y0 = Math.min(y0, pts[i + 1]); y1 = Math.max(y1, pts[i + 1]); }
          polys0.c = [(x0 + x1) / 2, (y0 + y1) / 2];
        }
        c = polys0.c;
        const ex = edgeAt(W, H, ay + c[1] * h);
        sh = ex === null ? 0 : (ex - ax) / h;
        if (gent) {
          xf = lift(tau, c, (0.228 * W - ax) / h + 0.26 - sh);   // the seed stays on the roller's back
          if (tau >= 1.30 && tau < 1.60) cw = tau < 1.45 ? 1.6 : 0.9;
        }
      }
      const mp = xf ? (x, y) => [c[0] + (x - c[0]) * xf[2] + xf[0], c[1] + (y - c[1]) * xf[2] + xf[1]] : null;
      for (const [tone, pts1, fl = {}] of polys) {
        const pts = typeof pts1 === "function" ? pts1(sp) : pts1;
        if (!!fl.front !== front) continue;
        if (gent && tau < 1.30 && (fl.flat || fl.collar)) continue;
        if (fl.lip) {   // the pillar's own flat fill closing over the back of the stage, once it is home
          if (xf) continue;
          if (typeof pts1 === "function") { Paint.poly(ctx, at(pts)); ctx.fillStyle = FLESH; ctx.fill(); continue; }
          Paint.poly(ctx, at(pts, (x, y) => { const e = edgeAt(W, H, ay + y * h); return [x + (e === null ? 0 : (e - ax) / h - sh), y]; })); ctx.fillStyle = FLESH; ctx.fill(); continue;
        }
        if (fl.veil) {   // the flesh still over the chamber's row: half of it on the settle snap (lower half), gone 0.12 s later
          if (reduced || !(isG || isM) || xf || tau >= (isM ? 0.6 : 1.34)) continue;   // the mound's: whole 0.3 s, half 0.3 s, gone
          const v = at(pts); let y0 = 1e9, y1 = -1e9;
          for (const p of v) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
          ctx.save();
          if (!(isM && tau < 0.3)) { ctx.beginPath(); ctx.rect(0, (y0 + y1) / 2, W, H); ctx.clip(); }
          Paint.poly(ctx, v); ctx.fillStyle = FLESH; ctx.fill(); ctx.restore(); continue;
        }
        const tn = GenEldPal.tone(tone);
        if (!tn) continue;
        const cx0 = fl.collar ? (pts[0] + pts[2]) / 2 : 0;
        const q = at(pts, fl.collar && cw !== 1 ? (x, y) => [cx0 + (x - cx0) * cw, y] : mp);
        if (fl.flat || fl.sill) { Paint.poly(ctx, q); ctx.fillStyle = fl.sill ? tn.lit : tn.shade; ctx.fill(); continue; }
        let cut = fl.hole ? at(typeof fl.hole === "function" ? fl.hole(sp) : fl.hole, mp) : null;
        if (cut && Math.sign(area(cut)) === Math.sign(area(q))) cut.reverse();   // opposite winding: the hole cuts under the nonzero fill
        let cut2 = fl.hole2 ? at(fl.hole2(sp), mp) : null;
        if (cut2 && Math.sign(area(cut2)) === Math.sign(area(q))) cut2.reverse();
        let x0 = q[0][0], x1 = x0;
        for (const v of q) { x0 = Math.min(x0, v[0]); x1 = Math.max(x1, v[0]); }
        Paint.litShade(ctx, () => { Paint.poly(ctx, q); for (const k of [cut, cut2]) if (k) { ctx.moveTo(k[0][0], k[0][1]); for (const v of k) ctx.lineTo(v[0], v[1]); ctx.closePath(); } },
          x0 + 0.3 * (x1 - x0), tn.lit, tn.shade);
        if (lits) {   // r94: a lit hole's inner fill is a dim warm tone, a dark one shows the pillar's dark
          const lt = GenEldPal.tone("oxblood");
          let hn = polys0.hi;
          for (const k of [fl.hole && cut, fl.hole2 && cut2]) { if (!k) continue; if (lits[hn++] && lt) { Paint.poly(ctx, k); ctx.fillStyle = lt.mid || lt.lit; ctx.fill(); } }
        }
      }
    }
  }

  // r97: the gentleman's dwelling as alien architecture, a section of the left flesh pillar from his floor to the old top: one faceted band winding
  // bottle coil seen from the side, 3.5 turns on an empty axis (front runs lit with a camel edge, back runs shade, the pillar's flesh
  // between), one front run broken, a free end curling out past the left face, brass slots; one half turn snaps in per DT stage
  function alienGent(ctx, W, H, S, f, reduced, front) {
    const bt = GenEldPal.tone("bottle"), cm = GenEldPal.tone("camel"), br = GenEldPal.tone("brass"), cl = GenEldPal.tone("coal");
    if (!bt || !cm || !br || !cl) return;
    const F = 0.80 * H, T = F - 1.62 * f.h, th0 = 0.030 * H, th1 = 0.012 * H, base = F - 2.2 * th0;
    const yu = (u) => base - (base - T) * u, thu = (u) => th0 + (th1 - th0) * u;
    const sp = (y) => { const l = leftAt(W, H, y) || 0; let r = edgeAt(W, H, y); if (r === null || r <= l) r = l + 0.1 * W; return { l, r, w: r - l }; };
    const RU = [0, 0.16, 0.32, 0.46, 0.59, 0.71, 0.82, 0.92, 1];   // r97: the half turns' heights, closer toward the neck: F0 B0 F1 B1 F2 B2 F3 B3
    const NF = 8;   // facets per half turn
    const RR = (u) => sp(yu(u)).w / 2 + 0.005 * W;   // r99: each coil turns on its pillar's two edges at its own height, a small overhang
    const CX = (u) => { const s = sp(yu(u)); return (s.l + s.r) / 2; };
    const EE = (u) => 0.2 - 0.08 * Math.max(0, 1 - u / 0.3);   // the view from above: the floor turn lies flatter
    const runs = [];
    for (let k = 0; k < 8; k++) {   // each half turn in 8 straight facets round the axis: front halves sag, back halves arc up, the band narrows at the sides
      const fr = k % 2 === 0, C = [];
      for (let j = 0; j <= NF; j++) {
        const u = RU[k] + (RU[k + 1] - RU[k]) * j / NF, an = Math.PI * j / NF, sn = Math.sin(an), R = RR(u);
        let t = thu(u) * (0.3 + 0.7 * Math.pow(sn, 0.6));   // the same narrow width ends one half and starts the next: a joined side
        if (k === 7 && j > NF / 2) t = thu(u);   // the free end keeps its width
        C.push({ x: CX(u) + (fr ? -1 : 1) * R * Math.cos(an), y: yu(u) + (fr ? 1 : -1) * EE(u) * R * sn, t });
      }
      runs.push(C);
    }
    const vis = (k) => reduced || S >= DT[Math.min(k, 6)];
    const at = (C, jf, d) => { const j = Math.min(Math.floor(jf), C.length - 2), a = C[j], b = C[j + 1], m = jf - j, t = a.t + (b.t - a.t) * m; return [a.x + (b.x - a.x) * m, a.y + (b.y - a.y) * m + (d - 0.5) * t]; };
    const edge = (C, d, a0, a1, b0, b1) => {
      const a = a0 + (a1 - a0) * d, b = b0 + (b1 - b0) * d, e = [at(C, a, d)];
      for (let j = Math.floor(a) + 1; j < b; j++) e.push(at(C, j, d));
      e.push(at(C, b, d));
      return e;
    };
    // the band between depths d0 and d1; the start (a0 top, a1 bottom) and the end (b0 top, b1 bottom) in facets, so a cut can slant
    const strip = (C, d0, d1, a0 = 0, a1 = 0, b0 = NF, b1 = NF) => edge(C, d0, a0, a1, b0, b1).concat(edge(C, d1, a0, a1, b0, b1).reverse());
    const fill = (q, col, a) => { Paint.poly(ctx, q); ctx.fillStyle = col; if (a === undefined) ctx.fill(); else { ctx.save(); ctx.globalAlpha = a; ctx.fill(); ctx.restore(); } };
    const lit = (q, tn) => {
      let x0 = 1e9, x1 = -1e9;
      for (const v of q) { x0 = Math.min(x0, v[0]); x1 = Math.max(x1, v[0]); }
      Paint.litShade(ctx, () => Paint.poly(ctx, q), x0 + 0.3 * (x1 - x0), tn.lit, tn.shade);
    };
    if (!front) {
      const bd = (u) => 0.5 * RR(u);
      for (const k of [1, 3, 5, 7]) {   // the back halves: only their ends past the body show, each ending on a vertical cut just outside the body, not a point
        if (!vis(k)) continue;
        const C = runs[k], fr = k === 7 ? 0.8 : 1, fl = k === 7 ? 0.55 : 1, m = 0.003 * W, uj = (j) => RU[k] + (RU[k + 1] - RU[k]) * j / NF;
        const gr = (j) => at(C, j, 0.5)[0] - (CX(uj(j)) + fr * bd(uj(j))) - m;   // right: the centreline's distance outside the body's edge, less the margin
        const gl = (j) => (CX(uj(j)) - fl * bd(uj(j))) - at(C, j, 0.5)[0] - m;
        let jr = NF, jl = 0;
        for (let j = 1; j <= NF; j++) if (gr(j) <= 0) { jr = j - 1 + gr(j - 1) / (gr(j - 1) - gr(j)); break; }
        for (let j = NF - 1; j >= 0; j--) if (gl(j) <= 0) { jl = j + 1 - gl(j + 1) / (gl(j + 1) - gl(j)); break; }
        fill(strip(C, 0, 1, 0, 0, jr, jr), bt.shade);
        fill(strip(C, 0, 1, jl, jl, NF, NF), bt.shade);
      }
      for (let k = 0; k < 8; k++) {   // the hollow body, narrowing with the coil, one slice per half turn
        if (!vis(k)) continue;
        const a = [], b = [];
        if (k < 7) {
          for (let i = 0; i <= 4; i++) { const u = RU[k] + (RU[k + 1] - RU[k]) * i / 4; a.push([CX(u) - bd(u), yu(u)]); b.unshift([CX(u) + bd(u), yu(u)]); }
          fill(a.concat(b), FLESH);
        } else {   // the neck ends inside the top turn in a bevel
          const u = RU[7];
          fill([[CX(u) - bd(u), yu(u)], [CX(0.96) - 0.55 * bd(0.96), yu(0.955)], [CX(0.99) + 0.05 * bd(0.99), yu(0.995)], [CX(0.96) + 0.8 * bd(0.96), yu(0.965)], [CX(u) + bd(u), yu(u)]], FLESH);
        }
      }
      return;
    }
    const TT = [DT[0], DT[2], DT[4], DT[6], DT[6]];   // the five slots: one per front run, one on the free end
    const lits = TT.map((t, i) => (reduced ? i % 2 === 0 : S < t ? null : holeLit(i + 12, S - t - 0.6)));
    const on0 = lits.filter((v) => v !== null);
    if (on0.length > 1 && on0.every((v) => v === on0[0])) lits[lits.findIndex((v) => v !== null)] = !on0[0];
    const SL = [0.35, 0.62, 0.22, 0.68, 0.40];
    const slot = (q, i) => {
      if (lits[i]) {
        let cx = 0, cy = 0;
        for (const v of q) { cx += v[0] / 4; cy += v[1] / 4; }
        fill(q.map((v) => [cx + (v[0] - cx) * 1.6, cy + (v[1] - cy) * 1.6]), br.lit, 0.25);
        fill(q, br.lit);
      } else fill(q, cl.shade, 0.5);
    };
    [0, 2, 4, 6, 7].forEach((k, i) => {
      if (!vis(k)) return;
      if (k === 7) {   // the free end: the band carries on past the left face, then hooks up and back toward the pillar and tapers to a point
        const e = runs[7][NF], R0 = 0.382 * RR(1), A = [], B = [];   // r100: a short hook, nothing past the run's end x (0.005 W past the pillar's edge)
        for (let j = 0; j <= 4; j++) {
          const ph = Math.PI / 3 * j / 4, w = e.t * (1 - j / 4) / 2, px = e.x + e.t / 2 + R0 * (1 - Math.cos(ph)), py = e.y - R0 * Math.sin(ph);
          A.push([px + w * Math.cos(ph), py + w * Math.sin(ph)]); B.push([px - w * Math.cos(ph), py - w * Math.sin(ph)]);
        }
        lit(A.concat(B.slice().reverse()), bt);
        const m = (p, q, d) => [p[0] + (q[0] - p[0]) * d, p[1] + (q[1] - p[1]) * d];
        slot([m(A[1], B[1], 0.2), m(A[2], B[2], 0.2), m(A[2], B[2], 0.8), m(A[1], B[1], 0.8)], i);
        return;
      }
      const C = runs[k];
      for (const p of k === 4 ? [[0, 0, 4, 3], [5, 4, NF, NF]] : [[0, 0, NF, NF]]) {   // the break: one gap, both cut ends slanted
        lit(strip(C, 0, 1, ...p), bt);
        fill(strip(C, 0, 0.22, ...p), cm.lit);
      }
      const jf = SL[i] * NF;
      slot([at(C, jf - 0.5, 0.25), at(C, jf + 0.5, 0.25), at(C, jf + 0.5, 0.75), at(C, jf - 0.5, 0.75)], i);
    });
  }

  // r95: the mound's dwelling as alien architecture, a section of the right flesh pillar from the floor to the old cap's top:
  // split ribs (u 0-0.30), three pinched beads (0.30-0.56), a broken spiral (0.56-0.80), a crown that folds twice (0.80-1); one coal body,
  // a plum ribbon, brass lights in the openings; each level snaps in on its HT time under its held flesh veil
  function alienMound(ctx, W, H, S, f, reduced) {
    const cl = GenEldPal.tone("coal"), pl = GenEldPal.tone("plum"), br = GenEldPal.tone("brass");
    if (!cl || !pl || !br) return;
    const F = 0.885 * H, T = F - (0.085 * H + 1.62 * f.h * 0.26 / 0.12), span = F - T, yu = (u) => F - span * u;
    const sp = (y) => {
      let l = rightAt(W, H, y), r = nearAt(W, H, y);
      for (let d = 1; (l === null || r === null) && d < 80; d++) for (const s of [-1, 1]) { const yy = y + s * d * 0.005 * H; if (l === null) l = rightAt(W, H, yy); if (r === null) r = nearAt(W, H, yy); }
      if (l === null) l = 0.9 * W;
      if (r === null || r <= l) r = Math.max(W, l + 0.05 * W);
      return { l, r, w: r - l, c: (l + r) / 2 };
    };
    const P = (pts) => pts.map(([a, u]) => { const y = yu(u), s = sp(y); return [s.c + a * s.w, y]; });
    const fill = (q, col, a) => { Paint.poly(ctx, q); ctx.fillStyle = col; if (a === undefined) ctx.fill(); else { ctx.save(); ctx.globalAlpha = a; ctx.fill(); ctx.restore(); } };
    const lit = (q, tn, sx) => {   // sx: a shared light line; default 0.3 of the piece's own width
      let x0 = 1e9, x1 = -1e9;
      for (const v of q) { x0 = Math.min(x0, v[0]); x1 = Math.max(x1, v[0]); }
      Paint.litShade(ctx, () => Paint.poly(ctx, q), sx === undefined ? x0 + 0.3 * (x1 - x0) : sx, tn.lit, tn.shade);
    };
    const TT = [HT[0], HT[1], HT[1], HT[1], HT[3], HT[3], HT[5], HT[5], HT[5], HT[5]];   // each opening's level clock
    const lits = TT.map((t, i) => (reduced ? i % 2 === 0 : S < t ? null : holeLit(i, S - t - 0.6)));
    const on0 = lits.filter((v) => v !== null);
    if (on0.length > 1 && on0.every((v) => v === on0[0])) lits[lits.findIndex((v) => v !== null)] = !on0[0];
    const op = (i, q) => {   // an opening: dark when off, brass with one flat halo when on
      if (lits[i]) {
        let cx = 0, cy = 0;
        for (const v of q) { cx += v[0] / q.length; cy += v[1] / q.length; }
        fill(q.map((v) => [cx + (v[0] - cx) * 1.6, cy + (v[1] - cy) * 1.6]), br.lit, 0.25);
        fill(q, br.lit);
      } else fill(q, cl.shade, 0.5);
    };
    const sec = (u0, u1, pl0, pr0) => {   // the pillar's section between two heights, as a polygon
      const a = [], b = [];
      for (let k = 0; k <= 5; k++) { const y = yu(u0 + (u1 - u0) * k / 5), s = sp(y); a.push([s.l - pl0, y]); b.unshift([s.r + pr0, y]); }
      return a.concat(b);
    };
    const veil = (k, u0, u1, pl0, pr0) => {   // the flesh still over a level: whole 0.3 s, lower half 0.3 s, gone
      const tau = S - HT[k];
      if (reduced || tau >= 0.6) return;
      ctx.save();
      if (tau >= 0.3) { ctx.beginPath(); ctx.rect(0, yu((u0 + u1) / 2), W, H); ctx.clip(); }
      fill(sec(u0, u1, pl0, pr0), FLESH); ctx.restore();
    };
    const on = (k) => reduced || S >= HT[k];
    const cq = P([[-0.15, 0.56], [0.35, 0.56], [0.33, 0.87], [-0.17, 0.87]]);   // the core, drawn in level 3; the crown shares its light line
    let c0 = 1e9, c1 = -1e9;
    for (const v of cq) { c0 = Math.min(c0, v[0]); c1 = Math.max(c1, v[0]); }
    const xs = c0 + 0.3 * (c1 - c0);   // the core's own light line, shared by every ribbon piece and the crown: one lit cylinder, no per-piece stripes
    // 1. the split: three leaning ribs rejoin in a pinched knot; two tall gaps cut to the pillar's flesh; the floor mouth in the bigger one
    if (on(0)) {
      fill(sec(0, 0.3, 0, 0), FLESH);
      op(0, P([[0.13, 0], [0.34, 0], [0.27, 0.06], [0.17, 0.13]]));
      lit(P([[-0.5, 0], [-0.22, 0], [-0.08, 0.13], [0, 0.28], [-0.3, 0.29], [-0.38, 0.14]]), cl);
      lit(P([[0, 0], [0.10, 0], [0.13, 0.12], [0.2, 0.28], [0.06, 0.28], [0.02, 0.13]]), cl);
      lit(P([[0.36, 0], [0.5, 0], [0.42, 0.14], [0.3, 0.3], [0, 0.3], [0.17, 0.14]]), cl);
      for (const t of [[[-0.45, 0], [-0.26, 0], [-0.3, 0.028], [-0.38, 0.04]], [[0.02, 0], [0.14, 0], [0.09, 0.03]], [[0.38, 0], [0.5, 0], [0.46, 0.035], [0.4, 0.025]]]) fill(P(t), FLESH);
      veil(0, 0, 0.3, 0, 0);
    }
    // 2. the beads: three pinched blobs on thin necks, never centred
    if (on(1)) {
      const B = [[0.30, 0.41, 0.25, 0, 1.2, [0.9, 1, 0.8, 1.1, 0.95], [1, 0.85, 1.1, 0.9, 1]], [0.41, 0.47, -0.30, 0.25, 0.9, [1, 0.8, 1, 0.9, 1], [0.85, 1, 0.9, 1.1, 1]], [0.47, 0.56, 0.15, -0.30, 1.35, [0.8, 1, 0.9, 1.1, 1], [1, 0.9, 1, 0.8, 1]]];
      B.forEach(([u0, u1, off, prev, wide, jr, jl], bi) => {
        const R = [0, 0.2, 0.45, 0.75, 1], q = [];
        const at = (t, sd, j) => { const u = u0 + (u1 - u0) * t, s = sp(yu(u)), cx = s.c + (prev + (off - prev) * Math.min(1, t * 2)) * s.w, hw = (0.125 + (wide / 2 - 0.125) * Math.pow(Math.sin(Math.PI * t), 0.7) * j) * s.w; return [cx + sd * hw, yu(u)]; };
        for (let i = 0; i < 5; i++) q.push(at(R[i], 1, jr[i]));
        for (let i = 4; i >= 0; i--) q.push(at(R[i], -1, jl[i]));
        lit(q, cl);
        const um = u0 + (u1 - u0) * 0.5, s = sp(yu(um)), x = s.c + off * s.w - 0.28 * wide * s.w, hh = (u1 - u0) * 0.3;
        op(1 + bi, [[x - 0.012 * s.w, yu(um + hh)], [x + 0.012 * s.w, yu(um + hh)], [x + 0.025 * s.w, yu(um)], [x + 0.012 * s.w, yu(um - hh)], [x - 0.012 * s.w, yu(um - hh)], [x - 0.025 * s.w, yu(um)]]);
      });
      veil(1, 0.3, 0.56, 0, 0);
    }
    // 3. the broken spiral: a narrow coal core, one plum ribbon winding 1.5 turns round it (front, back, front), rounded hairpins past both faces, one front run broken, two slits between
    if (on(3)) {
      const ym = yu(0.56), sm = sp(yu(0.68)), tk = [0.013, 0.014, 0.0125].map((v) => v * H);
      const hx = [0.005, 0.005].map((v) => v * W);   // r99: how far each hairpin sticks out past its face, at most 0.005 W past the edge
      const dds = tk.map((t) => t + 0.008 * H);
      const rise = (ym - tk[0] / 2) - (yu(0.79) + tk[2] / 2) - dds[0] - dds[1];
      const sl = Math.min(Math.tan(20 * Math.PI / 180), rise / (3 * sm.w + 0.008 * W));
      const runs = [];
      let sy = ym - tk[0] / 2;
      for (let k = 0; k < 3; k++) {   // r99: both ends on the pillar's edges at their own rows
        const fr = k % 2 === 0, y0 = sy, x0 = fr ? sp(y0).l : sp(y0).r, ey = y0 - sl * Math.abs((fr ? sp(y0).r : sp(y0).l) - x0), ex = fr ? sp(ey).r : sp(ey).l;
        runs.push({ x0, y0, x1: ex, y1: ey, t: tk[k], dd: dds[k], fr, cy: (x) => y0 + (ey - y0) * (x - x0) / (ex - x0) });
        sy = ey - dds[k];
      }
      const quad = (r, xa, xb) => { const ya = r.cy(xa), yb = r.cy(xb); return [[xa, ya - r.t / 2], [xb, yb - r.t / 2], [xb, yb + r.t / 2], [xa, ya + r.t / 2]]; };
      const hair = (r, i) => {   // the rounded hairpin joining run i's end to run i+1's start, one band thick
        const dir = r.fr ? 1 : -1, dd = r.dd, cyy = r.y1 - dd / 2, es = sp(cyy), cx = r.x1 - dir * Math.max(0, dir * (r.x1 - (r.fr ? es.r : es.l)) + hx[i] - 0.005 * W), q = [], ro = dd / 2 + r.t / 2, ri = Math.max(dd / 2 - r.t / 2, 0.002 * H), xi = Math.max(hx[i] - 0.4 * r.t, 0.001 * W);
        for (let j = 0; j <= 6; j++) { const a = -Math.PI / 2 + Math.PI * j / 6; q.push([cx + dir * hx[i] * Math.cos(a), cyy + ro * Math.sin(a)]); }
        for (let j = 6; j >= 0; j--) { const a = -Math.PI / 2 + Math.PI * j / 6; q.push([cx + dir * xi * Math.cos(a), cyy + ri * Math.sin(a)]); }
        return q;
      };
      for (const r of runs) if (!r.fr) fill(quad(r, r.x1, r.x0), pl.shade);   // the back runs, behind the core: only their two ends show
      lit(cq, cl);
      const tip = (r, xa) => { const xt = Math.max(xa + r.t, r.x1 - 3 * r.t); return [[xa, r.cy(xa) - r.t / 2], [xt, r.cy(xt) - r.t / 2], [r.x1, r.y1 + r.t / 2], [xa, r.cy(xa) + r.t / 2]]; };
      runs.forEach((r, k) => {
        if (k === 2) { const xm = r.x0 + 0.22 * (r.x1 - r.x0), g = 0.08 * sm.w; lit(quad(r, r.x0, xm - g), pl, xs); lit(tip(r, xm + g), pl, xs); } else if (k === 0) lit(quad(r, r.x0, r.x1), pl, xs);
        if (k < 2) lit(hair(r, k), pl, xs);
      });
      for (const [a, b, dx, fy, ix] of [[0, 2, -0.08, 0.42, 4], [0, 2, 0.12, 0.62, 5]]) {
        const x = sm.c + (0.1 + dx) * sm.w, lo = runs[a].cy(x) - runs[a].t / 2, hi = runs[b].cy(x) + runs[b].t / 2, mid = hi + (lo - hi) * fy, hh = Math.min((lo - hi) * 0.2, 0.007 * H), sw = 0.002 * W;
        op(ix, [[x - sw * 0.4, mid - hh], [x + sw * 0.4, mid - hh], [x + sw, mid], [x + sw * 0.4, mid + hh], [x - sw * 0.4, mid + hh], [x - sw, mid]]);
      }
      veil(3, 0.56, 0.8, 0.014 * W, 0.014 * W);
    }
    // 4. the fold: one thick coal strip rising out of the core's top, folding twice on sharp creases, tapering to a slanted cut; the front
    // faces lit on the core's light line, the back face flat shade, the two notches between the folds open to the pillar; four slits
    if (on(5)) {
      fill(P([[-0.36, 0.873], [-0.36, 0.928], [0.32, 0.995], [0.32, 0.953]]), cl.shade);
      lit(P([[0.38, 0.823], [0.38, 0.878], [-0.36, 0.928], [-0.36, 0.873]]), cl, xs);
      lit(P([[0.32, 0.953], [0.32, 0.995], [-0.08, 1.028], [-0.22, 0.995]]), cl, xs);
      const ln = (p, q, a) => p[1] + (q[1] - p[1]) * (a - p[0]) / (q[0] - p[0]);   // a face's edge height at a
      const slit = (i, a, lo, hi, fr) => {   // a thin vertical slit centred on a face, fr of its local thickness tall
        const um = (lo + hi) / 2, hh = (hi - lo) * fr / 2, s = sp(yu(um)), x = s.c + a * s.w, sw = 0.0015 * W, t = yu(um + hh), b = yu(um - hh);
        op(6 + i, [[x - sw, t], [x + sw, t], [x + sw, b], [x - sw, b]]);
      };
      slit(0, -0.20, ln([0.38, 0.823], [-0.36, 0.873], -0.20), ln([0.38, 0.878], [-0.36, 0.928], -0.20), 0.5);
      slit(1, 0.20, ln([0.38, 0.823], [-0.36, 0.873], 0.20), ln([0.38, 0.878], [-0.36, 0.928], 0.20), 0.65);
      slit(2, 0.04, ln([-0.36, 0.873], [0.32, 0.953], 0.04), ln([-0.36, 0.928], [0.32, 0.995], 0.04), 0.45);
      slit(3, 0.10, ln([0.32, 0.953], [-0.22, 0.995], 0.10), ln([0.32, 0.995], [-0.08, 1.028], 0.10), 0.55);
      veil(5, 0.78, 1.04, 0, 0);
    }
  }

  // where a figure stands and what it does at story time S, from its kind's track
  function track(f, S, W, H) {
    let cx = f.sx, cy = f.y, x = cx, y = cy, look = null, gest = 0, sy = 1, left = 0, rot = 0, dy = 0, b = null;
    for (const k of f.track) {
      const tx = k.x !== undefined ? k.x * W : cx, ty = k.y !== undefined ? k.y * H : cy;
      if (S >= k.s) {
        cx = x = tx; cy = y = ty;
        if (k.look !== undefined) look = k.look * W;
        if (k.gest !== undefined) gest = k.gest;
        if (k.sy !== undefined) sy = k.sy;
        if (k.rot !== undefined) rot = k.rot;
        if (k.dy !== undefined) dy = k.dy;
        if (k.b !== undefined) b = k.b;
      } else {
        const d = k.d || 1;   // the walk's length in seconds, one held step every 0.2 s
        if (S > k.s - d && (tx !== cx || ty !== cy)) {
          const u = Math.floor((S - (k.s - d)) / 0.2) / (d / 0.2);
          x = lerp(cx, tx, u); y = lerp(cy, ty, u);
          left = Math.hypot(tx - x, ty - y);
        }
        break;
      }
    }
    if (S >= 29) look = CX * W;
    return { x, y, look, gest, sy, left, rot, dy, b, away: Math.hypot(x - f.sx, y - f.y) > 0.05 * W };
  }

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
        ob: Object.assign({}, o, { dressed: false }, o.kind === "veil" ? { peek: true } : null),
        obD: Object.assign({}, o, { dressed: true }, o.kind === "veil" ? { peek: true } : null),
        dsnap: dOrder.indexOf(i) * dGap,
        i, sx, y: fy * H, h, startX, t0, behind, eb: behind, track: STORY[o.kind] || null, ts: null,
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
      // r68: one steady glide, as the first cutscene's walk; the gait counts the distance left, so it is 0 on arrival
      const dur = f.enter ? f.enter.steps * 0.2 : 1.6;
      const x0 = f.enter ? f.enter.x : f.startX, y0 = f.enter ? f.enter.y : f.y;
      // the held steps counted 1e-6 of a step early: a frame shot exactly on the arrival time has arrived, as before
      const u = clamp((t - f.t0) / dur + (f.enter ? 1e-6 / f.enter.steps : 0), 0, 1);
      x = lerp(x0, f.sx, u);
      y = lerp(y0, f.y, u);
      arrived = u >= 1;
      moving = f.enter ? !arrived : (u > 0 && u < 1);
      if (moving) {
        phase = (Math.hypot(f.sx - x0, f.y - y0) - Math.hypot(x - x0, y - y0)) * 0.045 * f.ob.gait;
        if (f.ob.move === "fly") {
          const fade = clamp((f.t0 + dur - t) / 0.4, 0, 1);
          y += Math.sin(t * 1.1 + f.ob.ph) * 0.03 * H * fade;
          x += 0.04 * W * Math.sin(t * 0.5 + f.ob.ph) * fade;
        }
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

      let sy = 1, rot = 0, dy = 0;
      const ts = f.ts;
      if (ts && arrived) {
        x = ts.x; y = ts.y; sy = ts.sy; gest = ts.gest; rot = ts.rot; dy = ts.dy;
        if (ts.look !== null) look = ts.look;
        if (ts.left > 0) phase = ts.left * 0.045 * f.ob.gait;
        if (f.ob.kind === "veil") {   // r95: the story's x 0.915..0.955 is the peek (0..0.022 W) of the sheet's right end past the pillar's face
          const fy = y - 0.49 * h, face = nearAt(W, H, fy) !== null ? nearAt(W, H, fy) : nearAt(W, H, 0.5 * H);
          const pk = clamp((ts.x / W - 0.915) / 0.04, 0, 1) * 0.022 * W;
          const cap = 0.990 * W;   // the hem stays inside the frame
          x = Math.min(face + pk, cap) - (dressed ? 0.45 : 0.9) * h;
          f.ob.peekVis = f.obD.peekVis = clamp((Math.min(face + pk, cap) - face) / Math.max(1e-6, Math.min(face + 0.022 * W, cap) - face), 0, 1);   // the hem's ripple scales with how much of the sheet shows
        }
      }

      const ob = dressed ? f.obD : f.ob;
      let gp = null;
      if (ts && arrived && f.ob.kind === "gentleman") { gp = gentPose(S); rot += gp.lean; }
      else if (ts && arrived && f.ob.kind === "needle") gp = needlePose(S);
      else if (ts && arrived && f.ob.kind === "mound") { gp = moundPose(S); rot += gp.lean; }
      else if (ts && arrived && f.ob.kind === "mass") gp = massPose(S);
      else if (ts && arrived && f.ob.kind === "prism") gp = prismPose(S);
      else if (ts && arrived && f.ob.kind === "chime") gp = chimePose(S);
      else if (ts && arrived && f.ob.kind === "comb") gp = combPose(S);
      else if (ts && arrived && f.ob.kind === "roller") gp = rollerPose(S);
      else if (ts && arrived && f.ob.kind === "blinker") gp = blinkerPose(S);
      else if (ts && arrived && f.ob.kind === "bloom") gp = bloomPose(S);
      else if (ts && arrived && f.ob.kind === "eye") gp = eyePose(S);
      else if (ts && arrived && f.ob.kind === "tower") gp = towerPose(S);
      else if (ts && arrived && f.ob.kind === "swarmling") gp = swarmlingPose(S);
      else if (ts && arrived && f.ob.kind === "knot") gp = knotPose(S);
      else if (ts && arrived && f.ob.kind === "bundle") gp = bundlePose(S);
      if (ts && arrived && S !== undefined && S < 29) {   // r108: the five old ones' own travel, leans and the speck (held snaps)
        const kd = f.ob.kind;
        if (kd === "swarmling") { x += stepChan(NK.qx, S) * W; y += stepChan(NK.qy, S) * h; }
        else if (kd === "blinker") { x += stepChan(NK.lx, S) * W; rot += stepChan(NK.lk, S); }
        else if (kd === "bundle") { x += stepChan(NK.ux, S) * W; rot += stepChan(NK.ul, S); }
        else if (kd === "knot") rot += stepChan(NK.kl, S);
        else if (kd === "bloom") rot += stepChan(NK.zb, S);
        else if (kd === "needle") { x += stepChan(NK.nox, S) * W; y += stepChan(NK.noy, S) * H; rot += stepChan(NK.nor, S); }   // r110
        else if (kd === "prism") { x += stepChan(NK.pox, S) * W; y += stepChan(NK.poy, S) * H; rot += stepChan(NK.por, S); }
        else if (kd === "chime") rot += stepChan(NK.cor, S);
        else if (kd === "mass") x += stepChan(NK.mdx, S) * W;
      }
      const pose = Object.assign({ phase, look, sy, kneel: 0, gest, make: -1 }, gp);
      ctx.save();
      if (rot || dy) { ctx.translate(x, y + dy * h); ctx.rotate(rot * Math.PI / 180); ctx.translate(-x, -y); }
      if (ts && arrived && S !== undefined && S < 29 && f.ob.kind === "comb" && stepChan(NK.ksw, S) !== 0) {   // r110: one rigid swing about the middle of the top bar
        ctx.translate(x, y - 0.88 * h); ctx.rotate(stepChan(NK.ksw, S) * Math.PI / 180); ctx.translate(-x, -(y - 0.88 * h));
      }
      try {
        GenOld.drawKind(ctx, ob.kind, ob, x, y, h, pose);
      } catch (e) { /* skip a figure whose painter throws */ }
      ctx.restore();

      if (ts && arrived && S !== undefined && S < 29 && f.ob.kind === "bundle" && stepChan(NK.us, S) > 0) {   // r108: the speck the knot and bundle trade, 12 px at 1920 wide
        ctx.fillStyle = "#8fb3c6";   // GenEldPal light.rift, its brightest blue
        ctx.beginPath(); ctx.arc(x + stepChan(NK.us, S) * W, y - 0.3 * h, 0.003125 * W, 0, Math.PI * 2); ctx.fill();
      }

      if (gest > 0 && !story) {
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
      if (f.ob.kind === "veil" && f.ts) {   // r95: only the cloth right of the pillar's right face shows
        const y0 = f.ts.y - 0.95 * f.h, y1 = f.ts.y + 0.05 * f.h, pts = [];
        let last = null;
        for (let yy = y0; yy <= y1 + 1e-6; yy += 0.01 * H) { const n = nearAt(W, H, yy); if (n !== null) { last = n; break; } }
        for (let yy = y0; yy <= y1 + 1e-6; yy += 0.01 * H) {
          const n = nearAt(W, H, yy);
          if (n !== null) last = n;
          if (last !== null) pts.push([last + 1, yy]);
        }
        if (pts.length) {
          ctx.beginPath();
          ctx.moveTo(pts[0][0], pts[0][1]);
          for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
          ctx.lineTo(W + 2, y1); ctx.lineTo(W + 2, y0); ctx.closePath();
          ctx.clip();
        }
      }
      drawFull(f);
      ctx.restore();
    }
    function drawFull(f) {
      if (f.ob.kind === "mound") { if (window.GenEldPal && S !== undefined) alienMound(ctx, W, H, S, f, reduced); } else if (f.ob.kind === "gentleman") { if (window.GenEldPal && S !== undefined) alienGent(ctx, W, H, S, f, reduced, false); } else forms(ctx, S, W, H, f, false, reduced);
      drawOne(f);
      if (f.ob.kind === "gentleman") { if (window.GenEldPal && S !== undefined) alienGent(ctx, W, H, S, f, reduced, true); } else forms(ctx, S, W, H, f, true, reduced);
    }
    // r66: a figure with an entry hide passes behind that flesh while on its way, so it is drawn in the near pass then
    const hiding = (f) => !reduced && f.enter && f.enter.hide === "near" && t < f.t0 + f.enter.steps * 0.2;
    // r82: a figure away from its spot (in the story) stands behind nothing
    for (const f of figs) {
      f.ts = !reduced && S !== undefined && f.track ? track(f, S, W, H) : null;
      f.eb = f.ts && f.ts.b != null ? f.ts.b : f.ts && f.ts.away && f.behind !== "pile" ? "" : f.behind;
      if (f.ts && f.ob.kind === "bundle" && S < 29 && stepChan(NK.ux, S) !== 0) f.eb = "pile";   // r109: off its post the bundle draws with the hiders, behind the blinker and the blue balls
    }
    for (const f of figs) if (f.eb === "far") drawBehind(f);
    for (const f of figs) if (f.eb === "near" || (!f.eb && hiding(f))) drawBehind(f);
    for (const f of figs) if (f.eb === "pile") drawFull(f);
    GenEye.drawPile();
    for (const f of figs) if (!f.eb && !hiding(f)) drawFull(f);
  }

  return { draw };
})();

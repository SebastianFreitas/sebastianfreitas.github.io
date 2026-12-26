/* genesis-saga.js — the mainland's war, drawn from one state object per
   frame (sagaAt): the ground and city come from GenMain, the armies from
   GenArmies, and the cast — Obrokxus, the three gods, the four warlocks,
   the Hound and Eldrin — are figures from GenFig, not glowing discs. The
   warlocks' births and the Hound's ritual are painted by GenRitual. */
(function () {
  const G = window.Gen;
  const { clamp, mix, smooth } = Util;
  const { ORB_STYLE, sx } = G;
  const { pushTrail, drawTrail, drawRings, drawBeam, drawTintBeam, drawName, holdNames, flushNames } = GenVoid;
  const { sagaAt } = window.GenSaga;
  const lagMemo = new Map();
  let lagW, lagH;

  let lastT = 0, lastBeat = -1;
  let lashLatch = false, darkLatch = false;
  let mdSealsPrev = null;
  /* Aelius's fire heals (ael-m3): who the last lunge struck (0 Mordrial, 1 Cadmus, 2 Aelius, 3 Velindra, 4 the Hound) and when,
     the lash stream's start; the five figures' foot x, y and height, filled each frame */
  let healWho = -1, healT0 = -9, lungeWas = -1, lashT0 = -9, lashHeal = false, fallWas = 0;
  const HX = new Float64Array(5), HY = new Float64Array(5), HH = new Float64Array(5), RL = new Float64Array(5), TL = new Float64Array(5);
  /* replaced heals still fading out: who, its own start, when it was replaced (k -1: free slot) */
  const OUT = [{ k: -1, t0: 0, out: 0 }, { k: -1, t0: 0, out: 0 }, { k: -1, t0: 0, out: 0 }];
  /* his held palm's offset from the gem (x along his facing), kept while the lash stream outlasts the cast */
  let palmX = 0, palmY = 0, palmHas = false;
  /* dump: summed drawn alpha of streams, wraps and glows, outgoing count, smallest outgoing fade, stream origin */
  const HD = G.healDump = { sa: 0, wa: 0, ga: 0, n: 0, fo: 1, ox: 0, oy: 0 };
  const outFade = (e) => 1 - clamp((G.t - e.out) / 0.25, 0, 1);

  /* a heal stream, its drawn alpha counted */
  function stream(ctx, ax, ay, bx, by, p, h, a) {
    if (p >= 0.01 && a >= 0.02) HD.sa += clamp(a, 0, 1);
    GenFlight.healStream(ctx, ax, ay, bx, by, p, h, G.t, a);
  }

  /* one heal on figure k at its own age q, every alpha times m: stream from (ax, ay), wrap, glow; air: how much the ring of fighters flies (0..1) */
  function drawHeal(ctx, k, q, m, ax, ay, h, amt, air) {
    const wx = HX[k], wy = HY[k], wh = HH[k];
    stream(ctx, ax, ay, wx, wy - 0.5 * wh, clamp((q - 0.1) / 0.35, 0, 1), h, amt * (1 - clamp((q - 0.55) / 0.25, 0, 1)) * m);
    if (q > 0.4 && q < 1.6) {
      const w = clamp((q - 0.4) / 1.2, 0, 1);
      if (w >= 0.02) HD.wa += Math.min(1, w * 3) * (1 - clamp((w - 0.6) / 0.4, 0, 1)) * m;
      GenFlight.healWrap(ctx, wx, wy, wh, w, G.t, m, air);
    }
    if (q > 0.4) {
      const g = Math.min(1, (q - 0.4) / 0.2) * (1 - clamp((q - 0.9) / 1.1, 0, 1)) * 0.9 * m;
      HD.ga += g;
      GenPaint.flatGlow(ctx, wx, wy - 0.5 * wh, 0.7 * wh, "255,200,90", g);
    }
  }

  /* where a god's beam leaves it: its hand, snout or jaws at full reach
     toward (tx, ty); each god's own geometry lives in genesis-gods.js */
  function godHand(kind, x, yFoot, h, face, tx, ty, lean, search, mo) {
    /* mo = Almur's reach, cyc and cw as his painter gets them: the jaws then follow his wind-up, overshoot and cast lift */
    const g = window.GenFig.godHand(kind, x, yFoot, h, { face, lean, search, reach: mo && mo.reach, cyc: mo && mo.cyc, cw: mo && mo.cw }, tx, ty);
    return kind === "almur" && !mo ? { x: g.x, y: g.y - 0.04 * h } : g; /* his head lifts 0.04 h on the cast */
  }

  /* Obrokxus: each form is half the size of the one before it */
  const O_SCALE = { obrokxus: 1, centihorse: 0.5, worm: 0.25 };
  const hOf = (kind) => 0.26 * G.H * O_SCALE[kind];

  let hdKept = { lay: "" };   /* the Hound's solved spots and cloak runs for one layout */

  /* the mainland's hit flash: each hit swells in over GLARE_IN s and goes out over GLARE_OUT, all off the scene clock (G.flash, a one-tick jump, is the other scenes') */
  const GLARE_IN = 0.17, GLARE_OUT = 0.35;
  G.glares = []; G.glareNow = 0;
  const glare = G.glare = (amp) => G.glares.push({ t: G.t, amp });   /* genesis-ritual.js hits use it too */
  function glareLevel() {
    const soft = (v) => v * v * (3 - 2 * v);
    G.glares = G.glares.filter((g) => G.t >= g.t && G.t - g.t < GLARE_IN + GLARE_OUT);   /* a jump back drops the later ones */
    const now = G.glareNow;
    G.glareNow = 0;   /* the held level is set again by each draw of the mainland */
    return G.glares.reduce((top, g) => {
      const age = G.t - g.t;
      return Math.max(top, g.amp * (age < GLARE_IN ? age / GLARE_IN : 1 - soft((age - GLARE_IN) / GLARE_OUT)));
    }, now);
  }

  /* [left, top, right] of each figure walking west, in his own height */
  const FIG_BOX = { c: [-0.19, 1.52, 0.24], ael: [-0.22, 1.22, 0.29], v: [-0.18, 1.46, 0.35], h: [-1.14, 1.05, 1.45] };

  function drawSaga(ctx) {
    const S = sagaAt();
    if (!S) return;
    if (window.GenOpen && GenOpen.on()) GenOpen.stage(S);
    if (window.GenOpen) GenOpen.under(ctx, S);

    if (G.beat !== lastBeat) { lastBeat = G.beat; lastT = G.t; }
    const dt = clamp(G.t - lastT, 0, 0.05);
    lastT = G.t;

    GenMain.drawMainland(ctx, S);
    GenMain.drawCity(ctx, S);
    GenMain.drawNestPit(ctx, S);
    GenArmies.step(dt, S);
    GenArmies.draw(ctx, S);

    const F = window.GenFig;
    if (!F) return;

    const R = window.GenRitual;
    if (R) R.drawUnder(ctx, S, F);
    const T = R && S.ritual > 0.01 ? R.target(S) : null;

    /* ---- cast geometry: screen x, height, and yFoot (ground/hover y)
       for everyone. The three gods hover — their state y is the body
       CENTRE, so yFoot is that plus 0.45h; everyone else already has a
       ground-relative y from GenMain.surfYAt, used as-is. */
    const oxS = sx(S.ou);
    /* in the ground: the foot line drops below the surface so only his
       head and spine tips clear it; the rest is clipped at the surface */
    const oGround = GenMain.surfY(oxS) - 12;
    const oFootOf = (h) => mix(S.oy + 0.45 * h, oGround + 0.62 * h, S.oHide);
    const oKind = S.oMorph >= 0.5 ? S.oForm : S.oFrom;
    const hO = hOf(oKind), oyFootO = oFootOf(hO);
    const oSpeed = S.etBeat ? 1.6 : 1;
    /* landfall: what GenOpen.at says that sagaAt's state does not carry */
    const openT = S.open ? clamp(G.secs("landfall"), 0, GenOpen.T) : 0;
    const open = S.open ? GenOpen.at(openT) : null;
    let oW;   /* the fall's lunge weight, 0..1; other beats leave it unset and the pose decides */
    const oEyeAt = (pose) => F.obrokEye(oKind, oxS, oyFootO, hO, { face: S.oFace, pose, speed: oSpeed, lunge: oW });

    const hM = G.GOD_H * G.H, mX = sx(S.mu), mYFoot = S.my + 0.45 * hM;
    const hA = G.GOD_H * G.H, aX = sx(S.au), aYFoot = S.ay + 0.45 * hA;

    /* sizes (owner 12-17): Cadmus tallest by a fair bit, then Mordrial, then Velindra; each scaled whole */
    const hMd = 0.117 * G.H, mdX = sx(S.mdU), mdYFoot = S.mdY;
    const hC = 0.13 * G.H, cX = sx(S.cU), cYFoot = S.cY;
    const hAel = 0.07 * G.H, aelX /* Aelius r6: smaller again (0.54 of the others; owner on r5: "make aelious smaller") */ = sx(S.aelU), aelYFoot = S.aelY;
    const hV = 0.095 * G.H, vX = sx(S.vU), vYFoot = S.vY;

    const hH = 0.10 * G.H, hX = sx(S.hU), hYFoot = S.hY;

    /* Obrokxus: looks toward whoever he's nearest (excluding Eldrin,
       who isn't a combatant) */
    const foes = [
      { u: S.mu, amt: S.mAmt, x: mX, y: mYFoot },
      { u: S.au, amt: S.aAmt, x: aX, y: aYFoot },
      { u: S.mdU, amt: S.mdAmt, x: mdX, y: mdYFoot },
      { u: S.cU, amt: S.cAmt, x: cX, y: cYFoot },
      { u: S.aelU, amt: S.aelAmt, x: aelX, y: aelYFoot },
      { u: S.vU, amt: S.vAmt, x: vX, y: vYFoot },
      { u: S.hU, amt: S.hAmt, x: hX, y: hYFoot },
    ];
    let nearFoe = null, nearD = Infinity;
    for (const f of foes) {
      if (f.amt < 0.02) continue;
      const d = Math.abs(f.u - S.ou);
      if (d < nearD) { nearD = d; nearFoe = f; }
    }
    const oEye0 = oEyeAt("stand");
    const look = nearFoe || { x: oEye0.x, y: oEye0.y };

    let oPose = "stand", oReach = null;
    if (open) {
      oPose = openT >= 1 && openT < 9.9 ? "flee" : "stand";   /* runs in the air and on the ground */
    } else if (S.war <= 0) {
      oPose = "flee";
    } else if (S.fallBeat) {
      const fallFigs = [
        { x: mdX, y: mdYFoot, s: S.fallStrikes[0] },
        { x: cX, y: cYFoot, s: S.fallStrikes[1] },
        { x: aelX, y: aelYFoot, s: S.fallStrikes[2] },
        { x: vX, y: vYFoot, s: S.fallStrikes[3] },
        { x: hX, y: hYFoot, s: S.fallBeat && S.hAmt > 0.01 ? 0 : S.fallStrikes[4] },   /* he is on Obrokxus, so his beam is not the lunge target */
      ];
      let top = fallFigs[0];
      for (const f of fallFigs) if (f.s > top.s) top = f;
      if ((top.s > 0.3 || S.lashM > 0) && !(S.hAmt > 0.01 && S.fall >= 0.335 && S.fall < 0.88)) {   /* no lunge in the Hound's jaws: it snaps his neck 35 px in one frame */
        oPose = "lunge";
        oReach = S.lashM > 0 ? { x: mdX, y: mdYFoot } : { x: top.x, y: top.y };
      } else if (S.hAmt > 0.01 && S.fall >= 0.335 && S.fall < 0.80) oPose = "flee";   /* held by the Hound: he struggles, legs running */
      /* the lunge drawn: each strike (rex's ringFightAt, sin(22 fall + 1.9 k)^4) eases it in up to its peak and out after,
         q seconds from that peak; the reach goes to the nearest peak's figure and slides over SLIDE s between two */
      const D = G.BEATS[G.idxOf("fall")].dur, t = S.fall * D, RISE = 0.34, HOLD = 0.2, SLIDE = 0.22;
      const ws = [], score = [];
      oW = 0;
      for (let k = 0; k < 5; k++) {
        ws[k] = 0; score[k] = 9;
        if (k === 4 && S.hAmt > 0.01) continue;
        const a = S.fall * 22 + k * 1.9, d = a - Math.PI / 2;
        const q = (d - 2 * Math.PI * Math.round(d / (2 * Math.PI))) * D / 22;
        const w = smooth(clamp((q + RISE) / RISE, 0, 1)) * (1 - smooth(clamp((q - HOLD) / RISE, 0, 1)));
        if (w <= 0) continue;
        const env = S.fallStrikes[k] / Math.pow(Math.sin(a), 4);   /* the strike without its pulse */
        ws[k] = w * smooth(clamp((env - 0.1) / 0.3, 0, 1));
        score[k] = Math.abs(q) + 0.5 * (1 - ws[k]);
        oW = Math.max(oW, ws[k]);
      }
      const near = Math.min(...score);
      /* slid round his front hips, angle and length, so the legs swing across and never flip through the hip */
      const px = oxS + S.oFace * 0.36 * hO, py = oyFootO - 0.41 * hO;
      let sum = 0, ref = 0, da = 0, len = 0;
      for (let k = 0; k < 5; k++) {
        const c = ws[k] * smooth(clamp(1 - (score[k] - near) / SLIDE, 0, 1));
        if (c <= 0) continue;
        const ang = Math.atan2(fallFigs[k].y - py, fallFigs[k].x - px);
        if (!sum) ref = ang;
        sum += c; da += c * Math.atan2(Math.sin(ang - ref), Math.cos(ang - ref)); len += c * Math.hypot(fallFigs[k].x - px, fallFigs[k].y - py);
      }
      oReach = sum > 0 ? { x: px + Math.cos(ref + da / sum) * len / sum, y: py + Math.sin(ref + da / sum) * len / sum } : null;
      const lash = clamp(S.lashM * 4, 0, 1);
      if (lash > 0) {
        oReach = oReach ? { x: mix(oReach.x, mdX, lash), y: mix(oReach.y, mdYFoot, lash) } : { x: mdX, y: mdYFoot };
        oW = Math.max(oW, lash);
      }
      /* none in the Hound's jaws: out before he is caught, back in once free */
      if (S.hAmt > 0.01) oW = Math.min(oW, Math.max(1 - smooth(clamp((t - (0.335 * D - RISE)) / RISE, 0, 1)), smooth(clamp((t - 0.88 * D) / RISE, 0, 1))));
    }
    /* the gait drawn: landfall's, or in the Hound's jaws stand to struggle and back, eased EASE s at each end.
       Each phase is its standing clock plus the added rate summed from the start in closed form, so the legs never skip */
    let gait = open;
    if (S.fallBeat && S.hAmt > 0.01) {
      const D = G.BEATS[G.idxOf("fall")].dur, t = S.fall * D, EASE = 0.3;
      const up = t - 0.335 * D, down = t - (0.80 * D - EASE);
      const on = (s) => smooth(clamp(s / EASE, 0, 1));
      /* seconds of full struggle so far: the integral of on(), smooth's being x^3 - x^4/2 */
      const sum = (s) => { const x = clamp(s / EASE, 0, 1); return EASE * x * x * x * (1 - x / 2) + Math.max(0, s - EASE); };
      const held = sum(up) - sum(down);
      gait = { run: on(up) - on(down), legPhase: 2.4 * G.t + (10 - 2.4) * held, wavePhase: 2 * G.t + (9 - 2) * held };
    }
    /* heals: the struck one (not at the lash) is healed from the lunge's start; she reels 0.4 s, the wrap climbs, a glow lingers */
    HX[0] = mdX; HY[0] = mdYFoot; HH[0] = hMd; HX[1] = cX; HY[1] = cYFoot; HH[1] = hC;
    HX[2] = aelX; HY[2] = aelYFoot; HH[2] = hAel; HX[3] = vX; HY[3] = vYFoot; HH[3] = hV; HX[4] = hX; HY[4] = hYFoot; HH[4] = hH;
    if (!S.fallBeat || S.fall < 0.1 || G.t < healT0 || S.fall < fallWas) {   /* none before the first lunge; a jump back drops the running ones */
      healWho = lungeWas = -1;
      for (const e of OUT) e.k = -1;
    }
    fallWas = S.fallBeat ? S.fall : 0;
    let lungeNow = -1;
    if (S.fallBeat && oPose === "lunge" && S.lashM <= 0 && S.fall < 0.72 && S.fall > 0.1) {
      const kN = S.hAmt > 0.01 ? 4 : 5;   /* as fallFigs: the lunge never targets the Hound, so he is not the one healed */
      for (let k = 0; k < kN; k++) if (S.fallStrikes[k] > 0.3 && (lungeNow < 0 || S.fallStrikes[k] > S.fallStrikes[lungeNow])) lungeNow = k;
    }
    if (lungeNow >= 0 && lungeNow !== lungeWas) {
      if (healWho >= 0 && G.t - healT0 < 2.0) {
        /* a free slot, else the longest replaced */
        let e = OUT[0];
        for (const o of OUT) if (e.k >= 0 && (o.k < 0 || o.out < e.out)) e = o;
        e.k = healWho; e.t0 = healT0; e.out = G.t;
      }
      healWho = lungeNow; healT0 = G.t;
    }
    lungeWas = lungeNow;
    const healQ = healWho >= 0 ? G.t - healT0 : 99;
    const lashQ = lashHeal ? G.t - lashT0 : 99;
    for (let k = 0; k < 5; k++) RL[k] = k === healWho && healQ < 0.4 ? Math.sin(Math.PI * healQ / 0.4) : 0;
    for (let k = 0; k < 5; k++) TL[k] = k === healWho && healQ < 0.9 ? Math.sin(Math.PI * healQ / 0.9) : 0;   /* the hit tint: 0.9 s, so alpha moves under 0.03 a frame */
    HD.sa = HD.wa = HD.ga = HD.n = 0; HD.fo = 1;
    for (const e of OUT) {
      if (e.k < 0) continue;
      if (!S.fallBeat || G.t < e.out || outFade(e) <= 0) { e.k = -1; continue; }
      const q = G.t - e.t0;
      if (q < 0.4) RL[e.k] = Math.max(RL[e.k], Math.sin(Math.PI * q / 0.4));
      if (q < 0.9) TL[e.k] = Math.max(TL[e.k], Math.sin(Math.PI * q / 0.9));
      HD.n++; HD.fo = Math.min(HD.fo, outFade(e));
    }
    const healCast = S.fallBeat && ((healWho >= 0 && healQ > 0.05 && healQ < 0.9) || (lashQ > 0 && lashQ < 1.0));
    const oEye = oEyeAt(oKind === "centihorse" ? oPose : "stand");
    let oEyeX = oEye.x, oEyeY = oEye.y;

    /* The Hound's attack (owner 12-17/12-22), in fractions of S.fall (the beat is 8.6 s): floats to the launch spot 0-0.20, gathers, flies in west 0.285-0.335, ploughs him west and slams 0.335-0.385,
       then hauls him east in tugs between shaking holds, kill shake 0.715, let go 0.80, one bound home side 0.812-0.868, landed and stood by 0.925 (Obrokxus 0.92).
       Obrokxus is only moved, rotated round his body (drawO) and mirrored by his facing; the warlocks' beams follow his moved eye. */
    const hdF = S.fallBeat && S.hAmt > 0.01 ? S.fall : -1;
    let oMove = null, hdPose = null, drawChips = null, hdShake = 0;
    window.GenSaga.houndDbg = null;
    if (hdF >= 0) {
      const ease = (v) => v * v * (3 - 2 * v), c01 = (v) => clamp(v, 0, 1);
      const seg = (f, a, b) => c01((f - a) / (b - a));
      const key = (f, ks) => {
        let i = 1;
        while (i < ks.length - 1 && f > ks[i][0]) i++;
        return mix(ks[i - 1][1], ks[i][1], ease(seg(f, ks[i - 1][0], ks[i][0])));
      };
      const rad = Math.PI / 180;
      /* from 0.20 he faces east, head-on to the Hound; his eye is re-read for that face */
      if (hdF >= 0.20 && hdF < 0.92) {
        S.oFace = 1;
        const e0 = oEyeAt(oKind === "centihorse" ? oPose : "stand"); oEyeX = e0.x; oEyeY = e0.y;
      }
      const hf = -1;   /* the Hound's face */
      /* his size and neck are those of the form he is caught in, on one fixed eye pose: a change of form, face or pose never moves what is already past */
      const hP = hOf(S.oFrom), footP = oFootOf(hP);
      const cx0 = oxS, cy0 = footP - 0.45 * hP, pinX = sx(S.ouPin);
      const mouthOf = (pose, sh) => F.houndMouth(0, 0, hH, hf, pose, 0, sh);
      const e1 = F.obrokEye(S.oFrom, oxS, footP, hP, { face: 1, pose: "stand", speed: oSpeed });
      const nk0x = e1.x - cx0 - 0.15 * hP, nk0y = e1.y - cy0 + 0.04 * hP;
      const nkLx = nk0x, nkLy = nk0y;
      const GONE0 = 3.4;   /* the cloak's distance for the float to the launch spot, hH */

      const HOLDS = [[0.385, 0.41, 5.5], [0.455, 0.49, 4.5], [0.52, 0.555, 6.5], [0.60, 0.64, 5], [0.675, 0.715, 6], [0.755, 0.80, 5]];
      /* each later hold he yanks Obrokxus back (hH, + = hauled, screen +x) and is dragged forward again; PEAK: where in the hold */
      const YANK = [0, 0.30, 0.26, 0.30, 0.26, 0.28], PEAK = [0.45, 0.45, 0.60, 0.45, 0.60, 0.40];
      const yankK = (f) => {
        const i = HOLDS.findIndex((h) => f >= h[0] && f < h[1]);
        if (i < 0 || !YANK[i]) return 0;
        const v = seg(f, HOLDS[i][0], HOLDS[i][1]), p = PEAK[i];
        return v < p ? ease(v / p) : 1 - ease((v - p) / (1 - p));
      };
      const yankAt = (f) => { const i = HOLDS.findIndex((h) => f >= h[0] && f < h[1]); return i < 0 ? 0 : YANK[i] * yankK(f); };
      /* the bite wave: in each hold BITES[i] bites, a slow wrench, a held beat, a quick snap back past rest */
      const BITES = [1, 2, 2, 2, 2, 2];
      const gnawAt = (f) => {
        if (f >= 0.715 && f < 0.755) return 0;
        const i = HOLDS.findIndex((h) => f >= h[0] && f < h[1]);
        if (i < 0) return 0;
        const u = (seg(f, HOLDS[i][0], HOLDS[i][1]) * BITES[i]) % 1;
        if (u < 0.55) return ease(u / 0.55);
        if (u < 0.65) return 1;
        return u < 0.85 ? mix(1, -0.5, ease((u - 0.65) / 0.2)) : mix(-0.5, 0, ease((u - 0.85) / 0.15));
      };
      /* after he lets go: paws leave, forepaws touch, hind paws down, deepest, stood */
      const T1 = 0.812, T2 = 0.868, T3 = 0.890, T4 = 0.896, T5 = 0.925;
      const shakeAt = (f) => {
        if (f >= T5) return 0.5 * Math.sin(Math.PI * seg(f, T5, 0.99)) ** 2 - 0.08 * brAt(f);   /* one look up */
        if (f >= 0.715 && f < 0.755) return Math.sin(2 * Math.PI * seg(f, 0.715, 0.755));
        return -0.55 * gnawAt(f);
      };
      /* his breath once he has landed */
      const brAt = (f) => Math.sin(2 * Math.PI * (f - T5) * 8.6 / 0.85) * ease(seg(f, 0.915, 0.932)) * (1 - ease(seg(f, 0.975, 1)));
      /* a haul: there fast, 12% past, settles */
      const tug = (u) => u < 0.7 ? 1.12 * (1 - Math.pow(1 - u / 0.7, 3)) : 1.12 - 0.12 * ease((u - 0.7) / 0.3);
      const hop = (u) => u < 0.65 ? Math.sin(u / 0.65 * Math.PI / 2) : 1 - Math.pow((u - 0.65) / 0.35, 2);
      const jerk = (f, a, b) => key(seg(f, a, b), [[0, 30], [0.3, 14], [0.7, 36], [1, 30]]) - 30;
      /* the flight: from the launch spot (rocked back) to the hit, a short run-up then one speed */
      const lx = pinX + 0.39 * G.W, rockX = lx + 0.02 * G.W;
      const hitM = mouthOf("bite", 0), hitX = pinX + nk0x - hitM.x, ACC = 0.3;
      const flyP = (u) => (u < ACC ? u * u / (2 * ACC) : u - ACC / 2) / (1 - ACC / 2);
      const ploughN = (rockX - hitX) / (1 - ACC / 2) / (0.070 * G.W);   /* starts at the flight's end speed */

      /* Obrokxus: x in G.W from pinX, how far he is down (0 his hover, 1 the ground), lift in hO, rot, shake */
      const pathAt = (f) => {
        const u = seg(f, 0.335, 0.385), sh = shakeAt(f);
        const x = -0.070 * (1 - Math.pow(1 - u, ploughN))
          + 0.110 * tug(seg(f, 0.41, 0.455)) - 0.045 * tug(seg(f, 0.49, 0.52))
          + 0.080 * tug(seg(f, 0.555, 0.60)) + 0.030 * tug(seg(f, 0.64, 0.675))
          + yankAt(f) * hH / G.W;
        const down = Math.pow(c01(u / 0.45), 2);
        const lift = 0.08 * Math.sin(Math.PI * seg(u, 0.45, 0.8))
          + 0.10 * hop(seg(f, 0.555, 0.60)) + 0.12 * hop(seg(f, 0.715, 0.755));
        const kill = f >= 0.715 && f < 0.755;
        const deg = key(u, [[0, 0], [0.45, 42], [1, 30]])
          + jerk(f, 0.41, 0.455) + jerk(f, 0.555, 0.60) + jerk(f, 0.64, 0.675) + (kill ? 13 : 8) * sh;
        return { x, down, lift, rot: deg * rad, shake: sh };
      };
      /* his belly (centihorse, facing east): the underside of each body segment, from the centre in hP; the legs fold (land) */
      const LOW = Array.from({ length: 9 }, (_, i) => [0.42 - 0.145 * i, 0.03 + (0.13 - 0.008 * i)]);
      const oAt = (f, still) => {
        if (f >= 0.80) {
          const a = oAt(0.7999, still), r = ease(seg(f, 0.80, 0.92));
          return { tx: mix(a.tx, cx0, r), ty: mix(a.ty, cy0, r), rr: mix(a.rr, 0, r) };
        }
        if (f < 0.335) return { tx: mix(cx0, pinX, ease(seg(f, 0.285, 0.335))), ty: cy0, rr: 0 };
        const p = pathAt(f), tx = pinX + p.x * G.W;
        const o = { tx, ty: mix(cy0, Math.max(cy0, GenMain.surfY(tx) - 0.30 * hP), p.down), rr: p.rot };
        /* pinned or hauled, the lowest point of the rotated belly rests on the surface; tosses lift from there */
        o.ty -= Math.max(0, ...LOW.map(([x, y]) => { const q = movedBy(o, x * hP, y * hP); return q.y - GenMain.surfY(q.x); })) + p.lift * hP;
        /* his neck is never lower than the Hound's mouth can reach with its feet on the ground */
        const nk = still ? movedBy(o, nk0x, nk0y) : movedBy(o, nkLx, nkLy);
        o.ty -= Math.max(0, nk.y + 0.32 * hH - GenMain.surfY(nk.x));
        return o;
      };
      const movedBy = (o, x, y) => ({ x: o.tx + x * Math.cos(o.rr) - y * Math.sin(o.rr), y: o.ty + x * Math.sin(o.rr) + y * Math.cos(o.rr) });
      const nkAt = (f) => movedBy(oAt(f), nkLx, nkLy);

      /* cloth: each tug is led by a 0.08 s gather */
      const pre = 0.08 / 8.6;
      const BEND = [[0, 0], [0.20, 0], [0.285, -1], [0.31, 1], [0.335, 1], [0.35, -0.6], [0.385, -0.3], [0.395, -0.5],
        [0.41 - pre, -0.5], [0.41, -0.8], [0.437, 0.9], [0.455, -0.5], [0.49, -0.5], [0.505, 1], [0.52, -0.5],
        [0.555 - pre, -0.5], [0.555, -0.8], [0.582, 0.9], [0.60, -0.5], [0.64 - pre, -0.5], [0.64, -0.8], [0.661, 0.7], [0.675, -0.5],
        [0.715, -0.5], [0.725, 0.8], [0.745, -0.8], [0.755, -0.5], [0.80, -0.5], [0.812, -0.9], [0.826, 0.9], [0.846, -0.5], [0.868, 0.5], [0.898, -0.9], [0.925, 0.25], [0.95, 0], [1, 0]];

      /* held: the hind soles are solved onto the ground, the mouth staying on the neck; his spine bends to reach them */
      const BRACE = { body: -0.10, back: -0.05, loin: 0.20, fore: 0.30, foreD: [0.53, 0.02], foreFarD: [0.74, 0.07], hind: -0.35, hindD: [0, 0.04], tail: 0.5 };
      /* hauling: down on his haunches, feet planted */
      const SIT = { ...BRACE, back: 0.10, loin: 0.50, hindD: [0, 0.12], foreD: [0.58, 0.03], foreFarD: [0.79, 0.08], tail: 0.8 };
      const braced = (q) => {
        const cloak = Math.min(0.2, -0.7 * q.body);
        return { ...q, hindFar: q.hind, hindFarD: q.hindD, cloak, cloakD: [0, 0.25 * cloak] };
      };
      /* each tug: crouch, spring back, haunches heaved up, landed squat, then the brace again early in the next hold */
      const SQUAT = { body: 0.00, back: -0.20, loin: 0.30, fore: 0.15, foreD: [0.45, 0], foreFarD: [0.66, 0.05], hind: 0.15, hindD: [0, 0.12], tail: 0.7 };
      const DRIVE = { body: -0.20, back: 0.15, loin: -0.35, fore: 0.35, foreD: [0.55, 0.03], foreFarD: [0.76, 0.08], hind: -0.6, hindD: [0, 0], tail: -0.7 };
      const LAND = { ...SQUAT, body: 0, back: -0.15, loin: 0.45, tail: 0.6 };
      const HEAVE = { ...F.houndMix(DRIVE, LAND, 0.5), body: -0.03, back: 0.05, loin: -0.50, hindD: [0, 0] };
      const ACT = [[0, BRACE]];
      for (const [a, b, d] of [[0.41, 0.455, 0.49], [0.555, 0.60, 0.64], [0.64, 0.675, 0.715]])
        ACT.push([a - 2 * pre, BRACE], [a, SQUAT], [mix(a, b, 0.35), DRIVE], [mix(a, b, 0.55), a < 0.6 ? HEAVE : { ...HEAVE, body: -0.10 }], [mix(a, b, 0.8), LAND], [mix(b, d, 0.3), BRACE]);
      ACT.push([0.715, BRACE], [0.735, DRIVE], [0.755, BRACE], [1, BRACE]);
      const actAt = (f) => {
        let i = 1;
        while (i < ACT.length - 1 && f > ACT[i][0]) i++;
        return F.houndMix(ACT[i - 1][1], ACT[i][1], ease(seg(f, ACT[i - 1][0], ACT[i][0])));
      };
      /* the move runs head to tail (back, loin, tail each later); he works at the bite in the shakes; one forepaw rakes in each hold, near then far */
      const poseAt = (f) => {
        const a = { ...actAt(f), back: actAt(f - 0.025 / 8.6).back, loin: actAt(f - 0.05 / 8.6).loin, tail: 0 };
        const q = F.houndMix(a, SIT, yankK(f));
        for (const [k, lag] of [["back", 0.025 / 8.6], ["loin", 0.05 / 8.6]]) q[k] = mix(a[k], SIT[k], yankK(f - lag));
        /* the heavy tail follows over 0.35 s, never flips: its whole angle is averaged, with what the figure adds for the bend */
        const bent = (g) => { const b = bendAt(g); return 0.35 * Math.max(0, -b) - 0.30 * Math.max(0, b); };
        q.tail = -bent(f);
        for (let i = 0; i < 8; i++) { const g = f - pre - i * 0.05 / 8.6; q.tail += (mix(actAt(g).tail, SIT.tail, yankK(g)) + bent(g)) / 8; }
        if (f >= 0.715 && f < 0.755) {
          q.loin += 0.10 * 1.5 * shakeAt(f - 0.04 / 8.6);
          q.back -= 0.06 * 1.5 * shakeAt(f - 0.02 / 8.6);
        } else {
          q.back += 0.12 * gnawAt(f - 0.03 / 8.6);
          q.loin += 0.18 * gnawAt(f - 0.06 / 8.6);
          q.tail += 0.4 * gnawAt(f - 0.11 / 8.6);
        }
        const i = HOLDS.findIndex((h) => f >= h[0] && f < h[1]);
        if (i >= 0) {
          const k = i % 2 ? "foreFarD" : "foreD";
          q[k] = [q[k][0] - 0.20 * Math.sin(Math.PI * seg(f, HOLDS[i][0], HOLDS[i][1])), q[k][1]];
        }
        return q;
      };
      /* the spine's cloth, a beat after the bite */
      const bendAt = (f) => key(f, BEND) + 0.35 * gnawAt(f - 0.09 / 8.6) - 0.30 * brAt(f);
      /* fixed: the spot each hind sole is pinned to; without it, the ground under where the sole falls */
      let solves = 0;
      const solve = (f, sh, fixed, q0) => {
        solves++;
        const nk = !fixed ? movedBy(oAt(f, true), nk0x, nk0y) : nkAt(f), bend = bendAt(f);
        const m = mouthOf(q0, sh), p = { x: nk.x - m.x, y: nk.y - m.y };
        const sole = (pose, limb) => F.houndSole(p.x, p.y, hH, hf, pose, 0, bend, limb);
        const reach = (pose, limb) => F.houndReach(p.x, p.y, hH, hf, pose, 0, bend, limb, fixed[limb].x, fixed[limb].y);
        /* more neck lowers his rear */
        let lo = -0.5, hi = 0.5;
        for (let i = 0; i < 16; i++) {
          const neck = (lo + hi) / 2, pose = { ...q0, neck };
          let more;
          if (fixed) more = reach(pose, "hind").gap > 0;
          else { const q = sole(pose, "hind"); more = q.y < GenMain.surfY(q.x); }
          if (more) lo = neck; else hi = neck;
        }
        let pose = { ...q0, neck: (lo + hi) / 2 };
        if (!fixed) {
          const spot = {};
          for (const limb of ["hind", "hindFar"]) { const x = sole(pose, limb).x; spot[limb] = { x, y: GenMain.surfY(x) }; }
          return { pose, spot };
        }
        for (const limb of ["hind", "hindFar"]) pose = reach(pose, limb).pose;
        const plant = (limb, max) => {
          const r = F.houndPlant(p.x, p.y, hH, hf, pose, 0, bend, limb, fixed[limb].x, fixed[limb].y, max);
          pose = r.pose;
          return r.slip;
        };
        /* the near plant only takes up what the bisection left; the far leg may slide at its hip */
        /* in the air the far leg out of reach just hangs from the hip: angle only, no slide */
        const far = fixed.hindFar, air = far.y < GenMain.surfY(far.x) - 0.5;
        const slip = plant("hind", 0.001), slipFar = air && reach(pose, "hindFar").gap > 0 ? 0 : plant("hindFar", 0.12);
        return { pose, tx: fixed.hind.x, slip, slipFar };
      };
      /* the spots and the runs below are pure in the layout: solved once, kept until it changes */
      const lay = [G.W, G.H, S.ouPin, pinX, GenMain.surfY(pinX)].join();
      if (hdKept.lay !== lay) hdKept = { lay, spots: new Map(), runs: new Map() };
      const { spots, runs } = hdKept;
      /* in a hold and through the kill shake his feet stay where they stand at its end (read off the fixed eye pose, so the spot never moves with his eye) */
      const spotAt = (f) => {
        if (!spots.has(f)) spots.set(f, solve(f, 0, null, braced(BRACE)).spot);
        return spots.get(f);
      };
      /* the soles as he hangs in the bite, where they leave from */
      const biteFeet = () => {
        const f = 0.3575, nk = nkAt(f), m = mouthOf("bite", shakeAt(f)), bend = bendAt(f);
        const sole = (limb) => F.houndSole(nk.x - m.x, nk.y - m.y, hH, hf, "bite", 0, bend, limb);
        return { hind: sole("hind"), hindFar: sole("hindFar") };
      };
      /* in a tug each sole leaves the ground and lands on the next hold's spot; in the wrench it slides there with him */
      const feetAt = (f) => {
        if (f >= 0.715 && f < 0.755) return spotAt(0.755);
        const i = HOLDS.findLastIndex((h) => f >= h[0]);
        const b = i < 0 ? 0.3575 : HOLDS[i][1];
        if (i >= 0 && f < b) return spotAt(b);
        const s0 = i < 0 ? biteFeet() : spotAt(b), s1 = spotAt(HOLDS[i + 1][1]), u = seg(f, b, HOLDS[i + 1][0]);
        const to = (limb, land) => {
          const p0 = s0[limb], p1 = s1[limb];
          if (i === 1) { const x = mix(p0.x, p1.x, tug(u)); return { x, y: GenMain.surfY(x) }; }
          const lift = Math.min(0.32, 0.16 * Math.hypot(p1.x - p0.x, p1.y - p0.y) / hH) * hH;
          return arc(p0.x, p0.y, p1.x, p1.y, ease(seg(u, 0, land)), lift);
        };
        return { hind: to("hind", i < 0 ? 1 : 0.45), hindFar: to("hindFar", i < 0 ? 1 : 0.50) };
      };
      /* he first hangs in the bite, then eases into the brace as his feet come down */
      const heldAt = (f) => {
        if (f < 0.3575) return { pose: "bite", slip: 0, slipFar: 0 };
        let q = braced(poseAt(f));
        if (f < 0.385) q = F.houndMix("bite", q, ease(seg(f, 0.3575, 0.385)));
        return solve(f, shakeAt(f), feetAt(f), q);
      };

      const arc = (x0, y0, x1, y1, p, lift) => ({ x: mix(x0, x1, p), y: mix(y0, y1, p) - lift * 4 * p * (1 - p) });
      const aimOf = (fn, u) => {
        const a = fn(c01(u - 0.01)), b = fn(c01(u + 0.01));
        return clamp(Math.atan2(-(b.y - a.y), Math.abs(b.x - a.x) + 1e-6), -0.45, 0.45);
      };
      /* he hovers level with the hit before the flight */
      const hitY = movedBy(oAt(0.335), nk0x, nk0y).y - hitM.y;
      const y0 = Math.min(hitY - 0.35 * hH, GenMain.surfY(lx));
      /* after he lets go: one bound from where he hung to his ground spot E, forepaws first at L; the far fore D is spelled out so houndMix never lerps it from zero */
      const E = { x: sx(S.hGU), y: S.hGY }, L = { x: E.x - hf * 0.22 * hH, y: E.y };
      const TUCK = { back: -0.25, loin: 0.45, fore: -0.10, foreD: [-0.10, 0.04], foreFarD: [-0.02, 0.02], hind: 0.35, hindD: [0.10, 0.02], tail: 0.6, cloak: -0.10, cloakD: [0, 0.06] };
      const GATHER = { ...F.houndMix("coil", "coil", 0), body: 0.10, back: -0.18, loin: 0.30 };   /* the rear sinks, the tilt runs one way into the push */
      const REACH = { back: 0.10, loin: -0.15, fore: 0.38, foreD: [0.10, 0], foreFarD: [0.10, 0], hind: 0.15, tail: -0.3, cloak: -0.10, cloakD: [0, 0.10], nape: 1 };
      const HINDS = ["hind", "hindFar"], FORES = ["fore", "foreFar"];
      const restSole = (limb) => F.houndSole(E.x, E.y, hH, hf, null, 0, 0, limb);
      /* the pose with those soles on their spots */
      const planted = (x, y, pose, aim, bend, limbs, spotOf) => {
        for (const limb of limbs) {
          const s = spotOf(limb);
          if (limb.startsWith("hind")) pose = F.houndReach(x, y, hH, hf, pose, aim, bend, limb, s.x, s.y).pose;
          pose = F.houndPlant(x, y, hH, hf, pose, aim, bend, limb, s.x, s.y, Infinity).pose;
        }
        return pose;
      };
      let q0 = null;   /* where he lets go */
      const boundAt = (f) => {
        q0 = q0 || houndAt(0.7999);
        const bend = bendAt(f), kicked = (limb) => F.houndSole(q0.x, q0.y, hH, hf, q0.pose, q0.aim, bendAt(0.7999), limb);
        if (f < T1) {
          const pose = F.houndMix(q0.pose, GATHER, ease(seg(f, 0.80, T1)));
          return { x: q0.x, y: q0.y, aim: q0.aim, pose: planted(q0.x, q0.y, pose, q0.aim, bend, HINDS, kicked) };
        }
        const lift = Math.min(0.6, 0.2 * Math.abs(L.x - q0.x) / hH) * hH;
        const P = (v) => arc(q0.x, q0.y, L.x, L.y, v, lift);
        if (f < T2) {
          const a = seg(f, T1, T2), { x, y } = P(a), aim = aimOf(P, a) * ease(seg(a, 0, 0.2));
          let pose = a < 0.22 ? F.houndMix(GATHER, "leap", ease(a / 0.22))
            : a < 0.60 ? F.houndMix("leap", TUCK, ease(seg(a, 0.22, 0.60))) : F.houndMix(TUCK, REACH, ease(seg(a, 0.60, 1)));
          const stay = 1 - ease(seg(a, 0, 0.12)), land = ease(seg(a, 0.7, 1));   /* the hind paws stay down as the body leaves: the kick */
          if (stay > 0) pose = F.houndMix(pose, planted(x, y, pose, aim, bend, HINDS, kicked), stay);
          if (land > 0) pose = F.houndMix(pose, planted(x, y, pose, aim, bend, FORES, restSole), land);
          /* no hind paw goes under the ground as he kicks off */
          for (const limb of HINDS) {
            const s = F.houndSole(x, y, hH, hf, pose, aim, bend, limb), top = GenMain.surfY(s.x);
            if (s.y > top) pose = F.houndPlant(x, y, hH, hf, pose, aim, bend, limb, s.x, top, Infinity).pose;
          }
          return { x, y, aim, pose };
        }
        const br = brAt(f);
        const u = seg(f, 0.905, 0.99), tl = 0.3 * Math.sin(3 * Math.PI * u) * (1 - u) ** 2;
        /* 1 deepest, a touch too tall, stood */
        const c = f < T4 ? 1 - (1 - seg(f, T2, 0.882)) ** 2 : key(f, [[T4, 1], [0.912, -0.25], [T5, 0.10], [0.945, 0]]);
        const ru = seg(f, 0.905, 0.955), rock = Math.sin(2 * Math.PI * ru) * (1 - ru) ** 2;
        const x = E.x - hf * hH * (0.22 * (1 - tug(seg(f, T2, 0.905))) + 0.08 * rock), y = E.y + 0.12 * hH * c;
        const aim = aimOf(P, 1) * (1 - ease(seg(f, 0.870, T4)));
        let pose = F.houndMix(REACH, { neck: 0.2 * c, back: -0.10 * c - 0.05 * br, loin: 0.25 * c + 0.04 * br, tail: tl + 0.12 * brAt(f - 0.006) * (1 - ease(seg(f, 0.975, 1))) }, ease(seg(f, T2, T4)));
        /* the cloak is still up when the body bottoms, down 0.25 s later */
        pose.cloak = key(f, [[T2, -0.10], [0.89, -0.14], [0.915, 0.04], [0.94, 0]]);
        pose.cloakD = [0, key(f, [[T2, 0.10], [0.89, 0.12], [0.915, -0.03], [0.94, 0]])];
        pose.nape = key(f, [[T2, 1], [0.89, 1], [0.915, 0]]);
        pose = planted(x, y, pose, aim, bend, FORES, restSole);
        const down = ease(seg(f, T2, T3));
        if (down > 0) pose = F.houndMix(pose, planted(x, y, pose, aim, bend, HINDS, restSole), down);
        return { x, y, aim, pose };
      };
      const houndAt = (f) => {
        let pose = "stand", aim = 0, px = hX, py = hYFoot, held = null;
        if (f < 0.20) {
          const r = ease(seg(f, 0, 0.20));
          px = mix(hX, lx, r); py = mix(hYFoot, y0, r);
        } else if (f < 0.285) {
          pose = F.houndMix("stand", "coil", ease(seg(f, 0.20, 0.22)));
          px = mix(lx, rockX, ease(seg(f, 0.20, 0.285))); py = y0;
        } else if (f < 0.335) {
          const u = seg(f, 0.285, 0.335);
          const P = (v) => ({ x: mix(rockX, hitX, flyP(v)), y: mix(y0, hitY, v * v) });
          const q = P(u);
          px = q.x; py = q.y;
          aim = aimOf(P, u) * (1 - Math.pow(u, 4));
          pose = u < 0.15 ? F.houndMix("coil", "leap", ease(u / 0.15)) : u > 0.85 ? F.houndMix("leap", "bite", ease((u - 0.85) / 0.15)) : "leap";
        } else if (f < 0.80) {
          held = heldAt(f);
          pose = held.pose;
          const nk = nkAt(f), m = mouthOf(pose, shakeAt(f));
          px = nk.x - m.x; py = nk.y - m.y;
        } else return boundAt(f);
        /* feet never under the ground; held, the solve places them */
        return { x: px, y: held ? py : Math.min(py, GenMain.surfY(px)), pose, aim, tx: held && held.tx, slip: held && held.slip, slipFar: held && held.slipFar };
      };

      const o = oAt(hdF);
      if (hdF >= 0.285 && hdF < 0.92) oMove = { tx: o.tx, ty: o.ty, rr: o.rr, cx0, cy0 };
      if (oMove) { const e = movedBy(o, oEyeX - cx0, oEyeY - cy0); oEyeX = e.x; oEyeY = e.y; }

      const h = houndAt(hdF), bend = bendAt(hdF), shake = shakeAt(hdF), shakeLag = shakeAt(hdF - 0.09 / 8.6), shakeLag2 = shakeAt(hdF - 0.18 / 8.6);
      /* for the cloak: speed along his facing (hH/s) and distance flown (hH, counted at 3 hH/s at most), both off the path, never the camera */
      const d = 1 / 240 / 8.6;
      let vx = hf * (houndAt(hdF + d).x - houndAt(Math.max(0, hdF - d)).x) / ((hdF + d - Math.max(0, hdF - d)) * 8.6) / hH;
      /* from the let-go on, his speed over the last 0.10 s: the cloak trails the landing */
      if (hdF >= 0.80) vx = mix(vx, hf * (h.x - houndAt(hdF - 0.10 / 8.6).x) / 0.10 / hH, ease(seg(hdF, 0.80, T1)));
      let gone = GONE0 * seg(hdF, 0, 0.20);
      for (const [a, b] of [[0.20, 0.285], [0.285, 0.335], [0.335, 0.385], [0.41, 0.455], [0.49, 0.52], [0.555, 0.60], [0.64, 0.675]]) {
        if (hdF <= a) break;
        if (!runs.has(a)) runs.set(a, Math.min(Math.abs(houndAt(b - 1e-4).x - houndAt(a).x) / hH, 3 * (b - a) * 8.6));
        gone += runs.get(a) * seg(hdF, a, b);
      }
      /* over the release it runs on to a whole number of cloak cycles (0.14 per hH), so nothing jumps when the path ends */
      if (hdF > 0.80) gone = mix(gone, Math.ceil(0.14 * gone) / 0.14, ease(seg(hdF, 0.80, 0.94)));
      /* the rear strip's tip is left where the body was 0.10 s ago: its tilt then less its tilt now */
      const hl = houndAt(Math.max(0, hdF - 0.10 / 8.6));
      const ang = q => { const o = F.houndMix(q.pose, q.pose, 0); return (o.body || 0) + (o.cloak || 0) + (q.aim || 0); }, whip = ang(hl) - ang(h);
      hdPose = { x: h.x, y: h.y, face: hf, pose: h.pose, aim: h.aim, front: hdF >= 0.20, vx, gone, bend, shake, shakeLag, whip, shakeLag2, idle: ease(seg(hdF, 0.895, 0.935)) + 1 - ease(seg(hdF, 0, 0.03)) };
      if (hdF < 0.20 && S.air > 0) {   /* afloat he gallops on the air */
        const g = F.houndGait(h.x, h.y, hH, hf, 2.2 * G.t, S.air * (1 - ease(seg(hdF, 0.12, 0.20))));   /* still again before he turns to the attack */
        Object.assign(hdPose, { y: g.y, pose: g.pose, bend: g.bend });
      }
      const hang = ease(seg(hdF, 0.07, 0.13)) * (1 - ease(seg(hdF, 0.25, 0.285)));
      if (hang > 0) {   /* the hang breathes: head, legs, tail and coat drift, each a beat after the last; drawn only, the path is untouched */
        const q = F.houndMix(hdPose.pose, hdPose.pose, 0), w = (lag) => hang * Math.sin(2 * Math.PI * (hdF * 8.6 - lag) / 1.6);
        const drift = (k, x, y) => { q[k] = [(q[k] ? q[k][0] : 0) + x, (q[k] ? q[k][1] : 0) + y]; };
        q.neck = (q.neck || 0) + 0.16 * w(0);
        q.tail = (q.tail || 0) + 0.45 * w(0.45);
        q.cloak = (q.cloak || 0) + 0.05 * w(0.6);
        drift("foreD", 0.09 * w(0.15), 0.055 * w(0.4));
        drift("foreFarD", 0.09 * w(0.55), 0.055 * w(0.8));
        drift("hindD", 0.07 * w(0.3), 0.10 * w(0.55));
        drift("hindFarD", 0.07 * w(0.7), 0.10 * w(0.95));
        hdPose.pose = q;
      }
      if (hdPose) { HX[4] = hdPose.x; HY[4] = hdPose.y; }
      Object.assign(foes[6], { x: hdPose.x, y: hdPose.y });   /* looked at where he is drawn */
      {
        const nk = movedBy(o, nkLx, nkLy), m = F.houndMouth(h.x, h.y, hH, hf, h.pose, h.aim, shake);
        const sole = F.houndSole(h.x, h.y, hH, hf, h.pose, h.aim, bend, "hind");
        window.GenSaga.houndDbg = { gnd: GenMain.surfY(sole.x), tx: h.tx, slip: h.slip, slipFar: h.slipFar, neck: h.pose.neck || 0, solves, f: hdF, hx: h.x, hy: h.y, ox: o.tx, oy: o.ty, rr: o.rr, nkx: nk.x, nky: nk.y, mx: m.x, my: m.y, bend, shake, vx, gone, gnaw: gnawAt(hdF), fore: F.houndSole(h.x, h.y, hH, hf, h.pose, h.aim, bend, "fore"), foreFar: F.houndSole(h.x, h.y, hH, hf, h.pose, h.aim, bend, "foreFar"), whip, tilt: ang(h), br: brAt(hdF) };
      }
      /* while he is held the other four face wherever he is dragged; almost straight below, they keep the last side */
      if (hdF >= 0.335 && hdF < 0.80) {
        const side = (wx, own) => {
          for (let f = hdF; f >= 0.2; f -= 1 / 480) {
            const dx = oAt(f).tx - wx;
            if (Math.abs(dx) >= 0.03 * G.W) return Math.sign(dx);
          }
          return own;
        };
        S.aelFace = side(aelX, S.aelFace);
      }
      /* screen kicks: (start, size), each gone in 0.03 */
      for (const [t0, amp] of [[0.335, 0.8], [0.365, 1.0], [0.41, 0.5], [0.60, 0.7], [0.755, 0.8]])
        if (hdF >= t0 && hdF < t0 + 0.03) hdShake = Math.max(hdShake, amp * (1 - seg(hdF, t0, t0 + 0.03)));

      /* flat chips: a burst is (id, start fraction, origin, colours, count); every chip is a hash of the two indices */
      const FLESH = ["#4a070b", "#6e0a10", "#2a0407", "#14080a"], DIRT = ["#1a222a", "#10161b", "#3a1a1e", "#24100f"];
      const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
      const onGround = (x) => ({ x, y: GenMain.surfY(x) });
      const rearAt = (f) => onGround(movedBy(oAt(f), -0.6 * hO, 0.45 * hO).x);   /* the ground under his dragged tail end */
      const bursts = [];
      let nBursts = 0;
      const add = (t0, at, col, n) => {   /* the origin is solved only while the burst shows */
        const id = ++nBursts, age = (hdF - t0) * 8.6;
        if (age < 0 || age > 0.5) return;
        const p = at();
        bursts.push({ id, t0, x: p.x, y: p.y, col, n });
      };
      add(0.28, () => houndAt(0.28), DIRT, 8);
      add(0.335, () => nkAt(0.335), FLESH, 8);
      for (const t0 of [0.335, 0.35, 0.365]) add(t0, () => rearAt(t0), DIRT, 10);
      for (const t0 of [0.41, 0.555, 0.64]) { add(t0, () => rearAt(t0), DIRT, 9); add(t0, () => houndAt(t0), DIRT, 7); }
      add(0.49, () => houndAt(0.49), DIRT, 9);
      for (const t0 of [0.60, 0.755]) add(t0, () => onGround(oAt(t0).tx), DIRT, 12);
      for (const t0 of [0.39, 0.465, 0.53, 0.61, 0.68, 0.765]) add(t0, () => nkAt(t0), FLESH, 4);   /* a little in each hold */
      window.GenSaga.houndDbg.solves = solves;   /* the bursts solve too */
      drawChips = () => {
        for (const b of bursts) {
          const age = (hdF - b.t0) * 8.6;
          const life = age / 0.5, al = S.hAmt * (life > 0.7 ? 1 - (life - 0.7) / 0.3 : 1);
          for (let i = 0; i < b.n; i++) {
            const r1 = hash(b.id, i), r2 = hash(b.id, i + 50), r3 = hash(b.id, i + 100), r4 = hash(b.id, i + 150);
            const ang = -Math.PI / 2 + (r1 - 0.5) * 2.2, sp = (2 + 3 * r2) * hH;
            const cxp = b.x + Math.cos(ang) * sp * age, cyp = Math.min(b.y + Math.sin(ang) * sp * age + 0.5 * 9 * hH * age * age, GenMain.surfY(b.x + Math.cos(ang) * sp * age));
            const sz = (0.02 + 0.02 * r3) * hH, rot = r4 * 6.283 + age * (r1 - 0.5) * 10;
            ctx.save();
            ctx.globalAlpha = al;
            ctx.translate(cxp, cyp); ctx.rotate(rot);
            ctx.beginPath(); ctx.moveTo(sz, 0); ctx.lineTo(-0.6 * sz, 0.8 * sz); ctx.lineTo(-0.6 * sz, -0.8 * sz); ctx.closePath();
            ctx.fillStyle = b.col[(i + b.id) % b.col.length]; ctx.fill();
            ctx.restore();
          }
        }
      };
    }

    /* his own aim, put into his unmoved frame: drawO moves him afterwards */
    const unMove = (p) => {
      if (!oMove) return p;
      const c = Math.cos(oMove.rr), s = Math.sin(oMove.rr), dx = p.x - oMove.tx, dy = p.y - oMove.ty;
      return { x: oMove.cx0 + dx * c + dy * s, y: oMove.cy0 - dx * s + dy * c };
    };
    const oLook = unMove(look);
    if (oReach) oReach = unMove(oReach);

    /* ---- the cast, back to front: Eldrin, the Hound, the warlocks,
       Almur, Maelu, Obrokxus */
    if (S.elAmt > 0.01) {
      F.drawMortal(ctx, sx(S.elU), S.elY, 0.09 * G.H, { a: S.elAmt, face: 1, walk: 6 * Math.PI * smooth(clamp((S.fifthL - 0.08) / 0.34, 0, 1)) });
    }

    const drawHd = () => {
      if (S.hAmt <= 0.01) return;
      if (hdPose) F.drawHound(ctx, hdPose.x, hdPose.y, hH, { a: S.hAmt, face: hdPose.face, pose: hdPose.pose, aim: hdPose.aim, vx: hdPose.vx, gone: hdPose.gone, bend: hdPose.bend, shake: hdPose.shake, shakeLag: hdPose.shakeLag, whip: hdPose.whip, shakeLag2: hdPose.shakeLag2, idle: hdPose.idle });
      else if (S.hGo > 0 || S.hWait) {   /* he lopes on the way home; before it he stands and crouches */
        const g = F.houndLope(hX, hYFoot, hH, S.hFace, S.hLopeX, S.hGo, S.hTrav, S.hCrouch);
        window.GenSaga.houndDbg = { lope: 1, p: g.p, go: S.hGo, x: hX, y: g.y, y0: hYFoot, h: hH, chk: g.chk };
        F.drawHound(ctx, hX, g.y, hH, { a: S.hAmt, face: S.hFace, pose: g.pose, bend: g.bend, vx: g.vx, gone: S.hGone, vy: g.vy, whip: g.whip, shake: g.shake, shakeLag: g.shakeLag, shakeLag2: g.shakeLag2, idle: 1 - S.hGo, lope: S.hGo });
      } else if (S.fifthL > 0 && S.fifthL < 1) {   /* born: a heap breaks the ground, head and shoulders rise, then the rump, a stretch, a shake, breathing */
        const born = (a, b) => clamp((S.fifthL - a) / (b - a), 0, 1), soft = t => t * t * (3 - 2 * t), L = S.fifthL;
        const a = Math.min(1, 8 * S.hAmt);   /* solid almost at once */
        /* keys 0.25 s apart from 6.50 s, Catmull-Rom */
        const u = clamp((L - 0.61905) / 0.0238095, 0, 11);
        const at = k => {
          const i = Math.floor(u), t = u - i;
          const [a, b, c, d] = [-1, 0, 1, 2].map(n => k[clamp(i + n, 0, 11)]);
          return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
        };
        const sink = at([1.10, 0.74, 0.57, 0.47, 0.41, 0.20, 0.25, -0.01, 0.04, 0.21, 0, 0]);   /* h, + down; he heaves up in two pushes */
        const tilt = at([0.30, 0.30, 0.30, 0.30, 0.32, 0.23, 0.26, 0.30, -0.03, -0.06, 0, 0]);   /* + drops the rear */
        const X = at([0, 0, 0, 0, 0, 0.04, 0.06, -0.14, 0, 0.20, 0, 0]);   /* h, + back */
        const K = at([-0.7, -0.7, -0.7, -0.7, -0.6, -0.3, 0.1, 0.25, 0, -0.35, 0, 0]);   /* head, shake units */
        const G = at([-0.7, -0.7, -0.7, -0.7, -0.7, -0.6, -0.5, -0.1, 0.15, 0.5, 0, 0]);   /* bend */
        /* 2.5 swings, dying away; each part takes it later, from head to tail */
        const wave = late => { const u = born(0.857 + late, 0.9285 + late); return Math.min(1, u / 0.12) * Math.sqrt(1 - u) * Math.sin(5 * Math.PI * u); };
        const u2 = born(0.945, 0.985);
        const env = soft(born(0.9285, 0.945)) * (1 - soft(born(0.9905, 1)));
        const br = env * Math.sin(2 * Math.PI * (L - 0.9905) / 0.0495), brT = env * Math.sin(2 * Math.PI * (L - 0.0076 - 0.9905) / 0.0495);   /* breath */
        const counter = wave(0), ride = sink - 0.055 * counter;   /* in the shake the shoulders drop as the rump bucks; the tilt holds the rear */
        const bx = hX - S.hFace * hH * X, y = hYFoot + hH * ride, bend = clamp(G + 0.25 * wave(0.0219) - 0.22 * br, -1, 1);
        const shake = 0.8 * wave(0) + K - 0.07 * br, shakeLag = 0.8 * wave(0.0086) + K - 0.07 * br, shakeLag2 = 0.8 * wave(0.0172) + K - 0.07 * br;
        const tail = 0.9 * wave(0.0219) + 0.3 * Math.sin(3 * Math.PI * u2) * (1 - u2) ** 2 + 0.12 * brT;
        const pose0 = { body: tilt + 0.04 * counter, back: 0.15 * wave(0.0067) - 0.03 * br, loin: 0.6 * Math.max(0, -G) - 0.15 * wave(0.0133), fore: 2 * X, tail };
        let pose = pose0;
        const under = {};
        for (const limb of ["fore", "foreFar", "hind", "hindFar"]) {
          const spot = F.houndSole(hX, hYFoot, hH, S.hFace, null, 0, 0, limb);
          const nat = F.houndSole(bx, y, hH, S.hFace, pose0, 0, bend, limb), ty = Math.max(spot.y, nat.y - 0.20 * hH);   /* a paw comes straight up under the ground at its spot */
          under[limb] = ty - spot.y;
          if (limb.startsWith("hind")) pose = F.houndReach(bx, y, hH, S.hFace, pose, 0, bend, limb, spot.x, ty).pose;
          pose = F.houndPlant(bx, y, hH, S.hFace, pose, 0, bend, limb, spot.x, ty, Infinity).pose;   /* slid by what its length misses, as in the lope */
        }
        const cut = hH * (0.03 + 0.25 * soft(born(0.80, 0.83)));   /* debug only (birthDbg): the clip uses teeth and drop */
        /* the ground he breaks: u in h along his facing from hX (nothing slides with him), depths in h below the foot line */
        const teeth = [[-2.4, .03], [-1.30, .03], [-1.22, .08], [-0.96, .08], [-0.96, .04], [-0.70, .06], [-0.52, .06], [-0.44, .11], [-0.20, .11], [-0.20, .05], [0.05, .07],
          [0.18, .03], [0.40, .03], [0.40, .09], [0.66, .09], [0.74, .04], [0.95, .07], [1.10, .07], [1.10, .03], [1.38, .06], [1.50, .03], [2.4, .03]];
        const drop = u => { const e = 0.03 * clamp((-0.3 - u) / 1.2, 0, 1); return 0.25 * soft(born(0.80 + e, 0.83 + 0.85 * e)); };   /* behind the rump it opens later, root to tip */
        const gx = u => hX + S.hFace * u * hH, gy = h => hYFoot - h * hH;
        /* the crust heaved up in front of him, one broken slab run from front to rear: valley, peak, valley ... as [u, height], then its underside */
        const crest = [[1.42, -.03], [1.27, .04], [1.23, .01], [1.09, .08], [1.03, .03], [0.80, .13], [0.75, .06], [0.47, .16], [0.41, .07], [0.27, .10], [0.22, .05], [-0.03, .12], [-0.08, .04], [-0.27, .07], [-0.31, .03], [-0.55, .08], [-0.59, .01], [-0.78, .03], [-0.95, -.03]];
        const under0 = [[-0.80, -.05], [-0.46, -.10], [-0.24, -.08], [0.10, -.13], [0.36, -.09], [0.70, -.14], [0.98, -.08], [1.20, -.07]];
        const gone = u => { const g = 0.798 + 0.0171 * clamp(Math.abs(u) / 1.42, 0, 1); return born(g, g + 0.0228); };   /* slab by slab, nearest him first */
        const heave = (u, v) => {   /* up with the heap, highest under it, then down under the ground line */
          const k = soft(born(0.628, 0.648)) * (1 - gone(u));
          return mix(-0.05, v * (v > 0 && u > -0.4 && u < 0.95 ? 1 + 0.8 * (1 - soft(born(0.665, 0.70))) : 1), k);
        };
        const tip = (u, i) => u + Math.sign(u) * (i % 2 ? 0.09 : 0.02) * gone(u);   /* the peaks topple outward */
        const lip = crest.map(([u, v]) => heave(u, v));
        window.GenSaga.birthDbg = { L, a, sink: ride, tilt, X, K, G, br, shake, shakeLag, tail, under, cut, cutT: hH * (0.03 + drop(-1.5)), lip, lx0: gx(0.34) };
        ctx.save(); ctx.beginPath(); ctx.moveTo(gx(-2.4), gy(1.7)); ctx.lineTo(gx(2.4), gy(1.7));
        for (let i = teeth.length - 1; i >= 0; i--) { const [u, d] = teeth[i]; ctx.lineTo(gx(u), gy(-(d + drop(u)))); }
        ctx.closePath(); ctx.clip();
        F.drawHound(ctx, bx, y, hH, { a, face: S.hFace, pose, bend, shake, shakeLag, shakeLag2, idle: soft(born(0.905, 0.925)) });
        ctx.restore();
        const fill = (col, pts) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.fill(); };
        if (L > 0.628 && L < 0.85) {
          fill("#1d1213", crest.map(([u, v], i) => [gx(tip(u, i)), gy(heave(u, v))]).concat(under0.map(([u, v]) => [gx(u), gy(heave(u, v))])));
          for (let i = 0; i + 1 < crest.length - 1; i += 2) {   /* each slab's long face, lit from the left */
            const [u0, v0] = crest[i], [u1, v1] = crest[i + 1], um = mix(u0, u1, 0.72);
            fill("#2e1d22", [[gx(tip(u0, i)), gy(heave(u0, v0))], [gx(tip(u1, i + 1)), gy(heave(u1, v1))], [gx(mix(tip(u0, i), tip(u1, i + 1), 0.72)), gy(heave(um, v0 - 0.05))]]);
          }
        }
      } else F.drawHound(ctx, hX, hYFoot, hH, { a: S.hAmt * (1 - 0.5 * RL[4]), face: S.hFace, idle: 1 });
    };
    /* while he flies at and pins Obrokxus he is drawn in front of him, right after Obrokxus below;
       on the way home he stays in front until his train has cleared Aelius (2.2 h), so Aelius never jumps over him */
    const hdFront = hdPose ? hdPose.front : aelX > hX && aelX - hX < 2.2 * hH;
    if (!hdFront) drawHd();

    /* a figure turning round (landfall's gods, the warlocks) is squeezed about his centre line and lifts a little; names are drawn apart */
    const turning = (face, x, draw) => {
      if (Math.abs(face) >= 1) return draw();
      ctx.save();
      ctx.translate(x, -0.008 * G.H * (1 - face * face));
      ctx.scale(0.35 + 0.65 * Math.abs(face), 1);
      ctx.translate(-x, 0);
      draw();
      ctx.restore();
    };
    const mdStyle = { lit: "#a3101c", shade: "#5c0810", glow: "170,18,28", core: "#f2e6d8", claw: true, shape: "mordrial" };
    let mdPose = "stand";
    if (S.fallStrikes[0] > 0.05 || S.ritual > 0.1 || S.teach > 0.1) mdPose = "cast";
    else if (S.mdWalk) mdPose = "walk";
    else if (S.mdFall > 0.9) mdPose = "dead";
    let mdG = { gx: 0, gy: 0 };
    /* the duel beams fade up and down over 0.3 s inside their gate (fall 0.10 to 0.86) */
    const duelFade = smooth(clamp((S.fall - 0.10) / 0.035, 0, 1)) * (1 - smooth(clamp((S.fall - 0.825) / 0.035, 0, 1)));
    const drawMd = () => {
      F.mdNum = null;
      if (S.mdAmt <= 0.01) return;
      const mdF = S.mdTurnM < 0 ? -1 : 1;
      /* floats easily: off for good once his fall begins */
      const mdFl = S.mdFall > 0 || S.mdSlump > 0 ? 0 : S.air * clamp((0.78 - S.fall) / 0.02, 0, 1);
      const mdFy = mdYFoot + 0.03 * hMd * Math.sin(G.t * 2 * Math.PI / 3) * mdFl;
      /* his seal beams go under his figure (his hood and cloak hide them where they cross him), from the seals as last drawn; the red is 3x so it reads as strong as the white */
      const sp = mdSealsPrev;
      if (sp) {
        const bm = (tx, ty, k) => {
          drawTintBeam(ctx, sp[0][0], sp[0][1], tx, ty, "236,226,212", k);
          drawTintBeam(ctx, sp[1][0], sp[1][1], tx, ty, "200,32,40", k * 3);
        };
        if (S.teach > 0.01 && S.mdAmt > 0.1) bm(G.sx(S.cU), S.cY - 0.06 * G.H, S.teach * S.mdAmt * 0.4);
        if (T && S.mdAmt > 0.1) bm(T.x, T.y, S.ritual * S.mdAmt * 0.45);
        if (S.fall > 0.10 && S.fall < 0.86 && S.oAmt > 0.2 && S.mdAmt >= 0.15) bm(oEyeX, oEyeY, S.fallStrikes[0] * S.mdAmt * S.oAmt * 0.5 * duelFade);
      }
      mdG = F.drawWarlock(ctx, mdX, mdFy, hMd, mdStyle, {
        a: S.mdAmt * (1 - 0.5 * TL[0]), face: mdF, turn: S.mdTurn, tiltF: -0.105 * mdFl, pose: mdPose,
        tilt: S.mdFall * (Math.PI / 2) * mdF - 0.105 * mdFl - 0.3 * RL[0] * mdF + S.mdLean * mdF, slump: S.mdSlump, float: 1 - clamp(Math.max(S.mdFall, S.mdSlump), 0, 1), key: "md", ph: 0, air: S.air, wind: mdFl, md: S.md,
        reach: T ? T : S.teach > 0.1 ? { x: cX, y: cYFoot - 0.06 * G.H } : undefined,
      });
      mdSealsPrev = mdG.seals || null;
    };
    /* from his drop (the flight cut-off) to the end of the fall beat he is drawn in front of Cadmus */
    const mdFront = S.fall > 0.76;   /* and on through the return, while his body fades */
    /* firstlock: he is born where Almur passes, so there he is drawn after Almur (no other figure draws between the two places in that beat) */
    const mdOverM = G.beat === G.idxOf("firstlock");
    if (!mdFront && !mdOverM) drawMd();

    /* he casts with his arms out of the cloak's front slit (cCast); the bolt leaves the lead palm */
    let cPose = S.cWalk ? "walk" : "stand";
    const cCast = Math.max(S.fallStrikes[1], S.ritual, S.vHelp);
    const cM = S.cM, cFaceNow = S.cFace;
    let cG = { gx: 0, gy: 0 };
    F.cadNum = null; /* filled by the draw, for a capture only */
    if (S.cAmt > 0.01) {
      /* r14h: he flies; his height is the hover lift (S.cMo.lift, a closed form of beat time); the figure draws no step bob or hem swing for him */
      const cFl = S.air, mo = S.cMo;
      const cFy = cYFoot - mo.lift * hC;
      if (cFl > 0.01) cPose = "walk";
      const cB = R && R.birth(S, "c");   /* birth: only below the passing edge, solid */
      ctx.save();
      if (cB && cB.cut != null) R.cut(ctx, cB.cut, true);
      cG = F.drawWarlock(ctx, cX, cFy, hC, ORB_STYLE.cadmus, {
        a: (cB && cB.solid ? 1 : S.cAmt) * (1 - 0.5 * TL[1]), face: cFaceNow, pose: cPose, key: "c", ph: 1.7, air: S.air, cast: cCast, tilt: -0.3 * RL[1] * cM + S.cLean * cFaceNow,
        lag: mo.lag, lagEnd: mo.lagEnd, turn: S.cTurn, cap: mo.cap,
      });
      ctx.restore();
      if (S.cLean) {   /* the bolt stays on his palm: the hand points lean with him */
        const cs = Math.cos(S.cLean), sn = Math.sin(S.cLean);
        for (const [kx, ky] of [["gx", "gy"], ["px", "py"]]) {
          if (!cG[kx]) continue;   /* 0: no such point */
          const dx = cG[kx] - cX, dy = cG[ky] - cFy;
          cG[kx] = cX + dx * cs - dy * sn; cG[ky] = cFy + dx * sn + dy * cs;
        }
      }
    }
    /* his bolts fade in and out with the arm: none from a closed cloak */
    /* soft gate: his beams fade out while the target is behind him (opposite his facing), so none crosses back through his body;
       full from straight below his hand forward, zero once the target is 0.02 W behind */
    cG.ahead = (tx) => { const t = clamp((cFaceNow * (tx - cG.gx) + 0.02 * G.W) / (0.02 * G.W), 0, 1); return t * t * (3 - 2 * t); };
    { const k = clamp(((cG.reach || 0) - 0.35) / 0.45, 0, 1); cG.k = k * k * (3 - 2 * k); }
    if (mdFront) drawMd();

    let aelPose = "stand";
    if (healCast || S.aelHeal > 0.05 || (S.ritual > 0.1 && S.aelReady)) aelPose = "cast";
    else if (S.aelWalk) aelPose = "walk";
    let aelG = { gx: 0, gy: 0 };
    if (S.aelAmt > 0.01) {
      const aB = R && R.birth(S, "ael");
      ctx.save();
      if (aB && aB.cut != null) R.cut(ctx, aB.cut, true);
      aelG = F.drawWarlock(ctx, aelX, aelYFoot, hAel, ORB_STYLE.aelius, {
        a: (aB && aB.solid ? 1 : S.aelAmt) * (1 - 0.5 * TL[2]), face: S.aelFace, pose: aelPose, key: "ael", ph: 3.4, air: S.air, hit: RL[2], wu: S.aelU, lag: S.aMo.lag, lagEnd: S.aMo.lagEnd,
        reach: T || undefined,
      });
      ctx.restore();
    }
    /* stream origin: his palm; once the cast lets go, where the palm was held, so it does not jump to the gem */
    if (!S.fallBeat) palmHas = false;
    else if (aelG.px && aelG.fe === S.aelFace) { palmX = (aelG.px - aelG.gx) * S.aelFace; palmY = aelG.py - aelG.gy; palmHas = true; }
    HD.ox = aelG.px || (palmHas ? aelG.gx + palmX * (aelG.fe === undefined ? S.aelFace : aelG.fe) : aelG.gx);
    HD.oy = aelG.px ? aelG.py : (palmHas ? aelG.gy + palmY : aelG.gy);

    let vPose = "stand";
    if (S.fallStrikes[3] > 0.05 || (S.ritual > 0.1 && !S.vArrive)) vPose = "cast";
    else if (S.vWalk) vPose = "walk";
    let vG = { gx: 0, gy: 0 };
    if (S.vAmt > 0.01) {
      /* vel-anim-7e: after a seek (GenFig's own gap test) pass her x one 60 Hz step earlier on the same path, so her speed and the wind's direction start right */
      const wv = F.wkMem && F.wkMem.v, vSeek = !wv || G.t - wv.t < 0 || G.t - wv.t > 0.1;
      let vXPrev;
      if (vSeek && G.local >= 1 / 60) {
        const l0 = G.local; G.local = l0 - 1 / 60;
        const P = sagaAt(true); G.local = l0;
        if (P) vXPrev = sx(P.vU);
      }
      /* vel37: her cloak's clock counts the distance flown: the path back to the fifth beat's start, sampled from sagaAt, in h */
      const i5 = G.BEATS.findIndex((b) => b.id === "fifth");
      let vLag, vLagEnd;
      const wob = GenVoid.yWob(0.2, 0.026) - G.H * 0.36;   /* the fall ring's centre rides this clock-driven wobble: kept out of the samples */
      /* samples of her uncapped path, kept by beat time (they fall on one 1/30 s grid); dropped on a seek, a new run or a resize */
      if (vSeek || lagW !== G.W || lagH !== G.H || lagMemo.size > 1000) { lagMemo.clear(); lagW = G.W; lagH = G.H; }
      if (G.beat >= i5 && G.beat <= i5 + 2) {
        const beat0 = G.beat, local0 = G.local, pxU = sx(1) - sx(0);
        vLagEnd = G.BEATS.slice(i5, beat0).reduce((t, b) => t + b.dur, local0);
        vLag = (d) => {
          let tl = Math.max(0, vLagEnd - d), i = i5;
          const key = Math.round(tl * 1e6);
          let p = lagMemo.get(key);
          if (!p) {
            while (i < beat0 && tl >= G.BEATS[i].dur) tl -= G.BEATS[i++].dur;
            G.beat = i; G.local = tl;
            const P = sagaAt(true); G.beat = beat0; G.local = local0;
            const R = P.vRing;   /* fall: the ground clamp is redone on rebuild, the wobble inside it */
            lagMemo.set(key, p = R ? [P.vPath, P.vY - R.air * Math.min(R.y, R.top), R.air, R.y - R.k * wob, R.k, R.top] : [P.vPath, P.vY, 0, 0, 0, 0]);
          }
          return [(p[0] - S.vPath) * pxU / hV, (p[1] + p[2] * Math.min(p[3] + p[4] * wob, p[5]) - S.vY) / hV];
        };
      }
      const vF = S.vTurnM < 0 ? -1 : 1, vBody = S.vTurn ? S.vTurn.body : vF;
      /* the painter multiplies tilt by her facing: body * vF makes the lean follow her body, upright at the front */
      const vB = R && R.birth(S, "v");
      ctx.save();
      if (vB && vB.cut != null) R.cut(ctx, vB.cut, true);
      vG = F.drawWarlock(ctx, vX, vYFoot, hV, ORB_STYLE.velindra, {
        a: (vB && vB.solid ? 1 : S.vAmt) * (1 - 0.5 * TL[3]), face: vF, turn: S.vTurn, pose: vPose, key: "v", ph: 5.1, air: S.air, tilt: (0.14 * S.air + S.vHit) * vBody * vF - 0.3 * RL[3] * vF, hitT: S.vHitT,
        reach: T || undefined, xPrev: vXPrev, camX: G.cam * G.W, lag: vLag, lagEnd: vLagEnd,
      });
      ctx.restore();
    }

    /* `return`: they pass behind the near buildings, and each name goes
       at its own time; Almur floats in front of them. Boxes in figure heights about the feet */
    const box = (x, y, h, b) => [x + b[0] * h, y - b[1] * h, x + b[2] * h, y];
    const boxes = S.cityTau == null ? [] : [box(cX, cYFoot - S.cMo.lift * hC, hC, FIG_BOX.c), box(aelX, aelYFoot, hAel, FIG_BOX.ael),
      box(vX, vYFoot, hV, FIG_BOX.v), box(hX, hYFoot, hH, FIG_BOX.h)];
    if (hdFront && boxes.length) drawHd();
    GenMain.drawCityFront(ctx, S, boxes.filter((b, i) => [S.cAmt, S.aelAmt, S.vAmt, S.hAmt][i] > 0.01), () => GenArmies.draw(ctx, S));

    const inWarArc = S.war > 0 && S.lock <= 0 && !open && G.beat !== G.idxOf("firstlock");
    if (S.war <= 0 && !open && S.mAmt > 0.02) { pushTrail(G.trailM, mX, S.my); drawTrail(ctx, G.trailM, "210,70,48", S.mAmt); }
    /* firstlock: both gods hold one long cast at Mordrial, strongest at the joined beam's peak */
    const lockP = S.lock > 0 ? clamp(1 - Math.abs(S.lock - 0.58) / 0.30, 0, 1) : 0;
    const mSearch = S.etBeat ? S.etSearch : 0;
    /* searching, neck and body lean after the beam, 0.3 s behind its sweep: back as it rises, forward as it falls */
    const mAfter = mSearch * Math.sin(2.0 * (G.t - 0.3));
    const mLean = (inWarArc ? 0.06 : 0) - 0.05 * mAfter, mTilt = 0.05 * mAfter * S.mFace;
    let mReach, mCyc, mCw;
    if (open) {
      mReach = { x: oEyeX, y: oEyeY, amt: 0 }; mCw = 0;   /* Almur does not strike */
    } else if (S.etBeat) {
      mReach = { x: oEyeX, y: oEyeY, amt: Math.max(S.etStrike, 0.35 * S.etSearch) }; mCyc = S.etCyc; mCw = S.etCw;
    } else if (S.war <= 0) {
      mReach = { x: oEyeX, y: oEyeY, amt: S.strikeM }; mCyc = S.cycM; mCw = S.fightW;
    } else if (S.lock > 0) {
      mReach = { x: mdX, y: mdYFoot, amt: lockP };
    } else {
      mReach = { x: oEyeX, y: oEyeY, amt: S.etStrike }; mCyc = S.etCyc; mCw = S.etCw;
    }
    const mMo = { reach: mReach, cyc: mCyc, cw: mCw };
    if (S.mAmt > 0.01) turning(open ? open.face.m : 1, mX, () => {
      F.drawGod(ctx, mX, mYFoot, hM, ORB_STYLE.almur, {
        a: S.mAmt, face: S.mFace, kind: "almur", crown: "bars",
        reach: mReach, cyc: mCyc, cw: mCw, lean: mLean, search: mSearch,
        tilt: open ? open.bank.m * S.mFace : inWarArc ? -0.3 * S.mFace : mTilt,   /* the painter turns tilt by face */
      });
    });
    if (mdOverM) drawMd();

    /* her reach for the bolt rises through the wind-up */
    const aWind = open ? smooth(clamp((openT - 4.8) / 0.5, 0, 1)) * (1 - smooth(clamp((openT - 5.6) / 0.3, 0, 1))) : 0;
    if (S.war <= 0 && !open && S.aAmt > 0.02) { pushTrail(G.trailA, aX, S.ay); drawTrail(ctx, G.trailA, "255,206,80", S.aAmt); }
    if (S.aAmt > 0.01) turning(open ? open.face.a : 1, aX, () => {
      F.drawGod(ctx, aX, aYFoot, hA, ORB_STYLE.maelu, {
        a: S.aAmt, face: S.aFace, kind: "maelu", crown: "rings", wings: true,
        reach: S.war > 0 && S.lock > 0 ? { x: mdX, y: mdYFoot, amt: lockP } : { x: oEyeX, y: oEyeY, amt: open ? aWind : S.war <= 0 ? S.strikeA : 0 },
        cyc: !open && S.war <= 0 ? S.cycA : undefined, cw: !open && S.war <= 0 ? S.fightW : undefined,
        tilt: open ? open.bank.a * S.aFace : 0,
      });
    });

    if (S.war <= 0 && !open && S.oAmt > 0.02) { pushTrail(G.trailR, oxS, S.oy); drawTrail(ctx, G.trailR, "90,12,18", S.oAmt, true); }
    if (S.oAmt > 0.01) {
      const poseOf = (kind) => kind === "worm" ? "swim"
        : kind === "centihorse" ? (oPose === "flee" ? "run" : oPose) : oPose;
      const drawO = (kind, a) => {
        if (a < 0.01) return;
        let land;
        if (oMove && kind === "centihorse") {
          /* a point of his drawing that would show under the ground is put on it; the lunge tilt is drawTitan's */
          const foot = oFootOf(hOf(kind)), tilt = -0.22 * (oW ?? (poseOf(kind) === "lunge" ? 1 : 0)) * S.oFace;
          const c = Math.cos(tilt), s = Math.sin(tilt);
          land = (px, py) => {
            const dx = px - oxS, dy = py - foot;
            const mx = oxS + dx * c - dy * s - oMove.cx0, my = foot + dx * s + dy * c - oMove.cy0;
            const mc = Math.cos(oMove.rr), ms = Math.sin(oMove.rr), q = { x: oMove.tx + mx * mc - my * ms, y: oMove.ty + mx * ms + my * mc };
            const gy = GenMain.surfY(q.x);
            if (q.y <= gy) return [px, py];
            const u = unMove({ x: q.x, y: gy }), ux = u.x - oxS, uy = u.y - foot;
            return [oxS + ux * c + uy * s, foot - ux * s + uy * c];
          };
        }
        if (oMove) {
          ctx.save();
          ctx.translate(oMove.tx, oMove.ty); ctx.rotate(oMove.rr); ctx.translate(-oMove.cx0, -oMove.cy0);
        }
        F.drawTitan(ctx, oxS, oFootOf(hOf(kind)), hOf(kind), kind, {
          a, face: S.oFace, pose: poseOf(kind), reach: oReach || oLook, look: oLook,
          air: S.oAir, speed: oSpeed, lunge: oW,
          /* landfall and the Hound's jaws: the gait mixes between stand and run, its phases summed */
          run: gait?.run, legPhase: gait?.legPhase, wavePhase: gait?.wavePhase, land,
        });
        if (oMove) ctx.restore();
      };
      const clip = S.oHide > 0.01;
      if (clip) {
        /* everything below the drawn ground stays buried */
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(-10, -10);
        for (let px = -10; px <= G.W + 10; px += 8) ctx.lineTo(px, GenMain.surfY(px) - 12);
        ctx.lineTo(G.W + 10, -10);
        ctx.closePath();
        ctx.clip();
      }
      drawO(S.oFrom, S.oAmt * (1 - S.oMorph));
      drawO(S.oForm, S.oAmt * S.oMorph);
      if (clip) ctx.restore();
    }
    if (hdFront && !boxes.length) drawHd();
    if (drawChips) drawChips();
    if (window.GenOpen) GenOpen.over(ctx, S);

    /* ---- beams, from hands and staff-gems, not centres --------- */
    if (S.fightW > 0.05 && S.oAmt > 0.05) {
      const mHand = godHand("almur", mX, mYFoot, hM, S.mFace, oEyeX, oEyeY, 0, 0, mMo);
      const aHand = godHand("maelu", aX, aYFoot, hA, S.aFace, oEyeX, oEyeY);
      if (open) {   /* her hand leans with her, about her painter's pivot */
        const c = Math.cos(open.bank.a), s = Math.sin(open.bank.a), dx = aHand.x - aX, dy = aHand.y - aYFoot;
        aHand.x = aX + dx * c - dy * s; aHand.y = aYFoot + dx * s + dy * c;
      }
      drawBeam(ctx, mHand.x, mHand.y, oEyeX, oEyeY, S.strikeM * S.fightW * S.mAmt);
      drawTintBeam(ctx, aHand.x, aHand.y, oEyeX, oEyeY, "255,206,80", S.strikeA * S.fightW * S.aAmt);
    }

    if (S.lock > 0.28 && S.lock < 0.88 && S.mAmt > 0.08 && S.aAmt > 0.08) {
      const p = 1 - Math.abs(S.lock - 0.58) / 0.30;
      if (p > 0) {
        G.glareNow = Math.max(G.glareNow, p * 0.35);
        G.shake = Math.max(G.shake, 0.32 * p);
        const mToA = godHand("almur", mX, mYFoot, hM, S.mFace, aX, aYFoot, mLean);
        const aToM = godHand("maelu", aX, aYFoot, hA, S.aFace, mX, mYFoot);
        const mToMd = godHand("almur", mX, mYFoot, hM, S.mFace, mdX, mdYFoot, mLean);
        const aToMd = godHand("maelu", aX, aYFoot, hA, S.aFace, mdX, mdYFoot);
        drawTintBeam(ctx, mToA.x, mToA.y, aToM.x, aToM.y, "220,210,180", p);
        drawTintBeam(ctx, mToMd.x, mToMd.y, mdX, mdYFoot, "200,32,40", p * S.mdAmt);
        drawTintBeam(ctx, aToMd.x, aToMd.y, mdX, mdYFoot, "255,206,80", p * S.mdAmt);
      }
    }

    if (S.fall > 0.10 && S.fall < 0.86 && S.oAmt > 0.2) {
      /* her beam leaves her face, so none while his eye is behind her (it would come out of the back of her hood) */
      const vFront = clamp((oEyeX - vG.gx) * S.vFace / (0.15 * hV), 0, 1);
      const five = [
        { gx: mdG.gx, gy: mdG.gy, bx: mdX, by: mdYFoot, amt: S.mdAmt, rgb: "200,32,40", strike: S.fallStrikes[0], seals: mdG.seals },
        { gx: cG.gx, gy: cG.gy, bx: cX, by: cYFoot, amt: S.cAmt, rgb: "170,60,40", strike: S.fallStrikes[1] * cG.k * cG.ahead(oEyeX) },
        { gx: vG.gx, gy: vG.gy, bx: vX, by: vYFoot, amt: S.vAmt, rgb: "140,70,210", strike: S.fallStrikes[3] * vFront * (vG.open ?? 1) },
        { gx: hX, gy: hYFoot, bx: hX, by: hYFoot, amt: S.hAmt, rgb: "220,30,36", strike: S.fallStrikes[4] },
      ];
      for (const f of five) {
        if (f.amt < 0.15) continue;
        if (hdF >= 0 && f.bx === hX && f.by === hYFoot) continue;   /* the Hound's own beam is off all through his attack: he does not stand at that spot */
        if (!f.seals) drawTintBeam(ctx, f.gx, f.gy, oEyeX, oEyeY, f.rgb, f.strike * f.amt * S.oAmt * duelFade);
        if (G.clashCool <= 0 && Math.hypot(f.bx - oEyeX, f.by - oEyeY) < 44) {
          glare(0.2);
          G.shake = Math.max(G.shake, 0.6);
          G.zoomKick = Math.max(G.zoomKick, 0.03);
          G.clashCool = 0.16;
          G.rings.push({ x: (f.bx + oEyeX) * 0.5, y: (f.by + oEyeY) * 0.5, r: 10, a: 1 });
        }
      }
    }

    /* Mordrial's chest wherever the fall has put it: along his topple (drawn toward +x whichever way he faces), sagging with the slump. The lash, Aelius's stream and the rings leave the standing point for it from 7.0 to 7.3 s */
    const mdTilt = S.mdFall * (Math.PI / 2), mdR = 0.6 * hMd * (1 - 0.35 * S.mdSlump);
    const bodyK = smooth(clamp((S.fall - 7 / 8.6) / (0.3 / 8.6), 0, 1));
    const bodyX = mix(mdX, mdX + Math.sin(mdTilt) * mdR, bodyK), bodyY = mdYFoot - Math.max(Math.cos(mdTilt), 0.15) * mdR;
    const mdChestY = mix(mdYFoot - (0.6 + 0.1745) * hMd - ((GenFig.wkMem && GenFig.wkMem.md && GenFig.wkMem.md.fy) || 0), bodyY, bodyK);
    for (const r of G.rings) if (r.md) { r.x = bodyX; r.y = mdChestY; }

    /* Aelius's heals: stream from his palms, the wrap climbing the struck one, a glow that lingers; the lash stream arrives as Mordrial falls and fades out */
    if (S.fallBeat && S.aelAmt > 0.15 && aelG.gx) {
      for (const e of OUT) if (e.k >= 0 && G.t - e.t0 < 2.0) drawHeal(ctx, e.k, G.t - e.t0, outFade(e), HD.ox, HD.oy, hAel * 1.6, S.aelAmt, S.air);
      if (healWho >= 0 && healQ < 2.0) drawHeal(ctx, healWho, healQ, 1, HD.ox, HD.oy, hAel * 1.6, S.aelAmt, S.air);
      if (S.lashM > 0 && !lashHeal) { lashHeal = true; lashT0 = G.t; }
      if (lashHeal && lashQ < 1.7) {
        const lx = bodyX, ly = mix(mdYFoot - 0.6 * hMd * (1 - 0.8 * S.mdFall), bodyY, bodyK);
        stream(ctx, HD.ox, HD.oy, lx, ly, clamp(lashQ / 0.9, 0, 1), hAel * 1.6, S.aelAmt * (1 - clamp((lashQ - 0.9) / 0.8, 0, 1)));
      }
    }

    if (R) R.drawOver(ctx, S, { mdG, cG, aelG, vG });

    if (S.et > 0.12 && S.mAmt > 0.2 && (S.oAmt > 0.2 || S.etSearch > 0)) {
      const mHand = godHand("almur", mX, mYFoot, hM, S.mFace, oEyeX, oEyeY, mLean, mSearch, mMo);
      if (mTilt) {   /* the jaws turn about his foot with the body */
        const a = mTilt * S.mFace, c = Math.cos(a), s = Math.sin(a), dx = mHand.x - mX, dy = mHand.y - mYFoot;
        mHand.x = mX + dx * c - dy * s; mHand.y = mYFoot + dx * s + dy * c;
      }
      // searching, Obrokxus gone: the weak 0.35 beam keeps drawing toward where he slipped away
      // the beam swings with his head sweep about the jaws
      const sw = window.GenFig.almurSweep({ search: mSearch }), sc = Math.cos(sw), ss = Math.sin(sw);
      const bdx = oEyeX - mHand.x, bdy = oEyeY - mHand.y;
      drawBeam(ctx, mHand.x, mHand.y, mHand.x + bdx * sc - bdy * ss, mHand.y + bdx * ss + bdy * sc, Math.max(S.etStrike * Math.min(S.oAmt, S.mAmt), 0.35 * S.etSearch * S.mAmt));
      const dx = mX - oEyeX, dy = S.my - oEyeY;
      if (Math.hypot(dx, dy) < 40 && G.clashCool <= 0) {
        glare(0.2);
        G.shake = Math.max(G.shake, 0.45);
        G.zoomKick = Math.max(G.zoomKick, 0.03);
        G.clashCool = 0.2;
        G.rings.push({ x: (mX + oEyeX) * 0.5, y: (S.my + oEyeY) * 0.5, r: 8, a: 0.85 });
      }
    }

    /* Obrokxus's lash: a dark bolt from his eye to Mordrial's chest,
       right before he sinks back into the ground */
    if (S.fall < 0.5) { lashLatch = false; darkLatch = false; }
    if (S.fall < 0.74) lashHeal = false; /* the lash starts at fall 0.74: a scrub back before it heals Mordrial again */
    if (S.fall < 0.1) for (const e of OUT) e.k = -1; /* back before the first lunge */
    if (S.lashM > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      ctx.lineCap = "round";
      ctx.globalAlpha = S.lashM;
      ctx.strokeStyle = "rgba(16,3,5,0.95)";
      ctx.lineWidth = 7 * (1 + 0.6 * S.blow);
      ctx.beginPath(); ctx.moveTo(oEyeX, oEyeY); ctx.lineTo(bodyX, mdChestY); ctx.stroke();
      ctx.strokeStyle = "rgba(150,18,24,0.9)";
      ctx.lineWidth = 2.2 * (1 + S.blow);
      ctx.beginPath(); ctx.moveTo(oEyeX, oEyeY); ctx.lineTo(bodyX, mdChestY); ctx.stroke();
      ctx.restore();
      if (S.lashM > 0.5 && !lashLatch) {
        lashLatch = true;
        glare(0.35);
        G.shake = Math.max(G.shake, 0.9);
        G.zoomKick = Math.max(G.zoomKick, 0.04);
        G.rings.push({ x: bodyX, y: mdChestY, r: 10, a: 1, md: true });
      }
    }
    if (S.mdDark > 0.5 && !darkLatch) {
      darkLatch = true;
      G.rings.push({ x: bodyX, y: mdChestY, r: 10, a: 1, md: true });
    }

    /* clash: flee's contact test lives apart from its beam draw, as
       it always has; fall's and eternity's are folded into theirs above */
    if (S.fightW > 0.3 && S.oAmt > 0.2) {
      const hits = [[mX, S.my, S.mAmt], [aX, S.ay, S.aAmt]];
      for (const hit of hits) {
        if (hit[2] < 0.2 || G.clashCool > 0) continue;
        if (Math.hypot(hit[0] - oEyeX, hit[1] - oEyeY) < 42) {
          glare(0.25);
          G.shake = Math.max(G.shake, 0.6);
          G.zoomKick = Math.max(G.zoomKick, 0.03);
          G.clashCool = 0.24;
          G.rings.push({ x: (hit[0] + oEyeX) * 0.5, y: (hit[1] + oEyeY) * 0.5, r: 10, a: 1 });
        }
      }
    }

    if (S.fleeLin > 0.08 && S.fleeLin < 0.96) G.shake = Math.max(G.shake, 0.10);
    if (!S.open && S.war > 0.05 && S.war < 0.95) G.shake = Math.max(G.shake, 0.14);
    if (S.ritual > 0.1) G.shake = Math.max(G.shake, 0.22 * S.ritual + 0.25 * S.drain * S.ritual);
    if (S.fallBeat) G.shake = Math.max(G.shake, 0.20 + S.fall * 0.22);
    if (S.etBeat && S.etLin < 1) G.shake = Math.max(G.shake, 0.20 + S.etLin * 0.22);
    if (hdShake > 0) G.shake = Math.max(G.shake, hdShake);
    if (S.dieM > 0.05 && S.dieM < 0.7) G.shake = Math.max(G.shake, 0.55);

    /* `return`: each name goes once, at its own time, and stays gone */
    const seen = (t0) => S.cityTau == null ? 1 : 1 - smooth(clamp((S.cityTau - t0) / 0.3, 0, 1));

    const nameUp = 1 - clamp(S.etLin / 0.12, 0, 1);
    holdNames();
    drawName(ctx, mdX, mdYFoot + 12,
      S.mdAmt * (1 - S.dieM) * nameUp, "MORDRIAL", 0);
    drawName(ctx, cX, cYFoot + 12, Math.max(S.cAmt, S.cMortal || 0) * nameUp * seen(3.45), "CADMUS", 0);
    drawName(ctx, aelX, aelYFoot + 12, Math.max(S.aelAmt, S.aelChild || 0) * nameUp * seen(3.80), "AELIUS", 0);
    drawName(ctx, vX, vYFoot + 12, Math.max(S.vAmt, S.vTaint || 0) * nameUp * seen(3.45), "VELINDRA", 0);
    const oLx = oMove ? oMove.tx : oxS, oLy = (oMove ? Math.min(oMove.ty + 0.45 * hO, GenMain.surfY(oMove.tx)) : mix(oyFootO, oGround, S.oHide)) + 12;
    const hLx = hdPose ? hdPose.x : hX, hLy = (hdPose ? hdPose.y : hYFoot) + 12;
    drawName(ctx, hLx, hLy, S.hAmt * nameUp * seen(2.75), "THE HOUND", 0);
    drawName(ctx, oLx, oLy, S.oAmt, "OBROKXUS", 0);
    drawName(ctx, mX, mYFoot + 12, S.mAmt, "ALMUR", 0);
    drawName(ctx, aX, aYFoot + 12, S.aAmt, "MAELU", 0);
    flushNames(ctx);

    drawRings(ctx);
  }

  function drawLiveWorld(ctx, amt) {
    if (amt < 0.01 || !window.World) return;
    const camX = G.thenCamX != null ? G.thenCamX : ((window.XP && XP.known) ? World.LAND.bridge : Marks.camUnder("bnote-void"));
    const mode = G.thenMode === "gamedev" ? "gamedev" : "void";
    ctx.save();
    ctx.globalAlpha = clamp(amt, 0, 1);
    World.draw(ctx, {
      W: G.W, H: G.H, camX, t: G.t, vel: 0,
      maxFling: 38000,
      chaos: mode === "void" ? World.chaosAt(camX) : 0,
      future: mode === "void" ? World.futureAt(camX) : 0,
      mode,
    });
    ctx.restore();
  }

  window.GenSaga = Object.assign(window.GenSaga || {}, { drawSaga, drawLiveWorld, glareLevel });
})();

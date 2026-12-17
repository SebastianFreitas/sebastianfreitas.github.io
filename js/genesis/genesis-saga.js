/* genesis-saga.js — the mainland's war, drawn from one state object per
   frame (sagaAt): the ground and city come from GenMain, the armies from
   GenArmies, and the cast — Obrokxus, the three gods, the four warlocks,
   the Hound and Eldrin — are figures from GenFig, not glowing discs. The
   warlocks' births and the Hound's ritual are painted by GenRitual. */
(function () {
  const G = window.Gen;
  const { clamp, mix } = Util;
  const { ORB_STYLE, sx } = G;
  const { pushTrail, drawTrail, drawRings, drawBeam, drawTintBeam, drawName } = GenVoid;
  const { sagaAt } = window.GenSaga;

  let lastT = 0, lastBeat = -1;
  let lashLatch = false, darkLatch = false;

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

  function drawSaga(ctx) {
    const S = sagaAt();
    if (!S) return;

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
    const oEyeAt = (pose) => F.obrokEye(oKind, oxS, oyFootO, hO, { face: S.oFace, pose, speed: oSpeed });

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
    if (S.war <= 0) {
      oPose = "flee";
    } else if (S.fallBeat) {
      const fallFigs = [
        { x: mdX, y: mdYFoot, s: S.fallStrikes[0] },
        { x: cX, y: cYFoot, s: S.fallStrikes[1] },
        { x: aelX, y: aelYFoot, s: S.fallStrikes[2] },
        { x: vX, y: vYFoot, s: S.fallStrikes[3] },
        { x: hX, y: hYFoot, s: S.fallStrikes[4] },
      ];
      let top = fallFigs[0];
      for (const f of fallFigs) if (f.s > top.s) top = f;
      if (top.s > 0.3 || S.lashM > 0) {
        oPose = "lunge";
        oReach = S.lashM > 0 ? { x: mdX, y: mdYFoot } : { x: top.x, y: top.y };
      }
    }
    const oEye = oEyeAt(oKind === "centihorse" ? oPose : "stand");
    const oEyeX = oEye.x, oEyeY = oEye.y;

    /* ---- the cast, back to front: Eldrin, the Hound, the warlocks,
       Almur, Maelu, Obrokxus */
    if (S.elAmt > 0.01) {
      F.drawMortal(ctx, sx(S.elU), S.elY, 0.09 * G.H, { a: S.elAmt, face: 1, walk: G.t * 7 });
    }

    if (S.hAmt > 0.01) {
      F.drawHound(ctx, hX, hYFoot, hH, { a: S.hAmt, face: S.hFace });
    }

    const mdStyle = { lit: "#a3101c", shade: "#5c0810", glow: "170,18,28", core: "#f2e6d8", claw: true, shape: "mordrial" };
    let mdPose = "stand";
    if (S.fallStrikes[0] > 0.05 || S.ritual > 0.1 || S.teach > 0.1) mdPose = "cast";
    else if (S.mdWalk) mdPose = "walk";
    else if (S.mdFall > 0.9) mdPose = "dead";
    let mdG = { gx: 0, gy: 0 };
    const drawMd = () => {
      if (S.mdAmt <= 0.01) return;
      /* floats easily: off for good once his fall begins */
      const mdFl = S.mdFall > 0 || S.mdSlump > 0 ? 0 : S.air * clamp((0.78 - S.fall) / 0.02, 0, 1);
      const mdFy = mdYFoot + 0.03 * hMd * Math.sin(G.t * 2 * Math.PI / 3) * mdFl;
      GenFlight.mordrialBack(ctx, { x: mdX, y: mdFy, h: hMd, f: S.mdFace, a: S.mdAmt, fl: mdFl, t: G.t, ground: GenMain.surfY(mdX) });
      mdG = F.drawWarlock(ctx, mdX, mdFy, hMd, mdStyle, {
        a: S.mdAmt, face: S.mdFace, pose: mdPose,
        tilt: S.mdFall * (Math.PI / 2) * S.mdFace - 0.105 * mdFl, slump: S.mdSlump, key: "md", ph: 0, air: S.air,
        reach: T ? T : S.teach > 0.1 ? { x: cX, y: cYFoot - 0.06 * G.H } : undefined,
      });
    };
    /* from his drop (the flight cut-off) to the end of the fall beat he is drawn in front of Cadmus */
    const mdFront = S.fallBeat && S.fall > 0.76;
    if (!mdFront) drawMd();

    /* he casts from the staff's gem: no arm or staff move, only its flare (cCast) */
    let cPose = S.cWalk ? "walk" : "stand";
    const cCast = Math.max(S.fallStrikes[1], S.ritual, S.vHelp);
    let cG = { gx: 0, gy: 0 };
    if (S.cAmt > 0.01) {
      /* walks on air: stride bob on his drawn y, fire footprints left in the scene */
      const cFl = S.air;
      for (const p of S.cPrints) GenFlight.cadmusPrint(ctx, sx(p.u) + p.side * 0.06 * hC, p.y, hC, S.cAmt * cFl, p.age);
      const cFy = cYFoot + 0.03 * hC * Math.abs(Math.cos(Math.PI * (S.fallT || 0) / 0.28)) * cFl;
      if (cFl > 0.01) cPose = "walk";
      cG = F.drawWarlock(ctx, cX, cFy, hC, ORB_STYLE.cadmus, {
        a: S.cAmt, face: S.cFace, pose: cPose, key: "c", ph: 1.7, air: S.air, cast: cCast,
      });
    }
    if (mdFront) drawMd();

    let aelPose = "stand";
    if (S.fallStrikes[2] > 0.05 || S.ritual > 0.1) aelPose = "cast";
    else if (S.aelWalk) aelPose = "walk";
    let aelG = { gx: 0, gy: 0 };
    if (S.aelAmt > 0.01) {
      GenFlight.aeliusBack(ctx, { x: aelX, y: aelYFoot, h: hAel, f: S.aelFace, a: S.aelAmt, fl: S.air, t: G.t });
      aelG = F.drawWarlock(ctx, aelX, aelYFoot, hAel, ORB_STYLE.aelius, {
        a: S.aelAmt, face: S.aelFace, pose: aelPose, key: "ael", ph: 3.4, air: S.air,
        reach: T || undefined,
      });
    }

    let vPose = "stand";
    if (S.fallStrikes[3] > 0.05 || S.ritual > 0.1) vPose = "cast";
    else if (S.vWalk) vPose = "walk";
    let vG = { gx: 0, gy: 0 };
    if (S.vAmt > 0.01) {
      vG = F.drawWarlock(ctx, vX, vYFoot, hV, ORB_STYLE.velindra, {
        a: S.vAmt, face: S.vFace, pose: vPose, key: "v", ph: 5.1, air: S.air, tilt: 0.14 * S.air,
        under: (map, h) => GenFlight.velindraJets(ctx, { map, h, a: S.vAmt, fl: S.air, t: G.t }),
        reach: T || undefined,
      });
    }

    const inWarArc = S.war > 0 && S.lock <= 0;
    if (S.war <= 0 && S.mAmt > 0.02) { pushTrail(G.trailM, mX, S.my); drawTrail(ctx, G.trailM, "210,70,48", S.mAmt); }
    /* firstlock: both gods hold one long cast at Mordrial, strongest at the joined beam's peak */
    const lockP = S.lock > 0 ? clamp(1 - Math.abs(S.lock - 0.58) / 0.30, 0, 1) : 0;
    const mLean = inWarArc ? 0.06 : 0, mSearch = S.etBeat ? S.etSearch : 0;
    let mReach, mCyc, mCw;
    if (S.etBeat) {
      mReach = { x: oEyeX, y: oEyeY, amt: Math.max(S.etStrike, 0.35 * S.etSearch) }; mCyc = S.etCyc; mCw = S.etCw;
    } else if (S.war <= 0) {
      mReach = { x: oEyeX, y: oEyeY, amt: S.strikeM }; mCyc = S.cycM; mCw = S.fightW;
    } else if (S.lock > 0) {
      mReach = { x: mdX, y: mdYFoot, amt: lockP };
    } else {
      mReach = { x: oEyeX, y: oEyeY, amt: S.etStrike }; mCyc = S.etCyc; mCw = S.etCw;
    }
    const mMo = { reach: mReach, cyc: mCyc, cw: mCw };
    if (S.mAmt > 0.01) {
      F.drawGod(ctx, mX, mYFoot, hM, ORB_STYLE.almur, {
        a: S.mAmt, face: S.mFace, kind: "almur", crown: "bars",
        reach: mReach, cyc: mCyc, cw: mCw, lean: mLean, search: mSearch,
        tilt: inWarArc ? -0.3 * S.mFace : 0,
      });
    }

    if (S.war <= 0 && S.aAmt > 0.02) { pushTrail(G.trailA, aX, S.ay); drawTrail(ctx, G.trailA, "255,206,80", S.aAmt); }
    if (S.aAmt > 0.01) {
      F.drawGod(ctx, aX, aYFoot, hA, ORB_STYLE.maelu, {
        a: S.aAmt, face: S.aFace, kind: "maelu", crown: "rings", wings: true,
        reach: S.war > 0 && S.lock > 0 ? { x: mdX, y: mdYFoot, amt: lockP } : { x: oEyeX, y: oEyeY, amt: S.war <= 0 ? S.strikeA : 0 },
        cyc: S.war <= 0 ? S.cycA : undefined, cw: S.war <= 0 ? S.fightW : undefined,
      });
    }

    if (S.war <= 0 && S.oAmt > 0.02) { pushTrail(G.trailR, oxS, S.oy); drawTrail(ctx, G.trailR, "90,12,18", S.oAmt, true); }
    if (S.oAmt > 0.01) {
      const poseOf = (kind) => kind === "worm" ? "swim"
        : kind === "centihorse" ? (oPose === "flee" ? "run" : oPose) : oPose;
      const drawO = (kind, a) => {
        if (a < 0.01) return;
        F.drawTitan(ctx, oxS, oFootOf(hOf(kind)), hOf(kind), kind, {
          a, face: S.oFace, pose: poseOf(kind), reach: oReach || look, look,
          air: S.oAir, speed: oSpeed,
        });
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

    /* ---- beams, from hands and staff-gems, not centres --------- */
    if (S.fightW > 0.05 && S.oAmt > 0.05) {
      const mHand = godHand("almur", mX, mYFoot, hM, S.mFace, oEyeX, oEyeY, 0, 0, mMo);
      const aHand = godHand("maelu", aX, aYFoot, hA, S.aFace, oEyeX, oEyeY);
      drawBeam(ctx, mHand.x, mHand.y, oEyeX, oEyeY, S.strikeM * S.fightW * S.mAmt);
      drawTintBeam(ctx, aHand.x, aHand.y, oEyeX, oEyeY, "255,206,80", S.strikeA * S.fightW * S.aAmt);
    }

    if (S.lock > 0.28 && S.lock < 0.88 && S.mAmt > 0.08 && S.aAmt > 0.08) {
      const p = 1 - Math.abs(S.lock - 0.58) / 0.30;
      if (p > 0) {
        G.flash = Math.max(G.flash, p * 0.7);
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
        { gx: mdG.gx, gy: mdG.gy, bx: mdX, by: mdYFoot, amt: S.mdAmt, rgb: "200,32,40", strike: S.fallStrikes[0] },
        { gx: cG.gx, gy: cG.gy, bx: cX, by: cYFoot, amt: S.cAmt, rgb: "170,60,40", strike: S.fallStrikes[1] },
        { gx: aelG.gx, gy: aelG.gy, bx: aelX, by: aelYFoot, amt: S.aelAmt, rgb: "250,215,120", strike: S.fallStrikes[2] },
        { gx: vG.gx, gy: vG.gy, bx: vX, by: vYFoot, amt: S.vAmt, rgb: "140,70,210", strike: S.fallStrikes[3] * vFront },
        { gx: hX, gy: hYFoot, bx: hX, by: hYFoot, amt: S.hAmt, rgb: "220,30,36", strike: S.fallStrikes[4] },
      ];
      for (const f of five) {
        if (f.amt < 0.15) continue;
        drawTintBeam(ctx, f.gx, f.gy, oEyeX, oEyeY, f.rgb, f.strike * f.amt * S.oAmt);
        if (G.clashCool <= 0 && Math.hypot(f.bx - oEyeX, f.by - oEyeY) < 44) {
          G.flash = Math.max(G.flash, 0.4);
          G.shake = Math.max(G.shake, 0.6);
          G.zoomKick = Math.max(G.zoomKick, 0.03);
          G.clashCool = 0.16;
          G.rings.push({ x: (f.bx + oEyeX) * 0.5, y: (f.by + oEyeY) * 0.5, r: 10, a: 1 });
        }
      }
    }

    if (R) R.drawOver(ctx, S, { mdG, cG, aelG, vG });

    if (S.et > 0.12 && S.mAmt > 0.2 && (S.oAmt > 0.2 || S.etSearch > 0)) {
      const mHand = godHand("almur", mX, mYFoot, hM, S.mFace, oEyeX, oEyeY, mLean, mSearch, mMo);
      // searching, Obrokxus gone: the weak 0.35 beam keeps drawing toward where he slipped away
      // the beam swings with his head sweep about the jaws
      const sw = window.GenFig.almurSweep({ search: mSearch }), sc = Math.cos(sw), ss = Math.sin(sw);
      const bdx = oEyeX - mHand.x, bdy = oEyeY - mHand.y;
      drawBeam(ctx, mHand.x, mHand.y, mHand.x + bdx * sc - bdy * ss, mHand.y + bdx * ss + bdy * sc, Math.max(S.etStrike * Math.min(S.oAmt, S.mAmt), 0.35 * S.etSearch * S.mAmt));
      const dx = mX - oEyeX, dy = S.my - oEyeY;
      if (Math.hypot(dx, dy) < 40 && G.clashCool <= 0) {
        G.flash = 0.4;
        G.shake = Math.max(G.shake, 0.45);
        G.zoomKick = Math.max(G.zoomKick, 0.03);
        G.clashCool = 0.2;
        G.rings.push({ x: (mX + oEyeX) * 0.5, y: (S.my + oEyeY) * 0.5, r: 8, a: 0.85 });
      }
    }

    /* Obrokxus's lash: a dark bolt from his eye to Mordrial's chest,
       right before he sinks back into the ground */
    if (S.fall < 0.5) { lashLatch = false; darkLatch = false; }
    if (S.lashM > 0) {
      const mdChestX = mdX, mdChestY = mdYFoot - 0.6 * hMd;
      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      ctx.lineCap = "round";
      ctx.globalAlpha = S.lashM;
      ctx.strokeStyle = "rgba(16,3,5,0.95)";
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(oEyeX, oEyeY); ctx.lineTo(mdChestX, mdChestY); ctx.stroke();
      ctx.strokeStyle = "rgba(150,18,24,0.9)";
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(oEyeX, oEyeY); ctx.lineTo(mdChestX, mdChestY); ctx.stroke();
      ctx.restore();
      if (S.lashM > 0.5 && !lashLatch) {
        lashLatch = true;
        G.flash = 0.7;
        G.shake = Math.max(G.shake, 0.9);
        G.zoomKick = Math.max(G.zoomKick, 0.04);
        G.rings.push({ x: mdChestX, y: mdChestY, r: 10, a: 1 });
      }
    }
    if (S.mdDark > 0.5 && !darkLatch) {
      darkLatch = true;
      G.rings.push({ x: mdX, y: mdYFoot, r: 10, a: 1 });
    }

    /* clash: flee's contact test lives apart from its beam draw, as
       it always has; fall's and eternity's are folded into theirs above */
    if (S.fightW > 0.3 && S.oAmt > 0.2) {
      const hits = [[mX, S.my, S.mAmt], [aX, S.ay, S.aAmt]];
      for (const hit of hits) {
        if (hit[2] < 0.2 || G.clashCool > 0) continue;
        if (Math.hypot(hit[0] - oEyeX, hit[1] - oEyeY) < 42) {
          G.flash = Math.max(G.flash, 0.5);
          G.shake = Math.max(G.shake, 0.6);
          G.zoomKick = Math.max(G.zoomKick, 0.03);
          G.clashCool = 0.24;
          G.rings.push({ x: (hit[0] + oEyeX) * 0.5, y: (hit[1] + oEyeY) * 0.5, r: 10, a: 1 });
        }
      }
    }

    if (S.fleeLin > 0.08 && S.fleeLin < 0.96) G.shake = Math.max(G.shake, 0.10);
    if (S.war > 0.05 && S.war < 0.95) G.shake = Math.max(G.shake, 0.14);
    if (S.ritual > 0.1) G.shake = Math.max(G.shake, 0.22 * S.ritual + 0.25 * S.drain * S.ritual);
    if (S.fallBeat) G.shake = Math.max(G.shake, 0.20 + S.fall * 0.22);
    if (S.etBeat) G.shake = Math.max(G.shake, 0.20 + S.etLin * 0.22);
    if (S.dieM > 0.05 && S.dieM < 0.7) G.shake = Math.max(G.shake, 0.55);

    const nameUp = S.et > 0 ? 0 : 1;
    drawName(ctx, mdX, mdFront && Math.abs(mdX - cX) < 0.12 * G.H && Math.abs(mdYFoot - cYFoot) < 17 ? Math.max(mdYFoot, cYFoot) + 29 : mdYFoot + 12,   /* under Cadmus's 15 px label when they share a spot */
      S.mdAmt * (1 - S.dieM) * nameUp, "MORDRIAL", 0);
    drawName(ctx, cX, cYFoot + 12, Math.max(S.cAmt, S.cMortal || 0) * nameUp, "CADMUS", 0);
    drawName(ctx, aelX, aelYFoot + 12, Math.max(S.aelAmt, S.aelChild || 0) * nameUp, "AELIUS", 0);
    drawName(ctx, vX, vYFoot + 12, Math.max(S.vAmt, S.vTaint || 0) * nameUp, "VELINDRA", 0);
    drawName(ctx, hX, hYFoot + 12, S.hAmt * nameUp, "THE HOUND", 0);
    drawName(ctx, oxS, mix(oyFootO, oGround, S.oHide) + 12, S.oAmt, "OBROKXUS", 0);
    drawName(ctx, mX, mYFoot + 12, S.mAmt, "ALMUR", 0);
    drawName(ctx, aX, aYFoot + 12, S.aAmt, "MAELU", 0);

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

  window.GenSaga = Object.assign(window.GenSaga || {}, { drawSaga, drawLiveWorld });
})();

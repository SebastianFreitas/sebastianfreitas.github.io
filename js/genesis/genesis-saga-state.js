/* js/genesis/genesis-saga-state.js — sagaAt: every saga-beat quantity for the current frame, consumed by genesis-saga.js */
(function () {
  const G = window.Gen;
  const { smooth, clamp, mix } = Util;
  /* vel34: jellyfish travel as a pure function of seconds t: from t0 to T one steady trip, speed easing in over r s
     (smoothstep), cruising flat, easing out over r s; no back-step, no overshoot, no settle; 0 before t0, exactly 1 from T */
  function travelK(t, t0, T, r) {
    if (t <= t0) return 0;
    if (t >= T) return 1;
    const vm = 1 / (T - t0 - r), s = (x) => x * x * x * (1 - x / 2);   /* s: integral of smoothstep, 1/2 at 1 */
    const u = t - t0, w = T - t;
    if (u < r) return vm * r * s(u / r);
    if (w < r) return 1 - vm * r * s(w / r);
    return vm * (r / 2 + (u - r));
  }
  const { MAIN_U, EAST_U, WEST_U, CITY_U, NEST_U, BURY_U, idxOf, since, linear } = G;
  /* how far (world u) each walk's end moves in `return`, so he ends behind
     the near buildings (measured at 1920x1080) */
  const CITY_END = { c: 0, ael: -0.008, v: 0, h: -0.0135 };
  const { mainSurfY, rexSurfY } = GenPaint;
  const aelFloY = new Float64Array(24);
  const { yWob } = GenVoid;
  const { chaseAt, chaseFightAt, escapeAt, ringFightAt } = GenRex;

  /* pathOnly: leaves out md (his cloak walks his whole path), for a caller that samples many times in one frame */
  /* who turns when in the fall: the side held at its start, then the seconds into the fall at which each turn is half done; each one flips the side.
     None closer than 0.7 s; Cadmus's fall clear of his casts (1.88-2.78, 4.35-5.23, 6.80-7.67 s); Mordrial's last is over before 6.7 s */
  const FALL_TURNS = { md: [1, 0.15, 1.93, 6.55], c: [1, 0.15, 1.73, 8.07], v: [-1, 1.25, 2.72, 5.63, 7.28] };

  /* who leans to what happens beside him: [seconds into the beat at which the change is half done, the new lean in radians
     (positive toward the side he faces), the ease length]. Cadmus: the mortal arrives, the rift opens, the pact strikes, Cadmus is born, the rift closes.
     Fall, Cadmus: into his casts, back from Obrokxus's blows at Mordrial, back as Mordrial hits the ground */
  const BEAT_LEANS = {
    cadmus: { md: [[0.75, 0.04, 0.5], [3.85, -0.03, 0.5], [5.83, -0.10, 0.24], [6.90, 0.05, 0.8], [9.50, 0, 0.8]] },
    fall: { c: [[1.98, 0.07, 0.3], [2.78, 0, 0.4], [3.10, -0.06, 0.24], [3.75, 0, 0.5], [4.45, 0.07, 0.3], [5.24, 0, 0.4],
      [5.56, -0.06, 0.24], [6.20, 0, 0.5], [6.90, 0.07, 0.3], [7.40, -0.07, 0.3], [7.77, 0, 0.3]] },
  };
  const leanAt = (rows) => rows.reduce((v, [t, lean, d], i) => v + (lean - (i ? rows[i - 1][1] : 0)) * smooth(clamp((G.local - t) / d + 0.5, 0, 1)), 0);

  function sagaAt(pathOnly) {
    if (G.beat < idxOf("flee")) return null;
    const flee = since("flee");
    const fleeLin = linear("flee");
    const war = since("war");
    const stall = since("stalemate");
    const lock = since("firstlock");
    const cad = since("cadmus"), ael = since("aelius"), vel = since("velindra");
    const four = since("four");
    const fifth = since("fifth");
    const cadL = linear("cadmus"), aelL = linear("aelius"), velL = linear("velindra"), fifthL = linear("fifth");
    const mid = (cad + ael + vel + four) / 4;
    const fall = linear("fall");
    const ret = since("return");
    const et = since("eternity");
    const etLin = linear("eternity");
    const fallBeat = G.beat === idxOf("fall");
    const etBeat = G.beat >= idxOf("eternity");
    /* the chase's own clock: it runs on past 1 through `now` */
    const etRun = etLin + Math.max(0, G.secs("now")) / G.beatDur("eternity");
    const span = Math.min(G.W, G.H);
    const godsOut = clamp((lock - 0.14) / 0.62, 0, 1);
    const fallIn = clamp(fall / 0.22, 0, 1);
    const up = smooth(clamp(fall / 0.22, 0, 1));
    const down = smooth(clamp((fall - 0.80) / 0.18, 0, 1));
    const air = up * (1 - down);
    /* the blow that kills him: the lash again, full over the buckle (in 7.0 to 7.52 s, out 7.55 to 8.1 s) */
    const blow = smooth(clamp((fall - 7 / 8.6) / (0.52 / 8.6), 0, 1)) * (1 - smooth(clamp((fall - 7.55 / 8.6) / (0.55 / 8.6), 0, 1)));
    const lashM = Math.max(blow, fall > 0.74 && fall < 0.82 ? Math.pow(Math.sin((fall - 0.74) / 0.08 * Math.PI), 2) : 0);
    const fallStrikes = [0, 0, 0, 0, 0];
    let vHit = 0, vHitT = -1, vRing = null;   /* vRing: her fall-ring height before the ground clamp, for her cloak's path samples */
    /* the fight against Obrokxus happens on vorgath's own ground —
       deep in the red zone, not walked back to the middle. Nest and
       duel share that ground; the duel spot sits a little short of
       the nest so the pit doesn't read as the battlefield itself. */
    const DUEL_U = MAIN_U + 0.30;

    /* ---- the land, before anything stands on it ----------------
       scar is what the war did to the shape of the ground: it only
       ever grows, and it stays. corrupt is the red laid over it,
       and that lifts once the fighting moves west. */
    let mainRise = 0;
    if (fleeLin > 0.58) mainRise = clamp((fleeLin - 0.58) / 0.42, 0, 1);
    if (war > 0) mainRise = 1;

    let scar = 0;
    if (war > 0) scar = mix(0, 0.30, clamp(war, 0, 1));
    if (stall > 0) scar = mix(0.30, 0.44, stall);
    if (lock > 0) scar = mix(0.44, 0.64, lock);
    if (mid > 0) scar = mix(0.64, 0.86, mid);
    if (fifth > 0) scar = mix(0.86, 0.95, fifth);
    if (fall > 0) scar = mix(0.95, 1, fall);
    if (ret > 0 || et > 0) scar = 1;

    let corrupt = scar;
    if (ret > 0) corrupt = mix(1, 0.07, smooth(clamp(ret / 0.72, 0, 1)));
    if (et > 0) corrupt = 0.07;

    /* the city fills west to east and finishes when the war does */
    let civAmt = 0;
    if (lock > 0.12) civAmt = mix(0, 0.32, clamp((lock - 0.12) / 0.88, 0, 1));
    if (mid > 0) civAmt = mix(0.32, 0.44, mid);
    if (fifth > 0) civAmt = mix(0.44, 0.50, fifth);
    if (fall > 0) civAmt = mix(0.50, 0.55, fall);
    if (ret > 0) civAmt = mix(0.55, 1, smooth(clamp(ret / 0.82, 0, 1)));
    if (et > 0) civAmt = 1;

    /* the city modernises after the war: towers rise through the return
       and the first moments of eternity */
    const modern = 0.75 * clamp((ret - 0.2) / 0.8, 0, 1) + 0.25 * clamp(etLin / 0.2, 0, 1);

    const gy = (lane, wu) => GenMain.surfYAt(wu == null ? MAIN_U : wu, mainRise, scar) - 12 - lane * 0.075 * G.H;
    const skyY = (u, y) => Math.min(y, mainSurfY(u, mainRise, scar) - 14);
    /* the orb in the fall beat, dt seconds ago */
    const fallOrb = (p, dt) => {
      const upP = smooth(clamp(p / 0.22, 0, 1));
      return {
        ou: mix(EAST_U, DUEL_U, clamp(p / 0.22, 0, 1)) + Math.sin(p * 14) * 0.04 * upP,
        oy: mix(yWob(0.2 - 1.35 * dt, 0.026), G.H * 0.40 + Math.sin(p * 11 + 1) * span * 0.05, upP)
          + 0.14 * G.H * smooth(clamp((p - 0.78) / 0.22, 0, 1)),
      };
    };
    const teachAt = (p) => Math.sin(Math.PI * clamp((p - 0.12) / 0.36, 0, 1));
    const ritualAt = (p) => smooth(clamp((p - 0.28) / 0.10, 0, 1)) * (1 - smooth(clamp((p - 0.84) / 0.10, 0, 1)));
    /* where Mordrial's feet are, from the beat values alone, so a past moment can be asked for too */
    const mdFeet = (four, fifthL, fall, ou, oy) => {
      let u = mix(MAIN_U - 0.02, MAIN_U - 0.14, four);
      let y = gy(0.10, u), strike = 0;
      const walkK = smooth(clamp(fifthL / 0.34, 0, 1)), y0 = gy(0.10, MAIN_U - 0.14);   /* y0: where `four` leaves him */
      if (fifthL > 0) {
        /* all four cross to the nest together for the Hound's birth,
           not just Cadmus; blend the endpoint heights rather than
           sampling the live terrain across that whole crossing, or
           they bob over every ripple of ground on the way. */
        u = mix(MAIN_U - 0.14, NEST_U - 0.10, walkK);
        y = mix(y0, gy(0.08, NEST_U - 0.10), walkK);
      }
      if (fall > 0) {
        if (fall >= 1) ({ ou, oy } = fallOrb(1, 0));   /* past the fall he lies where it left him, not round the chase's orb */
        const up = smooth(clamp(fall / 0.22, 0, 1));
        const dieM = smooth(clamp((fall - 0.76) / 0.20, 0, 1));
        const mdDrop = clamp((fall - 0.78) / 0.07, 0, 1);
        const mdBounce = -2 * Math.sin(Math.PI * clamp((fall - 0.915) / 0.025, 0, 1));
        const R0 = ringFightAt(0, fall, ou, oy, 1 - dieM);
        strike = R0.strike * up * (1 - dieM);
        const gU = NEST_U - 0.10;
        u = mix(gU, R0.u, up);
        const skyMd = skyY(u, mix(gy(0.08, gU), R0.y, up));
        y = mix(skyMd, gy(0.10, u), mdDrop * mdDrop) + mdBounce;
      }
      return { u, y, strike };
    };

    /* ---- the chase, and the flank that ends it -----------------
       Obrokxus is in front the whole way west and the two lights are
       behind him, because their positions ARE his position plus a
       gap. When the land comes up under them they do not walk past
       him on the ground: they cut up and over him and come down on
       the far side — the side their own city and their own armies
       (seraphin, malgrur) are on, with his (vorgath) left on his. */
    const C = chaseAt(fleeLin);
    const settle = smooth(clamp(fleeLin / 0.10, 0, 1));
    const F = chaseFightAt(fleeLin);
    let ou = C.ou, oy = mix(G.H * 0.36, yWob(0.2, 0.026), settle), oAmt = 0;
    if (et > 0) {
      const E = escapeAt(etRun);
      ou = E.ou;
      oy = E.oy;
      oAmt = E.oAmt;
    } else if (ret > 0) {
      oAmt = 0;
    } else if (fall > 0) {
      ({ ou, oy } = fallOrb(fall, 0));
      oAmt = mix(1, 0, clamp((fall - 0.86) / 0.14, 0, 1));
    } else {
      oAmt = 1;
      if (war <= 0) {
        ou = C.ou + F.ouOff * F.w;
        oy = mix(oy, F.oyAbs, F.w);
      }
    }
    if (et <= 0 && ret <= 0 && fall <= 0 && war <= 0) {
      const outO = smooth(clamp(fleeLin / 0.07, 0, 1));
      ou = mix(BURY_U, ou, outO);
      oy = mix(rexSurfY(BURY_U) + G.H * 0.03, oy, outO);
    }

    /* his forms: the blob turns into the centipede horse inside Rex
       (the slip) and runs as the horse; on the mainland he lies in the ground (oHide)
       with only his head and spines out; he comes up for the fight and
       leaves it as the floating worm. The painter draws oFrom at
       oAmt*(1-oMorph) and oForm at oAmt*oMorph. */
    let oFrom = "centihorse", oForm = "centihorse", oMorph = 1, oHide = 0, oAir = 0;
    if (et > 0) {
      oFrom = oForm = "worm";
    } else if (fall > 0) {
      oForm = "worm";
      oMorph = smooth(clamp((fall - 0.80) / 0.12, 0, 1));
      oHide = 1 - up;
      oAir = air;
    } else if (war > 0) {
      oHide = smooth(clamp(war / 0.35, 0, 1));
    }

    let mu = C.mu;
    let my = yWob(1.1, 0.02) - G.H * 0.03, mAmt = 0;
    if (et > 0) {
      /* cross-faded out of the pose the return beat left him in, so
         the chase opens from where he already was instead of cutting */
      const E = escapeAt(etRun);
      const hand = smooth(clamp(etLin / 0.10, 0, 1));
      mu = mix(MAIN_U - 0.58, E.mu, hand);
      my = mix(yWob(1.4, 0.02), E.my, hand);
      mAmt = 1;
    } else if (ret > 0) {
      mAmt = smooth(clamp((G.secs("return") - 3.0) / 0.6, 0, 1));   /* solid 0.6 s after he appears */
      mu = mix(MAIN_U + 0.08, MAIN_U - 0.58, ret);
      my = yWob(1.4, 0.02);
    } else if (fleeLin > 0.02) {
      mAmt = clamp((fleeLin - 0.02) / 0.10, 0, 1) * (1 - smooth(clamp((lock - 0.88) / 0.12, 0, 1)));
      if (war <= 0) {
        mu = mix(C.mu, ou + F.mGap, F.w);
        my = mix(my, oy + F.myOff, F.w);
      }
      if (war > 0) {
        /* the flank: over the top, landing west of him */
        const k = smooth(clamp((war - 0.05) / 0.70, 0, 1));
        mu = mix(EAST_U + 0.17, WEST_U - 0.14, k);
        my -= Math.sin(k * Math.PI) * G.H * 0.17;
      }
      if (lock > 0) {
        mu = mix(WEST_U - 0.14, MAIN_U + 0.16, lock);
        my = mix(yWob(1.1, 0.018) - G.H * 0.03, yWob(0.8, 0.012), lock);
      }
    }
    if (et <= 0 && ret <= 0 && war <= 0) {
      const outM = smooth(clamp((fleeLin - 0.02) / 0.12, 0, 1));
      mu = mix(BURY_U, mu, outM);
      my = mix(rexSurfY(BURY_U) + G.H * 0.03, my, outM);
    }

    let au = C.au;
    let ay = yWob(2.6, 0.018) + G.H * 0.04, aAmt = 0;
    if (et > 0) {
      aAmt = 0;
    } else if (ret > 0) {
      aAmt = 0;
    } else if (fleeLin > 0.06) {
      aAmt = clamp((fleeLin - 0.06) / 0.10, 0, 1) * (1 - godsOut);
      if (war <= 0) {
        au = mix(C.au, ou + F.aGap, F.w);
        ay = mix(ay, oy + F.ayOff, F.w);
      }
      if (war > 0) {
        const k = smooth(clamp((war - 0.12) / 0.70, 0, 1));
        au = mix(EAST_U + 0.30, WEST_U - 0.02, k);
        ay -= Math.sin(k * Math.PI) * G.H * 0.23;
      }
      if (lock > 0) {
        au = mix(WEST_U - 0.02, MAIN_U + 0.20, lock);
        ay = mix(yWob(2.6, 0.016) + G.H * 0.035, yWob(0.9, 0.012), lock);
      }
    }
    if (et <= 0 && ret <= 0 && war <= 0) {
      const outA = smooth(clamp((fleeLin - 0.06) / 0.12, 0, 1));
      au = mix(BURY_U, au, outA);
      ay = mix(rexSurfY(BURY_U) + G.H * 0.03, ay, outA);
    }
    if (fleeLin > 0.02 && war < 0.108 && lock <= 0 && et <= 0 && ret <= 0) {
      /* the flee keeps Almur under the caption and under Maelu's box, also
         while the fight blends in and out (see chaseFightAt) */
      const hG = G.GOD_H * G.H, my0 = my, mu0 = mu, keep = 1 - smooth(clamp(war / 0.108, 0, 1));
      my = Math.max(my, G.H * 0.605 - 0.45 * hG, Math.min(G.H * 0.40, 300) + 1.17 * hG, Math.min(ay + 1.72 * hG + G.H * 0.016, G.H * 0.93 - 0.57 * hG));
      /* where Maelu is still low the two share a height: Almur steps west of her box instead */
      const ov = Math.min(my + 0.45 * hG + 0.12 * hG, ay + 0.45 * hG + 0.10 * hG + G.H * 0.016) - Math.max(my + 0.45 * hG - 1.62 * hG, ay + 0.45 * hG - 1.42 * hG);
      const sepU = (1.65 * hG + G.H * 0.016) / (G.sx(1) - G.sx(0));
      mu = mix(mu, Math.min(mu, au - sepU), smooth(clamp(ov / (0.5 * hG), 0, 1)));
      /* the war eases him from the held place to its own over its first second */
      my = mix(my0, my, keep);
      mu = mix(mu0, mu, keep);
    }

    const born = clamp((lock - 0.42) / 0.40, 0, 1);
    const dieM = smooth(clamp((fall - 0.76) / 0.20, 0, 1));
    /* a body falling with weight: drops upright (gravity, a slight sway), buckles on impact, topples
       with accelerating rotation past flat, then settles with one small bounce; mdFall is tilt / (PI/2) */
    const mdDrop = clamp((fall - 0.78) / 0.07, 0, 1);
    const mdBuck = clamp((fall - 0.85) / 0.02, 0, 1);
    const mdTop = clamp((fall - 0.87) / 0.045, 0, 1);
    const mdSet = clamp((fall - 0.915) / 0.025, 0, 1);
    const mdFall = 0.07 * Math.sin(2 * Math.PI * mdDrop) + mdTop * mdTop * 1.0667 - 0.0667 * smooth(mdSet);
    const mdSlump = (1 - Math.pow(1 - mdBuck, 3)) * (1 - 0.7 * smooth(mdSet));
    const mdDark = smooth(clamp((fall - 0.86) / 0.10, 0, 1));
    const feet = mdFeet(four, fifthL, fall, ou, oy);
    const mdU = feet.u, mdY = feet.y;
    /* solid until he has all but stopped (7.91 s), then down to a quarter by 8.56 s; mdDark keeps its own clock (the ring) */
    let mdAmt = born * (1 - 0.75 * smooth(clamp((fall - 0.92) / 0.075, 0, 1)));
    const walkK = smooth(clamp(fifthL / 0.34, 0, 1));
    if (fall > 0) fallStrikes[0] = feet.strike;
    /* ael-w1: Aelius's path is a closed form of the time tl (seconds from the fifth beat's start; the fall beat follows, then the return),
       so lag can ask where he was. ael-p2a: he flies at one even speed: the normalised integral of
       smoothstep(t/0.4) * smoothstep((3.57 - t)/0.4), t in seconds of the beat */
    const aelFD = G.BEATS[idxOf("fifth")].dur, aelFALLD = G.BEATS[idxOf("fall")].dur, aelRETD = G.BEATS[idxOf("return")].dur;
    const aelTl = G.beat === idxOf("fifth") ? fifthL * aelFD : fallBeat ? aelFD + fall * aelFALLD : G.beat === idxOf("return") ? aelFD + aelFALLD + G.local : null;
    /* outside those three beats he stands on the frame's own ground */
    const aelNow = aelTl != null ? aelTl : fifthL * aelFD + fall * aelFALLD + linear("return") * aelRETD;
    const aelR = (s) => s * s * s - s * s * s * s / 2;
    const aelAt = (tl) => {
      const fl = clamp((tl - aelFD) / aelFALLD, 0, 1), rt = clamp(tl - aelFD - aelFALLD, 0, 6.46);
      const sc = aelTl == null ? scar : rt > 0 ? 1 : fl > 0 ? mix(0.95, 1, fl) : mix(0.86, 0.95, smooth(clamp(tl / aelFD, 0, 1)));
      const gAt = (lane, wu) => GenMain.surfYAt(wu, mainRise, sc) - 12 - lane * 0.075 * G.H;
      const aelT = clamp(tl, 0, 3.57);
      const aelK = (aelT < 0.4 ? 0.4 * aelR(aelT / 0.4) : aelT < 3.17 ? 0.2 + (aelT - 0.4) : 3.17 - 0.4 * aelR((3.57 - aelT) / 0.4)) / 3.17;
      let u = mix(MAIN_U - 0.32, NEST_U - 0.20, aelK);
      let y = mix(gAt(0.02, MAIN_U - 0.32), gAt(0.00, NEST_U - 0.20), aelK);
      if (rt > 0) {
        /* the walk west into the city */
        const aelU0 = NEST_U - 0.20;
        const aelHome = (rt < 0.4 ? 0.4 * aelR(rt / 0.4) : rt < 6.06 ? 0.2 + (rt - 0.4) : 6.06 - 0.4 * aelR((6.46 - rt) / 0.4)) / 6.06;
        u = mix(aelU0, CITY_U + 0.34 + CITY_END.ael, aelHome);
        y = mix(gAt(0.00, aelU0), gAt(0.02, CITY_U + 0.34 + CITY_END.ael), aelHome);
      } else if (fl > 0) {
        /* the ring fight: Obrokxus where he was then (his height wobbles on the clock while he rises) */
        const upT = smooth(clamp(fl / 0.22, 0, 1)), airT = upT * (1 - smooth(clamp((fl - 0.80) / 0.18, 0, 1)));
        const cu = mix(EAST_U, DUEL_U, clamp(fl / 0.22, 0, 1)) + Math.sin(fl * 14) * 0.04 * upT;
        const cy = mix(yWob(0.2 - 1.35 * (aelNow - tl), 0.026), G.H * 0.40 + Math.sin(fl * 11 + 1) * span * 0.05, upT)
          + 0.14 * G.H * smooth(clamp((fl - 0.78) / 0.22, 0, 1));
        const Ra = ringFightAt(2, fl, cu, cy, 1);
        let aelFlo = 1e9, aelFloW = 0, aelWSum = 0;
        const aelJ0 = Math.floor((cu - 0.24) / 0.025) + 1, aelJ1 = Math.ceil((cu + 0.24) / 0.025) - 1;
        for (let j = aelJ0; j <= aelJ1; j++) {
          if (Math.abs(j * 0.025 - cu) >= 0.24) continue;
          const yi = mainSurfY(j * 0.025, mainRise, sc);
          aelFloY[j - aelJ0] = yi;
          aelFlo = Math.min(aelFlo, yi);
        }
        for (let j = aelJ0; j <= aelJ1; j++) {
          if (Math.abs(j * 0.025 - cu) >= 0.24) continue;
          const cs = Math.cos(Math.PI * (j * 0.025 - cu) / 0.48), w = cs * cs;
          aelWSum += w;
          aelFloW += w * Math.exp(-(aelFloY[j - aelJ0] - aelFlo) / 8);
        }
        const aelFloor = aelFlo - 8 * Math.log(aelFloW / aelWSum) - 14;
        /* a dive of the ring may lower his line, never lift it: compare with the undived y (ringFightAt's strike radius taken back out) */
        const aelRy = Math.max(Ra.y, cy + (Ra.y - cy) / mix(1, 0.014 / 0.19, Ra.strike));
        const aelLo = Math.min(aelRy, aelFloor), aelSm = aelLo - 11 * Math.log(Math.exp(-(aelRy - aelLo) / 11) + Math.exp(-(aelFloor - aelLo) / 11));
        y = mix(y, aelSm, airT);
        u = mix(u, Ra.u, airT);
      }
      return { u, y };
    };
    /* the body fades where it lies, over the first 0.8 s of the return */
    if (ret > 0) mdAmt *= 1 - smooth(clamp(linear("return") * aelRETD / 0.8, 0, 1));

    const cWar = smooth(clamp((cadL - 0.56) / 0.20, 0, 1));
    const cMortal = clamp(cadL / 0.12, 0, 1) * (1 - cWar);
    const teach = teachAt(cadL);
    const pact = smooth(clamp((cadL - 0.36) / 0.14, 0, 1)) * (1 - smooth(clamp((cadL - 0.82) / 0.16, 0, 1)));
    const pactHit = cadL > 0.56 && cadL < 0.70 ? Math.sin(Math.PI * (cadL - 0.56) / 0.14) : 0;
    const aelWar = smooth(clamp((aelL - 0.54) / 0.22, 0, 1));
    const aelChild = clamp((aelL - 0.04) / 0.14, 0, 1) * (1 - aelWar);
    const bless = Math.sin(Math.PI * clamp((aelL - 0.20) / 0.52, 0, 1));
    /* ael-m3: once the blessing has reached him (and he has faded in) he casts: stream out, wrap climbing the child, the child stands */
    const aelHeal = Math.sin(Math.PI * clamp((aelL - 0.52) / 0.26, 0, 1));
    const aelCure = smooth(clamp((aelL - 0.62) / 0.08, 0, 1));
    const vCure = smooth(clamp((velL - 0.58) / 0.20, 0, 1));
    const vTaint = clamp((velL - 0.04) / 0.16, 0, 1) * (1 - vCure);
    const vHelp = Math.sin(Math.PI * clamp((velL - 0.34) / 0.40, 0, 1));
    const vForge = smooth(clamp((velL - 0.78) / 0.16, 0, 1)) * (1 - four);
    /* r2 (owner 12-17, "fix all"): Cadmus ends in the gap between Mordrial and the Hound, in front of him, so the tallest stands beside the next tallest;
       Velindra floats in the open sky right of the Hound, clear of the red root spikes */
    let cU = mix(MAIN_U - 0.24, NEST_U - 0.03, walkK);
    /* his walk outruns the eased camera and left him past the right edge;
       the live camera holds him inside 0.86 of the frame (zoom-aware),
       so he only slows, then lands on the same mark */
    let cAmt = cWar;
    /* r14a: Cadmus travels with weight. Everything below is a closed form of the time tl (seconds from the
       fifth beat's start; the fall beat follows at tl = fifth dur): the march (set-off dip, steps with a push
       surge, a soft stop and settle), the takeoff crouch, the descent and the landing dip. Y is in h, down positive. */
    const hCp = 0.13 * G.H, FD = G.BEATS[idxOf("fifth")].dur, FALLD = G.BEATS[idxOf("fall")].dur;
    const CU0 = MAIN_U - 0.24, CU1 = NEST_U - 0.03, TW = 0.34 * FD, LAND = 0.98 * FALLD, RETD = G.BEATS[idxOf("return")].dur;
    const pxU = (G.sx(1) - G.sx(0)) || 1;
    const spring = (t) => t <= 0 ? 0 : Math.pow(t / 0.3, 2) * Math.exp(2 * (1 - t / 0.3));
    const bump = (x, w) => { const s = Math.sin(Math.PI * clamp(x / w, 0, 1)); return s * s; };
    const marchP = (x) => {
      const t0 = 0.14, TT = TW - t0, ra = 0.55, rb = 0.7, vc = 1 / (TT - ra / 2 - rb / 2), xx = x - t0;
      const q = (s) => s * s * s - s * s * s * s / 2;
      if (xx <= 0) return 0;
      if (xx < ra) return vc * ra * q(xx / ra);
      if (xx < TT - rb) return vc * (ra / 2 + xx - ra);
      return xx >= TT ? 1 : 1 - vc * rb * q((TT - xx) / rb);
    };
    const cadAt = (tl) => {
      const o = { u: CU1, y: 0, lift: 0 };
      /* r14h: he flies. lift is the hem's height above the ground in h (up positive), without the float (F.cadFlo, drawn in the figure, every beat):
         a dip then a rise as he gathers speed, a drift past the mark and a damped settle (0.3 s) at each stop. No steps, no foot phase */
      const DIP = 0.025;
      if (tl < FD) {
        const x = Math.max(0, tl), P = marchP(x), e = 0.02, x0 = Math.max(0, x - e);
        const vn = (marchP(x + e) - marchP(x0)) / (x + e - x0) * ((TW - 0.14) - 0.275 - 0.35);
        o.u = mix(CU0, CU1, P) + 0.02 * hCp / pxU * spring(x - TW); o.y = mix(gy(0.14, CU0), gy(0.06, CU1), smooth(P));
        o.lift = 0.015 * vn - DIP * bump(x - 0.04, 0.2) - 0.01 * spring(x - TW);
        /* soft hold at the camera's edge: slow into it, not a hard clamp */
        if (G.beat === idxOf("fifth")) { const lim = G.cam + 0.36 / Math.max(1, G.zoom || 1), s0 = lim - 0.2, d = o.u - s0; if (d > 0) o.u = s0 + 0.2 * Math.tanh(d / 0.2); }
        return o;
      }
      const ft = tl - FD, fl = ft / FALLD, upc = smooth(clamp(fl / 0.22, 0, 1)), air = upc * (1 - smooth(clamp((fl - 0.80) / 0.18, 0, 1)));
      const Rc = ringFightAt(1, Math.min(1, fl), ou, oy, 1);
      o.u = mix(CU1, Rc.u, air); o.y = mix(gy(0.06, CU1), skyY(Rc.u, Rc.y), air);
      /* takeoff: the same dip then rise as at the set-off; the return after the fight settles on the same spring */
      o.lift = -0.008 * bump(ft, 0.3) - 0.015 * spring(ft - LAND);
      /* the hood stays on screen: a soft floor under the float's top (hood 1.446 h), 0.03 H under the frame's edge at the fall's zoom (closed form, plus the drawn zoom's lag and strike kick) */
      const z = Math.max(1, mix(1.10, 1.00, smooth(fl))) + 0.015, lim = G.H * (0.5 - 0.47 / z), Fl = window.GenFig.cadFlo;
      const E = lim - (o.y - (o.lift + Fl.FB + Fl.FA + 1.446) * hCp), k = 0.05 * hCp;
      o.cap = k * Math.log(1 + Math.exp(E / k)); o.y += o.cap;
      /* return beat: the settle runs on, and he glides west */
      if (ft > FALLD) {
        const rl = clamp((ft - FALLD) / RETD, 0, 1), home = smooth(clamp(smooth(rl) / 0.85, 0, 1));
        const ru0 = CU1, ru1 = CITY_U + 0.13 + CITY_END.c;
        o.u = mix(ru0, ru1, home); o.y = mix(gy(0.06, ru0), gy(0.10, ru1), home);
        o.lift += 0.015 * Math.sin(Math.PI * home);
      }
      return o;
    };
    const cTl = G.beat === idxOf("fifth") ? fifthL * FD : G.beat === idxOf("fall") ? FD + fall * FALLD : G.beat === idxOf("return") ? FD + FALLD + G.local : null;
    const c0 = cTl == null ? null : cadAt(cTl);
    const cMove = cTl > FD + FALLD ? null : c0;
    const cH = (tl) => { const c = cadAt(tl); return [c.u * pxU / hCp, (c.y - c.lift * hCp) / hCp]; };
    const cMo = { lift: 0, cap: 0, lag: null, lagEnd: 0 };
    if (c0) {
      const x0 = c0.u * pxU / hCp, y0 = (c0.y - c0.lift * hCp) / hCp;
      /* lag(dt): where he was dt seconds ago, from here, in h as [x, y]; from dt = lagEnd back it is the fifth beat's start */
      cMo.lag = (dt) => { const [x, y] = cH(Math.max(0, cTl - dt)); return [x - x0, y - y0]; };
      cMo.lagEnd = cTl;
      cMo.lift = c0.lift;
      cMo.cap = c0.cap || 0;
    }
    const aelP = aelAt(aelNow);
    const aelU = aelP.u, aelY = aelP.y;
    /* lag(dt): where he was dt seconds ago, from here, in h as [x, y]; from dt = lagEnd back it is the fifth beat's start */
    const aMo = { lag: null, lagEnd: 0 };
    if (aelTl != null) {
      const hA = 0.07 * G.H, pxA = G.sx(1) - G.sx(0);
      const x0 = aelU * pxA / hA, y0 = aelY / hA;
      aMo.lag = (dt) => { const c = aelAt(Math.max(0, aelTl - dt)); return [c.u * pxA / hA - x0, c.y / hA - y0]; };
      aMo.lagEnd = aelTl;
    }
    let aelAmt = aelWar;
    /* vel30 (owner 12-18, 25% slower): her own, slower walk clock; 3.57 s becomes 4.76 s */
    const vK = travelK(fifthL * 10.5, 0.45, 4.76, 0.7);
    let vU = mix(MAIN_U - 0.17, NEST_U + 0.20, vK);
    /* vel30 (owner 12-18, "shorter walk-in for Velindra only"): she outran the camera too and cast from
       past the right edge (2.8-4.8 s); the live camera holds her inside 0.92 of the frame, right of
       Cadmus's 0.86, so she slows, casts in view and lands on the same mark */
    let vHeld = false, vFree = null;   /* her fifth-beat path before the camera cap: what her cloak's clock samples */
    if (G.beat === idxOf("fifth")) {
      /* vel34: soft width 0.008 u, so it never touches her cruise (the free path reaches the cap only in her ease-out, from about 4.0 s); vel31: a soft min (0.02 u) instead of a hard one, so she eases off the camera's hold onto her mark rather than
         stopping dead; while it still holds her more than 0.004 u short of her path she has not arrived (no cast yet) */
      const cap = G.cam + 0.42 / Math.max(1, G.zoom || 1), z = (cap - vU) / 0.008;
      vFree = vU;
      vU = cap - 0.008 * (z > 30 ? z : Math.log1p(Math.exp(z)));
      vHeld = vFree - vU > 0.004;
    }
    let vAmt = vCure;
    /* same terrain-bob fix as Mordrial above, for all three */
    let cY = mix(gy(0.14, MAIN_U - 0.24), gy(0.06, NEST_U - 0.03), walkK);
    if (cMove && G.beat === idxOf("fifth")) { cU = cMove.u; cY = cMove.y; }
    let vY = mix(gy(0.20, MAIN_U - 0.17), gy(0.22, NEST_U + 0.20), vK);
    /* through the fight itself they hold their ground at the nest
       (cU/aelU/vU keep the "fifth" end value, since `fifth` is
       already at 1 by the time `fall` starts) instead of drifting
       back toward the middle. */
    if (fall > 0 && ret <= 0) {
      const Rc = ringFightAt(1, fall, ou, oy, 1);
      const Ra = ringFightAt(2, fall, ou, oy, 1);
      const Rv = ringFightAt(3, fall, ou, oy, 1);
      fallStrikes[1] = Rc.strike * air;
      fallStrikes[2] = Ra.strike * air;
      fallStrikes[3] = Rv.strike * air;
      const cY0 = cY, vY0 = vY, cU0 = cU;
      cY = mix(cY0, skyY(Rc.u, Rc.y), air);
      cU = mix(cU, Rc.u, air);
      if (cMove && fallBeat) { cU = cMove.u; cY = cMove.y; }
      vY = mix(vY0, skyY(Rv.u, Rv.y), air);
      vU = mix(vU, Rv.u, air);
      vRing = { y: Rv.y, top: skyY(Rv.u, Infinity), k: 1 - up, air };
      /* vel-anim-7d: she is hit at the fall beat's start; a closed-form recoil (decaying spring) pushes her back and up, gone by 0.9 s so the ring path takes over without a pop.
         vel32: an impulse, critically damped ((t/0.135) e^(1 - t/0.135)): offset 0 on the cut, knocked away from Obrokxus first (peak 0.07 u at 0.135 s), then eased back with no overshoot.
         cos put the full push on the cut (the clip only showed her sliding toward him); a sin spring overshot and whipped her back toward him at about 40 px a frame */
      if (fallBeat) {
        const th = fall * G.BEATS[idxOf("fall")].dur, rw = 1 - smooth(clamp((th - 0.6) / 0.3, 0, 1)), rc = (th / 0.135) * Math.exp(1 - th / 0.135) * rw;
        vHitT = th; vU += 0.07 * rc * (vU >= ou ? 1 : -1); vY -= 0.012 * G.H * rc;
        vHit = -0.22 * (th / 0.2) * Math.exp(1 - th / 0.2) * rw; /* vel33: critically damped, peak 0.22 rad at 0.2 s */
      }
    }
    if (ret > 0) {
      /* victory won, they walk west into the city they are about
         to disappear into */
      const home = smooth(clamp(ret / 0.85, 0, 1));
      /* vel34: one steady trip (ease in, cruise, ease out), not surges; the real clock (linear), since `ret` is itself eased */
      const homeV = travelK(linear("return") * 7.6, 0, 6.46, 0.7);
      const cU0 = NEST_U - 0.03, vU0 = NEST_U + 0.20;   /* the fifth beat's end marks (r2) */
      const cU1 = CITY_U + 0.13 + CITY_END.c, vU1 = CITY_U - 0.08 + CITY_END.v;
      cU = mix(cU0, cU1, home);
      vU = mix(vU0, vU1, homeV);
      cY = mix(gy(0.06, cU0), gy(0.10, cU1), home);
      vY = mix(gy(0.22, vU0), gy(0.20, vU1), homeV);
      /* solid while walking, each gone at the end of its own walk (tau t0 to t1) */
      const gone = (t0, t1) => G.beat === idxOf("return") ? 1 - smooth(clamp((G.local - t0) / (t1 - t0), 0, 1)) : 1;
      cAmt *= gone(5.3, 5.8);
      aelAmt *= gone(6.3, 6.7);
      vAmt *= gone(6.3, 6.7);
    }

    const nestU = NEST_U;
    const ritual = ritualAt(fifthL);
    const drain = smooth(clamp((fifthL - 0.46) / 0.42, 0, 1));
    const nestAmt = fifthL > 0
      ? clamp(fifthL * 2.4, 0, 1) * (1 - clamp((fifthL - 0.70) / 0.25, 0, 1))
      : 0;
    const houndBorn = clamp((fifthL - 0.62) / 0.26, 0, 1);
    /* the Hound stays at the fight too, instead of already walking
       west while Mordrial and Obrokxus are still at it */
    let hU = mix(nestU + 0.058, DUEL_U - 0.05, fallIn);
    let hY = mix(gy(-0.04, nestU + 0.058), gy(-0.06, DUEL_U - 0.05), fallIn);
    let hAmt = houndBorn;
    let hGo = 0;   /* 1 while he lopes home, 0 at either end of the walk */
    const hGU = hU, hGY = hY;   /* his ground spot, before the ring blend: where the attack's last bound lands */
    let hGone = 0;   /* h flown on the way home, for the cloak's wave */
    if (fall > 0 && ret <= 0) {
      const Rh = ringFightAt(4, fall, ou, oy, 1);
      fallStrikes[4] = Rh.strike * air;
      hY = mix(hY, skyY(Rh.u, Rh.y), air);
      hU = mix(hU, Rh.u, air);
    }
    let hCrouch = 0, hTrav = 0, hLopeX = 0, hWait = false;
    if (ret > 0) {
      /* he stands, crouches, and springs: a short quadratic ease-in to a cruise (V of the walk a second), then eased back onto the slow curve, which ends it */
      const tau = G.beat === idxOf("return") ? G.local : G.BEATS[idxOf("return")].dur;
      const T0 = 1.10, ramp = 0.35, V = 0.22, k = 0.03, t0 = Math.max(0, tau - T0);
      const base = smooth(clamp(ret / 0.85, 0, 1)), line = V * (t0 < ramp ? t0 * t0 / (2 * ramp) : t0 - ramp / 2);
      const d = tau < 4 ? line - base : -1;
      const homeH = tau < 2.4 || d >= k ? line : d <= -k ? base : base + (d + k) * (d + k) / (4 * k);
      hCrouch = smooth(clamp((tau - 0.83) / 0.17, 0, 1)) * (1 - smooth(clamp((tau - 1.02) / 0.18, 0, 1)));
      hWait = homeH === 0;
      const hU1 = CITY_U - 0.28 + CITY_END.h;
      hU = mix(DUEL_U - 0.05, hU1, homeH);
      hY = mix(gy(-0.06, DUEL_U - 0.05), gy(-0.06, hU1), homeH);
      /* he takes the hills: from the straight line onto the ground's mean height under his body, a little above the buildings' feet */
      let under = 0;
      for (let i = -4; i <= 4; i++) under += gy(0.04, hU + i * 0.028 * G.H / G.W) / 9;
      hY = mix(hY, under, smooth(clamp(homeH / 0.2, 0, 1)));
      hAmt = 1 - smooth(clamp((tau - 5.6) / 0.6, 0, 1));
      /* e: h (0.10 G.H) to the nearer end of his walk */
      const e = Math.min(Math.abs(hU - (DUEL_U - 0.05)), Math.abs(hU - hU1)) * G.W / (0.10 * G.H);
      hGo = smooth(clamp(e / 0.6, 0, 1));
      /* a whole number of cloak cycles over the walk, so neither end jumps */
      const L = Math.abs(hU1 - (DUEL_U - 0.05)) * G.W / (0.10 * G.H);
      hGone = Math.max(1, Math.round(0.14 * L)) / 0.14 * homeH;
      hTrav = L * homeH;
      hLopeX = hTrav + 0.55 * 2.4;   /* so he sets off at lope phase 0.55: hinds under him, about to drive */
    }

    /* Eldrin, the fifth beat's mortal witness: he walks in and drops
       before the four warlocks draw everything into him */
    const elU = mix(NEST_U - 0.24, NEST_U - 0.03, smooth(clamp((fifthL - 0.08) / 0.34, 0, 1)));
    const elDrop = smooth(clamp((fifthL - 0.44) / 0.12, 0, 1));
    const elAmt = fifthL > 0.06 ? clamp((fifthL - 0.06) / 0.06, 0, 1) * (1 - elDrop) : 0;
    const elY = gy(0.05, elU) + elDrop * 0.07 * G.H;

    /* facing: figures instead of discs need a direction to look. Obrokxus
       faces whoever he's nearest once the war starts; Almur and Maelu turn
       to face him once they've landed the flank. The warlocks and the
       hound face the way they're walking, and turn to face him instead
       once the ring fight starts. */
    const inFour = G.beat === idxOf("four");
    const inFifth = G.beat === idxOf("fifth");
    const inReturn = G.beat === idxOf("return");
    const inFall = G.beat === idxOf("fall");
    const inCad = G.beat === idxOf("cadmus"), inAel = G.beat === idxOf("aelius"), inVel = G.beat === idxOf("velindra");
    const sgn = (d) => d > 0 ? 1 : -1;

    let oFace = -1;
    if (war > 0) {
      const opp = [[mu, mAmt], [au, aAmt], [mdU, mdAmt], [cU, cAmt], [aelU, aelAmt], [vU, vAmt], [hU, hAmt]];
      let nearU = null, nearD = Infinity;
      for (const o of opp) {
        if (o[1] < 0.02) continue;
        const d = Math.abs(o[0] - ou);
        if (d < nearD) { nearD = d; nearU = o[0]; }
      }
      oFace = nearU == null ? 1 : sgn(nearU - ou);
    }
    if (et > 0) oFace = -1;   /* the worm runs west, away from him */
    const mFace = (ret > 0 || et > 0) ? -1 : (lock > 0 || G.beat === idxOf("firstlock")) ? 1 : -1;   /* he walks west in the return and flies west after it */
    const aFace = (lock > 0 || G.beat === idxOf("firstlock")) ? 1 : -1;

    const ringMd = fall > 0;
    const ringOthers = fall > 0 && ret <= 0;
    let mdFace = ringMd ? sgn(ou - mdU) : (inCad || inAel || inVel || inFour) ? -1 : inFifth ? sgn(nestU - mdU) : sgn(ou - mdU);
    let cFace = ringOthers ? sgn(ou - cU) : inCad ? (cadL < 0.40 ? 1 : -1) : inVel ? 1 : inFifth ? sgn(nestU - cU) : (inReturn || etBeat) ? -1 : sgn(ou - cU);
    const aelFace = ringOthers ? sgn(ou - aelU) : inAel ? 1 : inFifth ? sgn(nestU - aelU) : inReturn ? -1 : sgn(ou - aelU);
    let vFace = ringOthers ? sgn(ou - vU) : inVel ? -1 : inFifth ? sgn(nestU - vU) : inReturn ? -1 : sgn(ou - vU);
    const hFace = ringOthers ? sgn(ou - hU) : inReturn ? -1 : sgn(ou - hU);

    /* turns: a signed value crossing 0 (the painter gets its sign, the draw squeezes by its size). A new beat's rule
       eases in from the last beat's over 0.3 s; the fall's turns come from FALL_TURNS below */
    let mdM = mdFace, cM = cFace, vM = vFace, cTurn = null, mdTurn = null, vTurn = null, mdTurnM = mdFace, vTurnM = vFace;
    if (G.beat >= idxOf("cadmus") && G.beat <= idxOf("return")) {
      const b = G.beat - 1, k = clamp(G.local / 0.3, 0, 1), fe = inReturn && k < 1 ? fallOrb(1, 0).ou : ou;
      const was = (x, velF) => b === idxOf("velindra") ? velF : b === idxOf("fifth") ? sgn(nestU - x) : sgn(fe - x);
      const mdWas = b >= idxOf("cadmus") && b <= idxOf("four") ? -1 : was(mdU, -1);
      const cWas = b === idxOf("cadmus") ? -1 : was(cU, 1);
      mdM = mix(mdWas, mdFace, k);
      cM = cFace;
      /* Cadmus turns through a front view over 0.45 s: [the side held first, when each turn starts] */
      let cSide = !inCad && cWas !== cFace ? cWas : cFace, cStarts = !inCad && cWas !== cFace ? [0] : [];
      const vWas = was(vU, -1);
      vM = mix(vWas, vFace, k);
      let mdSide = mdWas !== mdFace ? mdWas : mdFace, mdStarts = mdWas !== mdFace ? [0] : [];
      let vSide = vWas !== vFace ? vWas : vFace, vStarts = vWas !== vFace ? [0] : [];
      if (inFifth) { vSide = 1; vStarts = [3.375]; }   /* right from the cut, then left, centred on 3.60 s as the Hound's nest falls behind her */
      /* through the return he keeps the side he had 6.7 s into the fall */
      const hold = 6.7 / G.BEATS[idxOf("fall")].dur;
      if (fall >= hold) { const o = fallOrb(hold, 0); mdM = sgn(o.ou - mdFeet(1, 1, hold, o.ou, o.oy).u); mdSide = mdM; mdStarts = []; }
      if (inFall) {
        const turned = ([side0, ...ts]) => ts.reduce((m, t) => m * clamp((t - G.local) / 0.15, -1, 1), side0);   /* 0.15 s each side of the turn time: 0.3 s full to full */
        mdM = turned(FALL_TURNS.md); vM = turned(FALL_TURNS.v);
        const starts = ([side0, ...ts]) => [side0, ts.map((t) => Math.max(0, t - 0.225))];   /* centred on the turn time, none before the beat */
        [cSide, cStarts] = starts(FALL_TURNS.c); [vSide, vStarts] = starts(FALL_TURNS.v); [mdSide, mdStarts] = starts(FALL_TURNS.md);
        mdStarts[mdStarts.length - 1] = Math.min(mdStarts[mdStarts.length - 1], 6.25);   /* over by 6.7 s: he is hit after it */
      }
      /* m: the facing from 1 to -1, eased at both ends; turn: its parts while one runs, else null */
      const turnOf = (side0, starts, swing) => {
        const at = (a, b) => starts.reduce((m, t) => m * (1 - 2 * smooth(clamp((G.local - t - a) / (b - a), 0, 1))), side0);   /* each turn running from a to b seconds after its start */
        /* the hood leads, the hem follows; sw: the hem's swing (canvas, h), behind the turn then past it once */
        let sw = 0, side = side0;
        for (const t of starts) {
          side = -side;
          const u = clamp((G.local - t - 0.06) / 0.54, 0, 1);
          sw -= side * swing * Math.sin(2 * Math.PI * u) * (1 - u);
        }
        const m = at(0, 0.45), hood = at(0, 0.37), hem = at(0.08, 0.45);
        const t0 = starts.filter((t) => G.local >= t).pop(), u = t0 === undefined ? 1 : clamp((G.local - t0) / 0.45, 0, 1);   /* the running turn's linear progress */
        return { m, turn: sw || [m, hood, hem].some((v) => Math.abs(v) < 1) ? { body: m, hood, hem, sw, u } : null };
      };
      ({ m: cM, turn: cTurn } = turnOf(cSide, cStarts, 0.022));   /* Cadmus is drawn with these; the next two are only published */
      ({ m: mdTurnM, turn: mdTurn } = turnOf(mdSide, mdStarts, 0));   /* no swing: his cloak has its own motion */
      ({ m: vTurnM, turn: vTurn } = turnOf(vSide, vStarts, 0.022));
      mdFace = mdM < 0 ? -1 : 1; cFace = cM < 0 ? -1 : 1; vFace = vM < 0 ? -1 : 1;
    }
    const mdLean = inCad ? leanAt(BEAT_LEANS.cadmus.md) * mdM : 0;
    const cLean = inFall ? leanAt(BEAT_LEANS.fall.c) * cM : 0;
    /* mortal Cadmus turns at 4.0 s */
    const cMortalM = inCad ? mix(1, -1, clamp((G.local - 4) / 0.3, 0, 1)) : 1;

    /* movement flags: true only while a figure's u target is actually
       changing this beat, so the walk/run cycle doesn't play while they
       stand still or while they're airborne in the ring fight */
    const walkingIn = inFifth && fifthL < 0.34;
    const mdWalk = inFour || walkingIn;
    const cWalk = walkingIn || (inReturn && linear("return") < 0.76);
    const aelWalk = (inFifth && fifthL < 0.302) || (inReturn && linear("return") < 0.7974);
    const aelReady = !inFifth || fifthL >= 0.364;
    const vArrive = (inFifth && (fifthL < 0.453 + 0.06 || vHeld)) || (inReturn && linear("return") < 0.85);
    const vWalk = vArrive;

    let army = 0;
    if (war > 0) army = mix(0, 0.32, clamp(war, 0, 1));
    if (stall > 0) army = mix(0.32, 0.42, stall);
    if (lock > 0) army = mix(0.42, 0.55, lock);
    if (mid > 0) army = mix(0.55, 0.82, mid);
    if (fifth > 0) army = mix(0.82, 0.92, fifth);
    if (fall > 0) army = mix(0.92, 1, fall);
    if (ret > 0) army = mix(1, 0, clamp(ret / 0.55, 0, 1));
    if (et > 0) army = 0;

    if (etBeat) {
      /* the chase leaves. The land does not: it keeps its city and
         slides out of frame behind the camera. Mordrial, if still
         shown, fades over the first second; the others are gone from
         the beat's first instant (a paused seek sits on it). */
      const gone = 1 - smooth(clamp(etLin / 0.12, 0, 1));
      mdAmt *= gone;
      cAmt = aelAmt = vAmt = hAmt = 0;   /* already behind the city */
      aAmt = 0;
    }

    /* seconds from the fall beat's start (the lift-off, up) and to their touch-down (down ends at 0.98 of the beat), for the jump squash */
    const fallDur = G.BEATS[idxOf("fall")].dur;
    const fallT = G.beat === idxOf("fifth") ? -(1 - fifthL) * G.BEATS[idxOf("fifth")].dur
      : fallBeat ? fall * fallDur : G.beat === idxOf("return") ? fallDur + G.local : null;
    const landAt = 0.98 * fallDur;

    /* what drives Mordrial's cloak: formulas of beat time and path, nothing carried frame to frame */
    const mdCloak = () => {
      const STEP = 1 / 30, h = 0.117 * G.H;
      const start = (id) => G.BEAT_START[idxOf(id)], dur = (id) => Math.max(0.001, G.BEATS[idxOf(id)].dur);
      const at = (id, s) => clamp((s - start(id)) / dur(id), 0, 1);
      const now = G.BEAT_START[G.beat] + G.local;
      const feetAt = (s) => {
        const p = at("fall", s), o = fallOrb(p, now - s);
        return mdFeet(smooth(at("four", s)), at("fifth", s), p, o.ou, o.oy);
      };

      const T = now - start("fall");
      let S = 0;
      if (T > 0) {
        const tau = T - 7.31;
        if (T < 6.71) S = air;
        else if (tau < 0) S = 1;
        else if (tau < 0.45) S = 0.095 + 0.905 * Math.cos(Math.PI * tau / 0.45);
        else if (tau < 1.1) S = -0.81 * (1 - smooth((tau - 0.45) / 0.65));
      }

      /* the topple (7.48 to 7.87 s): the cloth lags the turn, swings through once when he stops, still by 8.41 */
      let turn = 0;
      if (T > 7.48 && T < 8.41) { const q = T - 7.87; turn = q < 0 ? smooth((T - 7.48) / 0.39) : q < 0.26 ? 0.2 + 0.8 * Math.cos(Math.PI * q / 0.26) : -0.6 * (1 - smooth((q - 0.26) / 0.28)); }

      let vx = 0, vy = 0;
      if (T < 7.48) {
        /* his speed over the last 0.27 s, weighted to the middle, so a strike's dive turns the hem over a few frames; it fades out by the knee buckle */
        let a = feetAt(now);
        [1, 2, 3, 4, 4, 3, 2, 1].forEach((w, k) => {
          const b = feetAt(now - (k + 1) * STEP);
          vx += w / 20 * clamp((G.sx(a.u) - G.sx(b.u)) / h / STEP, -3, 3);
          vy += w / 20 * clamp((a.y - b.y) / h / STEP, -3, 3);
          a = b;
        });
        const live = 1 - smooth(clamp((T - 7.31) / 0.17, 0, 1));
        vx *= live; vy *= live;
      }

      let gone = 0;
      const t0 = start("fifth"), t1 = Math.min(now, start("fall") + dur("fall"));
      if (t1 > t0) {
        let p = feetAt(t0), s0 = t0;
        for (let k = 1; s0 < t1; k++) {
          const s = Math.min(t0 + k * STEP, t1), q = feetAt(s);
          gone += Math.min(Math.hypot(G.sx(q.u) - G.sx(p.u), q.y - p.y) / h, 3 * (s - s0));
          p = q; s0 = s;
        }
      }

      /* the same three tests as mdPose, at any time */
      const casting = (s) => {
        if (teachAt(at("cadmus", s)) > 0.1 || ritualAt(at("fifth", s)) > 0.1) return true;
        const p = at("fall", s);
        return p > 0 && mdFeet(0, 0, p, 0, 0).strike > 0.05;
      };
      /* when casting last became v, looking back 12 s at most; the edge is found by halving */
      const turned = (s, v) => {
        for (let k = 1; k <= 360; k++) {
          if (casting(s - k * STEP) === v) continue;
          let lo = s - k * STEP, hi = s - (k - 1) * STEP;
          for (let i = 0; i < 20; i++) {
            const m = (lo + hi) / 2;
            if (casting(m) === v) hi = m; else lo = m;
          }
          return hi;
        }
        return null;
      };
      const rise = (age) => smooth(clamp(age / 0.5, 0, 1));
      const on = casting(now), edge = turned(now, on);
      let cast = on ? 1 : 0;
      if (edge !== null) {
        if (on) cast = rise(now - edge);
        else {
          const began = turned(edge - 1e-5, true);
          cast = (began === null ? 1 : rise(edge - began)) * (1 - rise(now - edge));
        }
      }
      return { S, cast, vx, vy, gone, turn };
    };

    return {
      md: mdAmt > 0.01 && !pathOnly ? mdCloak() : null,
      fallT, landAt, air, cMo, aMo,
      ouPin: DUEL_U + Math.sin(0.30 * 14) * 0.04, ou, oy, oAmt, oFrom, oForm, oMorph, oHide, oAir, mu, my, mAmt, au, ay, aAmt,
      mdU, mdY, mdAmt, mdFall, mdSlump, mdDark, cU, cY, cAmt, aelU, aelY, aelAmt, vU, vY, vAmt, vHit, vHitT, vPath: vFree ?? vU, vRing,
      nestU, nestAmt, hU, hY, hGU, hGY, hAmt, hGo, hGone, hCrouch, hTrav, hLopeX, hWait, army, civAmt, modern, corrupt, scar, mainRise,
      cityTau: G.beat === idxOf("return") ? G.local : null,
      flee, fleeLin, war, stall, lock, four, fifth, fall, ret, et, etLin, born, dieM, godsOut,
      cad, ael, vel, mid, cadL, aelL, velL, fifthL, cMortal, teach, pact, pactHit,
      aelChild, aelHeal, aelCure, bless, vTaint, vHelp, vForge, ritual, drain, hBorn: houndBorn,
      fightW: war > 0 ? 0 : F.w, strikeM: F.strikeM, strikeA: F.strikeA,
      cycM: F.cycM, cycA: F.cycA,
      etCyc: et > 0 ? escapeAt(etLin).cyc : 0, etCw: et > 0 ? escapeAt(etLin).cw : 0,
      fallStrikes, etStrike: et > 0 ? escapeAt(etLin).strike : 0, etSearch: et > 0 ? escapeAt(etLin).search : 0,
      fallBeat, etBeat, lashM, blow, elU, elDrop, elAmt, elY,
      oFace, mFace, aFace, mdFace, cFace, aelFace, vFace, hFace, mdM, cM, cTurn, vM, mdTurn, vTurn, mdTurnM, vTurnM, cMortalM, mdLean, cLean,
      mdWalk, cWalk, aelWalk, aelReady, vWalk, vArrive,
    };
  }

  window.GenSaga = Object.assign(window.GenSaga || {}, { sagaAt });
})();

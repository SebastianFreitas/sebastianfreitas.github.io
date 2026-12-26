/* genesis-open.js — the Mainland's opening beat (landfall), staged over
   sagaAt's state. at(t) is pure; y is a fraction of G.H without the bob,
   which stage() adds back. o = Obrokxus, m = Almur, a = Maelu. */
(function () {
  const G = window.Gen;
  const { MAIN_U, EAST_U, WEST_U, idxOf } = G;
  const { clamp, mix, smooth, hash1, mulberry } = Util;
  const T = 16;
  const FIGS = ["o", "m", "a"];
  const SHOTS = [1.0, 4.2, 5.5, 8.2, 10.9, 14.0];

  const on = () => G.beat === idxOf("landfall");

  /* paths are the figures' centres (a god's S y sits OFF under it); u = cam + screen x - 0.5 */
  const H0 = G.FLEE_START_U, C0 = MAIN_U - 0.08, D = C0 + 0.34, OFF = 0.2 * G.GOD_H;
  const uAt = (x, c) => c + x - 0.5;
  const ramp = (t, a, b) => smooth(clamp((t - a) / (b - a), 0, 1));
  /* cubic through keys [t, value, speed per second], held outside them */
  function curve(t, keys) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [t1, p1, v1] = keys[i];
      if (t > t1) continue;
      const [t0, p0, v0] = keys[i - 1];
      const h = t1 - t0, k = (t - t0) / h, k2 = k * k, k3 = k2 * k;
      return (2 * k3 - 3 * k2 + 1) * p0 + (k3 - 2 * k2 + k) * h * v0 + (3 * k2 - 2 * k3) * p1 + (k3 - k2) * h * v1;
    }
    return keys[keys.length - 1][1];
  }

  /* his run west: up to speed over 1.0-2.2, braking 8.4-9.9; V ends it on D */
  const V = (H0 - 0.03 - D) / 7.55;
  const rampInt = (k) => k * k * k - k * k * k * k / 2;
  function run(t) {
    const k = clamp((t - 8.4) / 1.5, 0, 1);
    const f = t < 2.2 ? 1.2 * rampInt(clamp((t - 1) / 1.2, 0, 1)) : t < 8.4 ? 0.6 + (t - 2.2) : 6.8 + 1.5 * (k - rampInt(k));
    return H0 - 0.03 - V * f;
  }
  /* his screen x while the camera rides with him (to 8.2) */
  function hisX(t) {
    if (t > 3.4) return mix(0.24, 0.20, ramp(t, 6.4, 8.2));
    const k = clamp((t - 1) / 2.4, 0, 1);
    return mix(0.57, 0.24, k * k * k * (k * (6 * k - 15) + 10));
  }
  /* his gait: 0 standing, 1 running. The legs' rate (rad/s) blends from standing to 10 per cruise second
     of ground covered, the body wave's from 2 to 9; both phases are those rates summed from 0, so none jumps */
  const gait = (t) => ramp(t, 0.9, 1.3) * (1 - ramp(t, 9.7, 10.2));
  const pace = (t) => t < 8.4 ? smooth(clamp((t - 1) / 1.2, 0, 1)) : 1 - smooth(clamp((t - 8.4) / 1.5, 0, 1));   /* run(t)'s speed over V */
  const STEP = 1 / 240;
  const PHASES = (function () {
    const leg = [0], wave = [0];
    for (let i = 1; i <= T / STEP; i++) {
      const t = (i - 0.5) * STEP, k = gait(t);
      leg.push(leg[i - 1] + mix(2.4, 10 * pace(t), k) * STEP);
      wave.push(wave[i - 1] + mix(2, 9, k) * STEP);
    }
    return { leg, wave };
  })();
  function phaseAt(a, t) {
    const x = clamp(t / STEP, 0, a.length - 1), i = Math.min(a.length - 2, Math.floor(x));
    return mix(a[i], a[i + 1], x - i);
  }
  /* while he burrows a phase eases, forward only, onto the clock firstlock draws it on (G.t * rate) */
  function phaseOnto(a, rate, t) {
    const turn = 2 * Math.PI, d = ((G.t - G.secs("landfall") + T) * rate - a[a.length - 1]) % turn;
    return phaseAt(a, t) + (d < 0 ? d + turn : d) * ramp(t, 14.9, 15.4);
  }
  const camU = (t) => t <= 1 ? H0 - 0.10 : t <= 8.2 ? run(t) + 0.5 - hisX(t) : curve(t, keys().cam);
  const bolt = (t) => ramp(t, 5.3, 5.5) * (1 - ramp(t, 5.5, 6.2));
  const hisU = (t) => t < 1 ? H0 - 0.03 * ramp(t, 0.5, 1)
    : t > 14.9 ? mix(D, EAST_U, ramp(t, 14.9, 15.4))   /* burrowing, unseen */
    : run(t) - 0.02 * bolt(t);

  const mouthY = () => GenPaint.rexSurfY(H0) / G.H;
  /* the ground's scar as stage draws it, up to firstlock's SCAR */
  const SCAR = 0.44;
  const scarAt = (t, full) => 0.30 * ramp(t, 9.9, 12.6) + (full - 0.30) * ramp(t, 12.6, 15.2);
  const groundY = (u, t) => GenMain.surfYAt(u, 1, scarAt(t, SCAR)) / G.H - 0.085;
  function hisY(t) {
    const K = keys(), mouth = K.mouth, up = mouth - 0.075;
    if (t < 1) {
      const k = clamp((t - 0.5) / 0.5, 0, 1);
      return mix(mouth + 0.03, up, smooth(k)) - 0.03 * Math.sin(Math.PI * k);
    }
    if (t < 8.4) {
      const air = curve(t, K.air);
      return t < 8.2 ? air + 0.03 * bolt(t) : mix(air, groundY(run(t), t), ramp(t, 8.2, 8.4));
    }
    const rear = 0.03 * ramp(t, 9.9, 10.15) * (1 - ramp(t, 10.15, 10.9));
    return mix(groundY(Math.max(D, run(t)), t) - rear, 0.36, ramp(t, 14.9, 15.4));
  }

  /* the gods: out of the mouth onto the line, over him, turn and settle on firstlock's marks */
  const EMERGE = { m: 2.5, a: 1.8 }, STOP = { m: 12.2, a: 12.6 };
  const MARK = { m: uAt(0.13, C0), a: uAt(0.26, C0) };
  const LINE = { m: 0.80, a: 0.55 }, AT82 = { m: 0.78, a: 0.52 };
  /* every curve's keys, built once per size */
  let K = null, KW = 0, KH = 0;
  function keys() {
    if (K && KW === G.W && KH === G.H) return K;
    KW = G.W; KH = G.H;
    const mouth = mouthY(), out = [3.4, 0.43, 0];
    K = {
      mouth,
      cam: [[8.2, run(8.2) + 0.30, -V], [10.9, C0 + 0.02, -0.02], [13.6, C0, 0]],
      air: [[1, mouth - 0.075, 0], out, [6.4, 0.43, 0], [8.2, 0.50, 0.1]],
      wind: [[4.8, 0, 0], [5.3, 0.02, 0], [5.5, 0.015, 0], [6.4, 0, 0]],
      outU: {}, onU: {}, outY: {}, onY: {},
    };
    for (const k of ["m", "a"]) {
      const over = k === "a"
        ? [[9.3, run(9.3), -0.57],[10.9, uAt(0.48, C0 + 0.02), -0.18]]
        : [[9.9, D, -0.6], [10.9, uAt(0.22, C0 + 0.02), -0.3]];
      K.outU[k] = [[EMERGE[k], H0, 0], [3.4, run(3.4) + LINE[k] - 0.24, -V]];
      K.onU[k] = [[8.2, uAt(AT82[k], run(8.2) + 0.30), -V], ...over,
        [STOP[k], MARK[k] - 0.04, 0], [13.6, MARK[k], 0], [14.5, MARK[k], 0],
        [15.3, WEST_U - (k === "m" ? 0.14 : 0.02), 0]];
      const end = (k === "m" ? 0.33 : 0.395) - OFF;
      /* they cross: her over, him holding his height past Obrokxus's head, then swooping under her feet
         (his 9.3 key lies on the old 8.2-9.9 curve, so nothing before it moves) */
      const mid = k === "a" ? [[9.3, 0.22, -0.1], [10.3, 0.105, 0], [10.9, 0.24, 0.08]]
        : [[9.3, 0.25429, -0.09668], [10.0, 0.227, 0.15], [10.25, 0.388, 0], [10.9, 0.30, -0.08]];
      K.outY[k] = [[EMERGE[k], mouth, -0.45], out];
      K.onY[k] = [out, [6.4, 0.43, 0], [8.2, 0.34, 0], ...mid, [13.6, end, 0]];
    }
    return K;
  }
  function godU(k, t) {
    if (t <= 3.4) return curve(t, keys().outU[k]);
    if (t <= 8.2) {
      const wind = k === "a" ? curve(t, keys().wind) : 0;
      return run(t) + mix(LINE[k], AT82[k], ramp(t, 6.4, 8.2)) - hisX(t) + wind;
    }
    return curve(t, keys().onU[k]);
  }
  function godY(k, t) {
    if (t <= 3.4) return curve(t, keys().outY[k]);
    const y = curve(t, keys().onY[k]);
    return k === "a" ? y - 0.02 * ramp(t, 4.8, 5.3) * (1 - ramp(t, 5.3, 6.4)) : y;
  }
  /* lean from acceleration, averaged over a tapered 0.7 s so it glides: positive when it gathers speed eastward */
  function bank(k, t) {
    const h = 1 / 60, w = 0.25;
    const speed = (x) => (godU(k, x + h) - godU(k, x - h)) / (2 * h);
    let a = 0;
    for (const d of [-0.1, 0, 0.1]) a += (speed(t + d + w) - speed(t + d - w)) / (2 * w) / 3;
    return clamp(0.25 * a, -0.35, 0.35);
  }

  /* the last answer is kept: callers only read it */
  let last = null, lastT = 0, lastW = 0, lastH = 0;
  function at(t) {
    if (last && lastT === t && lastW === G.W && lastH === G.H) return last;
    lastT = t; lastW = G.W; lastH = G.H;
    const fight = ramp(t, 5.3, 5.4) * (1 - ramp(t, 5.6, 5.9)), back = t >= 15.4;
    return last = {
      scar: scarAt(t, SCAR),
      u: { o: hisU(t), m: godU("m", t), a: godU("a", t) },
      y: { o: hisY(t), m: godY("m", t) + OFF, a: godY("a", t) + OFF },
      /* a god turns round over 0.4 s: between -1 and 1 he is seen part way, the sign is where he looks */
      face: { o: -1, m: mix(-1, 1, ramp(t, STOP.m - 0.2, STOP.m + 0.2)), a: mix(-1, 1, ramp(t, STOP.a - 0.2, STOP.a + 0.2)) },
      oHide: t < 14.3 ? 0.75 * ramp(t, 10.15, 10.9) - 0.15 * ramp(t, 12.6, 13.4) : mix(0.6, 1, ramp(t, 14.3, 14.9)),
      amt: { o: ramp(t, 0.5, 0.6), m: ramp(t, EMERGE.m, EMERGE.m + 0.2), a: ramp(t, EMERGE.a, EMERGE.a + 0.2) },
      cam: { u: camU(t) },
      bank: { m: bank("m", t), a: bank("a", t) },
      run: gait(t), legPhase: phaseOnto(PHASES.leg, 2.4, t), wavePhase: phaseOnto(PHASES.wave, 2, t),
      ramps: {
        fleeLin: back ? 1 : clamp((t - 0.5) / 7.9, 0, 1),
        war: back ? 1 : clamp((t - 9.9) / 2.6, 0, 1),
        stall: back ? 1 : clamp((t - 12.6) / 2, 0, 1),
        lock: 0, fightW: fight, strikeM: 0,
        ...(back ? {} : { strikeA: fight }),   /* from 15.4 sagaAt's own, which runs on the clock */
      },
    };
  }

  const nowT = () => clamp(G.secs("landfall"), 0, T);
  const now = () => at(nowT());
  const cam = () => ({ u: camU(nowT()) });

  /* the spikes' front out of D: [time, reach in u] per side; the last key covers the land */
  const FRONT = {
    west: [[10.3, 0], [10.9, 0.22], [14.5, 0.22], [15.05, D - MAIN_U + G.MAIN_HALF]],
    east: [[10.3, 0], [10.9, 0.15], [14.5, 0.15], [15.05, MAIN_U + G.MAIN_HALF - D]],
  };
  /* the row torn up toward the gods, SPIRES entry shape plus `up` / `down`: clumps of 1 to 3 from
     D - 0.10 west to D - 0.62, rising outward from him and sinking farthest first */
  const WAVE = (function () {
    const r = mulberry(9011);
    const at = [];
    for (let d = 0; at.length < 22; d += 0.03 + r() * 0.04)
      for (let n = 1 + Math.floor(r() * 3); n > 0 && at.length < 22; n--) at.push(d += 0.008 + r() * 0.008);
    return at.map((d) => {
      const k = (d - at[0]) / (at[at.length - 1] - at[0]);
      const du = mix(0.10, 0.62, k);
      /* Maelu crosses low over the far end: those stay short of her feet */
      const top = du < 0.38 ? 0.15 : du < 0.53 ? 0.095 : 0.07;
      return {
        u: (D - du - G.MAIN_U) / G.MAIN_HALF,
        w: 0.010 + r() * 0.016, h: Math.min(top, 0.05 + r() * 0.10), born: 0, lean: -(0.008 + r() * 0.032),
        teeth: 5 + Math.floor(r() * 4), ph: r() * 6.28, barb: r() < 0.6,
        up: mix(10.5, 11.4, k), down: mix(13.08, 12.4, k),
      };
    });
  })();

  function spikeFront(t, full) {
    const reach = (k) => {
      let r = 0;
      for (let i = 1; i < k.length; i++) r = mix(r, k[i][1], clamp((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]), 0, 1));
      return r;
    };
    /* seconds since the front passed du from D; negative before */
    const age = (du) => {
      const k = du < 0 ? FRONT.west : FRONT.east, d = Math.abs(du);
      for (let i = 1; i < k.length; i++)
        if (d <= k[i][1]) return t - mix(k[i - 1][0], k[i][0], (d - k[i - 1][1]) / (k[i][1] - k[i - 1][1]));
      return -1;
    };
    return { u0: D, west: reach(FRONT.west), east: reach(FRONT.east), age, full, t, wave: WAVE };
  }

  function stage(S) {
    const p = now();
    const t = G.secs("landfall");
    /* sagaAt's scar and army here are firstlock's start values: the land and the hosts ramp up to them */
    const full = S.scar;
    S.scar = S.corrupt = scarAt(t, full);
    S.army *= ramp(t, 12.6, 13.9);
    if (t < 15.4) S.spikeFront = spikeFront(t, full);
    const bob = (ph, amp) => GenVoid.yWob(ph, amp) - G.H * 0.36;
    /* the flight's own bob hands over to the resting one by 15.4 */
    const rest = ramp(G.secs("landfall"), 14.6, 15.4);
    S.ou = p.u.o; S.mu = p.u.m; S.au = p.u.a;
    S.oy = G.H * p.y.o + bob(0.2, 0.026) * rest;
    S.my = G.H * p.y.m + mix(bob(1.1, 0.012), bob(1.1, 0.018), rest);
    S.ay = G.H * p.y.a + mix(bob(2.6, 0.012), bob(2.6, 0.016), rest);
    Object.assign(S, p.ramps);
    S.oFace = p.face.o; S.mFace = p.face.m < 0 ? -1 : 1; S.aFace = p.face.a < 0 ? -1 : 1;
    S.oHide = p.oHide;
    S.oAmt = p.amt.o; S.mAmt = p.amt.m; S.aAmt = p.amt.a;
    S.open = true;
    return S;
  }

  const state = () => stage(GenSaga.sagaAt());

  /* a figure's centre in screen px: him lying in the ground sits at its surface */
  function centre(p, k) {
    let y = G.H * (p.y[k] - (k === "o" ? 0 : OFF));
    if (k === "o") y = mix(y, GenMain.surfYAt(p.u.o, 1, p.scar) - 12, p.oHide);
    return { x: (p.u[k] - p.cam.u + 0.5) * G.W, y };
  }

  const shows = (p, k) => p.amt[k] > 0.02 && !(k === "o" && p.oHide > 0.999);

  function audit() {
    const dt = 1 / 60, n = Math.round(T / dt);
    const minDist = {}, minAt = {}, maxMove = { o: 0, m: 0, a: 0, cam: 0 }, maxDv = { o: 0, m: 0, a: 0, cam: 0 };
    const flips = { o: [], m: [], a: [] }, maxBank = { m: 0, a: 0 }, bankAt = {}, bankPeak = { m: 0, a: 0 };
    /* the crossing, px at 1080 high, while their x ranges overlap: his top under her feet, his feet over Obrokxus's head */
    const px = G.H / 1080, clear = { maelu: Infinity, head: Infinity };
    let low = 0;
    /* greatest change per frame: run and face as they are, the two phases as a share of a running frame's step */
    const maxStep = { run: 0, face: 0, leg: 0, wave: 0 };
    const step = (k, v) => { maxStep[k] = Math.max(maxStep[k], Math.abs(v)); };
    /* least px from a wave spire's tip down to the feet of a god over it, the god's bob at its lowest */
    let tipGap = Infinity, tipAt = null;
    const rise = (t) => { const S = { spikeFront: spikeFront(t, 1) }; return WAVE.map((sp) => GenMain.frontRise(sp, S)); };
    const standing = (t) => rise(t).filter((r) => r > 0).length;
    const uOf = (p, k) => k === "cam" ? p.cam.u : p.u[k];
    let prev = null;
    const vel = {};
    for (let i = 0; i <= n; i++) {
      const t = i * dt, p = at(t);
      for (let a = 0; a < FIGS.length; a++) for (let b = a + 1; b < FIGS.length; b++) {
        const j = FIGS[a], k = FIGS[b];
        if (!(shows(p, j) && shows(p, k))) continue;
        const c = centre(p, j), d = centre(p, k);
        const dist = Math.hypot(c.x - d.x, c.y - d.y) / (G.GOD_H * G.H);
        if (dist < (minDist[j + k] ?? Infinity)) { minDist[j + k] = dist; minAt[j + k] = +t.toFixed(3); }
      }
      if (prev) {
        for (const k of FIGS.concat("cam")) {
          const v = uOf(p, k) - uOf(prev, k);
          /* his burst from the mouth and his unseen burrow may jump */
          if (!(k === "o" && ((t >= 0.5 && t <= 1) || p.oHide > 0.999))) {
            maxMove[k] = Math.max(maxMove[k], Math.abs(v));
            if (k in vel) maxDv[k] = Math.max(maxDv[k], Math.abs(v - vel[k]));
          }
          vel[k] = v;
        }
        for (const k in maxBank) {
          const v = Math.abs(p.bank[k] - prev.bank[k]);
          if (v > maxBank[k]) { maxBank[k] = v; bankAt[k] = +t.toFixed(3); }
        }
        /* [time, u that frame] */
        for (const k of FIGS) if ((p.face[k] < 0) !== (prev.face[k] < 0)) flips[k].push([+t.toFixed(3), Math.abs(p.u[k] - prev.u[k])]);
        for (const k of FIGS) step("face", p.face[k] - prev.face[k]);
        step("run", p.run - prev.run);
        step("leg", (p.legPhase - prev.legPhase) / (10 * dt));
        step("wave", (p.wavePhase - prev.wavePhase) / (9 * dt));
      }
      prev = p;
      rise(t).forEach((r, j) => {
        if (r <= 0) return;
        const sp = WAVE[j], u = G.MAIN_U + sp.u * G.MAIN_HALF;
        const x = (u - p.cam.u + 0.5) * G.W + sp.lean * G.H * r;
        const y = GenMain.surfYAt(u, 1, p.scar) + 2 - 0.10 * sp.w * G.H * Math.min(1, r) - sp.h * G.H * r;
        /* half width and feet under the centre, px */
        for (const [k, half, feet] of [["m", 40, 96], ["a", 25, 105]]) {
          if (!shows(p, k)) continue;
          const c = centre(p, k);
          if (Math.abs(c.x - x) > half * px) continue;
          const gap = (y - c.y - 0.012 * G.H) / px - feet;
          if (gap < tipGap) { tipGap = gap; tipAt = [+t.toFixed(3), k, j, +sp.h.toFixed(3)]; }
        }
      });
      if (t >= 10.9 && t <= 11.6) for (const k in bankPeak) bankPeak[k] = Math.max(bankPeak[k], Math.abs(p.bank[k]));
      if (t >= 9.3 && t <= 11.6) {
        /* Almur 40 px each side, 168 up, 96 down; Maelu's legs 25, feet 105 down; the head from Obrokxus's centre */
        const m = centre(p, "m"), a = centre(p, "a"), o = centre(p, "o");
        if (Math.abs(m.x - a.x) < 65 * px) clear.maelu = Math.min(clear.maelu, (m.y - a.y) / px - 273);
        if (m.x + 40 * px > o.x - 128 * px && m.x - 40 * px < o.x - 74 * px) clear.head = Math.min(clear.head, (o.y - m.y) / px - 183);
        low = Math.max(low, m.y / px + 96);
      }
    }
    const fractions = {};
    for (const t of SHOTS) {
      const p = at(t);
      fractions[t] = {};
      for (const k of FIGS) {
        const c = centre(p, k);
        fractions[t][k] = [+(c.x / G.W).toFixed(3), +(c.y / G.H).toFixed(3)];
      }
    }
    const wave = { tipGap, tipAt, up: standing(11.6), gone: standing(13.5) };
    return { minDist, minAt, maxMove, maxDv, maxBank, bankAt, bankPeak, clear, low, flips, fractions, wave, maxStep };
  }

  /* the wound in Rex's flank and its burst; everything is a function of beat time */
  const MOUTH = "#080406", CRACK = "#140b0d", TEAR = 0.5;
  const ROCK = [["#39485a", "#26313d"], ["#8a3512", "#5a2410"]];   /* slate, rust */
  const EARTH = [["#2d3740", "#171e25"], ["#3a2628", "#1f1315"]];
  /* the mouth's lower edge: [x in mouth widths, depth in mouth depths] */
  const JAW = [[-0.5, 0], [-0.41, 0.55], [-0.33, 0.4], [-0.22, 0.92], [-0.13, 0.66], [-0.02, 1], [0.09, 0.7], [0.18, 0.88], [0.29, 0.45], [0.39, 0.6], [0.5, 0]];
  /* plates bent outward: hinge from, hinge to, tip x, tip height (mouth widths), shade */
  const PLATES = [[-0.54, -0.36, -0.72, 0.2, 0], [-0.4, -0.2, -0.45, 0.3, 0], [0.2, 0.38, 0.42, 0.22, 1], [0.36, 0.54, 0.7, 0.15, 1]];
  const lip = { c: null, x: 0, y: 0, on: false };

  function wound() {
    const m = Math.min(G.W, G.H), w = 0.19 * m;
    const x = G.sx(H0), surf = (px) => GenPaint.rexSurfY(H0 + (px - x) / G.W);
    return { m, w, d: 0.052 * m, x, surf };
  }
  function poly(ctx, pts, fill) {
    ctx.beginPath();
    pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
    ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
  }
  const jaw = (o) => JAW.map(([a, b]) => { const px = o.x + a * o.w; return [px, o.surf(px) + b * o.d]; });
  const ground = (o, a, b) => [0, 1, 2, 3, 4, 5, 6].map((i) => { const px = o.x + mix(a, b, i / 6) * o.w; return [px, o.surf(px)]; });

  /* how far the torn mouth and its plates have grown */
  const gape = (t) => ramp(t, TEAR, TEAR + 0.15);

  /* a wedge from the flank's middle, running just under the surface */
  function cracks(ctx, o, len) {
    for (let i = 0; i < 6; i++) {
      const dir = i % 2 ? 1 : -1, l = o.w * len * (0.5 + 0.5 * hash1(i + 3));
      const px = o.x - dir * o.w * (0.02 + 0.05 * hash1(i + 8)), qx = px + dir * l * 0.55, ex = px + dir * l;
      const dy = o.d * (0.2 + 0.25 * (i >> 1));
      poly(ctx, [[px, o.surf(px) + dy * 0.5], [qx, o.surf(qx) + dy * 1.25], [ex, o.surf(ex) + dy],
        [qx, o.surf(qx) + dy * 1.25 + 6]], CRACK);
    }
  }

  function under(ctx) {
    lip.on = false;
    if (!on()) return;
    const t = G.secs("landfall"), o = wound();
    if (o.x < -0.6 * o.m || o.x > G.W + 0.6 * o.m) return;
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    const g = gape(t);
    if (g < 1) {   /* the swollen flank, sinking as the mouth opens */
      const h = 0.014 * o.m * (t < TEAR ? 3 * ramp(t, 0, TEAR) : 3 * (1 - g));
      const top = ground(o, -0.6, 0.6).map(([px, y], i) => [px, y - h * [0, 0.45, 0.85, 1, 0.8, 0.5, 0][i]]);
      poly(ctx, top.concat(ground(o, -0.6, 0.6).reverse().map(([px, y]) => [px, y + Math.min(4, h)])), ROCK[0][0]);
    }
    if (t < TEAR) {   /* the flank strains, swelling */
      cracks(ctx, o, 0.84 * ramp(t, 0, TEAR));
      G.shake = Math.max(G.shake, 0.10);
      ctx.restore();
      return;
    }
    cracks(ctx, o, 0.84);
    for (const [a, b, tx, th, s] of PLATES) {
      const ax = o.x + a * o.w, bx = o.x + b * o.w, qx = o.x + tx * o.w, up = th * o.w * g;
      poly(ctx, [[ax, o.surf(ax) + 6], [qx, o.surf(qx) - up], [mix(qx, bx, 0.45), o.surf(qx) - up * 0.66], [bx, o.surf(bx) + 6]], ROCK[0][s]);
    }
    poly(ctx, ground(o, -0.5, 0.5).map(([px, y], i) => [px, y - (i % 2 ? 9 : 2) * g]).concat(jaw({ ...o, d: o.d * g }).reverse()), MOUTH);
    ctx.restore();
    /* keep the flank below the mouth, to lay back over whoever climbs out */
    if (t >= 3.4) return;
    const tf = ctx.getTransform(), x0 = o.x - 0.19 * o.m, y0 = o.surf(o.x) - o.d;
    const dx = Math.floor(tf.a * x0 + tf.e), dy = Math.floor(tf.d * y0 + tf.f);
    const cw = Math.ceil(tf.a * 0.38 * o.m), ch = Math.ceil(tf.d * (G.H + 20 - y0));
    if (cw < 1 || ch < 1) return;
    const c = lip.c || (lip.c = document.createElement("canvas"));
    if (c.width < cw || c.height < ch) { c.width = Math.max(c.width, cw); c.height = Math.max(c.height, ch); }
    const cc = c.getContext("2d");
    cc.clearRect(0, 0, c.width, c.height);
    cc.drawImage(ctx.canvas, dx, dy, cw, ch, 0, 0, cw, ch);
    Object.assign(lip, { x: dx, y: dy, on: true });
  }

  /* one chunk: an arc under gravity, one small bounce, then still */
  function chunk(ctx, o, tau, seed, r, dur, hop, rise, reach, tones = ROCK) {
    const q = (n) => hash1(seed * 7.31 + n);
    const x0 = o.x + (q(1) - 0.5) * o.w * 0.7, off = (q(2) - 0.58) * reach;
    const x1 = o.x + off + (Math.abs(off) < o.w * 0.62 ? Math.sign(off) * o.w * 0.62 : 0);   /* none lands on the open mouth */
    const bx = x1 + (x1 - x0) * 0.08;
    const k = clamp(tau / dur, 0, 1), j = clamp((tau - dur) / hop, 0, 1);
    const px = tau < dur ? mix(x0, x1, k) : mix(x1, bx, j);
    const y1 = o.surf(x1) - r * 0.5;
    const py = tau < dur ? mix(o.surf(x0), y1, k) - 4 * rise * k * (1 - k) : mix(y1, o.surf(bx) - r * 0.5, j) - 4 * rise * 0.09 * j * (1 - j);
    const a = q(3) * 6.283 + (q(4) - 0.5) * 11 * Math.min(tau, dur + hop);
    const pts = [0, 1, 2, 3, 4].map((i) => {
      const th = a + i * 1.2566, l = r * (0.65 + 0.6 * q(5 + i));
      return [px + Math.cos(th) * l, py + Math.sin(th) * l * 0.8];
    });
    const [lit, shade] = tones[seed % 3 === 0 ? 1 : 0];
    poly(ctx, pts, lit);
    const e = pts.slice().sort((u, v) => v[0] - u[0]);
    poly(ctx, [e[0], e[1], [px, py]], shade);
  }

  /* flat puffs growing in steps, shrinking on the last */
  function dust(ctx, o, tau, life, size) {
    if (tau < 0 || tau >= life) return;
    const k = Math.floor(tau / life * 5);
    for (let i = 0; i < 6; i++) {
      const dir = i % 2 ? 1 : -1, px = o.x + dir * o.w * (0.3 + 0.13 * (i >> 1) + 0.09 * k);
      const r = size * [0.55, 0.85, 1, 0.8, 0.45][k] * (0.7 + 0.5 * hash1(i + 40));
      const py = o.surf(px) - r * 0.35 - o.d * (0.12 + 0.12 * hash1(i + 50)) * k;
      poly(ctx, [[-1.1, 0.1], [-0.95, -0.35], [-0.5, -0.6], [0.05, -0.7], [0.6, -0.55], [1, -0.2], [1.05, 0.2], [0.6, 0.45], [-0.1, 0.55], [-0.75, 0.42]].map(([a, b]) => [px + a * r, py + b * r * 0.8]), "#2c3641");
    }
  }

  /* the ground he breaks: cracked plates and clods at D (dig-in, plunge), then the heave to E */
  function earth(ctx, t) {
    if (t < 10.15) return;
    const m = Math.min(G.W, G.H), surf = (px) => GenMain.surfY(px);
    const o = { m, w: 0.09 * m, x: G.sx(D), surf };
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    for (const [t0, seed] of [[10.15, 300], [14.3, 400]]) {
      const tau = t - t0;
      if (tau >= 0 && tau < 0.8) G.shake = Math.max(G.shake, 0.14 * (1 - tau / 0.8));
      if (tau < 0 || tau >= 1.6) continue;
      for (let i = 0; i < 14; i++) {
        const r = m * (0.005 + 0.009 * hash1(seed + i)) * (1 - ramp(tau, 1.2, 1.6));
        chunk(ctx, o, tau, seed + i, r, 0.4 + 0.3 * hash1(seed + i + 9), 0.15, G.H * (0.04 + 0.12 * hash1(seed + i + 17)), 0.3 * m, EARTH);
      }
    }
    const g = ramp(t, 10.15, 10.3), h = 0.014 * m * g * (1 - ramp(t, 15.4, 15.9));
    if (h > 0.5) {
      for (let i = 0; i < 8; i++) {
        const dir = i % 2 ? 1 : -1, px = o.x + dir * o.w * (0.55 + 0.3 * (i >> 1)), r = o.w * (0.15 - 0.018 * (i >> 1));
        const up = h * (1 - 0.18 * (i >> 1));
        poly(ctx, [[px - r, surf(px - r) + 2 * g], [px - r * 0.7, surf(px) - (dir > 0 ? up : up * 0.4)], [px + r * 0.7, surf(px) - (dir > 0 ? up * 0.4 : up)], [px + r, surf(px + r) + 2 * g], [px, surf(px) + 6 * g]], EARTH[0][i % 3 ? 0 : 1]);
        poly(ctx, [[px + dir * r * 1.05, surf(px + r) - g], [px + dir * r * 1.3, surf(px + r) + g], [px + dir * r * 1.05, surf(px + r) + 9 * g]], CRACK);
      }
    }
    if (t >= 14.9 && t < 15.4) {
      const k = (t - 14.9) / 0.5, x = G.sx(mix(D, hisU(T), smooth(k))), w = 0.045 * m;
      const top = 0.028 * m * Math.min(1, 4 * k, 4 * (1 - k));
      const pts = [-1, -0.6, -0.2, 0.25, 0.65, 1].map((a, i) => [x + a * w, surf(x + a * w) - top * [0, 0.55, 1, 0.8, 0.45, 0][i]]);
      poly(ctx, pts.concat([[x + w, surf(x + w) + 5], [x - w, surf(x - w) + 5]]), EARTH[0][0]);
    }
    ctx.restore();
  }

  function over(ctx) {
    if (!on()) return;
    const t = G.secs("landfall"), o = wound();
    earth(ctx, t);
    if (t < TEAR || o.x < -0.6 * G.W || o.x > 1.6 * G.W) return;
    const g = gape(t), low = jaw({ ...o, d: o.d * g }), left = o.x - 0.19 * o.m, right = o.x + 0.19 * o.m;
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    if (lip.on) {
      ctx.save();
      ctx.beginPath();
      for (const [px, py] of [[left, o.surf(left) + 2], ...low, [right, o.surf(right) + 2], [right, G.H + 20], [left, G.H + 20]]) ctx.lineTo(px, py);
      ctx.closePath(); ctx.clip();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(lip.c, lip.x, lip.y);
      ctx.restore();
    }
    /* the near lip, thicker where the tear is deeper */
    poly(ctx, low.concat(low.slice().reverse().map(([px, py], i) => [px, py + (i && i < low.length - 1 ? (8 + 7 * hash1(i + 60)) * g : 0)])), ROCK[0][0]);
    for (let i = 0; i < 7; i++) {   /* rubble on the west side */
      const px = o.x - o.w * (0.52 + 0.1 * i + 0.05 * hash1(i + 70)), r = o.m * (0.016 - 0.0015 * i) * g, y = o.surf(px), b = y + 3 * g;
      poly(ctx, [[px - r, b], [px - r * 0.5, y - r * 0.8], [px + r * 0.3, y - r], [px + r, b]], ROCK[0][0]);
      poly(ctx, [[px + r * 0.3, y - r], [px + r, b], [px, b]], ROCK[0][1]);
    }
    dust(ctx, o, t - TEAR, 1.1, o.m * 0.026);
    dust(ctx, o, t - EMERGE.a, 0.8, o.m * 0.018);
    dust(ctx, o, t - EMERGE.m, 0.45, o.m * 0.018);
    for (let i = 0; i < 22; i++)   /* all down by 2.2 */
      chunk(ctx, o, t - TEAR, i, o.m * (0.007 + 0.014 * hash1(i + 11)), 0.8 + 0.6 * hash1(i + 23), 0.3,
        G.H * (0.07 + 0.3 * hash1(i + 31)), G.W * 0.55);
    for (const [start, seed] of [[EMERGE.a, 100], [EMERGE.m, 200]]) {
      if (t < start) continue;
      for (let i = 0; i < 7; i++)
        chunk(ctx, o, t - start, seed + i, o.m * (0.005 + 0.008 * hash1(seed + i)), 0.25 + 0.1 * hash1(seed + i + 9), 0.1,
          G.H * (0.04 + 0.09 * hash1(seed + i + 17)), G.W * 0.25);
    }
    ctx.restore();
  }

  window.GenOpen = { T, cruise: V, on, at, stage, state, cam, camU, under, over, audit };
})();

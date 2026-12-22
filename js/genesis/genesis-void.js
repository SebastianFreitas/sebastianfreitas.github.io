/* genesis-void.js — the void half of the record: the point, the span,
   the old ones, Primordisentia, the two lights and their trails. */
(function () {
  const G = window.Gen;
  const { hash1, clamp, mix, mulberry } = Util;
  const { ROOT_U, DECK, BAY_U, SPAN_START_U, motes, idxOf, sx } = G;

  function fillBg(ctx) {
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#0d1114";
    ctx.fillRect(0, 0, G.W, G.H);
  }

  function drawMotes(ctx, amt, streak) {
    if (amt < 0.02) return;
    const span = G.W * 2.2;
    const off = G.t * 12 + G.cam * G.W * 0.35;
    // in the birth scene the air's ticks go under the same deep shadow as the rest of the sky
    const outer = ctx, shade = G.sceneOf(G.beat) === "birth" && window.GenElem;
    if (shade) ctx = GenElem.layerBegin(outer);
    ctx.fillStyle = "#c6ccc6";
    ctx.strokeStyle = "#c6ccc6";
    for (const m of motes) {
      const x = ((m.u * span - off * (0.3 + m.rr * 0.2)) % span + span) % span - span * 0.15;
      if (x < -40 || x > G.W + 40) continue;
      const y = m.y * G.H + Math.sin(G.t * 0.5 + m.ph) * 14;
      if (window.GenTier3 && GenTier3.pocket(x, y)) continue;
      ctx.globalAlpha = m.a * amt * (0.55 + 0.45 * Math.sin(G.t * 1.6 + m.ph));
      if (streak > 3) {
        ctx.lineWidth = m.rr;
        ctx.beginPath(); ctx.moveTo(x, y);
        ctx.lineTo(x - streak * (0.4 + m.rr * 0.35), y); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(x, y, m.rr, 0, 6.283); ctx.fill();
      }
    }
    ctx.globalAlpha = 1; ctx.lineWidth = 1;
    if (shade) GenElem.layerEnd(outer, ctx, GenElem.dimK());
  }

  // the far realms: three parallax layers of slow blobs, built once at load
  const CHAOS_LAYERS = [[], [], []];
  const FAR_LIGHTS = [];
  (function seedChaos() {
    const rnd = mulberry(9004);
    for (let L = 0; L < 3; L++) {
      for (let i = 0; i < 7; i++) {
        CHAOS_LAYERS[L].push({
          u0: -1.2 + rnd() * 6.8,
          yf: 0.05 + rnd() * 0.9,
          r: 0.22 + rnd() * 0.33,
          k1: 1 + Math.floor(rnd() * 3),
          k2: 1 + Math.floor(rnd() * 3),
          ph: rnd() * 6.283,
          drift: 2 + rnd() * 5,
        });
      }
    }
    for (let i = 0; i < 40; i++) {
      FAR_LIGHTS.push({ u: -1.2 + rnd() * 6.8, yf: rnd(), tint: Math.floor(rnd() * 3), ph: rnd() * 6.283 });
    }
  })();
  const CHAOS_COLOR = ["#10161b", "#14191f", "#1a1a22"];
  const CHAOS_PAR = [0.22, 0.38, 0.55];
  const LIGHT_TINT = ["200,120,110", "110,140,200", "190,170,120"];

  function drawChaos(ctx, amt) {
    if (amt < 0.02) return;
    const span = 6.8 * G.W;
    ctx.globalAlpha = amt * 0.95;
    for (let L = 0; L < 3; L++) {
      const par = CHAOS_PAR[L];
      ctx.fillStyle = CHAOS_COLOR[L];
      for (const b of CHAOS_LAYERS[L]) {
        let x = (b.u0 - G.cam * par) * G.W + G.W * 0.5 + b.drift * G.t;
        x = ((x % span) + span) % span - 0.9 * G.W;
        const margin = 1.6 * b.r * G.H * 1.6;
        if (x < -margin || x > G.W + margin) continue;
        const y = b.yf * G.H;
        ctx.beginPath();
        for (let i = 0; i < 20; i++) {
          const th = (i / 20) * 6.283;
          const rad = b.r * G.H * (1
            + 0.10 * Math.sin(b.k1 * th + G.t * 0.11 + b.ph)
            + 0.06 * Math.sin(b.k2 * th - G.t * 0.07));
          const vx = x + Math.cos(th) * rad * 1.6;
          const vy = y + Math.sin(th) * rad;
          i ? ctx.lineTo(vx, vy) : ctx.moveTo(vx, vy);
        }
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    for (const s of FAR_LIGHTS) {
      let x = (s.u - G.cam * 0.15) * G.W + G.W * 0.5;
      x = ((x % span) + span) % span - 0.9 * G.W;
      const y = s.yf * G.H;
      if (window.GenTier3 && GenTier3.pocket(x, y)) continue;
      if (G.BEATS[G.beat].id === "flee") {
        const bandW = G.W / 3;
        let left = -Infinity;
        if (G.local >= 1.0) {
          left = G.reduced ? G.W * 0.34 : G.W * (0.67 - 0.33 * Math.floor((G.local - 1.0) / 2.5));
        }
        if (left + bandW >= 0 && x >= left && x <= left + bandW) continue;
      }
      const a = amt * 0.35 * (0.6 + 0.4 * Math.sin(G.t * 1.7 + s.ph));
      ctx.fillStyle = `rgba(${LIGHT_TINT[s.tint]},${a})`;
      ctx.fillRect(x - 0.5, y - 0.5, 1, 1);
    }
    ctx.globalAlpha = 1;
  }

  // the broken rings: radius (of the short side), typical width and centre offset (px at 1080p), turn speed (rad/s)
  const RINGS = [
    { r: 0.098, w: 3.8, s: 0.16, x: 2, y: -3 },
    { r: 0.148, w: 1.8, s: -0.11, x: -4, y: 1 },
    { r: 0.232, w: 5.4, s: 0.06, x: 3, y: 4 },
    { r: 0.270, w: 1.5, s: -0.085, x: -2, y: -5 },
    { r: 0.385, w: 3.6, s: 0.038, x: 5, y: 2 },
  ];
  const STRONG = [0.7, 2.0, 3.0, 3.8, 4.4, 4.85];   // heartbeat times; a weak beat follows each by 0.22 s
  const ease = v => { const c = Math.min(1, Math.max(0, v)); return c * c * (3 - 2 * c); };
  const wave = d => d < 0 ? 0 : d < 0.08 ? ease(d / 0.08) : Math.exp((0.08 - d) / 0.16);

  // the pieces of ring k: seed index, start angle, length
  const PIECES = [];
  function pieces(k) {
    if (PIECES[k]) return PIECES[k];
    const out = PIECES[k] = [];
    for (let th = 6.283 * hh(k, 0, 119), end = th + 6.233, i = 0; th < end; i++) {
      const gap = hh(k, i, 121) < 0.18 ? 0.34 + 0.4 * hh(k, i, 122) : 0.03 + 0.12 * hh(k, i, 122);
      const len = Math.min(end - th, 0.09 + 1.05 * hh(k, i, 120) * hh(k, i, 120));
      out.push({ i, th, len });
      th += len + gap;
    }
    return out;
  }
  const shiftOf = (k, i) => hh(k, i, 125) < 0.18 ? (hh(k, i, 126) < 0.5 ? -1 : 1) * (6 + 7 * hh(k, i, 127)) : 0;   // px at 1080p
  const kickOf = (k, i) => (0.3 + 1.4 * hh(k, i, 133)) * 0.011;   // of the short side, at the top of a strong beat

  // one torn piece of band: a true arc, cut ends slanted, both edges swelling and thinning together over `knots` seeded widths
  function arcPiece(ctx, x, y, r, a0, len, w, k, i, knots) {
    const n = Math.max(2, Math.ceil(len * r / Math.max(2, 5 * Math.min(G.W, G.H) / 1080)));
    const sk0 = (hh(k, i, 140) - 0.5) * w * 1.8 / r, sk1 = (hh(k, i, 141) - 0.5) * w * 1.8 / r;
    ctx.beginPath();
    for (let side = 0; side < 2; side++) {
      for (let j = 0; j <= n; j++) {
        const q = side ? n - j : j, sg = side ? -1 : 1;
        const th = a0 + sg * sk0 + (len + sg * (sk1 - sk0)) * q / n;
        const t = knots * q / n, t0 = Math.floor(t), seed = 170 + t0;
        const h0 = hh(k, i, seed), rr = r + sg * 0.5 * w * (0.65 + 0.7 * (h0 + (hh(k, i, seed + 1) - h0) * ease(t - t0)));
        const px = x + Math.cos(th) * rr, py = y + Math.sin(th) * rr;
        side || j ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
    }
    ctx.closePath();
    ctx.fill();
  }

  // turn = seconds of slow turning; T = the opening's clock for the drag and the burst (0: at rest); pulse(k) = the wave on ring k
  function drawRings(ctx, cx, cy, turn, T, alpha, size, pulse) {
    const m = Math.min(G.W, G.H), s = m / 1080 * size, a = T - 6.0, D = Math.hypot(G.W, G.H) * 0.75;
    const shake = ease((T - 5.2) / 0.35) * 1.8 * s;
    // the hold keeps the drag's value until the burst, rising a little; flung, the pieces sink to the rock's value
    const hold = (0.13 + 0.02 * ease((T - 5.5) / 0.5)) * ease((T - 5.1) / 0.3), sink = 1 - 0.36 * ease(a / 0.12);
    for (let k = 0; k < RINGS.length; k++) {
      const R = RINGS[k], p = pulse(k), dir = Math.sign(R.s);
      for (const { i, th, len } of pieces(k)) {
        const mid0 = th + len / 2, knots = len * R.r * 1080 / 90;   // a new width about every 90 px of the resting arc
        // the drag: each piece leaves at its own time and all have arrived by 5.5
        const s0 = 4.2 + 0.65 * hh(k, i, 130), v = Math.min(1, Math.max(0, (T - s0) / (5.5 - s0)));
        const u = ease(v), spin = dir * (1.4 + 2.6 * hh(k, i, 131)) * ease(v * Math.sqrt(v));
        const near = m * (0.036 + 0.088 * Math.pow(hh(k, i, 132), 1.2)) * size;
        const shift = shiftOf(k, i) * s, kick = p * kickOf(k, i) * m * (1 - u);
        const r = (R.r * m * size + shift) * (1 - u) + near * u + kick;
        const span = len * (1 + 0.45 * u), mid = mid0 + R.s * turn + spin;
        const w = Math.min(7, Math.max(1, R.w * (0.4 + 1.2 * hh(k, i, 123)))) * s * (1 - 0.2 * u);
        const x = cx + R.x * s * (1 - u) + Math.sin(T * 57 + k * 3 + i * 7) * shake;
        const y = cy + R.y * s * (1 - u) + Math.cos(T * 71 + k * 5 + i * 11) * shake;
        const al = (0.15 + 0.1 * hh(k, i, 128) + Math.max(0.2 * p, hold) + 0.04 * u) * sink * alpha;
        ctx.fillStyle = `rgba(120,128,124,${al})`;
        ctx.save();
        if (a > 0) {   // flung: the piece keeps its shape, flies out at its own speed and tumbles
          const fly = m * 0.04 * (1 - Math.exp(-a / 0.06)) + D * (0.7 + 1.3 * hh(k, i, 134)) * a;
          const out = mid + (hh(k, i, 135) - 0.5) * 0.5;
          const px = x + Math.cos(mid) * r, py = y + Math.sin(mid) * r;
          ctx.translate(px + Math.cos(out) * fly, py + Math.sin(out) * fly);
          ctx.rotate((hh(k, i, 136) - 0.5) * 9 * a);
          ctx.translate(-px, -py);
        }
        arcPiece(ctx, x, y, r, mid - span / 2, span, w, k, i, knots);
        if (hh(k, i, 124) < 0.2) {   // doubled: a thinner splinter beside it
          const off = (hh(k, i, 137) < 0.5 ? -1 : 1) * (6 + 4 * hh(k, i, 138)) * s;
          arcPiece(ctx, x, y, r + off, mid - span * 0.3 + (hh(k, i, 139) - 0.5) * span * 0.5, span * (0.3 + 0.35 * hh(k, i, 129)), Math.max(1, 1.6 * s), k + 7, i, knots * 0.5);
        }
        ctx.restore();
      }
    }
  }

  // slivers of the band broken off by the strong beats of T 0 to 4: they start on their ring, along it, then peel off inward; gone by T 4.9
  function drawFlakes(ctx, cx, cy, T, alpha) {
    const m = Math.min(G.W, G.H), s = m / 1080, gone = ease((T - 4.4) / 0.5);
    if (gone >= 1) return;
    for (let b = 0; b < 4; b++) {
      for (let j = 0; j < 6; j++) {
        const k = 1 + Math.floor(hh(b, j, 160) * 4), R = RINGS[k], life = 1.3 + 1.1 * hh(b, j, 161);
        const d = T - STRONG[b] - 0.07 * k - 0.04;
        if (d < 0 || d >= life) continue;
        // it leaves a real piece of the ring, where the beat has just pushed that piece
        const long = pieces(k).filter(q => q.len > 0.2), pc = long[Math.floor(hh(b, j, 162) * long.length)];
        const th = pc.th + pc.len * (0.2 + 0.6 * hh(b, j, 159)) + R.s * (T - d) + (hh(b, j, 163) - 0.5) * 0.15 * d;
        const r = R.r * m + shiftOf(k, pc.i) * s + 0.75 * kickOf(k, pc.i) * m - (14 + 24 * hh(b, j, 164)) * s * d * (0.4 + 0.6 * ease(d / 0.6));
        const L = (4 + 7.2 * hh(b, j, 165)) * s, hw = L * (0.16 + 0.1 * hh(b, j, 168)), sag = L * (0.15 + 0.25 * hh(b, j, 169));
        ctx.fillStyle = `rgba(120,128,124,${0.38 * alpha * ease(d / 0.12) * (1 - ease(d / life)) * (1 - gone)})`;
        ctx.save();
        ctx.translate(cx + R.x * s + Math.cos(th) * r, cy + R.y * s + Math.sin(th) * r);
        ctx.rotate(th + 1.571 + (hh(b, j, 167) - 0.5) * 2.2 * d);   // +y points inward
        ctx.beginPath();
        ctx.moveTo(-L, sag);
        ctx.lineTo(-L * (0.2 + 0.3 * hh(b, j, 166)), -hw);
        ctx.lineTo(L * 0.45, -hw * 0.6);
        ctx.lineTo(L, sag * 1.2);
        ctx.lineTo(L * 0.3, hw);
        ctx.lineTo(-L * 0.45, hw * 0.8);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
  }

  // T = scene seconds from the point beat
  function openingT() {
    const iP = G.idxOf("point"), iB = G.idxOf("break");
    return G.beat === iP ? G.secs("point") : G.beat === iP + 1 ? 2 + G.secs("drawn") : G.beat >= iB ? 5.5 + G.secs("break") : 0;
  }

  // the opening's rings and flakes: drawn by drawPoint, but over the burst's wash (break 0.5 to 1.6) by genesis.js
  function drawOpening(ctx, amt) {
    const cx = sx(0), cy = G.H * 0.46;
    const T = openingT(), a = T - 6.0;   // a: seconds since the burst
    if (amt < 0.01 || a >= 1.6 || (G.reduced && a >= 0)) return;
    const rt = G.reduced ? 0 : T;
    // each beat crosses the rings from the inside out
    const pulse = k => { let p = 0; for (const b of STRONG) p = Math.max(p, wave(rt - b - 0.07 * k), 0.55 * wave(rt - b - 0.22 - 0.07 * k)); return p; };
    drawRings(ctx, cx, cy, Math.min(rt, 5.5), rt, amt, 1, pulse);
    drawFlakes(ctx, cx, cy, rt, amt);
  }

  function drawPoint(ctx, amt, crack, tension) {
    if (amt < 0.01 && crack < 0.02) return;
    const cx = sx(0), cy = G.H * 0.46;
    const tn = tension || 0;
    const T = openingT();
    const tb = T - 5.5, a = tb - 0.5;   // tb = secs("break"); a: seconds since the burst
    const sc = a < 0 ? 1 : 0;   // the point holds its size until the burst takes it

    if (!(G.beat === G.idxOf("break") && G.secs("break") >= 0.5 && G.secs("break") < 1.6)) drawOpening(ctx, amt);

    // a tremor that grows with tension
    const live = G.reduced ? 0 : G.t;
    const trem = G.reduced ? 0 : tn * tn * 2.5;
    const tx = cx + Math.sin(G.t * 53) * trem, ty = cy + Math.cos(G.t * 61) * trem;
    // heartbeat: a strong beat, a weak one 0.22 s after, the gaps closing; the last one stays swollen until the burst
    const thump = d => d < 0 ? 0 : d < 0.07 ? d / 0.07 : Math.exp((0.07 - d) / 0.11);
    let beat = 0;
    for (const b of STRONG) beat = Math.max(beat, thump(T - b), 0.55 * thump(T - b - 0.22));
    beat = Math.max(beat, Math.min(1, Math.max(0, (T - 5.15) / 0.07)));
    const br = live || !G.reduced ? 0.8 + 0.45 * beat : 1;
    ctx.fillStyle = "#8c8c8c";
    if (sc > 0) { ctx.beginPath(); ctx.arc(tx, ty, (4 + 3 * amt) * sc * br, 0, 6.283); ctx.fill(); }
    ctx.fillStyle = "#b4b4b4";
    if (sc > 0) { ctx.beginPath(); ctx.arc(tx, ty, Math.max(1.5, (3 + 2 * amt) * br), 0, 6.283); ctx.fill(); }

    if (crack > 0.02) {
      ctx.strokeStyle = `rgba(180,180,180,${0.85 * crack})`;
      ctx.lineWidth = 1.3;
      ctx.lineCap = "round";
      const lens = [12, 22, 34];
      for (let i = 0; i < 9; i++) {
        const base = i * (6.283 / 9) + G.t * 0.05;
        let px = cx, py = cy;
        ctx.beginPath();
        ctx.moveTo(px, py);
        for (let k = 0; k < 3; k++) {
          const ang = base + (k % 2 === 0 ? 0.35 : -0.35);
          px += Math.cos(ang) * lens[k] * crack;
          py += Math.sin(ang) * lens[k] * crack;
          ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      ctx.lineCap = "butt";
    }
    ctx.lineWidth = 1;
  }

  // top of the thin red rail line on the deck
  const railY = (H) => H * DECK - 0.012 * H - 1.5;

  const SPAN_BAY_U = 0.46;
  const LIMB_LIT = "#151b20", LIMB_SHADE = "#0d1115", NEST_LIT = "#1b1f22", NEST_SHADE = "#101316";
  const limbRnd = b => { const v = Math.sin(b * 127.1 + 11.3) * 43758.5453; return v - Math.floor(v); };
  const hh = (b, i, k) => { const v = Math.sin(b * 91.7 + i * 37.3 + k * 13.9 + 5.1) * 43758.5453; return v - Math.floor(v); };
  let spanCv = null, spanCtx = null;
  const spanKey = new Float64Array(15);
  // the rail erodes in the break: hard-edged gaps fixed by seed in span units; each opens at its own time over the blast, then holds; one flat colour, no fades
  const RAIL_GAPS = (() => {
    // about 30% of the line worn away, no period: patches, runs and sizes all drawn from wide skewed ranges; mediums are placed apart from the patches, in clumps (1 u = 1 view width)
    // rows: 0 both rows, 1 top row only, 2 bottom row only; mediums have a one-row step at each end
    const end = ROOT_U + 0.22, PX = 1 / 1440;
    const mkRnd = (seed) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const effOf = (g) => g.sz * (g.rows ? 0.5 : 1) + (g.stl + g.str) * 0.5;
    const mk = (rnd, med, szPx, u0) => {
      const r = rnd();
      const rows = med || rnd() < 0.3 ? 0 : 1 + Math.floor(rnd() * 2);
      const stl = med ? (2 + 5 * rnd()) * PX : 0, str = med ? (2 + 5 * rnd()) * PX : 0;
      return { med, sz: szPx * PX, rows, stl, str, rl: 1 + Math.floor(rnd() * 2), rr: 1 + Math.floor(rnd() * 2),
        t: 0.6 + 0.8 * rnd(), vx: (rnd() - 0.5) * (med ? 30 : 50), vy: med ? -4 - 14 * r : -10 - 26 * r, life: 0.6 + 0.3 * rnd(),
        u0: u0, u1: u0 + szPx * PX };
    };
    // medium chunks: one clumped walk over the whole rail, independent of the patches
    const meds = [], mr = mkRnd(4417);
    for (let u = SPAN_START_U; u < end;) {
      u += (40 + 700 * Math.pow(mr(), 2)) * PX;
      const n = 1 + Math.floor(mr() * mr() * 3);
      for (let j = 0; j < n; j++) {
        const g = mk(mr, true, Math.round(25 + 20 * mr()), u);
        meds.push(g);
        u = g.u1 + g.str + (4 + 50 * Math.pow(mr(), 2)) * PX;
      }
    }
    // small chips: segments of random length, each with its own wear budget; inside, patches of their own length, density and size mix
    const chips = (a, b, k, seed) => {
      const rnd = mkRnd(seed), list = [];
      let u = a + rnd() * 80 * PX * k;
      while (u < b) {
        u += (10 + 340 * Math.pow(rnd(), 3)) * PX * k;
        const kind = rnd(), gapMax = 3 + 22 * rnd(), szMax = 2 + 16 * rnd();
        let n, plen;
        if (kind < 0.25) { n = 2 + Math.floor(rnd() * 2); plen = 20 + 50 * rnd(); }
        else if (kind < 0.45) { n = 1; plen = 0; }
        else { n = 99; plen = 30 + 230 * Math.pow(rnd(), 1.5); }
        const stop = u + plen * PX;
        for (let j = 0; j < n && (j === 0 || u < stop); j++) {
          const sz = Math.round(1 + (szMax - 1) * Math.pow(rnd(), 2));
          if (u + sz * PX > b) break;
          list.push(mk(rnd, false, sz, u));
          u += sz * PX + (kind < 0.25 ? (plen / 3) * rnd() * PX : Math.pow(rnd(), 3) * gapMax * PX);
        }
      }
      return list;
    };
    const all = meds.slice();
    const sr = mkRnd(991);
    for (let a = SPAN_START_U, si = 0; a < end; si++) {
      const b = Math.min(end, a + (260 + 160 * sr()) * PX), want = (0.30 + 0.04 * (sr() - 0.5)) * (b - a);
      let have = 0;
      for (const g of meds) if (g.u0 >= a && g.u0 < b) have += effOf(g);
      let lo = 0.1, hi = 8, best = [];
      for (let i = 0; i < 24; i++) {
        const k = (lo + hi) / 2, l = chips(a, b, k, 777 + si * 101);
        let e = have;
        for (const g of l) e += effOf(g);
        if (e > want) lo = k; else { hi = k; best = l; }
      }
      for (const g of best) all.push(g);
      a = b;
    }
    all.sort((x, y) => x.u0 - y.u0);
    // no merged run longer than 64 px: drop the item that would stretch it
    const out = [];
    let runA = -1, runB = -1;
    for (const g of all) {
      const a0 = g.u0 - g.stl, b0 = g.u1 + g.str;
      if (a0 <= runB + PX) { if (b0 - runA > 64 * PX) continue; runB = Math.max(runB, b0); }
      else { runA = a0; runB = b0; }
      out.push(g);
    }
    return out;
  })();
  // clear one gap from the rail canvas (device-independent CSS px)
  function clearGap(g, R, ry, sx = G.sx) {
    const a = Math.round(sx(R.u0)), b = Math.max(a + 1, Math.round(sx(R.u1)));
    if (R.rows === 0) g.clearRect(a, ry, b - a, 2); else g.clearRect(a, ry + R.rows - 1, b - a, 1);
    if (R.stl) { const t = Math.round(sx(R.u0 - R.stl)); g.clearRect(t, ry + R.rl - 1, a - t, 1); }
    if (R.str) { const t = Math.max(b + 1, Math.round(sx(R.u1 + R.str))); g.clearRect(b, ry + R.rr - 1, t - b, 1); }
  }
  function drawRailChips(ctx) {
    if (G.beat !== idxOf("break")) return;
    const H = G.H, W = G.W, s = G.secs("break");
    ctx.fillStyle = "#6e1a1a";
    for (let i = 0; i < RAIL_GAPS.length; i++) {
      const R = RAIL_GAPS[i], a = s - R.t;
      if (a < 0 || a >= (R.med ? 1.2 : 0.7)) continue;
      const cx = sx((R.u0 + R.u1) / 2);
      if (cx < -80 || cx > W + 80) continue;
      const w = Math.max(2, Math.round(R.sz * W * (R.med ? 0.8 : 0.6))), n = R.med ? 20 + Math.floor(hh(i, 0, 70) * 9) : Math.max(2, Math.round(w / 2)), ry = Math.round(railY(H)), bx = sx(0);
      // the piece breaks up in place: each speck is blown from the blast centre (bx), then snaps out at its own moment
      for (let j = 0; j < n; j++) {
        const L = R.med ? 0.25 * hh(i, j, 79) : 0, tb = L + (R.med ? 0.3 + 0.9 * hh(i, j, 71) : 0.25 + 0.45 * hh(i, j, 71)), x = cx + (hh(i, j, 72) - 0.5) * w * 1.8;
        if (a < L || a >= tb) continue;
        const dx = x - bx, v = (80 + 180 * hh(i, j, 73)) * (1 + 0.5 * Math.max(0, 1 - Math.abs(dx) / W)), vx = (dx < 0 ? -1 : 1) * v * (0.5 + 0.5 * hh(i, j, 77)), vy = -Math.max(60, v * (0.05 + 0.7 * hh(i, j, 75))), u = a - L;
        const up = 2 + 8 * hh(i, j, 78) - vy * u, f = (a - L) / (tb - L), sz = Math.min(f < 0.4 ? 2 + (hh(i, j, 74) < 0.5 ? 1 : 0) : f < 0.75 ? 2 : 1, up < 6 ? 2 : 3);
        ctx.fillRect(Math.round(x + vx * u), ry - Math.round(up), sz, sz);
      }
    }
  }
  // one limb of the span (shared with the homepage bridge): g, hero height, deck y, bay index, x of its pier, nests grown, y where the leg ends
  function paintLimb(g, H, deckY, b, xb, walk, yf = H * 1.08) {
    const yt = deckY + 0.020 * H; // slab underside
    const sh = 0.06 * H; // shoulder half-span
    const r = limbRnd(b);
    const side = (b % 2 ? 1 : -1);
    const lean = (r - 0.5) * 0.05 * H + side * 0.015 * H;
    const wt = 0.013 * H;
    const yk = deckY + 0.11 * H;
    const xk = xb + side * (0.035 + 0.025 * r) * H;
    const wk = 0.017 * H;
    const xf = xb + lean;
    const wf = 0.003 * H;

    const trace = () => {
      g.beginPath();
      g.moveTo(xb - sh, yt - 1);
      g.quadraticCurveTo(xb - wt, yt, xb - wt * 1.1, yt + 0.07 * H);
      const y1 = yt + 0.07 * H, yc = (y1 + yk) / 2, kk = (yk - yc) / ((yf - yk) / 2);
      g.quadraticCurveTo(xk - wk - kk * (wk * 0.1 + lean * 0.2), yc, xk - wk, yk);
      g.quadraticCurveTo(xk - wk * 0.9 + lean * 0.2, (yk + yf) / 2, xf - wf, yf);
      g.lineTo(xf + wf, yf);
      g.quadraticCurveTo(xk + wk * 0.8 + lean * 0.2, (yk + yf) / 2, xk + wk, yk);
      g.quadraticCurveTo(xk + wk - kk * (lean * 0.2 - wk * 0.2), yc, xb + wt * 1.1, y1);
      g.quadraticCurveTo(xb + wt, yt, xb + sh, yt - 1);
      g.closePath();
    };
    Paint.litShade(g, trace, xk - wk * 0.4, LIMB_LIT, LIMB_SHADE);

    // nests: on the piers, tucked at the knee and under the eave
    if (hh(b, 0, 20) < 0.7 && walk > 0) {
      if (hh(b, 0, 22) < 0.75) {
        const ax = xk + wk * 0.3 + (hh(b, 0, 23) - 0.5) * wk;
        const ay = yk - wk * 0.9;
        const nw = (0.008 + 0.008 * hh(b, 0, 24)) * H;
        const nh = nw * 0.55;
        g.save();
        g.translate(ax, ay); g.scale(walk, walk); g.translate(-ax, -ay); // grows from its base
        const nestTrace = () => {
          g.beginPath();
          g.moveTo(ax - nw / 2, ay - nh);
          for (let j = 0; j <= 6; j++) {
            const x = ax - nw / 2 + nw * j / 6;
            const y = ay - nh - (j % 2 ? 0.25 : -0.1) * nh * (0.6 + 0.8 * hh(b, j, 25));
            g.lineTo(x, y);
          }
          g.quadraticCurveTo(ax, ay + nh * 0.4, ax - nw / 2, ay - nh);
          g.closePath();
        };
        Paint.litShade(g, nestTrace, ax - nw * 0.2, NEST_LIT, NEST_SHADE);

        const nt = 3 + Math.floor(hh(b, 0, 26) * 3);
        g.fillStyle = NEST_LIT;
        for (let t = 0; t < nt; t++) {
          const bx = ax - nw / 2 + nw * hh(b, t, 27);
          const by = ay - nh;
          const a = -Math.PI / 2 + (hh(b, t, 28) - 0.5) * 2.2;
          const len = nw * (0.35 + 0.4 * hh(b, t, 29));
          const tx = bx + Math.cos(a) * len;
          const ty = by + Math.sin(a) * len;
          const nx = -Math.sin(a), ny = Math.cos(a);
          g.beginPath();
          g.moveTo(bx - nx * 0.8, by - ny * 0.8);
          g.lineTo(bx + nx * 0.8, by + ny * 0.8);
          g.lineTo(tx, ty);
          g.closePath();
          g.fill();
        }
        g.restore();
      }

      const ne = 1 + (hh(b, 0, 30) < 0.4 ? 1 : 0);
      for (let e = 0; e < ne; e++) {
        const s = e === 0 ? -1 : 1;
        const ex = xb + s * (wt * 1.6 + (0.004 + 0.01 * hh(b, e, 31)) * H);
        const ey = yt;
        const ew = (0.006 + 0.005 * hh(b, e, 32)) * H;
        const eh = ew * 1.3;
        g.save();
        g.translate(ex, ey); g.scale(walk, walk); g.translate(-ex, -ey); // grows down from the slab
        const eaveTrace = () => {
          g.beginPath();
          g.moveTo(ex - ew / 2, ey - 1);
          g.lineTo(ex + ew / 2, ey - 1);
          g.quadraticCurveTo(ex + ew * 0.6, ey + eh * 0.7, ex, ey + eh);
          g.quadraticCurveTo(ex - ew * 0.6, ey + eh * 0.7, ex - ew / 2, ey - 1);
          g.closePath();
        };
        Paint.litShade(g, eaveTrace, ex - ew * 0.2, NEST_LIT, NEST_SHADE);

        g.globalCompositeOperation = "destination-out";
        g.fillStyle = "#000";
        g.beginPath();
        g.ellipse(ex + s * ew * 0.15, ey + eh * 0.55, ew * 0.2, ew * 0.16, 0, 0, Math.PI * 2);
        g.fill();
        g.globalCompositeOperation = "source-over";
        g.restore();
      }
    }
  }

  function drawSpan(ctx, grow) {
    drawSpanBody(ctx, grow, null, true);
    if (grow >= 0.02) drawRailChips(ctx);
  }
  // the homepage's span: the same body with explicit inputs and a settled beat (every leg and city arrived, every rail gap open, no break chips, unlit deck)
  // o: W, H, camX (in views), deckY, fogEnd (y where the fog reaches the void; default 0.98 H)
  function paintSpan(ctx, o) {
    drawSpanBody(ctx, 1, { W: o.W, H: o.H, cam: o.camX, deckY: o.deckY, ky: o.ky, fogEnd: o.fogEnd });
  }
  function railOpen(i) {
    const bi = idxOf("break");
    return G.beat > bi || (G.beat === bi && G.secs("break") >= RAIL_GAPS[i].t);
  }
  // The span: an old one, long dead. Few limbs bowed at the knee, a thin iron
  // deck, near the void's own colour; limbs and ends go into the fog.
  // v (paintSpan only): explicit view and a settled beat; without it the cutscene's G values
  function drawSpanBody(ctx, grow, v, edge) {
    if (grow < 0.02) return;
    const W = v ? v.W : G.W, H = v ? v.H : G.H, deckY = v ? v.deckY : H * DECK;
    const cam = v ? v.cam : G.cam;
    const sx = v ? (u => (u - cam) * W + W * 0.5) : G.sx;
    const fogEnd = v && v.fogEnd ? v.fogEnd : H * 0.98;
    const inf = v ? true : G.beat >= idxOf("flee");
    const lit = v ? 0 : G.beat <= idxOf("drawn") ? 1 : 0;
    const startU = inf ? cam - 2.65 : SPAN_START_U;
    const endU = inf ? cam + 2.45 : mix(-0.48, ROOT_U + 0.22, grow);
    const x0 = sx(startU);
    const x1 = sx(endU);
    if (x1 - x0 < 2) return;

    const cw = ctx.canvas.width, ch = ctx.canvas.height;
    if (!spanCv) { spanCv = document.createElement("canvas"); spanCtx = spanCv.getContext("2d"); }
    if (spanCv.width !== cw || spanCv.height !== ch) { spanCv.width = cw; spanCv.height = ch; }
    const sxk = cw / W, syk = v && v.ky ? v.ky : ch / H;
    const dx0 = Math.max(0, Math.floor((x0 - 3) * sxk));
    const dx1 = Math.min(cw, Math.ceil((x1 + 3) * sxk));
    const dy0 = Math.max(0, Math.floor((deckY - 0.06 * H) * syk));
    const dy1 = ch;
    if (dx1 <= dx0 || dy1 <= dy0) return;
    const bx0 = dx0 / sxk, bx1 = dx1 / sxk, by0 = dy0 / syk, by1 = dy1 / syk; // same box in CSS px
    const first = Math.floor((cam - 0.5) / SPAN_BAY_U) - 1;
    const last = Math.ceil((cam + 0.5) / SPAN_BAY_U) + 1;
    const arrived = (id, b, k) => v || G.secs(id) >= hh(b, 0, k) * (G.BEATS[G.idxOf(id)].ease || G.beatDur(id)) * 0.8;
    // a pier's nests grow up out of the pier over 0.4 s (ease-out), in 48ths (fine for a 165 Hz display) so the offscreen redraws only while a nest is growing
    const nestGrow = b => {
      if (v) return 1;
      const t = clamp((G.secs("walk") - hh(b, 0, 21) * G.BEATS[G.idxOf("walk")].ease * 0.8) / 0.4, 0, 1);
      return Math.round((1 - (1 - t) * (1 - t)) * 48) / 48;
    };
    // everything in the offscreen depends on these only: blit it when none changed
    let sig = 0;
    for (let b = first; b <= last; b++) {
      sig = (sig * 31 + (arrived("trade", b, 2) ? 1 : 0) + Math.round(nestGrow(b) * 48) * 2 + (arrived("trade", b, 41) ? 128 : 0)) | 0;
    }
    let gapSig = 0;
    for (let i = 0; i < RAIL_GAPS.length; i++) if (v || railOpen(i)) gapSig++; // gaps only ever open, so the count names the set
    const K = spanKey;
    const same = K[0] === cw && K[1] === ch && K[2] === W && K[3] === H && K[4] === x0 && K[5] === x1
      && K[6] === cam && K[7] === sig && K[8] === dx0 && K[9] === dx1 && K[10] === dy0 && K[11] === lit && K[12] === gapSig && K[13] === fogEnd && K[14] === (edge ? 1 : 0);
    if (same) {
      ctx.save();
      ctx.globalAlpha = clamp(grow * 3, 0, 1) * 0.9;
      ctx.drawImage(spanCv, dx0, dy0, dx1 - dx0, dy1 - dy0, bx0, by0, bx1 - bx0, by1 - by0);
      ctx.restore();
      return;
    }
    K[0] = cw; K[1] = ch; K[2] = W; K[3] = H; K[4] = x0; K[5] = x1;
    K[6] = cam; K[7] = sig; K[8] = dx0; K[9] = dx1; K[10] = dy0; K[11] = lit; K[12] = gapSig; K[13] = fogEnd; K[14] = edge ? 1 : 0;
    const g = spanCtx;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
    g.clearRect(dx0, dy0, dx1 - dx0, dy1 - dy0);
    g.setTransform(sxk, 0, 0, syk, 0, 0);

    const slab = 0.020 * H;
    const yt = deckY + slab; // slab underside
    const sh = 0.06 * H; // shoulder half-span
    const CITY_LIT = "#1e262d", CITY_SHADE = "#12181d", UNDER_LIT = "#161c21", UNDER_SHADE = "#0e1216", WIN = "rgba(245,208,107,0.35)";
    // while it is drawn (point, drawn) the deck is lit: a held step well above the backdrop and a pale cold edge
    const SLAB = "#11161a", DECK_TOP = lit ? "#2e383f" : "#1e262c", DECK_HI = "#34414b";

    g.save();
    g.beginPath();
    g.rect(x0 - 2, 0, (x1 - x0) + 4, v && v.fogEnd ? v.fogEnd : H);
    g.clip();

    // belly: a shallow sag between each pair of legs, like a belly
    g.fillStyle = SLAB;
    g.beginPath();
    for (let b = first; b < last; b++) {
      const xa = sx(b * SPAN_BAY_U);
      const xn = sx((b + 1) * SPAN_BAY_U);
      g.moveTo(xa + sh, yt - 1);
      g.quadraticCurveTo((xa + xn) / 2, yt + 0.05 * H, xn - sh, yt - 1);
      g.closePath();
    }
    g.fill();

    // hanging cities: clustered towers grown down from the slab's underside
    for (let b = first; b < last; b++) {
      if (!(hh(b, 0, 1) < 0.45 && arrived("trade", b, 2))) continue;
      const cu = (b + 0.3 + 0.4 * hh(b, 0, 3)) * SPAN_BAY_U;
      const cx = sx(cu);
      const cwid = (0.012 + 0.018 * hh(b, 0, 4)) * H;
      const n = 4 + Math.floor(hh(b, 0, 5) * 6);
      for (let i = 0; i < n; i++) {
        const x = cx + (hh(b, i, 6) * 2 - 1) * cwid;
        const w = Math.max(1, (0.0015 + 0.003 * hh(b, i, 7)) * H);
        const ht = (0.006 + 0.03 * hh(b, i, 8) * hh(b, i, 8)) * H;
        const lean = (hh(b, i, 9) - 0.5) * w * 1.2;
        const y0 = yt - 1;
        const y1 = y0 + ht;
        const trace = () => {
          g.beginPath();
          g.moveTo(x - w / 2, y0);
          g.lineTo(x + w / 2, y0);
          g.lineTo(x + w / 2 + lean, y1 - w);
          g.lineTo(x + lean, y1 + w * 1.2);
          g.lineTo(x - w / 2 + lean, y1 - w);
          g.closePath();
        };
        if (w >= 3) {
          Paint.litShade(g, trace, x - w * 0.2, UNDER_LIT, UNDER_SHADE);
        } else {
          trace();
          g.fillStyle = UNDER_LIT;
          g.fill();
        }
        if (ht > 0.012 * H) {
          const m = Math.floor(hh(b, i, 10) * 3);
          g.fillStyle = WIN;
          for (let j = 0; j < m; j++) {
            const f = 0.25 + 0.5 * hh(b, i, 11 + j);
            g.fillRect(Math.round(x + lean * f - 0.5), Math.round(y0 + ht * f), 1, 1);
          }
        }
      }
    }

    // limbs: bowed at a swollen knee, fading toward the void below
    for (let b = first; b <= last; b++) {
      const xb = sx(b * SPAN_BAY_U);
      if (xb < x0 - sh || xb > x1 + sh) continue;
      paintLimb(g, H, deckY, b, xb, nestGrow(b), v && v.fogEnd ? v.fogEnd : H * 1.08);
    }

    // vertebra nubs, under the slab
    g.fillStyle = SLAB;
    g.beginPath();
    for (let u = Math.floor((cam - 0.5) / 0.04) * 0.04; u <= cam + 0.5; u += 0.04) {
      const x = sx(u);
      g.moveTo(x - 0.004 * H, yt - 1);
      g.lineTo(x + 0.004 * H, yt - 1);
      g.lineTo(x + 0.001 * H, yt + 0.006 * H);
      g.closePath();
    }
    g.fill();

    // deck: thin iron slab, lit top face, dark red rail
    g.fillStyle = SLAB;
    g.fillRect(x0, deckY, x1 - x0, slab);
    g.fillStyle = DECK_TOP;
    g.fillRect(x0, deckY - 0.012 * H, x1 - x0, 0.012 * H);
    g.fillStyle = DECK_HI;
    g.fillRect(x0, deckY - 0.012 * H, x1 - x0, 0.003 * H);
    if (edge) { g.fillStyle = "#8a98a3"; g.fillRect(x0, deckY - 0.012 * H, x1 - x0, Math.max(1, 0.0015 * H)); } // cutscene only: thin bright top edge
    g.fillStyle = "#6e1a1a";
    g.fillRect(x0, Math.round(railY(H)), x1 - x0, 2);
    if (gapSig) {
      const ry = Math.round(railY(H));
      // homepage: the end-state pattern repeats along the whole drawn rail (period = the gaps' own range)
      const per = ROOT_U + 0.22 - SPAN_START_U;
      const k0 = v ? Math.floor((startU - ROOT_U - 0.22) / per) : 0, k1 = v ? Math.ceil((endU - SPAN_START_U) / per) : 0;
      for (let k = k0; k <= k1; k++) {
        const sxk2 = k ? (u => sx(u + k * per)) : sx;
        for (let i = 0; i < RAIL_GAPS.length; i++) {
          if (!v && !railOpen(i)) continue;
          const R = RAIL_GAPS[i];
          if (sxk2(R.u1 + R.str) < x0 - 2 || sxk2(R.u0 - R.stl) > x1 + 2) continue;
          clearGap(g, R, ry, sxk2);
        }
      }
    }

    // deck cities: little towers standing on the rail
    for (let b = first; b < last; b++) {
      if (!(hh(b, 0, 40) < 0.55 && arrived("trade", b, 41))) continue;
      const cu = (b + 0.15 + 0.7 * hh(b, 0, 42)) * SPAN_BAY_U;
      const cx = sx(cu);
      const cwid = (0.01 + 0.02 * hh(b, 0, 43)) * H;
      const n = 5 + Math.floor(hh(b, 0, 44) * 8);
      const yb = railY(H);
      for (let i = 0; i < n; i++) {
        const x = cx + (hh(b, i, 45) * 2 - 1) * cwid;
        const w = Math.max(1, (0.0015 + 0.003 * hh(b, i, 46)) * H);
        const ht = (0.004 + 0.016 * hh(b, i, 47) * hh(b, i, 47)) * H;
        const lean = (hh(b, i, 48) - 0.5) * w * 1.0;
        const trace = () => {
          g.beginPath();
          g.moveTo(x - w / 2, yb + 1);
          g.lineTo(x + w / 2, yb + 1);
          g.lineTo(x + w / 2 + lean, yb - ht);
          if (hh(b, i, 49) > 0.5) g.lineTo(x + lean, yb - ht - w * 1.6);
          g.lineTo(x - w / 2 + lean, yb - ht);
          g.closePath();
        };
        if (w >= 3) {
          Paint.litShade(g, trace, x - w * 0.2, CITY_LIT, CITY_SHADE);
        } else {
          trace();
          g.fillStyle = CITY_LIT;
          g.fill();
        }
        if (ht > 0.008 * H) {
          const m = Math.floor(hh(b, i, 50) * 3);
          g.fillStyle = WIN;
          for (let j = 0; j < m; j++) {
            const f = 0.2 + 0.6 * hh(b, i, 51 + j);
            g.fillRect(Math.round(x + lean * f - 0.5), Math.round(yb - ht * f), 1, 1);
          }
        }
      }
    }

    g.restore();

    // fog mask: legs and both ends dissolve into the void
    g.globalCompositeOperation = "destination-out";
    const vlen = fogEnd - yt;
    const vgrad = g.createLinearGradient(0, yt, 0, fogEnd);
    vgrad.addColorStop(0, "rgba(0,0,0,0)");
    vgrad.addColorStop(clamp(0.14 * H / vlen, 0, 1), "rgba(0,0,0,0.30)");
    vgrad.addColorStop(clamp(0.30 * H / vlen, 0, 1), "rgba(0,0,0,0.80)");
    vgrad.addColorStop(1, "rgba(0,0,0,1)");
    g.fillStyle = vgrad;
    if (by1 - Math.max(yt, by0) > 0) g.fillRect(bx0, Math.max(yt, by0), bx1 - bx0, by1 - Math.max(yt, by0));

    const len = x1 - x0;
    const hgrad = g.createLinearGradient(x0, 0, x1, 0);
    const fa = Math.min(0.30 * W / len, 0.5);
    const fb = Math.min(0.22 * W / len, 0.5);
    if (fa >= 1 - fb) {
      hgrad.addColorStop(0, "rgba(0,0,0,1)");
      hgrad.addColorStop(0.5, "rgba(0,0,0,0)");
      hgrad.addColorStop(1, "rgba(0,0,0,1)");
      g.fillStyle = hgrad;
      g.fillRect(bx0, by0, bx1 - bx0, by1 - by0);
    } else {
      hgrad.addColorStop(0, "rgba(0,0,0,1)");
      hgrad.addColorStop(fa, "rgba(0,0,0,0)");
      hgrad.addColorStop(1 - fb, "rgba(0,0,0,0)");
      hgrad.addColorStop(1, "rgba(0,0,0,1)");
      g.fillStyle = hgrad;
      const la = bx0, lb = Math.min(bx1, x0 + fa * len);
      if (lb > la) g.fillRect(la, by0, lb - la, by1 - by0);
      const ra = Math.max(bx0, x1 - fb * len), rb = bx1;
      if (rb > ra) g.fillRect(ra, by0, rb - ra, by1 - by0);
    }
    g.globalCompositeOperation = "source-over";

    // composite onto the real canvas
    ctx.save();
    ctx.globalAlpha = clamp(grow * 3, 0, 1) * 0.9;
    ctx.drawImage(spanCv, dx0, dy0, dx1 - dx0, dy1 - dy0, bx0, by0, bx1 - bx0, by1 - by0);
    ctx.restore();
  }

  // the last image, u = seconds of the walk beat (T - 36.65): the opening's point and rings, where it stood, grow from nothing (T 43.8), one double beat, and narrow to nothing (44.8)
  function drawLastPoint(ctx, u) {
    const t = u - 7.15;
    if (t <= 0 || t >= 1) return;
    const rise = ease(t / 0.35), size = rise * (1 - ease((t - 0.65) / 0.35));
    const w = t - 0.53;   // the weak second beat, full at T 44.4
    const beat = Math.max(t <= 0.35 ? rise : Math.exp((0.35 - t) / 0.11), w < 0 ? 0 : 0.55 * (w < 0.07 ? w / 0.07 : Math.exp((0.07 - w) / 0.11)));
    const br = G.reduced ? 1 : 0.8 + 0.45 * beat;
    const cx = G.W * 0.5, cy = G.H * 0.46, m = Math.min(G.W, G.H);
    // quieter than the opening: one wave with its double beat
    const pulse = k => G.reduced ? 0 : 0.6 * Math.max(wave(t - 0.27 - 0.04 * k), 0.55 * wave(t - 0.52 - 0.04 * k));
    drawRings(ctx, cx, cy, G.reduced ? 0 : u, 0, 1, size, pulse);
    ctx.fillStyle = "#8c8c8c";
    ctx.beginPath(); ctx.arc(cx, cy, 7 * br * size, 0, 6.283); ctx.fill();
    ctx.fillStyle = "#b4b4b4";
    ctx.beginPath(); ctx.arc(cx, cy, 5 * br * size, 0, 6.283); ctx.fill();
  }

  window.GenVoid = Object.assign(window.GenVoid || {}, {
    fillBg, drawMotes, drawChaos, drawPoint, drawOpening, drawLastPoint,drawSpan, paintSpan, SPAN_BAY_U, paintLimb, hh,
  });
})();

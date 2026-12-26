/* The hill of real buildings behind Mordrial's building: three terraces, each
   higher and further back, roofs above roofs. Every building is baked once to
   its own sprite; a frame draws earth, retaining wall and images. u is in the
   mainland's units, heights in G.H, rows 1 (nearest) to 3 (furthest). */
(function () {
  "use strict";

  const { mulberry, clamp } = Util;
  const { poly, litShade, rect, circle } = Paint;
  const { band, arch, litRect } = LandKit;
  const { mixHex } = GenPaint;

  const SKY = "#0d1114";
  const MIX = [0.20, 0.34, 0.47];
  const LEFT = -0.92, RIGHT = 0.90;

  /* ===================== the ground ===================== */
  /* [u, height] a row: row 1 climbs right, row 2 back left, row 3 right to the summit */
  const KNOTS = [
    [[-0.92, 0], [-0.87, 0.04], [-0.74, 0.055], [-0.60, 0.075], [-0.48, 0.105], [-0.40, 0.11], [-0.32, 0.125],
      [-0.22, 0.165], [-0.14, 0.195], [-0.06, 0.18], [0.10, 0.10], [0.40, 0.06], [0.74, 0.04], [0.90, 0]],
    [[-0.92, 0], [-0.87, 0.09], [-0.78, 0.165], [-0.69, 0.205], [-0.60, 0.25], [-0.52, 0.265], [-0.40, 0.245],
      [-0.28, 0.225], [-0.14, 0.21], [-0.04, 0.20], [0.10, 0.16], [0.40, 0.12], [0.74, 0.08], [0.90, 0]],
    [[-0.92, 0], [-0.87, 0.12], [-0.78, 0.20], [-0.69, 0.245], [-0.60, 0.275], [-0.50, 0.30], [-0.36, 0.345],
      [-0.24, 0.37], [-0.12, 0.33], [0.02, 0.25], [0.40, 0.17], [0.74, 0.10], [0.90, 0]],
  ];
  /* monotone cubic tangents: smooth, and flat at every crest and saddle */
  const SLOPES = KNOTS.map((K) => K.map(([u, f], i) => {
    if (i === 0 || i === K.length - 1) return 0;
    const d0 = (f - K[i - 1][1]) / (u - K[i - 1][0]);
    const d1 = (K[i + 1][1] - f) / (K[i + 1][0] - u);
    return d0 * d1 <= 0 ? 0 : 2 * d0 * d1 / (d0 + d1);
  }));

  function lift(u, row) {
    if (u <= LEFT || u >= RIGHT) return 0;
    const K = KNOTS[row - 1], S = SLOPES[row - 1];
    let i = 0;
    while (u > K[i + 1][0]) i++;
    const [u0, f0] = K[i], [u1, f1] = K[i + 1];
    const d = u1 - u0, t = (u - u0) / d, t2 = t * t, t3 = t2 * t;
    const f = (2 * t3 - 3 * t2 + 1) * f0 + (t3 - 2 * t2 + t) * d * S[i] +
      (3 * t2 - 2 * t3) * f1 + (t3 - t2) * d * S[i + 1];
    /* roughness, none at the keep or the two ends */
    const calm = clamp(Math.min(Math.abs(u + 0.40), u - LEFT, RIGHT - u) * 10, 0, 1);
    const rough = 0.0042 * Math.sin(u * 37 + row * 2.1 + 1.3 * Math.sin(u * 13 + row)) +
      0.0024 * Math.sin(u * 89 + row * 5.3 + Math.sin(u * 29));
    const own = Math.max(0, f + rough * calm);
    /* a further row is never lower than a nearer one */
    return row > 1 ? Math.max(own, lift(u, row - 1)) : own;
  }

  /* ===================== streets and lanes ===================== */
  /* where the street of row 1 bends round into row 2's, and 2's into 3's: [u, side] */
  const HAIRPINS = [[-0.19, 1], [-0.51, -1]];
  /* lanes of the slope under row 2, then under row 3: [u, share], 0 the lower street, 1 the upper */
  const LANES = [
    [
      { p: [[-0.83, 0], [-0.808, 0.25], [-0.84, 0.5], [-0.802, 0.76], [-0.79, 1]] },
      { p: [[-0.73, 0], [-0.75, 0.28], [-0.715, 0.5], [-0.665, 0.62], [-0.648, 0.84], [-0.668, 1]] },
      { p: [[-0.715, 0.5], [-0.728, 0.68], [-0.762, 0.8], [-0.748, 1]], from: [-0.75, 0.28] },
      { p: [[-0.565, 0], [-0.54, 0.24], [-0.585, 0.42], [-0.568, 0.62]], blind: true },
      { p: [[-0.30, 0], [-0.291, 0.17], [-0.2855, 0.29], [-0.2855, 0.40], [-0.291, 0.49], [-0.311, 0.60], [-0.318, 0.68], [-0.313, 0.78], [-0.296, 1]], stair: true },
      { p: [[-0.25, 0], [-0.222, 0.2], [-0.155, 0.42], [-0.215, 0.72], [-0.232, 1]] },
    ],
    [
      { p: [[-0.805, 0], [-0.768, 0.35], [-0.792, 0.65], [-0.752, 1]] },
      /* not drawn: it ran beside both streets; still shapes the houses */
      { p: [[-0.645, 0], [-0.62, 0.22], [-0.665, 0.45], [-0.635, 0.72], [-0.655, 1]], hidden: true },
      { p: [[-0.46, 0], [-0.492, 0.25], [-0.452, 0.52], [-0.437, 0.76], [-0.468, 1]], stair: true },
      { p: [[-0.335, 0], [-0.29, 0.22], [-0.345, 0.42], [-0.385, 0.7], [-0.352, 1]] },
      { p: [[-0.245, 0], [-0.252, 0.3], [-0.19, 0.46], [-0.172, 0.72], [-0.212, 1]] },
      { p: [[-0.12, 0], [-0.142, 0.3], [-0.098, 0.58], [-0.125, 1]], stair: true },
    ],
  ];
  /* Catmull-Rom through the hand-placed points, once */
  for (const [r, slope] of LANES.entries()) for (const lane of slope) {
    const p = lane.p, pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      /* a branch leaves along the lane it forks from */
      const a = i ? p[i - 1] : lane.from || p[0], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = i ? 1 : 0; j <= 24; j++) {
        const t = j / 24;
        const at = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t * t +
          (3 * b[k] - a[k] - 3 * c[k] + e[k]) * t * t * t);
        const u = at(0), s = clamp(at(1), 0, 1);
        const upper = lift(u, r + 2);
        pts.push({ u, s, z: lift(u, r + 1) * (1 - s) + upper * s, upper });
      }
    }
    lane.pts = pts;
  }
  /* each street: the terrace edge with its swelling and pinching width (G.H) */
  const STEPS = Math.round((RIGHT - LEFT) / 0.004);
  const STREETS = [1, 2, 3].map((row) => Array.from({ length: STEPS + 1 }, (_, i) => {
    const u = LEFT + (RIGHT - LEFT) * i / STEPS;
    const swell = 0.7 * Math.sin(u * 23 + row * 1.7) + 0.3 * Math.sin(u * 59 + row);
    return { u, w: [0.0083, 0.0069, 0.0058][row - 1] + [0.0016, 0.0014, 0.0012][row - 1] * swell };
  }));

  /* ===================== who stands where ===================== */
  const HUES = {
    brick: [["#7c4036", "#46282a"], ["#693b35", "#3d333a"]],
    slate: [["#526271", "#2f3a46"], ["#414f5c", "#40323a"]],
    stone: [["#72604a", "#46352f"], ["#5c5044", "#36302e"]],
    iron: [["#41424a", "#24252b"], ["#35353d", "#2b2024"]],
  };
  function hueAt(u, i, rnd) {
    const edge = (rnd() - 0.5) * 0.08;
    if (Math.abs(u + 0.69) < 0.05) return "iron";
    if (u > -0.62 + edge && u < -0.20 + edge) return rnd() < 0.16 ? "stone" : "brick";
    return (i + (rnd() < 0.2)) % 2 ? "stone" : "slate";
  }
  const house = (kind, u, w, h, i, seed, rnd) => ({ kind, u, w, h, hue: hueAt(u, i, rnd), tone: i % 2,
    mirror: rnd() < 0.5, pitch: 0.7 + 0.6 * rnd(), seed });
  /* lowest ground under a footprint: a roof stands h above it */
  const footing = (u, w, row) => Math.min(...[-0.5, 0, 0.5].map((f) => lift(clamp(u + f * w, -0.89, 0.89), row)));
  const BIG = ["hall", "cathedral", "rotunda", "gate", "arcade", "cluster"];
  const SMALL = ["cluster", "hall", "keep", "stepped", "round", "bell"];

  /* uneven knots of touching houses with gaps between; lane mouths and hairpins stay open */
  function layout(row) {
    const rnd = mulberry(4100 + row * 977);
    const shut = [
      ...(LANES[row - 1] || []).map(({ p }) => [p[0][0] - 0.007, p[0][0] + 0.007]),
      ...(LANES[row - 2] || []).filter((l) => !l.blind).map(({ p }) => [p[p.length - 1][0] - 0.004, p[p.length - 1][0] + 0.004]),
      ...(row === 1 ? [[-0.185, -0.11]] : row === 2 ? [[-0.61, -0.52]] : []),
    ].sort((p, q) => p[0] - q[0]);
    let u = -0.89, i = 0, last = "";
    const list = [];
    while (u < 0.74) {
      for (let knot = 3 + Math.floor(rnd() * 6); knot > 0 && u < 0.74; knot--, i++) {
        const big = rnd() < 0.2;
        const pool = (big ? BIG : SMALL).filter((k) => k !== last);
        const kind = last = pool[Math.floor(rnd() * pool.length)];
        const w = big ? 0.034 + 0.013 * rnd() : 0.015 + 0.012 * rnd();
        let at = u + w / 2;
        for (const [m0, m1] of shut) if (at + w / 2 > m0 && at - w / 2 < m1) at = m1 + w / 2;
        let h = (big ? 0.075 + 0.055 * rnd() : 0.035 + 0.05 * Math.pow(rnd(), 1.4)) * (row === 3 ? 0.92 : 1);
        if (row === 1 && Math.abs(at + 0.40) < 0.09) h = Math.min(h, 0.07);
        const foot = footing(at, w, row);
        /* behind the keep the roofs still climb past it */
        if (row === 3 && at > -0.48 && at < -0.32 && (big || i % 2)) h = 0.442 + 0.025 * rnd() - foot;
        h = clamp(Math.min(h, 0.472 - foot), 0.035, 0.13);
        list.push(house(kind, at, w, h, i, row * 1000 + 17 + i, rnd));
        u = at + w / 2 - 0.38 * rnd() * w;
      }
      u += 0.005 + 0.016 * rnd();
    }
    return list;
  }
  /* small houses share one sprite pool a row: 4 hues, 3 plans, each also mirrored */
  const POOLS = [1, 2, 3].map((row) => {
    const rnd = mulberry(6200 + row * 389), pool = {};
    for (const [n, hue] of Object.keys(HUES).entries()) {
      pool[hue] = [0, 1, 2].flatMap((j) => {
        const kind = ["hall", "cluster", "stepped", "keep"][(n + j + row) % 4];
        const art = { kind, hue, tone: j % 2, w: 0.033 + 0.01 * rnd(), h: 0.042 + 0.008 * j + 0.002 * rnd(),
          pitch: 0.7 + 0.6 * rnd(), seed: 6000 + row * 100 + n * 10 + j, pooled: true };
        return [false, true].map((mirror) => ({ ...art, mirror }));
      });
    }
    return pool;
  });
  /* houses packed on the slope under row's street (row 1: down to the city), in
     lines that follow the street's curve; z is the foot's height, lower drawn last */
  function slopeHouses(row) {
    const rnd = mulberry(7300 + row * 613), list = [];
    const street = (u) => STREETS[row - 1][Math.round((u - LEFT) / (RIGHT - LEFT) * STEPS)].w;
    const lanes = row > 1 ? LANES[row - 2] : [];
    /* a lane stays a cut: only a roof's tip may reach over it */
    const clear = (u, w, z, top) => lanes.every((l) => l.pts.every((q) =>
      Math.abs(q.u - u) > w * 0.4 + 0.001 || q.z < z - 0.002 || q.z > top - 0.016));
    /* a few uneven bare patches */
    const bare = Array.from({ length: row > 1 ? 2 : 0 }, (_, i) =>
      ({ u: -0.72 + 0.34 * i + 0.1 * rnd(), d: 0.03 + 0.05 * rnd(), ru: 0.01 + 0.01 * rnd() }));
    const put = (u, top, art) => {
      list.push({ art, u, w: art.w, h: art.h, z: top - art.h, seed: 8000 + row * 1000 + list.length });
    };
    const pick = (u) => {
      const set = POOLS[row - 1][hueAt(u, Math.floor(rnd() * 2), rnd)];
      return set[Math.floor(rnd() * set.length)];
    };
    /* line 0: broken runs of roofs over the street's lower edge and wall */
    let run = 2;
    for (let u = -0.895; u < -0.09;) {
      const art = pick(u), at = u + art.w / 2;
      const edge = lift(at, row) - street(at), top = edge + 0.007 + 0.008 * rnd();
      if (top - art.h > -0.024 && clear(at, art.w, top - art.h, top)) {
        put(at, top, art);
        u = at + art.w * (0.6 + 0.2 * rnd());
        if (--run <= 0) { run = 3 + Math.floor(rnd() * 2); u += (row === 1 ? 0.002 : 0.008) + (row === 1 ? 0.008 : 0.018) * rnd(); }
      } else u += 0.003;
    }
    if (row === 1) return list.sort((p, q) => q.z + q.h - p.z - p.h);
    for (let line = 0; line < 9; line++) {
      for (let u = -0.9 + 0.012 * rnd(); u < -0.1;) {
        const art = pick(u), at = u + art.w / 2;
        const down = 0.001 + 0.022 * line + 0.005 * Math.sin(at * 41 + line * 2.3 + row) + 0.007 * rnd();
        const top = lift(at, row) - street(at) - down;
        /* nothing wholly under the lower street */
        if (top < lift(at, row - 1) + 0.008) { u += 0.006; continue; }
        if (bare.some((p) => ((at - p.u) / p.ru) ** 2 + ((down - p.d) / 0.013) ** 2 < 1)) { u += 0.006; continue; }
        if (!clear(at, art.w, top - art.h, top)) { u += 0.003; continue; }
        put(at, top, art);
        u = at + art.w * (0.59 + 0.23 * rnd());
      }
    }
    return list.sort((p, q) => q.z + q.h - p.z - p.h);
  }
  /* the layout lists, made by build() on first need */
  let SLOPE_HOUSES, ROWS, COVER, DRAWN, GARDENS, REACH;
  /* a bridge or aqueduct over the widest gap inside [u0, u1] */
  function span(list, u0, u1, h, seed) {
    let best = null;
    for (let i = 1; i < list.length; i++) {
      const p = list[i - 1], q = list[i];
      if (p.u < u0 || q.u > u1) continue;
      const gap = q.u - q.w / 2 - p.u - p.w / 2;
      if (!best || gap > best.gap) best = { gap, p, q };
    }
    const { p, q } = best;
    return { kind: "span", u: (p.u + q.u) / 2, w: q.u - p.u, h, hue: "stone", tone: 1, mirror: false, pitch: 1, seed };
  }
  /* drawn tall first, so the short ones stand in front */
  const tallRows = () => [1, 2, 3].map((row) => {
    const list = layout(row);
    const byHeight = list.slice().sort((p, q) => q.h - p.h);
    if (row === 1) byHeight.unshift(span(list, -0.10, 0.45, 0.046, 1901));
    if (row === 2) byHeight.unshift(span(list, -0.50, -0.02, 0.052, 2901));
    return byHeight;
  });

  /* for build's many "what is here" tests: a list sorted by u, of which only the stretch within reach of u
     is tried, up to the first hit. Every caller asks any-of, a sum or a minimum, so the order is free */
  const byU = (list) => list.slice().sort((p, q) => p.u - q.u);
  const widest = (list) => Math.max(...list.map((b) => b.w));
  function someNear(list, u, reach, test) {
    let i = 0, j = list.length;
    while (i < j) { const m = (i + j) >> 1; if (list[m].u < u - reach) i = m + 1; else j = m; }
    for (; i < list.length && list[i].u <= u + reach; i++) if (test(list[i])) return true;
    return false;
  }
  /* slope houses, and the rows' buildings on their footings, each sorted by u */
  const sites = () => ({
    slope: SLOPE_HOUSES.map((list) => ({ list: byU(list), w: widest(list) })),
    tall: ROWS.map((list, r) => ({ w: widest(list), list: byU(list.map((b) => ({ u: b.u, w: b.w, h: b.h,
      z: footing(b.u, b.w, r + 1), high: b.h >= 0.07 || b.kind === "span" }))) })),
  });

  /* small houses just below the streets, bends and lanes: the roads show only in short gaps */
  function coverHouses(at) {
    const K = 1.45; /* u to G.H on a wide screen */
    const covers = [[], [], []];
    const streetZ = (u, row) => lift(u, row) - 0.35 *
      STREETS[row - 1][clamp(Math.round((u - LEFT) / (RIGHT - LEFT) * STEPS), 0, STEPS)].w;
    const inside = (p, b, fw, fh) => Math.abs(p.u - b.u) < b.w * fw && p.z > b.z && p.z < b.z + b.h * fh;
    /* what hides a point of row's roads without the cover: lower rows are painted later */
    const hidden = (p, row) => p.z < (row > 1 ? lift(p.u, row - 1) : 0) ||
      at.slope.slice(0, row).some(({ list, w }) => someNear(list, p.u, w / 2, (b) => inside(p, b, 0.45, 0.85))) ||
      at.tall.slice(0, row - 1).some(({ list, w }) => someNear(list, p.u, w / 2, (b) => inside(p, b, 0.45, 0.8)));
    for (const row of [1, 2, 3]) {
      const rnd = mulberry(11200 + row * 461), samples = [];
      let paths = 0;
      /* a path through [u, z] points, sampled about every 0.002 u */
      const road = (pts, bend) => {
        const path = paths++;
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1], b = pts[i], d = Math.hypot(b.u - a.u, (b.z - a.z) * K);
          const n = Math.ceil(d / 0.002);
          for (let j = 0; j < n; j++)
            samples.push({ u: a.u + (b.u - a.u) * j / n, z: a.z + (b.z - a.z) * j / n, d: d / n, path, bend });
        }
      };
      const span0 = Math.round((RIGHT - LEFT - 0.04) / 0.004);
      road(Array.from({ length: span0 + 1 }, (_, i) => {
        const u = LEFT + 0.02 + 0.004 * i;
        return { u, z: streetZ(u, row) };
      }));
      if (row > 1) for (const lane of LANES[row - 2]) if (!lane.hidden) road(lane.pts);
      if (row < 3) {
        const [u0, side] = HAIRPINS[row - 1];
        const za = streetZ(u0, row), zb = streetZ(u0, row + 1), reach = side * 0.9 * Math.abs(zb - za) * K;
        const tilt = (r) => (streetZ(u0 + 0.006, r) - streetZ(u0 - 0.006, r)) / 0.012;
        const P = [[u0, za], [u0 + reach, za + tilt(row) * reach], [u0 + reach, zb + tilt(row + 1) * reach], [u0, zb]];
        const bend = Array.from({ length: 25 }, (_, i) => {
          const t = i / 24, v = 1 - t, k = [v * v * v, 3 * v * v * t, 3 * v * t * t, t * t * t];
          const at = (c) => k.reduce((sum, f, j) => sum + f * P[j][c], 0);
          return { u: at(0), z: at(1) };
        });
        bend.push({ u: u0 - side * 0.012, z: streetZ(u0 - side * 0.012, row + 1) });
        road(bend, true);
      }
      for (const p of samples) p.done = hidden(p, row);
      const open = samples.filter((p) => !p.done), near = byU(open);
      /* what the other houses leave open: long runs to cover, short glimpses to keep */
      let path = -1, want = true, left = 0;
      for (const p of open) {
        if (p.bend) continue;
        if (p.path !== path) { path = p.path; want = true; left = 0.05 * rnd(); }
        if ((left -= p.d) <= 0) { want = !want; left = want ? 0.036 + 0.02 * rnd() : (row > 1 ? 0.046 : 0.022) + 0.01 * rnd(); }
        p.want = want;
      }
      /* one short piece of the bend shows */
      const turn = open.filter((p) => p.bend), peek = Math.floor(turn.length * (0.3 + 0.4 * rnd()));
      for (const [i, p] of turn.entries()) p.want = Math.abs(i - peek) > 4;
      const place = (p, i) => {
        let best = null;
        for (let t = 0; t < 16; t++) {
          const set = POOLS[row - 1][hueAt(p.u, i + t, rnd)], art = set[Math.floor(rnd() * set.length)];
          const u = p.u + (rnd() - 0.5) * art.w * 0.85;
          /* never more than the bottom third of a big house or a span */
          let cap = 0.475;
          for (let r = row; r <= 3; r++) someNear(at.tall[r - 1].list, u, (art.w + at.tall[r - 1].w) * 0.42, (b) => {
            if (b.high && Math.abs(u - b.u) < (art.w + b.w) * 0.42)
              cap = Math.min(cap, Math.max(b.z + b.h / 3, lift(u, r) + 0.007));
          });
          const top = Math.max(art.h - 0.024, Math.min(cap, p.z + art.h * (0.2 + 0.5 * rnd())));
          const b = { art, u, w: art.w, h: art.h, z: top - art.h };
          if (!inside(p, b, 0.45, 0.85)) continue;
          let score = 0;
          someNear(near, u, art.w / 2, (q) => {
            if (!q.want) { if (inside(q, b, 0.5, 1)) score -= 12; } else if (!q.done && inside(q, b, 0.45, 0.85)) score++;
          });
          if (!best || score > best.score) best = { b, score };
        }
        if (!best) return;
        best.b.seed = 20000 + row * 1000 + covers[row - 1].length;
        covers[row - 1].push(best.b);
        someNear(near, best.b.u, best.b.w / 2, (q) => { if (inside(q, best.b, 0.45, 0.85)) q.done = true; });
      };
      for (const [i, p] of open.entries()) if (p.want && !p.done) place(p, i);
      /* no piece left longer than a glimpse */
      let run = 0, last = -1;
      for (const [i, p] of samples.entries()) {
        if (p.path !== last) { last = p.path; run = 0; }
        if (!p.done && (run += p.d) > 0.029) place(p, i);
        if (p.done) run = 0;
      }
    }
    return covers;
  }

  /* stretches of each terrace edge that are walled */
  const WALLS = [
    [[-0.75, -0.60], [-0.50, -0.31], [-0.13, 0.02], [0.22, 0.36]],
    [[-0.84, -0.73], [-0.56, -0.43], [-0.36, -0.24], [0.03, 0.17], [0.45, 0.56]],
    [[-0.68, -0.52], [-0.45, -0.33], [-0.12, 0.10], [0.34, 0.44]],
  ];
  /* gardens: clumps of trees where the slope stays bare, in (u, G.H) like the houses */
  function gardenTrees(at) {
    const rnd = mulberry(9100), rows = [[], [], []];
    const streetW = (u, row) => STREETS[row - 1][clamp(Math.round((u - LEFT) / (RIGHT - LEFT) * STEPS), 0, STEPS)].w;
    const covered = (u, z, row) => at.slope.slice(0, row).some(({ list, w }) => someNear(list, u, w / 2, (b) =>
      Math.abs(u - b.u) < b.w * 0.42 && z > b.z - 0.008 && z < b.z + b.h * 0.72)) ||
      at.tall.slice(0, row - 1).some(({ list, w }) => someNear(list, u, w / 2, (b) =>
        Math.abs(u - b.u) < b.w * 0.42 && z > b.z && z < b.z + b.h * 0.8));
    const lanePts = LANES.map((slope) => byU(slope.filter((l) => !l.hidden).flatMap((l) => l.pts)));
    const free = (u, z, th, row) => {
      const half = th * 0.25;
      const bare = [-half, 0, half].every((du) => {
        const x = u + du;
        const walled = WALLS[row - 1].some(([a, b]) => x > a && x < b);
        if (z + th > lift(x, row) - streetW(x, row) * 1.5 - (walled ? 0.014 : 0.001)) return false;
        if (z < (row > 1 ? lift(x, row - 1) : 0) + 0.004) return false;
        return du !== 0 || !covered(x, z + th * 0.65, row);
      });
      if (!bare) return false;
      if (row > 1) {
        const [u0, side] = HAIRPINS[row - 2];
        if ((u - u0) * side > -0.015 && (u - u0) * side < 0.045) return false;
        if (someNear(lanePts[row - 2], u, half + 0.004, (q) =>
          Math.abs(q.u - u) < half + 0.003 && q.z > z - 0.004 && q.z < z + th + 0.004)) return false;
      }
      return rows[row - 1].every((t) => Math.abs(t.u - u) > (t.th + th) * 0.1 || Math.abs(t.z - z) > 0.006);
    };
    let count = 0;
    for (let tries = 0; tries < 30000 && count < 260; tries++) {
      /* the city hides the lowest slope */
      const row = 2 + tries % 2, u = -0.89 + 0.87 * rnd();
      const z = lift(u, row) * (0.05 + 0.9 * rnd());
      const size = 2 + Math.floor(rnd() * 6), clump = [];
      for (let i = 0; i < size * 3 && clump.length < size; i++) {
        const narrow = rnd() < 0.22, th = narrow ? 0.017 + 0.007 * rnd() : 0.010 + 0.009 * rnd();
        const t = { u: u + (i ? (rnd() - 0.5) * 0.026 : 0), z: z + (i ? (rnd() - 0.5) * 0.014 : 0), th, narrow };
        if (free(t.u, t.z, th, row)) { clump.push(t); rows[row - 1].push(t); }
      }
      if (clump.length === 1) rows[row - 1].pop(); else count += clump.length;
    }
    for (const list of rows) list.sort((p, q) => q.z - p.z);
    return rows;
  }

  /* on first need, not at load: the cutscene's warm-up, else the first drawRow; every list has its own seed */
  function build() {
    if (REACH) return;
    SLOPE_HOUSES = [1, 2, 3].map(slopeHouses);
    ROWS = tallRows();
    const at = sites();
    COVER = coverHouses(at);
    /* slope and cover houses in one pass, low = last */
    DRAWN = SLOPE_HOUSES.map((list, r) => list.concat(COVER[r]).sort((p, q) => q.z + q.h - p.z - p.h));
    /* the terrace wall that seats each slope house: ends (of its width), depths (G.H) */
    for (const list of DRAWN) for (const b of list) {
      const rnd = mulberry(b.seed + 40000);
      b.foot = { l: -0.53 - 0.09 * rnd(), r: 0.53 + 0.09 * rnd(), d: [0, 1, 2, 3].map(() => 0.006 + 0.006 * rnd()) };
    }
    GARDENS = gardenTrees(at);
    /* how far each row's widest house reaches from its site, in u, and a little over */
    REACH = [0, 1, 2].map((r) => Math.max(...ROWS[r].concat(DRAWN[r]).map((b) => b.w / 2)) + 0.03);
  }

  /* ===================== parts ===================== */
  /* d = {g, W half width, h, k px detail unit, C palette, rnd, lit share}; base centre at 0, up negative */
  const shaded = (g, pts, split, c) => litShade(g, () => poly(g, pts), split, c[0], c[1]);
  const box = (d, x0, x1, y0, y1, c = d.C.wall) => litRect(d.g, x0, y0, x1, y1, c[0], c[1]);
  const cornice = (d, x0, x1, y) => band(d.g, (x0 + x1) / 2, (x1 - x0) / 2 + 1.2 * d.k, y, 2.6 * d.k,
    { lit: d.C.trim[0], shade: d.C.trim[1] });
  /* pitched roof with its eave shadow */
  function gable(d, x0, x1, eave, apex) {
    const o = 1.5 * d.k, mid = (x0 + x1) / 2;
    shaded(d.g, [[x0 - o, eave], [mid, apex], [x1 + o, eave]], mid, d.C.roof);
    rect(d.g, x0, eave, x1, eave + 1.6 * d.k, d.C.dark);
  }
  function pane(d, x, y, w, h, round) {
    const c = d.rnd() < d.lit ? d.C.warm : d.C.dark;
    if (round) arch(d.g, x, y, w, h, c);
    else rect(d.g, x - w / 2, y - h, x + w / 2, y, c);
  }
  /* window group: as many as fit between x0 and x1, on each row */
  function panes(d, x0, x1, y, rows, step, round, size = 1) {
    const w = 3 * d.k * size, h = 6.5 * d.k * size;
    const n = Math.max(1, Math.floor((x1 - x0) / (w * 2.4)));
    for (let r = 0; r < rows; r++)
      for (let i = 0; i < n; i++) pane(d, x0 + (x1 - x0) * (i + 0.5) / n, y - r * step, w, h, round);
  }
  function door(d, x, w = 6, h = 11) {
    arch(d.g, x, 0, (w + 2.4) * d.k, (h + 1.4) * d.k, d.C.trim[1]);
    arch(d.g, x, 0, w * d.k, h * d.k, d.C.dark);
  }
  function chimney(d, x, foot, top) {
    box(d, x - 2 * d.k, x + 2 * d.k, foot, top);
    rect(d.g, x - 2.8 * d.k, top, x + 2.8 * d.k, top + 2 * d.k, d.C.trim[1]);
  }
  function dormer(d, x, y) {
    const k = d.k;
    box(d, x - 3 * k, x + 3 * k, y, y - 5 * k);
    shaded(d.g, [[x - 4 * k, y - 5 * k], [x, y - 10 * k], [x + 4 * k, y - 5 * k]], x, d.C.roof);
    pane(d, x, y - 0.8 * k, 2.4 * k, 3.6 * k, false);
  }
  function cone(d, x, hw, foot, apex) {
    shaded(d.g, [[x - hw - 1.5 * d.k, foot], [x, apex], [x + hw + 1.5 * d.k, foot]], x, d.C.roof);
  }
  function merlons(d, x0, x1, y) {
    const n = Math.max(2, Math.round((x1 - x0) / (6 * d.k))), s = (x1 - x0) / (n - 0.4);
    for (let i = 0; i < n; i++) box(d, x0 + i * s, x0 + i * s + s * 0.6, y, y - 4 * d.k);
  }
  function dome(d, x, hw, foot, rise) {
    const g = d.g;
    litShade(g, () => {
      g.beginPath(); g.ellipse(x, foot, hw, rise, 0, Math.PI, 0); g.closePath();
    }, x + hw * 0.2, d.C.roof[0], d.C.roof[1]);
  }

  /* ===================== the buildings ===================== */
  const PAINT = {
    cluster(d) {
      const { W, h, k } = d;
      const parts = [[-W, -W * 0.3, 0.52, 0.2], [-W * 0.45, W * 0.25, 0.68, 0.26], [W * 0.15, W * 0.7, 0.44, 0.2], [W * 0.55, W, 0.6, 0.18]];
      for (const i of [1, 0, 3, 2]) {
        const [a, b, e, r] = parts[i], x0 = d.m < 0 ? -b : a, x1 = d.m < 0 ? -a : b;
        const eave = -h * e * (0.9 + 0.1 * d.rnd()), apex = eave - h * r * d.pitch;
        if (i !== 2) chimney(d, x0 + (x1 - x0) * 0.75, eave, Math.max(-h, apex - 2 * k));
        box(d, x0, x1, 0, eave, i % 2 ? d.C.wall2 : d.C.wall);
        gable(d, x0, x1, eave, apex);
        panes(d, x0 + k, x1 - k, -h * 0.14, Math.max(1, Math.floor((-eave - h * 0.1) / (15 * k))), 14 * k, i === 1);
        if (i === 1) dormer(d, x0 + (x1 - x0) * 0.3, eave - h * r * 0.15);
        if (i === 0 || i === 2) door(d, (x0 + x1) / 2, 5, 9);
      }
    },
    hall(d) {
      const { W, h, k } = d, eave = -h * 0.66, apex = eave - h * 0.26 * d.pitch;
      box(d, -W, W, 0, eave);
      shaded(d.g, [[-W - 2 * k, eave], [-W * 0.72, apex], [W * 0.72, apex], [W + 2 * k, eave]], W * 0.35, d.C.roof);
      for (const f of [-0.45, 0, 0.45]) dormer(d, W * f, eave - 2 * k);
      cornice(d, -W, W, eave);
      const n = 5;
      for (let i = 0; i < n; i++) pane(d, -W + 2 * W * (i + 0.5) / n, -h * 0.2, 4 * k, h * 0.38, true);
      for (let i = 0; i <= n; i++) {
        const x = -W + 2 * W * i / n;
        shaded(d.g, [[x - 2.6 * k, 0], [x - 1.4 * k, eave * 0.86], [x + 1.4 * k, eave * 0.86], [x + 2.6 * k, 0]], x, d.C.trim);
      }
      cornice(d, -W, W, -h * 0.16);
      door(d, -W * 0.2 * d.m);
    },
    cathedral(d) {
      const { W, h, k } = d, nave = -h * 0.56, tw = W * 0.3, top = -h * 0.76;
      box(d, -W * 0.55, W * 0.55, 0, nave, d.C.wall2);
      gable(d, -W * 0.55, W * 0.55, nave, -h * 0.8);
      for (const s of [-1, 1]) {
        const x = s * (W - tw);
        box(d, x - tw, x + tw, 0, top);
        cone(d, x, tw, top, -h);
        cornice(d, x - tw, x + tw, top);
        cornice(d, x - tw, x + tw, -h * 0.42);
        pane(d, x, -h * 0.57, 4 * k, h * 0.13, true);
        panes(d, x - tw + k, x + tw - k, -h * 0.18, 1, 0, true);
      }
      circle(d.g, 0, -h * 0.52, 6.5 * k, d.C.trim[0]);
      circle(d.g, 0, -h * 0.52, 4.8 * k, d.rnd() < 0.5 ? d.C.warm : d.C.dark);
      rect(d.g, -0.6 * k, -h * 0.52 - 5 * k, 0.6 * k, -h * 0.52 + 5 * k, d.C.trim[1]);
      rect(d.g, -5 * k, -h * 0.52 - 0.6 * k, 5 * k, -h * 0.52 + 0.6 * k, d.C.trim[1]);
      cornice(d, -W * 0.4, W * 0.4, -h * 0.3);
      door(d, 0, 9, 16);
    },
    rotunda(d) {
      const { W, h, k } = d, base = -h * 0.34, drum = -h * 0.54;
      box(d, -W, W, 0, base, d.C.wall2);
      cornice(d, -W, W, base);
      panes(d, -W, -W * 0.25, -h * 0.1, 1, 0, true);
      panes(d, W * 0.25, W, -h * 0.1, 1, 0, true);
      box(d, -W * 0.66, W * 0.66, base, drum);
      panes(d, -W * 0.6, W * 0.6, base - 2 * k, 1, 0, true);
      cornice(d, -W * 0.66, W * 0.66, drum);
      dome(d, 0, W * 0.68, drum - 2 * k, h * 0.27);
      box(d, -W * 0.14, W * 0.14, -h * 0.8, -h * 0.9, d.C.trim);
      pane(d, 0, -h * 0.81, 2.4 * k, h * 0.07, true);
      cone(d, 0, W * 0.14, -h * 0.9, -h);
      door(d, 0, 8, 13);
    },
    keep(d) {
      const { W, h } = d, top = -h * 0.82;
      box(d, -W * 0.86, W * 0.86, 0, top);
      cornice(d, -W * 0.92, W * 0.92, top);
      merlons(d, -W * 0.92, W * 0.92, top - 2 * d.k);
      for (const s of [-1, 1]) {
        const x = s * W * 0.82;
        box(d, x - W * 0.18, x + W * 0.18, -h * 0.6, -h * 0.92, d.C.wall2);
        cone(d, x, W * 0.18, -h * 0.92, -h);
      }
      panes(d, -W * 0.6, W * 0.6, -h * 0.58, 1, 0, true, 1.2);
      panes(d, -W * 0.6, W * 0.6, -h * 0.34, 1, 0, false);
      cornice(d, -W * 0.86, W * 0.86, -h * 0.25);
      door(d, W * 0.2 * d.m, 7, 12);
    },
    round(d) {
      const { W, h, k } = d, r = W * 0.8, eave = -h * 0.68;
      box(d, -r, r, 0, eave);
      cornice(d, -r, r, eave);
      cone(d, 0, W, eave - 2 * k, -h);
      cornice(d, -r, r, -h * 0.36);
      pane(d, -r * 0.3 * d.m, -h * 0.48, 3 * k, 8 * k, true);
      pane(d, r * 0.25 * d.m, -h * 0.2, 3 * k, 8 * k, true);
      pane(d, 0, eave + 11 * k, 3 * k, 7 * k, true);
      door(d, -r * 0.2 * d.m, 4.5, 9);
    },
    bell(d) {
      const { W, h, k } = d, r = W * 0.78, deck = -h * 0.56, eave = -h * 0.8;
      box(d, -r, r, 0, deck);
      cornice(d, -r, r, deck);
      box(d, -r, r, deck, eave, d.C.wall2);
      arch(d.g, 0, deck - 2.6 * k, r * 1.15, h * 0.19, d.C.dark);
      rect(d.g, -r * 0.24, deck - h * 0.14, r * 0.24, deck - h * 0.08, d.C.trim[0]);
      cornice(d, -r, r, eave);
      cone(d, 0, r, eave - 2 * k, -h);
      cornice(d, -r, r, -h * 0.3);
      for (const y of [0.42, 0.18]) pane(d, 0, -h * y, 3 * k, 7 * k, true);
      door(d, 0, 4.5, 8);
    },
    stepped(d) {
      const { W, h, k } = d;
      let y = 0;
      for (const [f, t] of [[1, 0.36], [0.74, 0.62], [0.48, 0.82]]) {
        box(d, -W * f, W * f, y, -h * t, f === 0.74 ? d.C.wall2 : d.C.wall);
        panes(d, -W * f + k, W * f - k, y - h * 0.08, 1, 0, f < 1);
        y = -h * t;
        cornice(d, -W * f, W * f, y);
        for (const s of [-1, 1]) box(d, s * W * f - 1.6 * k, s * W * f + 1.6 * k, y, y - 6 * k, d.C.trim);
      }
      gable(d, -W * 0.34, W * 0.34, y - 2 * k, -h);
      door(d, -W * 0.4 * d.m, 6, 10);
    },
    gate(d) {
      const { W, h, k } = d, wall = -h * 0.58, r = W * 0.25;
      box(d, -W * 0.6, W * 0.6, 0, wall, d.C.wall2);
      cornice(d, -W * 0.6, W * 0.6, wall);
      gable(d, -W * 0.36, W * 0.36, wall - 2 * k, -h * 0.84);
      panes(d, -W * 0.45, W * 0.45, -h * 0.42, 1, 0, false);
      door(d, 0, W * 0.5 / k, h * 0.34 / k);
      for (const s of [-1, 1]) {
        const x = s * (W - r), tall = s === -d.m, top = -h * (tall ? 0.8 : 0.74);
        box(d, x - r, x + r, 0, top);
        cornice(d, x - r, x + r, top);
        if (tall) cone(d, x, r, top - 2 * k, -h); else merlons(d, x - r - k, x + r + k, top - 2 * k);
        pane(d, x, top + 13 * k, 3 * k, 8 * k, true);
        pane(d, x, -h * 0.24, 3 * k, 8 * k, true);
      }
    },
    arcade(d) {
      const { W, h, k } = d, eave = -h * 0.68;
      box(d, -W, W, 0, eave);
      shaded(d.g, [[-W - 2 * k, eave], [-W * 0.86, -h * 0.82], [W * 0.86, -h * 0.82], [W + 2 * k, eave]], W * 0.4, d.C.roof);
      box(d, -W * 0.24, W * 0.24, eave, -h * 0.85, d.C.wall2);
      gable(d, -W * 0.24, W * 0.24, -h * 0.85, -h);
      pane(d, 0, eave - 2 * k, 4 * k, 8 * k, true);
      for (const x of [-W * 0.6, W * 0.42]) chimney(d, x * d.m, -h * 0.8, -h * 0.92);
      cornice(d, -W, W, eave);
      const n = 6, s = 2 * W / n;
      for (let i = 0; i < n; i++) arch(d.g, -W + s * (i + 0.5), 0, s * 0.68, h * 0.25, d.C.dark);
      cornice(d, -W, W, -h * 0.29);
      panes(d, -W + k, W - k, -h * 0.39, 2, h * 0.14, true);
    },
    span(d) {
      const { g, W, h, k } = d, n = Math.max(3, Math.round(2 * W / (h * 0.75))), s = 2 * W / n;
      box(d, -W, W, 0, -h * 0.86, d.C.wall2);
      /* cut through to what stands behind */
      g.globalCompositeOperation = "destination-out";
      for (let i = 0; i < n; i++) arch(g, -W + s * (i + 0.5), 1, s * 0.66, h * 0.66, "#000");
      g.globalCompositeOperation = "source-over";
      cornice(d, -W, W, -h * 0.86);
      for (let x = -W + 2 * k; x < W; x += 7 * k) rect(g, x, -h, x + 2 * k, -h * 0.88, d.C.trim[1]);
      rect(g, -W, -h, W, -h + 1.4 * k, d.C.trim[0]);
    },
  };

  /* ===================== bake and draw ===================== */
  function palette(b, row) {
    const t = MIX[row - 1], far = (c) => mixHex(c, SKY, t);
    const [wall, roof] = HUES[b.hue][b.tone];
    const wall2 = mixHex(wall, HUES[b.hue][1 - b.tone][0], 0.7);
    const pair = (c) => [far(c), far(mixHex(c, "#120d10", 0.38))];
    return { wall: pair(wall), wall2: pair(wall2), roof: pair(roof), trim: pair(mixHex(wall, "#a89a86", 0.3)),
      dark: far("#171013"), warm: mixHex("#d59443", SKY, t * 0.7) };
  }

  const sprites = new Map();
  /* one sprite a building, rebuilt when its size or the dpr changes */
  function sprite(b, row, w, h, H, dpr) {
    const key = w + "x" + h + "@" + dpr;
    let s = sprites.get(b);
    if (s && s.key === key) return s;
    const k = H / 1080, foot = Math.ceil((b.pooled ? 0.004 : 0.014) * H), half = Math.ceil(w / 2 + 4 * k);
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.ceil(2 * half * dpr));
    c.height = Math.max(1, Math.ceil((h + foot) * dpr));
    const g = c.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, half * dpr, h * dpr);
    const d = { g, W: w / 2, h, k, C: palette(b, row), pitch: b.pitch, rnd: mulberry(b.seed), lit: row === 3 ? 0.2 : 0.28 };
    /* a mirrored plan swaps places, never the light */
    d.m = b.mirror ? -1 : 1;
    PAINT[b.kind](d);
    /* footing, so a slope never leaves it in the air */
    if (b.kind !== "span") rect(g, -w / 2 - k, 0, w / 2 + k, foot, mixHex("#29333b", SKY, MIX[row - 1]));
    s = { key, canvas: c, half, top: h, w: c.width / dpr, h: c.height / dpr };
    sprites.set(b, s);
    return s;
  }

  function fill(ctx, pts, colour) {
    ctx.beginPath();
    for (const [x, y] of pts) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fillStyle = colour;
    ctx.fill();
  }
  /* a crooked ribbon up a slope, narrower uphill; stairs get treads */
  function drawLane(ctx, lane, env, grown, far) {
    const { H } = env;
    const pts = lane.pts.map((q) => {
      const g = grown(q.u);
      return { x: env.x(q.u), y: env.y(q.u) - q.z * H * g,
        /* the foot tapers out near the ground */
        hw: H * 0.7 * (0.0033 - 0.0016 * q.s) * clamp(q.upper * g / 0.04, 0, 1) * clamp((q.z - 0.004) / 0.04, 0, 1) };
    });
    /* a blind lane thins away to nothing */
    if (lane.blind) pts.forEach((p, i) => { p.hw *= clamp((1 - i / (pts.length - 1)) / 0.4, 0, 1); });
    const left = [], right = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], p = pts[i];
      const len = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / len * p.hw, ny = (b.x - a.x) / len * p.hw;
      left.push([p.x + nx, p.y + ny]);
      right.unshift([p.x - nx, p.y - ny]);
    }
    fill(ctx, left.concat(right), far("#50473a"));
    if (lane.stair) {
      const tread = far("#332c27");
      let next = pts[0].y - 3;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        for (; next > b.y; next -= H * 0.0065) {
          const x = a.x + (b.x - a.x) * clamp((a.y - next) / (a.y - b.y || 1), 0, 1);
          rect(ctx, x - b.hw * 1.2, next, x + b.hw * 1.2, next + H * 0.0022, tread);
        }
      }
    }
  }

  /* two flat tones, lit on the left */
  function tree(ctx, x, y, th, narrow, lit, shade) {
    const w = th * (narrow ? 0.2 : 0.46);
    const crown = narrow ? [[0, -1], [0.7, -0.72], [1, -0.35], [0.7, 0], [-0.7, 0], [-1, -0.35], [-0.7, -0.72]]
      : [[-0.35, -1], [0.35, -1], [0.85, -0.76], [1, -0.4], [0.7, -0.08], [0, 0], [-0.7, -0.08], [-1, -0.4], [-0.85, -0.76]];
    fill(ctx, crown.map(([a, b]) => [x + a * w, y + b * th]), shade);
    fill(ctx, crown.map(([a, b]) => [x + (a * 0.55 - 0.4) * w, y + (b * 0.82 - 0.1) * th]), lit);
  }

  /* a row that has finished growing is painted once and then only panned */
  const baked = [];
  let bakedAt = null;
  const grownUp = () => 1;

  /* while a row grows: its finished middle comes from the bake, only the band round the front is painted */
  function drawRow(ctx, S, row, env) {
    if (env.a <= 0) return;
    build();
    const W = window.Gen.W, dpr = ctx.canvas.width / W;
    const z = env.zone;
    if (!z || (z.done > z.uc - LEFT && z.done > RIGHT - z.uc)) return drawBaked(ctx, row, env, dpr, -1e5, 1e5);
    const M = REACH[row - 1], inner = z.done - M, outer = z.started + M;
    /* a row's picture is made ahead of its first use, in the early cheap frames, one row a frame */
    if (inner <= 0 && bakedAt !== S.cityTau) {
      /* bake() leaves a current picture alone, so only a missing or out of date one counts */
      const old = baked[row];
      bake(ctx, row, env, dpr, true);
      if (baked[row] !== old) bakedAt = S.cityTau;
    }
    if (outer <= 0) return;
    /* the two parts meet on a whole device pixel, so no seam shows between them */
    const m = ctx.getTransform(), at = (d) => (Math.round(env.x(z.uc + d) * m.a + m.e) - m.e) / m.a;
    if (inner > 0) drawBaked(ctx, row, env, dpr, at(-inner), at(inner));
    /* only what the canvas shows, 2 px to spare */
    const left = -m.e / m.a - 2, right = (ctx.canvas.width - m.e) / m.a + 2;
    const view = (inner > 0 ? [[at(-outer), at(-inner)], [at(inner), at(outer)]] : [[at(-outer), at(outer)]])
      .map(([a, b]) => [Math.max(a, left), Math.min(b, right)]).filter(([a, b]) => b > a);
    if (!view.length) return;
    ctx.save();
    ctx.beginPath();
    for (const [a, b] of view) ctx.rect(a, -env.H, b - a, 3 * env.H);
    ctx.clip();
    paintRow(ctx, row, env, dpr, view);
    ctx.restore();
  }

  /* a row's picture, made again only when the ground, the size or the zoom changes; null while none of it shows.
     early: ahead of its first use, so only a missing picture or an old key counts, not a drifted zoom or pan */
  function bake(ctx, row, env, dpr, early) {
    const W = window.Gen.W;
    const x0 = env.x(0), zoom = ctx.getTransform().a;
    const key = [env.H, dpr, (env.x(1) - x0).toFixed(2), ...[-0.8, -0.4, 0, 0.4, 0.8].map((u) => env.y(u).toFixed(2))].join();
    const from = env.x(LEFT) - 4 - x0, to = env.x(RIGHT) + 4 - x0;
    const lo = Math.max(-x0, from), hi = Math.min(W - x0, to);
    if (hi <= lo) return null;
    let s = baked[row];
    /* a px of slack: the row's ends move by rounding alone as the camera pans */
    if (!s || s.key !== key || (!early && (lo < s.lo - 1 || hi > s.hi + 1 || Math.abs(zoom / s.zoom - 1) > 0.02))) {
      /* the whole row, so the pan never remakes it; wider than a canvas may be, the spare goes where the pan heads */
      const most = 8192 / zoom;
      const a = to - from <= most ? from : clamp(s && lo < s.lo ? hi + 60 - most : lo - 60, from, to - most);
      s = baked[row] = { key, zoom, lo: a, hi: Math.min(to, a + most), canvas: s ? s.canvas : document.createElement("canvas") };
      const tall = Math.max(...[-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9].map(env.y)) + 0.05 * env.H;
      s.canvas.width = Math.min(8192, Math.ceil((s.hi - s.lo) * zoom));
      s.canvas.height = Math.ceil(tall * zoom);
      const g = s.canvas.getContext("2d");
      g.setTransform(zoom, 0, 0, zoom, -(x0 + s.lo) * zoom, 0);
      paintRow(g, row, { ...env, a: 1, ground: grownUp, big: grownUp, house: grownUp, tree: grownUp, zone: null }, dpr,
        [[x0 + s.lo, x0 + s.hi]]);
    }
    return s;
  }

  /* the fully grown row, from its bake, between x = from and x = to */
  function drawBaked(ctx, row, env, dpr, from, to) {
    const s = bake(ctx, row, env, dpr);
    if (!s) return;
    const x0 = env.x(0);
    ctx.save();
    ctx.beginPath();
    ctx.rect(from, -env.H, to - from, 3 * env.H);
    ctx.clip();
    ctx.globalAlpha = env.a;
    ctx.drawImage(s.canvas, x0 + s.lo, 0, s.canvas.width / s.zoom, s.canvas.height / s.zoom);
    ctx.restore();
  }

  function paintRow(ctx, row, env, dpr, view) {
    const { H } = env, uPx = env.x(1) - env.x(0), t = MIX[row - 1], far = (c) => mixHex(c, SKY, t);
    const groundGrow = (u) => env.ground(u);
    const rises = new Map();
    const rise = (u) => {
      let r = rises.get(u);
      if (r === undefined) rises.set(u, r = lift(u, row) * H * groundGrow(u));
      return r;
    };
    const top = (u) => env.y(u) - rise(u);
    /* view: the x ranges being painted; what lies wholly outside them is skipped */
    const seen = (a, b) => view.some(([from, to]) => b >= from && a <= to);
    ctx.save();
    ctx.globalAlpha = env.a;

    const n = STEPS;
    /* the grid points under each view range and two to spare, as a first and last index */
    const x0 = env.x(0), grid = (x) => ((x - x0) / uPx - LEFT) / (RIGHT - LEFT) * n;
    const spans = view.map(([from, to]) =>
      [clamp(Math.floor(grid(from)) - 2, 0, n), clamp(Math.ceil(grid(to)) + 2, 0, n)]);
    const points = [];
    const point = (i) => {
      if (!points[i]) {
        const u = LEFT + (RIGHT - LEFT) * i / n;
        points[i] = { u, x: env.x(u), y: env.y(u), rise: rise(u) };
      }
      return points[i];
    };
    /* one closed shape a span: out along one edge, back along the other */
    const band = (out, back, colour) => {
      ctx.beginPath();
      for (const [first, last] of spans) {
        ctx.moveTo(...out(first));
        for (let i = first + 1; i <= last; i++) ctx.lineTo(...out(i));
        for (let i = last; i >= first; i--) ctx.lineTo(...back(i));
        ctx.closePath();
      }
      ctx.fillStyle = colour;
      ctx.fill();
    };

    /* nothing of the hill shows under the normal ground */
    ctx.beginPath();
    for (const [first, last] of spans) {
      ctx.moveTo(point(first).x, point(first).y + 1);
      for (let i = first + 1; i <= last; i++) ctx.lineTo(point(i).x, point(i).y + 1);
      /* past an end of the hill the sky stays open 200 px further */
      if (last === n) {
        ctx.lineTo(env.x(RIGHT) + 200, env.y(RIGHT) + 1);
        ctx.lineTo(env.x(RIGHT) + 200, -H);
      } else ctx.lineTo(point(last).x, -H);
      if (first === 0) {
        ctx.lineTo(env.x(LEFT) - 200, -H);
        ctx.lineTo(env.x(LEFT) - 200, env.y(LEFT) + 1);
      } else ctx.lineTo(point(first).x, -H);
      ctx.closePath();
    }
    ctx.clip();

    band((i) => [point(i).x, point(i).y - point(i).rise], (i) => [point(i).x, point(i).y + 2], far("#29333b"));

    /* the street's width in px, none where the ground has not risen */
    const paved = (u, w) => 0.7 * w * H * clamp(rise(u) / (0.025 * H), 0, 1);
    const street = [];
    const paveAt = (i) => {
      if (!street[i]) {
        const p = point(i), y = p.y - p.rise - Math.min(1, p.rise), pw = paved(p.u, STREETS[row - 1][i].w);
        street[i] = { x: p.x, y, pw, low: Math.min(y + pw, p.y), kerb: Math.min(y + pw * 1.4, p.y) };
      }
      return street[i];
    };
    const at = (u) => paveAt(clamp(Math.round((u - LEFT) / (RIGHT - LEFT) * STEPS), 0, STEPS));

    /* retaining wall with blind arches under the street, never reaching under the normal ground */
    const under = (u) => Math.min(at(u).pw * 1.4, rise(u));
    const deep = (u) => Math.min(0.024 * H, rise(u) - under(u));
    const face = far("#4c4341"), coping = far("#74685c"), hole = far("#171013");
    for (const [a, b] of WALLS[row - 1]) {
      if (!seen(env.x(a), env.x(b))) continue;
      const m = Math.ceil((b - a) / 0.01);
      const us = Array.from({ length: m + 1 }, (_, i) => a + (b - a) * i / m);
      const edge = us.map((u) => [env.x(u), top(u) + under(u) - 1]);
      for (const [colour, depth] of [[face, deep], [coping, (u) => Math.min(0.003 * H, deep(u))]])
        fill(ctx, edge.concat(us.map((u, i) => [edge[i][0], edge[i][1] + depth(u)]).reverse()), colour);
      /* a hole only where the whole of it lies inside the wall's face */
      const lip = (v) => top(v) + under(v) - 1;
      for (let u = a + 0.006; u <= b - 0.006; u += 0.012) {
        if (!seen(env.x(u - 0.006), env.x(u + 0.006))) continue;
        const d = deep(u), aw = 0.0065 * uPx, ah = d * 0.68, yb = top(u) + under(u) + d - 1;
        const inside = [-0.5, 0, 0.5].every((f) => {
          const v = u + f * aw / uPx;
          return yb - ah >= lip(v) + 0.003 * H && yb <= lip(v) + deep(v) && yb <= env.y(v);
        });
        if (d > 0.014 * H && inside) arch(ctx, env.x(u), yb, aw, ah, hole);
      }
    }

    /* a house comes up whole out of its footing, roof first: g of its height shows */
    const stand = (b, ground, g) => {
      const w = Math.round(b.w * uPx), h = Math.round(b.h * H), x = env.x(b.u);
      if (!seen(x - w, x + w)) return;
      if (g <= 0) return;
      const s = sprite(b.art || b, row, w, h, H, dpr);
      /* stands on the lowest ground under it, a little sunk */
      const base = Math.max(...[-0.5, 0, 0.5].map((f) => ground(clamp(b.u + f * b.w, -0.89, 0.89))));
      const sh = s.canvas.height, cut = Math.floor(sh * (1 - Math.min(g, 1)));
      if (cut >= sh) return;
      ctx.drawImage(s.canvas, 0, 0, s.canvas.width, sh - cut, x - s.half, base - s.top + cut / dpr, s.w, (sh - cut) / dpr);
    };
    for (const b of ROWS[row - 1]) stand(b, top, env.big(b.u, b.seed));

    const lit = far("#3a4a34"), shade = far("#1f2b21");
    GARDENS[row - 1].forEach((t, i) => {
      if (!seen(env.x(t.u) - t.th * H, env.x(t.u) + t.th * H)) return;
      const g = env.tree(t.u, row * 1000 + i);
      if (g > 0) tree(ctx, env.x(t.u), env.y(t.u) - t.z * H * groundGrow(t.u), t.th * H * g, t.narrow, lit, shade);
    });

    /* lanes climb from the street below and run in under this one */
    if (row > 1) for (const lane of LANES[row - 2]) {
      const us = lane.pts.map((q) => q.u);
      if (!lane.hidden && seen(env.x(Math.min(...us)) - 0.01 * H, env.x(Math.max(...us)) + 0.01 * H))
        drawLane(ctx, lane, env, groundGrow, far);
    }

    const paving = far("#50473a"), kerb = far("#332c27");
    const ribbon = (low, colour) =>
      band((i) => [paveAt(i).x, paveAt(i).y], (i) => [paveAt(i).x, paveAt(i)[low]], colour);
    ribbon("kerb", kerb);
    ribbon("low", paving);

    /* the hairpin: this street bends round into the next one up */
    hairpin: if (row < 3) {
      const [u0, side] = HAIRPINS[row - 1];
      /* each street's own paved width and middle line */
      const pw = (u, r) => 0.7 * STREETS[r - 1][clamp(Math.round((u - LEFT) / (RIGHT - LEFT) * STEPS), 0, STEPS)].w * H *
        clamp(lift(u, r) * groundGrow(u) / 0.025, 0, 1);
      const mid = (u, r) => env.y(u) - lift(u, r) * H * groundGrow(u) + pw(u, r) / 2;
      const x0 = env.x(u0);
      const tilt = (u, r) => (mid(u + 0.006, r) - mid(u - 0.006, r)) / (env.x(u + 0.006) - env.x(u - 0.006));
      const reach = side * 0.9 * Math.abs(mid(u0, row) - mid(u0, row + 1));
      const span = Math.abs(reach) + 0.02 * uPx;
      if (!seen(x0 - span, x0 + span)) break hairpin;
      /* one ribbon: along this street, round the bend, back along the next */
      const along = (r) => [0, 1, 2, 3].map((i) => {
        const u = u0 - side * 0.012 * (1 - i / 3);
        return { x: env.x(u), y: mid(u, r), hw: pw(u, r) / 2 / Math.hypot(1, tilt(u, r)) };
      });
      const lower = along(row), upper = along(row + 1).reverse();
      const a = lower[3], z = upper[0];
      const P = [[x0, a.y], [x0 + reach, a.y + tilt(u0, row) * reach], [x0 + reach, z.y + tilt(u0, row + 1) * reach], [x0, z.y]];
      const bend = Array.from({ length: 23 }, (_, i) => {
        const t = (i + 1) / 24, s = 1 - t;
        const k = [s * s * s, 3 * s * s * t, 3 * s * t * t, t * t * t];
        const at4 = (c) => k.reduce((sum, f, j) => sum + f * P[j][c], 0);
        const end = a.hw * s + z.hw * t;
        return { x: at4(0), y: at4(1), hw: end + Math.sin(Math.PI * t) * ((a.hw + z.hw) / 2 * 1.06 - end) };
      });
      const way = lower.concat(bend, upper);
      const left = [], right = [];
      for (let i = 0; i < way.length; i++) {
        const p = way[i], q = way[Math.max(0, i - 1)], r = way[Math.min(way.length - 1, i + 1)];
        const len = Math.hypot(r.x - q.x, r.y - q.y) || 1, nx = -(r.y - q.y) / len * p.hw, ny = (r.x - q.x) / len * p.hw;
        left.push([p.x + nx, p.y + ny]);
        right.unshift([p.x - nx, p.y - ny]);
      }
      const ring = left.concat(right), drop = a.hw * 0.8;
      fill(ctx, left.map(([px, py]) => [px, py + drop]).concat(right.map(([px, py]) => [px, py + drop])), kerb);
      fill(ctx, ring, paving);
    }

    /* houses packed between the lanes and over the roads, each on its terrace wall; lower ones hide it */
    const lean = (u, r) => clamp((lift(u - 0.012, r) - lift(u + 0.012, r)) * H / (0.024 * uPx), -0.35, 0.35);
    const plinth = far("#5f544b");
    for (const b of DRAWN[row - 1]) {
      if (!seen(env.x(b.u) - b.w * uPx, env.x(b.u) + b.w * uPx)) continue;
      const g = groundGrow(b.u);
      if (g > 0) {
        const x = env.x(b.u), y = env.y(b.u) - b.z * H * g, bw = b.w * uPx, sl = lean(b.u, row);
        const { l, r, d } = b.foot;
        const rim = [l, -0.5, 0.5, r].map((f) => [x + f * bw, y - 1 + Math.max(0, sl * f * bw) * (Math.abs(f) > 0.5)]);
        for (const [colour, depth] of [[face, (i) => d[i] * H * g], [plinth, () => 0.0022 * H * g]])
          fill(ctx, rim.concat(rim.map(([px, py], i) => [px, Math.max(py + 2, y + depth(i) + sl * (px - x))]).reverse()), colour);
      }
      stand(b, (u) => env.y(u) - b.z * H * groundGrow(u), env.house(b.u, b.seed));
    }
    ctx.restore();
  }

  /* the cutscene is over: the row pictures and sprites are let go; a replay bakes them again */
  function free() {
    for (const s of baked) if (s) s.canvas.width = s.canvas.height = 0;
    baked.length = 0;
    bakedAt = null;
    sprites.clear();
  }

  window.GenHill = { lift, drawRow, build, free };
})();


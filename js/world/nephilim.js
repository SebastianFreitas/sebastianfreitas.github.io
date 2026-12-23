/* js/world/nephilim.js — the Nephilim: a long stretch of flesh-rotted worlds round their beacon */
(function () {
  const { P, F, wx, setA } = window.World;

  // The Void's peoples. x / oy is where each beacon was pinned in flight (NAV X / Y); `side` is how many radii left of the beacon the stretch's centre sits so the beacon marks it rather than covering it.
  const NEPHILIM = { x: 45357, oy: 0.40, side: -2.9 };

  function nephRng(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let x = Math.imul(a ^ (a >>> 15), 1 | a);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }

  // one set per depth, far to near: nearer is darker in shadow and stronger, farther sinks into the sky
  const NEPH_PAL = {
    far: { lit: "#2b2a34", shade: "#1c1f29", lit2: "#32303b", shade2: "#20222b", pit: "#171a21", flesh: "#46222e", fleshShade: "#2a1822", wet: "#662834" },
    mid: { lit: "#463e46", shade: "#262129", lit2: "#534750", shade2: "#2e2833", pit: "#1a161e", flesh: "#672732", fleshShade: "#37131d", wet: "#9d2e38" },
    near: { lit: "#4d4146", shade: "#211a22", lit2: "#5c4b51", shade2: "#2a212b", pit: "#130f16", flesh: "#7b2b3a", fleshShade: "#34101a", wet: "#b0343a" },
    speck: "#938889", dust: "#776e79", blood: "#7f212d", bloodLit: "#a62b36"
  };

  /* The stretch, left to right. dx is screen px from the anchor centre, y from the top and size the
     width across, all at H = 900; depth picks the palette. */
  const NEPH_WORLDS = [
    { id: "ocean", dx: -5240, y: 436, size: 720, depth: "mid", seed: 7331 },
    { id: "forest", dx: -3700, y: 312, size: 600, depth: "far", seed: 1187 },
    { id: "city", dx: -2145, y: 388, size: 750, depth: "near", seed: 5023 },
    { id: "hive", dx: -580, y: 344, size: 640, depth: "mid", seed: 2741 },
    { id: "reef", dx: 900, y: 310, size: 520, depth: "far", seed: 8899 },
    { id: "beast", dx: 2295, y: 385, size: 750, depth: "near", seed: 4463 },
    { id: "ice", dx: 3630, y: 308, size: 440, depth: "mid", seed: 6151 },
    { id: "garden", dx: 4910, y: 346, size: 560, depth: "near", seed: 3559 }
  ];

  /* Outlines are hand-set in body units (no two alike, none round); x spans about -1..1, half the size.
     flesh: [start x, start y, heading, reach] in body units. l / r: where the vines take hold. */
  const NEPH_BODIES = {
    ocean: { l: [-0.5, 0.1], r: [0.6, 0.2], flesh: [[0.95, 0.3, 3.35, 1.1], [-0.55, -0.55, 1.0, 0.6]],
      out: [[-1.0, -0.08], [-0.9, -0.44], [-0.55, -0.5], [-0.3, -0.68], [0.12, -0.64], [0.3, -0.42], [0.6, -0.56], [0.9, -0.4], [1.0, -0.06], [0.86, 0.1], [0.98, 0.34], [0.66, 0.6], [0.2, 0.54], [-0.06, 0.68], [-0.5, 0.6], [-0.66, 0.36], [-0.95, 0.28]] },
    forest: { l: [-0.55, 0], r: [0.55, -0.05], flesh: [[-0.7, -0.3, 0.55, 1.0], [0.6, 0.35, 3.6, 0.6]],
      out: [[-0.95, -0.24], [-0.5, -0.56], [0.12, -0.36], [0.64, -0.5], [1.0, -0.08], [0.6, 0.16], [0.5, 0.5], [-0.1, 0.34], [-0.72, 0.46], [-0.68, 0.08]] },
    city: { l: [-0.6, 0.1], r: [0.65, -0.2], flesh: [[-0.05, -0.02, 0.25, 0.85], [-0.02, 0.08, 3.3, 0.6]],
      out: [[-1.0, 0.18], [-0.86, -0.28], [-0.44, -0.46], [-0.12, -0.2], [0.14, -0.22], [0.34, -0.54], [0.72, -0.62], [1.0, -0.3], [0.9, 0.14], [0.5, 0.28], [0.16, 0.14], [-0.1, 0.22], [-0.32, 0.54], [-0.8, 0.52]] },
    hive: { l: [-0.65, 0.1], r: [0.75, -0.15], flesh: [[-0.2, 0.7, -1.3, 1.0]],
      out: [[-1.0, -0.2], [-0.45, -0.66], [0.2, -0.56], [0.75, -0.64], [1.0, -0.16], [0.72, 0.3], [0.82, 0.52], [0.2, 0.7], [-0.3, 0.5], [-0.88, 0.36]],
      hole: [[-0.42, -0.18], [0.05, -0.36], [0.5, -0.22], [0.28, 0.02], [0.45, 0.22], [-0.08, 0.28], [-0.2, 0.06]] },
    reef: { l: [-0.6, 0.05], r: [0.2, 0.3], flesh: [[0.55, 0.1, 3.3, 1.0]],
      out: [[-1.0, 0.02], [-0.7, -0.46], [-0.08, -0.54], [0.52, -0.68], [0.46, -0.34], [1.0, -0.18], [0.56, 0.14], [0.86, 0.4], [0.14, 0.62], [-0.64, 0.46]] },
    beast: { l: [-0.55, 0.1], r: [0.55, -0.1], flesh: [[0.7, 0.15, 2.9, 1.0], [-0.6, -0.1, 0.3, 0.55]],
      out: [[-1.0, 0.15], [-0.66, -0.28], [-0.2, -0.3], [0.2, -0.64], [0.55, -0.44], [1.0, -0.46], [0.78, 0.04], [0.94, 0.38], [0.32, 0.36], [-0.32, 0.6], [-0.7, 0.42]] },
    ice: { l: [-0.3, 0], r: [0.45, 0.15], flesh: [[-0.4, 0.1, -0.2, 0.8]],
      out: [[-0.56, -0.8], [0.36, -0.66], [1.0, -0.2], [0.86, 0.42], [0.2, 0.56], [-0.4, 0.82], [-0.28, 0.4], [-1.0, 0.2], [-0.5, -0.14], [-0.86, -0.42]] },
    garden: { l: [-0.55, 0.15], r: [0.55, -0.25], flesh: [[0.45, -0.25, 2.5, 1.0]],
      out: [[-1.0, 0.3], [-0.4, -0.18], [-0.24, -0.62], [0.36, -0.48], [1.0, -0.56], [0.74, 0.08], [0.24, 0.3], [0.08, 0.6], [-0.5, 0.42]] }
  };

  // one span per neighbouring pair, left to right: [sag, width] in px at H = 900. The fourth lifts clear over the beacon.
  const NEPH_SPANS = [[190, 17], [230, 14], [170, 19], [-160, 12], [220, 15], [160, 18], [200, 13]];

  const bez = (a, c, b, u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]];

  function tracePoly(g, pts) {
    pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    g.closePath();
  }

  // midpoint-displaced copy of a closed outline: rock edges at every scale down to a pixel
  function roughen(rnd, pts, amp, depth) {
    for (let d = 0; d < depth; d++) {
      const next = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        const k = (rnd() - 0.5) * amp;
        next.push(a, [(a[0] + b[0]) / 2 - (b[1] - a[1]) * k, (a[1] + b[1]) / 2 + (b[0] - a[0]) * k]);
      }
      pts = next;
    }
    return pts;
  }

  // an irregular many-sided patch, squashed and turned
  function patch(rnd, x, y, rx, ry, turn, n) {
    const c = Math.cos(turn), s = Math.sin(turn), pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i + rnd() * 0.7) / n * 6.283, k = 0.55 + rnd() * 0.75;
      const u = Math.cos(a) * rx * k, v = Math.sin(a) * ry * k;
      pts.push([x + u * c - v * s, y + u * s + v * c]);
    }
    return pts;
  }

  // a path of points thickened by a width that runs along it
  function ribbon(g, pts, widthAt) {
    const last = pts.length - 1, left = [], right = [];
    for (let k = 0; k <= last; k++) {
      const a = pts[Math.max(k - 1, 0)], b = pts[Math.min(k + 1, last)];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, w = widthAt(k / last) / 2;
      left.push([pts[k][0] + nx * w, pts[k][1] + ny * w]);
      right.push([pts[k][0] - nx * w, pts[k][1] - ny * w]);
    }
    tracePoly(g, left.concat(right.reverse()));
  }

  // a crooked, forking line that thins to nothing: veins, fissures, hair tendrils
  function creep(g, rnd, x, y, heading, len, w, forks, color) {
    const pts = [[x, y]], n = 7;
    let h = heading;
    for (let k = 1; k <= n; k++) {
      h += (rnd() - 0.5) * 1.1;
      x += Math.cos(h) * len / n; y += Math.sin(h) * len / n;
      pts.push([x, y]);
    }
    g.beginPath(); ribbon(g, pts, u => w * (1 - u) + 0.35); g.fillStyle = color; g.fill();
    for (let f = 0; f < forks; f++) {
      const p = pts[1 + Math.floor(rnd() * 5)];
      creep(g, rnd, p[0], p[1], h + (rnd() < 0.5 ? -1 : 1) * (0.6 + rnd() * 0.8), len * 0.55, w * 0.5, forks - 1, color);
    }
  }

  // a soft swollen shape: a round with a few slow lobes, never a corner
  function blob(rnd, x, y, rx, ry, turn) {
    const c = Math.cos(turn), s = Math.sin(turn), m = 3 + Math.floor(rnd() * 3), ph = rnd() * 6.283, pts = [];
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * 6.283, k = 1 + 0.17 * Math.sin(a * m + ph) + 0.07 * Math.sin(a * (m + 2) + ph * 2);
      const u = Math.cos(a) * rx * k, v = Math.sin(a) * ry * k;
      pts.push([x + u * c - v * s, y + u * s + v * c]);
    }
    return pts;
  }

  // a hanging thread of flesh with a round bead at its end
  function drip(g, rnd, x, y, len, w, color) {
    const sway = (rnd() - 0.5) * len * 0.25, pts = [];
    for (let k = 0; k <= 8; k++) pts.push([x + sway * Math.sin(k / 8 * 3.14), y + len * k / 8]);
    g.fillStyle = color;
    g.beginPath(); ribbon(g, pts, u => w * (1 - 0.6 * Math.sin(u * 2.6))); g.fill();
    g.beginPath(); g.arc(x, y + len, w * 0.62, 0, 6.283); g.fill();
  }

  // lobes piled at a few roots and fat arms creeping out of them into the rock
  function drawFlesh(g, rnd, root, heading, L, S, pal, lit, pulses) {
    const shade = pts => window.Paint.offsetShade(g, () => { g.beginPath(); tracePoly(g, pts); }, -Math.max(2, S * 0.028), -Math.max(1, S * 0.014), lit, pal.fleshShade);
    for (let v = 0; v < 5; v++) {
      let h = heading + (v - 2) * 0.5 + (rnd() - 0.5) * 0.4, x = root[0], y = root[1];
      const len = L * (0.5 + rnd() * 0.5), wd = L * (0.1 + rnd() * 0.07), ph = rnd() * 6.283, pts = [[x, y]];
      for (let k = 1; k <= 16; k++) {
        h += (rnd() - 0.5) * 0.45;
        x += Math.cos(h) * len / 16; y += Math.sin(h) * len / 16;
        pts.push([x, y]);
      }
      const width = u => wd * (1 - u * 0.7) * (1 + 0.28 * Math.sin(u * 13 + ph));
      const arm = [];
      ribbon({ moveTo: (a, b) => arm.push([a, b]), lineTo: (a, b) => arm.push([a, b]), closePath() {} }, pts, width);
      shade(arm);
      shade(blob(rnd, x, y, wd * 0.28, wd * 0.24, h));
      for (const k of [5, 10]) {
        const r = width(k / 16) * (0.45 + rnd() * 0.35);
        shade(blob(rnd, pts[k][0] + (rnd() - 0.5) * r, pts[k][1] + (rnd() - 0.5) * r, r * 1.15, r * 0.85, h));
      }
    }
    for (let i = 0; i < 11; i++) {
      const a = heading + (rnd() - 0.5) * 2.2, d = rnd() * L * 0.36, r = L * 0.14 * (1 - d / L) * (0.6 + rnd() * 0.8);
      shade(blob(rnd, root[0] + Math.cos(a) * d, root[1] + Math.sin(a) * d, r * 1.2, r * 0.85, a));
    }
    // wet splits
    for (let i = 0; i < 4; i++) {
      const a = heading + (rnd() - 0.5) * 1.3, d = rnd() * L * 0.3;
      const x = root[0] + Math.cos(a) * d, y = root[1] + Math.sin(a) * d;
      const len = L * (0.07 + rnd() * 0.09), turn = a + (rnd() - 0.5), bow = (rnd() - 0.5) * len;
      const from = [x - Math.cos(turn) * len, y - Math.sin(turn) * len], to = [x + Math.cos(turn) * len, y + Math.sin(turn) * len];
      const pts = [];
      for (let k = 0; k <= 8; k++) pts.push(bez(from, [x - Math.sin(turn) * bow, y + Math.cos(turn) * bow], to, k / 8));
      g.beginPath(); ribbon(g, pts, u => len * 0.34 * Math.sin(u * 3.14) + 1); g.fillStyle = pal.fleshShade; g.fill();
      g.beginPath(); ribbon(g, pts, u => len * 0.14 * Math.sin(u * 3.14) + 0.6); g.fillStyle = pal.wet; g.fill();
      if (pal === NEPH_PAL.near) { const path = new Path2D(); ribbon(path, pts, u => len * 0.1 * Math.sin(u * 3.14)); pulses.push(path); }
    }
  }

  // a broken, tilted arc of pooled blood round a body; `from`/`to` pick the half in front or behind
  function drawPool(g, rnd, body, from, to) {
    const [x, y] = body.at, r = body.r;
    const tilt = -0.35, ct = Math.cos(tilt), st = Math.sin(tilt);
    const at = (a, k) => {
      const u = Math.cos(a) * r * k, v = Math.sin(a) * r * k * 0.24;
      return [x + u * ct - v * st, y + u * st + v * ct];
    };
    g.fillStyle = NEPH_PAL.blood;
    for (let i = 0; i < 5; i++) {
      const a0 = from + rnd() * (to - from) * 0.8, span = 0.25 + rnd() * 0.8, k = 1.25 + rnd() * 0.2;
      const pts = [];
      for (let s = 0; s <= 14; s++) pts.push(at(a0 + span * s / 14, k + 0.03 * Math.sin(s * 0.9 + i)));
      const w = 0.8 + rnd() * r * 0.022;
      g.beginPath(); ribbon(g, pts, u => w * Math.sin(u * 3.14) + 0.4); g.fill();
    }
    for (let i = 0; i < r * 0.7; i++) {
      const p = at(from + rnd() * (to - from), 1.2 + rnd() * 0.35), s = 0.8 + Math.pow(rnd(), 4) * 2.5;
      g.fillStyle = rnd() < 0.3 ? NEPH_PAL.bloodLit : NEPH_PAL.blood;
      g.fillRect(p[0], p[1], s * 1.5, s);
    }
  }

  function drawSpecks(g, rnd, x, y, rx, ry, n, turn) {
    for (let i = 0; i < n; i++) {
      const u = (rnd() + rnd() - 1) * rx, v = (rnd() + rnd() - 1) * ry, s = 0.5 + Math.pow(rnd(), 9) * 3.5;
      const px = x + u * Math.cos(turn) - v * Math.sin(turn), py = y + u * Math.sin(turn) + v * Math.cos(turn);
      g.fillStyle = rnd() < 0.3 ? NEPH_PAL.speck : NEPH_PAL.dust;
      g.beginPath(); tracePoly(g, patch(rnd, px, py, s, s * 0.7, rnd() * 3, 5)); g.fill();
    }
  }

  // a canvas over `box` (local px at H = 900), backed at `scale` device px to one
  function sheet(box, scale) {
    const c = document.createElement("canvas");
    c.width = Math.ceil((box.x1 - box.x0) * scale); c.height = Math.ceil((box.y1 - box.y0) * scale);
    const g = c.getContext("2d");
    g.setTransform(scale, 0, 0, scale, -box.x0 * scale, -box.y0 * scale);
    return { c, g };
  }

  /* One world's still art, painted a step a frame (each yield ends a step) so no frame stalls.

     Spec hook for the life on each world, origin at the world's centre:
       window.NephLife[id](g, info)       after the rock and before the flesh, clipped to the body
       window.NephLife.over[id](g, info)  optional, unclipped, for things rising off the surface
     info = { cx, cy, S, poly, rnd, pal, split }: centre, half width, rock outline [[x, y]...], the
     world's own seeded random, its depth's palette, and the x where lit turns to shadow. */
  function* buildWorld(world, scale) {
    const rnd = nephRng(world.seed), b = NEPH_BODIES[world.id], pal = NEPH_PAL[world.depth];
    const S = world.size / 2, far = world.depth === "far";
    const to = p => [p[0] * S, p[1] * S];
    const out = roughen(rnd, b.out.map(to), 0.22, 4);
    const hole = b.hole && roughen(rnd, b.hole.map(to).reverse(), 0.3, 3);
    const trace = () => { g.beginPath(); tracePoly(g, out); if (hole) tracePoly(g, hole); };
    const split = S * 0.04;
    const inside = () => to([(rnd() - 0.5) * 2.1, (rnd() - 0.5) * 1.5]);
    const xs = out.map(p => p[0]), ys = out.map(p => p[1]), pad = S * 0.5;
    const box = { x0: Math.min(...xs) - pad, y0: Math.min(...ys) - pad, x1: Math.max(...xs) + pad, y1: Math.max(...ys) + pad };
    const { c, g } = sheet(box, scale), pulses = [];
    const pooled = { at: [0, 0], r: S * 0.78 };

    drawPool(g, rnd, pooled, 3.3, 6.1);
    window.Paint.litShade(g, trace, split, pal.lit, pal.shade);
    g.save(); trace(); g.clip();

    // the far wall of the hollow catches the light
    if (hole) {
      g.beginPath(); tracePoly(g, hole.map(p => [p[0] + S * 0.1, p[1] + S * 0.04])); g.fillStyle = pal.lit2; g.fill();
    }
    // plates
    const plates = Math.round((far ? 14 : 34) * S / 144 + 8);
    for (let i = 0; i < plates; i++) {
      const p = inside(), size = S * (0.05 + rnd() * rnd() * 0.3);
      const shape = patch(rnd, p[0], p[1], size, size * (0.3 + rnd() * 0.4), rnd() * 3.14, 7);
      window.Paint.litShade(g, () => { g.beginPath(); tracePoly(g, shape); }, split + (rnd() - 0.5) * S * 0.25, pal.lit2, pal.shade2);
    }
    yield;
    // craters: a squashed pit whose right wall is lit
    const craters = Math.round((far ? 0.5 : 1.5) * S);
    for (let i = 0; i < craters; i++) {
      const p = inside(), r = 0.7 + Math.pow(rnd(), 5) * S * 0.075, turn = rnd() * 3.14;
      const floor = patch(rnd, p[0], p[1], r, r * 0.6, turn, 7);
      if (r > 2.5) {
        g.beginPath(); tracePoly(g, floor.map(q => [q[0] + r * 0.3, q[1] + r * 0.12]));
        g.fillStyle = p[0] < split ? pal.lit2 : pal.shade2; g.fill();
      }
      g.beginPath(); tracePoly(g, floor); g.fillStyle = p[0] < split ? pal.shade2 : pal.pit; g.fill();
      if (i % 200 === 199) yield;
    }
    // fissures
    for (let i = 0; i < (far ? 5 : 14); i++) {
      const p = inside();
      creep(g, rnd, p[0], p[1], rnd() * 6.283, S * (0.2 + rnd() * 0.35), Math.max(0.8, S * 0.012), 1, pal.pit);
    }
    yield;

    const info = { cx: 0, cy: 0, S, poly: out, rnd: nephRng(world.seed * 31 + 1), pal, split, hole };
    const life = window.NephLife;
    if (life && life[world.id]) {
      g.save(); life[world.id](g, info); g.restore();
      yield;
    }

    for (const [fx, fy, heading, reach] of b.flesh) {
      const root = to([fx, fy]);
      drawFlesh(g, rnd, root, heading, reach * S, S, pal, root[0] < split + S * 0.3 ? pal.flesh : pal.fleshShade, pulses);
      yield;
    }
    g.restore();

    // swellings ride over the edge near each root and drip from the underside
    for (const [fx, fy] of b.flesh) {
      const root = to([fx, fy]);
      const near = out.slice().sort((p, q) => Math.hypot(p[0] - root[0], p[1] - root[1]) - Math.hypot(q[0] - root[0], q[1] - root[1]));
      for (let i = 0; i < 5; i++) {
        const p = near[i * 6], r = S * (0.025 + rnd() * 0.035);
        const shape = blob(rnd, p[0], p[1], r * 1.3, r, rnd() * 3.14);
        window.Paint.offsetShade(g, () => { g.beginPath(); tracePoly(g, shape); }, -r * 0.3, -r * 0.18, pal.flesh, pal.fleshShade);
      }
    }
    const under = out.filter((p, i) => p[1] > S * 0.2 && i % 3 === 0);
    for (let i = 0; i < (far ? 4 : 9) && under.length; i++) {
      const p = under[Math.floor(rnd() * under.length)];
      drip(g, rnd, p[0], p[1] - S * 0.02, S * (0.05 + rnd() * rnd() * 0.22), Math.max(2, S * (0.012 + rnd() * 0.016)), pal.fleshShade);
    }
    if (life && life.over && life.over[world.id]) {
      yield;
      g.save(); life.over[world.id](g, info); g.restore();
    }
    yield;

    // moonlets and grit, dwarfed by the world they circle
    drawSpecks(g, rnd, 0, 0, S * 1.45, S * 0.55, Math.round(S * 0.8), -0.35);
    for (let i = 0; i < 4; i++) {
      const a = rnd() * 6.283, r = S * (0.018 + rnd() * rnd() * 0.06), x = Math.cos(a) * S * 1.25, y = Math.sin(a) * S * 0.85;
      const moon = roughen(rnd, patch(rnd, x, y, r, r * 0.75, rnd() * 3, 8), 0.3, 2);
      window.Paint.litShade(g, () => { g.beginPath(); tracePoly(g, moon); }, x, pal.lit2, pal.shade2);
    }
    drawPool(g, rnd, pooled, 0.15, 2.9);
    return { c, box, pulses };
  }

  // a sagging rope of twisted flesh, thick at its roots and thin between
  function drawVine(g, rnd, a, b, c, w, pal) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const knots = Array.from({ length: Math.round(len / 150) + 1 }, () => [0.06 + rnd() * 0.88, 0.5 + rnd() * 0.9]);
    const ph = rnd() * 6.283, ph2 = rnd() * 6.283;
    // uneven: two slow beats that never line up, pinched between swollen knots
    const swell = u => w * (0.3 + 0.9 * Math.pow(Math.abs(u - 0.5) * 2, 2.5) + 0.2 * Math.sin(u * 17 + ph) * Math.sin(u * 41 + ph2)
      + knots.reduce((s, [at, k]) => s + k * Math.exp(-(((u - at) * len / (w * 1.6)) ** 2)), 0));
    const strands = [[0.8, 0, pal.fleshShade, 0], [0.55, 0.55, pal.flesh, 2.1], [0.26, 0.85, pal.flesh, 4.4]];
    const turns = len / (w * 11) + 1;
    const hang = () => {
      // loose strands slung and trailing under the rope, blood pooled at their ends
      for (let i = 0; i < len / 70; i++) {
        const u = 0.03 + rnd() * 0.94, p = bez(a, c, b, u), drop = w * (1.2 + rnd() * rnd() * 5);
        if (rnd() < 0.3) {
          const q = bez(a, c, b, Math.min(1, u + 0.04 + rnd() * 0.07)), sling = [];
          for (let k = 0; k <= 12; k++) { const s = k / 12; sling.push([p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s + Math.sin(s * 3.14) * drop]); }
          g.beginPath(); ribbon(g, sling, s => w * (0.1 + 0.16 * Math.abs(s - 0.5))); g.fillStyle = pal.fleshShade; g.fill();
          continue;
        }
        drip(g, rnd, p[0], p[1], drop, w * (0.14 + rnd() * 0.2), pal.fleshShade);
        if (rnd() < 0.6) {
          const r = Math.max(1.5, w * (0.12 + rnd() * 0.16)), y = p[1] + drop + r * (2 + rnd() * 3);
          g.fillStyle = NEPH_PAL.blood; g.beginPath(); tracePoly(g, [[p[0], y - r * 2], [p[0] + r, y], [p[0], y + r], [p[0] - r, y]]); g.fill();
        }
      }
    };
    hang();
    for (const [thick, off, col, phase] of strands) {
      const pts = [];
      for (let k = 0; k <= 96; k++) {
        const u = k / 96, p = bez(a, c, b, u), q = bez(a, c, b, Math.min(1, u + 0.02)), o = bez(a, c, b, Math.max(0, u - 0.02));
        const d = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1;
        const s = Math.sin(u * turns * 6.283 + phase + 1.6 * Math.sin(u * 9 + ph)) * off * swell(u);
        pts.push([p[0] - (q[1] - o[1]) / d * s, p[1] + (q[0] - o[0]) / d * s]);
      }
      window.Paint.offsetShade(g, () => { g.beginPath(); ribbon(g, pts, u => swell(u) * thick); }, -w * thick * 0.3, -w * thick * 0.12, col, pal.fleshShade);
    }
    // lobes on the knots, blood beaded in their undersides
    for (const [u] of knots) {
      const p = bez(a, c, b, u), r = swell(u) * (0.35 + rnd() * 0.2);
      for (let i = 0; i < 3; i++) {
        const knot = blob(rnd, p[0] + (rnd() - 0.5) * r * 2, p[1] + (rnd() - 0.5) * r, r * (1.1 - i * 0.25), r * (0.8 - i * 0.18), rnd() * 0.6 - 0.3);
        window.Paint.offsetShade(g, () => { g.beginPath(); tracePoly(g, knot); }, -r * 0.3, -r * 0.2, pal.flesh, pal.fleshShade);
      }
      g.fillStyle = NEPH_PAL.blood;
      g.beginPath(); tracePoly(g, blob(rnd, p[0] + r * 0.2, p[1] + r * 0.75, r * 0.7, r * 0.3, 0)); g.fill();
    }
  }

  // the i-th vine span's still art, with the blood strung along it; origin at its left hold
  function* buildSpan(i, scale) {
    const m = NEPH_WORLDS[i], n = NEPH_WORLDS[i + 1], [sag, w] = NEPH_SPANS[i];
    const rnd = nephRng(m.seed + 97);
    const hold = (world, p) => [world.dx - m.dx + p[0] * world.size / 2, world.y - m.y + p[1] * world.size / 2];
    const a = hold(m, NEPH_BODIES[m.id].r), b = hold(n, NEPH_BODIES[n.id].l);
    const q = [(a[0] + b[0]) / 2 + (rnd() - 0.5) * Math.abs(sag), (a[1] + b[1]) / 2 + sag];
    const pad = 110, ys = [a[1], b[1], (a[1] + 2 * q[1] + b[1]) / 4];
    const box = { x0: a[0] - pad, y0: Math.min(...ys) - pad, x1: b[0] + pad, y1: Math.max(...ys) + pad };
    const { c, g } = sheet(box, scale), pal = NEPH_PAL.mid;

    drawVine(g, rnd, a, b, q, w, pal);
    yield;
    // blood pulled out into ribbons and clots, and the grit that hangs in the gap
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const off = () => (rnd() - 0.5) * (w * 3 + 24);
    for (let k = 0; k < len / 110; k++) {
      const u = rnd() * 0.8, ox = off(), oy = off(), span = 0.03 + rnd() * 0.07, wd = 1.5 + rnd() * rnd() * 7;
      const pts = [];
      for (let s = 0; s <= 12; s++) { const p = bez(a, q, b, u + span * s / 12); pts.push([p[0] + ox + Math.sin(s * 0.5 + k) * wd, p[1] + oy]); }
      g.fillStyle = NEPH_PAL.blood;
      g.beginPath(); ribbon(g, pts, s => wd * Math.pow(s, 2) * Math.sin(Math.min(1, s * 1.04) * 3.1) + 0.5); g.fill();
      g.beginPath(); tracePoly(g, blob(rnd, pts[11][0], pts[11][1], wd * 0.8, wd * 0.6, rnd() * 3)); g.fill();
    }
    for (let k = 0; k < len / 14; k++) {
      const p = bez(a, q, b, rnd()), s = 0.8 + Math.pow(rnd(), 6) * 3;
      g.fillStyle = rnd() < 0.25 ? NEPH_PAL.bloodLit : NEPH_PAL.blood;
      g.fillRect(p[0] + off() * 1.6, p[1] + off() * 1.6, s, s);
    }
    for (let k = 0; k < 3; k++) {
      const p = bez(a, q, b, 0.2 + rnd() * 0.6);
      drawSpecks(g, rnd, p[0] + off() * 2, p[1] + off() * 2, 130, 60, 26, -0.35);
    }
    const drops = [];
    for (let k = 0; k < len / 45; k++) drops.push({ u: rnd(), ox: off(), oy: off(), s: 1.2 + Math.pow(rnd(), 4) * 3.5, speed: 0.003 + rnd() * 0.006 });
    return { c, box, a, b, q, drops };
  }

  // every sprite, spans first so the worlds cover where they take hold
  const NEPH_ART = [
    ...NEPH_SPANS.map((s, i) => ({ dx: NEPH_WORLDS[i].dx, y: NEPH_WORLDS[i].y, reach: [-120, NEPH_WORLDS[i + 1].dx - NEPH_WORLDS[i].dx + 120], build: k => buildSpan(i, k) })),
    ...NEPH_WORLDS.map(w => ({ dx: w.dx, y: w.y, reach: [-w.size, w.size], build: k => buildWorld(w, k) }))
  ];
  let artKey = "", building = null;

  function drawNephilim() {
    const { ctx, W, H } = F;
    const cx = wx(NEPHILIM.x, 0.94) + Math.min(W, H) * 0.16 * NEPHILIM.side;
    const k = H / 900, dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (artKey !== k + "@" + dpr) {
      artKey = k + "@" + dpr; building = null;
      for (const a of NEPH_ART) a.art = null;
    }
    // how far an entry lies outside the screen; 0 or less is in view
    const away = a => Math.max(cx + (a.dx + a.reach[0]) * k - W, -(cx + (a.dx + a.reach[1]) * k));

    // one step of one sprite a frame: finish what is begun, else start the nearest within a screen of view
    if (!building) {
      const next = NEPH_ART.filter(a => !a.art && away(a) < W).sort((p, q) => away(p) - away(q))[0];
      if (next) building = { entry: next, steps: next.build(k * dpr) };
    }
    if (building) {
      const step = building.steps.next();
      if (step.done) { building.entry.art = step.value; building = null; }
    }

    const t = window.Util.reduced() ? 0 : F.t;
    for (const entry of NEPH_ART) {
      const art = entry.art;
      if (!art || away(entry) >= 0) continue;
      ctx.save();
      ctx.translate(cx + entry.dx * k, entry.y * k);
      ctx.scale(k, k);
      setA(1);
      ctx.drawImage(art.c, art.box.x0, art.box.y0, art.box.x1 - art.box.x0, art.box.y1 - art.box.y0);
      ctx.fillStyle = NEPH_PAL.bloodLit;
      if (art.pulses) {
        // the wet splits swell, faintly
        setA(0.25 + 0.2 * Math.sin(t * 0.6));
        for (const p of art.pulses) ctx.fill(p);
      } else {
        // blood creeping along the vines; fades in and out at the ends
        for (const d of art.drops) {
          const u = (d.u + t * d.speed) % 1, p = bez(art.a, art.q, art.b, u);
          setA(Math.min(1, Math.min(u, 1 - u) * 8));
          ctx.fillRect(p[0] + d.ox, p[1] + d.oy + Math.sin(t * 0.3 + d.u * 40) * 2, d.s * 1.4, d.s);
        }
      }
      ctx.restore();
    }
    setA(1);
  }

  P.drawNephilim = drawNephilim;
})();

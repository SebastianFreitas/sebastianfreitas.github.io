/* ===========================================================
   CRIMSON — the Crimson Court: a black-red crag crusted with a
   gothic vampire city. Four ranks of jagged rock, one behind
   the other, carry big halls, gabled blocks, towers and
   terraces of tiny houses cut into their faces, and a
   broken great wall runs along the foot. No window or door
   anywhere.

   Every painter works in "art units": the origin is the anchor,
   the base centre where the building meets the ground, +x runs
   right and +y runs DOWN (so heights are negative y). `paint`
   draws the static sprite once into an offscreen canvas; `under`
   and `live` are called every frame, before and after that
   sprite is copied onto the main canvas, in the same unit space.
   =========================================================== */

(function () {
  const RexArt = window.RexArt = window.RexArt || {};

  const { poly, rect } = Paint;
  const { cutFoot } = RexKit;

  /* ==================== CRIMSON COURT ==================== */

  const NEAR = { lit: "#84202a", shade: "#43101a", line: "#6f1a23", lineS: "#350c14", deep: "#2d0d13", cap: "#a0343a", capS: "#5e1a25" };
  const HAZE = "#471a24";
  const mix = (a, b, k) => "#" + [1, 3, 5].map(i =>
    Math.round(parseInt(a.substr(i, 2), 16) * (1 - k) + parseInt(b.substr(i, 2), 16) * k).toString(16).padStart(2, "0")).join("");
  const ROCK = { lit: "#3f1d24", shade: "#201318", deep: "#1d1217" };

  // back to front: k haze, s building scale, sky the key points of the rock skyline
  const RANKS = [
    { k: 0.45, s: 0.55, seed: 101, sky: [[-16.2, -3], [-14.8, -9.5], [-13, -11], [-12, -16.5], [-10, -18.5], [-4, -19], [-1.5, -19.5], [0.5, -16], [1.6, -17.8], [2.4, -17.5], [3.5, -13], [5.5, -12], [8, -14], [11, -13], [12.5, -10.5], [14.5, -9], [16.2, -4]] },
    { k: 0.30, s: 0.7, seed: 202, sky: [[-15.5, -3], [-13.6, -9], [-12.2, -10], [-11.4, -16], [-10, -17.5], [-9.2, -22], [-8.2, -24.5], [-5.4, -24.5], [-4.6, -22.5], [-3.4, -18.5], [-2.6, -13.5], [-0.8, -12], [0.2, -7.5], [1.8, -5.5], [3.2, -5], [4.2, -9], [5.4, -10.5], [6.2, -14.5], [7.4, -16], [9.6, -16], [10.4, -13], [12, -11.5], [12.8, -7], [14.6, -5.5], [16, -2.5]],
      },
    { k: 0.16, s: 0.85, seed: 303, sky: [[-16, -2.5], [-14.6, -7], [-13.4, -8], [-12.6, -13], [-11.6, -13.5], [-10.8, -10], [-8.6, -9], [-7, -11.5], [-5.2, -12], [-4.2, -9], [-1.8, -8], [-0.6, -4.5], [1.6, -3.2], [3.4, -3], [4.6, -6], [6.4, -7], [7.2, -9.5], [9.4, -10], [10.2, -7.5], [12.4, -8.5], [13.2, -5], [15, -4], [16.1, -1.5]],
      hang: [[-12.6, -13], [-13.9, -12.3], [-13.5, -11.4], [-13.0, -9.5]], foot: [[-13.31, -10.67], [-12.87, -10.67], [-13, -9.5]] },
    { k: 0.05, s: 1, seed: 404, sky: [[-16.2, -1.5], [-15, -4], [-13, -4.6], [-12, -6.5], [-10.4, -6.8], [-9.4, -4.4], [-6.8, -4], [-5.8, -7], [-3.6, -7.4], [-2.8, -4.6], [-0.6, -3.6], [0.6, -2], [3.8, -1.8], [5, -4.4], [7, -5], [7.8, -6.6], [9.6, -6.4], [10.6, -3.8], [13, -3.4], [14, -4.8], [15.2, -4.4], [16.2, -1.2]] }
  ];
  const hazed = (set, k, to = HAZE) => Object.fromEntries(Object.entries(set).map(([name, c]) => [name, mix(c, to, k)]));
  // three reds: the wall and near rank darkest, the far city mid, the great structures brightest
  const DUSK = "#331820", SINK = [0.65, 0.5, 0.35];
  const SUNK = { lit: "#66131c", shade: "#3e0f18", line: "#571119", lineS: "#310c13", deep: NEAR.deep, cap: "#781b25", capS: "#48121a" };
  const FRONT = Object.fromEntries(Object.entries(NEAR).map(([name, c]) => [name, mix(c, SUNK[name], 0.7)]));
  // the foot wall: a value step darker and duller than the rank behind it
  const WALL = { lit: "#4a181f", shade: "#2e1016", line: "#3f151b", lineS: "#261015", deep: "#200f13", cap: "#561a22", capS: "#3a141a" };
  const TONES = RANKS.map((r, i) => ({ near: i < 3 ? hazed(NEAR, SINK[i], DUSK) : FRONT, rock: hazed(ROCK, r.k) }));
  // the six great structures, each with its own haze
  const COURT = hazed(NEAR, 0.15), CATHEDRAL = hazed(NEAR, 0.3), KEEP = hazed(NEAR, 0.15);
  const BASILICA = hazed(NEAR, 0.35), BASTION = FRONT, PIPES = hazed(NEAR, 0.2);

  function seeded(seed) {
    let s = seed;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }

  function fillPoly(g, pts, color) {
    poly(g, pts);
    g.fillStyle = color;
    g.fill();
  }

  // same-colour polygons share one path; list each clockwise so overlaps union
  function batch(g, color) {
    let path = new Path2D(), n = 0;
    const flush = () => {
      if (!n) return;
      g.fillStyle = color;
      g.fill(path);
      path = new Path2D();
      n = 0;
    };
    const add = pts => {
      path.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) path.lineTo(pts[i][0], pts[i][1]);
      path.closePath();
      if (++n >= 20) flush();   // small paths: Chrome fills 400-polygon paths far slower
    };
    return { add, flush };
  }

  // skyline height at x, off the key points; below ground outside them
  function at(sky, x) {
    for (let i = 1; i < sky.length; i++) {
      const [x0, y0] = sky[i - 1], [x1, y1] = sky[i];
      if (x >= x0 && x <= x1) return y0 + (y1 - y0) * (x - x0) / (x1 - x0);
    }
    return 0.6;
  }

  function rockPath(rnd, sky) {
    const path = new Path2D();
    path.moveTo(sky[0][0], 0.6);
    path.lineTo(sky[0][0], sky[0][1]);
    for (let i = 1; i < sky.length; i++) {
      const [x0, y0] = sky[i - 1], [x1, y1] = sky[i];
      const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
      const amp = Math.abs(dy / dx) >= 0.8 ? 0.28 : 0.07;
      for (let d = 0; len - d > 0.9;) {
        d += Math.min(0.45 + rnd() * 0.45, len - d - 0.45);
        const off = (rnd() * 2 - 1) * amp;
        path.lineTo(x0 + dx * d / len - dy / len * off, y0 + dy * d / len + dx / len * off);
      }
      path.lineTo(x1, y1);
    }
    path.lineTo(sky[sky.length - 1][0], 0.6);
    path.closePath();
    return path;
  }

  // every random call runs at any px, so the city keeps one layout; draw is off when coarse
  function folds(g, rnd, px, { sky, s }, rock, draw) {
    const lit = batch(g, rock.lit), deep = batch(g, rock.deep), m = Math.max(px, 0.05);
    const left = sky[0][0], right = sky[sky.length - 1][0];
    let area = 0;
    for (let i = 1; i < sky.length; i++) area -= (sky[i][0] - sky[i - 1][0]) * (sky[i][1] + sky[i - 1][1]) / 2;
    for (let i = Math.round(area / 2.5); i > 0; i--) {
      const x = left + 0.5 + rnd() * (right - left - 1.5);
      const w = Math.max(m, (0.15 + rnd() * 0.35) * s), h = (1.2 + rnd() * 2.8) * s;
      const lean = (rnd() - 0.5) * 0.8 * s, dw = Math.max(m, 0.4 * w);
      const roof = Math.max(at(sky, x), at(sky, x + lean), at(sky, x + lean + w + dw)) + 0.3;
      const u = rnd();
      if (roof >= 0 || !draw) continue;
      const y = roof - u * roof;
      lit.add([[x + lean, y], [x + lean + w, y + 0.2 * h], [x + 0.6 * w, y + h], [x, y + 0.8 * h]]);
      deep.add([[x + lean + w, y + 0.2 * h], [x + lean + w + dw, y + 0.25 * h], [x + 0.6 * w + dw, y + h], [x + 0.6 * w, y + h]]);
    }
    lit.flush();
    deep.flush();
  }

  function strata(rnd, { sky }) {
    // nothing is drawn: the calls stay so the city keeps its layout
    const right = sky[sky.length - 1][0];
    for (let i = 0; i < 4; i++) {
      rnd(); rnd(); rnd();
      for (let x = sky[0][0]; x < right;) {
        x += 0.8 + rnd() * 1.2;
        rnd();
      }
    }
  }

  /* The city's masses. Each adds its polygons to the lists in o, one per
     tone, all clockwise. (x, w) is the body, h the total height, top the
     highest ground under it and foot its level base. */

  const thin = px => Math.max(2 * px, 0.09);

  function quad(list, x0, y0, x1, y1) {
    list.push([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
  }

  // shade with a lit left 30%, course hairlines when detail; returns the split
  function wall(o, px, x0, x1, yTop, yBot, detail) {
    const split = x0 + 0.3 * (x1 - x0);
    quad(o.shade, x0, yTop, x1, yBot);
    quad(o.lit, x0, yTop, split, yBot);
    if (detail) {
      const step = Math.max(0.3, 4 * px);
      for (let y = yTop + step; y < yBot; y += step) {
        quad(o.line, x0, y, split, y + px);
        quad(o.lineS, split, y, x1, y + px);
      }
    }
    return split;
  }

  // a string band; returns its height
  function band(o, px, x0, x1, y) {
    const th = Math.max(2 * px, 0.12);
    quad(o.capS, x0, y, x1, y + th);
    quad(o.cap, x0, y, x0 + 0.3 * (x1 - x0), y + th);
    return th;
  }

  // a pointed roof, lit on its left half
  function tip(o, x0, x1, yBase, apex) {
    const xm = (x0 + x1) / 2;
    o.capS.push([[x0, yBase], [xm, apex], [x1, yBase]]);
    o.cap.push([[x0, yBase], [xm, apex], [xm, yBase]]);
  }

  // a stone fang bent at the knee, lit on its left half; lean 0 stands straight
  function claw(o, x, yBase, w, h, lean) {
    const ky = yBase - 0.55 * h, kx = x + 0.25 * lean, k = 0.26 * w, apex = [x + lean, yBase - h];
    o.cap.push([[x - w / 2, yBase], [kx - k, ky], apex, [kx, ky], [x, yBase]]);
    o.capS.push([[x, yBase], [kx, ky], apex, [kx + k, ky], [x + w / 2, yBase]]);
  }

  // 2 or 3 solid upright ribs on a wall face, lit left of split
  function ribbed(o, px, x0, x1, yTop, yBot, split) {
    const W = x1 - x0, n = W >= 2.4 ? 3 : 2, rw = Math.max(thin(px), 0.08 * W);
    for (let j = 0; j < n; j++) {
      const c = x0 + (j + 0.5) * W / n;
      quad(c < split ? o.cap : o.capS, c - rw / 2, yTop, c + rw / 2, yBot);
    }
  }

  function hall(o, px, rnd, x, w, h, top, foot, detail) {
    const x1 = x + w, eave = top - 0.6 * h, ridge = top - h;
    const split = wall(o, px, x, x1, eave, foot, detail);
    const tw = 0.14 * w, turrets = detail && tw >= thin(px), inset = turrets ? tw : 0;
    const roof = [[x + 0.25 * w, ridge], [x1 - 0.25 * w, ridge], [x1 - inset, eave]];
    o.capS.push([[x + inset, eave], ...roof]);
    o.cap.push([[x + inset, eave], roof[0], [split, ridge], [split, eave]]);
    if (turrets) {
      const neck = eave - 0.6 * (eave - ridge);
      for (const tx of [x, x1 - tw]) {
        wall(o, px, tx, tx + tw, neck, eave, false);
        tip(o, tx, tx + tw, neck, ridge);
      }
    }
    if (detail) ribbed(o, px, x, x1, eave, foot, split);
  }

  // a ribbed body under one slim tall fang hooked toward the middle of the
  // picture, a short fang on each shoulder
  function gabled(o, px, rnd, x, w, h, top, foot, detail) {
    const x1 = x + w, xm = x + w / 2, eave = top - h + 1.1 * w, dir = xm < 0 ? 1 : -1;
    const split = wall(o, px, x, x1, eave, foot, detail);
    claw(o, xm - 0.365 * w, eave, 0.27 * w, 0.45 * w, 0.08 * dir * w);
    claw(o, xm + 0.365 * w, eave, 0.27 * w, 0.45 * w, 0.08 * dir * w);
    claw(o, xm, eave, 0.46 * w, 1.1 * w, 0.3 * dir * w);
    if (detail) ribbed(o, px, x, x1, eave, foot, split);
  }

  // 3 or 4 ribbed tiers, each narrower than the one below, a three-fang crown on top
  function stack(o, px, rnd, x, w, h, top, foot, detail) {
    const tiers = rnd() < 0.5 ? 3 : 4, tallLeft = rnd() < 0.5, xm = x + w / 2;
    const ch = 0.24 * h, th = (h - ch) / tiers;
    for (let k = 0; k < tiers; k++) {
      const half = w * 0.86 ** k / 2, yBot = top - k * th, y = yBot - th;
      const split = wall(o, px, xm - half, xm + half, y, k ? yBot : foot, detail);
      const bh = band(o, px, xm - half, xm + half, y);
      if (detail) ribbed(o, px, xm - half, xm + half, y + bh, k ? yBot : foot, split);
    }
    const y = top - tiers * th, b = w * 0.86 ** (tiers - 1) / 3;
    claw(o, xm - b, y, b, tallLeft ? ch : 0.7 * ch, 0.35 * b);
    claw(o, xm, y, b, 0.5 * ch, 0);
    claw(o, xm + b, y, b, tallLeft ? 0.7 * ch : ch, -0.35 * b);
  }

  // the big masses of each rank: centre x, body width, total height, builder
  const DISTRICTS = [
    [[4.5, 1.7, 2.8, stack], [13.5, 1.5, 2.4, gabled]],
    [],
    [[-9.7, 2.5, 4.2, gabled], [8.3, 2.5, 4.6, stack], [14.1, 2.1, 3.6, gabled]],
    [[-14, 2.4, 4.4, gabled], [-8.1, 3.0, 5.6, stack], [-4.6, 2.2, 3.2, hall], [6.0, 2.4, 5.0, stack], [11.8, 2.8, 3.2, hall]]
  ];
  const ORDER = ["shade", "lit", "lineS", "line", "deep", "capS", "cap"];

  // terraces cut into each rank's rock face: x0, x1, level, bare share at each end
  const TIERS = [
    [],
    [[-11.3, -9.7, -14.7, 0, 0.15], [-2.3, -0.6, -9.6, 0.15, 0], [-1.4, 0.1, -7.4, 0, 0.2], [0.4, 4.0, -3.9, 0.1, 0]],
    [[-13.3, -11.6, -7.0, 0, 0.15], [-3.4, -1.5, -6.5, 0.15, 0]],
    [[-6.4, -3.9, -5.3, 0, 0.2], [-5.9, -2.3, -4.15, 0.15, 0], [-4.4, -1.1, -2.9, 0, 0.15], [5.3, 7.3, -3.2, 0.1, 0]]
  ];

  // a terrace's level runs [from, to, base], stepped but never up into the skyline
  function runs(rnd, sky, x0, x1, y) {
    const L = x1 - x0, cuts = [];
    if (L < 2) cuts.push(x0 + L * (0.2 + 0.6 * rnd()));
    else {
      const a = x0 + 0.2 * L + rnd() * (0.6 * L - 0.6);
      cuts.push(a, a + 0.6 + rnd() * (x0 + 0.8 * L - a - 0.6));
    }
    const out = [[x0, cuts[0], y]];
    let off = 0;
    cuts.forEach((a, k) => {
      const b = k + 1 < cuts.length ? cuts[k + 1] : x1, d = 0.1 + 0.1 * rnd(), top = y + off - d;
      const up = rnd() < 0.7 && off - d >= -0.2 && top >= Math.max(at(sky, a), at(sky, b)) + 0.3;
      // a first step down of two stays shallow, leaving room for a second
      off = up ? off - d : Math.min(0.2, off + (k === 0 && cuts.length > 1 ? 0.1 : d));
      out.push([a, b, y + off]);
    });
    return out;
  }

  // a bare ledge along each stepped terrace, tiny houses clumped on part of it
  function tiers(g, px, i) {
    const { near, rock } = TONES[i], T = hazed(near, 0.2, ROCK.shade), rnd = seeded(RANKS[i].seed + 7);
    const o = Object.fromEntries(ORDER.map(tone => [tone, []])), under = batch(g, rock.deep), ledge = batch(g, rock.lit);
    for (const [x0, x1, y, cutL, cutR] of TIERS[i]) {
      const L = x1 - x0, run = runs(rnd, RANKS[i].sky, x0, x1, y), last = run.length - 1;
      const top = run.flatMap(([a, b, base], k) => [[k ? a : x0 - 0.2, base], [k < last ? b : x1 + 0.2, base]]);
      const baseAt = x => run.find(r => x <= r[1])[2];
      under.add([...top, [x0 + 0.7 * L, baseAt(x0 + 0.7 * L) + 0.45], [x0 + 0.1 * L, baseAt(x0 + 0.1 * L) + 0.25]]);
      const belly = [];
      for (let k = last; k >= 0; k--) {
        const [a, b, base] = run[k];
        belly.push([b - (k < last ? 0.06 : 0.05), base + 0.12 + 0.08 * rnd()], [a + (k ? 0.06 : 0.05), base + 0.12 + 0.08 * rnd()]);
      }
      ledge.add([...top, ...belly]);

      const end = x1 - cutR * L;
      let a = x0 + cutL * L, left = 0, k = 0, needle = false;
      while (end - a >= 0.22) {
        if (!left) left = rnd() < 0.15 ? 1 : 2 + Math.floor(3 * rnd());
        while (k < last && a >= run[k][1]) k++;
        const room = Math.min(end, run[k][1]) - a, base = run[k][2];
        const thin = 0.22 + 0.08 * rnd();
        needle = !needle && rnd() < 1 / 6 && (room <= 0.3 || room - thin >= 0.25);
        let w = needle ? thin : 0.25 + 0.37 * rnd();
        // leave no sliver too narrow for a house before the step or the end
        if (room - w < 0.25) w = room <= (needle ? 0.3 : 0.62) ? room : room - 0.25;
        const h = needle ? 1.8 + 0.4 * rnd() : 0.5 + 0.7 * rnd(), eave = base - (needle ? 0.45 : 0.6) * h;
        wall(o, px, a, a + w, eave, base, false);
        tip(o, a, a + w, eave, base - h);
        a += w;
        if (--left) continue;
        const from = a;
        a += 0.35 + 0.55 * rnd();
        const stop = k < last ? run[k][1] : end;
        // a gap that would end just short of a step closes up to it, or back off it
        if (stop < end && a > stop - 0.25 && a < stop) a = stop - from <= 0.9 ? stop : stop - 0.25;
      }
    }
    under.flush();
    ledge.flush();
    for (const tone of ORDER) {
      const fill = batch(g, T[tone]);
      o[tone].forEach(fill.add);
      fill.flush();
    }
  }

  // one big mass per district, with small foils stepping away from its feet
  function city(g, rnd, px, i) {
    const { sky } = RANKS[i], { near } = TONES[i];
    const detail = i > 0 && px <= 0.2;
    const rows = DISTRICTS[i], count = i ? 3 : 1;
    if (detail) tiers(g, px, i);

    const fills = ORDER.map(tone => batch(g, near[tone]));
    for (const row of rows) {
      const [cx, w, h, build] = row, x0 = cx - w / 2;
      const o = Object.fromEntries(ORDER.map(tone => [tone, []]));
      const foot = Math.max(...[0, 0.25, 0.5, 0.75, 1].map(f => at(sky, x0 + w * f))) + 0.3;
      build(o, px, rnd, x0, w, h, at(sky, cx), foot, detail);
      for (const side of [-1, 1]) {
        let edge = side < 0 ? x0 : x0 + w;
        for (let k = 0; k < count; k++) {
          const fw = Math.max(0.5, [0.75, 0.65, 0.55][k]);
          const a = side < 0 ? edge - fw : edge, b = a + fw;
          const ya = at(sky, a), yb = at(sky, b), lvl = Math.min(ya, yb), drop = Math.abs(ya - yb);
          const crowds = rows.some(m => m !== row && a < m[0] + m[1] / 2 + 0.3 && b > m[0] - m[1] / 2 - 0.3);
          if (drop > 2.4 || crowds || a < -16 || b > 16) break;
          const fh = [0.30, 0.22, 0.16][k] * h * (0.85 + 0.3 * rnd());
          const eave = lvl - 0.55 * fh;
          wall(o, px, a, b, eave, Math.max(ya, yb) + 0.3, false);
          if (drop <= 0.3) tip(o, a, b, eave, lvl - fh);
          else band(o, px, a, b, eave);
          edge = side < 0 ? a : b;
        }
      }
      ORDER.forEach((tone, t) => {
        o[tone].forEach(fills[t].add);
        fills[t].flush();
      });
    }
  }

  /* the stone kit; T is one rank's tone set */

  function block(g, T, x0, x1, yTop, yBot) {
    const split = x0 + 0.3 * (x1 - x0);
    rect(g, x0, yTop, split, yBot, T.lit);
    rect(g, split, yTop, x1, yBot, T.shade);
  }

  function diamond(g, x, y, r, color) {
    fillPoly(g, [[x, y - r], [x + r, y], [x, y + r], [x - r, y]], color);
  }

  // a square centred on (x, y)
  function knob(g, x, y, d, color) {
    rect(g, x - d / 2, y - d / 2, x + d / 2, y + d / 2, color);
  }

  function spire(g, px, T, x, yBase, w, h, lean = 0) {
    if (lean) {   // a hooked fang, bent at the knee
      const ky = yBase - 0.55 * h, kx = x + 0.25 * lean, k = 0.26 * w, tip = [x + lean, yBase - h];
      fillPoly(g, [[x - w / 2, yBase], [kx - k, ky], tip, [kx, ky], [x, yBase]], T.lit);
      fillPoly(g, [[x, yBase], [kx, ky], tip, [kx + k, ky], [x + w / 2, yBase]], T.shade);
      if (px > 0.2 || w < 4 * px) return;
      const side = lean > 0 ? -1 : 1, x0 = x + side * w / 2, x1 = kx + side * k;
      const on = f => [x0 + f * (x1 - x0), yBase + f * (ky - yBase)];
      for (const [a, b] of [[0.27, 0.45], [0.64, 0.82]]) {
        thorn(g, on(a), on(b), side, Math.max(2 * px, 0.4 * w), side < 0 ? T.lit : T.shade);
      }
      return;
    }
    fillPoly(g, [[x - w / 2, yBase], [x, yBase - h], [x, yBase]], T.lit);
    fillPoly(g, [[x, yBase - h], [x + w / 2, yBase], [x, yBase]], T.shade);
    if (px > 0.2 || w < 6 * px) return;
    const d = Math.max(px, 0.06 * w);
    for (let f = 0.18; f < 0.95; f += 0.18) {
      knob(g, x - w / 2 * (1 - f), yBase - f * h, d, T.cap);
      knob(g, x + w / 2 * (1 - f), yBase - f * h, d, T.capS);
    }
    diamond(g, x, yBase - h, 0.07 * w, T.cap);
  }

  // a barb on an edge from a (lower) up to b, pointing out toward side
  function thorn(g, a, b, side, reach, color) {
    fillPoly(g, [a, b, [b[0] + side * reach, b[1] - 0.6 * reach]], color);
  }

  // a solid buttress on the wall face at x, stepping out to the right
  function fin(g, px, T, x, yTop, yBot, reach) {
    const step = (yBot - yTop) / 3;
    for (let k = 0; k < 3; k++) {
      block(g, T, x, x + reach * (k + 1) / 3, yTop + k * step, yTop + (k + 1) * step);
    }
    const w = Math.max(2 * px, 0.09, reach / 3);
    spire(g, px, T, x + w / 2, yTop, w, 2.5 * w);
  }

  function courses(g, px, T, x0, x1, y0, y1, xSplit) {
    if (px > 0.2) return;
    const step = Math.max(0.2, 3 * px);
    for (let y = y0 + step; y < y1; y += step) {
      rect(g, x0, y, Math.min(x1, xSplit), y + px, T.line);
      rect(g, Math.max(x0, xSplit), y, x1, y + px, T.lineS);
    }
  }

  // a row of blind pointed panels filling x0..x1
  function panels(g, px, T, x0, x1, yTop, h, xSplit) {
    if (px > 0.2) return;
    const min = Math.max(3 * px, 0.14), n = Math.floor((x1 - x0 + min / 2) / (1.5 * min));
    if (n < 2) return;
    const w = (x1 - x0) / (1.5 * n - 0.5), foot = yTop + Math.max(h, 3 * w);
    for (let i = 0; i < n; i++) {
      const x = x0 + 1.5 * w * i;
      fillPoly(g, [[x, foot], [x, yTop + w], [x + w / 2, yTop], [x + w, yTop + w], [x + w, foot]],
        x + w / 2 < xSplit ? T.line : T.lineS);
      rect(g, x + w - px, yTop + w, x + w, foot, T.cap);
    }
  }

  // a stepping wall along a ledge line, a tower at each end and at most 1.2 apart
  function curtain(g, px, T, [xa, ya], [xb, yb], seed) {
    const rnd = seeded(seed);
    const line = x => ya + (yb - ya) * (x - xa) / (xb - xa);
    const n = Math.ceil((xb - xa) / 1.2), gap = (xb - xa) / n, tall = 0.5 + rnd() * 0.2;
    const mw = Math.max(0.1, 1.5 * px), band = Math.max(2 * px, 0.09);
    const tops = [];
    for (let k = 0; k < n; k++) {
      const x0 = xa + k * gap, x1 = x0 + gap, split = x0 + 0.3 * gap;
      const top = line(x0 + gap / 2) - tall;
      tops.push(top);
      fillPoly(g, [[x0, top], [split, top], [split, line(split) + 0.3], [x0, line(x0) + 0.3]], T.lit);
      fillPoly(g, [[split, top], [x1, top], [x1, line(x1) + 0.3], [split, line(split) + 0.3]], T.shade);
      Paint.merlons(g, x0, x1, top, mw, mw, mw, T.lit, T.shade, split);
      rect(g, x0, top, x1, top + band, T.deep);
      courses(g, px, T, x0, x1, top + band, Math.min(line(x0), line(x1)) + 0.3, split);
    }
    for (let k = 0; k <= n; k++) {
      const cx = xa + k * gap, w = 0.32 + rnd() * 0.13;
      const beside = Math.min(...tops.slice(Math.max(0, k - 1), k + 1));
      const top = beside - 0.5 - rnd() * 0.5;
      block(g, T, cx - w / 2, cx + w / 2, top, Math.max(line(cx - w / 2), line(cx + w / 2)) + 0.3);
      if (k % 2 === 0) spire(g, px, T, cx, top, w, 2.4 * w);
      else Paint.merlons(g, cx - w / 2, cx + w / 2, top, mw, mw, mw, T.lit, T.shade, cx - 0.2 * w);
    }
  }

  // courses() into two batch streams, for the callers with many small faces
  function hairs(line, lineS, px, x0, x1, y0, y1, xSplit) {
    if (px > 0.2) return;
    const step = Math.max(0.2, 3 * px);
    for (let y = y0 + step; y < y1; y += step) {
      const a = Math.min(x1, xSplit), b = Math.max(x0, xSplit);
      line.add([[x0, y], [a, y], [a, y + px], [x0, y + px]]);
      lineS.add([[b, y], [x1, y], [x1, y + px], [b, y + px]]);
    }
  }

  // a cap band from y down, split lit and shade like the face under it
  function capBand(g, T, x0, x1, xSplit, y, t, over) {
    rect(g, x0 - over, y, xSplit, y + t, T.cap);
    rect(g, xSplit, y, x1 + over, y + t, T.capS);
  }

  const SPAN = hazed(NEAR, 0.25);

  // one bridge of four blind bays standing on the gorge sides
  function greatSpan(g, px) {
    const T = SPAN, fine = px <= 0.2, x0 = -1.2, x1 = 6.0, pitch = 1.8;
    const rock = RANKS[1].sky.filter(([x]) => x >= -2.6 && x <= 6.2).map(([x, y]) => [x, y + 0.35]);

    g.save();
    poly(g, [[-2.6, -14.6], ...rock, [6.2, -14.6]]);
    g.clip();
    rect(g, x0, -12.6, x1, -4.4, T.capS);

    const bays = batch(g, T.deep), reveals = [];
    for (const [top, c, foot] of [[-12.2, 1.1, -8.6], [-8.4, 0.85, -4.4]]) {
      const apex = top + 0.35, haunch = apex + 0.45 * c, spring = apex + c;
      for (let k = 0; k < 4; k++) {
        const a = x0 + k * pitch + (pitch - c) / 2, b = a + c;
        bays.add([[a, spring], [a + 0.2 * c, haunch], [a + c / 2, apex],
          [b - 0.2 * c, haunch], [b, spring], [b, foot], [a, foot]]);
        reveals.push([b, spring, foot]);
      }
    }
    bays.flush();
    if (fine) {
      const rw = Math.max(2 * px, 0.12);
      for (const [b, spring, foot] of reveals) rect(g, b - rw, spring, b, foot, T.line);
      rect(g, x0, -8.6, x1, -8.4, T.capS);
    }

    const line = batch(g, T.line), lineS = batch(g, T.lineS);
    for (let k = 0; k <= 4; k++) {
      const cx = x0 + k * pitch;
      for (const [w, top, foot] of [[0.7, -12.2, -8.6], [0.95, -8.6, -4.4]]) {
        block(g, T, cx - w / 2, cx + w / 2, top, foot);
        hairs(line, lineS, px, cx - w / 2, cx + w / 2, top, foot, cx - 0.2 * w);
      }
      if (fine) capBand(g, T, cx - 0.475, cx + 0.475, cx - 0.19, -8.6, thin(px), 0);
    }
    line.flush();
    lineS.flush();

    rect(g, x0, -12.6, x1, -12.2, T.capS);
    if (fine) {
      rect(g, x0, -12.6, x1, -12.6 + Math.max(2 * px, 0.1), T.cap);
      rect(g, x0, -12.2, x1, -12.2 + thin(px), T.deep);
    }
    g.restore();

    for (const [x, top, tip] of [[0.6, -13.8, -15.2], [2.4, -15.2, -17.4], [4.2, -14.4, -16.0]]) {
      turret(g, px, T, x, 0.7, top, -12.6, tip);
    }
  }

  // a curved, tapering stone needle; edge(u) gives its columns, u from foot to tip
  function tusk(g, px, T, x, y0, yTip, w, lean) {
    const S = y0 - yTip;
    const edge = u => {
      const c = x + lean * u * u * u, f = u <= 0.75 ? w * (1 - 0.8 * u) : 1.6 * w * (1 - u);
      const l = c - f / 2;
      return { y: y0 - u * S, l, s: l + 0.3 * f, m: l + 0.65 * f, r: c + f / 2, f };
    };
    const at = Array.from({ length: 13 }, (_, k) => edge(k / 12));
    const side = col => at.map(e => [e[col], e.y]);
    fillPoly(g, side("l").concat(side("s").reverse()), T.lit);
    fillPoly(g, side("s").concat(side("r").reverse()), T.shade);
    return edge;
  }

  // up to three big barbs on a tusk's outer edge, fewer the thinner its foot
  function barbs(g, px, T, edge, S, lean) {
    const f0 = edge(0).f;
    if (px > 0.2 || f0 < 0.78) return;
    const side = lean > 0 ? -1 : 1, col = side < 0 ? "l" : "r";
    const on = u => [edge(u)[col], edge(u).y];
    for (const u of f0 < 0.95 ? [0.2, 0.47] : [0.13, 0.31, 0.58]) {
      const reach = Math.min(0.36, Math.max(0.24, 0.4 * edge(u).f));
      thorn(g, on(u), on(u + 0.45 / S), side, reach, side < 0 ? T.lit : T.shade);
    }
  }

  // a needle with barbs on its outer edge
  function fang(g, px, T, x, yb, yTip, w, lean) {
    const edge = tusk(g, px, T, x, yb, yTip, w, lean);
    barbs(g, px, T, edge, yb - yTip, lean);
  }

  // a stone needle on a square plinth, with a rib winding up it
  function twistSpire(g, px, T, x, yb, yTip, w, lean) {
    const H = yb - yTip, yp = yb - 0.1 * H, t = thin(px), fine = px <= 0.2;
    const x0 = x - w / 2, x1 = x + w / 2, split = x0 + 0.3 * w;

    block(g, T, x0, x1, yp, yb);
    courses(g, px, T, x0, x1, yp, yb, split);
    if (fine) {
      capBand(g, T, x0, x1, split, yp, t, 0.05);
      spire(g, px, T, x - 0.37 * w, yp, 0.26 * w, 0.9 * w, -0.3 * w);
      spire(g, px, T, x + 0.37 * w, yp, 0.26 * w, 0.9 * w, 0.3 * w);
    }

    const edge = tusk(g, px, T, x, yp, yTip, 0.9 * w, lean), S = yp - yTip;
    const P = (col, v) => { const e = edge(v); return [e[col], e.y]; };
    const cap = batch(g, T.cap), capS = batch(g, T.capS), shade = batch(g, T.shade), deep = batch(g, T.deep);
    // the two shapes of a rib slice: lo are its lower u at l, s, m, r; up and down offset the edges
    const slice = (left, right, [ua, ub, uc, ud], up, down) => {
      left.add([P("l", ua + up), P("s", ub + up), P("s", ub - down), P("l", ua - down)]);
      right.add([P("s", ub + up), P("m", uc + up), P("r", ud + up), P("r", ud - down), P("m", uc - down), P("s", ub - down)]);
    };
    for (let u = 0.05; ;) {
      const pitch = Math.max(1.5 * edge(u).f, 6 * px, 0.6), rise = pitch / 2, band = 0.42 * pitch;
      if (u + (rise + band) / S > 0.75) break;
      const lo = [u, u + 0.37 * rise / S, u + 0.6 * rise / S, u + rise / S], d = band / S;
      slice(cap, capS, lo, d, 0);
      if (fine) slice(shade, deep, lo, 0, t / S);
      u += pitch / S;
    }
    cap.flush();
    capS.flush();
    shade.flush();
    deep.flush();
    barbs(g, px, T, edge, S, lean);
  }

  /* the great structures */

  // a square shaft with courses and a spire; x is the centre
  function turret(g, px, T, x, w, top, yBot, tip, lean = 0) {
    block(g, T, x - w / 2, x + w / 2, top, yBot);
    courses(g, px, T, x - w / 2, x + w / 2, top, yBot, x - 0.2 * w);
    spire(g, px, T, x, top, w, top - tip, lean);
  }

  // a flat roof slope from eaves y0 up to y1, drawn in by inset at each end
  function roof(g, T, x0, x1, y0, y1, inset) {
    const split = x0 + 0.3 * (x1 - x0);
    fillPoly(g, [[x0, y0], [x0 + inset, y1], [split, y1], [split, y0]], T.cap);
    fillPoly(g, [[split, y0], [split, y1], [x1 - inset, y1], [x1, y0]], T.capS);
  }

  function royalCourt(g, px) {
    const T = COURT, base = -24.5;
    fang(g, px, T, -4.6, -21.8, -29.6, 0.8, -0.8);
    curtain(g, px, T, [-8.5, base], [-5.1, base], 611);

    // the great hall
    const split = -7.9 + 0.3 * 2.4;
    block(g, T, -7.9, -5.5, -26.6, base);
    courses(g, px, T, -7.9, -5.5, -26.6, base, split);
    roof(g, T, -7.9, -5.5, -26.6, -27.8, 0.2);
    for (const x of [-7.4, -6.0]) {
      fillPoly(g, [[x - 0.5, -26.6], [x, -27.6], [x, -26.6]], T.lit);
      fillPoly(g, [[x, -27.6], [x + 0.5, -26.6], [x, -26.6]], T.shade);
    }
    panels(g, px, T, -7.75, -5.65, -26.4, 0.55, split);
    for (let k = 0; k < 6; k++) fin(g, px, T, -7.8 + 0.43 * k, -26.0, base, 0.2);

    twistSpire(g, px, T, -6.6, -26.6, -33.8, 1.1, -0.7);
    turret(g, px, T, -8.15, 0.5, -28.2, base, -30.4, 0.3);
    turret(g, px, T, -7.45, 0.6, -29.4, base, -31.6, 0.2);
    turret(g, px, T, -5.75, 0.55, -28.8, base, -30.9, -0.4);
  }

  function cathedral(g, px) {
    const T = CATHEDRAL, base = -16;
    const band = Math.max(2 * px, 0.09);
    fang(g, px, T, 10.4, -16.0, -22.2, 0.6, -0.9);
    for (const [x, top, tip, lean] of [[7.65, -19.6, -21.6, -0.2], [8.55, -20.4, -23.6, -0.5]]) {
      const x0 = x - 0.35, x1 = x + 0.35, split = x0 + 0.21;
      turret(g, px, T, x, 0.7, top, base, tip, lean);
      for (const y of [top, top + 1.5]) {
        rect(g, x0 - 0.04, y, split, y + band, T.cap);
        rect(g, split, y, x1 + 0.04, y + band, T.capS);
      }
      panels(g, px, T, x0 + 0.05, x1 - 0.05, top + 0.35, 0.7, split);
    }

    // nave
    block(g, T, 8.9, 10.2, -17.9, base);
    courses(g, px, T, 8.9, 10.2, -17.9, base, 9.29);
    roof(g, T, 8.9, 10.2, -17.9, -18.9, 0.25);
    [0.5, 0.8, 1.1, 1.5].forEach((h, k) => spire(g, px, T, 9.19 + 0.22 * k, -18.9, Math.max(2 * px, 0.2), h, -0.12));
    for (let k = 0; k < 5; k++) fin(g, px, T, 8.95 + 0.27 * k, -18.07, base, 0.15);

    // apse, stepping down the cliff
    for (let k = 0; k < 3; k++) {
      const x = 10.2 + k * 0.5 / 3;
      block(g, T, x, x + 0.5 / 3, -17.4 + 0.5 * k, base + 2.5);
    }
  }

  function crownKeep(g, px) {
    const T = KEEP, x0 = -12.55, x1 = -11.65, split = x0 + 0.27;
    fillPoly(g, [[x0 - 0.04, -13], [x0, -16], [split, -16], [split, -13]], T.lit);
    fillPoly(g, [[split, -13], [split, -16], [x1, -16], [x1 + 0.04, -13]], T.shade);
    courses(g, px, T, x0, x1, -16, -13, split);
    const th = Math.max(2 * px, 0.1);
    rect(g, x0, -15.6 + th, x1, -15.6 + 2 * th, T.deep);
    rect(g, x0 - 0.1, -15.6, split, -15.6 + th, T.cap);
    rect(g, split, -15.6, x1 + 0.1, -15.6 + th, T.capS);
    spire(g, px, T, x0 + 0.15, -16, 0.3, 2.4, 0.22);
    spire(g, px, T, x0 + 0.45, -16, 0.3, 1.2, 0);
    spire(g, px, T, x0 + 0.75, -16, 0.3, 2.4, -0.22);
  }

  function basilica(g, px) {
    const T = BASILICA, x0 = -2.4, x1 = -1.0, split = x0 + 0.3 * (x1 - x0);
    block(g, T, x0, x1, -15.4, -12);
    courses(g, px, T, x0, x1, -15.4, -12, split);
    // crow-step gable
    for (let k = 0; k < 5; k++) {
      const d = 0.13 * k, y = -15.4 - 0.3 * (k + 1), s = Math.max(split, x0 + d);
      rect(g, x0 + d, y, s, y + 0.3, T.lit);
      rect(g, s, y, x1 - d, y + 0.3, T.shade);
    }
    panels(g, px, T, -2.3, -1.45, -14.9, 1.2, split);
    turret(g, px, T, -1.2, 0.3, -16.7, -12, -17.6);
  }

  // a battered, merloned drum; batter is how far each side spreads at the foot
  function drum(g, px, T, x0, x1, top, yBot, batter) {
    const split = x0 + 0.3 * (x1 - x0), mw = Math.max(0.1, 1.5 * px);
    fillPoly(g, [[x0 - batter, yBot], [x0, top], [split, top], [split, yBot]], T.lit);
    fillPoly(g, [[split, yBot], [split, top], [x1, top], [x1 + batter, yBot]], T.shade);
    Paint.merlons(g, x0, x1, top, mw, mw, mw, T.lit, T.shade, split);
    courses(g, px, T, x0, x1, top, yBot, split);
  }

  function bastion(g, px) {
    const T = BASTION;
    drum(g, px, T, 7.7, 9.7, -7.6, -5.8, 0.1);
    drum(g, px, T, 8.1, 9.3, -8.6, -7.6, 0.08);
    drum(g, px, T, 8.4, 9.0, -9.8, -8.6, 0);
    // corner turrets: two on the lower drum, two on the upper
    for (const [x, yBot] of [[7.7, -7.6], [9.7, -7.6], [8.1, -8.6], [9.3, -8.6]]) {
      turret(g, px, T, x, 0.3, -9.05, yBot, -9.3);
    }
  }

  // seven engaged shafts, side by side
  function pipeCluster(g, px) {
    const w = 1.6 / 7;
    [-10.5, -11.6, -13.2, -12.4, -11.2, -11.9, -10.8].forEach((top, k) => {
      const x0 = -3.9 + k * w;
      block(g, PIPES, x0, x0 + w, top, -7.9);
      spire(g, px, PIPES, x0 + w / 2, top, w, 2.4 * w);
    });
  }

  // panels under the parapet and uneven buttresses on one great-wall stretch
  function wallDetail(g, px, rnd, x0, x1, top) {
    for (let x = x0 + 0.5 + rnd() * 0.6; x + 0.5 <= x1; x += 1.7 + rnd() * 0.9) ribs(g, px, x - 0.23, x + 0.23, top + 0.5, 1);
  }

  // the court grows down into the left peak: undercroft, roots, two terraces, rock spurs
  function courtRoots(g, px, T) {
    const detail = px <= 0.2;
    const lists = () => Object.fromEntries(ORDER.map(tone => [tone, []]));
    const draw = (o, set) => ORDER.forEach(tone => {
      const fill = batch(g, set[tone]);
      o[tone].forEach(fill.add);
      fill.flush();
    });

    let o = lists();
    quad(o.shade, -8.4, -24.3, -5.1, -22.4);
    if (detail) {
      const step = Math.max(0.3, 4 * px);
      for (let y = -24.3 + step; y < -22.4; y += step) quad(o.lineS, -8.4, y, -5.1, y + px);
    }
    for (const [cx, ...stages] of [
      [-7.9, [0.7, -22.6], [1.0, -21.0], [1.3, -19.6]],
      [-6.6, [0.9, -21.8], [1.25, -19.4], [1.6, -17.2]],
      [-5.5, [0.6, -23.0], [0.85, -21.8], [1.1, -20.8]]
    ]) {
      let y = -24.3;
      stages.forEach(([w, yBot], k) => {
        wall(o, px, cx - w / 2, cx + w / 2, y, yBot, detail);
        if (k) band(o, px, cx - w / 2, cx + w / 2, y);
        y = yBot;
      });
    }
    draw(o, COURT);

    o = lists();
    for (const [[x0, x1, top, bottom], lower, [build, x, w, h], [a, b]] of [
      [[-9.6, -6.9, -17.6, -16.0], [-9.3, -7.6, -16.0, -15.0], [gabled, -9.1, 1.6, 3.2], [-7.5, -7.0]],
      [[-5.1, -2.9, -14.6, -13.2], [-4.7, -3.2, -13.2, -12.4], [stack, -4.6, 1.7, 3.6], [-5.1, -4.6]]
    ]) {
      wall(o, px, x0, x1, top, bottom, detail);
      band(o, px, x0, x1, top);
      wall(o, px, lower[0], lower[1], lower[2], lower[3], detail);
      build(o, px, seeded(707), x, w, h, top, top, detail);
      wall(o, px, a, b, top - 0.55, top, false);
      tip(o, a, b, top - 0.55, top - 1);
    }
    draw(o, T);

    const { rock } = TONES[1], lit = batch(g, rock.lit), shade = batch(g, rock.shade);
    for (const [a, b, y] of [[-8.55, -7.25, -19.6], [-6.05, -4.95, -20.8], [-6.9, -5.8, -17.2], [-9.3, -7.6, -15.0], [-4.7, -3.2, -12.4]]) {
      const L = b - a;
      lit.add([[a - 0.2, y + 0.4], [a + 0.3 * L, y - 0.3], [a + 0.35 * L, y + 0.6]]);
      shade.add([[a + 0.3 * L, y - 0.3], [a + 0.75 * L, y - 0.1], [b + 0.2, y + 0.45], [a + 0.35 * L, y + 0.6]]);
    }
    lit.flush();
    shade.flush();
  }

  // the big structures of each rank; i counts ranks from 0
  function structures(g, px, i) {
    if (i === 0) return;
    const T = TONES[i].near;
    if (i === 1) {
      greatSpan(g, px);
      curtain(g, px, T, [10.4, -13], [12, -11.5], 601);
      courtRoots(g, px, T);
      twistSpire(g, px, COURT, -9.6, -17.0, -29.4, 1.25, 0.9);
      royalCourt(g, px);
      twistSpire(g, px, CATHEDRAL, 6.7, -13.8, -25.2, 1.0, 1.0);
      cathedral(g, px);
      basilica(g, px);
    } else if (i === 2) {
      twistSpire(g, px, T, -5.6, -11.2, -19.8, 0.95, 0.7);
      twistSpire(g, px, T, 11.7, -7.7, -13.9, 0.85, -0.6);
      curtain(g, px, T, [-10.8, -10], [-8.6, -9], 602);
      curtain(g, px, T, [4.6, -6], [6.4, -7], 603);
      curtain(g, px, T, [7.2, -9.5], [9.4, -10], 604);
      crownKeep(g, px);
      pipeCluster(g, px);
    } else {
      twistSpire(g, px, T, -10.9, -6.4, -16.6, 1.15, 0.8);
      curtain(g, px, T, [-15, -4], [-13, -4.6], 605);
      curtain(g, px, T, [-9.4, -4.4], [-6.8, -4], 606);
      curtain(g, px, T, [5, -4.4], [7, -5], 607);
      bastion(g, px);
    }
  }

  function crag(g, px, i) {
    const rank = RANKS[i], { rock } = TONES[i], fine = px <= 0.2;
    const rnd = seeded(rank.seed);
    Paint.fillRidge(g, rockPath(rnd, rank.sky), rock.lit, rock.shade, 0.9 * rank.s, 0.35 * rank.s);
    folds(g, rnd, px, rank, rock, fine);
    strata(rnd, rank);

    city(g, rnd, px, i);

    structures(g, px, i);

    if (rank.hang) {
      fillPoly(g, rank.hang, rock.shade);
      fillPoly(g, rank.foot, rock.deep);
    }
  }

  // one wall face with its stone courses
  function face(g, px, x0, x1, yTop, yBot) {
    block(g, WALL, x0, x1, yTop, yBot);
    const line = batch(g, WALL.line), lineS = batch(g, WALL.lineS);
    hairs(line, lineS, px, x0, x1, yTop, yBot, x0 + 0.3 * (x1 - x0));
    line.flush();
    lineS.flush();
  }

  // the heavy crown, drawn down from y: an overhanging cap and a deep band
  function coping(g, px, x0, x1, y, th) {
    const t = Math.max(2 * px, 0.09), split = x0 + 0.3 * (x1 - x0);
    rect(g, x0 - 0.12, y, split, y + th, WALL.cap);
    rect(g, split, y, x1 + 0.12, y + th, WALL.capS);
    rect(g, x0, y + th, x1, y + th + t, WALL.deep);
  }

  // big uneven fangs standing on y, a horn at each end; a horn 1 tall or more bends
  const FANGS = [0.5, 0.6, 0.47, 0.55, 0.45, 0.58];
  function crest(g, px, x0, x1, y, horn = 0.8) {
    const n = Math.max(2, Math.floor((x1 - x0) / 0.38)), w = (x1 - x0) / n;
    const split = x0 + 0.3 * (x1 - x0), from = Math.round(10 * Math.abs(x0));
    const lit = batch(g, WALL.cap), shade = batch(g, WALL.capS);
    for (let j = 0; j < n; j++) {
      const a = x0 + j * w, end = j === 0 || j === n - 1;
      const ax = j === 0 ? x0 : j === n - 1 ? x1 : a + w / 2;
      const up = end ? horn : FANGS[(from + j) % FANGS.length];
      const pts = [[a, y], [ax, y - up], [a + w, y]];
      if (end && horn >= 1) pts.splice(j ? 2 : 1, 0, [j ? x1 + 0.1 : x0 - 0.1, y - 0.5]);
      (a + w / 2 < split ? lit : shade).add(pts);
    }
    lit.flush();
    shade.flush();
  }

  // n stepped buttresses spread over [x0, x1], from yTop to the foot
  function ribs(g, px, x0, x1, yTop, n) {
    if (px > 0.2) return;
    const t = Math.max(2 * px, 0.09), line = batch(g, WALL.line), capS = batch(g, WALL.capS);
    for (let j = 0; j < n; j++) {
      const cx = x0 + (j + 0.5) * (x1 - x0) / n;
      for (const [w, y] of [[0.3, yTop], [0.46, 0.45 * yTop]]) {
        const l = cx - w / 2, m = l + Math.max(t, 0.3 * w);
        line.add([[l, y], [m, y], [m, 0.6], [l, 0.6]]);
        capS.add([[m, y], [l + w, y], [l + w, 0.6], [m, 0.6]]);
      }
    }
    line.flush();
    capS.flush();
  }

  // a tower on a wider plinth, with a narrower head where there is room
  function bigTower(g, px, x0, x1, top) {
    const W = x1 - x0, c = (x0 + x1) / 2;
    face(g, px, x0, x1, top, 0.6);
    face(g, px, x0 - 0.14, x1 + 0.14, 0.35 * top, 0.6);
    if (W > 1.19) {   // 1.2 wide counts, past the float error
      face(g, px, c - 0.3 * W, c + 0.3 * W, top - 0.6, top);
      coping(g, px, c - 0.3 * W, c + 0.3 * W, top - 0.6, 0.24);
      crest(g, px, c - 0.3 * W, c + 0.3 * W, top - 0.6);
    }
    coping(g, px, x0, x1, top, 0.36);
    crest(g, px, x0, x1, top);
  }

  // two low shoulders with stepped outer edges and a ribbed keep between them
  function gatehouse(g, px, x0, x1, top) {
    const W = x1 - x0, low = 0.7 * top, s = (0.1 - low) / 3;
    for (const [l, r] of [[x0, x0 + 0.3 * W], [x1 - 0.3 * W, x1]]) {
      face(g, px, l, r, low, 0.6);
      coping(g, px, l, r, low, 0.24);
      crest(g, px, l, r, low);
    }
    for (let k = 0; k < 3; k++) {
      const out = 0.1 * (k + 1), y = low + 0.5 + k * s;
      rect(g, x0 - out, y, x0, 0.6, WALL.lit);
      rect(g, x1, y, x1 + out, 0.6, WALL.shade);
    }
    const a = x0 + 0.24 * W, b = x1 - 0.24 * W;
    face(g, px, a, b, top, 0.6);
    ribs(g, px, a + 0.3 * (b - a), b, top + 0.9, 2);
    coping(g, px, a, b, top, 0.36);
    crest(g, px, a, b, top, 1.0);
  }

  // a splayed foot, a ribbed shade face and a narrower upper stage
  function rampart(g, px, x0, x1, top) {
    const W = x1 - x0, split = x0 + 0.3 * W, knee = 0.4 * top;
    fillPoly(g, [[x0, top], [split, top], [split, 0.6], [x0 - 0.25, 0.6], [x0, knee]], WALL.lit);
    fillPoly(g, [[split, top], [x1, top], [x1, knee], [x1 + 0.25, 0.6], [split, 0.6]], WALL.shade);
    const line = batch(g, WALL.line), lineS = batch(g, WALL.lineS);
    hairs(line, lineS, px, x0, x1, top, 0.5, split);
    line.flush();
    lineS.flush();
    ribs(g, px, split, x1, top + 0.8, 3);
    const l = x0 + 0.25 * W, r = x1 - 0.25 * W;
    face(g, px, l, r, top - 0.7, top);
    coping(g, px, l, r, top - 0.7, 0.24);
    crest(g, px, l, r, top - 0.7);
    coping(g, px, x0, x1, top, 0.3);
    crest(g, px, x0, x1, top);
  }

  // the city wall: seven fixed masses and one post, level stretches between them
  function greatWall(g, px) {
    const rnd = seeded(505), t = Math.max(2 * px, 0.09), walk = Math.max(2 * px, 0.12);
    const masses = [[-16.2, -15.0, -3.0, bigTower], [-12.6, -9.6, -4.2, gatehouse], [-8.5, -6.9, -5.8, bigTower],
      [0.6, 3.8, -2.2, rampart], [6.8, 10.4, -4.8, gatehouse], [12.9, 14.2, -3.6, bigTower], [15.4, 16.2, -2.4, bigTower]];
    const stretches = [[-15.0, -12.6, -1.3], [-9.6, -8.5, -1.8], [-6.9, -2.95, -1.1], [-2.25, 0.6, -0.9],
      [3.8, 6.8, -1.2], [10.4, 12.9, -1.5], [14.2, 15.4, -1.1]].map(([x0, x1, top]) => ({ x0, x1, top }));

    const teeth = batch(g, WALL.capS), lines = batch(g, WALL.lineS);
    const step = Math.max(0.3, 4 * px), cut = seeded(515);
    for (const { x0, x1, top } of stretches) {
      rect(g, x0, top, x1, 0.6, WALL.shade);
      rect(g, x0, top, x1, top + walk, WALL.capS);
      rect(g, x0, top + walk, x1, top + walk + t, WALL.deep);
      // fangs singly or in touching pairs, clear of both ends
      for (let x = x0 + 0.25 + 0.1 * cut(), pair = false; ;) {
        const w = 0.34 + 0.1 * cut(), h = 0.45 + 0.15 * cut();
        if (x + w > x1 - 0.25) break;
        teeth.add([[x, top], [x + w / 2, top - h], [x + w, top]]);
        x += w;
        pair = !pair && cut() < 0.6;
        if (!pair) x += 0.25 + 0.35 * cut() * cut();
      }
      for (let y = top + walk + t + step; px <= 0.2 && y < 0.5; y += step) lines.add([[x0, y], [x1, y], [x1, y + px], [x0, y + px]]);
    }
    teeth.flush();
    lines.flush();
    for (const { x0, x1, top } of stretches) wallDetail(g, px, rnd, x0, x1, top);

    // the post
    block(g, WALL, -2.95, -2.25, -2.1, 0.6);
    coping(g, px, -2.95, -2.25, -2.1, 0.2);
    crest(g, px, -2.95, -2.25, -2.1);

    for (const [x0, x1, top, build] of masses) build(g, px, x0, x1, top);
  }

  function paintCrimson(g, px) {
    crag(g, px, 0);
    crag(g, px, 1);
    crag(g, px, 2);
    crag(g, px, 3);
    greatWall(g, px);

    cutFoot(g, -16.5, 16.5, 0.5);
  }

  // the flock wheeling round the peak
  function liveCrimson(g, px, t, a) {
    g.save();
    g.globalAlpha = a;
    g.fillStyle = NEAR.cap;
    const d = px * 1.5;
    for (let i = 0; i < 16; i++) {
      const ang = i * 2.4 + t * (0.16 + (i % 5) * 0.035);
      const rx = 2.6 + (i * 7 % 12) * 0.34;
      const x = -6.6 + rx * Math.cos(ang);
      const y = -21.5 - (i * 5 % 12) * 0.62 + rx * 0.22 * Math.sin(ang);
      g.fillRect(x - d / 2, y - d / 2, d, d);
    }
    g.restore();
  }

  RexArt.crimson = { box: [-16.5, -34.5, 16.5, 2], paint: paintCrimson, live: liveCrimson };
})();

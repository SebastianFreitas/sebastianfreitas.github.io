/* js/world/nephilim-life.js — what lived on each Nephilim world and how the flesh took it (hook in nephilim.js) */
(function () {
  const poly = (g, pts) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); };
  const flat = (g, pts, col) => { poly(g, pts); g.fillStyle = col; g.fill(); };
  const split = (g, pts, x, lit, shade) => window.Paint.litShade(g, () => poly(g, pts), x, lit, shade);
  const dot = (g, x, y, r, col) => { g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fillStyle = col; g.fill(); };

  function lump(rnd, x, y, rx, ry, n = 11, jag = 0.3) {
    return Array.from({ length: n }, (_, i) => {
      const a = i / n * 6.283, k = 1 - jag / 2 + rnd() * jag;
      return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k];
    });
  }

  // a band along `pts`, `width(u)` px thick
  function strip(pts, width) {
    const a = [], b = [];
    pts.forEach((p, i) => {
      const q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)];
      const d = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1, w = width(i / (pts.length - 1)) / 2;
      const nx = -(q[1] - o[1]) / d * w, ny = (q[0] - o[0]) / d * w;
      a.push([p[0] + nx, p[1] + ny]); b.push([p[0] - nx, p[1] - ny]);
    });
    return a.concat(b.reverse());
  }

  const curve = (a, c, b, n = 28) => Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n, v = 1 - u;
    return [v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]];
  });

  function wander(rnd, x, y, heading, len, n = 16) {
    const pts = [[x, y]];
    for (let i = 0; i < n; i++) {
      heading += (rnd() - 0.5) * 0.8;
      x += Math.cos(heading) * len / n; y += Math.sin(heading) * len / n;
      pts.push([x, y]);
    }
    return pts;
  }
  const vein = (g, pts, w, col) => flat(g, strip(pts, u => Math.max(1.5, w * (1 - u))), col);

  // the rim point lying at angle `a` from the centre, and the way out of the world there
  function rim(info, a) {
    let best = info.poly[0], gap = 9;
    for (const p of info.poly) {
      const d = Math.abs(Math.atan2(Math.sin(Math.atan2(p[1], p[0]) - a), Math.cos(Math.atan2(p[1], p[0]) - a)));
      if (d < gap) { gap = d; best = p; }
    }
    const nx = best[0], ny = best[1] * 1.7, d = Math.hypot(nx, ny) || 1;
    return { x: best[0], y: best[1], nx: nx / d, ny: ny / d };
  }
  // local frame on a rim point: u along the rim, v out into space
  const stand = r => (u, v) => [r.x - r.ny * u + r.nx * v, r.y + r.nx * u + r.ny * v];

  function ground(g, info, lit, shade) { split(g, info.poly, info.split, lit, shade); }

  /* ---------------------------------------------------------------- volume and grip (ocean, forest, city, hive) */
  // the terminator of a ball lit from the left: everything right of it is in shadow
  const term = (S, y) => S * (0.12 - 0.42 * Math.sqrt(Math.max(0, 1 - (y / (S * 0.8)) ** 2)));
  // the night laid over rock, life and flesh alike, one hard edge
  function night(g, info) {
    const { S } = info;
    const edge = Array.from({ length: 33 }, (_, i) => { const y = S * (-1.6 + i * 0.1); return [term(S, y), y]; });
    g.save(); poly(g, info.poly);
    if (info.hole) { info.hole.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); }
    g.clip();
    flat(g, edge.concat([[S * 3, S * 1.6], [S * 3, -S * 1.6]]), "rgba(7,9,20,0.48)");
    g.restore();
  }
  // the same night, for what stands off the rock
  const tone = (S, x, y) => x <= term(S, y) ? col => col : col =>
    "rgb(" + [7, 9, 20].map((n, i) => Math.round(parseInt(col.substr(1 + i * 2, 2), 16) * 0.52 + n * 0.48)) + ")";

  // a soft closed shape through the midpoints of `pts`
  function soft(g, pts) {
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    g.beginPath(); g.moveTo(...mid(pts[pts.length - 1], pts[0]));
    pts.forEach((p, i) => g.quadraticCurveTo(...p, ...mid(p, pts[(i + 1) % pts.length])));
    g.closePath();
  }
  // flesh that has taken hold: tendrils out, a lobed mass, drips off its underside
  function grip(g, rnd, x, y, rx, ry, lit, shade) {
    for (let i = 0; i < 5; i++) vein(g, wander(rnd, x, y, i * 1.26 + rnd(), rx * (1.6 + rnd()), 10), ry * 0.34, shade);
    const drips = 2 + Math.floor(rnd() * 3);
    for (let i = 0; i < drips; i++) {
      const dx = x + (rnd() - 0.5) * rx * 1.3, len = ry * (0.9 + rnd() * 1.3), w = Math.max(2, rx * (0.07 + rnd() * 0.07));
      flat(g, strip([[dx, y], [dx, y + len * 0.5], [dx, y + len]], u => w * (1.5 - u * 0.8)), shade);
      dot(g, dx, y + len, w * 0.65, shade);
    }
    const body = lump(rnd, x, y, rx, ry, 14, 0.75);
    window.Paint.offsetShade(g, () => soft(g, body), -rx * 0.18, -ry * 0.22, lit, shade);
    for (let i = 0; i < 4; i++) {
      const k = ry * (0.12 + rnd() * 0.2);
      soft(g, lump(rnd, x + (rnd() - 0.5) * rx, y + (rnd() - 0.6) * ry * 0.8, k * 1.4, k, 8, 0.4)); g.fillStyle = shade; g.fill();
    }
  }
  // fine grain: 2 px specks gathered in drifts
  function grain(g, rnd, S, drifts, n, col) {
    g.fillStyle = col;
    for (let i = 0; i < drifts; i++) {
      const cx = (rnd() - 0.5) * S * 1.9, cy = (rnd() - 0.5) * S * 1.2, r = S * (0.04 + rnd() * 0.14);
      for (let k = 0; k < n; k++) g.fillRect(cx + (rnd() - 0.5) * r * 2, cy + (rnd() - 0.5) * r, 2, 2);
    }
  }

  /* ---------------------------------------------------------------- ocean */
  function ocean(g, info) {
    const { S, rnd, pal } = info;
    ground(g, { ...info, split: S * 9 }, "#1f474b", "#112a31");
    const tones = ["#2b5a5c", "#17373d", "#356562", "#1a3d44"];
    // swells of every length, crowding and parting
    for (let y = -S * 0.8; y < S * 0.8; y += S * (0.025 + rnd() * rnd() * 0.15)) {
      for (let from = -S * (1 + rnd() * 0.5); from < S;) {
        const len = S * (0.2 + rnd() * rnd() * 1.3), h = S * (0.008 + rnd() * rnd() * 0.07), bow = S * (rnd() - 0.4) * 0.16;
        flat(g, strip(curve([from, y], [from + len / 2, y + bow], [from + len, y + (rnd() - 0.5) * S * 0.06], 18), u => h * Math.sin(u * 3.14)), tones[Math.floor(rnd() * 4)]);
        from += len + S * rnd() * 0.3;
      }
    }
    // drowned headlands, foam at their feet
    for (const [ix, iy, r] of [[-0.42, -0.5, 0.17], [0.5, -0.12, 0.12], [-0.6, 0.38, 0.14], [0.22, 0.5, 0.08], [-0.02, -0.1, 0.05], [0.66, 0.26, 0.05]]) {
      const cx = ix * S, cy = iy * S, k = r * S, rock = lump(rnd, cx, cy, k, k * 0.55, 17, 0.7);
      flat(g, lump(rnd, cx, cy + k * 0.08, k * 1.3, k * 0.72, 19, 0.6), "#6b918d");
      flat(g, rock.map(p => [p[0] + k * 0.05, p[1] + k * 0.14]), "#132b30");
      window.Paint.offsetShade(g, () => poly(g, rock), -k * 0.22, -k * 0.14, "#5c6650", "#353f37");
      for (let i = 0; i < 5; i++) flat(g, lump(rnd, cx + (rnd() - 0.6) * k, cy + (rnd() - 0.6) * k * 0.5, k * 0.22, k * 0.13, 8, 0.6), "#727a5c");
    }
    // blood in the water
    for (const [bx, by, r] of [[0.52, 0.18, 0.2], [-0.62, -0.2, 0.14], [-0.12, 0.46, 0.13]]) {
      for (let i = 0; i < 14; i++) {
        const k = r * S * (0.2 + rnd() * 0.4);
        soft(g, lump(rnd, S * bx + (rnd() - 0.5) * S * r * 2.4, S * by + (rnd() - 0.5) * S * r, k, k * 0.55));
        g.fillStyle = "#4f2934"; g.fill();
      }
    }
    for (let i = 0; i < 11; i++) vein(g, wander(rnd, (rnd() - 0.5) * S * 1.7, (rnd() - 0.5) * S, rnd() * 6.283, S * (0.3 + rnd() * 0.4)), S * 0.02, pal.flesh);
    grain(g, rnd, S, 34, 16, "#7ba39d");
    // long bodies half surfaced: humps, each with its wake, a raised neck and a fluke
    for (const [sx, sy, len, w, humps] of [[-0.78, -0.2, 0.82, 0.085, 3], [-0.18, 0.2, 0.98, 0.11, 4], [0.14, -0.38, 0.56, 0.06, 3]]) {
      const x0 = sx * S, y0 = sy * S, L = len * S, W = w * S, step = L / humps;
      const hide = (pts, at) => split(g, pts, at, "#8a9c90", "#4d6163");
      const wake = (cx, cw) => flat(g, strip(curve([cx - cw, y0], [cx, y0 + W * 0.5], [cx + cw, y0]), u => Math.max(1.5, W * 0.4 * Math.sin(u * 3.14))), "#6b918d");
      const neck = curve([x0, y0], [x0 - W * 0.4, y0 - W * 3.2], [x0 - W * 2.4, y0 - W * 1.9]);
      hide(strip(neck, u => W * (1.1 - u * 0.95)), x0 - W * 0.9);
      wake(x0, W * 1.4);
      for (let i = 0; i < humps; i++) {
        const cx = x0 + step * (i + 0.8), r = step * 0.34 * (1 - i * 0.13), h = r * 1.15;
        const arch = curve([cx - r, y0], [cx, y0 - h * 2], [cx + r, y0]);
        hide(strip(arch, u => W * (1 - i * 0.16) * (0.75 + 0.25 * Math.sin(u * 3.14))), cx);
        if (i === 1) vein(g, arch.slice(6), W * 0.5, pal.wet);
        wake(cx - r, W * 0.9); wake(cx + r, W * 0.9);
      }
      const tx = x0 + step * (humps + 0.55);
      hide(strip(curve([tx, y0], [tx + W, y0 - W * 1.6], [tx + W * 0.4, y0 - W * 2.4]), u => W * 0.6 * (1 - u * 0.4)), tx + W * 0.5);
      hide([[tx + W * 0.4, y0 - W * 2.1], [tx - W * 1.1, y0 - W * 3.3], [tx + W * 0.5, y0 - W * 2.8], [tx + W * 2, y0 - W * 3]], tx + W * 0.4);
      wake(tx, W);
    }
    // the flesh has them: wound over a hump and a neck, pouring off into the sea
    for (const [gx, gy, rx] of [[-0.56, -0.22, 0.1], [0.24, 0.22, 0.15], [0.36, -0.39, 0.07], [-0.24, 0.17, 0.065]]) {
      grip(g, rnd, gx * S, gy * S, rx * S, rx * S * 0.55, pal.flesh, pal.fleshShade);
    }
  }
  // the sea torn off into space in long arcs
  function oceanOver(g, info) {
    const { S, rnd } = info;
    night(g, info);
    for (const [a, turn, reach, w] of [[-2.55, 1.0, 0.46, 0.085], [-1.35, 1.0, 0.4, 0.06], [-0.45, 0.9, 0.42, 0.07], [2.4, 0.9, 0.36, 0.055]]) {
      const r = rim(info, a), at = stand(r), c = tone(S, r.x, r.y);
      for (const [k, thick, col] of [[1, 1, "#2b5a5c"], [0.72, 0.4, "#4a7a76"], [0.55, 0.12, "#7ba39d"]]) {
        const arc = curve(at(0, -S * 0.04), at(S * 0.05 * turn, S * reach * 0.95 * k), at(S * reach * 1.1 * turn * k, S * reach * 0.62 * k), 36);
        flat(g, strip(arc, u => S * w * thick * (1 - u * 0.93)), c(col));
      }
      for (let i = 0; i < 26; i++) {
        const u = rnd(), p = at(S * reach * turn * (0.3 + u), S * reach * (0.66 - u * 0.16) + (rnd() - 0.5) * S * 0.09);
        dot(g, p[0], p[1], 1 + rnd() * rnd() * S * 0.012, c("#4a7a76"));
      }
    }
  }

  /* ---------------------------------------------------------------- forest */
  const TREES = [[-2.95, 0.3], [-2.55, 0.4], [-2.2, 0.27], [-1.85, 0.34], [-1.45, 0.25], [-1.05, 0.42], [-0.7, 0.3], [-0.3, 0.36], [0.15, 0.24], [2.3, 0.26]];

  // its own flesh, redder than the far palette's so it parts from the green
  const SAP = "#8e434a";

  function forest(g, info) {
    const { S, rnd } = info;
    ground(g, { ...info, split: S * 9 }, "#2b3d22", "#17251a");
    const crown = (cx, cy, r, col) => {
      flat(g, lump(rnd, cx + r * 0.3, cy + r * 0.3, r, r * 0.8, 9, 0.45), "#1b2b1b");
      split(g, lump(rnd, cx, cy, r, r * 0.8, 9, 0.45), cx + r * 0.1, col, "#2c4524");
    };
    // bare dead ground between the woods
    for (let i = 0; i < 9; i++) {
      const cx = (rnd() - 0.5) * S * 1.6, cy = (rnd() - 0.5) * S, r = S * (0.07 + rnd() * 0.12);
      flat(g, lump(rnd, cx, cy, r, r * 0.6, 17, 0.8), "#423a27");
      g.fillStyle = "#8d7a58";
      for (let k = 0; k < 14; k++) g.fillRect(cx + (rnd() - 0.5) * r * 1.4, cy + (rnd() - 0.5) * r * 0.7, 2, 2 + rnd() * 3);
    }
    // groves: dense hearts, stragglers round them
    for (let i = 0; i < 38; i++) {
      const gx = (rnd() - 0.5) * S * 2, gy = (rnd() - 0.5) * S * 1.3, R = S * (0.05 + rnd() * rnd() * 0.18);
      const col = ["#46662f", "#587a36", "#3b5a30", "#647634"][Math.floor(rnd() * 4)];
      for (let k = 0; k < 9; k++) {
        const a = rnd() * 6.283, d = Math.sqrt(rnd()) * R;
        crown(gx + Math.cos(a) * d, gy + Math.sin(a) * d * 0.7, R * (0.2 + rnd() * 0.25), col);
      }
    }
    // the elder crowns
    for (const [ex, ey, r] of [[-0.56, -0.12, 0.15], [-0.14, 0.34, 0.12], [0.38, -0.34, 0.13], [-0.2, -0.44, 0.09]]) {
      const cx = ex * S, cy = ey * S, k = r * S;
      flat(g, lump(rnd, cx + k * 0.3, cy + k * 0.35, k, k * 0.75, 21, 0.4), "#162418");
      for (let i = 0; i < 9; i++) crown(cx + Math.cos(i * 0.7) * k * 0.62, cy + Math.sin(i * 0.7) * k * 0.42, k * 0.42, "#668a3a");
      crown(cx - k * 0.1, cy - k * 0.14, k * 0.6, "#7a9e45");
    }
    grain(g, rnd, S, 40, 18, "#8fae55");
    // swallowed: the flesh rises through the wood, crowns still caught in it
    for (const [fx, fy, rx] of [[0.14, -0.04, 0.2], [-0.5, 0.26, 0.13], [0.56, 0.24, 0.12], [-0.28, -0.24, 0.09]]) {
      grip(g, rnd, fx * S, fy * S, rx * S, rx * S * 0.6, "#a4514f", SAP);
      for (let i = 0; i < 4; i++) {
        const px = (fx + (rnd() - 0.5) * rx * 1.6) * S, py = (fy + (rnd() - 0.5) * rx * 0.8) * S, r = S * rx * (0.13 + rnd() * 0.12);
        crown(px, py, r, "#587a36");
        soft(g, lump(rnd, px, py + r * 0.7, r * 1.2, r * 0.5, 9, 0.6)); g.fillStyle = "#a4514f"; g.fill();
      }
    }
    // roots turned to veins, fed from the trunks on the rim
    for (const [a] of TREES) {
      const r = rim(info, a), inward = Math.atan2(-r.ny, -r.nx);
      for (let i = 0; i < 3; i++) {
        const root = wander(rnd, r.x, r.y, inward + (i - 1) * 0.7, S * (0.22 + rnd() * 0.36));
        vein(g, root, S * 0.042, SAP);
        vein(g, wander(rnd, ...root[7], inward + (rnd() - 0.5) * 2.6, S * 0.16), S * 0.018, SAP);
      }
    }
  }
  function forestOver(g, info) {
    const { S, rnd } = info;
    night(g, info);
    for (const [a, tall] of TREES) {
      const r = rim(info, a), at = stand(r), h = S * tall, w = h * 0.13, lean = (rnd() - 0.5) * h * 0.3;
      const c = tone(S, r.x, r.y);
      const bark = pts => split(g, pts, r.x, c("#ab946c"), c("#62533c"));
      bark(strip(curve(at(0, -w), at(-lean * 0.5, h * 0.5), at(lean, h * 0.82)), u => w * (1.5 - u * 1.15)));
      for (const [v, side] of [[0.38, -1], [0.52, 1], [0.66, -1]]) {
        const tip = at(side * h * (0.2 + rnd() * 0.1), h * (v + 0.24));
        bark(strip(curve(at(lean * v * 0.4, h * v), at(side * h * 0.16, h * v), tip), u => w * 0.55 * (1 - u * 0.7)));
        split(g, lump(rnd, tip[0], tip[1], h * 0.15, h * 0.11, 15, 0.55), tip[0], c("#64883d"), c("#375429"));
      }
      const top = at(lean, h * 0.9);
      split(g, lump(rnd, top[0], top[1], h * 0.21, h * 0.16, 17, 0.55), top[0], c("#739844"), c("#40602d"));
      g.fillStyle = c("#8fae55");
      for (let i = 0; i < 24; i++) g.fillRect(top[0] + (rnd() - 0.6) * h * 0.36, top[1] + (rnd() - 0.6) * h * 0.26, 2, 2);
      // the foot swallowed in flesh that climbs the trunk
      for (let i = 0; i < 6; i++) {
        const p = at((rnd() - 0.5) * w * 3.2, rnd() * h * 0.22), k = w * (0.55 + rnd() * 0.65);
        const body = lump(rnd, p[0], p[1], k, k * 0.85, 11, 0.6);
        window.Paint.offsetShade(g, () => soft(g, body), -k * 0.3, -k * 0.2, c("#b05a58"), c(SAP));
        if (i % 3 === 0) {
          flat(g, strip([p, [p[0], p[1] + k * 2]], u => k * 0.3 * (1 - u * 0.3)), c(SAP));
          dot(g, p[0], p[1] + k * 2, k * 0.17, c(SAP));
        }
      }
      for (const side of [1, -0.7]) vein(g, curve(at(0, 0), at(side * w * 1.2, h * 0.3), at(lean * 0.7 - side * w * 0.3, h * (side > 0 ? 0.68 : 0.46))), w * 0.55, c("#b05a58"));
    }
  }

  /* ---------------------------------------------------------------- city */
  const AMBER = "#b98a42";

  function city(g, info) {
    const { S, rnd, pal } = info;
    ground(g, { ...info, split: S * 9 }, "#2a3142", "#161b28");
    const box = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const block = (x, y, w, h, up) => {
      box(x + w * 0.3, y + h * 0.25, w, h, "#10141e");
      box(x, y - up, w, h + up, "#3d465a"); box(x + w * 0.35, y - up, w * 0.65, h + up, "#222939");
      box(x, y - up, w, h * 0.55, "#535c70"); box(x + w * 0.35, y - up, w * 0.65, h * 0.55, "#333b4f");
    };
    // low sprawl under everything
    grain(g, rnd, S, 60, 22, "#4b556c");
    // districts, each on its own tilt and block size, streets and waste between
    for (const [dx, dy, R, turn, size] of [[-0.72, -0.08, 0.3, -0.22, 0.085], [-0.36, -0.4, 0.27, 0.35, 0.06], [-0.3, 0.14, 0.33, 0.08, 0.11],
      [0.14, -0.26, 0.3, -0.5, 0.07], [0.44, 0.14, 0.34, 0.2, 0.09], [0.66, -0.26, 0.24, -0.1, 0.055], [-0.55, 0.42, 0.24, 0.5, 0.065], [0.02, 0.48, 0.28, -0.3, 0.08]]) {
      g.save(); g.translate(dx * S, dy * S); g.rotate(turn);
      const cell = S * size, D = S * R;
      for (let cy = -D; cy < D; cy += cell) {
        for (let cx = -D; cx < D; cx += cell) {
          if (Math.hypot(cx, cy * 1.3) > D * (0.65 + rnd() * 0.5)) continue;
          const roll = rnd();
          if (roll < 0.12) continue;
          if (roll < 0.26) {   // a ruin: broken walls and spill
            for (let k = 0; k < 3; k++) {
              const x = cx + rnd() * cell * 0.6, y = cy + rnd() * cell * 0.6, r = cell * (0.12 + rnd() * 0.2);
              flat(g, [[x, y + r * 0.5], [x + r * 0.2, y - r * rnd()], [x + r, y - r * 0.2], [x + r * 1.2, y + r * 0.5]], k ? "#3d465a" : "#535c70");
            }
          } else {
            const wide = roll > 0.93 ? 1.9 : 1;
            block(cx, cy, cell * wide * (0.4 + rnd() * 0.42), cell * (0.35 + rnd() * 0.45), cell * rnd() * rnd() * 1.2);
          }
          if (rnd() < 0.07) { g.fillStyle = AMBER; g.fillRect(cx + cell * 0.15, cy + cell * 0.3, 2, 3); }
        }
      }
      g.restore();
    }
    // the great halls: stepped many-sided piles
    for (const [hx, hy, r] of [[-0.6, -0.3, 0.13], [-0.04, 0.02, 0.17], [0.48, -0.06, 0.11]]) {
      const cx = hx * S, cy = hy * S, k = r * S;
      flat(g, lump(rnd, cx + k * 0.35, cy + k * 0.3, k, k * 0.6, 8, 0.1), "#10141e");
      for (let i = 0; i < 4; i++) {
        const tier = lump(rnd, cx, cy - i * k * 0.19, k * (1 - i * 0.22), k * (1 - i * 0.22) * 0.55, 8, 0.1);
        flat(g, tier.map(p => [p[0], p[1] + k * 0.12]), "#2b3246");
        split(g, tier, cx - k * 0.1, "#636d83", "#3b4358");
        for (const p of tier.slice(1, 4)) box(p[0], p[1] + k * 0.04, 2, 3, AMBER);
      }
    }
    // streets split open
    for (const [sx, sy, head] of [[-0.95, 0.12, -0.15], [0.9, -0.3, 2.75], [-0.5, -0.4, 1.0], [0.1, 0.3, -0.9]]) {
      const crack = wander(rnd, sx * S, sy * S, head, S * 1.1, 26);
      flat(g, strip(crack, u => S * 0.075 * Math.sin(u * 2.9 + 0.2)), "#0d1019");
      flat(g, strip(crack, u => S * 0.042 * Math.sin(u * 2.9 + 0.2)), pal.flesh);
      for (let i = 4; i < 24; i += 6) vein(g, wander(rnd, ...crack[i], rnd() * 6.283, S * 0.18), S * 0.018, pal.flesh);
    }
    // whole quarters swallowed, roofs still standing out of the mass
    for (const [fx, fy, rx] of [[-0.44, 0.1, 0.17], [0.3, 0.26, 0.19], [0.22, -0.36, 0.11], [-0.72, -0.14, 0.09], [0.66, -0.04, 0.1]]) {
      grip(g, rnd, fx * S, fy * S, rx * S, rx * S * 0.55, pal.flesh, pal.fleshShade);
      for (let i = 0; i < 6; i++) {
        const x = (fx + (rnd() - 0.5) * rx * 1.5) * S, y = (fy + (rnd() - 0.5) * rx * 0.7) * S, w = S * (0.018 + rnd() * 0.03);
        block(x, y, w, w * 0.6, w * (0.4 + rnd()));
        soft(g, lump(rnd, x + w * 0.6, y + w * 0.65, w * 1.1, w * 0.4, 9, 0.6)); g.fillStyle = pal.flesh; g.fill();
      }
    }
  }
  function cityOver(g, info) {
    const { S, rnd, pal } = info;
    night(g, info);
    // one tower: width, height, how far its head is bent aside
    const tower = (a, wide, tall, bend = 0, slide = 0) => {
      const r = rim(info, a), at = stand(r), w = S * wide, h = S * tall, c = tone(S, r.x, r.y);
      const off = v => slide * S + bend * S * (v / h) * (v / h);
      const left = [], right = [];
      for (let i = 0; i <= 8; i++) {
        const v = h * i / 8, k = i > 5 ? 0.72 : 1;
        left.push(at(off(v) - w * k / 2, v - w * 0.6)); right.push(at(off(v) + w * k / 2, v - w * 0.6));
      }
      split(g, left.concat(right.slice().reverse()), r.x + slide * S * -r.ny, c("#465065"), c("#262d3e"));
      if (rnd() < 0.55) flat(g, strip([at(off(h), h - w), at(off(h) + bend * S * 0.1, h + S * 0.05)], () => 2), c("#465065"));
      for (let v = h * 0.12; v < h * 0.85; v += 7) {
        if (rnd() > 0.11) continue;
        const p = at(off(v) + (rnd() - 0.5) * w * 0.4, v - w * 0.6);
        g.fillStyle = AMBER; g.fillRect(p[0], p[1], 2, 3);
      }
      return at(off(h), h - w * 0.6);
    };
    // arcologies: stepped masses behind the spires
    for (const [a, wide, tall] of [[-2.35, 0.24, 0.24], [-0.85, 0.28, 0.27], [2.25, 0.18, 0.18]]) {
      const r = rim(info, a), at = stand(r), c = tone(S, r.x, r.y);
      for (let i = 0; i < 4; i++) {
        const w = S * wide * (1 - i * 0.22) / 2, v0 = S * tall * i / 4 - S * 0.04, v1 = S * tall * (i + 1) / 4;
        split(g, [at(-w, v0), at(w, v0), at(w * 0.82, v1), at(-w * 0.82, v1)], r.x, c("#3b4458"), c("#20273a"));
        for (let k = 0; k < 2; k++) if (rnd() < 0.4) { const p = at((rnd() - 0.5) * w, (v0 + v1) / 2); g.fillStyle = AMBER; g.fillRect(p[0], p[1], 3, 2); }
      }
    }
    for (let a = -3.1; a < 0.2; a += 0.085) {
      tower(a, 0.022 + rnd() * 0.035, 0.07 + rnd() * rnd() * 0.3, rnd() < 0.2 ? (rnd() - 0.5) * 0.14 : 0, (rnd() - 0.5) * 0.04);
    }
    for (const a of [0.55, 1.9, 2.55, 2.95]) tower(a, 0.035, 0.08 + rnd() * 0.12, (rnd() - 0.5) * 0.08);
    // pairs bent into each other, knotted where they meet
    for (const [a, tall] of [[-1.95, 0.37], [-0.4, 0.34]]) {
      const head = tower(a, 0.048, tall, 0.085, -0.085);
      tower(a, 0.038, tall * 0.96, -0.08, 0.08);
      const c = tone(S, ...head);
      vein(g, curve(head, [head[0] + S * 0.06, head[1] + S * 0.09], [head[0] - S * 0.01, head[1] + S * 0.2]), S * 0.02, c(pal.wet));
      for (let i = 0; i < 4; i++) {
        const k = S * (0.014 + rnd() * 0.018);
        split(g, lump(rnd, head[0] + (rnd() - 0.5) * S * 0.04, head[1] + (rnd() - 0.5) * S * 0.04, k, k), head[0], c(pal.wet), c(pal.flesh));
      }
    }
    // the flesh takes the feet of the spires
    for (const a of [-2.75, -1.95, -1.3, -0.4, 0.05]) {
      const p = stand(rim(info, a))(0, S * 0.02), c = tone(S, ...p);
      grip(g, rnd, p[0], p[1], S * 0.07, S * 0.045, c(pal.flesh), c(pal.fleshShade));
    }
  }

  /* ---------------------------------------------------------------- hive */
  const hex = (x, y, r) => Array.from({ length: 6 }, (_, i) => [x + Math.cos(i * 1.047) * r, y + Math.sin(i * 1.047) * r * 0.86]);

  function eggs(g, rnd, x, y, spread, n, r, shade = col => col) {
    for (let i = 0; i < n; i++) {
      const a = rnd() * 6.283, d = Math.sqrt(rnd()) * spread, ex = x + Math.cos(a) * d, ey = y + Math.sin(a) * d * 0.7;
      const k = r * (0.6 + rnd() * 0.6);
      split(g, lump(rnd, ex, ey, k * 0.8, k, 10, 0.08), ex - k * 0.1, shade("#aa9d78"), shade("#6c6249"));
    }
  }

  function hive(g, info) {
    const { S, rnd, pal } = info;
    ground(g, { ...info, split: S * 9 }, "#7a5c27", "#4c3a1c");
    // old resin poured in slow tongues
    for (let i = 0; i < 22; i++) {
      const k = S * (0.06 + rnd() * rnd() * 0.22);
      soft(g, lump(rnd, (rnd() - 0.5) * S * 1.8, (rnd() - 0.5) * S * 1.2, k, k * 0.45, 13, 0.7));
      g.fillStyle = i % 2 ? "#8a6a2c" : "#66491f"; g.fill();
    }
    grain(g, rnd, S, 46, 14, "#b0904a");
    // combs built at different times: each its own cell size, ragged, with gaps
    for (const [px, py, R, size] of [[-0.66, -0.2, 0.3, 0.06], [-0.22, -0.34, 0.24, 0.04], [-0.42, 0.24, 0.34, 0.085], [0.06, 0.02, 0.26, 0.052],
      [0.36, -0.2, 0.32, 0.07], [0.62, 0.18, 0.28, 0.045], [0.1, 0.42, 0.25, 0.062], [-0.8, 0.22, 0.18, 0.036], [0.7, -0.36, 0.18, 0.035]]) {
      const r = S * size, D = S * R;
      for (let i = 0, cx = -D; cx < D; i++, cx += r * 1.5) {
        for (let cy = -D + (i % 2) * r * 0.86; cy < D; cy += r * 1.72) {
          if (Math.hypot(cx, cy * 1.3) > D * (0.65 + rnd() * 0.45)) continue;
          const x = px * S + cx, y = py * S + cy, deep = rnd();
          if (deep < 0.08) continue;
          flat(g, hex(x, y, r * 1.04), "#9a7733");
          const cell = hex(x, y, r * 0.8);
          flat(g, cell, deep < 0.25 ? "#5d4520" : "#33260f");
          // the far wall of each cell catches the light
          flat(g, cell.slice(0, 2).concat([[x + r * 0.1, y + r * 0.3], [x + r * 0.45, y - r * 0.2]]), "#a27f37");
          if (deep > 0.88) split(g, hex(x, y, r * 0.84), x, "#b0904a", "#70592a");   // capped
        }
      }
    }
    // the royal sacs: long ribbed swellings of wax
    for (const [sx, sy, r, turn] of [[-0.5, -0.04, 0.13, 0.4], [0.26, -0.38, 0.09, -0.5], [0.4, 0.14, 0.11, -0.25]]) {
      const k = r * S, body = lump(rnd, 0, 0, k * 0.55, k, 12, 0.15);
      g.save(); g.translate(sx * S, sy * S); g.rotate(turn);
      soft(g, body.map(p => [p[0] + k * 0.18, p[1] + k * 0.14])); g.fillStyle = "#261d0f"; g.fill();
      window.Paint.offsetShade(g, () => soft(g, body), -k * 0.3, -k * 0.1, "#b89a54", "#70592a");
      for (let i = -2; i <= 2; i++) flat(g, strip(curve([-k * 0.45, i * k * 0.3], [0, i * k * 0.3 + k * 0.18], [k * 0.45, i * k * 0.3]), u => Math.max(1.5, k * 0.07 * Math.sin(u * 3.14))), "#5d4520");
      g.restore();
      grip(g, rnd, sx * S, sy * S + k * 0.9, k * 0.75, k * 0.4, pal.flesh, pal.fleshShade);
    }
    // cells burst, and the flesh grown over them
    for (const [bx, by, br] of [[-0.66, 0.08, 0.14], [0.6, -0.36, 0.16], [0.14, 0.5, 0.12], [-0.3, -0.46, 0.09]]) {
      const cx = bx * S, cy = by * S, k = br * S;
      for (let i = 0; i < 6; i++) vein(g, wander(rnd, cx, cy, i * 1.05 + rnd(), k * (1.5 + rnd())), k * 0.16, pal.flesh);
      grip(g, rnd, cx, cy, k * 1.2, k * 0.8, pal.flesh, pal.fleshShade);
      flat(g, lump(rnd, cx, cy, k * 0.8, k * 0.55, 18, 0.7), "#1d120e");
      for (let i = 0; i < 7; i++) {
        const q = k * (0.18 + rnd() * 0.22), qx = cx + (rnd() - 0.5) * k * 1.1, qy = cy + (rnd() - 0.5) * k * 0.8;
        split(g, lump(rnd, qx, qy, q, q * 0.8), qx, pal.wet, pal.fleshShade);
      }
    }
    for (const [ex, ey, n] of [[-0.62, -0.34, 34], [0.42, 0.34, 40], [0.78, -0.06, 18], [-0.34, 0.34, 24]]) eggs(g, rnd, ex * S, ey * S, S * 0.14, n, S * 0.024);
  }
  function hiveOver(g, info) {
    const { S, rnd, pal } = info;
    night(g, info);
    // comb built out past the rim, the flesh clutching its root
    for (const [a, n, size] of [[-2.7, 9, 0.052], [-1.75, 5, 0.032], [-0.6, 11, 0.046], [0.5, 4, 0.06], [2.5, 7, 0.038]]) {
      const root = rim(info, a), at = stand(root), r = S * size, c = tone(S, root.x, root.y);
      for (let i = 0; i < n; i++) {
        const p = at((i % 3 - 1) * r * 1.6 + (rnd() - 0.5) * r, Math.floor(i / 3) * r * 1.4 + (i % 2) * r * 0.5);
        split(g, hex(p[0], p[1], r), p[0], c("#8a6a2c"), c("#4c3a1c"));
        flat(g, hex(p[0], p[1], r * 0.62), c("#2c2110"));
      }
      const foot = at(0, 0);
      grip(g, rnd, foot[0], foot[1], r * 1.8, r, c(pal.flesh), c(pal.fleshShade));
    }
    for (const a of [-2.3, -0.15, 1.2]) { const p = stand(rim(info, a))(0, S * 0.04); eggs(g, rnd, p[0], p[1], S * 0.08, 16, S * 0.022, tone(S, ...p)); }
    // the swarm: streams of bodies round the world
    for (const [rx, ry, tilt, from, to, n] of [[1.2, 0.56, -0.3, 2.6, 6.5, 420], [1.08, 0.82, 0.25, -0.4, 2.4, 260], [1.3, 0.7, 0.1, 3.4, 5.2, 220]]) {
      for (let i = 0; i < n; i++) {
        const u = rnd(), t = from + (to - from) * u, spread = 1 + (rnd() - 0.5) * (0.08 + 0.22 * u);
        const px = Math.cos(t) * S * rx * spread, py = Math.sin(t) * S * ry * spread;
        const x = px * Math.cos(tilt) - py * Math.sin(tilt), y = px * Math.sin(tilt) + py * Math.cos(tilt);
        const k = 2 + rnd() * rnd() * 3;
        g.fillStyle = x < 0 ? "#a5843c" : "#71592b";
        g.fillRect(x, y, k, k * 0.65);
      }
    }
  }

  /* ---------------------------------------------------------------- reef */
  const CORAL = ["#8a4f4c", "#532f33"], VIOLET = ["#5d4a70", "#372c47"], DUSK = ["#72546c", "#453344"];

  // a fan of forking branches from `p`, opening round `head`
  function fan(g, rnd, p, head, len, cols) {
    const branch = (x, y, a, l, w, depth) => {
      const tip = [x + Math.cos(a) * l, y + Math.sin(a) * l];
      split(g, strip(curve([x, y], [x + Math.cos(a - 0.25) * l * 0.5, y + Math.sin(a - 0.25) * l * 0.5], tip, 8), u => Math.max(1.5, w * (1 - u * 0.35))), x, ...cols);
      if (!depth) return;
      for (const s of [-1, 1]) branch(tip[0], tip[1], a + s * (0.3 + rnd() * 0.25), l * 0.76, w * 0.66, depth - 1);
    };
    for (const s of [-0.5, 0.05, 0.55]) branch(p[0], p[1], head + s, len * 0.4, len * 0.09, 2);
  }
  // a stalk from `p` along `head`, bearing a domed cap
  function cap(g, p, head, len, wide, cols) {
    const c = Math.cos(head), s = Math.sin(head);
    const at = (u, v) => [p[0] - s * u + c * v, p[1] + c * u + s * v];
    split(g, strip(curve(at(0, 0), at(wide * 0.2, len * 0.5), at(0, len), 10), u => wide * (0.32 - u * 0.12)), p[0], "#8c7f86", "#564d58");
    const dome = Array.from({ length: 13 }, (_, i) => { const a = i / 12 * 3.1416; return at(Math.cos(a) * wide, len + Math.sin(a) * wide * 0.7); });
    split(g, dome, at(0, len)[0], ...cols);
    flat(g, strip([at(-wide * 0.92, len), at(wide * 0.92, len)], () => Math.max(1.5, wide * 0.12)), "#231c2c");
  }
  // a bunch of open tubes
  function tubes(g, rnd, p, head, len, cols) {
    for (let i = 0; i < 5; i++) {
      const a = head + (i - 2) * 0.22 + (rnd() - 0.5) * 0.2, l = len * (0.45 + rnd() * 0.55), w = len * 0.14;
      const tip = [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
      split(g, strip(curve(p, [p[0] + Math.cos(head) * l * 0.5, p[1] + Math.sin(head) * l * 0.5], tip, 10), u => w * (0.8 + u * 0.4)), tip[0], ...cols);
      const nx = -Math.sin(a) * w * 0.6, ny = Math.cos(a) * w * 0.6, hx = Math.cos(a) * w * 0.3, hy = Math.sin(a) * w * 0.3;
      flat(g, [[tip[0] + nx, tip[1] + ny], [tip[0] + hx, tip[1] + hy], [tip[0] - nx, tip[1] - ny], [tip[0] - hx, tip[1] - hy]], "#1b1522");
    }
  }
  // flesh polyps: a clump of swollen knobs with fine tendrils
  function polyps(g, rnd, pal, x, y, r) {
    for (let i = 0; i < 9; i++) vein(g, wander(rnd, x, y, i * 0.7, r * (1.8 + rnd()), 9), r * 0.2, pal.flesh);
    for (let i = 0; i < 8; i++) {
      const k = r * (0.28 + rnd() * 0.3), px = x + (rnd() - 0.5) * r * 1.6, py = y + (rnd() - 0.5) * r;
      split(g, lump(rnd, px, py, k, k * 0.9), px, pal.wet, pal.fleshShade);
    }
  }

  function reef(g, info) {
    const { S, rnd, pal } = info;
    ground(g, { ...info, split: S * 9 }, "#3a2e48", "#211b2d");
    // folded coral crust
    for (let i = 0; i < 70; i++) {
      const fold = wander(rnd, (rnd() - 0.5) * S * 2, (rnd() - 0.5) * S * 1.3, rnd() * 6.283, S * (0.12 + rnd() * 0.22));
      split(g, strip(fold, () => S * 0.028), S * 9, ...(i % 3 ? VIOLET : CORAL));
    }
    for (const [fx, fy, l] of [[-0.62, 0.02, 0.4], [-0.1, 0.34, 0.46], [0.1, -0.18, 0.34]]) fan(g, rnd, [fx * S, fy * S], -1.6, l * S, CORAL);
    for (const [fx, fy, w] of [[-0.4, -0.2, 0.15], [-0.68, 0.26, 0.11], [0.36, 0.3, 0.13], [0.3, -0.3, 0.09]]) cap(g, [fx * S, fy * S], -1.57, S * w * 0.9, S * w, DUSK);
    for (const [fx, fy] of [[-0.3, 0.14], [0.52, -0.04], [0.02, -0.34]]) tubes(g, rnd, [fx * S, fy * S], -1.7, S * 0.2, VIOLET);
    // one great brain coral, the flesh swallowing its foot
    split(g, lump(rnd, -S * 0.16, S * 0.02, S * 0.26, S * 0.2, 18, 0.16), -S * 0.2, ...DUSK);
    for (let i = 0; i < 9; i++) flat(g, strip(wander(rnd, -S * (0.32 - rnd() * 0.26), S * (i * 0.038 - 0.15), rnd() - 0.5, S * 0.17, 9), () => S * 0.012), "#2c2130");
    grip(g, rnd, -S * 0.06, S * 0.2, S * 0.17, S * 0.08, pal.flesh, pal.fleshShade);
    for (const [fx, fy, r] of [[0.28, 0.08, 0.12], [-0.52, -0.3, 0.08], [0.08, 0.5, 0.08]]) polyps(g, rnd, pal, fx * S, fy * S, r * S);
    grain(g, rnd, S, 40, 16, "#86687c");
  }
  function reefOver(g, info) {
    const { S, rnd, pal } = info;
    night(g, info);
    const root = a => { const r = rim(info, a), p = [r.x - r.nx * S * 0.04, r.y - r.ny * S * 0.04]; return { p, head: Math.atan2(r.ny, r.nx), c: tone(S, r.x, r.y) }; };
    for (const [a, l, cols] of [[-2.75, 0.4, CORAL], [-1.75, 0.46, VIOLET], [-0.3, 0.36, CORAL], [2.5, 0.3, DUSK]]) { const r = root(a); fan(g, rnd, r.p, r.head, l * S, cols.map(r.c)); }
    for (const [a, l, w, cols] of [[-2.3, 0.22, 0.17, DUSK], [-2.05, 0.12, 0.1, CORAL], [-1.15, 0.26, 0.14, CORAL], [1.1, 0.14, 0.11, DUSK]]) { const r = root(a); cap(g, r.p, r.head, l * S, w * S, cols.map(r.c)); }
    for (const [a, l, cols] of [[-1.45, 0.3, CORAL], [-0.75, 0.32, VIOLET], [2.95, 0.26, VIOLET], [0.6, 0.22, CORAL]]) { const r = root(a); tubes(g, rnd, r.p, r.head, l * S, cols.map(r.c)); }
    for (const a of [-0.95, -2.55, 1.9]) {
      const r = root(a), c = r.c;
      grip(g, rnd, r.p[0], r.p[1], S * 0.11, S * 0.06, c(pal.flesh), c(pal.fleshShade));
      polyps(g, rnd, { flesh: c(pal.flesh), fleshShade: c(pal.fleshShade), wet: c(pal.wet) }, r.p[0], r.p[1], S * 0.07);
    }
  }

  /* ---------------------------------------------------------------- beast */
  const BONE = ["#9a8e76", "#5c5345"], HIDE = ["#51443a", "#2c2523"];

  // a limb curled round on itself, ending in claws
  function limb(g, x, y, r, from, turn, cols, at, claw = cols[0]) {
    const pts = Array.from({ length: 30 }, (_, i) => {
      const u = i / 29, a = from + turn * u * 4.6, d = r * (1 - u * 0.62);
      return [x + Math.cos(a) * d, y + Math.sin(a) * d];
    });
    split(g, strip(pts, u => r * 0.42 * (1 - u * 0.72)), at, ...cols);
    for (const i of [8, 17]) dot(g, pts[i][0], pts[i][1], r * 0.14 * (1 - i / 40), cols[0]);
    const end = pts[29], prev = pts[27], h = Math.atan2(end[1] - prev[1], end[0] - prev[0]);
    for (const s of [-0.6, 0, 0.6]) flat(g, strip(curve(end, [end[0] + Math.cos(h + s) * r * 0.2, end[1] + Math.sin(h + s) * r * 0.2], [end[0] + Math.cos(h + s + turn * 0.8) * r * 0.34, end[1] + Math.sin(h + s + turn * 0.8) * r * 0.34], 8), u => Math.max(1.5, r * 0.08 * (1 - u))), claw);
  }
  // a seam through the hide: gaping, flesh inside, stitched across, some stitches given way
  function seam(g, rnd, pal, pts, w) {
    flat(g, strip(pts, u => w * Math.sin(u * 3.1) + 2), "#140d10");
    flat(g, strip(pts, u => w * 0.62 * Math.sin(u * 3.1)), pal.flesh);
    for (let i = 2; i < pts.length - 2; i += 2) {
      const p = pts[i], q = pts[i + 1], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const nx = -(q[1] - p[1]) / d * w, ny = (q[0] - p[0]) / d * w;
      const broke = rnd() < 0.3;
      for (const [a, b] of broke ? [[-1, -0.35], [0.4, 1]] : [[-1, 1]]) flat(g, strip([[p[0] + nx * a, p[1] + ny * a], [p[0] + nx * b, p[1] + ny * b]], () => Math.max(2, w * 0.16)), "#b1a58c");
      if (broke) vein(g, wander(rnd, p[0], p[1], Math.atan2(ny, nx), w * 2.4, 8), w * 0.3, pal.wet);
    }
  }
  const SPINE = [[-0.86, 0.02], [-0.1, -0.46], [0.86, -0.3]];

  function beast(g, info) {
    const { S, rnd, pal } = info;
    ground(g, { ...info, split: S * 9 }, ...HIDE);
    // creases in the hide
    for (let i = 0; i < 60; i++) {
      const crease = wander(rnd, (rnd() - 0.5) * S * 2, (rnd() - 0.5) * S * 1.3, 0.4 + rnd() * 0.3, S * (0.1 + rnd() * 0.2));
      flat(g, strip(crease, u => S * 0.014 * Math.sin(u * 3.14) + 1), "#3b3130");
    }
    const spine = curve(...SPINE.map(p => [p[0] * S, p[1] * S]), 40);
    // ribs hung from the spine, the hollow between them dark
    flat(g, spine.slice(6, 33).concat([[S * 0.5, S * 0.24], [S * 0.05, S * 0.36], [-S * 0.46, S * 0.26]]), "#1c1416");
    for (let i = 7; i < 33; i += 4) {
      const p = spine[i], len = S * (0.34 + 0.26 * Math.sin((i - 5) / 30 * 3.14));
      const rib = curve(p, [p[0] - len * 0.62, p[1] + len * 0.42], [p[0] - len * 0.1, p[1] + len], 24);
      split(g, strip(rib, u => S * 0.06 * (1 - u * 0.75)), p[0] - len * 0.3, ...BONE);
    }
    for (let i = 1; i < 40; i += 2) {
      const p = spine[i], k = S * 0.045 * (0.6 + Math.sin(i / 40 * 3.14) * 0.5);
      split(g, lump(rnd, p[0], p[1], k, k * 0.9, 8, 0.2), p[0], ...BONE);
    }
    limb(g, -S * 0.62, S * 0.2, S * 0.24, -2.4, -1, BONE, -S * 0.62);
    limb(g, S * 0.62, S * 0.08, S * 0.22, -0.6, 1, BONE, S * 0.62);
    seam(g, rnd, pal, curve([-S * 0.52, -S * 0.26], [-S * 0.3, S * 0.14], [S * 0.04, S * 0.56], 24), S * 0.052);
    seam(g, rnd, pal, curve([S * 0.3, -S * 0.56], [S * 0.34, -S * 0.04], [S * 0.86, S * 0.3], 24), S * 0.045);
    // flesh swallowing the ends of the spine and one rib; warts and pores over the hide
    for (const [i, k] of [[1, 0.14], [23, 0.09], [38, 0.12]]) grip(g, rnd, spine[i][0], spine[i][1] + (i === 23 ? S * 0.4 : 0), k * S, k * S * 0.55, pal.flesh, pal.fleshShade);
    for (let i = 0; i < 70; i++) {
      const wx = (rnd() - 0.5) * S * 1.9, k = S * (0.008 + rnd() * rnd() * 0.03);
      split(g, lump(rnd, wx, (rnd() - 0.5) * S * 1.2, k, k * 0.75, 8, 0.3), wx, "#685848", "#342c28");
    }
    grain(g, rnd, S, 50, 18, "#7d6c57");
  }
  function beastOver(g, info) {
    const { S, rnd, pal } = info;
    night(g, info);
    // the spine ridge standing off the back, some spines snapped short
    for (let i = 0; i < 14; i++) {
      const a = -2.75 + i * 0.17, r = rim(info, a), at = stand(r), h = S * (0.08 + 0.2 * Math.sin((i + 0.5) / 14 * 3.14)) * (i % 5 === 3 ? 0.4 : 0.8 + rnd() * 0.4), w = S * (0.03 + rnd() * 0.022);
      split(g, [at(-w, -w), at(-w * 0.5, h * 0.55), at(w * 1.3, h), at(w * 0.7, h * 0.35), at(w, -w)], at(0, 0)[0], ...BONE.map(tone(S, r.x, r.y)));
    }
    for (const a of [-2.55, -1.9, -1.05]) {
      const r = rim(info, a), p = stand(r)(0, -S * 0.01), c = tone(S, r.x, r.y);
      grip(g, rnd, p[0], p[1], S * 0.09, S * 0.045, c(pal.flesh), c(pal.fleshShade));
    }
    // curled limbs and the tail hanging off the body
    for (const [a, r, turn] of [[2.75, 0.2, -1], [0.95, 0.19, 1]]) {
      const e = rim(info, a), cx = e.x + e.nx * S * r * 0.6, cy = e.y + e.ny * S * r * 0.6;
      const c = tone(S, e.x, e.y);
      limb(g, cx, cy, S * r, Math.atan2(-e.ny, -e.nx), turn, ["#68584a", "#3b3230"].map(c), cx, c(BONE[0]));
      grip(g, rnd, e.x, e.y, S * 0.1, S * 0.06, c(pal.flesh), c(pal.fleshShade));
    }
    // rib ends broken out through the underside
    for (let i = 0; i < 5; i++) {
      const r = rim(info, 1.3 + i * 0.22), at = stand(r), h = S * (0.2 - i * 0.02);
      split(g, strip(curve(at(0, -S * 0.05), at(-h * 0.1, h * 0.8), at(h * 0.6, h), 14), u => S * 0.045 * (1 - u * 0.85)), at(0, 0)[0], ...BONE.map(tone(S, r.x, r.y)));
    }
    for (const a of [-2.9, 0.1, 2.2]) {
      const e = rim(info, a);
      for (let i = 0; i < 5; i++) {
        const k = S * (0.02 + rnd() * 0.035);
        split(g, lump(rnd, e.x + (rnd() - 0.5) * S * 0.09, e.y + (rnd() - 0.5) * S * 0.09, k, k), e.x, ...[pal.wet, pal.flesh].map(tone(S, e.x, e.y)));
      }
    }
  }

  /* ---------------------------------------------------------------- ice */
  // a frozen grazer in profile, facing `dir`
  function grazer(g, rnd, x, y, L, dir, col) {
    const at = (u, v) => [x + u * L * dir, y + v * L];
    flat(g, lump(rnd, x, y, L * 0.46, L * 0.26, 16, 0.14), col);
    flat(g, lump(rnd, ...at(0.14, -0.14), L * 0.24, L * 0.2, 12, 0.12), col);
    flat(g, strip(curve(at(0.3, -0.08), at(0.55, -0.1), at(0.66, 0.16), 10), u => L * (0.24 - u * 0.12)), col);
    flat(g, lump(rnd, ...at(0.68, 0.19), L * 0.13, L * 0.1, 10, 0.1), col);
    flat(g, strip(curve(at(0.66, 0.1), at(0.95, 0.12), at(0.92, -0.18), 10), u => Math.max(1.5, L * 0.06 * (1 - u))), col);
    for (const [u, k] of [[-0.32, -0.08], [-0.18, 0.05], [0.18, -0.06], [0.3, 0.09]]) flat(g, strip([at(u, 0.1), at(u + k, 0.3), at(u + k * 0.6, 0.5)], w => L * (0.11 - w * 0.06)), col);
  }

  function ice(g, info) {
    const { S, rnd, pal } = info;
    ground(g, { ...info, split: S * 9 }, "#70879b", "#40526a");
    // herds held inside, the deeper ones fainter
    for (const [hx, hy, n, size, col] of [[-0.5, -0.38, 4, 0.2, "#4b5d74"], [0.3, 0.34, 4, 0.19, "#4b5d74"], [-0.42, 0.12, 3, 0.34, "#232e44"], [0.3, -0.24, 3, 0.3, "#232e44"]]) {
      for (let i = 0; i < n; i++) grazer(g, rnd, S * (hx + (i - (n - 1) / 2) * size * 1.15 + (rnd() - 0.5) * 0.06), S * (hy + (rnd() - 0.5) * 0.1), S * size * (0.8 + rnd() * 0.35), hx < 0 ? 1 : -1, col);
    }
    // shelves: stepped slabs with a pale lip
    for (const [y, from, to] of [[-0.56, -0.9, 0.5], [-0.04, 0.05, 1.1], [0.5, -0.8, 0.7], [-0.18, -1.1, -0.66]]) {
      const lip = Array.from({ length: 9 }, (_, i) => [S * (from + (to - from) * i / 8), S * (y + (rnd() - 0.5) * 0.08)]);
      split(g, lip.concat(lip.slice().reverse().map(p => [p[0] - S * 0.03, p[1] + S * (0.05 + rnd() * 0.07)])), S * 9, "#a9bdc9", "#647a90");
    }
    // flesh cracking it from within
    for (const [bx, by] of [[0.02, 0.06], [0.5, 0.14], [-0.2, -0.46]]) {
      for (let i = 0; i < 6; i++) {
        const crack = wander(rnd, bx * S, by * S, i * 1.05 + rnd() * 0.6, S * (0.24 + rnd() * 0.36), 9);
        flat(g, strip(crack, u => Math.max(2, S * 0.05 * (1 - u))), "#1f2638");
        vein(g, crack, S * 0.028, pal.wet);
      }
      for (let i = 0; i < 5; i++) {
        const k = S * (0.025 + rnd() * 0.035), px = bx * S + (rnd() - 0.5) * S * 0.1, py = by * S + (rnd() - 0.5) * S * 0.08;
        split(g, lump(rnd, px, py, k, k * 0.85), px, pal.wet, pal.flesh);
      }
      grip(g, rnd, bx * S, by * S, S * 0.085, S * 0.055, pal.flesh, pal.fleshShade);
    }
    // one giant of the herd, half thawed into the flesh
    grazer(g, rnd, -S * 0.12, S * 0.38, S * 0.42, 1, "#1d2539");
    grip(g, rnd, S * 0.06, S * 0.52, S * 0.14, S * 0.06, pal.flesh, pal.fleshShade);
    grain(g, rnd, S, 50, 16, "#b9ccd6");
  }
  function iceOver(g, info) {
    const { S, rnd, pal } = info;
    night(g, info);
    for (const [a, tall] of [[-2.8, 0.3], [-2.1, 0.22], [-1.55, 0.36], [-0.8, 0.28], [-0.15, 0.34], [0.9, 0.2], [1.8, 0.34], [2.95, 0.26]]) {
      const r = rim(info, a), at = stand(r), shade = tone(S, r.x, r.y);
      for (const [u, k, lean] of [[0, 1, 0.1], [-0.11, 0.55, -0.35], [0.12, 0.65, 0.4]]) {
        const h = S * tall * k * (0.85 + rnd() * 0.3), w = S * 0.065 * (0.5 + k * 0.5), c = S * u;
        const tip = at(c + lean * h * 0.6, h);
        split(g, [at(c - w, -w), tip, at(c + w, -w)], tip[0], shade("#9db3c2"), shade("#566c84"));
      }
      if (rnd() < 0.6) { const p = at(0, 0); grip(g, rnd, p[0], p[1], S * 0.085, S * 0.045, shade(pal.flesh), shade(pal.fleshShade)); }
    }
  }

  /* ---------------------------------------------------------------- garden */
  const PETAL = ["#a8707e", "#6b4653"], LEAF = ["#5f7350", "#374530"];

  function leaf(g, x, y, a, len, at, cols = LEAF) {
    const c = Math.cos(a), s = Math.sin(a);
    const pt = (u, v) => [x + c * u * len - s * v * len, y + s * u * len + c * v * len];
    split(g, [pt(0, 0), pt(0.3, 0.22), pt(0.65, 0.2), pt(1, 0), pt(0.65, -0.2), pt(0.3, -0.22)], at, ...cols);
  }
  // a blossom of `n` petals; a turned one is wet flesh, sagging and dripping
  function blossom(g, rnd, pal, x, y, r, n, turned, shade = col => col) {
    const cols = (turned ? [pal.wet, pal.fleshShade] : PETAL).map(shade), spin = rnd() * 6.283;
    for (let i = 0; i < n; i++) {
      const a = spin + i / n * 6.283, c = Math.cos(a), s = Math.sin(a) * 0.82;
      const pt = (u, v) => [x + (c * u - s * v) * r, y + (s * u + c * v) * r];
      split(g, [pt(0.1, 0.05), pt(0.45, 0.36), pt(0.86, 0.32), pt(1, 0.08), pt(0.88, -0.02), pt(1, -0.14), pt(0.8, -0.34), pt(0.42, -0.34), pt(0.1, -0.05)], pt(0.55, 0)[0], ...cols);
    }
    for (let i = 0; i < 16; i++) {
      const a = rnd() * 6.283, d = Math.sqrt(rnd()) * r * 0.3, k = r * (0.04 + rnd() * 0.05);
      dot(g, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.82, k, shade(turned ? pal.flesh : "#b09a5c"));
    }
    if (!turned) return;
    for (let i = 0; i < 4; i++) {
      const dx = (rnd() - 0.5) * r * 1.3, len = r * (0.35 + rnd() * 0.7);
      vein(g, curve([x + dx, y + r * 0.2], [x + dx, y + len * 0.6], [x + dx, y + r * 0.2 + len], 8), r * 0.16, shade(pal.wet));
      dot(g, x + dx, y + r * 0.2 + len, r * 0.055, shade(pal.wet));
    }
  }

  function garden(g, info) {
    const { S, rnd, pal } = info;
    ground(g, { ...info, split: S * 9 }, "#46563d", "#27321f");
    for (let i = 0; i < 520; i++) {
      const gx = (rnd() - 0.5) * S * 2.1, gy = (rnd() - 0.5) * S * 1.4, h = S * (0.04 + rnd() * 0.06);
      if (Math.sin(gx / S * 7) + Math.sin(gy / S * 11 + gx / S * 4) < -0.6) continue; // bald patches
      flat(g, [[gx - h * 0.12, gy], [gx + (rnd() - 0.5) * h * 0.7, gy - h], [gx + h * 0.12, gy]], i % 3 ? "#5c6e4c" : "#6d7a52");
    }
    for (let i = 0; i < 9; i++) {
      const vine = wander(rnd, (rnd() - 0.5) * S * 1.8, (rnd() - 0.5) * S, rnd() * 6.283, S * (0.6 + rnd() * 0.5), 22);
      split(g, strip(vine, u => S * 0.026 * (1 - u * 0.6)), S * 9, ...LEAF);
      for (let j = 3; j < 22; j += 3) leaf(g, ...vine[j], rnd() * 6.283, S * (0.07 + rnd() * 0.05), vine[j][0]);
    }
    for (let i = 0; i < 46; i++) {
      const bx = (rnd() - 0.5) * S * 1.9, by = (rnd() - 0.5) * S * 1.2;
      blossom(g, rnd, pal, bx, by, S * (0.022 + rnd() * 0.025), 5, rnd() < 0.3);
    }
    for (const [bx, by, r, turned] of [[-0.55, 0.22, 0.2, 0], [-0.04, -0.16, 0.23, 1], [0.5, -0.32, 0.17, 0], [0.04, 0.38, 0.14, 1], [-0.42, -0.02, 0.11, 0]]) {
      if (turned) for (let i = 0; i < 6; i++) vein(g, wander(rnd, bx * S, by * S, i * 1.05 + rnd(), S * r * 2), S * 0.025, pal.flesh);
      blossom(g, rnd, pal, bx * S, by * S, r * S, 7, turned);
      if (turned) grip(g, rnd, bx * S, (by + r * 0.75) * S, r * S * 0.7, r * S * 0.35, pal.flesh, pal.fleshShade);
    }
    grain(g, rnd, S, 44, 14, "#a3a06a");
  }
  function gardenOver(g, info) {
    const { S, rnd, pal } = info;
    night(g, info);
    // giant seed heads on bare stalks
    for (const [a, tall, r] of [[-2.5, 0.3, 0.13], [-1.75, 0.34, 0.1], [-0.55, 0.26, 0.14], [2.6, 0.24, 0.09]]) {
      const root = rim(info, a), at = stand(root), c = tone(S, root.x, root.y), head = at((rnd() - 0.5) * S * 0.12, S * tall), R = S * r;
      split(g, strip(curve(at(0, -S * 0.04), at(S * 0.08, S * tall * 0.5), head, 16), u => S * 0.028 * (1 - u * 0.5)), head[0], ...LEAF.map(c));
      for (let i = 0; i < 46; i++) {
        const t = i / 46 * 6.283 + rnd() * 0.1, d = R * (0.65 + rnd() * 0.35);
        const p = [head[0] + Math.cos(t) * d, head[1] + Math.sin(t) * d], col = c(p[0] < head[0] ? "#a9ad8e" : "#6f735f");
        flat(g, strip([head, p], () => 1.5), col);
        dot(g, p[0], p[1], 2 + rnd() * 2.5, col);
      }
      split(g, lump(rnd, head[0], head[1], R * 0.26, R * 0.26), head[0], c("#8a7f55"), c("#544c34"));
      const foot = at(0, 0);
      grip(g, rnd, foot[0], foot[1], R * 0.6, R * 0.35, c(pal.flesh), c(pal.fleshShade));
      // seeds drifting off
      for (let i = 0; i < 10; i++) dot(g, head[0] + R * (1 + rnd()), head[1] + (rnd() - 0.6) * R * 1.4, 1.5 + rnd() * 2, "#6f735f");
    }
    for (const [a, r, turned] of [[-2.95, 0.12, 0], [-2.1, 0.16, 1], [-1.2, 0.14, 0], [-0.15, 0.13, 1], [1.2, 0.1, 0], [2.2, 0.12, 1]]) {
      const e = rim(info, a), at = stand(e), p = at(0, S * r * 0.9), c = tone(S, e.x, e.y), green = LEAF.map(c);
      split(g, strip(curve(at(0, -S * 0.04), at(S * 0.05, S * r * 0.5), p, 10), () => S * 0.03), p[0], ...green);
      leaf(g, ...at(0, S * 0.03), Math.atan2(e.ny, e.nx) + 0.9, S * 0.16, p[0], green);
      blossom(g, rnd, pal, p[0], p[1], r * S, 7, turned, c);
    }
    // vines trailing off into space
    for (const a of [0.2, 0.75, 1.75, 2.9]) {
      const e = rim(info, a), vine = wander(rnd, e.x, e.y, Math.atan2(e.ny, e.nx), S * 0.34, 14), green = LEAF.map(tone(S, e.x, e.y));
      split(g, strip(vine, u => Math.max(1.5, S * 0.02 * (1 - u))), e.x, ...green);
      for (let j = 3; j < 14; j += 3) leaf(g, ...vine[j], rnd() * 6.283, S * 0.07, e.x, green);
    }
  }

  window.NephLife = { ocean, forest, city, hive, reef, beast, ice, garden,
    over: { ocean: oceanOver, forest: forestOver, city: cityOver, hive: hiveOver, reef: reefOver, beast: beastOver, ice: iceOver, garden: gardenOver } };
})();

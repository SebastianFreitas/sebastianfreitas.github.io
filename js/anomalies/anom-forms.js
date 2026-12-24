/* anomalies: the form family. kit.forms.plan rolls one long or uneven outline
   (veil, edge, ribbon, patch, scatter) and paint(g) lays it down as a soft
   white field: PASSES fills, each inside the last and ending sooner toward the
   tip, so a rising threshold creeps out from the root. The passes go into a
   small canvas that is stretched back up, which keeps them cheap and soft.
   Lengths are CSS px. */
(function () {
  "use strict";

  const A = window.Anomalies;
  const PASSES = 32;   /* one step of the field is 1 / PASSES */
  const RES = 1 / 4;   /* field px per CSS px */
  const buf = document.createElement("canvas");
  const TAU = Math.PI * 2;

  const roll = (R, a, b) => a + (b - a) * R();
  const count = (R, a, b) => a + Math.floor(R() * (b - a + 1));

  /* a form is { loops(f, hidden), py? }: the closed outlines of the pass at depth
     f (0 the rim, 1 the core). hidden(x, y) is true where a point lands off
     screen: a root that shows is pulled in as f rises, so it has a soft end */

  function veil(R, W, H) {
    const wide = roll(R, 0.25, 0.7) * W, long = roll(R, 0.3, 0.8) * H;
    const top = R() < 0.5 ? -roll(R, 30, 90) : roll(R, 0, 0.25) * H;
    const cx = roll(R, 0.15, 0.85) * W, lean = Math.tan(roll(R, -20, 20) * Math.PI / 180);
    const flare = roll(R, 0, 0.12);
    const side = [0, 1].map(() => ({ a: roll(R, 0.008, 0.02) * wide, n: roll(R, 1, 2.5), at: R() * TAU }));
    const hem = [], n = count(R, 3, 7);
    for (let i = 0; i < n; i++) hem.push({ w: roll(R, 0.5, 1.5), d: roll(R, 0.08, 0.22), lift: R() * 0.08 });
    const sum = hem.reduce((s, q) => s + q.w, 0);
    const pleats = [], m = count(R, 1, 3);
    for (let i = 0; i < m; i++) pleats.push({ u: (i + roll(R, 0.25, 0.75)) / m * 0.7 + 0.15, w: roll(R, 0.03, 0.07) });

    function foot(u) {
      let at = u * sum, i = 0;
      while (i < n - 1 && at > hem[i].w) at -= hem[i++].w;
      const q = hem[i], t = Math.max(0, Math.min(1, at / q.w));
      return 1 - q.d - q.lift + q.d * Math.sqrt(Math.sin(Math.PI * t));
    }
    return {
      loops(f, hidden) {
        const inset = hidden(cx, top) ? 0 : 0.08 * long * f;
        /* the sides close in by the same share at every height, so the folds stay upright */
        const lim = 0.28 * f, lk = 1 - 0.55 * f, open = Math.max(0, f - 0.15) / 0.85;
        function at(u, v) {
          const e = side[0].a * Math.sin(side[0].at + v * side[0].n * TAU) * (1 - u) +
            side[1].a * Math.sin(side[1].at + v * side[1].n * TAU) * u;
          const y = top + inset + v * (long * lk - inset);
          return [cx + (u - 0.5) * wide * (1 + flare * v) + e + (y - top) * lean, y];
        }
        /* the sheet, split where a pleat has opened */
        const cuts = [lim];
        if (open > 0) for (const p of pleats) cuts.push(p, p);
        cuts.push(1 - lim);
        const out = [];
        for (let i = 0; i < cuts.length; i += 2) {
          const a = cuts[i], b = cuts[i + 1];
          const edge = (c, way, v) => typeof c === "number" ? c :
            Math.max(lim, Math.min(1 - lim, c.u + way * c.w * open * Math.max(0, Math.min(1, (v - 0.1) / 0.35))));
          const from = edge(a, 1, 1), to = edge(b, -1, 1);
          if (to <= from) continue;
          const loop = [], steps = Math.max(2, Math.ceil((to - from) * 60));
          for (let j = 0; j <= 16; j++) { const v = j / 16 * foot(from); loop.push(at(edge(a, 1, v), v)); }
          for (let j = 1; j < steps; j++) { const u = from + (to - from) * j / steps; loop.push(at(u, foot(u))); }
          for (let j = 16; j >= 0; j--) { const v = j / 16 * foot(to); loop.push(at(edge(b, -1, v), v)); }
          out.push(loop);
        }
        return out;
      }
    };
  }

  function edge(R, W, H) {
    const down = R() >= 0.55, py = down ? 0 : H, dir = down ? 1 : -1;
    const run = roll(R, 0.3, 1) * W, x0 = R() * (W - run), n = count(R, 4, 9), slot = run / n;
    const humps = [];
    for (let i = 0; i < n; i++) {
      humps.push({ x: x0 + (i + roll(R, 0.3, 0.7)) * slot, half: roll(R, 0.3, 0.8) * slot,
        h: roll(R, 0.04, 0.3) * H, pow: roll(R, 0.5, 1) });
    }
    const tall = [], m = count(R, 2, 4);
    for (let i = 0; i < m; i++) {
      const q = humps[Math.floor(R() * n)];
      tall.push({ x: q.x + roll(R, -0.5, 0.5) * q.half, half: roll(R, 0.006, 0.016) * W,
        h: q.h * roll(R, 1.3, 1.6) + 0.03 * H });
    }
    return {
      py,
      loops(f) {
        const wk = 1 - 0.55 * f, hk = 1 - 0.65 * f, loop = [[x0 - slot, py - dir * 20]];
        const steps = Math.ceil((run + 2 * slot) / 5);
        for (let i = 0; i <= steps; i++) {
          const x = x0 - slot + (run + 2 * slot) * i / steps;
          let p = 0;
          for (const q of humps) {
            const u = (x - q.x) / (q.half * wk);
            if (u > -1 && u < 1) p = Math.max(p, q.h * hk * Math.pow(1 - u * u, q.pow));
          }
          for (const q of tall) {
            const u = Math.abs(x - q.x) / (q.half * wk);
            /* drips end round, tufts end pointed */
            if (u < 1) p = Math.max(p, q.h * hk * (down ? Math.pow(1 - u * u * u * u, 0.5) : Math.pow(1 - u, 1.4)));
          }
          /* the root line stays 20 px outside the screen */
          loop.push([x, py - dir * 20 + dir * Math.min(p + 20, p * 3)]);
        }
        loop.push([x0 + run + slot, py - dir * 20]);
        return [loop];
      }
    };
  }

  function band(R, W, H, near, thick) {
    const hook = R() < 0.3, wide = roll(R, 0.02, 0.07) * H * thick;
    let long = roll(R, 0.5, hook ? 0.9 : 1.4) * W;
    const n = hook ? count(R, 2, 3) : Math.max(count(R, 2, 5), Math.min(5, Math.ceil(long / (0.3 * W))));

    /* the turns in degrees, 200 in all at most; a hook takes most of it */
    const sharp = Math.floor(R() * n), slack = (sharp + 1 + Math.floor(R() * (n - 1))) % n;
    const weight = [];
    for (let i = 0; i < n; i++) weight.push(roll(R, 0.6, 1.4));
    const big = roll(R, 123, 150), total = roll(R, 150, 200);
    const rest = weight.reduce((s, q, i) => s + (hook && i === sharp ? 0 : q), 0);
    const budget = hook ? (200 - big) * roll(R, 0.75, 1) : total;
    let way = R() < 0.5 ? -1 : 1;
    const turns = weight.map((q, i) => {
      way = -way;
      const deg = hook && i === sharp ? big : Math.min(118, budget * q / rest);
      return { a: way * deg * Math.PI / 180, tight: i === sharp || (i !== slack && R() < 0.4) };
    });

    /* short straights between the arcs; the loose arcs share what length is left */
    const flat = [];
    for (let i = 0; i <= n; i++) flat.push(roll(R, 0.02, i && i < n ? 0.16 : 0.08) * W);
    let spare = long, share = 0;
    for (const q of turns) {
      q.len = q.tight ? roll(R, 0.05, 0.09) * W : 0;
      q.w = q.tight ? 0 : roll(R, 0.7, 1.3);
      spare -= q.len; share += q.w;
    }
    for (const s of flat) spare -= s;
    for (const q of turns) if (!q.tight) q.len = Math.max(0.1 * W, spare * q.w / share);
    const parts = [[flat[0], 0]];
    turns.forEach((q, i) => parts.push([q.len, q.a], [flat[i + 1], 0]));
    const run = parts.reduce((s, p) => s + p[0], 0), fit = Math.min(1.15, long / run);
    long = run * fit;

    function heading(at) {
      let head = 0;
      for (const p of parts) {
        const len = p[0] * fit;
        if (at <= len) return head + p[1] * at / len;
        at -= len; head += p[1];
      }
      return head;
    }
    const STEPS = 120, spine = [[0, 0]];
    for (let i = 0; i < STEPS; i++) {
      const head = heading((i + 0.5) * long / STEPS);
      spine.push([spine[i][0] + Math.cos(head) * long / STEPS, spine[i][1] + Math.sin(head) * long / STEPS]);
    }

    /* start, then aim the whole spine so its tip ends on screen */
    const off = R() < 0.55, from = Math.floor(R() * 4), u = R(), v = R();
    const tx = roll(R, 0.2, 0.8) * W, ty = roll(R, 0.2, 0.8) * H;
    let sx, sy;
    if (near) {
      sx = near[0] + (u - 0.5) * 0.3 * W; sy = near[1] + (v - 0.5) * 0.4 * H;
    } else if (off) {
      sx = from === 0 ? -30 : from === 2 ? W + 30 : (0.15 + 0.7 * u) * W;
      sy = from === 1 ? -30 : from === 3 ? H + 30 : (0.15 + 0.7 * u) * H;
    } else {
      sx = (0.1 + 0.8 * u) * W; sy = (0.1 + 0.8 * v) * H;
    }
    const end = spine[STEPS], aim = Math.atan2(ty - sy, tx - sx);
    const dx = Math.cos(aim), dy = Math.sin(aim), reach = Math.hypot(end[0], end[1]);
    const room = Math.min(dx ? ((dx > 0 ? 0.96 * W : 0.04 * W) - sx) / dx : Infinity,
      dy ? ((dy > 0 ? 0.96 * H : 0.04 * H) - sy) / dy : Infinity);
    const k = room > 0 ? Math.min(1, room / reach) : 1;
    const rot = aim - Math.atan2(end[1], end[0]), c = Math.cos(rot) * k, s = Math.sin(rot) * k;
    long *= k;
    for (const p of spine) {
      const x = p[0], y = p[1];
      p[0] = sx + x * c - y * s; p[1] = sy + x * s + y * c;
    }

    function loop(f, hidden) {
      const lk = 1 - 0.55 * f, wk = 1 - 0.6 * f;
      const s0 = hidden(sx, sy) ? 0 : wide * 1.5 * f, s1 = long * lk;
      const left = [], right = [], SAMPLES = 96;
      for (let i = 0; i <= SAMPLES; i++) {
        const q = i / SAMPLES, s = s0 + (s1 - s0) * q, at = s / long * STEPS;
        const j = Math.min(STEPS - 1, Math.floor(at)), a = spine[j], b = spine[j + 1], t = at - j;
        const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        /* a free start is rounded */
        const cap = s0 || !hidden(sx, sy) ? Math.min(1, Math.sqrt(0.2 + (s - s0) / wide)) : 1;
        const half = wide / 2 * wk * cap * Math.pow(1 - q, 0.7);
        const nx = -(b[1] - a[1]) / len * half, ny = (b[0] - a[0]) / len * half;
        left.push([x + nx, y + ny]);
        right.push([x - nx, y - ny]);
      }
      return left.concat(right.reverse());
    }
    return { loop, start: [sx, sy], spine, long, wide };
  }

  function ribbon(R, W, H, thick) {
    const two = R() < 0.3, bands = [band(R, W, H, null, thick)];
    if (two) bands.push(band(R, W, H, bands[0].start, thick));
    return { loops: (f, hidden) => bands.map(b => b.loop(f, hidden)), bands };
  }

  /* an uneven lumpy outline of about radius 1, as points: lobes of unlike width
     and height, one deep notch, one side heavier */
  function lumps(R) {
    const n = count(R, 7, 12), span = [], node = [], peak = [];
    for (let i = 0; i < n; i++) {
      span.push(roll(R, 0.4, 1.8));
      node.push(roll(R, 0.68, 0.84));
      peak.push(roll(R, 0.75, 1.3));
    }
    node[Math.floor(R() * n)] = roll(R, 0.22, 0.38);
    const lean = R() * TAU, heavy = roll(R, 0.25, 0.45);
    const all = span.reduce((s, q) => s + q, 0), out = [];
    let start = 0;
    for (let i = 0; i < n; i++) {
      const next = node[(i + 1) % n], wide = span[i] / all * TAU;
      for (let j = 0; j < 6; j++) {
        const t = j / 6, a = start + wide * t;
        const base = node[i] + (next - node[i]) * t;
        const r = (base + (peak[i] - 0.76) * Math.pow(Math.sin(Math.PI * t), 0.7)) * (1 + heavy * Math.cos(a - lean));
        out.push([Math.cos(a) * r, Math.sin(a) * r]);
      }
      start += wide;
    }
    return out;
  }

  function blob(shape, x, y, rx, ry, turn) {
    const c = Math.cos(turn), s = Math.sin(turn);
    return shape.map(p => [x + p[0] * rx * c - p[1] * ry * s, y + p[0] * rx * s + p[1] * ry * c]);
  }

  function patch(R, W, H) {
    const r = roll(R, 0.08, 0.3) * H, squash = Math.sqrt(Math.pow(2, roll(R, -1, 1)));
    const turn = R() * TAU, x = roll(R, 0.15, 0.85) * W, y = roll(R, 0.15, 0.85) * H, shape = lumps(R);
    return {
      loops(f) {
        const k = 1 - 0.6 * f;
        return [blob(shape, x, y, r * squash * k, r / squash * k, turn)];
      }
    };
  }

  function scatter(R, W, H) {
    const n = count(R, 4, 12), head = roll(R, -0.6, 0.6) + (R() < 0.5 ? Math.PI : 0);
    const first = roll(R, 0.055, 0.085), last = roll(R, 0.022, 0.035);
    const bits = [];
    let at = 0, reach = 0, way = R() < 0.5 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const r = Math.max(0.02 * H, Math.min(0.09 * H, (first + (last - first) * t) * H * roll(R, 0.6, 1.35)));
      const long = Math.sqrt(roll(R, 1.4, 2.6)), turn = R() * TAU;
      const rx = r * long, ry = r / long;
      /* half its length along the line, then mostly a gap to the one before */
      const half = Math.hypot(rx * Math.cos(turn - head), ry * Math.sin(turn - head));
      const gap = R() < 0.8 ? roll(R, 0.6, 2) * r : roll(R, -0.3, 0.1) * r;
      if (i) at += reach + half + gap;
      reach = half;
      if (R() < 0.75) way = -way;
      bits.push({ at, off: way * roll(R, 0.5, 1.8) * r, rx, ry, turn, deep: 1 - 0.45 * t, shape: lumps(R) });
    }
    /* the whole string keeps to 0.25 to 0.7 W */
    const k = Math.min(1, 0.7 * W / at), stretch = Math.max(k, 0.25 * W / at);
    const mx = roll(R, 0.3, 0.7) * W, my = roll(R, 0.3, 0.7) * H, bow = roll(R, -0.25, 0.25) * at * stretch;
    const dx = Math.cos(head), dy = Math.sin(head);
    for (const q of bits) {
      const u = q.at / at - 0.5, off = bow * (1 - 4 * u * u) + q.off * k;
      q.x = mx + dx * u * at * stretch - dy * off;
      q.y = my + dy * u * at * stretch + dx * off;
      q.rx *= k; q.ry *= k;
    }
    return {
      /* the far patches drop out of the inner passes, so they are fainter */
      loops(f) {
        const k = 1 - 0.55 * f;
        return bits.filter(q => f <= q.deep).map(q => blob(q.shape, q.x, q.y, q.rx * k, q.ry * k, q.turn));
      }
    };
  }

  const MAKE = { veil, edge, ribbon, patch, scatter };

  function plan(name, R, W, H, o) {
    const form = MAKE[name](R, W, H, (o && o.thick) || 1);   // only a ribbon reads thick
    let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
    for (const loop of form.loops(0, () => true)) {
      for (const p of loop) {
        l = Math.min(l, p[0]); r = Math.max(r, p[0]);
        t = Math.min(t, p[1]); b = Math.max(b, p[1]);
      }
    }
    /* an edge growth scales about its screen edge, so its root stays outside */
    const px = (l + r) / 2, py = form.py === undefined ? (t + b) / 2 : form.py;
    let s = (o && o.scale) || 1;
    if (o && o.maxW) s = Math.min(s, o.maxW / (r - l));
    if (o && o.maxH) s = Math.min(s, o.maxH / (b - t));
    const x = Math.max(0, px + (l - px) * s), y = Math.max(0, py + (t - py) * s);
    const w = Math.max(0, Math.min(W, px + (r - px) * s) - x), h = Math.max(0, Math.min(H, py + (b - py) * s) - y);
    const hidden = (u, v) => {
      const a = px + (u - px) * s, c = py + (v - py) * s;
      return a < 0 || a > W || c < 0 || c > H;
    };

    function paint(g) {
      if (!w || !h) return;
      const pad = 1 / RES;
      buf.width = Math.ceil(w * RES) + 2;
      buf.height = Math.ceil(h * RES) + 2;
      const b = buf.getContext("2d");
      b.scale(RES, RES);
      b.translate(pad - x, pad - y);
      b.translate(px, py);
      b.scale(s, s);
      b.translate(-px, -py);
      b.fillStyle = "#fff";
      for (let i = 0; i < PASSES; i++) {
        /* stacked, the first i + 1 passes come to (i + 1) / PASSES */
        b.globalAlpha = 1 / (PASSES - i);
        b.beginPath();
        for (const loop of form.loops(i / (PASSES - 1), hidden)) {
          b.moveTo(loop[0][0], loop[0][1]);
          for (let j = 1; j < loop.length; j++) b.lineTo(loop[j][0], loop[j][1]);
          b.closePath();
        }
        b.fill();
      }
      g.drawImage(buf, x - pad, y - pad, buf.width / RES, buf.height / RES);
    }
    /* a ribbon's spines in screen px: [x, y, arc length] points and the full width */
    const strips = (form.bands || []).map(q => ({
      wide: q.wide * s,
      pts: q.spine.map((p, i) => [px + (p[0] - px) * s, py + (p[1] - py) * s, q.long * s * i / (q.spine.length - 1)])
    }));
    return { name, x, y, w, h, paint, strips };
  }

  A.kit.forms = { NAMES: Object.keys(MAKE), plan };
})();

/* genesis-burst.js: the trade beat's burst, slabs breaking along the cracks (trade seconds, 9.8 to 12.2). The stone hill of tt 9.7999 is taken once from
   GenRockTitans' own drawing and cut into slabs along the cracks (GenTitanFight.SHX, SHY); each is thrown, arcs, falls, lands and breaks into shards. All a pure function of tt.
   Everything below works in the device pixels of that capture. */
window.GenBurst = (function () {
  const ready = true, T0 = 9.8, FALL = 10.8, SIDE = "#141618";   // SIDE: the tone of a slab's thickness
  let built = null;
  function on(tt) { return ready && tt >= T0 && tt < 12.2 && !window.Gen.reduced; }
  const rnd = (i, k) => GenTitanFight.rnd(i, k);
  const clamp = v => Math.max(0, Math.min(1, v));
  const smooth = v => v * v * (3 - 2 * v);
  const make = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };

  /* the frame of tt 9.7999: every image GenRockTitans.draw lays on the canvas, copied with its transform (the first is the tower, the last full-canvas one the hill) */
  function capture(ctx, tt) {
    const G = window.Gen, cv = ctx.canvas, o = make(cv.width, cv.height), off = o.getContext("2d"), orig = off.drawImage, calls = [];
    off.setTransform(ctx.getTransform());
    off.drawImage = function (src, ...a) {
      const c = make(src.width, src.height); c.getContext("2d").drawImage(src, 0, 0);
      calls.push({ c, a, m: off.getTransform(), full: src.width === cv.width && src.height === cv.height });
      orig.call(off, src, ...a);
    };
    const local = G.local;
    G.local = local + (T0 - 0.0001 - tt);
    try { GenRockTitans.draw(off, G.secs("break")); } finally { G.local = local; }
    return calls;
  }

  function inkBox(d, w, h) {
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return [x0, y0, x1 + 1, y1 + 1];
  }

  /* connected parts of equal label; parts under `min` pixels, and then the smallest ones past `most`, join the neighbour they share the longest border with */
  function regroup(lab, w, h, min, most) {
    const id = new Int32Array(w * h).fill(-1), parts = [], stack = [];
    const near = (p, f) => { const x = p % w; if (x > 0) f(p - 1); if (x < w - 1) f(p + 1); if (p >= w) f(p - w); if (p < w * (h - 1)) f(p + w); };
    for (let s = 0; s < w * h; s++) {
      if (lab[s] < 0 || id[s] >= 0) continue;
      const part = { px: [s], dead: false }, n = parts.length;
      id[s] = n; stack.push(s);
      while (stack.length) near(stack.pop(), q => { if (id[q] < 0 && lab[q] === lab[s]) { id[q] = n; part.px.push(q); stack.push(q); } });
      parts.push(part);
    }
    let live = parts.length;
    for (;;) {
      let k = -1;
      parts.forEach((p, i) => { if (!p.dead && (k < 0 || p.px.length < parts[k].px.length)) k = i; });
      if (k < 0 || (parts[k].px.length >= min && live <= most)) break;
      const border = new Map();
      for (const p of parts[k].px) near(p, q => { if (id[q] >= 0 && id[q] !== k) border.set(id[q], (border.get(id[q]) || 0) + 1); });
      let to = -1;
      border.forEach((n, i) => { if (to < 0 || n > border.get(to)) to = i; });
      parts[k].dead = true; live--;
      for (const p of parts[k].px) { id[p] = to; if (to >= 0) parts[to].px.push(p); else lab[p] = -1; }
    }
    const out = parts.filter(p => !p.dead);
    out.forEach((p, i) => { for (const q of p.px) lab[q] = i; });
    return out;
  }

  /* the hill's pixels, each given to exactly one slab by the cracks' own pieces (so the first frame is the hill itself) */
  function label(d, w, h, box, m0) {
    const G = window.Gen, H = G.H, cx = G.sx(0), cy = 0.34 * H, bw = box[2] - box[0], bh = box[3] - box[1], lab = new Int32Array(bw * bh).fill(-1);
    const solid = p => d[((box[1] + Math.floor(p / bw)) * w + box[0] + p % bw) * 4 + 3] > 0;
    const X = GenTitanFight.SHX, Y = GenTitanFight.SHY;
    for (let s = 0; s < X.length; s++) {
      const xs = Array.from(X[s], v => m0.a * (cx + v * H) + m0.e - box[0]), ys = Array.from(Y[s], v => m0.d * (cy + v * H) + m0.f - box[1]);
      for (let y = 0; y < bh; y++) {
        const hit = [];
        for (let i = 0, j = xs.length - 1; i < xs.length; j = i++) if ((ys[i] > y + 0.5) !== (ys[j] > y + 0.5)) hit.push(xs[i] + (y + 0.5 - ys[i]) / (ys[j] - ys[i]) * (xs[j] - xs[i]));
        hit.sort((a, b) => a - b);
        for (let k = 0; k + 1 < hit.length; k += 2) for (let x = Math.max(0, Math.round(hit[k])); x < Math.min(bw, Math.round(hit[k + 1])); x++) if (solid(y * bw + x)) lab[y * bw + x] = s;
      }
    }
    /* pixels no piece reached grow in from their neighbours */
    let front = [];
    for (let p = 0; p < bw * bh; p++) if (lab[p] >= 0) front.push(p);
    while (front.length) {
      const next = [];
      for (const p of front) for (const q of [p % bw ? p - 1 : -1, p % bw < bw - 1 ? p + 1 : -1, p - bw, p + bw]) if (q >= 0 && q < bw * bh && lab[q] < 0 && solid(q)) { lab[q] = lab[p]; next.push(q); }
      front = next;
    }
    let total = 0;
    for (let p = 0; p < bw * bh; p++) if (lab[p] >= 0) total++;
    const parts = regroup(lab, bw, bh, total * 0.004, X.length);   // slivers the silhouette leaves of a piece join a neighbour
    return { lab, parts, bw, bh };
  }

  // the page size too: a browser zoom can change it and leave the canvas its size
  function keyOf(ctx) { const G = window.Gen; return [ctx.canvas.width, ctx.canvas.height, G.W, G.H].join("x"); }
  function build(ctx, tt) {
    const G = window.Gen, cv = ctx.canvas, w = cv.width, h = cv.height, calls = capture(ctx, tt), m0 = ctx.getTransform();
    let mass = null;
    for (const c of calls) if (c.full) mass = c;
    const tower = calls[0] !== mass ? calls[0] : null, d = mass.c.getContext("2d").getImageData(0, 0, w, h).data, box = inkBox(d, w, h);
    const H = m0.d * G.H, u = H / 1080, cx = m0.a * G.sx(0) + m0.e, cy = m0.d * 0.34 * G.H + m0.f, deck = m0.d * 0.64 * G.H + m0.f;
    const { lab, parts, bw, bh } = label(d, w, h, box, m0);
    const slabs = parts.map((part, i) => {
      let x0 = bw, y0 = bh, x1 = 0, y1 = 0, sx = 0, sy = 0;
      for (const p of part.px) { const x = p % bw, y = (p - x) / bw; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); sx += x; sy += y; }
      const c = make(x1 - x0 + 1, y1 - y0 + 1), side = make(c.width, c.height), img = c.getContext("2d").createImageData(c.width, c.height);
      const mx = box[0] + sx / part.px.length, my = box[1] + sy / part.px.length, pts = [];
      for (const p of part.px) {
        const x = p % bw, y = (p - x) / bw, from = ((box[1] + y) * w + box[0] + x) * 4, to = ((y - y0) * c.width + x - x0) * 4;
        for (let k = 0; k < 4; k++) img.data[to + k] = d[from + k];
        const out = x === 0 || y === 0 || x === bw - 1 || y === bh - 1 || lab[p - 1] !== i || lab[p + 1] !== i || lab[p - bw] !== i || lab[p + bw] !== i;
        if (out && box[1] + y <= deck + 4 * u) pts.push(box[0] + x - mx, box[1] + y - my);
      }
      c.getContext("2d").putImageData(img, 0, 0);
      const sg = side.getContext("2d");
      sg.drawImage(c, 0, 0); sg.globalCompositeOperation = "source-in"; sg.fillStyle = SIDE; sg.fillRect(0, 0, c.width, c.height);
      if (!pts.length) pts.push(0, 0);
      return { c, under: side, x: box[0] + x0, y: box[1] + y0, mx, my, pts, n: part.px.length, bottom: box[1] + y1, i };
    });

    for (const p of slabs) {
      p.base = p.bottom > deck - 20 * u;
      p.side = p.mx < cx ? -1 : 1;
      p.thick = Math.max(4, Math.min(16, 0.05 * Math.sqrt(p.n) / u)) * u;   // 4 to 16 px at 1080, by size
      const dx = p.mx - cx, dy = p.my - cy, l = Math.hypot(dx, dy) || 1, push = 34 * u + 0.34 * l;
      p.ay = p.base ? p.my : p.my + dy / l * push;
      p.ar = p.base ? 0 : (rnd(p.i, 61) - 0.5) * 0.24;
    }
    /* falling order: big low ones first, light high ones last */
    slabs.slice().sort((a, b) => ((deck - a.my) - Math.sqrt(a.n)) - ((deck - b.my) - Math.sqrt(b.n))).forEach((p, k) => {
      const f = k / (slabs.length - 1);
      p.t0 = FALL + 0.3 * f;
      p.dur = 0.42 + 0.14 * f;
      p.lift = (34 + 70 * f) * u;           // how high the arc goes
    });
    /* landings: four uneven heaps outside the pale body's clear space, biggest first, left and right by the side the slab left from */
    const heaps = { "-1": [cx - 455 * u, cx - 735 * u], "1": [cx + 480 * u, cx + 770 * u] }, count = { "-1": 0, "1": 0 };
    slabs.slice().sort((a, b) => b.n - a.n).forEach(p => {
      let s = p.side;
      if (count[s] >= Math.ceil(slabs.length / 2) + 1) s = -s;
      const k = count[s]++, at = heaps[s][k % 3 === 1 ? 1 : 0];
      let lie = 0, low = 1e9, half = 0;
      for (let a = -1.5; a <= 1.5; a += 0.15) {
        const e = extent(p, a);
        if (e.bottom - e.top < low) { low = e.bottom - e.top; lie = a; }
      }
      p.lr = lie + (rnd(p.i, 63) - 0.5) * 0.3;
      half = extent(p, p.lr).half;
      let x = at + [0, 62, -58, 30, -30][k % 5] * u;
      x = s < 0 ? Math.min(x, cx - 315 * u - half) : Math.max(x, cx + 315 * u + half);
      p.lx = Math.max(half + 20 * u, Math.min(w - half - 20 * u, x));
      p.ly = deck - extent(p, p.lr).bottom;
      p.top = (p.t0 + p.dur - T0) / (1 + Math.sqrt(Math.max(0, 1 + (p.ly - p.ay) / p.lift)));   // s after the burst at the top of its arc
      if (!p.base) p.over = overTop(p, u);
    });

    let tw = null;
    if (tower) {
      const c = tower.c, b = inkBox(c.getContext("2d").getImageData(0, 0, c.width, c.height).data, c.width, c.height);
      const at = new DOMPoint((tower.a[0] || 0) + b[0], (tower.a[1] || 0) + b[3]).matrixTransform(tower.m);
      tw = { call: tower, x: at.x, y: Math.min(at.y, deck) };
    }
    return { slabs, tower: tw, m0, w, h, H, u, deck, bottom: box[3], key: keyOf(ctx) };
  }

  /* the part of a slab's steady way out that it spends where its rise and fall are slow, so it never moves under 165 px/s: the distance so far, in even time steps */
  function overTop(p, u) {
    const L = p.t0 + p.dur - T0, D = Math.abs(p.lx - p.mx), n = 120, run = [0];
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) * L / n, e = Math.exp(-a / 0.16) / 0.16;
      const vy = (p.ay - p.my) * e + 2 * p.lift * (a - p.top) / (p.top * p.top);
      run.push(run[i] + Math.max(0, Math.sqrt(Math.max(0, (165 * u) ** 2 - vy * vy)) - 0.25 * D * e) * L / n);
    }
    const fit = Math.min(1, 0.75 * D / (run[n] || 1));
    return run.map(v => v * fit);
  }

  function extent(p, a) {
    const s = Math.sin(a), c = Math.cos(a);
    let top = 0, bottom = 0, left = 0, right = 0;
    for (let i = 0; i < p.pts.length; i += 2) {
      const x = p.pts[i] * c - p.pts[i + 1] * s, y = p.pts[i] * s + p.pts[i + 1] * c;
      if (y < top) top = y; if (y > bottom) bottom = y; if (x < left) left = x; if (x > right) right = x;
    }
    return { top, bottom, half: (right - left) / 2 };
  }

  /* a slab's one flight, burst to landing: thrown out fast, a parabola over its top and down ever faster, drifting out and turning all the way; base ones kick up and grind out along the deck, tipping outward about their outer foot */
  function hang(B, p, tt) {
    const L = p.t0 + p.dur - T0, a = clamp((tt - T0) / L) * L, q = a / L, e = 1 - Math.exp(-a / 0.16);
    let out = 0.25 * e + 0.75 * q;      // a quarter of the way out is the throw, the rest steady
    if (p.over) {
      const k = q * (p.over.length - 1), i = Math.min(p.over.length - 2, Math.floor(k)), at = p.over[i] + (p.over[i + 1] - p.over[i]) * (k - i);
      out += (at - p.over[p.over.length - 1] * q) / (Math.abs(p.lx - p.mx) || 1);
    }
    let x = p.mx + (p.lx - p.mx) * out, y, r;
    if (!p.base) {
      const w = (a - p.top) / p.top;
      y = p.my + (p.ay - p.my) * e + p.lift * (w * w - 1);
      r = p.ar * (e - q) + p.lr * q;
    } else {
      const e1 = extent(p, 0), t = p.side * (0.15 + 0.2 * rnd(p.i, 67)) * Math.sin(Math.PI * q * q);
      const px = p.side * e1.half * 0.8, py = e1.bottom, s = Math.sin(t), c = Math.cos(t);
      r = t + p.lr * q * q;
      x += px - (px * c - py * s);
      const k = clamp(a / 0.25);      // back on the deck 0.25 s after the burst, about 12 px up at most
      const up = (B.deck - p.my - py) * (1 - smooth(k)) + 10 * B.u * Math.sin(Math.PI * k);
      return { x, y: B.deck - extent(p, r).bottom - up, r };
    }
    return { x, y: Math.min(y, B.deck - extent(p, r).bottom), r };
  }

  function pose(B, p, tt) {
    const at = hang(B, p, tt), s = (tt - p.t0 - p.dur) / 0.1;
    if (s > 0 && s < 1) at.x += Math.sin(s * Math.PI * 4) * 5 * B.u * (1 - s);
    return at;
  }

  /* the slab: its side face showing on the down-left edges (turning with it), the flat face over it; the flat foot broken off raggedly on base slabs; drawn in the capture's own coordinates */
  function paint(g, B, p, tt) {
    if (p.base) {
      const s = smooth(clamp((tt - T0) / 0.3)), yb = B.bottom + 30 * B.u + (B.deck - B.bottom - 30 * B.u) * s, step = p.c.width / 9;
      g.beginPath(); g.moveTo(p.x - 4, p.y - 4); g.lineTo(p.x + p.c.width + 4, p.y - 4);
      for (let k = 10; k >= -1; k--) g.lineTo(p.x + k * step, yb - rnd(p.i * 13 + k + 2, 75) * 34 * B.u * s);
      g.closePath(); g.clip();
    }
    const d = p.thick * smooth(clamp((tt - T0) / 0.3));   // from nothing, so the first frame is the hill itself
    if (d > 0) for (let k = 4; k > 0; k--) g.drawImage(p.under, p.x - 0.7 * d * k / 4, p.y + 0.7 * d * k / 4);
    g.drawImage(p.c, p.x, p.y);
  }

  function slab(g, B, p, tt) {
    const at = pose(B, p, Math.min(tt, p.t0 + p.dur + 0.1));
    g.save(); g.translate(at.x, at.y); g.rotate(at.r); g.translate(-p.mx, -p.my); paint(g, B, p, tt); g.restore();
  }

  /* after the stop and shake: 3 to 5 jagged sectors slide apart and drop off the front edge of the bridge */
  function shards(g, B, p, tt) {
    const a = tt - p.t0 - p.dur - 0.1, at = pose(B, p, p.t0 + p.dur + 0.1), n = 3 + Math.floor(rnd(p.i, 81) * 3), R = p.c.width + p.c.height, u = B.u;
    const ang = k => rnd(p.i, 83) * 6.283 + ((k % n) + (rnd(p.i * 7 + (k % n), 85) - 0.5) * 0.5) / n * Math.PI * 2 + (k >= n ? Math.PI * 2 : 0);
    const ray = k => {
      const t = ang(k), c = Math.cos(t), s = Math.sin(t), out = [];
      for (let i = 1; i <= 8; i++) {
        const d = i < 8 ? i * 34 * u : R, j = i < 8 ? (rnd(p.i * 17 + (k % n) * 9 + i, 87) - 0.5) * 26 * u : 0;
        out.push([p.mx + c * d - s * j, p.my + s * d + c * j]);
      }
      return out;
    };
    for (let k = 0; k < n; k++) {
      const mid = (ang(k) + ang(k + 1)) / 2, c = Math.cos(at.r), s = Math.sin(at.r), ox = Math.cos(mid) * p.c.width * 0.25, oy = Math.sin(mid) * p.c.height * 0.25;
      const rx = ox * c - oy * s, ry = ox * s + oy * c, wait = 0.02 + 0.06 * rnd(p.i * 5 + k, 89), fall = Math.max(0, a - wait);
      const x = at.x + rx + (rx >= 0 ? 1 : -1) * (90 + 130 * rnd(p.i * 5 + k, 91)) * u * a, y = at.y + ry + 40 * u * a + 6 * B.H * fall * fall;
      if (y - R > B.h) continue;
      g.save(); g.translate(x, y); g.rotate((rnd(p.i * 5 + k, 93) - 0.5) * 5 * a); g.translate(-rx, -ry);
      g.rotate(at.r); g.translate(-p.mx, -p.my);
      g.beginPath(); g.moveTo(p.mx, p.my);
      for (const v of ray(k)) g.lineTo(v[0], v[1]);
      for (const v of ray(k + 1).reverse()) g.lineTo(v[0], v[1]);
      g.closePath(); g.clip();
      paint(g, B, p, tt);
      g.restore();
    }
  }

  function get(ctx, tt) {
    if (!built || built.key !== keyOf(ctx)) built = build(ctx, tt);
    return built;
  }
  /* the capture's coordinates on the canvas as it stands now */
  function enter(ctx, B) { ctx.setTransform(ctx.getTransform().multiply(B.m0.inverse())); }

  /* under the span: the tower (struck at 10.0, one rigid body tipping left and dropping behind the bridge) and the slabs still on the pile */
  function draw(ctx, tt) {
    const B = get(ctx, tt), t = B.tower;
    ctx.save(); enter(ctx, B);
    if (t && tt < 11.4) {
      const s = Math.max(0, tt - 10), slip = Math.max(0, s - 0.35);   // s since the blow; it starts slipping off at 10.35
      ctx.save();
      ctx.translate(t.x, t.y + 0.71 * B.H * slip * slip); ctx.rotate(-0.56 * s * s); ctx.translate(-t.x, -t.y);   // 8 degrees at 10.5
      const m = ctx.getTransform().multiply(t.call.m);
      ctx.setTransform(m); ctx.drawImage(t.call.c, ...t.call.a);
      ctx.restore();
    }
    for (const p of B.slabs) if (tt < p.t0) slab(ctx, B, p, tt);
    ctx.restore();
  }

  /* over the span: the slabs (held above the deck while still on the pile), then the landed ones' shards */
  function drawFront(ctx, tt) {
    const B = get(ctx, tt), G = window.Gen, yc = G.H * (0.575 + 0.085 * smooth(clamp((tt - T0) / 0.4)));
    ctx.save(); enter(ctx, B);
    const clipY = B.m0.d * yc + B.m0.f;
    for (const p of B.slabs) {
      if (tt >= p.t0) continue;
      ctx.save(); ctx.beginPath(); ctx.rect(-B.w, -B.h, 3 * B.w, B.h + clipY); ctx.clip(); slab(ctx, B, p, tt); ctx.restore();
    }
    for (const p of B.slabs) {
      if (tt < p.t0) continue;
      if (tt < p.t0 + p.dur + 0.1) slab(ctx, B, p, tt); else shards(ctx, B, p, tt);
    }
    ctx.restore();
  }

  return { on, draw, drawFront };
})();

/* genesis-births.js: the old ones' births out of the chunks (trade seconds, 9.8 to 19.6). Pure function of tt. */
window.GenBirths = (function () {
  const G = window.Gen;
  const ready = true;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
  const END = 19.6, OUT = 20.2, STILL = 18.3, DEG = Math.PI / 180;
  const k01 = (t, a, b) => smooth(clamp((t - a) / (b - a), 0, 1));
  const hump = (t, a, b) => (t > a && t < b ? Math.sin(Math.PI * (t - a) / (b - a)) : 0);

  // chunk: dx px from the resting place (1920 wide), tilt degrees; birth: start and length in trade seconds; style
  const T = {
    strider:   { dx: 0,   tilt: 34,  t0: 12.9,  dur: 1.5,  style: "strider" },
    gentleman: { dx: 0,   tilt: 72,  t0: 14.75, dur: 1.35, style: "gent" },
    // the groups: one start every 0.11 s, left to right
    comb:      { dx: -14, tilt: 41,  t0: 15.6,  dur: 1.05, style: "walk" },
    swarmling: { dx: 26,  tilt: -23, t0: 15.71, dur: 1.05, style: "fly" },
    tower:     { dx: 18,  tilt: -52, t0: 15.82, dur: 1.05, style: "walk" },
    blinker:   { dx: 16,  tilt: -64, t0: 15.93, dur: 1.05, style: "walk" },
    mass:      { dx: -22, tilt: 29,  t0: 16.04, dur: 1.08, style: "walk" },
    veil:      { dx: -30, tilt: -36, t0: 16.15, dur: 1.05, style: "fly" },
    knot:      { dx: -18, tilt: -31, t0: 16.26, dur: 1.05, style: "walk" },
    roller:    { dx: 10,  tilt: 48,  t0: 16.37, dur: 1.05, style: "walk" },
    eye:       { dx: -58, tilt: 39,  t0: 16.48, dur: 1.08, style: "fly" },
    husk:      { dx: -52, tilt: 57,  t0: 16.59, dur: 1.08, style: "walk" },
    slab:      { dx: 74,  tilt: -58, t0: 16.7,  dur: 1.1,  style: "walk" },
    bloom:     { dx: 166, tilt: 27,  t0: 16.81, dur: 1.05, style: "walk" },
    prism:     { dx: 66,  tilt: 62,  t0: 16.92, dur: 1.05, style: "walk" },
    bundle:    { dx: 130, tilt: -44, t0: 17.03, dur: 1.05, style: "fly" },
    chime:     { dx: 62,  tilt: 33,  t0: 17.14, dur: 1.15, style: "fly" },
    needle:    { dx: 170, tilt: -19, t0: 17.25, dur: 1.05, style: "fly" },
    mound:     { dx: 30,  tilt: 1,   t0: 17.6,  dur: 0.8,  style: "mound" },
  };

  function on(tt) { return ready && tt >= 9.8 && tt < END && !G.reduced; }
  const index = kind => window.GenOld.ROSTER.findIndex(o => o.kind === kind);

  // once per kind, off screen: the box of the born-0 part from the foot point (px), and whether it has an eye
  const seen = {};
  let off = null;
  function look(o, p) {
    const h = o.hf * G.H, key = o.kind + "|" + Math.round(h);
    if (seen[key]) return seen[key];
    const S = Math.ceil(h * 4), X = S / 2, Y = S * 0.75;
    if (!off) off = document.createElement("canvas");
    off.width = off.height = S;
    const c = off.getContext("2d", { willReadFrequently: true }), gt = G.t;
    G.t = 0;
    const shot = extra => {
      c.clearRect(0, 0, S, S);
      c.save();
      window.GenOld.PAINT[o.kind](c, o, X, Y, h, Object.assign({}, p, { x: X, y: Y, a: 1, look: X, phase: 0 }, extra));
      c.restore();
      return c.getImageData(0, 0, S, S).data;
    };
    const a = shot({ born: 0, shut: 1 });
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 3; i < a.length; i += 4) if (a[i] > 60) {
      const x = (i >> 2) % S, y = (i >> 2) / S | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    const l = shot({ lookAt: { x: 0, y: Y - h }, lookK: 1 }), r = shot({ lookAt: { x: S, y: Y - h }, lookK: 1 });
    let eyed = false;
    for (let i = 0; i < l.length && !eyed; i++) eyed = Math.abs(l[i] - r[i]) > 40;
    G.t = gt;
    return (seen[key] = { cx: (x0 + x1) / 2 - X, cy: (y0 + y1) / 2 - Y, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0), eyed: eyed });
  }

  function domeEye() {
    const O = window.GenOld, o = O.ROSTER[index("mound")], at = O.deckSpot(o);
    return { x: at.x + 0.5 * 0.95 * at.h, y: at.y - 0.38 * at.h };
  }

  // the painted outline with `born` of the parts out: leftmost and rightmost ink of each row, from the foot point (px)
  const hulls = {};
  function hull(o, p, born) {
    const h = o.hf * G.H, q = Math.round(born * 32) / 32, key = o.kind + "|" + Math.round(h) + "|" + q;
    if (hulls[key]) return hulls[key];
    const S = Math.ceil(h * 4), X = S / 2, Y = S * 0.75, gt = G.t, pts = [];
    off.width = off.height = S;
    const c = off.getContext("2d", { willReadFrequently: true });
    G.t = 0;
    window.GenOld.PAINT[o.kind](c, o, X, Y, h, Object.assign({}, p, { x: X, y: Y, a: 1, rot: 0, phase: 0, born: q, shut: 1, lookK: 0 }));
    G.t = gt;
    const d = c.getImageData(0, 0, S, S).data;
    for (let y = 0; y < S; y += 2) {
      let a = -1, b = -1;
      for (let x = 0; x < S; x++) if (d[(y * S + x) * 4 + 3] > 60) { if (a < 0) a = x; b = x; }
      if (a >= 0) pts.push(a - X, y - Y, b - X, y - Y, a - X, y + 2 - Y, b - X, y + 2 - Y);
    }
    return (hulls[key] = pts);
  }
  // the box on screen of a pose q
  function bounds(o, q) {
    const p = q.p, pts = hull(o, p, p.born), c = Math.cos(q.rot), s = Math.sin(q.rot), c2 = Math.cos(p.rot), s2 = Math.sin(p.rot);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < pts.length; i += 2) {
      const ax = pts[i] * p.scale, ay = pts[i + 1] * p.scale * p.sy, bx = ax * c2 - ay * s2 - q.cx, by = ax * s2 + ay * c2 - q.cy;
      const x = q.dx + p.x + q.cx + bx * c - by * s, y = q.dy + p.y + q.cy + bx * s + by * c;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    return { x0: x0, y0: y0, x1: x1, y1: y1 };
  }

  // all turn to the dome's eye, nearest first; eases away over the march's first 0.6 s (drawOldOnes calls this there)
  function turn(o, p, tt) {
    if (G.reduced || tt < 19.0 || tt >= OUT || o.kind === "mound") return;
    const to = domeEye(), d = Math.abs(p.x - to.x);
    const t = 19.0 + 0.2 * clamp(d / (0.5 * G.W), 0, 1);
    const k = k01(tt, t, t + 0.1) * (1 - k01(tt, END, OUT));
    if (k <= 0) return;
    if (look(o, p).eyed) { p.lookAt = to; p.lookK = k; }
    else p.rot += (to.x > p.x ? 1 : -1) * (3 + 3 * (o.idx % 5) / 4) * DEG * k;
  }

  // the painter params it stands with once born
  function rest(o) {
    const p = Object.assign({}, window.GenOld.place(o, { emerge: END - 0.01, walk: 0, cling: 0, still: 0, watch: 0, flesh: null, look: G.sx(0) }));
    p.a = 1;
    return p;
  }

  // one creature's measures per call (step 0, 1, 2, ...), ahead of the beat; true once the last is done
  function warm(step) {
    const O = window.GenOld, list = O.ORDER.map(i => O.ROSTER[i]).filter(o => T[o.kind] && !O.CUT[o.kind]);
    const o = list[step], beat = G.beat;
    if (o) {
      G.beat = G.idxOf("trade");   // place as the beat itself does
      try { const p = rest(o); look(o, p); hull(o, p, 0); } finally { G.beat = beat; }
    }
    return step >= list.length - 1;
  }

  // one creature at tt: its painter params, plus the chunk's offset and rock about its big part
  function pose(o, tt) {
    const H = G.H, r = T[o.kind], p = rest(o);
    const B = look(o, p), px = G.W / 1920, fly = r.style === "fly";
    const t = tt - r.t0, tilt = r.tilt * DEG, sign = Math.sign(r.tilt);
    const push0 = Math.min(0.33, r.dur * 0.35), push1 = Math.max(push0 + 0.2, r.dur - 0.2);
    const u = clamp((t - push0) / (push1 - push0), 0, 1);
    let born, lift;   // parts out; big part from lying (0) to standing (1)
    if (r.style === "gent") {   // to one knee, a hold, up, arms last
      born = 0.35 * k01(u, 0, 0.35) + 0.65 * k01(u, 0.55, 1);
      lift = 0.55 * k01(u, 0, 0.35) + 0.45 * k01(u, 0.55, 1);
    } else {
      born = k01(u, 0, 1) - 0.05 * hump(u, 0.5, 0.72);
      lift = fly ? 0.4 * k01(u, 0, 0.45) + 0.6 * k01(u, 0.5, 1) : born;
    }
    let rot = tilt * (1 - k01(u, 0, fly ? 0.45 : 0.9));
    rot -= sign * 4.5 * DEG * hump(t, 0, 0.18);
    rot -= sign * 3 * DEG * hump(t, push1, r.dur);
    // lying: the turned box rests on the foot line
    const low = B.cy + Math.abs(B.w / 2 * Math.sin(tilt)) + Math.abs(B.h / 2 * Math.cos(tilt));
    const lie = 0.64 * H - 2 - (p.y + low);
    let dx = r.dx * px * (1 - k01(u, 0, 0.6)), dy = lie * (1 - lift);
    if (fly) dx -= sign * 14 * px * hump(u, 0, 0.45);
    let shut = 1 - k01(born, 0.7, 1);

    if (r.style === "strider") {   // out of the pale body: legs reach out, the body is pulled clear, the last legs follow
      const m = window.GenPale ? window.GenPale.mouth() : { x: G.sx(0), y: 0.64 * H - 80 };
      const out = k01(tt, 13.6, 14.1);
      born = 0.5 * k01(tt, 12.9, 13.6) + 0.3 * out + 0.2 * k01(tt, 14.1, 14.45);
      dx = (m.x - B.cx - p.x) * (1 - out);
      dy = (m.y - (p.y + B.cy)) * (1 - out);
      rot = tilt * 0.5 * (1 - out) + 5 * DEG * Math.sin((tt - 14.45) * 10 * Math.PI) * hump(tt, 14.45, 14.65);
      shut = 1 - k01(born, 0.7, 1);
    }
    if (r.style === "mound") {   // tips 5 deg on its right edge, drops, then 2.5 deg on its left
      const tip = (a, b, c) => k01(t, a, b) * (1 - clamp((t - b) / (c - b), 0, 1) ** 2);   // eased up, falls faster and faster
      born = k01(t, 0.3, 0.65);
      rot = tilt * (1 - k01(t, 0.1, 0.4)) + 5 * DEG * tip(0.33, 0.55, 0.67) - 2.5 * DEG * tip(0.69, 0.81, 0.91);
      dy = 0;
      dx = r.dx * px * (1 - k01(t, 0, 0.55));   // slides to its place before it drops
      dx += Math.sign(rot) * B.w / 2 * (1 - Math.cos(rot)) + B.h / 2 * Math.sin(rot);   // turns about the lower edge, not the middle
      shut = 1 - clamp((tt - 18.6) / 0.3, 0, 1) ** 2;
    }
    if (o.kind === "strider" || o.kind === "gentleman") p.rot -= (o.kind === "strider" ? 1 : -1) * 3 * DEG * hump(tt, 16.2, 17.4);   // they give way
    if (o.kind !== "mound") {   // the dome's drop jolts its neighbours
      const near = clamp(1 - Math.abs(p.x - domeEye().x) / (0.3 * G.W), 0, 1);
      dy -= (near > 0 ? 2 + 2 * near : 0) * hump(tt, 18.25, 18.42);
    }
    p.born = born >= 1 ? 1 : born;
    p.shut = shut;
    turn(o, p, tt);
    const q = { p: p, dx: dx, dy: dy, rot: rot, cx: B.cx, cy: B.cy };
    // the headless one: its lowest painted point stays on the deck until it stands (eased off over the last 0.2 s)
    if (r.style === "gent") q.dy += Math.max(0, 0.64 * H + 1 - bounds(o, q).y1) * (1 - k01(t, r.dur - 0.2, r.dur));
    // thrown out of the hill: from inside it, up a little, over, and down onto its own place, one small bounce
    const i = o.idx, land = 10.95 + 0.5 * ((i * 7) % 19) / 18, k = clamp((tt - 9.8) / (land - 9.8), 0, 1);
    if (k < 1) {
      const x1 = p.x + B.cx + dx, y1 = p.y + B.cy + dy;
      const x0 = G.sx(0) + (x1 - G.sx(0)) * 0.3, y0 = (fly || o.kind === "mound" ? 0.54 : 0.55) * H - ((i * 5) % 7) * 0.012 * H;
      const out = 1 - (1 - k) * (1 - k);
      q.dx += mix(x0, x1, out) - x1;
      q.dy += y0 + (y1 - y0) * k * k - 0.22 * H * k * (1 - k) - y1;
      q.rot += (i % 2 ? 1 : -1) * (1.2 + 0.25 * (i % 5)) * (1 - out) * (o.kind === "mound" ? 0.2 : 1);
    }
    q.dy -= 6 * px * hump(tt, land, land + 0.14);
    // nothing goes under the foot line; the landed mound also never leaves it
    const gap = 0.64 * H + 1 - bounds(o, q).y1;   // 1 px: the outline is read every other row
    q.dy += o.kind === "mound" && k >= 1 ? gap : Math.min(0, gap);
    // the swarmling's ball circles with G.t (0.8 rad/s, 0.2 h) and is measured at G.t 0: drawn held there until it lifts
    if (o.kind === "swarmling") {
      const a = 0.8 * G.t, rad = 0.2 * o.hf * H, ox = rad * (1 - Math.cos(a)) * p.scale, oy = -rad * Math.sin(a) * p.scale * p.sy;
      const c = Math.cos(q.rot + p.rot), s = Math.sin(q.rot + p.rot);
      q.dx += (ox * c - oy * s) * (1 - lift);
      q.dy += (ox * s + oy * c) * (1 - lift);
    }
    return q;
  }

  // the creature in pose q; below full tone it is painted off screen, darkened there, and kept while nothing about it changes
  const sprites = {};
  function chunk(ctx, o, q, tone) {
    const p = q.p, H = G.H;
    const lay = c => {
      c.translate(q.dx + p.x + q.cx, q.dy + p.y + q.cy);
      c.rotate(q.rot);
      c.translate(-q.cx, -q.cy);
      c.rotate(p.rot);
      c.scale(p.scale, p.scale * p.sy);
      c.translate(-p.x, -p.y);
      window.GenOld.PAINT[o.kind](c, o, p.x, p.y, o.hf * H, p);
    };
    if (tone >= 0.999) { ctx.save(); lay(ctx); ctx.restore(); return; }
    const M = ctx.getTransform();
    const key = [M.a, M.b, M.c, M.d, M.e, M.f, q.dx, q.dy, q.rot, q.cx, q.cy, p.x, p.y, p.rot, p.scale, p.sy, p.born, p.shut, p.gest, p.phase, o.hf * H, tone]
      .map(v => Math.round(v * 1000)).join() + "," + Math.round(G.t * 20);
    const s = sprites[o.kind] || (sprites[o.kind] = { c: document.createElement("canvas") });
    if (s.key !== key) {
      const b = bounds(o, q), m = 0.25 * o.hf * H + 8;   // room past the outline for what sways
      const at = [[b.x0 - m, b.y0 - m], [b.x1 + m, b.y0 - m], [b.x0 - m, b.y1 + m], [b.x1 + m, b.y1 + m]].map(v => M.transformPoint({ x: v[0], y: v[1] }));
      s.x = Math.max(0, Math.floor(Math.min(...at.map(v => v.x))));
      s.y = Math.max(0, Math.floor(Math.min(...at.map(v => v.y))));
      s.w = Math.min(ctx.canvas.width, Math.ceil(Math.max(...at.map(v => v.x)))) - s.x;
      s.h = Math.min(ctx.canvas.height, Math.ceil(Math.max(...at.map(v => v.y)))) - s.y;
      s.key = key;
      if (s.w > 0 && s.h > 0) {
        s.c.width = s.w; s.c.height = s.h;
        const c = s.c.getContext("2d");
        c.setTransform(M.a, M.b, M.c, M.d, M.e - s.x, M.f - s.y);
        lay(c);
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.globalCompositeOperation = "source-atop";
        c.fillStyle = `rgba(0,0,0,${1 - tone})`;
        c.fillRect(0, 0, s.w, s.h);
      }
    }
    if (s.w <= 0 || s.h <= 0) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(s.c, s.x, s.y);
    ctx.restore();
  }

  function draw(ctx, tt) {
    const O = window.GenOld, H = G.H, gt = G.t;
    // idle runs 1.15 s ahead, eases out 18.3 to 18.6 and rests on the clock's value at 19.6, so the march takes it up unbroken
    const x = clamp(tt - STILL, 0, 0.3);
    const idle = gt - tt + 1.15 + (tt < STILL ? tt : STILL + x - x * x / 0.6);
    O.windAt(idle);
    ctx.save();
    // GenBurst lays the hill's foot under the bridge until 10.2: chunks keep behind it by stopping at its front layer's lower edge
    ctx.beginPath(); ctx.rect(0, 0, G.W, H * (0.575 + 0.085 * k01(tt, 9.8, 10.2))); ctx.clip();
    for (const idx of O.ORDER) {
      const o = O.ROSTER[idx], r = T[o.kind];
      if (O.CUT[o.kind] || !r) continue;
      G.t = tt < r.t0 ? idle + r.t0 - tt : idle;   // chunks lie dead still until their turn
      const q = pose(o, tt), p = q.p;
      // 0.55 of its own tone as a chunk, full after 0.4 s in three hard steps
      const tone = 0.55 + 0.15 * Math.ceil(clamp((tt - r.t0) / 0.4, 0, 1) * 3);
      ctx.save();
      if (o.kind === "strider") { ctx.beginPath(); ctx.rect(0, 0, G.W, 0.64 * H + 1); ctx.clip(); }   // its reaching legs stop at the bridge
      chunk(ctx, o, q, tone);
      ctx.restore();
    }
    ctx.restore();
    G.t = gt;
  }

  return { on, draw, warm, turn, pose, bounds, TABLE: T };
})();

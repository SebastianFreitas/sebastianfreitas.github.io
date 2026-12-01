/* genesis-rootwomb.js — the womb seen from outside in the Root scene (beats
   root and enter): a body made of many bodies fighting over it, a storm of
   flesh. About 52 flat polygon body pieces (torsos, limbs, hands, jaws, ribs,
   backs) in hard reds shove, slide and overlap on a loop inside the womb's
   footprint. Rough pass: no face, no gradients, no glow. Its own palette, so
   later Rex or soup changes never leak in. Reduced motion holds it still. */
window.GenRootWomb = (function () {
  const G = window.Gen;
  const { clamp, mulberry } = Util;

  // copied from GenSoup.PAL / genesis-flesh.js values, darkest to lightest
  const R = ["#1a0407", "#2a0a10", "#3a0d12", "#4a141c", "#5c1114", "#6b2029", "#8e3037", "#a03b3a"];
  const SHADOW = "#1a0407", BASE = "#2a0a10";

  const N = 52;
  const pieces = [];   // fixed list, built once
  const layers = [];   // the dark layers, built once
  let base = null;   // the lumpy dark mass under the pieces: 24 unit-ellipse points

  function jit(r, a) { return (r() - 0.5) * 2 * a; }

  // unit-length shapes along x from -1 to 1
  function shape(kind, r) {
    const p = [];
    if (kind === 0) {          // torso: shoulders, waist
      [[-1, -.45], [-.5, -.62], [.3, -.5], [1, -.3], [1, .3], [.3, .55], [-.5, .62], [-1, .4]].forEach(v => p.push(v[0] + jit(r, .08), v[1] + jit(r, .08)));
    } else if (kind === 1) {   // limb with an elbow
      const b = jit(r, .3);
      [[-1, -.12], [-.2, -.2 + b], [.6, -.14], [1, -.1], [1, .1], [.6, .16], [-.2, .22 + b], [-1, .14]].forEach(v => p.push(v[0] + jit(r, .05), v[1] + jit(r, .05)));
    } else if (kind === 2) {   // hand: palm and four spread fingers
      p.push(-1, -.2, -.6, -.45);
      for (let k = 0; k < 4; k++) {
        const a = -0.9 + k * 0.6, w = 0.14;
        p.push(0.1 + Math.cos(a) * .4 + jit(r, .04), Math.sin(a) * .5 - w, 0.1 + Math.cos(a) * 1.0 + jit(r, .1), Math.sin(a) * 1.0 + jit(r, .1), 0.1 + Math.cos(a) * .4, Math.sin(a) * .5 + w);
      }
      p.push(-.6, .45, -1, .2);
    } else if (kind === 3) {   // jaw: wedge with a notched edge
      p.push(-1, -.2, 1, -.5);
      for (let k = 0; k < 5; k++) p.push(0.8 - k * 0.32, (k % 2 ? 0.0 : 0.22) + jit(r, .04));
      p.push(-.2, .65, -1, .3);
    } else if (kind === 4) {   // rib: a curved band
      for (let k = 0; k <= 5; k++) { const a = -1.2 + k * .48; p.push(Math.sin(a) * 1.0, -Math.cos(a) * .7 + .5); }
      for (let k = 5; k >= 0; k--) { const a = -1.2 + k * .48; p.push(Math.sin(a) * 0.85, -Math.cos(a) * .55 + .5 + .08); }
    } else {                   // back: a hump with spine bumps
      p.push(-1, .5);
      for (let k = 0; k <= 8; k++) { const a = k / 8 * Math.PI; p.push(-Math.cos(a) * 1.0, -Math.sin(a) * .8 - (k % 2 ? .07 : 0) + jit(r, .03)); }
      p.push(1, .5);
    }
    return p;
  }

  (function build() {
    const r = mulberry(7717);
    for (let i = 0; i < N; i++) {
      // homes fill the ellipse; the last third sit on the rim so the outline is made of parts
      const rim = i >= N * 0.62;
      const rad = rim ? 0.78 + r() * 0.2 : Math.sqrt(r()) * 0.75;
      const ang = r() * 6.2832;
      const hx = Math.cos(ang) * rad, hy = Math.sin(ang) * rad;
      const kind = Math.floor(r() * 6);
      const long = kind === 1 ? 0.5 : kind === 4 ? 0.4 : 0.32;
      // rim pieces push straight out and back; inner ones shove across the mass
      const dx = rim ? Math.cos(ang) : Math.cos(r() * 6.2832), dy = rim ? Math.sin(ang) : Math.sin(r() * 6.2832);
      pieces.push({
        v: shape(kind, r), hx, hy, size: long * (0.7 + r() * 0.6),
        rot: rim ? ang + (r() - 0.5) * 1.6 : r() * 6.2832, flip: r() < 0.5 ? -1 : 1,
        dx, dy, amp: rim ? 0.10 + r() * 0.16 : 0.12 + r() * 0.30,
        f: 0.5 + r() * 0.9, f2: 0.4 + r() * 0.8, ph: r() * 6.2832, ph2: r() * 6.2832,
        c: 2 + Math.floor(r() * 6),
      });
    }
    // darkest pieces first, so the bright ones crowd the front
    pieces.sort((a, b) => a.c - b.c);
    base = [];
    for (let k = 0; k < 24; k++) base.push(r());
    // the dark layers: three torn layers, each a ragged hole and 16 flaps (the same piece shapes) round its edge
    for (let k = 0; k < 3; k++) {
      const hole = [], flaps = [];
      for (let j = 0; j < 14; j++) hole.push(0.85 + r() * 0.3);
      for (let j = 0; j < 16; j++) flaps.push({ a: (j + r() * 0.6) / 16 * 6.2832, rad: 0.95 + r() * 0.25, sz: 0.2 + r() * 0.12, rot: (r() - 0.5) * 2.4, flip: r() < 0.5 ? -1 : 1, i: Math.floor(r() * N), c: 3 - k + Math.floor(r() * 3) });
      layers.push({ hole, flaps });
    }
  })();

  function polyPath(ctx, v, x, y, s, rot, flip) {
    const cr = Math.cos(rot), sr = Math.sin(rot);
    ctx.beginPath();
    for (let k = 0; k < v.length; k += 2) {
      const lx = v[k] * s, ly = v[k + 1] * s * flip;
      const px = x + lx * cr - ly * sr, py = y + lx * sr + ly * cr;
      k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath();
  }

  /* draws into the womb's footprint (geom = GenFlesh.fleshGeom) and returns it, the
     same object the old womb returned for the old ones, the gods and the camera */
  function draw(ctx, geom, vis) {
    if (vis < 0.02) return null;
    const { cx, cy, rx, ry } = geom;
    const tt = G.reduced ? 0 : Math.floor(G.t * 8) / 8;   // held steps, still when reduced
    const sq = Math.sqrt(rx * ry);
    ctx.save();
    ctx.globalAlpha = vis;
    // the lumpy dark mass underneath: the outline swells wherever a part shoves out
    ctx.fillStyle = BASE;
    ctx.beginPath();
    for (let k = 0; k < 24; k++) {
      const a = k / 24 * 6.2832, w = 0.86 + base[k] * 0.14 + 0.07 * Math.sin(tt * 0.9 + k * 2.3);
      const x = cx + Math.cos(a) * rx * w, y = cy + Math.sin(a) * ry * w;
      k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < N; i++) {
      const p = pieces[i];
      const w = Math.sin(tt * p.f + p.ph), w2 = Math.sin(tt * p.f2 + p.ph2);
      let nx = p.hx + p.dx * p.amp * w, ny = p.hy + p.dy * p.amp * w;
      // keep each piece inside the outline: its centre may not go further out than the outline minus its reach (a bulge, never a spear)
      const lim = Math.max(0.2, 1.04 - 0.8 * p.size * 1.14), d = Math.hypot(nx, ny);
      if (d > lim) { nx *= lim / d; ny *= lim / d; }
      const x = cx + nx * rx, y = cy + ny * ry;
      const s = sq * p.size * (1 + 0.14 * w2), rot = p.rot + 0.4 * w2;
      polyPath(ctx, p.v, x + s * 0.07, y + s * 0.06, s, rot, p.flip);   // hard cast shadow on the neighbour below
      ctx.fillStyle = SHADOW;
      ctx.fill();
      polyPath(ctx, p.v, x, y, s, rot, p.flip);
      ctx.fillStyle = R[p.c - 1];
      ctx.fill();
      ctx.save();
      ctx.clip();
      polyPath(ctx, p.v, x - s * 0.22, y - s * 0.12, s, rot, p.flip);   // light from the left: the lit band is the shifted copy
      ctx.fillStyle = R[p.c];
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    return geom;
  }

  /* beat enter, the plunge (q 0..1): the storm's own flat pieces rush out past the edges of the frame, centred
     on the spot he went in, growing as they go and darker each step. No single big shape: each is capped. */
  function rush(ctx, W, H, q) {
    const qq = Math.round(clamp(q, 0, 1) * 6) / 6;   // held steps of an eighth of a second or so
    const cx = W * 0.5, cy = H * 0.5, D = Math.hypot(W, H) * 0.5, dark = Math.floor(qq * 5);
    ctx.save();
    for (let i = 0; i < N; i++) {
      const p = pieces[i], fr = ((i * 7) % 13 + 1) / 13;
      const rho = D * (0.1 + fr * (0.45 + 1.5 * qq)), a = i * 2.39996;
      if (rho > 1.35 * D) continue;
      const x = cx + Math.cos(a) * rho, y = cy + Math.sin(a) * rho * 0.8;
      const s = Math.min(0.3 * D, D * (0.05 + 0.08 * fr) * (1 + 2.2 * qq)), rot = p.rot + a;
      polyPath(ctx, p.v, x + s * 0.07, y + s * 0.06, s, rot, p.flip);
      ctx.fillStyle = SHADOW;
      ctx.fill();
      polyPath(ctx, p.v, x, y, s, rot, p.flip);
      ctx.fillStyle = R_(p.c - 1 - dark);
      ctx.fill();
      ctx.save();
      ctx.clip();
      polyPath(ctx, p.v, x - s * 0.22, y - s * 0.12, s, rot, p.flip);
      ctx.fillStyle = R_(p.c - dark);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  /* beat enter, the dark layer (u 0..1 over its last half): three more layers of the same flat pieces, each darker and each parting
     in turn, until the last opens onto the inside (inside() paints it, the soup's first frame).
     Holes nest: the front one is the widest, so through it we see the next layer, and so on. */
  const PLATE = ["", "#3a0d12", "#2a0a10"];
  function tear(ctx, W, H, u, inside) {
    const q = Math.round(clamp(u, 0, 1) * 20) / 20;   // held steps of an eighth of a second
    const cx = W * 0.5, cy = H * 0.5, D = Math.hypot(W, H) * 0.5;
    const rad = k => 0.12 * D * Math.exp(4.2 * (q - 0.15 * k));
    const holePath = k => {
      const R = rad(k), h = layers[k].hole;
      ctx.beginPath();
      for (let j = 0; j < 14; j++) {
        const a = j / 14 * 6.2832 + k * 0.5, x = cx + Math.cos(a) * R * h[j], y = cy + Math.sin(a) * R * h[j];
        j ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.closePath();
    };
    const flaps = k => {
      const R = rad(k), s0 = R * 1;
      layers[k].flaps.forEach(f => {
        const x = cx + Math.cos(f.a) * R * f.rad, y = cy + Math.sin(f.a) * R * f.rad;
        const s = s0 * f.sz, rot = f.a + f.rot, v = pieces[f.i].v;
        polyPath(ctx, v, x + s * 0.07, y + s * 0.06, s, rot, f.flip);
        ctx.fillStyle = SHADOW;
        ctx.fill();
        polyPath(ctx, v, x, y, s, rot, f.flip);
        ctx.fillStyle = R_(f.c - 1);
        ctx.fill();
        ctx.save();
        ctx.clip();
        polyPath(ctx, v, x - s * 0.22, y - s * 0.12, s, rot, f.flip);
        ctx.fillStyle = R_(f.c);
        ctx.fill();
        ctx.restore();
      });
    };
    const level = k => {
      ctx.save();
      holePath(k);
      ctx.clip();
      if (k === 2) inside();
      else { ctx.fillStyle = PLATE[k + 1]; ctx.fillRect(0, 0, W, H); level(k + 1); }
      ctx.restore();
      flaps(k);
    };
    level(0);
  }
  const R_ = i => R[clamp(i, 0, 7)];

  return { draw, tear, rush };
})();

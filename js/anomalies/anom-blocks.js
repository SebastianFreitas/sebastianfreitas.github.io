/* anomalies: blocks family. 33 Cut Blocks: pieces of the sky, each a cluster of cracked shards, push out of their places, drift, turn and slot back. */
(function () {
  "use strict";

  const A = window.Anomalies;
  const HOLE = "#05070a", LIT = "#51646d", FACE = "rgba(122,146,158,0.13)";
  const PUSH = 0.04, OUT = 0.45, BACK = 0.6;
  /* per form: how often it is rolled, its turn in degrees */
  const FORMS = {
    edge: { weight: 3, turn: [4, 25] },
    ribbon: { weight: 3, turn: [4, 25] },
    veil: { weight: 2, turn: [4, 25] },
    patch: { weight: 2, turn: [20, 160] },
    scatter: { weight: 2, turn: [20, 160] },
  };
  const AREA = 140000 / (1440 * 900);   // the boxes of one hit, as a share of the screen

  const ease = q => q <= 0 ? 0 : q >= 1 ? 1 : q * q * (3 - 2 * q);
  const depth = v => v.H * 0.024;
  const roll = (r, a, b) => a + (b - a) * r();

  /* n times from at, unevenly spaced, in shuffled order */
  function times(r, n, at, least, most) {
    const t = [at];
    for (let i = 1; i < n; i++) t.push(t[i - 1] + roll(r, least, most));
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1)), x = t[i];
      t[i] = t[j]; t[j] = x;
    }
    return t;
  }

  /* one form for the whole hit; each piece is shrunk until the hit's boxes stay within AREA */
  function start(S, v) {
    const r = v.kit.rng(S.seed), W = v.W, H = v.H, names = Object.keys(FORMS);
    let q = r() * names.reduce((s, x) => s + FORMS[x].weight, 0);
    const form = names.find(x => (q -= FORMS[x].weight) < 0);
    const f = FORMS[form], c = r(), n = c < 0.25 ? 2 : c < 0.7 ? 3 : 4;
    const share = AREA * W * H / n, most = 2 * Math.sqrt(share);   // the longest a side may be
    const out = times(r, n, 0, 0.012, 0.055), home = times(r, n, BACK, 0.02, 0.08);
    S.pieces = [];
    for (let i = 0; i < n; i++) {
      const M = v.kit.foot.make(S, "blocks", v, { seed: (r() * 4294967296) >>> 0, form, cell: 2, stages: 1, scale: 2, eat: [0.9, 1.5], maxW: most, maxH: most });
      const s = Math.min(1, Math.sqrt(share / (M.tw * M.th)) / M.cell), w = M.tw * M.cell * s, h = M.th * M.cell * s;
      /* an edge piece peels away from its edge, the rest drift loosely towards mid-screen */
      const mid = M.y + M.h / 2, x = M.x + (M.w - w) / 2;
      const y = form !== "edge" ? mid - h / 2 : mid < H / 2 ? 0 : H - h;
      const to = form === "edge" ? (mid < H / 2 ? 1 : -1) * Math.PI / 2 + roll(r, -0.6, 0.6)
        : Math.atan2(H / 2 - mid, W / 2 - x - w / 2) + roll(r, -1.2, 1.2);
      const far = H * roll(r, 0.06, 0.3);
      const turn = (r() < 0.5 ? -1 : 1) * roll(r, f.turn[0], f.turn[1]) * Math.PI / 180;
      S.pieces.push({ M, x, y, w, h, t0: out[i], b: home[i], dx: Math.cos(to) * far, dy: Math.sin(to) * far, turn, hole: null, lit: null, img: null, k: 0, m: 0, ang: 0 });
    }
  }

  /* k how far it stands out 0..1, m how far along its drift, ang its turn; false once home */
  function pose(p, u) {
    if (u <= p.t0) return false;
    p.k = ease((u - p.t0) / PUSH);
    p.m = ease((u - p.t0 - PUSH) / (OUT - p.t0 - PUSH));
    p.ang = p.turn * p.m;
    if (u <= p.b) return true;
    const q = (u - p.b) / 0.1, home = ease(q / 0.8);
    p.m = 1 - home;
    p.ang = p.turn * (1 - home);
    p.k = 1 - ease((q - 0.8) / 0.2);
    return q < 1;
  }

  function tint(mask, tone) {
    const c = document.createElement("canvas"), g = c.getContext("2d");
    c.width = mask.width; c.height = mask.height;
    g.drawImage(mask, 0, 0);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = tone;
    g.fillRect(0, 0, c.width, c.height);
    return c;
  }

  /* the mask's covered texels [x, y, w, h], one texel wider all round: all that needs blitting */
  function bounds(mask) {
    const W = mask.width, H = mask.height, c = document.createElement("canvas");
    c.width = W; c.height = H;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(mask, 0, 0);
    const d = g.getImageData(0, 0, W, H).data;
    let l = W, t = H, r = -1, b = -1;
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++)
        if (d[(y * W + x) * 4 + 3]) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = y; }
    if (r < 0) return [0, 0, W, H];
    l = Math.max(0, l - 1); t = Math.max(0, t - 1);
    return [l, t, Math.min(W, r + 2) - l, Math.min(H, b + 2) - t];
  }

  /* the piece's box of sky, cut to its mask; the hole sprite is baked the first time */
  function cut(v, p, i) {
    const M = p.M, mask = v.kit.foot.at(M, 1), k = v.dpr;
    if (!mask) return null;
    if (!p.hole) { p.hole = tint(mask, HOLE); p.lit = tint(mask, LIT); p.crop = bounds(mask); }
    const img = v.kit.grab(330 + i, p.x * k, p.y * k, Math.round(p.w * k), Math.round(p.h * k)), g = img.getContext("2d");
    g.fillStyle = FACE;   // out of the sky it catches a little light, or it would vanish against it
    g.globalAlpha = p.k;
    g.fillRect(0, 0, img.width, img.height);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "destination-in";
    g.drawImage(mask, 0, 0, img.width, img.height);
    g.globalCompositeOperation = "source-over";
    return img;
  }

  /* the covered part of img, a sprite of the whole box, drawn where it falls with the box at x, y */
  function blit(ctx, p, img, x, y) {
    const [l, t, w, h] = p.crop, a = img.width / p.M.tw, b = img.height / p.M.th;
    const sx = Math.floor(l * a), sy = Math.floor(t * b), sw = Math.ceil((l + w) * a) - sx, sh = Math.ceil((t + h) * b) - sy;
    const u = p.w / img.width, q = p.h / img.height;
    ctx.drawImage(img, sx, sy, sw, sh, x + sx * u, y + sy * q, sw * u, sh * q);
  }

  /* the piece turned about its box centre: a lit lip up-left, then the face */
  function piece(ctx, p, d) {
    const { w, h } = p, t = d * p.k, lip = 1.6 * p.k;
    const cx = p.x + w / 2 + p.dx * p.m - t * 0.6, cy = p.y + h / 2 + p.dy * p.m - t * 0.6;
    for (const [img, o] of [[p.lit, -lip], [p.img, 0]]) {
      ctx.save();
      ctx.translate(cx + o, cy + o);
      ctx.rotate(p.ang);
      blit(ctx, p, img, -w / 2, -h / 2);
      ctx.restore();
    }
  }

  A.reg({
    n: 33, name: "Cut Blocks", fam: "blocks", layer: "under", cost: 2, life: [7, 9], inst: "radar", bend: { jitter: 0.5 },
    line: S => `${S.pieces.length} sections of sky out of place · weight 0 · edges clean`,
    start,
    under(ctx, S, v) {
      if (v.a <= 0 || !S.pieces) return;
      const d = depth(v);
      /* every piece is copied before any hole is cut */
      S.pieces.forEach((p, i) => { p.img = pose(p, v.u) ? cut(v, p, i) : null; });
      const out = S.pieces.filter(p => p.img);
      ctx.save();
      ctx.globalAlpha = v.a;
      for (const p of out) blit(ctx, p, p.hole, p.x, p.y);
      for (const p of out) piece(ctx, p, d);
      ctx.restore();
    },
  });
})();

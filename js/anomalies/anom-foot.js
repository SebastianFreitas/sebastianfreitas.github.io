/* anomalies: the footprint. kit.foot.make(S, key, v, o) rolls a form and its
   place from one seed and a piece of the key's pattern PNG from another, and
   builds a mask of them: the form says where, the pattern draws the edges and
   punches the holes. at(M, g) is that mask at growth g. Lengths are CSS px. */
(function () {
  "use strict";

  const A = window.Anomalies, kit = A.kit;
  const KEYS = ["static", "blocks", "smoke", "bent", "sink", "slow", "rain", "bolt", "motes",
    "bugs", "copy", "leaks", "glass", "farblast", "chain", "swell"];
  const TEXELS = 150000;                /* most per mask */
  const CUT = 0.1, RAMP = 0.03;         /* kept above CUT; the alpha ramp round it */
  const HOLD = 0.5;                     /* how far back the first stages are held */
  const TAU = Math.PI * 2;
  const log = [];

  const roll = (R, a, b) => a + (b - a) * R();

  // the patterns, from art/anom next to this script's js/ folder
  const base = document.currentScript ? new URL("../../art/anom/", document.currentScript.src).href : "../art/anom/";
  const img = {}, loads = {};           /* img[key] is set once it has loaded */

  function load(key) {
    return loads[key] || (loads[key] = new Promise(function (res) {
      const im = new Image();
      im.onload = function () { img[key] = im; res(); };
      im.onerror = function () { console.warn("anom-foot: no pattern " + im.src); res(); };
      im.src = base + key + ".png";
    }));
  }

  const warm = keys => Promise.all((keys || KEYS).map(load)).then(function () {});

  /* the two work canvases the field and the pattern piece are read back from */
  const field = document.createElement("canvas"), piece = document.createElement("canvas");

  /* reused between builds: the stages' pixels, and the eaten share per pattern byte */
  let stagePx = new Uint32Array(0);
  const bite = new Float64Array(256);

  function sized(c, w, h) {
    c.width = w; c.height = h;
    return c.getContext("2d", { willReadFrequently: true });
  }

  function pick(R, weights) {
    const names = kit.forms.NAMES;
    const w = names.map(n => weights && weights[n] !== undefined ? weights[n] : 1);
    let q = R() * w.reduce((s, x) => s + x, 0);
    for (let i = 0; i < names.length; i++) {
      q -= w[i];
      if (q < 0) return names[i];
    }
    return names[names.length - 1];
  }

  /* the pattern laid along each spine in short slices, stretched along it and squeezed across */
  function lay(p, pat, im, M, strips, P) {
    const SLICES = 300, cell = M.cell;
    for (const { pts, wide } of strips) {
      const n = pts.length - 1, total = pts[n][2], step = total / SLICES;
      const across = wide * P.across, long = Math.max(across * P.along, total / 2);   // a tile repeats twice at most
      const half = wide / 2 + 2 * cell + 4;
      pat.setTransform(new DOMMatrix()
        .scale(P.fx * long / im.width, P.fy * across / im.height)
        .translate(-P.ox * im.width, -P.oy * im.height));
      p.fillStyle = pat;
      let last = null;
      for (let i = 0; i < SLICES; i++) {
        const at = (i + 0.5) / SLICES * n, j = Math.floor(at), a = pts[j], b = pts[j + 1], t = at - j;
        const head = Math.atan2(b[1] - a[1], b[0] - a[0]), mid = (i + 0.5) * step;
        /* long enough to close the wedge a bend opens at the outer edge */
        const bend = last === null ? 0 : Math.abs(Math.atan2(Math.sin(head - last), Math.cos(head - last)));
        const reach = step / 2 + half * bend + 1;
        last = head;
        p.setTransform(1 / cell, 0, 0, 1 / cell, -M.x / cell, -M.y / cell);
        p.translate(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t);
        p.rotate(head);
        p.translate(-mid, 0);
        p.fillRect(mid - reach, -half, 2 * reach, 2 * half);
      }
    }
  }

  function build(M, plan, P, W, H) {
    const tw = M.tw, th = M.th, cell = M.cell, im = img[M.key];
    const f = sized(field, tw, th);
    f.scale(1 / cell, 1 / cell);
    f.translate(-M.x, -M.y);
    plan.paint(f);

    const p = sized(piece, tw, th), pat = p.createPattern(im, "repeat");
    if (P.along && plan.strips.length) lay(p, pat, im, M, plan.strips, P);
    else {
      pat.setTransform(new DOMMatrix()
        .scale(1 / cell)
        .rotate(P.turn * 360 / TAU)
        .scale(P.fx * P.k, P.fy * P.k)
        .translate(-P.ox * im.width, -P.oy * im.height));
      p.fillStyle = pat;
      p.fillRect(0, 0, tw, th);
    }

    const F = f.getImageData(0, 0, tw, th).data, T = p.getImageData(0, 0, tw, th).data;
    const gain = M.gain;
    const n = M.n, cells = tw * th, out = [], px = [], hold = [];
    if (stagePx.length < n * cells) stagePx = new Uint32Array(n * cells);
    stagePx.fill(0, 0, n * cells);
    for (let s = 0; s < n; s++) {
      px.push(stagePx.subarray(s * cells, (s + 1) * cells));   // white, alpha in the top byte
      out.push(new ImageData(new Uint8ClampedArray(stagePx.buffer, s * cells * 4, cells * 4), tw, th));
      hold.push((1 - (s + 1) / n) * HOLD);
    }
    /* what a pattern byte eats out of the field */
    for (let t = 0; t < 256; t++) {
      let q = t / 255;
      if (gain !== 1) q = Math.max(0, Math.min(1, (q - 0.5) * gain + 0.5));
      bite[t] = M.eat * (1 - q);
    }
    let kept = 0;
    const depth = M.depth = new Uint8Array(cells);
    for (let i = 0; i < cells; i++) {
      const field = F[i * 4 + 3];
      if (!field) continue;
      const v = field / 255 - bite[T[i * 4]];
      if (v > CUT) depth[i] = 1 + Math.round(254 * Math.min(1, (v - CUT) / HOLD));
      /* the holds fall stage by stage, so only the leading stages can be empty */
      for (let s = n - 1; s >= 0; s--) {
        const a = (v - hold[s] - CUT) / RAMP + 0.5;
        if (!(a > 0)) break;
        const byte = a < 1 ? Math.round(a * 255) : 255;
        px[s][i] = (byte << 24 | 0xFFFFFF) >>> 0;
        if (s === n - 1) kept += byte;
      }
    }
    M.stages = out.map(data => {
      const c = document.createElement("canvas");
      c.width = tw; c.height = th;
      c.getContext("2d").putImageData(data, 0, 0);
      return c;
    });
    M.work = document.createElement("canvas");
    M.work.width = tw; M.work.height = th;
    M.cov = kept / 255 * cell * cell / (W * H);
    M.ok = true;
    log.push(M.rec = { key: M.key, form: M.form, box: [M.x, M.y, M.w, M.h], cov: M.cov, eat: M.eat });
    if (log.length > 12) log.shift();
  }

  function make(S, key, v, o) {
    o = o || {};
    const seed = o.seed === undefined ? S.seed : o.seed;
    const pseed = o.pseed === undefined ? seed : o.pseed;
    const salt = Math.imul(KEYS.indexOf(key) + 1, 0x9E3779B1); // two effects on one seed must not share a shape or place
    const R = kit.rng(seed ^ salt);
    const rolled = pick(R, o.forms), name = o.form || rolled;
    const plan = kit.forms.plan(name, R, v.W, v.H, { scale: o.scale, maxW: o.maxW, maxH: o.maxH, thick: o.thick });

    /* salted: with pseed = seed the piece must not repeat the form's rolls */
    const Q = kit.rng(pseed ^ salt ^ 0x5BD1E995);
    const turn = o.turn || [0, TAU], eat = o.eat || [0.9, 2], k = o.k || [1.5, 5];
    const P = { ox: Q(), oy: Q(), k: roll(Q, k[0], k[1]), turn: roll(Q, turn[0], turn[1]), fx: Q() < 0.5 ? -1 : 1, fy: Q() < 0.5 ? -1 : 1 };

    let cell = Math.max(o.cell || 4, Math.sqrt(plan.w * plan.h / TEXELS));
    const size = () => [Math.max(1, Math.ceil(plan.w / cell)), Math.max(1, Math.ceil(plan.h / cell))];
    let [tw, th] = size();
    while (tw * th > TEXELS) { cell *= 1.01; [tw, th] = size(); }

    const M = { ok: false, key, form: name, x: plan.x, y: plan.y, w: plan.w, h: plan.h, cell, eat: roll(Q, eat[0], eat[1]), gain: o.gain === undefined ? 1 : o.gain, cov: 0, tw, th, n: o.stages || 4, stages: null, work: null, dead: false };
    /* one tile is this many trail widths across, and `along` times that along it */
    if (o.along) { P.across = roll(Q, 0.65, 1.1); P.along = roll(Q, o.along[0], o.along[1]); }
    (S.feet || (S.feet = [])).push(M);
    const W = v.W, H = v.H;
    if (img[key]) build(M, plan, P, W, H);
    else load(key).then(function () { if (img[key] && !M.dead) build(M, plan, P, W, H); });
    return M;
  }

  function at(M, g) {
    if (!M.ok || !(g > 0)) return null;
    const n = M.n;
    if (g >= 1) return M.stages[n - 1];
    const t = g * n, lo = Math.floor(t), c = M.work.getContext("2d");
    c.clearRect(0, 0, M.tw, M.th);
    c.globalAlpha = 1;
    if (lo) c.drawImage(M.stages[lo - 1], 0, 0);
    c.globalAlpha = t - lo;
    if (t > lo) c.drawImage(M.stages[lo], 0, 0);
    return M.work;
  }

  /* the growth at which a screen point comes in, -1 when the mask never covers it */
  function when(M, x, y) {
    if (!M.ok || x < M.x || y < M.y || x >= M.x + M.w || y >= M.y + M.h) return -1;
    const d = M.depth[Math.floor((y - M.y) / M.cell) * M.tw + Math.floor((x - M.x) / M.cell)];
    return d ? 1 - (d - 1) / 254 : -1;
  }

  function free(S) {
    if (!S.feet) return;
    for (const M of S.feet) {
      for (const c of M.stages || []) c.width = c.height = 0;
      if (M.work) M.work.width = M.work.height = 0;
      M.depth = null;
      M.ok = false; M.dead = true;
    }
    S.feet.length = 0;
  }

  /* when a sighting ends its masks are freed */
  const reg = A.reg;
  A.reg = function (def) {
    const end = def.end;
    def.end = function (S, v) {
      try { if (end) end(S, v); }
      finally { free(S); }
    };
    reg(def);
  };

  kit.foot = { KEYS, warm, make, at, when, log };
})();

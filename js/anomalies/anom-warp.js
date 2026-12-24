/* anomalies: warp family. 31 Bent Space: one footprint of sky lifts and ripples.
   32 Sink: a footprint of sky slips down three darkening ledges to a black floor. */
(function () {
  "use strict";

  const A = window.Anomalies;
  const TAU = Math.PI * 2, HOLE = "#05070a", TINT = "#7a929e";

  const smooth = k => { const x = Math.max(0, Math.min(1, k)); return x * x * (3 - 2 * x); };

  const PAD = 12;   // CSS px round a mask's box that its torn edge may reach

  /* the four stages of M, each cut into short columns, then rows, slipped against their
     neighbours, so no outline runs straight. Scratch `slot` to slot + 5, CSS px. A box on the
     screen's edge only slips toward it */

  function tearStage(v, M, slot, seed, stage) {
    const w = Math.round(M.w), h = Math.round(M.h), W = w + 2 * PAD, H = h + 2 * PAD;
    const to = (lo, hi) => hi ? 1 : lo ? -1 : 0;
    const down = to(M.y < 1, M.y + M.h > v.H - 1), right = to(M.x < 1, M.x + M.w > v.W - 1);
    const blank = i => { const c = v.kit.scratch(slot + i, W, H); c.getContext("2d").clearRect(0, 0, W, H); return c; };
    const flat = blank(4), mid = blank(5), out = blank(stage);
    flat.getContext("2d").drawImage(v.kit.foot.at(M, (stage + 1) / 4), PAD, PAD, w, h);
    /* every stage is slipped alike, so they stay one inside the next */
    const r = v.kit.rng(seed ^ 0x7ea5);
    const pass = (from, onto, len, side, draw) => {
      const g = onto.getContext("2d");
      for (let a = 0, i = 0; a < len; i++) {
        const wide = Math.min(len - a, Math.round(roll(r, 5, 11)));
        const odd = i % 2, off = Math.round(side ? side * (odd ? roll(r, 6, 9) : roll(r, 0, 3)) : (odd ? 1 : -1) * roll(r, 2, 6));
        draw(g, from, a, wide, off);
        a += wide;
      }
    };
    pass(flat, mid, W, down, (g, c, a, wide, off) => g.drawImage(c, a, 0, wide, H, a, off, wide, H));
    pass(mid, out, H, right, (g, c, a, wide, off) => g.drawImage(c, 0, a, W, wide, off, a, W, wide));
    return out;
  }

  /* ---- 31 Bent Space ---- */
  /* per form: the scale asked for and the most of W and H it may take. No veil (ruler-straight
     top) and no edge (it sits under the top bar or the instruments) */
  const BOX = { ribbon: [1.3, 0.78, 0.56], patch: [3, 0.44, 0.58], scatter: [3, 0.80, 0.60] };
  const WEIGHTS = { ribbon: 4, patch: 3, scatter: 2 };
  const CLEAR = window.Anomalies.kit.CLEAR;
  const STEP = 8;   // CSS px neighbouring strips may differ by
  const RATE = 15;   // motion steps a second; the frames between redraw the kept layer
  const COV = [0.034, 0.115, 0.065];   // the mask's least and most share of the screen, and the one aimed at

  const roll = (r, a, b) => a + (b - a) * r();

  /* the first seed from S.seed whose form leaves no side on the screen's edge: only such a box
     can move into the clear view without showing a cut end. kit.foot.make rolls the same way */
  function inside(v, seed, form, o) {
    const salt = Math.imul(v.kit.foot.KEYS.indexOf("bent") + 1, 0x9E3779B1);
    for (let i = 0; i < 40; i++, seed += 7919) {
      const R = v.kit.rng(seed ^ salt);
      R();
      const p = v.kit.forms.plan(form, R, v.W, v.H, o);
      if (p.x > 1 && p.y > 1 && p.x + p.w < v.W - 1 && p.y + p.h < v.H - 1) break;
    }
    return seed;
  }

  function start(S, v) {
    S.dir = v.vel < 0 ? -1 : 1;
    const r = v.kit.rng(S.seed), names = Object.keys(WEIGHTS);
    let q = r() * names.reduce((s, x) => s + WEIGHTS[x], 0);
    const form = names.find(x => (q -= WEIGHTS[x]) < 0), ribbon = form === "ribbon";
    const level = r() < 0.5 ? 0 : Math.PI;
    const o = {
      form, scale: BOX[form][0], maxW: BOX[form][1] * v.W, maxH: BOX[form][2] * v.H, turn: [level - 0.35, level + 0.35],
      cell: 2, stages: 4, gain: 2, eat: [0.15, 0.35], k: [0.8, 1.6],
      thick: ribbon ? 6 : undefined, along: ribbon ? [3, 6] : undefined,
    };
    o.seed = inside(v, S.seed, form, o);
    S.o = o;
    S.M = v.kit.foot.make(S, "bent", v, o);
    S.builds = 1;
    S.long = roll(r, 0.35, 0.9);
    const f2 = roll(r, 1.7, 2.6);
    S.second = roll(r, 0.3, 0.5);
    S.speed = roll(r, 0.5, 1.1);
    S.phase = r() * TAU; S.phase2 = r() * TAU;
    S.peak = roll(r, 0.4, 0.6);
    S.tint = roll(r, 0.13, 0.19);
    S.shade = roll(r, 0.6, 0.8);
    S.rise = roll(r, 0.035, 0.07) * v.H;
    S.f2 = f2;
    S.hole = S.torn = S.layer = S.step = null;
    S.due = false;
    S.held = true;   // the frame that ran start has had its one build
  }

  /* one piece of the set-up a frame: another mask build, a torn stage, or the hole. A mask out
     of COV is built again larger or smaller by scale, then once more from the next seed */
  function prepare(S, v) {
    let M = S.M;
    const o = S.o, off = m => Math.abs(m.cov - COV[2]);
    if (!S.torn && S.builds < 3 && (M.cov < COV[0] || M.cov > COV[1])) {
      if (S.builds === 1) {
        const f = Math.sqrt(COV[2] / Math.max(0.01, M.cov));
        o.scale *= f;
        if (M.cov < COV[0]) {   // the caps can stop the scale: the pattern eats less, the trail widens
          o.eat = [0.05, 0.2];
          if (o.thick) o.thick *= 1.5;
        }
        /* a scatter is mostly as wide as it may be already: another seed serves it better */
        if (o.form === "scatter" && M.cov < COV[0]) o.seed = inside(v, o.seed + 104729, o.form, o);
        o.maxW = Math.min(o.maxW * f, (CLEAR[2] - CLEAR[0]) * v.W);
        o.maxH = Math.min(o.maxH * f, (CLEAR[3] - CLEAR[1]) * v.H);
      } else {
        /* a scatter is as wide as it may be and still thin: it fills too little, so a patch */
        if (o.form === "scatter" && M.cov < COV[0]) {
          o.form = "patch";
          o.scale = BOX.patch[0]; o.maxW = 0.85 * BOX.patch[1] * v.W; o.maxH = 0.85 * BOX.patch[2] * v.H;
        }
        o.seed = inside(v, o.seed + 104729, o.form, o);
      }
      S.builds++;
      M = v.kit.foot.make(S, "bent", v, o);
      if (M.ok && (M.cov >= COV[0] && M.cov <= COV[1] || off(M) < off(S.M))) S.M = M;
      return;
    }
    if (!S.torn) { fit(S, v); S.torn = []; }
    if (S.torn.length < 4) { S.torn.push(tearStage(v, M, 311, S.seed, S.torn.length)); return; }
    const k = v.dpr;
    S.hole = bake(S.torn[3], Math.round((Math.round(M.w) + 2 * PAD) * k), Math.round((Math.round(M.h) + 2 * PAD) * k));
  }

  /* what hangs on the box the mask ended up with */
  function fit(S, v) {
    const M = S.M;
    /* the box moves whole into the clear view */
    const into = (p, size, full, lo, hi) => Math.max(lo * full, Math.min(hi * full - size, p)) - p;
    S.ox = into(M.x, M.w, v.W, CLEAR[0], CLEAR[2]);
    S.oy = into(M.y, M.h, v.H, CLEAR[1], CLEAR[3]);
    const long = S.long * M.w;
    /* upright strips, and the wave's height held so two neighbours never part by more than STEP */
    const wide = Math.round(M.w) + 2 * PAD, bw = Math.round(wide * v.dpr);
    S.n = Math.ceil(wide / Math.max(4, wide / 96));
    const gap = Math.ceil(bw / S.n) / v.dpr;
    const slope = 2 * (Math.sin(Math.PI * gap / long) + S.second * Math.sin(Math.PI * gap * S.f2 / long));
    S.amp = Math.min(S.rise, STEP / slope);
    S.wave = TAU / long; S.wave2 = S.wave * S.f2;
  }

  /* the mask at rest, in the hole's tone, at the box's device size */
  function bake(mask, w, h) {
    const c = document.createElement("canvas"), g = c.getContext("2d");
    c.width = w; c.height = h;
    g.drawImage(mask, 0, 0, w, h);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = HOLE;
    g.fillRect(0, 0, w, h);
    return c;
  }

  A.reg({
    n: 31, name: "Bent Space", fam: "warp", layer: "under", cost: 3, life: [6, 8], still: true, phone: false,
    inst: "drift", bend: { sway: 0.8 },
    line: () => "straight lines returned bent · curvature 0.3 · nothing heavy found",
    start,
    under(ctx, S, v) {
      const u = v.u, M = S.M, k = v.dpr;
      if (!M.ok) return;
      if (!S.hole) {
        if (S.held) S.held = false;
        else prepare(S, v);
        return;
      }
      const e = (u < S.peak ? smooth(u / S.peak) : smooth((0.92 - u) / (0.92 - S.peak))) * v.a;
      if (e < 0.002) return;
      const x = Math.round((M.x + S.ox - PAD) * k), y = Math.round((M.y + S.oy - PAD) * k);
      const w = S.hole.width, h = S.hole.height;
      /* the wave's most, above and below the box */
      const room = Math.ceil(S.amp * (1 + S.second) * k) + 1;
      /* held still, t does not move but the fade does */
      const step = Math.floor(v.t * RATE) + (v.still ? v.a : 0);
      /* a step is made over two frames: the sky first, then the kept layer from it */
      if (S.due) lay(S, v, w, h, room);
      else if (step !== S.step) {
        S.step = step; S.due = true;
        S.e = e; S.at = S.dir * v.t * S.speed;
        cut(S, v, x, y, w, h);
      }
      if (!S.layer) return;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(S.layer, x, y - room);
      ctx.restore();
    },
  });

  /* the sky under the box, tinted and cut to this step's growth, into scratch 310 */
  function cut(S, v, x, y, w, h) {
    const e = S.e;
    /* the growth, blended between two torn stages as kit.foot.at does */
    const t4 = 4 * Math.min(1, 2 * e), lo = Math.min(3, Math.floor(t4));
    let mask = S.torn[3];
    if (t4 < 4) {
      mask = v.kit.scratch(317, S.torn[3].width, S.torn[3].height);
      const mg = mask.getContext("2d");
      mg.clearRect(0, 0, mask.width, mask.height);
      if (lo) mg.drawImage(S.torn[lo - 1], 0, 0);
      mg.save();
      mg.globalAlpha = t4 - lo;
      mg.drawImage(S.torn[lo], 0, 0);
      mg.restore();
    }
    const g = v.kit.grab(310, x, y, w, h).getContext("2d");
    g.save();
    g.globalAlpha = S.tint * e;
    g.fillStyle = TINT;
    g.fillRect(0, 0, w, h);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "destination-in";
    g.drawImage(mask, 0, 0, w, h);
    g.restore();
  }

  /* the hole, then the cut sky in shifted strips over it, into scratch 318 */
  function lay(S, v, w, h, room) {
    const k = v.dpr, sky = v.kit.scratch(310, w, h), layer = v.kit.scratch(318, w, h + 2 * room);
    const g = layer.getContext("2d");
    g.clearRect(0, 0, layer.width, layer.height);
    g.save();
    g.globalAlpha = S.shade * S.e;
    g.drawImage(S.hole, 0, room);
    g.restore();
    for (let i = 0; i < S.n; i++) {
      const a = Math.round(i * w / S.n), wide = Math.round((i + 1) * w / S.n) - a;
      const mid = (a + wide / 2) / k;
      const up = S.amp * S.e * (Math.sin(S.wave * mid - S.at + S.phase) + S.second * Math.sin(S.wave2 * mid + S.at + S.phase2));
      g.drawImage(sky, a, 0, wide, h, a, room + Math.round(up * k), wide, h);
    }
    S.layer = layer;
    S.due = false;
  }

  /* ---- 32 Sink ---- */
  /* as BOX above; no veil: its top is ruler-straight and its body a black box */
  const SINK_BOX = { edge: [2, 0.70, 0.34], patch: [2.5, 0.28, 0.44], scatter: [3, 0.65, 0.50] };
  const SINK_WEIGHTS = { edge: 4, patch: 3, scatter: 1 };
  const LEDGES = 3;

  /* how far ledge j (LEDGES + 1 is the floor) is wound, 0..1: outer first on the way in, inner first on the way out */
  const wound = (S, u, j) => smooth((u - (j - 1) * S.delay) / S.wind) *
    (1 - smooth((u - S.release - (LEDGES + 1 - j) * S.delay) / S.fall));

  A.reg({
    n: 32, name: "Sink", fam: "warp", layer: "under", cost: 3, life: [7, 9], still: true, phone: false,
    inst: "g", bend: { nomic: 0.7 },
    line: () => "floor missing at 2 km · space runs downhill · the hill is level",
    start(S, v) {
      S.dir = v.vel < 0 ? -1 : 1;
      const r = v.kit.rng(S.seed), names = Object.keys(SINK_WEIGHTS);
      let q = r() * names.reduce((s, x) => s + SINK_WEIGHTS[x], 0);
      const form = names.find(x => (q -= SINK_WEIGHTS[x]) < 0);
      const o = {
        form, scale: SINK_BOX[form][0], maxW: SINK_BOX[form][1] * v.W, maxH: SINK_BOX[form][2] * v.H,
        cell: 2, stages: 4, gain: 2, eat: [0.2, 0.45], k: [1.2, 2.5],
      };
      o.seed = S.seed;
      S.o = o;
      S.M = v.kit.foot.make(S, "sink", v, o);
      S.builds = 1;
      /* each ledge slips this far from the one above: down, leaning to the side of S.dir */
      const lean = roll(r, 20, 70) / 360 * TAU, slip = roll(r, 0.018, 0.03) * v.H;
      S.sx = S.dir * Math.sin(lean) * slip;
      S.sy = Math.cos(lean) * slip;
      S.step = roll(r, 0.22, 0.3);
      S.wind = roll(r, 0.3, 0.45);
      S.release = roll(r, 0.6, 0.7);
      S.delay = roll(r, 0.02, 0.05);
      /* the last ledge has let go by u 1 */
      S.fall = Math.min(roll(r, 0.15, 0.25), 1 - S.release - LEDGES * S.delay);
      S.floor = S.torn = S.layer = S.tick = null;
      S.due = false;
      S.held = true;   // the frame that ran start has had its one build
    },
    under(ctx, S, v) {
      const u = v.u, M = S.M, k = v.dpr;
      if (!M.ok) return;
      if (!S.floor) {
        if (S.held) S.held = false;
        else prepareSink(S, v);
        return;
      }
      /* the outer ledge winds first and lets go last: no other is further in */
      if (wound(S, u, 1) * v.a < 0.002) return;
      const x = Math.round((M.x - PAD) * k), y = Math.round((M.y - PAD) * k);
      const w = S.floor.width, h = S.floor.height;
      /* the furthest the floor slips, to the side and down */
      const px = Math.ceil((LEDGES + 1) * Math.abs(S.sx) * k), py = Math.ceil((LEDGES + 1) * S.sy * k);
      const bx = S.sx < 0 ? px : 0;
      /* held still, t does not move but the fade does */
      const tick = Math.floor(v.t * RATE) + (v.still ? v.a : 0);
      /* a step is made over two frames: the sky first, then the kept layer from it */
      if (S.due) laySink(S, v, w, h, px, py, bx);
      else if (tick !== S.tick) {
        S.tick = tick; S.due = true;
        S.u = u; S.a = v.a;
        const g = v.kit.grab(320, x, y, w, h).getContext("2d");
        g.save();
        g.globalCompositeOperation = "destination-in";
        g.drawImage(S.torn[3], 0, 0, w, h);
        g.restore();
      }
      if (!S.layer) return;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(S.layer, x - bx, y);
      ctx.restore();
    },
  });

  /* one piece of the set-up a frame: a roll again where too thin (as in Bent Space), a torn
     stage, or the floor */
  function prepareSink(S, v) {
    const M = S.M, k = v.dpr;
    if (!S.torn && S.builds < 6 && M.cov < 0.013) {
      S.o.seed = S.seed + S.builds++ * 104729;
      S.M = v.kit.foot.make(S, "sink", v, S.o);
      return;
    }
    if (!S.torn) S.torn = [];
    if (S.torn.length < 4) { S.torn.push(tearStage(v, M, 321, S.seed, S.torn.length)); return; }
    S.floor = bake(S.torn[0], Math.round((Math.round(M.w) + 2 * PAD) * k), Math.round((Math.round(M.h) + 2 * PAD) * k));
  }

  /* the three ledges and the floor, from the cut sky, into scratch 327 */
  function laySink(S, v, w, h, px, py, bx) {
    const k = v.dpr, u = S.u, sky = v.kit.scratch(320, w, h), layer = v.kit.scratch(327, w + px, h + py);
    const into = layer.getContext("2d"), g = sky.getContext("2d");
    into.clearRect(0, 0, layer.width, layer.height);
    g.save();
    g.fillStyle = HOLE;
    /* one scratch for all: each ledge is the one above, darkened again and cut smaller */
    for (let j = 1; j <= LEDGES; j++) {
      const wj = wound(S, u, j) * S.a;
      g.globalCompositeOperation = "source-atop";
      g.globalAlpha = S.step * wj;
      g.fillRect(0, 0, w, h);
      g.globalAlpha = 1;
      if (wj >= 0.002) into.drawImage(sky, bx + Math.round(j * S.sx * wj * k), Math.round(j * S.sy * wj * k));
      if (j === LEDGES) break;
      g.globalCompositeOperation = "destination-in";
      g.drawImage(S.torn[LEDGES - j], 0, 0, w, h);
    }
    g.restore();
    const open = wound(S, u, LEDGES + 1) * S.a;
    if (open >= 0.002) {
      const far = (LEDGES + 1) * open * k;
      into.save();
      into.globalAlpha = open;
      into.drawImage(S.floor, bx + Math.round(S.sx * far), Math.round(S.sy * far));
      into.restore();
    }
    S.layer = layer;
    S.due = false;
  }
})();

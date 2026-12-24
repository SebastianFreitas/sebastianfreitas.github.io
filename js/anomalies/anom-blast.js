/* Void anomalies, blast family: 40 Far Blast, 41 Chain. Effects register into
   window.Anomalies and draw with v.kit. */
(function () {
  "use strict";

  const A = window.Anomalies;

  const FIRE = ["#3a2320", "#7a3f2c", "#b8714a", "#e0c9a6"];   // rim to core
    const SMOKE = "#1c242a", SMOKE_LIT = "#2c363e";

  const clamp = q => Math.max(0, Math.min(1, q));
  const open = q => 1 - Math.pow(1 - clamp(q), 4);

  function path(n, point) {
    const p = new Path2D();
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, q = point(i);
      p.lineTo(Math.cos(a) * q, Math.sin(a) * q);
    }
    p.closePath();
    return p;
  }

  function shape(ctx, p, x, y, sx, sy, rot, col) {
    if (sx <= 0 || sy <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(sx, sy);
    ctx.fillStyle = col;
    ctx.fill(p);
    ctx.restore();
  }

  /* ---- 40 Far Blast ----
     A point, a beat of nothing, then fire far ahead that opens core-first and hangs
     mid-flight. It cools tone by tone into smoke while its outer flecks drop away. */
  const POINT = path(8, i => i % 2 ? 0.22 : 1);
  /* no edge: the kit only roots one on the top or bottom, under the bar or instruments */
  const FORMS = { patch: 3, scatter: 3, edge: 0, ribbon: 2, veil: 0 };
  const GROW = { patch: 4, scatter: 4, ribbon: 3 };
  const EAT = { patch: [0.9, 1.2], scatter: [0.7, 0.95], ribbon: [0.9, 1.2] };
  /* the clear view, clear of the top bar and instruments: left, top, right, bottom as shares of W and H */
  const VIEW = [190 / 1440, 100 / 900, 1390 / 1440, 680 / 900];
  const COVER = [0.022, 0.075], TRIES = 36, OWN = 12;   // a form that will not fit in OWN rolls gives way to a patch
  /* pale flecks as shares of the core, palest first */
  const PALE = [0.07, 0.16];
  const BODY = { k: [0.3, 0.8], gain: 1.6 };
  const RIBBON = { along: [3, 6], thick: 14, gain: 2 };
  const RETREAT = [0.8, 0.84, 0.88], TORN = 0.07;

  const past = (times, q) => times.reduce((n, t) => n + (q >= t), 0);

  /* stage j of mask M in one flat tone, into c */
  function tint(c, M, j, col) {
    const g = c.getContext("2d");
    g.clearRect(0, 0, c.width, c.height);
    g.drawImage(A.kit.foot.at(M, (j + 1) / 4), 0, 0, M.tw * M.cell, M.th * M.cell);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = col;
    g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = "source-over";
    return c;
  }

  /* stages 0 to k-1 as ember inside a dark rim, pale flecks on top, every tone `drop`
     steps cooler, into scratch i */
  function blaze(M, k, drop, i = 400, pale) {
    const c = A.kit.scratch(i, M.w, M.h), g = c.getContext("2d");
    const one = A.kit.scratch(403, c.width, c.height);
    g.clearRect(0, 0, c.width, c.height);
    for (let j = k - 1; j >= 0; j--) {
      if (3 - j < drop) continue;
      const tone = pale ? Math.min(1, 3 - j) : 3 - j;
      g.drawImage(tint(one, M, j, FIRE[Math.max(0, tone - drop)]), 0, 0);
    }
    if (pale) {
      g.globalCompositeOperation = "source-atop";
      for (let n = 0; n < pale.length; n++) {
        if (3 - n - drop < 1) continue;
        g.fillStyle = FIRE[3 - n - drop];
        g.fill(pale[n]);
      }
      g.globalCompositeOperation = "source-over";
    }
    return c;
  }

  /* small torn flecks, apart from each other, scattered over the core of M */
  function sparks(M, R) {
    const step = M.cell, core = [], at = [];
    for (let y = step / 2; y < M.h; y += step) {
      for (let x = step / 2; x < M.w; x += step) {
        const q = A.kit.foot.when(M, M.x + x, M.y + y);
        if (q >= 0 && q <= 0.25) core.push([x, y]);
      }
    }
    return PALE.map(share => {
      const p = new Path2D();
      let left = share * core.length * step * step;
      for (let n = 0; n < 600 && left > 0 && core.length; n++) {
        const [x, y] = core[Math.floor(R() * core.length)], r = 2.5 + R() * 3, turn = R() * 6.283;
        if (at.some(f => Math.hypot(f[0] - x, f[1] - y) < f[2] + r + 4)) continue;
        for (let i = 0; i < 6; i++) {
          const a = turn + i / 6 * 6.283, q = r * (i % 2 ? 0.45 + R() * 0.3 : 0.9 + R() * 0.4);
          p[i ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q);
        }
        p.closePath();
        at.push([x, y, r]);
        left -= Math.PI * r * r * 0.7;
      }
      return p;
    });
  }

  /* the outer flecks: stage 3 less stage 2 */
  function flecks(M) {
    const c = tint(A.kit.scratch(401, M.w, M.h), M, 3, FIRE[0]), g = c.getContext("2d");
    g.globalCompositeOperation = "destination-out";
    g.drawImage(A.kit.foot.at(M, 0.75), 0, 0, M.tw * M.cell, M.th * M.cell);
    g.globalCompositeOperation = "source-over";
    return c;
  }

  /* stage j as smoke, lit where the mask goes on down-right. It drifts, so a side the
     screen cut straight is pushed out and bitten ragged */
  function cloud(S, v, j) {
    const M = S.M, R = v.kit.rng(S.seed + 1), d = TORN * v.H, step = Math.round(0.02 * v.H);
    const l = M.x <= 0 ? d : 0, t = M.y <= 0 ? d : 0, r = M.x + M.w >= v.W - 1 ? d : 0, b = M.y + M.h >= v.H - 1 ? d : 0;
    const mw = M.w + l + r, mh = M.h + t + b;
    const img = v.kit.scratch(402, mw, mh), g = img.getContext("2d"), w = img.width, h = img.height;
    const top = v.kit.scratch(403, w, h), u = top.getContext("2d");
    g.clearRect(0, 0, w, h);
    g.drawImage(v.kit.foot.at(M, (j + 1) / 4), 0, 0, M.tw * M.cell * mw / M.w, M.th * M.cell * mh / M.h);
    g.globalCompositeOperation = "destination-out";
    g.beginPath();
    function bite(x, y) {
      const q = d * (0.45 + R() * 0.55);
      g.moveTo(x + q, y);
      g.arc(x, y, q, 0, 6.283);
    }
    for (let y = 0; y < h + d; y += d / 2) { if (l) bite(0, y); if (r) bite(w, y); }
    for (let x = 0; x < w + d; x += d / 2) { if (t) bite(x, 0); if (b) bite(x, h); }
    g.fill();
    u.clearRect(0, 0, w, h);
    u.drawImage(img, -step, -step);
    u.globalCompositeOperation = "destination-in";
    u.drawImage(img, 0, 0);
    u.globalCompositeOperation = "source-in";
    u.fillStyle = SMOKE_LIT;
    u.fillRect(0, 0, w, h);
    u.globalCompositeOperation = "source-over";
    g.globalCompositeOperation = "source-in";
    g.fillStyle = SMOKE;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = "source-over";
    g.drawImage(top, 0, 0);
    return { img, j, x: M.x - l, y: M.y - t };
  }

  /* the point of the mask nearest its box centre */
  function kept(M) {
    const cx = M.x + M.w / 2, cy = M.y + M.h / 2;
    let best = Infinity, at = [cx, cy];
    for (let y = M.y + M.cell / 2; y < M.y + M.h; y += M.cell) {
      for (let x = M.x + M.cell / 2; x < M.x + M.w; x += M.cell) {
        const d = (x - cx) * (x - cx) + (y - cy) * (y - cy);
        if (d < best && A.kit.foot.when(M, x, y) >= 0) { best = d; at = [x, y]; }
      }
    }
    return at;
  }

  /* the longest run of M's outline straight along a row or a column, px */
  function straight(M) {
    const on = (x, y) => x >= 0 && y >= 0 && x < M.tw && y < M.th && M.depth[y * M.tw + x] > 0;
    let best = 0;
    for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      for (let a = 0; a < (dy ? M.th : M.tw); a++) {
        for (let b = 0, n = 0; b < (dy ? M.tw : M.th); b++) {
          const x = dy ? b : a, y = dy ? a : b;
          n = on(x, y) && !on(x + dx, y + dy) ? n + 1 : 0;
          if (n > best) best = n;
        }
      }
    }
    return best * M.cell;
  }

  /* M moved into the clear view; false when the roll will not do: a box cut by the
     screen, too little or too much of it, or a long straight edge */
  function seat(M, v) {
    if (M.x <= 0 || M.y <= 0 || M.x + M.w >= v.W - 1 || M.y + M.h >= v.H - 1) return false;
    if (M.cov < COVER[0] || M.cov > COVER[1] || straight(M) > 24) return false;
    const [l, t, r, b] = VIEW.map((q, i) => q * (i % 2 ? v.H : v.W));
    M.x = Math.max(l, Math.min(r - M.w, M.x));
    M.y = Math.max(t, Math.min(b - M.h, M.y));
    M.rec.box = [M.x, M.y, M.w, M.h];
    return true;
  }

  /* one mask or one bake a frame, so the first bake is no hitch; a still view does all at once */
  function work(S, v) {
    do {
      if (!S.jobs.length || !S.jobs[0]()) return;
      S.jobs.shift();
    } while (v.still);
  }

  /* one unscaled copy, on whole device px */
  function put(ctx, v, img, x, y) {
    ctx.drawImage(img, Math.round(x * v.dpr) / v.dpr, Math.round(y * v.dpr) / v.dpr, img.width, img.height);
  }

  A.reg({
    n: 40, name: "Far Blast", fam: "blast", layer: "under", cost: 2,
    life: [6, 8], still: true, inst: "g", bend: { glare: 0.7 },
    line() { return "detonation at 40 km · sound arrived first · by 6 s"; },
    start(S, v) {
      const r = v.kit.rng(S.seed), roll = (a, b) => a + (b - a) * r();
      let q = r() * Object.values(FORMS).reduce((n, w) => n + w, 0);
      const form = Object.keys(FORMS).find(n => (q -= FORMS[n]) < 0);
      const size = roll(0.8, 1.3);
      S.steps = [0.13];
      for (let i = 0; i < 3; i++) S.steps.push(S.steps[i] + roll(0.02, 0.04));
      S.cool = [0.6];
      for (let i = 0; i < 3; i++) S.cool.push(S.cool[i] + roll(0.05, 0.07));
      S.cool[3] = Math.min(S.cool[3], 0.78);
      S.speed = roll(0.6, 1.5);
      S.creep = roll(6, 20) * (r() < 0.5 ? -1 : 1);
      S.drop = roll(0.25, 0.45);
      S.off = 0;
      S.step = S.smoke = S.M = S.pale = null;
      let tries = 0;
      S.jobs = [
        () => {
          do {
            if (!S.M) {
              const f = tries < OWN ? form : "patch";
              S.M = v.kit.foot.make(S, "farblast", v, { ...(f === "ribbon" ? RIBBON : BODY), form: f, scale: size * GROW[f], eat: EAT[f], stages: 4, cell: 3,
                seed: S.seed + 7919 * tries, maxW: (VIEW[2] - VIEW[0]) * v.W, maxH: (VIEW[3] - VIEW[1]) * v.H });
              S.point = [S.M.x + S.M.w / 2, S.M.y + S.M.h / 2];
            }
            if (!S.M.ok) return false;
            if (seat(S.M, v) || ++tries >= TRIES) return true;
            v.kit.foot.log.splice(v.kit.foot.log.indexOf(S.M.rec), 1);   // a refused roll is not a footprint
            S.M = null;
          } while (v.still);
          return false;
        },
        () => {
          S.point = kept(S.M);
          S.rim = flecks(S.M);
          S.pale = sparks(S.M, v.kit.rng(S.seed + 2));
          return true;
        },
        () => {
          S.smoke = cloud(S, v, 3);
          return true;
        },
      ];
    },
    under(ctx, S, v) {
      work(S, v);
      const u = v.u, M = S.M;
      if (v.a <= 0 || !M || u >= 0.92) return;
      ctx.save();
      ctx.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
      ctx.globalAlpha = v.a;
      // the effect's own clock stops from 0.45 to 0.6
      const p = u < 0.45 ? u : u < 0.6 ? 0.45 : u - 0.15;
      if (p > 0.04 && p < 0.085) shape(ctx, POINT, S.point[0], S.point[1], 9, 9, 0, FIRE[3]);
      const k = past(S.steps, p);
      if (S.smoke && k) {
        const drop = past(S.cool, u);
        if (u >= 0.6) {
          const j = 3 - past(RETREAT, u);
          if (S.smoke.j !== j) S.smoke = cloud(S, v, j);
          S.off += (v.kit.flow(v, 120) * S.speed + S.creep) * v.dt;
          put(ctx, v, S.smoke.img, S.smoke.x + S.off, S.smoke.y);
        }
        if (drop < 4) {
          const step = k * 10 + drop;
          if (S.step !== step) { S.fire = blaze(M, k, drop, 400, S.pale); S.step = step; }
          put(ctx, v, S.fire, M.x, M.y);
        }
        if (u >= 0.6) {
          const fall = clamp((u - 0.6) / 0.3);
          put(ctx, v, S.rim, M.x, M.y + v.H * S.drop * fall * fall);
        }
      }
      ctx.restore();
    },
  });

  /* ---- 41 Chain ----
     A row of small torn bursts, one after another from ahead to behind, passing above
     the hull. Each turns to smoke and drifts back. */
  const TURN = [0.45, 0.75, 1.05, 1.25];   // ages: three cooler fires, then smoke
  const CHARGE = { form: "patch", stages: 4, cell: 2, k: [0.25, 0.5], gain: 2, eat: [0.9, 1.5], scale: 4 };   // scale: maxW and maxH set the size

  /* the whole mask as smoke, lit on its up-left, into scratch i */
  function soot(M, i, step) {
    const c = A.kit.scratch(i, M.w, M.h), g = c.getContext("2d");
    const one = tint(A.kit.scratch(403, c.width, c.height), M, 3, SMOKE);
    g.clearRect(0, 0, c.width, c.height);
    g.drawImage(one, -step, -step);
    g.globalCompositeOperation = "destination-in";
    g.drawImage(one, 0, 0);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = SMOKE_LIT;
    g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = "destination-over";
    g.drawImage(one, 0, 0);
    g.globalCompositeOperation = "source-over";
    return c;
  }

  /* a charge's mask; a box cut straight by a screen side is rolled again */
  function charge(S, v, i, size) {
    let M;
    for (let n = 0; n < 3; n++) {
      M = v.kit.foot.make(S, "chain", v, { ...CHARGE, seed: S.seed + 7919 * i + n, maxW: size, maxH: size });
      if (M.x > 0 && M.y > 0 && M.x + M.w < v.W - 1 && M.y + M.h < v.H - 1) break;
    }
    return M;
  }

  A.reg({
    n: 41, name: "Chain", fam: "blast", layer: "over", cost: 1,
    life: [5, 6], phone: true, inst: "str", bend: { jitter: 0.7 },
    line(S) { return `${S.charges.length} charges in a row · interval ${S.gap.toFixed(1)} s · no one laid them`; },
    start(S, v) {
      const r = v.kit.rng(S.seed), roll = (a, b) => a + (b - a) * r();
      const side = v.vel < 0 ? -1 : 1;
      const n = 5 + Math.floor(r() * 3);
      S.gap = Math.min(roll(0.35, 0.65), 3.2 / (n - 1));
      const from = roll(0.82, 0.95), to = roll(0.1, 0.3);
      const slant = roll(0.2, 0.45) * v.H * (r() < 0.5 ? -1 : 1), bow = roll(-0.12, 0.12) * v.H;
      const hull = v.ship.y - v.ship.r * 0.6;
      const mid = hull - v.H * 0.1 - 20;
      S.charges = [];
      S.jobs = [];
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1), vary = roll(0.85, 1.1);
        const size = v.H * (0.1 + 0.1 * u) * (i === n - 1 ? 1.15 : vary), half = size / 2;
        const at = from + (to - from) * u;
        const x = Math.max(half + 1, Math.min(v.W - half - 1, v.W * (0.5 + side * (at - 0.5)) + roll(-0.02, 0.02) * v.W));
        let y = Math.max(half + 2, mid + slant * (u - 0.5) + bow * 4 * u * (1 - u) + roll(-0.03, 0.03) * v.H);
        // the box, and where its smoke will drift, clears the hull
        const sweep = v.kit.flow(v, 90) * (6 - i * S.gap - TURN[0]);
        if (x + half + Math.max(0, sweep) > v.ship.x - v.ship.r && x - half + Math.min(0, sweep) < v.ship.x + v.ship.r) {
          y = Math.min(y, hull - half - 4);
        }
        const c = { x, y, M: null, img: null, step: -1, dx: 0 };
        S.charges.push(c);
        S.jobs.push(() => { c.M = charge(S, v, i, size); return true; });
      }
    },
    over(ctx, S, v) {
      work(S, v);
      if (v.a <= 0) return;
      ctx.save();
      ctx.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
      ctx.globalAlpha = v.a;
      const left = clamp((0.92 - v.u) / 0.2);
      for (let i = 0; i < S.charges.length; i++) {
        const age = v.t - i * S.gap;
        if (age <= 0) break;
        const c = S.charges[i], M = c.M;
        if (!M || !M.ok) continue;
        if (age > TURN[0]) c.dx += v.kit.flow(v, 90) * v.dt;
        const step = past(TURN, age);
        if (c.step !== step) {
          c.img = step < 4 ? blaze(M, 4, step, 410 + i) : soot(M, 410 + i, Math.round(0.02 * v.H));
          c.step = step;
        }
        const s = open(age / 0.2) * left, w = c.img.width, h = c.img.height;
        if (s === 1) put(ctx, v, c.img, c.x + c.dx - w / 2, c.y - h / 2);
        else if (s > 0) ctx.drawImage(c.img, c.x + c.dx - w * s / 2, c.y - h * s / 2, w * s, h * s);
      }
      ctx.restore();
    },
  });
})();

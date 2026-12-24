/* anomalies: smoke family. 35 Smoke Bank: one rolled form of smoke, cut by the smoke pattern in nested depths, moves in, hides part of the void and moves out; its front layer passes over the ship round a torn gap. */
(function () {
  "use strict";

  const A = window.Anomalies;
  /* [lit, shade] per depth, back to front */
  const TONES = [["#1c242a", "#161d21"], ["#232c33", "#1c242a"], ["#2c363e", "#232c33"]];
  const SPEED = [200, 450, 800], CREEP = [9, -14, 22];
  const SIZE = [1.12, 1, 0.88], EDGE = 18, TORN = 0.07;
  const WEIGHT = { veil: 3, edge: 3, ribbon: 2, patch: 1, scatter: 1 };
  /* what each form is grown by, on top of the hit's scale. A ribbon is thickened instead, so it has a body to tear; its tip ends on screen */
  const GROW = { veil: 1.45, edge: 2.9, ribbon: 0.8, patch: 1.8, scatter: 2.7 };
  /* how the pattern tears each form: drawn near the size of the shape, its contrast raised, so it cuts holes and strands.
     A ribbon has it stretched along the trail into long threads */
  const BODY = { k: [0.8, 2], gain: 2.5, cell: 4, eat: [0.8, 1.3] };
  const CUTS = { veil: BODY, edge: BODY, patch: BODY, scatter: BODY, ribbon: { along: [5, 9], thick: 2.25, gain: 4, cell: 3, eat: [0.9, 1.3] } };

  const smooth = q => { const c = Math.max(0, Math.min(1, q)); return c * c * (3 - 2 * c); };
  const roll = (R, a, b) => a + (b - a) * R();

  function pick(R) {
    const names = Object.keys(WEIGHT);
    let q = R() * names.reduce((s, n) => s + WEIGHT[n], 0);
    for (const n of names) {
      q -= WEIGHT[n];
      if (q < 0) return n;
    }
    return names[0];
  }

  /* a layer's two flat tones through its masks: shade all over, lit where the mask goes on down-right.
     A side the screen cut straight is pushed TORN px out and bitten ragged, so it can move into view */
  function bake(S, L, v) {
    const R = A.kit.rng(S.seed + L.d), d = TORN * v.H, step = Math.round(0.02 * v.H);
    const boxes = L.M.map(M => {
      const l = M.x <= 0 ? d : 0, t = M.y <= 0 ? d : 0, r = M.x + M.w >= v.W - 1 ? d : 0, b = M.y + M.h >= v.H - 1 ? d : 0;
      return { M, l, t, r, b, x: M.x - l, y: M.y - t, w: M.w + l + r, h: M.h + t + b };
    });
    const l = boxes.some(q => q.l), t = boxes.some(q => q.t), r = boxes.some(q => q.r), b = boxes.some(q => q.b);
    L.x = Math.min(...boxes.map(q => q.x)); L.y = Math.min(...boxes.map(q => q.y));
    const img = A.kit.scratch(350 + L.d, Math.max(...boxes.map(q => q.x + q.w)) - L.x, Math.max(...boxes.map(q => q.y + q.h)) - L.y);
    const g = img.getContext("2d"), w = img.width, h = img.height;
    const top = A.kit.scratch(353, w, h), u = top.getContext("2d");
    g.clearRect(0, 0, w, h);
    for (const { M, x, y, w: mw, h: mh } of boxes) {
      g.drawImage(A.kit.foot.at(M, 1), x - L.x, y - L.y, M.tw * M.cell * mw / M.w, M.th * M.cell * mh / M.h);
    }
    g.globalCompositeOperation = "destination-out";
    g.beginPath();
    function bite(x, y) {
      const q = d * roll(R, 0.45, 1);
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
    u.fillStyle = TONES[L.d][0];
    u.fillRect(0, 0, w, h);
    u.globalCompositeOperation = "source-over";
    g.globalCompositeOperation = "source-in";
    g.fillStyle = TONES[L.d][1];
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = "source-over";
    g.drawImage(top, 0, 0);
    return img;
  }

  /* one mask or one bake a frame, so the first bake is no hitch; a still view does all at once */
  function work(S, v) {
    do {
      if (!S.jobs.length || !S.jobs[0]()) return;
      S.jobs.shift();
    } while (v.still);
  }

  /* one layer, one unscaled copy */
  function paint(ctx, S, v, L) {
    if (!L.img) return;
    const w = L.img.width, h = L.img.height;
    const away = 1 - smooth(v.u / S.arrive) + smooth((v.u - S.leave) / (1 - S.leave));
    let x = ((L.x + S.off[L.d] + w) % (v.W + w) + v.W + w) % (v.W + w) - w, y = L.y;
    if (S.from === "left") x -= (L.x + w) * away;
    else if (S.from === "right") x += (v.W - L.x) * away;
    else if (S.from === "top") y -= (L.y + h) * away;
    else y += (v.H - L.y) * away;
    ctx.save();
    ctx.globalAlpha = v.a * L.a;
    /* whole device px: an unscaled copy is far cheaper than a resampled one */
    ctx.drawImage(L.img, Math.round(x * v.dpr) / v.dpr, Math.round(y * v.dpr) / v.dpr, w, h);
    ctx.restore();
  }

  A.reg({
    n: 35, name: "Smoke Bank", fam: "smoke", layer: "under+over", cost: 2, life: [8, 10], still: true, inst: "radar",
    bend: { glare: 0.8 },
    line: () => "visibility 12 m · density 0 · nothing is burning",
    start(S, v) {
      const R = A.kit.rng(S.seed);
      const form = pick(R), scale = roll(R, 1, 1.8) * GROW[form], depths = R() < 0.5 ? [0, 2] : [0, 1, 2];
      const sign = R() < 0.5 ? -1 : 1, flow = A.kit.flow(v, 1);
      S.arrive = roll(R, 0.18, 0.35);
      S.leave = roll(R, 0.65, 0.8);
      /* an edge bank rises from its own edge, a veil comes down; the rest slide in along the flow */
      S.from = form === "veil" ? "top" : (Math.abs(flow) > 0.1 ? flow : sign) > 0 ? "left" : "right";
      const trails = form !== "ribbon" ? 1 : R() < 0.5 ? 2 : 3;
      S.layers = depths.map(d => ({ d, img: null, speed: roll(R, 0.6, 1.5), creep: CREEP[d] * sign, a: roll(R, 0.85, 1), M: [] }));
      S.jobs = [];
      /* the layers share each trail's form and tear it differently */
      for (const L of S.layers) {
        for (let j = 0; j < trails; j++) S.jobs.push(() => {
          const seed = (S.seed + 7919 * j) >>> 0;
          L.M.push(A.kit.foot.make(S, "smoke", v, { ...CUTS[form], form, seed, pseed: (seed + 101 * (L.d + 1)) >>> 0, stages: 1, scale: scale * SIZE[L.d], maxH: form === "edge" ? 0.9 * v.H : 0 }));
          if (form === "edge") S.from = S.layers[0].M[0].y <= 0 ? "top" : "bottom";   // maxH keeps a bank off the far side
          return true;
        });
        S.jobs.push(() => {
          if (!L.M.every(M => M.ok)) return false;
          L.img = bake(S, L, v);
          return true;
        });
      }
      S.off = [0, 0, 0];
      S.rim = [];
      for (let i = 0; i < EDGE; i++) S.rim.push({ k: (i % 2 ? 0.9 : 1.1) + R() * 0.2, ph: R() * 6.283 });
    },
    under(ctx, S, v) {
      work(S, v);
      for (const L of S.layers) S.off[L.d] += (A.kit.flow(v, SPEED[L.d]) * L.speed + L.creep) * v.dt;
      for (const L of S.layers) if (L.d < 2) paint(ctx, S, v, L);
    },
    over(ctx, S, v) {
      const half = v.ship.r * 1.5;   // the gap is 1.5 hull lengths wide
      ctx.save();
      ctx.beginPath();
      ctx.rect(-10, -10, v.W + 20, v.H + 20);
      for (let i = 0; i < EDGE; i++) {
        const q = S.rim[i], a = i * 6.283 / EDGE, k = q.k + 0.14 * Math.sin(v.t * 1.7 + q.ph);
        const x = v.ship.x + Math.cos(a) * half * k, y = v.ship.y + Math.sin(a) * half * k * 0.8;
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.closePath();
      ctx.clip("evenodd");
      paint(ctx, S, v, S.layers[S.layers.length - 1]);
      ctx.restore();
    },
  });
})();

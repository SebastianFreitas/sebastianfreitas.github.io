/* anomalies: bugs family. */
(function () {
  "use strict";

  const A = window.Anomalies;
  const TOTAL = 26, ABOARD = 5, LEAVE = 0.8, GONE = 0.92;
  /* where the five sit on the hull: x along the facing, y down, in ship lengths */
  const SEATS = [[-0.3, -0.035], [-0.14, 0.04], [0.02, -0.05], [0.17, 0.035], [0.31, -0.01]];
  const FORMS = { ribbon: 4, edge: 3, veil: 2, scatter: 2, patch: 1 };
  const REACH = 1.2;                    /* furthest a leg is drawn from the centre, in body lengths */
  const bugs = [];
  const at = { x: 0, y: 0, th: 0 };
  let dir = 1;

  const clamp = q => Math.max(0, Math.min(1, q));
  const ease = q => { q = clamp(q); return q * q * (3 - 2 * q); };

  function start(S, v) {
    const G = window.GenInsects, B = window.Bridge;
    bugs.length = 0;
    S.roost = null;                     /* S is reused: seat and paint afresh */
    S.have = -1;
    if (!G) return;
    const r = v.kit.rng(S.seed);
    dir = B && B.ship && B.ship.face < 0 ? -1 : 1;
    const pools = [];
    for (let k = 1; k <= 8; k++) pools.push(G.LIST.filter(it => it.kind === k && (it.band === "mid" || it.band === "large")));
    const head = r() * 6.283, waves = r() < 0.5 ? 2 : 3, leave = [];
    for (let i = 0; i < waves; i++) leave.push(0.62 + (i + r() * 0.6) * 0.24 / waves);
    for (let i = 0; i < TOTAL; i++) {
      const pool = pools[i % 8], it = pool[Math.floor(r() * pool.length)], b = { it, cols: G.colors(it, r() * 20) };
      if (i < ABOARD) Object.assign(b, {
        seat: SEATS[i], k: 0.9, t0: 0.04 + i * 0.035, span: 0.3 + r() * 0.06, lane: (r() - 0.5) * 0.7, ph: r() * 6.283,
      });
      else Object.assign(b, {
        th: head + (r() - 0.5) * 1.2, span: 0.06 + r() * 0.04, from: r() * v.H,
        go: Math.min(0.86, leave[i % waves] + r() * 0.02), out: 0.06 + r() * 0.04, rise: (r() - 0.5) * 0.4 * v.H,
      });
      bugs.push(b);
    }
    S.cap = Math.max(0, r() * 150 - 30);
    S.M = v.kit.foot.make(S, "bugs", v, {
      forms: FORMS, cell: 6, thick: 5, along: [1.5, 3], eat: [0.55, 0.95], k: [1, 1.6], gain: 1.8, stages: 1,
      maxW: v.W, maxH: 0.9 * v.H, scale: 1.6 + 0.5 * r(),
    });
  }

  /* the loose ones' places on the footprint, once: cores are big and fill first */
  function seats(S, v) {
    const M = S.M, r = v.kit.rng(S.seed ^ 0x39C5), clear = v.ship.r * 1.6, taken = [];
    let gap = 0.6, miss = 0, reach = 0;
    for (let n = 0; n < 200000 && taken.length < TOTAL - ABOARD; n++) {
      const b = bugs[ABOARD + taken.length], x = M.x + r() * M.w, y = M.y + r() * M.h;
      const w = v.kit.foot.when(M, x, y);
      if (w < 0 || x < 0 || x > v.W || y < 0 || y > v.H || Math.hypot(x - v.ship.x, y - v.ship.y) < clear) continue;
      const k = 3.0 - 1.8 * w + (r() - 0.5) * 0.4;
      if (taken.some(o => Math.hypot(x - o.x, y - o.y) < gap * (b.it.s * k + o.it.s * o.k))) {
        if (++miss === 200) { gap *= 0.8; miss = 0; }
        continue;
      }
      miss = 0;
      const land = 0.05 + 0.27 * w + r() * 0.08;
      Object.assign(b, { x, y, k, land, t0: land - b.span });
      reach = Math.max(reach, REACH * b.it.s * k);
      taken.push(b);
    }
    M.rec.marks = taken.length;
    S.roost = taken;
    S.dpr = v.dpr;
    S.lx = Math.floor((M.x - reach) * v.dpr);
    S.ly = Math.floor((M.y - reach) * v.dpr);
    S.lw = (M.w + 2 * reach) * v.dpr;
    S.lh = (M.h + 2 * reach) * v.dpr;
    S.dx = 0;
    S.have = -1;                        /* one bit for each body drawn in the layer */
  }

  /* one of the five: flies in, crawls on the hull, leaves at LEAVE */
  function aboard(b, v, u) {
    if (u <= b.t0 || u >= GONE) return false;
    const B = window.Bridge, ship = B && B.ship, L = v.ship.r * 2;
    const face = ship ? ship.face : dir, pitch = ship ? ship.pitch : 0;
    const sx = (face < 0 ? -1 : 1) * Math.max(0.08, Math.abs(face));
    const crawl = Math.floor(v.t * 3) / 3;
    const lx = (b.seat[0] + Math.sin(crawl * 0.9 + b.ph) * 0.035) * L * sx;
    const ly = (b.seat[1] + Math.sin(crawl * 1.4 + b.ph) * 0.008) * L;
    const c = Math.cos(pitch), s = Math.sin(pitch);
    const hx = v.ship.x + lx * c - ly * s;
    /* the hull's idle bob, left out when still: its clock runs under reduced motion too */
    const hy = v.ship.y + (ship && !v.still ? Math.sin(ship.bob * 0.6) * 1.5 : 0) + lx * s + ly * c;
    const along = Math.cos(crawl * 0.9 + b.ph) < 0 ? Math.PI : 0;
    at.x = hx;
    at.y = hy;
    at.th = pitch + along;
    const p = (u - b.t0) / b.span;
    if (p < 1) {
      const e = ease(p), fx = v.ship.x + dir * (v.W * 0.5 + 90), fy = v.ship.y + b.lane * v.H;
      at.x = fx + (hx - fx) * e;
      at.y = fy + (hy - fy) * e + Math.sin(p * Math.PI) * b.lane * v.H * 0.4;
      at.th = dir > 0 ? Math.PI : 0;
    } else if (u > LEAVE) {
      const q = (u - LEAVE) / (GONE - LEAVE), e = q * q;
      const tx = v.ship.x - dir * (v.W * 0.5 + 90), ty = v.ship.y + (b.lane < 0 ? -1 : 1) * v.H * 0.6;
      at.x = hx + (tx - hx) * e;
      at.y = hy + (ty - hy) * e;
      at.th = Math.atan2(ty - hy, tx - hx);
    }
    return true;
  }

  function body(ctx, G, b, x, y, th, t) {
    const pose = G.move(b.it, t);
    pose.th = th;
    G.drawBody(ctx, b.it, x, y, pose, b.cols, b.k);
  }

  /* the settled ones from their layer, then those in flight, in or out */
  function roost(ctx, S, v, G) {
    const u = v.u;
    S.dx += v.kit.flow(v, S.cap) * v.dt;
    let want = 0;
    for (let i = 0; i < S.roost.length; i++) if (u >= S.roost[i].land && u < S.roost[i].go) want |= 1 << i;
    const layer = v.kit.scratch(390, S.lw, S.lh);
    if (want !== S.have) {
      const g = layer.getContext("2d");
      if (S.have & ~want) {
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, layer.width, layer.height);
        S.have = 0;
      }
      g.setTransform(S.dpr, 0, 0, S.dpr, -S.lx, -S.ly);
      for (let i = 0; i < S.roost.length; i++) {
        const b = S.roost[i];
        /* the pose it was last seen flying in, so nothing pops */
        if (want & ~S.have & (1 << i)) body(g, G, b, b.x, b.y, b.th, b.pt === undefined ? v.t : b.pt);
      }
      S.have = want;
    }
    ctx.globalAlpha = v.a;
    if (want) v.kit.put(ctx, layer, S.lx + Math.round(S.dx * S.dpr), S.ly);
    const edge = v.W * 0.5 + 90;
    for (const b of S.roost) {
      const sx = b.x + S.dx;
      if (u > b.t0 && u < b.land) {
        const p = (u - b.t0) / b.span, e = ease(p), fx = v.ship.x + dir * edge;
        const way = Math.atan2(b.y - b.from, sx - fx), turn = Math.atan2(Math.sin(b.th - way), Math.cos(b.th - way));
        b.pt = v.t;
        body(ctx, G, b, fx + (sx - fx) * e, b.from + (b.y - b.from) * e, way + turn * ease((p - 0.6) / 0.4), v.t);
      } else if (u >= b.go && u < b.go + b.out) {
        const p = (u - b.go) / b.out, e = p * p, tx = v.ship.x - dir * edge, ty = b.y + b.rise;
        const way = Math.atan2(ty - b.y, tx - sx), turn = Math.atan2(Math.sin(way - b.th), Math.cos(way - b.th));
        body(ctx, G, b, sx + (tx - sx) * e, b.y + (ty - b.y) * e, b.th + turn * ease(p / 0.3), v.t);
      }
    }
  }

  function over(ctx, S, v) {
    const G = window.GenInsects;
    if (!G || !S.M) return;
    if (!S.roost && S.M.ok) seats(S, v);
    if (S.roost) roost(ctx, S, v, G);
    ctx.globalAlpha = v.a;
    /* the five draw last, so they stay on top */
    for (let i = ABOARD - 1; i >= 0; i--) {
      const b = bugs[i];
      if (aboard(b, v, v.u)) body(ctx, G, b, at.x, at.y, at.th, v.t);
    }
    ctx.globalAlpha = 1;
  }

  A.reg({
    n: 39, name: "Swarm", fam: "bugs", layer: "over", cost: 2, life: [7, 9], still: true, inst: "radar", bend: { jitter: 0.4 },
    line: () => "26 contacts · 8 kinds · 5 aboard, none at the airlock",
    start, over,
  });
})();

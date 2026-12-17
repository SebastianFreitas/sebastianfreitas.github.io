window.GenRootStory = (function () {
  "use strict";

  // ROUGH r50a: the story told after the grey circle is made (S = circle t, then 7.5 + chains t, then 15.5 + corrupt t).
  // Part 1, steps 1 to 3: the old ones' limb drags one grey ball to the middle, a thread to the blue outside,
  // grey universes branch from the ball, one red bit is recycled beside the star. Key poses, held still.
  const GREY = "#9a8f8c", THREAD = "#3a2c2f", BLUE = "#5b8fd6", BLUE_L = "#86aee6", THREAD_L = "#7a6d70", RED = "#b8525a", RED_D = "#8f3c45", STAR = "#f0e8c8";

  let st = null, stKey = "", lastStats = null;
  const GRIPS = [];

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const qn = (v, s) => Math.floor(v / s + 1e-6) * s;

  // r70a: the story's clock. State (the tree, colours, the star, the dress) runs on story time s = warp(real S); arms keep their real speed,
  // each anchored at real(its story start). Knots (story, real), piecewise linear; the story ends at real 40.5
  const KNOTS = [[0, 0], [5.5, 5.5], [9.5, 18], [11, 21], [12.5, 24], [15.5, 29], [22, 40.5]];
  const mapK = (v, a, b) => {
    if (v <= KNOTS[0][a]) return KNOTS[0][b];
    for (let i = 1; i < KNOTS.length; i++) if (v <= KNOTS[i][a]) { const p = KNOTS[i - 1], q = KNOTS[i]; return p[b] + (q[b] - p[b]) * (v - p[a]) / (q[a] - p[a]); }
    const e = KNOTS[KNOTS.length - 1]; return e[b] + (v - e[a]);
  };
  const warp = (S) => mapK(S, 1, 0), real = (s) => mapK(s, 0, 1);
  // r70c2: the six lifts (real S start t; t0 the start tick, g the grip tick, o the release tick) and the six tears (real S sprout; the burst follows 12 ticks later)
  const LIFTS = [25, 27.5, 30, 32.5, 35, 37.5].map((t, k) => ({ t, k, t0: Math.round(t * 12), g: Math.round(t * 12) + 12, o: Math.round(t * 12) + 30 }));
  const TEARS = [30.5, 32, 33.5, 35, 36.5, 38];
  // r70b1: the six carries (real S): each arm sprouts at t, grips the pile dot at t + 12/12 (r73a; holds to +15, the trip is +15 to +27), lands at t + 27/12 (the release), retracts from t + 30/12;
  // sock: its socket (sides alternate); the ball lands at LAND[k] (units of R from the centre, k 0 the centre ball; r70b2 roots a branch at each)
  const CARRIES = [3.25, 5.5, 7.5, 9.5, 11.5, 13.5].map((t, k) => ({ t, sock: [0, 3, 4, 2, 0, 3][k], k, c: Math.round(t * 12) + 12, o: Math.round(t * 12) + 27 }));
  const LAND = [[0, 0]].concat([40, 112, 184, 256, 328].map((d) => [0.55 * Math.cos(d * Math.PI / 180), 0.55 * Math.sin(d * Math.PI / 180)]));
  // r70c1: the blue blobs' leave ticks (real, 1/12 s): one every 1.5 s from the tick the blue line reaches the centre ball (S 13.333, one tick after 13.25);
  // a blob runs the thread in 24 held steps and arrives 24 ticks later; those arriving at S 18 or later run on to balls 2 to 6
  const BLOBS = [0, 1, 2, 3, 4, 5].map((k) => 160 + 18 * k);
  // how many carried dots have left the pile at S (the grip ticks passed)
  const taken = (S) => CARRIES.filter((c) => Math.floor(S * 12 + 1e-6) >= c.c).length;

  // chains' tree rules (newest tips, at most 3 kids, one kink per thread, short loop-backs), re-rooted at the ball (0, 0), units of R
  // r70b2: six branches, one rooted at each landed ball (nodes 0 to 5 are the roots, in CARRIES order); 10, 10, 9, 9, 9, 9 dots
  const BRANCH_N = [10, 10, 9, 9, 9, 9], NR = 6;
  function buildTree() {
    const r = GenChains.rng(5521);
    const nodes = LAND.map((p) => ({ x: p[0], y: p[1], rad: 0.07, par: -1, kids: 0 }));
    nodes.forEach((n, b) => { n.br = b; });
    // a thread's two segments (parent to kink, kink to dot), and the distance from a point to a segment
    const segsOf = (p, k, n) => [[p.x, p.y, k.x, k.y], [k.x, k.y, n.x, n.y]];
    const pdist = (px, py, s) => {
      const dx = s[2] - s[0], dy = s[3] - s[1], u = clamp(((px - s[0]) * dx + (py - s[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      return Math.hypot(px - s[0] - dx * u, py - s[1] - dy * u);
    };
    const left = BRANCH_N.slice(), order = [];
    for (let b = 0; order.length < 56; b = (b + 1) % NR) if (left[b] > 0) { left[b]--; order.push(b); }
    let guard = 0, fail = 0;
    while (nodes.length < NR + 56 && guard++ < 60000) {
      // a branch boxed in (80 fails) hands its turn to a later branch's dot
      if (fail > 0 && fail % 80 === 0) { const k = order.findIndex((b, q) => q > nodes.length - NR && b !== order[nodes.length - NR]); if (k > 0) { const q = order[k]; order[k] = order[nodes.length - NR]; order[nodes.length - NR] = q; } fail++; }
      const i = nodes.length, rad = 0.035 + 0.03 * r(), br = order[i - NR];
      const pool = [];
      for (let j = i - 1; j >= NR && pool.length < 10 + fail / 8; j--) if (nodes[j].br === br && nodes[j].kids < 3) pool.push(j);
      const pi = pool.length && r() < 0.88 ? pool[Math.floor(r() * r() * pool.length)] : br;
      if (nodes[pi].kids >= 3) { fail++; continue; }
      const p = nodes[pi], pd = Math.hypot(p.x, p.y);
      const a = pd > 0.1 && fail < 40 ? Math.atan2(p.y, p.x) + (r() - 0.5) * 2.2 : r() * 6.2832;
      const d = (p.rad + rad) * (2.4 + 1.6 * r());
      const x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d;
      if (Math.hypot(x, y) > 0.93 - rad) { fail++; continue; }
      let ok = true;
      for (let j = 0; j < i && ok; j++) if (Math.hypot(nodes[j].x - x, nodes[j].y - y) < (nodes[j].rad + rad) * 1.7) ok = false;
      if (!ok) { fail++; continue; }
      const off = (r() < 0.5 ? -1 : 1) * d * (0.12 + 0.13 * r());
      const kink = { x: (p.x + x) / 2 - Math.sin(a) * off, y: (p.y + y) / 2 + Math.cos(a) * off };
      // no dot or thread of this branch within reach of another branch's (the roots' own threads to the centre are left out)
      const mine = segsOf(p, kink, { x, y }), samp = [];
      mine.forEach((s) => { for (let q = 0; q <= 6; q++) samp.push([s[0] + (s[2] - s[0]) * q / 6, s[1] + (s[3] - s[1]) * q / 6]); });
      for (let j = NR; j < i && ok; j++) {
        const m = nodes[j];
        if (m.br === br) continue;
        if (samp.some((q) => Math.hypot(q[0] - m.x, q[1] - m.y) < m.rad + 0.025)) ok = false;
        else if (mine.some((s) => pdist(m.x, m.y, s) < m.rad + 0.025)) ok = false;
        else if (segsOf(nodes[m.par], m.kink, m).some((s) => samp.some((q) => pdist(q[0], q[1], s) < 0.035) || pdist(x, y, s) < rad + 0.025)) ok = false;
      }
      if (!ok) { fail++; continue; }
      fail = 0;
      const blob = []; for (let k = 0; k < 9; k++) blob.push(0.85 + r() * 0.3);
      nodes.push({ x, y, rad, par: pi, kids: 0, blob, kink, br });
      p.kids++;
    }
    const own = nodes.slice(NR), L = own.length;
    // r70b2: a branch's dots appear one by one over 3 s (the last branch squeezed to end by S 18) from its ball's landing tick, real S on the 1/12 grid
    const ord = BRANCH_N.map(() => 0);
    own.forEach((n) => {
      const b = n.br, s0 = CARRIES[b].o / 12, span = Math.min(3, 18 - s0), k = ord[b]++;
      n.t0 = qn(s0 + k / Math.max(1, BRANCH_N[b] - 1) * span, 1 / 12);
    });
    // r52b: a thread never starts before its parent's dot shows (2/12 s after the parent's own thread), so no dash floats
    own.forEach((n) => { if (n.par >= NR) n.t0 = Math.max(n.t0, nodes[n.par].t0 + 2 / 12); });
    const depth = (n) => { let g = 0, q = n; while (q.par >= 0) { g++; q = nodes[q.par]; } return g; };
    const loops = [];
    own.filter((n) => depth(n) > 1 && depth(n) <= 3 && Math.hypot(n.x, n.y) < 0.9).sort(() => r() - 0.5).slice(0, 3).forEach((n) => {
      const pts = [], o = nodes[n.br], dx = n.x - o.x, dy = n.y - o.y;
      for (let j = 1; j <= 2; j++) pts.push({ x: o.x + dx * (1 - j / 3) + dy * 0.15 * (j % 2 ? 1 : -1), y: o.y + dy * (1 - j / 3) - dx * 0.15 * (j % 2 ? 1 : -1) });
      loops.push({ n, pts, root: o, t0: n.t0 + 0.5 });
    });
    return { nodes, own, loops };
  }

  function buildStory(W, H, g) {
    const tree = buildTree();
    // the middle-right blue specks outside: the thread ends at their middle
    const grp = g.blues.filter((b) => b.x > 0.72 * W && b.x < 0.77 * W && b.y > 0.40 * H && b.y < 0.52 * H);
    let tx = 0.745 * W, ty = 0.46 * H;
    if (grp.length) { tx = grp.reduce((s, b) => s + b.x, 0) / grp.length; ty = grp.reduce((s, b) => s + b.y, 0) / grp.length; }
    plan(tree, W, H, g);
    // r70c1: the group's specks that today's thinning removes, in today's order (h high first), each given the blob leave tick that removes it: grpTick[i]
    const inG = (b) => b.x > 0.72 * W && b.x < 0.77 * W && b.y > 0.40 * H && b.y < 0.52 * H, grpTick = {};
    const goneG = g.blues.map((b, i) => ({ i, h: (i * 0.6180339) % 1, b })).filter((o) => o.b.t0 > 0 && inG(o.b) && o.h >= 0.2).sort((a, b) => b.h - a.h);
    goneG.forEach((o, j) => { grpTick[o.i] = BLOBS[Math.floor(j * BLOBS.length / goneG.length)]; });
    return { tree, tx, ty, grpTick };
  }

  // r50b: when each universe turns blue (tips first), red (a few, then most), which is lifted, which are torn, the rising stars
  function plan(T, W, H, g) {
    const r = GenChains.rng(8801), own = T.own, L = own.length;
    const byDist = own.slice().sort((a, b) => Math.hypot(b.x, b.y) - Math.hypot(a.x, a.y));
    byDist.forEach((n, k) => { n.bt = k / L < 0.85 ? qn(9.5 + k / (L * 0.85) * 1.5, 0.25) : 99; n.rt = 99; });
    const lift = byDist.find((n) => n.kids === 0 && n.bt < 99);
    lift.lift = true; lift.rt = 13.25; lift.lk = 0; lift.lg = LIFTS[0].g / 12;
    const few = [12.5, 12.75, 13.5, 13.75];
    const pool = byDist.filter((n) => n !== lift && n.bt < 99);
    few.forEach((tm) => { const n = pool.splice(Math.floor(r() * pool.length), 1)[0]; n.rt = tm; });
    // r51b: from S 15.5 red runs from the first reds along the threads, a step at a time, faster as S rises
    own.forEach((n) => { n.fixed = n.rt < 99; });
    const ceil12 = (v) => Math.ceil(v * 12 - 1e-6) / 12, gap = (t) => clamp(1.25 - (t - 15.5) / 6 * 0.75, 0.5, 1.25);
    const relax = (a, b) => {
      if (a.lift || b.fixed || a.rt >= 99) return false;
      const rd = Math.max(a.rt, 15.5), c = ceil12(rd + gap(rd));
      if (c < b.rt) { b.rt = c; return true; }
      return false;
    };
    // r70b2: red runs along the threads; the dots hanging straight off a ball are linked in creation order too (the balls hang on the centre ball's threads)
    const edges = own.filter((n) => n.par >= NR).map((n) => [T.nodes[n.par], n]), first = own.filter((n) => n.par < NR);
    first.forEach((n, k) => { if (k) edges.push([first[k - 1], n]); });
    for (let it = 0, ch = true; ch && it < 80; it++) {
      ch = false;
      edges.forEach(([a, n]) => { if (relax(a, n)) ch = true; if (relax(n, a)) ch = true; });
    }
    const leaves = own.filter((n) => n.kids === 0 && !n.lift && n.rt >= 15.5 && n.rt < 99);
    // r52a2: six tears; r70c2: real sprouts 30.5, 32 ... 38, the burst a second after each
    TEARS.forEach((sp) => {
      const n = leaves.splice(Math.floor(r() * leaves.length), 1)[0];
      if (!n) return;
      n.tear = (Math.round(sp * 12) + 12) / 12; n.tearS = warp(n.tear); n.rt = Math.min(n.rt, Math.max(15.5, warp(sp) - 0.5));   // tearS: story time (the red's); tear: real, the burst
      n.shards = [];
      const cnt = 3 + Math.floor(r() * 3), a0 = r() * 6.28;
      for (let k = 0; k < cnt; k++) {
        // a flat polygon of length 1 (units of its length), long axis along x, turned a little at each step
        const nv = 3 + (k % 2), pts = [];
        for (let j = 0; j < nv; j++) { const an = j * (6.28 / nv) + r() * 0.6, f = 0.7 + r() * 0.3; pts.push([Math.cos(an) * f, Math.sin(an) * f * 0.55]); }
        const x0 = Math.min(...pts.map((p) => p[0])), x1 = Math.max(...pts.map((p) => p[0])), sc = 1 / (x1 - x0), mx = (x0 + x1) / 2;
        n.shards.push({ a: a0 + k * 6.28 / cnt + (r() - 0.5) * 0.5, d: 0.9 + r() * 0.3, v: pts.map((p) => [(p[0] - mx) * sc, p[1] * sc]), c: k % 2, lk: 2 + r(), rot: r() * 6.28, spin: (r() < 0.5 ? -1 : 1) * (0.25 + 0.2 * r()) });
      }
    });
    // r70c2: the five later lifts each take one leaf that is red on its grip tick (farthest first, a branch not yet used when one is free; none a tear takes);
    // a leaf not yet red by then is turned red half a second before the grip
    LIFTS.forEach((L, k) => {
      if (!k) return;
      const gs = warp(L.g / 12), usedBr = own.filter((n) => n.lift).map((n) => n.br);
      const cand = byDist.filter((n) => n.kids === 0 && !n.lift && !n.tear && n.bt < 99);
      const nat = (n) => n.rt <= gs - 0.25, fresh = (n) => !usedBr.includes(n.br);
      const n = cand.find((q) => nat(q) && fresh(q)) || cand.find(nat) || cand.find(fresh) || cand[0];
      if (!nat(n)) n.rt = Math.max(12.5, gs - 0.5);
      n.lift = true; n.lk = k; n.lg = L.g / 12;
    });
    // a few stay blue: the last ones the red reaches
    own.filter((n) => !n.lift && !n.fixed && !n.tear && n.rt < 99).sort((a, b) => b.rt - a.rt).slice(0, Math.round(L * 0.12)).forEach((n) => { n.rt = 99; });
    // r52a: each torn dot's arm takes the socket nearest its rim point that no other arm holds in [tt - 1, tt + 1]
    // r70c2: the lifts plan the same way, all arms in the order of their start
    const socks = GenRootMass.sockets(W, H, 10), used = CARRIES.map((c) => ({ s: c.sock, a: c.t, b: c.t + 3 }));
    own.filter((n) => n.tear || n.lift).map((n) => ({ n, a: n.lift ? LIFTS[n.lk].t : n.tear - 1.0, b: n.lift ? LIFTS[n.lk].t + 3.5 : n.tear + 0.75 })).sort((p, q) => p.a - q.a).forEach(({ n, a, b }) => {
      const rim = { x: g.C.x + n.x / (Math.hypot(n.x, n.y) || 1) * g.R, y: g.C.y + n.y / (Math.hypot(n.x, n.y) || 1) * g.R };
      const win = (u) => u.a < b && u.b > a;
      const free = socks.map((p, s) => s).filter((s) => !used.some((u) => u.s === s && win(u)));
      // r52a2: skip a socket next to a busy one (neighbours are under 0.09 H apart) when another is free, so two arms never bunch
      const calm = free.filter((s) => !used.some((u) => win(u) && Math.hypot(socks[s].x - socks[u.s].x, socks[s].y - socks[u.s].y) < 0.09 * H));
      const pool = calm.length ? calm : free;
      pool.sort((a, b) => Math.hypot(socks[a].x - rim.x, socks[a].y - rim.y) - Math.hypot(socks[b].x - rim.x, socks[b].y - rim.y));
      n.sock = pool[0];
      used.push({ s: n.sock, a, b });
    });
    // r55b: the S of every grip (the hand closes), read by the mass to tense
    GRIPS.length = 0; CARRIES.forEach((c) => GRIPS.push(c.c / 12)); LIFTS.forEach((L) => GRIPS.push(L.g / 12));
    own.filter((n) => n.tear).forEach((n) => GRIPS.push(n.tear - 0.25));
    // r52a: 3 or 4 pale souls per torn dot, one every 0.25 s from 0.75 s after the tear
    T.stars = [];
    own.filter((n) => n.tear).forEach((n) => {
      const cnt = 3 + Math.floor(r() * 2);
      for (let k = 0; k < cnt; k++) T.stars.push({ n, ts: n.tear + 0.75 + k * 0.25, dir: r() < 0.5 ? -1 : 1 });
    });
    // r52b: six blue dots twinkle (a lighter blue for 1/4 s) while the tree holds, S 10.5 to 12.5
    const tpool = own.filter((n) => !n.lift && n.bt <= 10.5 && n.rt >= 15);
    [10.5, 11.0, 11.25, 11.75, 12.0, 12.25].forEach((tm) => { const n = tpool.splice(Math.floor(r() * tpool.length), 1)[0]; if (n) n.twk = tm; });
  }

  // the outside blue thins and shrinks from S 9.5 (used by the circle painter)
  function blueScale(S, i) {
    const t = warp(S);
    if (t < 9.5) return 1;
    const u = clamp(qn(t - 9.5, 0.5) / 1.5, 0, 1);
    const h = (i * 0.6180339) % 1, gone = (uu) => h >= 1 - 0.8 * Math.min(1, uu);
    // r70c1: a speck of the middle-right group goes on a blob's leave tick (shrinking in two held steps before it), not by the map
    if (st && st.grpTick && st.grpTick[i] !== undefined) {
      const ti = Math.floor(S * 12 + 1e-6), tk = st.grpTick[i];
      return ti >= tk ? 0 : ti >= tk - 1 ? 0.3 : ti >= tk - 2 ? 0.6 : 1 - 0.4 * u;
    }
    if (gone(u)) return 0;
    // r51b: a speck that goes shrinks in two held steps (0.6, then 0.3) before it is gone
    if (u < 1 && gone(u + 1 / 3)) return 0.3;
    if (u < 1 && gone(u + 2 / 3)) return 0.6;
    return 1 - 0.4 * u;
  }
  // the red star grows one more step when the lifted universe is dropped on it
  // r70a: the first bump is on the lift's release tick (real), the second at story 18
  // r70c2: the first bump (0.25) is split over the six releases
  const starBump = (S) => LIFTS.reduce((s, L) => s + (S >= L.o / 12 - 1e-6 ? 0.25 / 6 : 0), 0) + (warp(S) >= 18 ? 0.15 : 0);

  function drawBlobAt(ctx, x, y, rad, jit, col) { GenChains.blob(ctx, x, y, rad, jit, col); }

  function draw(ctx, W, H, S, g, reduced) {
    if (!window.GenChains || !g) return;
    const key = W + "x" + H;
    if (key !== stKey || !st) { stKey = key; st = buildStory(W, H, g); }
    const C = g.C, R = g.R, m = g.m;
    const JB = [1, 0.9, 1.1, 0.95, 1.05, 0.9, 1.1, 1, 0.92];
    ctx.save();
    // r51b: every timed change keys on the 1/12 s grid; a holding limb twitches (another tendril set) on one held step in five
    // r70a: si, Sq are real (the arms); sw is the story time and at() its grid (the state)
    const si = Math.floor(S * 12 + 1e-6), Sq = si / 12, sw = warp(S), siw = Math.floor(sw * 12 + 1e-6), at = (t) => siw >= Math.round(t * 12);
    // r55b: growth 0..3 in ticks: eased out over the 6 ticks after the sprout, eased in back to 0 over 6 ticks from the retract tick
    const eo = (u) => 1 - (1 - u) * (1 - u), sm = (u) => u * u * (3 - 2 * u);
    // r55c: a table per tick so an arm starts and ends as a small stub (the root lump swells in and out with it)
    const GIN = [0.25, 0.5, 1.0, 1.6, 2.2, 2.7], GOUT = [3, 2.5, 1.8, 1.0, 0.5, 0.25];
    // r73a: a hand's trip of 12 ticks: the weight of each step (two short at each end), 10 in all; the red lifts and the grey carries walk it
    const TRIP = [0.5, 0.5, 1, 1, 1, 1, 1, 1, 1, 1, 0.5, 0.5];
    const growth = (n, ns, nr) => (n < nr ? (n < ns ? 0 : n - ns >= 6 ? 3 : GIN[n - ns]) : n - nr >= 6 ? 0 : GOUT[n - nr]);
    // r55b: the S-wave phase travels with the tick and a per-socket offset; it freezes through a grip hold (g0 to g1) and resumes from there
    const wave = (sock, t, g0, g1) => ((t < g0 ? t : t < g1 ? g0 : t - (g1 - g0)) * 4 + sock * 1.37) % 4;

    // r52a: every arm is a ribbon rooted in a socket of the mass (GenRootMass.arm); the arms drawn at S are kept for the checks
    const arms = [], dump = [];   // dump: each arm's grow, open and target at this tick (for the checks)
    let souls = 0, routeMin = 9;
    const armAt = (sock, hx, hy, dx, dy, U, open, grow, via, wv, curl) => {
      const rt = GenRootMass.arm(ctx, W, H, g, sock, { x: hx, y: hy }, { x: dx, y: dy }, U, open, grow, via, wv, curl);
      if (!rt) return;
      if (!GenRootStory.check) return;
      arms.push({ sock });
      rt.pts.slice(0, -1).forEach((p) => { routeMin = Math.min(routeMin, Math.hypot(p.x - C.x, p.y - C.y) / R); });
      dump.push({ sock, grow, open, curl, x: hx, y: hy });
    };
    // r59: the hand's pose at the arm's tick n (ns sprout, c close, o release, nr retract): curl 1 to ns+3, 0.7, 0.3, 0 from ns+6 through nr
    // (the arm is still full length at nr, so a curl there closes on what it just let go), 0.5 at nr+1 once it has backed off, 1 after;
    // open 1 before c-1, 0.4 at c-1, 0 from c, 0.5 at o, 0.85 at o+1, 1 after (burst: 1 at o, no in-betweens); returns [open, curl]
    const handAt = (n, ns, c, o, nr, burst) => [
      n < c - 1 ? 1 : n < c ? 0.4 : n < o ? 0 : burst ? 1 : n === o ? 0.5 : n === o + 1 ? 0.85 : 1,
      n <= ns + 3 ? 1 : n === ns + 4 ? 0.7 : n === ns + 5 ? 0.3 : n <= nr ? 0 : n === nr + 1 ? 0.5 : 1];
    // step 1 (r70b1): six limbs each carry one grey ball up from the pile, the first to the middle of the disc, the rest to the LAND spots
    // r55d: while a ball is carried (ticks +19 to +26 of its carry) the route's interior points blend (polar about the disc centre) from the route for the ball at the rim to the one for the ball at the centre, so it never swaps side in one tick
    const viaBlend = (sock, T0, d0, T1, d1, U1, dT, sg) => {
      const PI2 = 2 * Math.PI;
      // per end: the interior points, the hand direction hd (as arm computes it) and the polyline [socket, ...interior, lead-in or wrist] that arm really draws
      const endOf = (T, d1) => {
        const r = GenRootMass.route(W, H, g, sock, T, d1, U1), inner = r.slice(1, -1), lw = inner.length ? inner[inner.length - 1] : r[0];
        const hl = Math.hypot(T.x - lw.x, T.y - lw.y), hd = hl >= U1 ? { x: (T.x - lw.x) / hl, y: (T.y - lw.y) / hl } : d1, a = hl > 2.2 * U1 ? 1.5 : 0.74;
        return { inner, hd, poly: [r[0]].concat(inner, [{ x: T.x - hd.x * a * U1 + hd.y * 0.05 * U1, y: T.y - hd.y * a * U1 - hd.x * 0.05 * U1 }]) };
      };
      const fr = (p) => { const c = [0]; for (let i = 1; i < p.length; i++) c.push(c[i - 1] + Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y)); return c.map((v) => v / (c[c.length - 1] || 1)); };
      const e0 = endOf(T0, d0), e1 = endOf(T1, d1);
      // the end with fewer interior points gets padding points on its drawn polyline at the other's arc fractions
      const pad = (e, o) => {
        const n = o.inner.length - e.inner.length;
        if (n <= 0) return e.inner;
        const fs = fr(o.poly).slice(1, -1), p = e.poly.slice();
        for (let k = 0; k < n; k++) {
          const f = fs[Math.round((k + 0.5) * fs.length / n - 0.5)], c = fr(p); let i = 1; while (i < p.length - 1 && c[i] < f) i++;
          const u = (f - c[i - 1]) / ((c[i] - c[i - 1]) || 1);
          p.splice(i, 0, { x: p[i - 1].x + (p[i].x - p[i - 1].x) * u, y: p[i - 1].y + (p[i].y - p[i - 1].y) * u });
        }
        return p.slice(1, -1);
      };
      const a0 = pad(e0, e1), a1 = pad(e1, e0), pts = [];
      for (let i = 0; i < a0.length; i++) {
        const p = a0[i], q = a1[i], t0 = Math.atan2(p.y - C.y, p.x - C.x);
        let da = Math.atan2(q.y - C.y, q.x - C.x) - t0; while (da > Math.PI) da -= PI2; while (da < -Math.PI) da += PI2;
        if (sg) { while (da * sg < 0) da += PI2 * sg; }
        const rr = Math.hypot(p.x - C.x, p.y - C.y) * (1 - dT) + Math.hypot(q.x - C.x, q.y - C.y) * dT, aa = t0 + da * dT;
        pts.push({ x: C.x + Math.cos(aa) * rr, y: C.y + Math.sin(aa) * rr });
      }
      const h0 = Math.atan2(e0.hd.y, e0.hd.x);
      let dh = Math.atan2(e1.hd.y, e1.hd.x) - h0; while (dh > Math.PI) dh -= PI2; while (dh < -Math.PI) dh += PI2;
      return { pts, hd: { x: Math.cos(h0 + dh * dT), y: Math.sin(h0 + dh * dT) } };
    };
    // r76c: the grey carry's arm (carries 2, 4, 6) from the sprout to the end of the retract: always 12 interior points; 8 go round the disc at 1.38 R on the side
    // it came down by (sg), in equal angle steps from the socket to E (the ring point LEAD before the hand's angle, 40 degrees, 15 while the hand is still at the pile),
    // the radius easing out over the first two; then 4 on a cubic Hermite from E to the hand T, starting along the ring and ending along u (the hand's direction)
    // r78 (r103: every carry): the curve-in from E (leaving along m0, length L) to the line back from the hand T along u at 0.8 U (the arm's wrist sits 0.74 U back),
    // n points on a cubic Hermite, so the arm never runs past the wrist and doubles back
    const curveEnd = (E, m0, L, T, u, n, U) => {
      const Q = { x: T.x - u.x * 0.8 * U, y: T.y - u.y * 0.8 * U }, LQ = Math.hypot(Q.x - E.x, Q.y - E.y) || 1, m1 = { x: u.x * LQ, y: u.y * LQ }, out = [];
      m0.x *= LQ / L; m0.y *= LQ / L;
      for (let i = 1; i <= n; i++) {
        const s = i / n, s2 = s * s, s3 = s2 * s, h00 = 2 * s3 - 3 * s2 + 1, h10 = s3 - 2 * s2 + s, h01 = -2 * s3 + 3 * s2, h11 = s3 - s2;
        out.push({ x: h00 * E.x + h10 * m0.x + h01 * Q.x + h11 * m1.x, y: h00 * E.y + h10 * m0.y + h01 * Q.y + h11 * m1.y });
      }
      return out;
    };
    // r77c (r103: every carry): smooth the corners near the wrist from point `from` on; the socket and the hand stay fixed (r78: the point next to the hand moves too, its next is the wrist spot)
    const easeEnd = (sk, pts, T, u, from, U) => {
      const Wp = { x: T.x - u.x * 0.74 * U, y: T.y - u.y * 0.74 * U };
      for (let pass = 0; pass < 5; pass++) {
        const q = [sk].concat(pts, [Wp]);
        for (let i = 1 + from; i < q.length - 1; i++) pts[i - 1] = { x: 0.25 * q[i - 1].x + 0.5 * q[i].x + 0.25 * q[i + 1].x, y: 0.25 * q[i - 1].y + 0.5 * q[i].y + 0.25 * q[i + 1].y };
      }
      const pl = pts[pts.length - 1], ll = Math.hypot(T.x - pl.x, T.y - pl.y) || 1;
      return { x: (T.x - pl.x) / ll, y: (T.y - pl.y) / ll };
    };
    const carryVia = (sk, T, P, Sp, dT, sg, t0, si, arr) => {
      const LIM = 10 * Math.PI / 180;
      const PI2 = 2 * Math.PI, rho = 1.38 * R, ang = (p) => Math.atan2(p.y - C.y, p.x - C.x), sm1 = (v) => v * v * (3 - 2 * v);
      const a0 = ang(sk), r0 = Math.hypot(sk.x - C.x, sk.y - C.y), k = Math.min(1, Math.max(0, (Math.hypot(T.x - C.x, T.y - C.y) / R - 1) / 0.2));
      // r76d: aE follows the hand's angle only while the hand is at the pile; from the grip it runs by trip progress to the spot's angle less 40 degrees
      const kP = Math.min(1, Math.max(0, (Math.hypot(P.x - C.x, P.y - C.y) / R - 1) / 0.2)), aG = ang(P) - sg * (40 + (15 - 40) * sm1(kP)) * Math.PI / 180;
      // r76e: E in sweep coordinates (angle from the socket's, in the sg direction, 0 to 360, never wraps): linear from the grip's to the spot's, capped 20 degrees short of the hand
      const swOf = (a) => (((a - a0) * sg) % PI2 + PI2) % PI2, d20 = 20 * Math.PI / 180;
      const swG = swOf(aG), swS = swOf(ang(Sp) - sg * (arr ? Math.min(40, 0.6 * swOf(ang(Sp)) * 180 / Math.PI) : 40) * Math.PI / 180);
      const wT = sm1(Math.min(1, Math.max(0, (Math.hypot(T.x - C.x, T.y - C.y) / R - 0.25) / 0.2)));
      const cap = swOf(ang(Sp)) * (1 - wT) + swOf(ang(T)) * wT - d20;
      // r76f: from the grip tick E follows that target by at most LIM degrees a tick (recomputed each draw): the target is the linear value, capped 20 degrees
      // short of the hand's sweep while the hand is outside 0.45 R, and the spot's value once landed
      let swv = Math.min(swG, cap);
      for (let s = t0 + 16; s <= si; s++) {
        const k = s - t0 - 15, dS = k >= 12 ? 1 : TRIP.slice(0, k).reduce((q, v) => q + v, 0) / 10;
        const Ts = { x: P.x + (Sp.x - P.x) * dS, y: P.y + (Sp.y - P.y) * dS };
        let tg = swG + (swS - swG) * dS;
        if (k < 12 && Math.hypot(Ts.x - C.x, Ts.y - C.y) / R >= 0.45) tg = Math.min(tg, swOf(ang(Ts)) - d20);
        swv += Math.max(-LIM, Math.min(LIM, tg - swv));
      }
      const sw = swv * sg;
      const pts = [];
      for (let i = 1; i <= 8; i++) {
        const r = r0 + (rho - r0) * sm1(Math.min(1, i / 4)), a = a0 + sw * i / 8;
        pts.push({ x: C.x + Math.cos(a) * r, y: C.y + Math.sin(a) * r });
      }
      const E = pts[7], ae = a0 + sw, L = Math.hypot(T.x - E.x, T.y - E.y) || 1, u = { x: (T.x - E.x) / L, y: (T.y - E.y) / L };
      // r77b: carry 6 starts the curve-in along the way the arm actually arrives at E, not the ideal ring tangent
      const pE = pts[6], lE = Math.hypot(E.x - pE.x, E.y - pE.y) || 1;
      const m0 = arr ? { x: (E.x - pE.x) / lE * L, y: (E.y - pE.y) / lE * L } : { x: -Math.sin(ae) * sg * L, y: Math.cos(ae) * sg * L };
      for (const p of curveEnd(E, m0, L, T, u, 4, 0.9 * R)) pts.push(p);
      pts.hu = easeEnd(sk, pts, T, u, 0, 0.9 * R);
      return pts;
    };
    // r103f: the carries 1, 3, 5: the arm keeps its own route (base: the interior points it takes) up to E, the point Lc (L, at most 0.6 of the route) back from the hand T,
    // 8 points evenly by length to E, then the same curve-in and easing as carries 2, 4, 6 (n points); the route's own corner and wrist are dropped
    const pathVia = (sk, base, T, L, n, U) => {
      const poly = [sk].concat(base, [T]), cum = [0];
      for (let i = 1; i < poly.length; i++) cum.push(cum[i - 1] + Math.hypot(poly[i].x - poly[i - 1].x, poly[i].y - poly[i - 1].y));
      const S = cum[cum.length - 1], sE = S - Math.min(L, 0.6 * S);
      const at = (s) => {
        s = Math.max(0, Math.min(S, s)); let i = 1; while (i < poly.length - 1 && cum[i] < s) i++;
        const f = (s - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1);
        return { x: poly[i - 1].x + (poly[i].x - poly[i - 1].x) * f, y: poly[i - 1].y + (poly[i].y - poly[i - 1].y) * f };
      };
      const pts = [];
      for (let i = 1; i <= 8; i++) pts.push(at(i * sE / 8));
      const E = pts[7], a = at(sE - 0.15 * R), b = at(sE + 0.15 * R), Lm = Math.hypot(b.x - a.x, b.y - a.y) || 1, LE = Math.hypot(T.x - E.x, T.y - E.y) || 1;
      const u = { x: (T.x - E.x) / LE, y: (T.y - E.y) / LE }, m0 = { x: (b.x - a.x) / Lm * LE, y: (b.y - a.y) / Lm * LE };
      for (const p of curveEnd(E, m0, LE, T, u, n, U)) pts.push(p);
      pts.hu = easeEnd(sk, pts, T, u, 0, U);
      return pts;
    };
    // r52b: the ball's lit half is #6e5c5e (lighter than the floor), shade #3e3234 on the right
    // r74 ROUGH: the ball is a base: a solid ball of 0.12 R (was 0.07), its shade side the dots' grey and its lit side paler, no outline,
    // so it reads in the fist, on the red and as the biggest, brightest thing among the dots (a dark ball with a pale rim read as a hole or an eye)
    const BR = 0.12 * R;
    const greyBall = (x, y, r, lit, shade) => {
      if (window.GenSoup) GenSoup.shaded(ctx, x, y, r || BR, lit || "#d2c8c4", shade || GREY, m);
      else drawBlobAt(ctx, x, y, r || BR, JB, shade || GREY);
    };
    // r75: the grip: the pile dot the hand closes on swells and pales in held steps through the hold (c to c+3), from the pile's dust
    // (#5a4a4c / #3e3234, 0.55 BR) to the base ball in the fist; it is drawn under the hand so the fist's ribbons wrap it
    const GRIP_STEP = [[0.55, "#5a4a4c", "#3e3234"], [0.72, "#7e7072", "#5a4e4f"], [0.88, "#a89c99", "#7a6f6d"], [1, "#d2c8c4", GREY]];
    CARRIES.forEach((cr) => {
      const t0 = Math.round(cr.t * 12), c = cr.c, o = cr.o, sp = LAND[cr.k], Sp = { x: C.x + sp[0] * R, y: C.y + sp[1] * R };
      const P = window.GenEye ? GenEye.pileCarry(W, H, cr.k) : { x: 0.5 * W, y: 0.84 * H };
      // r73: the hand lands pointing in from the side of the disc its arm came down by (the sign of the grip route's turn about the centre;
      // by the socket's side when the route has no ring point), so the body only draws back up that side while it carries and never folds across
      const d0 = { x: 0, y: 1 }, rP = GenRootMass.route(W, H, g, cr.sock, P, d0, 0.9 * R) || [];
      let tu = 0;
      for (let i = 1; i < rP.length - 1; i++) { let da = Math.atan2(rP[i].y - C.y, rP[i].x - C.x) - Math.atan2(rP[i - 1].y - C.y, rP[i - 1].x - C.x); while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; tu += da; }
      const d1 = { x: tu < 0 ? 1 : tu > 0 ? -1 : cr.sock === 0 || cr.sock === 4 ? 1 : -1, y: 0 };
      // r73a: the trip is +15 to +27, the hand walks the straight line pile to spot by the TRIP weights; the arm keeps the side it came down by through the trip and the retract
      const tk = si - t0 - 15, dT = tk <= 0 ? 0 : tk >= 12 ? 1 : TRIP.slice(0, tk).reduce((s, v) => s + v, 0) / 10;
      const bx = P.x + (Sp.x - P.x) * dT, by = P.y + (Sp.y - P.y) * dT;
      const gD = growth(si, t0, t0 + 30);
      const hd = dT <= 0 ? d0 : d1;
      const viaD = si > t0 + 15 && si < t0 + 27 && gD > 0 ? viaBlend(cr.sock, P, d0, Sp, d1, 0.9 * R, dT) : null;
      // r76: gate: the odd k (carries 2, 4, 6), the ones whose old end route lay across the disc; 1, 3, 5 keep the old routes
      let via = viaD;
      let hu = hd;
      if (cr.k % 2 === 1 && si >= t0 && gD > 0 && rP.length) { via = carryVia(rP[0], { x: bx, y: by }, P, Sp, dT, (d1.x > 0 ? -1 : 1) * (cr.k === 5 ? -1 : 1), t0, si, cr.k === 5); hu = via.hu; }
      if (cr.k % 2 === 0 && si >= t0 && gD > 0 && rP.length) {
        const Tn = { x: bx, y: by }, base = viaD ? viaD.pts : GenRootMass.route(W, H, g, cr.sock, Tn, hd, 0.9 * R).slice(1, -1);
        via = pathVia(rP[0], base, Tn, 2.5 * 0.9 * R, 5, 0.9 * R); hu = via.hu;
      }
      if (si >= c && si < o) {
        const gs = GRIP_STEP[Math.min(3, si - c)];
        greyBall(bx, by, gs[0] * BR, gs[1], gs[2]);
      }
      if (si >= t0 && gD > 0) { const h = handAt(si, t0, c, o, t0 + 30); armAt(cr.sock, bx, by, hu.x, hu.y, 0.9 * R, h[0], gD, via, wave(cr.sock, Sq, c / 12, (c + 3) / 12), h[1]); }
    });

    // step 2: a thin thread from the ball over the rim to the blue; blue creeps in from the outside end
    if (si >= CARRIES[0].o) {
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.strokeStyle = THREAD_L; ctx.lineWidth = Math.max(2, 0.003 * m);   // r52b: one step lighter, reads on the disc and outside
      ctx.beginPath(); ctx.moveTo(C.x, C.y); ctx.lineTo(st.tx, st.ty); ctx.stroke();
      const fb = clamp(qn(sw - 5.0, 0.25) / 3.0, 0, 1);
      if (fb > 0) {
        ctx.strokeStyle = BLUE;
        ctx.beginPath(); ctx.moveTo(st.tx, st.ty); ctx.lineTo(st.tx + (C.x - st.tx) * fb, st.ty + (C.y - st.ty) * fb); ctx.stroke();
      }
      greyBall(C.x, C.y);
    }
    // r70b1: balls 2 to 6, landed, each joined to the centre ball by one kinked thread (the tree's thread look)
    CARRIES.slice(1).forEach((cr) => {
      if (si < cr.o) return;
      const sp = LAND[cr.k], x = C.x + sp[0] * R, y = C.y + sp[1] * R, kx = (C.x + x) / 2 - (y - C.y) * 0.12, ky = (C.y + y) / 2 + (x - C.x) * 0.12;
      ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = THREAD; ctx.lineWidth = Math.max(2, 2 * W / 1440);
      ctx.beginPath(); ctx.moveTo(C.x, C.y); ctx.lineTo(kx, ky); ctx.lineTo(x, y); ctx.stroke();
      greyBall(x, y);
    });
    // r70c1: blue blobs travel the thread from the outside blue to the centre ball (24 held steps, the last two sinking at 0.6, 0.3); those arriving at S 18 or later
    // run on along the threads to balls 2 to 6 (12 held steps, the same sink). Flat dots, none in reduced motion
    if (!reduced) {
      ctx.fillStyle = BLUE;
      const dot = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill(); };
      BLOBS.forEach((tk) => {
        const n = si - tk;
        if (n >= 0 && n < 24) dot(st.tx + (C.x - st.tx) * n / 23, st.ty + (C.y - st.ty) * n / 23, 0.0075 * m * 1.5 * (n === 23 ? 0.3 : n === 22 ? 0.6 : 1));
        const q = si - (tk + 24);
        if (tk + 24 < 216 || q < 0 || q >= 12) return;
        CARRIES.slice(1).forEach((cr) => {
          if (si < cr.o) return;
          const sp = LAND[cr.k], x = C.x + sp[0] * R, y = C.y + sp[1] * R, kx = (C.x + x) / 2 - (y - C.y) * 0.12, ky = (C.y + y) / 2 + (x - C.x) * 0.12;
          const l1 = Math.hypot(kx - C.x, ky - C.y), l2 = Math.hypot(x - kx, y - ky), s = (q / 11) * (l1 + l2);
          const px = s <= l1 ? C.x + (kx - C.x) * s / l1 : kx + (x - kx) * (s - l1) / l2, py = s <= l1 ? C.y + (ky - C.y) * s / l1 : ky + (y - ky) * (s - l1) / l2;
          dot(px, py, 0.0075 * m * (q === 11 ? 0.3 : q === 10 ? 0.6 : 1));
        });
      });
    }

    // step 3: grey universes branch out from the ball
    if (S >= 5.5) {
      const atR = (t) => si >= Math.round(t * 12);   // r70b2: dot starts are real time
      const T = st.tree, nodes = T.nodes, X = (n) => C.x + n.x * R, Y = (n) => C.y + n.y * R;
      ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = THREAD; ctx.lineWidth = Math.max(2, 2 * W / 1440);
      // r55b: reduced (S 22) draws the last tear at its grip, the dot still in the fist
      const alive = (n) => atR(n.t0) && !(n.lift && S >= n.lg - 1e-6) && !(n.tear && S >= n.tear - 1e-6 && !(reduced && n.tearS > 21));
      const col = (n) => (at(n.rt) ? RED : at(n.bt) ? BLUE : GREY);
      // a part (f0 to f1, as fractions of its length) of the thread from a to n, through its kink
      const part = (a, n, f0, f1) => {
        const l1 = Math.hypot(X(n.kink) - X(a), Y(n.kink) - Y(a)), l2 = Math.hypot(X(n) - X(n.kink), Y(n) - Y(n.kink)), tot = l1 + l2;
        const pt = (s) => (s <= l1 ? [X(a) + (X(n.kink) - X(a)) * s / l1, Y(a) + (Y(n.kink) - Y(a)) * s / l1]
          : [X(n.kink) + (X(n) - X(n.kink)) * (s - l1) / l2, Y(n.kink) + (Y(n) - Y(n.kink)) * (s - l1) / l2]);
        const s0 = f0 * tot, s1 = f1 * tot, p0 = pt(s0), p1 = pt(s1);
        ctx.beginPath(); ctx.moveTo(p0[0], p0[1]);
        if (s0 < l1 && s1 > l1) ctx.lineTo(X(n.kink), Y(n.kink));
        ctx.lineTo(p1[0], p1[1]); ctx.stroke();
      };
      T.own.forEach((n) => {
        if (!alive(n)) return;
        const a = nodes[n.par], f = atR(n.t0 + 1 / 12) ? 1 : 0.5;
        ctx.strokeStyle = THREAD; part(a, n, 0, f);
        // blue runs in along the thread from the dot's side (two held steps), red from the red end
        if (n.bt < 99 && f === 1 && at(n.bt - 5 / 12)) { ctx.strokeStyle = BLUE; part(a, n, at(n.bt - 4 / 12) ? 0 : 0.5, 1); }
        const rp = n.par >= NR ? a.rt : 99, lo = Math.min(n.rt, rp), hi = n.par >= NR ? Math.max(n.rt, rp) : n.rt;
        const he = n.par >= NR ? Math.max(lo, hi - 3 / 12) : hi;
        if (hi < 99 && f === 1 && at(he)) { ctx.strokeStyle = RED; const nSide = n.rt <= rp; part(a, n, at(he + 1 / 12) ? 0 : (nSide ? 0.5 : 0), at(he + 1 / 12) ? 1 : (nSide ? 1 : 0.5)); }
      });
      ctx.strokeStyle = THREAD;
      T.loops.forEach((l) => {
        if (!atR(l.t0)) return;
        ctx.beginPath(); ctx.moveTo(X(l.n), Y(l.n)); l.pts.forEach((p) => ctx.lineTo(X(p), Y(p))); ctx.lineTo(X(l.root), Y(l.root)); ctx.stroke();
      });
      // r51b: a dot shows half size for 2/12 s after its thread; a colour change shows as a chip on the lit left half for 2/12 s first
      T.own.forEach((n) => {
        if (!alive(n) || !atR(n.t0 + 2 / 12)) return;
        const rr = n.rad * R * (atR(n.t0 + 4 / 12) ? 1 : 0.5);
        let c = col(n);
        if (c === BLUE && n.twk && at(n.twk) && !at(n.twk + 3 / 12)) c = BLUE_L;
        drawBlobAt(ctx, X(n), Y(n), rr, n.blob, c);
        const next = c === GREY && n.bt < 99 && at(n.bt - 2 / 12) ? BLUE : c !== RED && n.rt < 99 && at(n.rt - 2 / 12) ? RED : null;
        if (next) {
          ctx.save(); ctx.beginPath(); ctx.rect(X(n) - 2 * rr, Y(n) - 2 * rr, 2 * rr, 4 * rr); ctx.clip();
          drawBlobAt(ctx, X(n), Y(n), rr, n.blob, next); ctx.restore();
        }
      });
      // r74 ROUGH: the six bases draw over the threads and the dots and stay grey (the centre ball used to turn blue at sw 9.5, red at 15.5)
      CARRIES.forEach((cr) => { if (si >= cr.o) greyBall(C.x + LAND[cr.k][0] * R, C.y + LAND[cr.k][1] * R); });

      // the red being recycled: one red bit beside the star, then split into a blue ball and grey specks
      const px = g.P.x + 0.07 * m, pyy = g.P.y + 0.05 * m, s = 0.012 * m;
      const bit = (x, y, k, col) => {
        ctx.fillStyle = col; ctx.beginPath();
        for (let v = 0; v < 6; v++) { const an = v * 1.047 + k, rr = k * 0 + s * (0.65 + 0.35 * Math.sin(k * 3 + v * 2.1)); ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); }
        ctx.closePath(); ctx.fill();
      };
      // r51a: a loop from S 6.5 to the end (r70a: real 40.5), one bit every 2.5 s real: peels off, splits, blue drifts to the blue group, specks sink; gone before the next
      for (let k = 0, s0 = 6.5; s0 <= S && s0 < 40.5; k++, s0 += 2.5) {
        const dt = S - s0, kx = px + ((k * 0.618) % 1 - 0.5) * 0.03 * m, ky = pyy + ((k * 0.382) % 1 - 0.5) * 0.02 * m;
        if (dt < 0.5) bit(kx, ky, 1.3 + k * 0.7, RED);
        else if (dt < 2.25) {
          const u = clamp(qn(dt - 0.5, 0.5) / 1.5, 0, 1);
          const bd = Math.hypot(st.tx - kx, st.ty - ky) || 1;
          ctx.fillStyle = BLUE; ctx.beginPath();
          const sk = dt >= 2.0 ? 0.3 : dt >= 1.75 ? 0.6 : 1;   // r51b: shrinks in two held steps before it is gone
          ctx.arc(kx + 0.032 * m + (st.tx - kx) / bd * 0.08 * m * u, ky - 0.012 * m + (st.ty - ky) / bd * 0.08 * m * u, 0.009 * m * sk, 0, 6.2832); ctx.fill();
          ctx.fillStyle = GREY;
          [[-0.026, 0.014, 0.004], [0.004, 0.03, 0.0045], [0.03, 0.024, 0.004], [-0.012, -0.03, 0.0035]].slice(0, 3 + (k % 2)).forEach((q) => {
            ctx.beginPath(); ctx.arc(kx + q[0] * m, ky + q[1] * m + 0.07 * m * u, q[2] * m * sk, 0, 6.2832); ctx.fill();
          });
        }
      }

      // step 7: the limb lifts one red universe over the rim and drops it on the red star (the star grows at the drop)
      // r70c2: six lifts, each its own dot, socket and start (LIFTS)
      const P = g.P;
      T.own.filter((n) => n.lift).forEach((lf) => {
      const SK = lf.sock;
      // r52a: every arm grows from a socket in the mass
      const ang = Math.atan2(lf.y, lf.x), ux = -Math.cos(ang), uy = -Math.sin(ang);
      // r71a: sprout +0, open on the dot +1.0 s (close +12 ticks, the dot is the blob in the fist), hold to +18, the trip of 12 ticks (+18 to +30) out through the rim
      // nearest the dot, then round the disc at 1.40 R and in to the star (the first two and last two steps short), release +30, retract +36
      // r70a: the ticks run from the lift's real start tick (t0)
      const L0 = LIFTS[lf.lk].t0, gL = growth(si, L0, L0 + 36);
      if (gL > 0) {
        const A = { x: X(lf), y: Y(lf) }, tk = si - L0 - 18;
        const cu = tk <= 0 ? 0 : tk >= 12 ? 1 : TRIP.slice(0, tk).reduce((s, v) => s + v, 0) / 10;
        // the hand's path: straight out from the dot to 1.40 R on its own side, then a spiral about the disc's centre to the star (never under 1.30 R), taken by arc length
        const B = { x: C.x + Math.cos(ang) * 1.4 * R, y: C.y + Math.sin(ang) * 1.4 * R };
        let dA = Math.atan2(P.y - C.y, P.x - C.x) - ang; while (dA > Math.PI) dA -= 2 * Math.PI; while (dA < -Math.PI) dA += 2 * Math.PI;
        // r72a: never under the disc (a turn through straight down goes the other way, over the top); a long turn rides at 1.40 R until acos(1.4 R / rP) short of the star, then moves out
        const rP = Math.hypot(P.x - C.x, P.y - C.y), path = [A, B], acn = Math.acos(1.4 * R / rP);
        let dn = (Math.PI / 2 - ang) % (2 * Math.PI); if (dn > Math.PI) dn -= 2 * Math.PI; if (dn < -Math.PI) dn += 2 * Math.PI;
        if (dn * dA > 0 && Math.abs(dn) < Math.abs(dA)) dA -= Math.sign(dA) * 2 * Math.PI;
        const NS = Math.abs(dA) <= acn ? 24 : 48;
        for (let j = 1; j <= NS; j++) {
          const w = j / NS, rem = Math.abs(dA) * (1 - w), rw = Math.abs(dA) <= acn ? 1.4 * R + (rP - 1.4 * R) * w : 1.4 * R + (rP - 1.4 * R) * (rem >= acn ? 0 : 1 - rem / acn);
          path.push({ x: C.x + Math.cos(ang + dA * w) * rw, y: C.y + Math.sin(ang + dA * w) * rw });
        }
        const cl = [0]; for (let j = 1; j < path.length; j++) cl.push(cl[j - 1] + Math.hypot(path[j].x - path[j - 1].x, path[j].y - path[j - 1].y));
        let pj = 1; while (pj < path.length - 1 && cl[pj] < cu * cl[cl.length - 1]) pj++;
        const pu = clamp((cu * cl[cl.length - 1] - cl[pj - 1]) / ((cl[pj] - cl[pj - 1]) || 1), 0, 1);
        const hx = path[pj - 1].x + (path[pj].x - path[pj - 1].x) * pu, hy = path[pj - 1].y + (path[pj].y - path[pj - 1].y) * pu;
        // r53: no kink; from the hanging mass the way to the star runs over the disc's upper-left (the direction turns from the dot's to that as it is carried)
        const sk4 = GenRootMass.sockets(W, H, 10, true)[SK];
        const pd = Math.hypot(P.x - sk4.x, P.y - sk4.y) || 1;
        let dx = ux + ((P.x - sk4.x) / pd - ux) * cu, dy = uy + ((P.y - sk4.y) / pd - uy) * cu;
        const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
        if (si >= L0 + 12 && si < L0 + 30) drawBlobAt(ctx, hx, hy, lf.rad * R, lf.blob, RED);
        // r55e: while the dot is carried (ticks 178 to 182) the route blends from the one for the dot to the one for the star
        const viaL = si > L0 + 18 && si < L0 + 30 ? viaBlend(SK, A, { x: ux, y: uy }, P, { x: (P.x - sk4.x) / pd, y: (P.y - sk4.y) / pd }, 0.7 * R, cu, Math.sign(dA)) : null;
        const hl = handAt(si, L0, L0 + 12, L0 + 30, L0 + 36);
        // r103g: red lift 1: the arm keeps its own route up to E, 2.5 U back from the hand, then curves in like carries 1, 3, 5 (U = 0.7 R)
        let viaR = viaL, hu = { x: dx, y: dy };
        if (lf.lk === 0) {
          const Tn = { x: hx, y: hy };
          viaR = pathVia(sk4, viaL ? viaL.pts : GenRootMass.route(W, H, g, SK, Tn, { x: dx, y: dy }, 0.7 * R).slice(1, -1), Tn, 3.0 * 0.7 * R, 5, 0.7 * R); hu = viaR.hu;
        }
        armAt(SK, hx, hy, hu.x, hu.y, 0.7 * R, hl[0], gL, viaR, wave(SK, Sq, (L0 + 12) / 12, (L0 + 15) / 12), hl[1]);
      }
      });

      // step 8: limbs tear red universes into flat shards; pale souls rise out of the empty spots
      T.own.forEach((n) => {
        if (!n.tear) return;
        const tt = n.tear;
        const tn = Math.round(tt * 12), nn = reduced && n.tearS > 21 ? tn - 3 : si, gT = growth(nn, tn - 12, tn + 3);
        if (gT > 0) {
          // r55b: sprout tt-1.0, full and open on the dot tt-0.5, close tt-0.25 and hold, burst at tt (the hand opens), hold open, retract tt+0.25 to tt+0.75
          const rl = Math.hypot(n.x, n.y) || 1;
          // r54: a dot in the lower half is reached level from its own side, not from below (the arm dived under it into the floor row and hooked back up)
          let tdx = -n.x / rl, tdy = -n.y / rl;
          if (tdy < 0) { tdx = Math.abs(tdx) > 0.05 ? Math.sign(tdx) : 1; tdy = 0; }
          const ht = handAt(nn, tn - 12, tn - 3, tn, tn + 3, true);
          armAt(n.sock, X(n), Y(n), tdx, tdy, 0.7 * R, ht[0], gT, null, wave(n.sock, nn / 12, tt - 0.25, tt), ht[1]);
        }
        if (S < tt - 1e-6 || (reduced && n.tearS > 21)) return;
        // r55b: from the dot at flight 0, tick by tick over 0.5 s, eased out, turning a little as it goes
        const fr = eo(clamp((si - tn) / 6, 0, 1)), stp = 3 * fr;
        n.shards.forEach((sh) => {
          const far = 0.35 * R * sh.d * fr;
          const cx = X(n) + Math.cos(sh.a) * far, cy = Y(n) + Math.sin(sh.a) * far;
          const L = Math.max(n.rad * R * sh.lk * 2, 10 * m / 1080), rot = sh.rot + sh.spin * stp, cr = Math.cos(rot), sr = Math.sin(rot);
          ctx.beginPath();
          sh.v.forEach((v, k) => { const lx = v[0] * L, ly = v[1] * L, qx = cx + lx * cr - ly * sr, qy = cy + lx * sr + ly * cr; k ? ctx.lineTo(qx, qy) : ctx.moveTo(qx, qy); });
          ctx.closePath();
          ctx.fillStyle = RED; ctx.fill();
          ctx.save(); ctx.clip(); ctx.fillStyle = RED_D; ctx.fillRect(cx + 0.05 * L, cy - L, L, 2 * L); ctx.restore();
        });
      });
      // r52a: pale souls rise only from torn reds: 0.07 R every 3/12 s, a sideways zigzag every other step, past the rim, then two held steps smaller
      T.stars.forEach((s) => {
        const n = s.n, cutY = C.y - R - 0.6 * R, jEnd = Math.floor((Y(n) - cutY) / (0.07 * R)) + 1, end = Math.min(s.ts + 6, s.ts + jEnd * 0.25);
        if (S < s.ts || S >= end) return;
        const k = Math.floor((S - s.ts) * 4 + 1e-6), left = Math.round((end - S) * 4);
        const x = X(n) + (k % 2) * s.dir * 0.03 * R, y = Y(n) - k * 0.07 * R;
        const rr = Math.max(2.5, 0.014 * R) * (left <= 1 ? 0.3 : left <= 2 ? 0.6 : 1);
        ctx.fillStyle = "rgba(240,232,200,0.25)"; ctx.beginPath(); ctx.arc(x, y, rr * 2, 0, 6.2832); ctx.fill();
        ctx.fillStyle = STAR; ctx.beginPath(); ctx.arc(x, y, rr, 0, 6.2832); ctx.fill();
        souls++;
      });
    }
    if (GenRootStory.check) { st.limbs = arms.length; st.sockets = arms.map((a) => a.sock); st.souls = souls; st.routeMin = routeMin; st.dump = dump; }
    ctx.restore();
    if (GenRootStory.check) lastStats = stats(W, H, S, g);
  }

  // numbers for the checks: the universe dots drawn at S (count, smallest radius in px, farthest from the centre / R)
  function stats(W, H, S, g) {
    if (!st) return null;
    const sw = warp(S);
    const live = st.tree.own.filter((n) => Math.floor(S * 12 + 1e-6) >= Math.round(n.t0 * 12) && !(n.lift && S >= n.lg - 1e-6) && !(n.tear && S >= n.tear - 1e-6));
    const cnt = (f) => live.filter(f).length;
    return {
      n: live.length,
      perBranch: [0, 1, 2, 3, 4, 5].map((b) => cnt((n) => n.br === b)),
      grey: cnt((n) => sw < n.bt && sw < n.rt), blue: cnt((n) => sw >= n.bt && sw < n.rt), red: cnt((n) => sw >= n.rt),
      specks: g.blues.filter((b, i) => b.t0 > 0 && S >= b.t0 && GenRootStory.blueScale(S, i) > 0).length,
      limbs: st.limbs,
      shards: st.tree.own.reduce((s, n) => s + (n.tear && S >= n.tear ? n.shards.length : 0), 0),
      stars: st.souls || 0,
      sockets: st.sockets || [],
      routeMin: st.routeMin,
      dump: st.dump || [],
      minR: live.length ? Math.min(...live.map((n) => n.rad * 0.85 * g.R)) : 0,
      far: live.length ? Math.max(...live.map((n) => Math.hypot(n.x, n.y) + n.rad * 1.15)) : 0,
    };
  }

  return { draw, stats, warp, real, blueScale, starBump, grips: GRIPS, carries: CARRIES, land: LAND, taken, check: false, last: () => lastStats };
})();

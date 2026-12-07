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

  // chains' tree rules (newest tips, at most 3 kids, one kink per thread, short loop-backs), re-rooted at the ball (0, 0), units of R
  function buildTree() {
    const r = GenChains.rng(5521);
    const nodes = [{ x: 0, y: 0, rad: 0.07, par: -1, kids: 0 }];
    let guard = 0, fail = 0;
    while (nodes.length < 57 && guard++ < 30000) {
      const i = nodes.length, rad = 0.035 + 0.03 * r();
      const pool = [];
      for (let j = i - 1; j >= 1 && pool.length < 10 + fail / 8; j--) if (nodes[j].kids < 3) pool.push(j);
      const pi = pool.length && r() < 0.88 ? pool[Math.floor(r() * r() * pool.length)] : 0;
      if (nodes[pi].kids >= 3) { fail++; continue; }
      const p = nodes[pi], pd = Math.hypot(p.x, p.y);
      const a = pd > 0.1 && fail < 40 ? Math.atan2(p.y, p.x) + (r() - 0.5) * 2.2 : r() * 6.2832;
      const d = (p.rad + rad) * (2.4 + 1.6 * r());
      const x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d;
      if (Math.hypot(x, y) > 0.93 - rad) { fail++; continue; }
      let ok = true;
      for (let j = 0; j < i && ok; j++) if (Math.hypot(nodes[j].x - x, nodes[j].y - y) < (nodes[j].rad + rad) * 1.7) ok = false;
      if (!ok) { fail++; continue; }
      fail = 0;
      const blob = []; for (let k = 0; k < 9; k++) blob.push(0.85 + r() * 0.3);
      const off = (r() < 0.5 ? -1 : 1) * d * (0.12 + 0.13 * r());
      nodes.push({ x, y, rad, par: pi, kids: 0, blob, kink: { x: (p.x + x) / 2 - Math.sin(a) * off, y: (p.y + y) / 2 + Math.cos(a) * off } });
      p.kids++;
    }
    const own = nodes.slice(1), L = own.length;
    own.forEach((n, k) => { n.t0 = qn(6.5 + k / Math.max(1, L - 1) * 3.0, 0.25); });
    // r52b: a thread never starts before its parent's dot shows (2/12 s after the parent's own thread), so no dash floats
    own.forEach((n) => { if (n.par > 0) n.t0 = Math.max(n.t0, nodes[n.par].t0 + 2 / 12); });
    const depth = (n) => { let g = 0, q = n; while (q.par >= 0) { g++; q = nodes[q.par]; } return g; };
    const loops = [];
    own.filter((n) => depth(n) > 1 && depth(n) <= 3 && Math.hypot(n.x, n.y) < 0.9).sort(() => r() - 0.5).slice(0, 3).forEach((n) => {
      const pts = [];
      for (let j = 1; j <= 2; j++) pts.push({ x: n.x * (1 - j / 3) + n.y * 0.15 * (j % 2 ? 1 : -1), y: n.y * (1 - j / 3) - n.x * 0.15 * (j % 2 ? 1 : -1) });
      loops.push({ n, pts, t0: n.t0 + 0.5 });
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
    return { tree, tx, ty };
  }

  // r50b: when each universe turns blue (tips first), red (a few, then most), which is lifted, which are torn, the rising stars
  function plan(T, W, H, g) {
    const r = GenChains.rng(8801), own = T.own, L = own.length;
    const byDist = own.slice().sort((a, b) => Math.hypot(b.x, b.y) - Math.hypot(a.x, a.y));
    byDist.forEach((n, k) => { n.bt = k / L < 0.85 ? qn(9.5 + k / (L * 0.85) * 1.5, 0.25) : 99; n.rt = 99; });
    const lift = byDist.find((n) => n.kids === 0 && n.bt < 99);
    lift.lift = true; lift.rt = 13.25;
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
    for (let it = 0, ch = true; ch && it < 80; it++) {
      ch = false;
      own.forEach((n) => { if (n.par > 0) { const a = T.nodes[n.par]; if (relax(a, n)) ch = true; if (relax(n, a)) ch = true; } });
    }
    const leaves = own.filter((n) => n.kids === 0 && !n.lift && n.rt >= 15.5 && n.rt < 99);
    // r52a2: six tears, one a second from S 16.5 (the lift has let go at 15.5) to 21.5, so a limb is always in frame
    [16.5, 17.5, 18.5, 19.5, 20.5, 21.5].forEach((tt) => {
      const n = leaves.splice(Math.floor(r() * leaves.length), 1)[0];
      if (!n) return;
      n.tear = tt; n.rt = Math.min(n.rt, Math.max(15.5, tt - 0.5));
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
    // a few stay blue: the last ones the red reaches
    own.filter((n) => !n.lift && !n.fixed && !n.tear && n.rt < 99).sort((a, b) => b.rt - a.rt).slice(0, Math.round(L * 0.12)).forEach((n) => { n.rt = 99; });
    // r52a: each torn dot's arm takes the socket nearest its rim point that no other arm holds in [tt - 1, tt + 1]; the lift holds socket 4
    const socks = GenRootMass.sockets(W, H, 10), used = [{ s: 4, a: 13.5, b: 16.25 }];
    own.filter((n) => n.tear).forEach((n) => {
      const rim = { x: g.C.x + n.x / (Math.hypot(n.x, n.y) || 1) * g.R, y: g.C.y + n.y / (Math.hypot(n.x, n.y) || 1) * g.R };
      const win = (u) => u.a < n.tear + 0.75 && u.b > n.tear - 1.0;
      const free = socks.map((p, s) => s).filter((s) => !used.some((u) => u.s === s && win(u)));
      // r52a2: skip a socket next to a busy one (neighbours are under 0.09 H apart) when another is free, so two arms never bunch
      const calm = free.filter((s) => !used.some((u) => win(u) && Math.hypot(socks[s].x - socks[u.s].x, socks[s].y - socks[u.s].y) < 0.09 * H));
      const pool = calm.length ? calm : free;
      pool.sort((a, b) => Math.hypot(socks[a].x - rim.x, socks[a].y - rim.y) - Math.hypot(socks[b].x - rim.x, socks[b].y - rim.y));
      n.sock = pool[0];
      used.push({ s: n.sock, a: n.tear - 1.0, b: n.tear + 0.75 });
    });
    // r55b: the S of every grip (the hand closes), read by the mass to tense
    GRIPS.length = 0; GRIPS.push(4.0, 14.5);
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
  function blueScale(t, i) {
    if (t < 9.5) return 1;
    const u = clamp(qn(t - 9.5, 0.5) / 1.5, 0, 1);
    const h = (i * 0.6180339) % 1, gone = (uu) => h >= 1 - 0.8 * Math.min(1, uu);
    if (gone(u)) return 0;
    // r51b: a speck that goes shrinks in two held steps (0.6, then 0.3) before it is gone
    if (u < 1 && gone(u + 1 / 3)) return 0.3;
    if (u < 1 && gone(u + 2 / 3)) return 0.6;
    return 1 - 0.4 * u;
  }
  // the red star grows one more step when the lifted universe is dropped on it
  const starBump = (t) => (t >= 15.25 ? 0.25 : 0) + (t >= 18 ? 0.15 : 0);

  function drawBlobAt(ctx, x, y, rad, jit, col) { GenChains.blob(ctx, x, y, rad, jit, col); }

  function draw(ctx, W, H, S, g, reduced) {
    if (!window.GenChains || !g) return;
    const key = W + "x" + H;
    if (key !== stKey || !st) { stKey = key; st = buildStory(W, H, g); }
    const C = g.C, R = g.R, m = g.m;
    const JB = [1, 0.9, 1.1, 0.95, 1.05, 0.9, 1.1, 1, 0.92];
    ctx.save();
    // r51b: every timed change keys on the 1/12 s grid; a holding limb twitches (another tendril set) on one held step in five
    const si = Math.floor(S * 12 + 1e-6), at = (t) => si >= Math.round(t * 12), Sq = si / 12;
    // r55b: one twitch tick in five, keyed per arm by its socket (overlapping arms hold different sockets), none in a grip hold
    const tw = (pk, sock, hold) => (!hold && (si + sock) % 5 === 0 ? (pk + 1) % 3 : pk);
    // r55b: growth 0..3 in ticks: eased out over the 6 ticks after the sprout, eased in back to 0 over 6 ticks from the retract tick
    const eo = (u) => 1 - (1 - u) * (1 - u), sm = (u) => u * u * (3 - 2 * u);
    // r55c: a table per tick so an arm starts and ends as a small stub (the root lump swells in and out with it)
    const GIN = [0.25, 0.5, 1.0, 1.6, 2.2, 2.7], GOUT = [3, 2.5, 1.8, 1.0, 0.5, 0.25];
    const growth = (n, ns, nr) => (n < nr ? (n < ns ? 0 : n - ns >= 6 ? 3 : GIN[n - ns]) : n - nr >= 6 ? 0 : GOUT[n - nr]);
    // r55b: the S-wave phase travels with the tick and a per-socket offset; it freezes through a grip hold (g0 to g1) and resumes from there
    const wave = (sock, t, g0, g1) => ((t < g0 ? t : t < g1 ? g0 : t - (g1 - g0)) * 4 + sock * 1.37) % 4;

    // r52a: every arm is a ribbon rooted in a socket of the mass (GenRootMass.arm); the arms drawn at S are kept for the checks
    const arms = [], dump = [];   // dump: each arm's grow, open and target at this tick (for the checks)
    let souls = 0, routeMin = 9;
    const armAt = (sock, hx, hy, dx, dy, U, open, pk, grow, via, wv, curl) => {
      const rt = GenRootMass.arm(ctx, W, H, g, sock, { x: hx, y: hy }, { x: dx, y: dy }, U, open, pk, grow, via, wv, curl);
      if (!rt) return;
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
    // step 1: the limb brings one grey ball from outside the disc's left side to the middle of the disc
    const B0 = { x: C.x - 1.35 * R, y: C.y + 0.1 * R };
    // the arm (socket 0): sprouts 3.25, full and open at the ball 3.75, closes 4.0, holds, carries the ball to the middle 4.25 to 4.75 (eased), lets go, backs out 5.0 to 5.5
    const dT = si < 51 ? 0 : si >= 57 ? 1 : sm((si - 51) / 6);
    const bx0 = B0.x + (C.x - B0.x) * dT, by0 = B0.y + (C.y - B0.y) * dT;
    const gD = growth(si, 39, 60);
    // r55d: while the ball is carried (ticks 52 to 56) the route's interior points blend (polar about the disc centre) from the route for the ball at the rim to the one for the ball at the centre, so it never swaps side in one tick
    const viaBlend = (sock, T0, d0, T1, d1, U1, dT) => {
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
        const rr = Math.hypot(p.x - C.x, p.y - C.y) * (1 - dT) + Math.hypot(q.x - C.x, q.y - C.y) * dT, aa = t0 + da * dT;
        pts.push({ x: C.x + Math.cos(aa) * rr, y: C.y + Math.sin(aa) * rr });
      }
      const h0 = Math.atan2(e0.hd.y, e0.hd.x);
      let dh = Math.atan2(e1.hd.y, e1.hd.x) - h0; while (dh > Math.PI) dh -= PI2; while (dh < -Math.PI) dh += PI2;
      return { pts, hd: { x: Math.cos(h0 + dh * dT), y: Math.sin(h0 + dh * dT) } };
    };
    const viaD = si > 51 && si < 57 && gD > 0 ? viaBlend(0, B0, { x: 1, y: 0 }, C, { x: 1, y: 0 }, 0.9 * R, dT) : null;
    if (si >= 39 && gD > 0) { const h = handAt(si, 39, 48, 57, 60); armAt(0, bx0, by0, 1, 0, 0.9 * R, h[0], tw(0, 0, si >= 48 && si < 51), gD, viaD, wave(0, Sq, 4.0, 4.25), h[1]); }
    // r52b: the ball's lit half is #6e5c5e (lighter than the floor), shade #3e3234 on the right
    const greyBall = (x, y) => {
      if (window.GenSoup) GenSoup.shaded(ctx, x, y, 0.07 * R, "#6e5c5e", "#3e3234", m);
      else drawBlobAt(ctx, x, y, 0.07 * R, JB, GREY);
    };
    greyBall(bx0, by0);

    // step 2: a thin thread from the ball over the rim to the blue; blue creeps in from the outside end
    if (S >= 5.0) {
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.strokeStyle = THREAD_L; ctx.lineWidth = Math.max(2, 0.003 * m);   // r52b: one step lighter, reads on the disc and outside
      ctx.beginPath(); ctx.moveTo(C.x, C.y); ctx.lineTo(st.tx, st.ty); ctx.stroke();
      const fb = clamp(qn(S - 5.0, 0.25) / 3.0, 0, 1);
      if (fb > 0) {
        ctx.strokeStyle = BLUE;
        ctx.beginPath(); ctx.moveTo(st.tx, st.ty); ctx.lineTo(st.tx + (C.x - st.tx) * fb, st.ty + (C.y - st.ty) * fb); ctx.stroke();
      }
      greyBall(C.x, C.y);
    }

    // step 3: grey universes branch out from the ball
    if (S >= 6.5) {
      const T = st.tree, nodes = T.nodes, X = (n) => C.x + n.x * R, Y = (n) => C.y + n.y * R;
      ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = THREAD; ctx.lineWidth = Math.max(2, 2 * W / 1440);
      // r55b: reduced (S 22) draws the last tear at its grip, the dot still in the fist
      const alive = (n) => S >= n.t0 && !(n.lift && S >= 14.5) && !(n.tear && S >= n.tear && !(reduced && n.tear > 21));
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
        const a = nodes[n.par], f = at(n.t0 + 1 / 12) ? 1 : 0.5;
        ctx.strokeStyle = THREAD; part(a, n, 0, f);
        // blue runs in along the thread from the dot's side (two held steps), red from the red end
        if (n.bt < 99 && f === 1 && at(n.bt - 5 / 12)) { ctx.strokeStyle = BLUE; part(a, n, at(n.bt - 4 / 12) ? 0 : 0.5, 1); }
        const rp = n.par > 0 ? a.rt : 99, lo = Math.min(n.rt, rp), hi = n.par > 0 ? Math.max(n.rt, rp) : n.rt;
        const he = n.par > 0 ? Math.max(lo, hi - 3 / 12) : hi;
        if (hi < 99 && f === 1 && at(he)) { ctx.strokeStyle = RED; const nSide = n.rt <= rp; part(a, n, at(he + 1 / 12) ? 0 : (nSide ? 0.5 : 0), at(he + 1 / 12) ? 1 : (nSide ? 1 : 0.5)); }
      });
      ctx.strokeStyle = THREAD;
      T.loops.forEach((l) => {
        if (S < l.t0) return;
        ctx.beginPath(); ctx.moveTo(X(l.n), Y(l.n)); l.pts.forEach((p) => ctx.lineTo(X(p), Y(p))); ctx.lineTo(C.x, C.y); ctx.stroke();
      });
      // r51b: a dot shows half size for 2/12 s after its thread; a colour change shows as a chip on the lit left half for 2/12 s first
      T.own.forEach((n) => {
        if (!alive(n) || !at(n.t0 + 2 / 12)) return;
        const rr = n.rad * R * (at(n.t0 + 4 / 12) ? 1 : 0.5);
        let c = col(n);
        if (c === BLUE && n.twk && at(n.twk) && !at(n.twk + 3 / 12)) c = BLUE_L;
        drawBlobAt(ctx, X(n), Y(n), rr, n.blob, c);
        const next = c === GREY && n.bt < 99 && at(n.bt - 2 / 12) ? BLUE : c !== RED && n.rt < 99 && at(n.rt - 2 / 12) ? RED : null;
        if (next) {
          ctx.save(); ctx.beginPath(); ctx.rect(X(n) - 2 * rr, Y(n) - 2 * rr, 2 * rr, 4 * rr); ctx.clip();
          drawBlobAt(ctx, X(n), Y(n), rr, n.blob, next); ctx.restore();
        }
      });
      if (S >= 9.5) drawBlobAt(ctx, C.x, C.y, 0.07 * R, JB, S >= 15.5 ? RED : BLUE);
      else greyBall(C.x, C.y);

      // the red being recycled: one red bit beside the star, then split into a blue ball and grey specks
      const px = g.P.x + 0.07 * m, pyy = g.P.y + 0.05 * m, s = 0.012 * m;
      const bit = (x, y, k, col) => {
        ctx.fillStyle = col; ctx.beginPath();
        for (let v = 0; v < 6; v++) { const an = v * 1.047 + k, rr = k * 0 + s * (0.65 + 0.35 * Math.sin(k * 3 + v * 2.1)); ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); }
        ctx.closePath(); ctx.fill();
      };
      // r51a: a loop from S 6.5 to 22, one bit every 2.5 s: peels off, splits, blue drifts to the blue group, specks sink; gone before the next
      for (let k = 0, s0 = 6.5; s0 <= S && s0 < 22; k++, s0 += 2.5) {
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
      const lf = T.own.find((n) => n.lift), P = g.P;
      // r52a: every arm grows from a socket in the mass; the lift holds socket 4 (S 13.5 to 16.25)
      const ang = Math.atan2(lf.y, lf.x), ux = -Math.cos(ang), uy = -Math.sin(ang);
      const bx = C.x + Math.cos(ang) * 1.25 * R, byy = C.y + Math.sin(ang) * 1.25 * R;
      // r55b: sprout 13.5, full and open on the dot 14.0, close 14.5 (the dot is the blob in the fist), hold, carry 14.75 to 15.25 out through the 1.25 R point to the star (eased), open, hold, retract 15.75 to 16.25
      const gL = growth(si, 162, 189);
      if (gL > 0) {
        const A = { x: X(lf), y: Y(lf) }, cu = si < 177 ? 0 : si >= 183 ? 1 : sm((si - 177) / 6);
        const Q = { x: 2 * bx - 0.5 * (A.x + P.x), y: 2 * byy - 0.5 * (A.y + P.y) };
        const hx = (1 - cu) * (1 - cu) * A.x + 2 * (1 - cu) * cu * Q.x + cu * cu * P.x, hy = (1 - cu) * (1 - cu) * A.y + 2 * (1 - cu) * cu * Q.y + cu * cu * P.y;
        // r53: no kink; from the hanging mass the way to the star runs over the disc's upper-left (the direction turns from the dot's to that as it is carried)
        const sk4 = GenRootMass.sockets(W, H, 10, true)[4];
        const pd = Math.hypot(P.x - sk4.x, P.y - sk4.y) || 1;
        let dx = ux + ((P.x - sk4.x) / pd - ux) * cu, dy = uy + ((P.y - sk4.y) / pd - uy) * cu;
        const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
        if (si >= 174 && si < 183) drawBlobAt(ctx, hx, hy, lf.rad * R, lf.blob, RED);
        // r55e: while the dot is carried (ticks 178 to 182) the route blends from the one for the dot to the one for the star
        const viaL = si > 177 && si < 183 ? viaBlend(4, A, { x: ux, y: uy }, P, { x: (P.x - sk4.x) / pd, y: (P.y - sk4.y) / pd }, 0.7 * R, cu) : null;
        const hl = handAt(si, 162, 174, 183, 189);
        armAt(4, hx, hy, dx, dy, 0.7 * R, hl[0], tw(1, 4, si >= 174 && si < 177), gL, viaL, wave(4, Sq, 14.5, 14.75), hl[1]);
      }

      // step 8: limbs tear red universes into flat shards; pale souls rise out of the empty spots
      T.own.forEach((n) => {
        if (!n.tear) return;
        const tt = n.tear;
        const tn = Math.round(tt * 12), nn = reduced && tt > 21 ? tn - 3 : si, gT = growth(nn, tn - 12, tn + 3);
        if (gT > 0) {
          // r55b: sprout tt-1.0, full and open on the dot tt-0.5, close tt-0.25 and hold, burst at tt (the hand opens), hold open, retract tt+0.25 to tt+0.75
          const rl = Math.hypot(n.x, n.y) || 1;
          // r54: a dot in the lower half is reached level from its own side, not from below (the arm dived under it into the floor row and hooked back up)
          let tdx = -n.x / rl, tdy = -n.y / rl;
          if (tdy < 0) { tdx = Math.abs(tdx) > 0.05 ? Math.sign(tdx) : 1; tdy = 0; }
          const ht = handAt(nn, tn - 12, tn - 3, tn, tn + 3, true);
          armAt(n.sock, X(n), Y(n), tdx, tdy, 0.7 * R, ht[0], tw(2, n.sock, nn >= tn - 3 && nn < tn), gT, null, wave(n.sock, nn / 12, tt - 0.25, tt), ht[1]);
        }
        if (S < tt || (reduced && tt > 21)) return;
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
    st.limbs = arms.length; st.sockets = arms.map((a) => a.sock); st.souls = souls; st.routeMin = routeMin; st.dump = dump;
    ctx.restore();
    lastStats = stats(W, H, S, g);
  }

  // numbers for the checks: the universe dots drawn at S (count, smallest radius in px, farthest from the centre / R)
  function stats(W, H, S, g) {
    if (!st) return null;
    const live = st.tree.own.filter((n) => S >= n.t0 && !(n.lift && S >= 14.5) && !(n.tear && S >= n.tear));
    const cnt = (f) => live.filter(f).length;
    return {
      n: live.length,
      grey: cnt((n) => S < n.bt && S < n.rt), blue: cnt((n) => S >= n.bt && S < n.rt), red: cnt((n) => S >= n.rt),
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

  return { draw, stats, blueScale, starBump, grips: GRIPS, last: () => lastStats };
})();

window.GenRootMass = (function () {
  "use strict";

  // ROUGH r52a part 1 (root only): one bare old one turns into an abstract grey mass under the disc, in held snaps
  // (S 0.5, 1.0, 1.5, 2.25); after that it holds still. Its sockets (folds on top) are where the arms will come out.
  const KIND = "slab", CX = 0.50, GROUND = 0.90, SNAPS = [0.5, 1.0, 1.5, 2.25, 2.5, 2.75, 3.0];
  const GREYS = ["#8d8280", "#5a4a4c"];

  // a wobbly closed outline (local units: x across, y up from the ground line, 1 = the mass's height)
  function ell(cx, cy, rx, ry, n, sd) {
    const p = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.2832, w = 0.86 + 0.28 * Math.abs(Math.sin(i * 2.7 + sd));
      p.push([cx + Math.cos(a) * rx * w, cy + Math.sin(a) * ry * w]);
    }
    return p;
  }

  // parts: each is a list of outlines, the first the body and the rest holes cut through to the backdrop
  const BEADS = [[-0.3, 0.12, 0.1], [0.05, 0.08, 0.09], [0.32, 0.15, 0.11], [-0.12, 0.34, 0.12], [0.2, 0.42, 0.08], [-0.32, 0.5, 0.07], [0.02, 0.6, 0.1]];
  const bead = (b, k) => [ell(b[0], b[1], b[2], b[2], 8, k)];
  const POSES = [
    // S 0.5: the beads split off and hang with gaps
    BEADS.map(bead),
    // S 1.0: a hole opens through the middle and a ribbon curls out
    [[ell(0, 0.36, 0.3, 0.34, 10, 1), ell(0.02, 0.36, 0.1, 0.14, 7, 2)],
      [[[0.2, 0.55], [0.45, 0.74], [0.64, 0.64], [0.57, 0.46], [0.5, 0.57], [0.41, 0.6], [0.3, 0.45]]],
      bead([-0.45, 0.12, 0.1], 3), bead([0.46, 0.1, 0.09], 4), bead([-0.3, 0.78, 0.07], 5)],
    // S 1.5: bigger and knotted
    [[ell(-0.05, 0.3, 0.46, 0.3, 11, 3), ell(-0.12, 0.28, 0.12, 0.09, 7, 1)],
      [ell(0.08, 0.72, 0.24, 0.22, 9, 5), ell(0.1, 0.72, 0.08, 0.08, 6, 2)],
      [[[0.3, 0.4], [0.52, 0.7], [0.66, 0.58], [0.6, 0.36], [0.52, 0.48], [0.46, 0.42]]],
      bead([-0.52, 0.1, 0.1], 6), bead([0.5, 0.1, 0.1], 7), bead([-0.4, 0.66, 0.09], 8)],
  ];
  // S 2.25 on: the mass, with its sockets (the arms' roots) cut into the top
  const SOCK = [[-0.4, 0.8], [-0.04, 0.97], [0.3, 0.8], [0.57, 0.5], [-0.58, 0.5]];
  const sockHole = (s) => [[s[0] - 0.045, s[1] + 0.01], [s[0] + 0.01, s[1] + 0.05], [s[0] + 0.05, s[1] - 0.01], [s[0] - 0.01, s[1] - 0.05]];
  const FINAL = [
    [ell(0, 0.27, 0.6, 0.27, 12, 3), ell(-0.18, 0.25, 0.1, 0.07, 7, 1), ell(0.25, 0.3, 0.06, 0.1, 6, 4)],
    [[[-0.62, 0.45], [-0.5, 0.74], [-0.34, 0.86], [-0.18, 0.8], [-0.2, 0.5], [-0.3, 0.34]], sockHole(SOCK[0]), ell(-0.36, 0.6, 0.05, 0.08, 6, 2)],
    [ell(0, 0.72, 0.22, 0.27, 10, 5), ell(0.02, 0.62, 0.07, 0.09, 6, 3), sockHole(SOCK[1])],
    [[[0.12, 0.5], [0.2, 0.84], [0.36, 0.88], [0.46, 0.7], [0.5, 0.4], [0.3, 0.38]], sockHole(SOCK[2])],
    [[[0.42, 0.28], [0.52, 0.56], [0.64, 0.58], [0.6, 0.3]], sockHole(SOCK[3])],
    [ell(-0.58, 0.5, 0.08, 0.1, 6, 1), sockHole(SOCK[4])],
    [[[0.3, 0.2], [0.5, 0.36], [0.66, 0.26], [0.56, 0.1], [0.5, 0.2], [0.4, 0.14]]],
    bead([-0.46, 0.1, 0.1], 6), bead([0.1, 0.06, 0.06], 7),
  ];

  // r53: after S 2.25 the mass rises in held steps: S 2.5 upright left of the disc, S 2.75 on its side, S 3.0 hanging upside down
  // from the top edge over the disc. Pose k: 1..3 the snaps, 4 the floor mass, 5 lifted, 6 on its side, 7 hanging.
  // F.t maps a local point (x across, y up, 1 = the mass's height) to the screen.
  function frame(W, H, k) {
    const U = Math.min(0.17 * H, 0.12 * W / 1.24);
    if (k === 5) { const cx = 0.36 * W, cy = 0.70 * H; return { U, t: (px, py) => [cx + px * U, cy - (py - 0.45) * U] }; }
    if (k === 6) { const cx = 0.36 * W, cy = 0.40 * H; return { U, t: (px, py) => [cx + (py - 0.45) * U, cy + px * U] }; }
    // r53b: hanging, 1.3x and its base 0.02 H above the top edge, so it stays cut by the frame with its lowest point about 0.20 H
    if (k === 7) { const cx = 0.56 * W, top = -0.02 * H, V = 1.3 * U; return { U: V, t: (px, py) => [cx + px * V, top + py * V] }; }
    const x = CX * W, y = GROUND * H;
    return { U, t: (px, py) => [x + px * U, y - py * U] };
  }

  // the pose held at S: 0 = the old one itself (roles draws it), 1..3 the snaps, 4 the floor mass, 5 to 7 the rise
  function pose(S) {
    let k = 0;
    for (let i = 0; i < SNAPS.length; i++) if (Math.floor(S * 12 + 1e-6) >= Math.round(SNAPS[i] * 12)) k = i + 1;
    return k;
  }
  const owns = (S) => pose(S) > 0;

  // the lit split is taken on the screen box after any flip or turn, so the light stays on the left
  function shape(ctx, F, outs, pal) {
    ctx.beginPath();
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    outs.forEach((o) => o.forEach((p, i) => {
      const q = F.t(p[0], p[1]), x = q[0], y = q[1];
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      if (i === o.length - 1) ctx.closePath();
    }));
    ctx.fillStyle = pal[1]; ctx.fill("evenodd");
    ctx.save(); ctx.clip("evenodd");
    const w = x1 - x0;
    ctx.fillStyle = pal[0];
    ctx.beginPath(); ctx.moveTo(x0 - 1, y0 - 1); ctx.lineTo(x0 + 0.5 * w, y0 - 1); ctx.lineTo(x0 + 0.3 * w, y1 + 1); ctx.lineTo(x0 - 1, y1 + 1); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function pal() {
    const o = window.GenOld && GenOld.ROSTER ? GenOld.ROSTER.find((r) => r.kind === KIND) : null;
    return o && o.lit && o.shade ? [o.lit, o.shade] : GREYS;
  }

  // r55a: the rise as one body: each key pose as a centre, a turn, a width flip, a scale (t = centre + turn * (sx s px, -s (py - 0.45)))
  function rigs(W, H) {
    const U = Math.min(0.17 * H, 0.12 * W / 1.24), V = 1.3 * U, PI = Math.PI;
    return [[CX * W, GROUND * H - 0.45 * U, 0, 1, U], [0.36 * W, 0.70 * H, 0, 1, U], [0.36 * W, 0.40 * H, PI / 2, 1, U], [0.56 * W, -0.02 * H + 0.45 * V, PI, -1, V]];
  }
  // Hermite through the four keys, eased at both ends, passing the middle two without stopping
  function rise(W, H, Sq) {
    const K = rigs(W, H), n = (Sq - 2.25) / 0.25, i = Math.max(0, Math.min(2, Math.floor(n + 1e-9))), u = n - i;
    const u2 = u * u, u3 = u2 * u, a = 2 * u3 - 3 * u2 + 1, b = u3 - 2 * u2 + u, c = -2 * u3 + 3 * u2, e = u3 - u2;
    const m = (j, f) => (j === 0 || j === 3 || f === 3 ? 0 : (K[j + 1][f] - K[j - 1][f]) / 2);   // r55c: the width sign holds, flipping only between the last two keys
    const v = K[0].map((_, f) => a * K[i][f] + b * m(i, f) + c * K[i + 1][f] + e * m(i + 1, f));
    return { U: v[4], t: (px, py) => {
      const X = v[3] * v[4] * px, Y = -v[4] * (py - 0.45), co = Math.cos(v[2]), si = Math.sin(v[2]);
      return [v[0] + co * X - si * Y, v[1] + si * X + co * Y];
    } };
  }
  let curSq = null;   // the tick the mass was last drawn at (null when reduced)
  const SHUDDER =[6.25, 8.5, 10.75, 12.75, 17.75, 20.75];
  // the hanging mass about its top-edge anchor: the arrival overshoot, the shudders, the grip tenses
  function hang(W, H, Sq) {
    const F = frame(W, H, 7), n = Math.floor(Sq * 12 + 1e-6);
    let g = 1, ph = 0, dy = 0;
    if (n === 37) dy = 0.012 * H; else if (n === 38) dy = 0.006 * H;
    const nw = Math.floor((window.GenRootStory ? GenRootStory.warp(Sq) : Sq) * 12 + 1e-6);   // r70a: the shudders are story time, the grips real
    SHUDDER.forEach((s) => { const d = nw - Math.round(s * 12); if (d === 0) { g *= 1.03; ph = 1.5; } else if (d === 1) { g *= 1.015; ph = 0.75; } });
    const gr = window.GenRootStory && GenRootStory.grips;
    if (gr) gr.forEach((s) => { const d = n - Math.floor(s * 12 + 1e-6); if (d === 0 || d === 1) g *= 0.98; });
    if (g === 1 && !ph && !dy) return F;
    const ax = 0.56 * W, ay = -0.02 * H, r = ph * Math.PI / 180, co = Math.cos(r), si = Math.sin(r);
    return { U: F.U, scale: g, t: (px, py) => { const q = F.t(px, py), x = (q[0] - ax) * g, y = (q[1] - ay) * g; return [ax + co * x - si * y, ay + si * x + co * y + dy]; } };
  }

  function draw(ctx, W, H, S, reduced) {
    const k = reduced ? 7 : pose(S);
    const Sq = Math.floor(S * 12 + 1e-6) / 12;
    curSq = reduced ? null : Sq;
    if (!k) return;
    const F = reduced || k < 4 ? frame(W, H, k) : k < 7 ? rise(W, H, Sq) : hang(W, H, Sq), P = pal();
    ctx.save();
    (k >= 4 ? FINAL : POSES[k - 1]).forEach((outs) => shape(ctx, F, outs, P));
    ctx.restore();
  }

  // the socket points in frame pixels at S (none until the mass hangs, S 3.0)
  // r55b: live = at the mass's transform this tick (the shudders and grip tenses), so a root lump never leaves the body
  function sockets(W, H, S, live) {
    if (pose(S) < 7) return [];
    const F = live && curSq !== null && pose(curSq) === 7 ? hang(W, H, curSq) : frame(W, H, 7);
    return SOCK.map((s) => { const q = F.t(s[0], s[1]); return { x: q[0], y: q[1] }; });
  }

  const tones = () => pal();

  // r55d: the auto route [socket, (ring points), wrist] round the disc g, the wrist last (arm draws it; the drag blends two of them)
  function route(W, H, g, sock, T, d, U) {
    const sk = sockets(W, H, 10, true)[sock];
    if (!sk) return null;
    const C = g.C, R = g.R, PI = Math.PI;
    const ang = (p) => Math.atan2(p.y - C.y, p.x - C.x), dist = (p) => Math.hypot(p.x - C.x, p.y - C.y);
    const ring = (a, r) => ({ x: C.x + Math.cos(a) * r, y: C.y + Math.sin(a) * r, k: r < 1.4 * R });
    const segD = (a, b) => {
      const vx = b.x - a.x, vy = b.y - a.y, t = Math.max(0, Math.min(1, ((C.x - a.x) * vx + (C.y - a.y) * vy) / (vx * vx + vy * vy || 1)));
      return Math.hypot(a.x + vx * t - C.x, a.y + vy * t - C.y);
    };
    const turn = (a, b) => { let da = ang(b) - ang(a); while (da > PI) da -= 2 * PI; while (da < -PI) da += 2 * PI; return da; };
    const Wr = { x: T.x - d.x * 0.95 * U, y: T.y - d.y * 0.95 * U };
    const near = dist(Wr) < 0.3 * R, a = near ? Math.atan2(-d.y, -d.x) : ang(Wr);
    // r52a2: a wrist outside the disc with a clear straight line from the socket gets no ring point (it overshot and folded back)
    const pts = dist(Wr) >= 1.3 * R && segD(sk, Wr) >= 1.05 * R ? [sk, Wr] : [sk, ring(a, Math.max(1.3 * R, dist(Wr) + 0.35 * R)), Wr];
    for (let it = 0; it < 6; it++) {
      let hit = -1;
      for (let i = 0; i < pts.length - 2 && hit < 0; i++) {
        if (segD(pts[i], pts[i + 1]) < 1.05 * R || ((pts[i].k || pts[i + 1].k) && Math.abs(turn(pts[i], pts[i + 1])) > 65 * PI / 180)) hit = i;
      }
      if (hit < 0) break;
      const k = ring(ang(pts[hit]) + turn(pts[hit], pts[hit + 1]) / 2, 1.35 * R);
      pts.splice(hit + 1, 0, k);
    }
    return pts;
  }

  // r56: the arm's own split end: three tapered curling ribbons in the arm's shade and lit band.
  // r57: the knot is the arm itself swelling (one ribbon whose width starts at the arm's), no polygon lump;
  // open === -1 is the fist on a growing arm (the coil wound into a spiral, the hook laid beside it).
  // r58: the swelling starts on the arm's own centreline and width (`back`, a sample of the arm 0.28 U before its end) and closes in a
  // blunt point between the ribbons; the slit is a narrow dark crack from that point into the swelling (filled, never see-through);
  // lit bands thin to nothing where a ribbon turns from the light, on thin tips and where a ribbon leaves the swelling (no block jumps).
  // (tx, ty) the pinch point, (dx, dy) the reach direction, U the hand length; local a runs back to the wrist, b is the thumb side.
  // r59: `open` 0 (grip) to 1 (open), `curl` 0 to 1 (the fist); the pose blends by ribbon length and heading; the crack is a hairline lens;
  // the whisker is gone; the swelling rises over 0.42 U to 0.30 wide; lit bands are 0 at each side flip; the turn dead zone is 0.3.
  // r60: the swelling's width and band run on arc length (`q.s`), one even flare from `back` to a peak near a 0.52 (no shoulder at the
  // wrist); hook and coil lead along the swelling's flank (a 0.60 to 0.50) before peeling off; the open pose flicks both tips outward.
  function splitHand(ctx, tx, ty, dx, dy, open, U, R, lit, shade, back, curl) {
    const P = (a, b) => [tx + (-dx * a - dy * b) * U, ty + (-dy * a + dx * b) * U];
    const loc = (x, y) => [-((x - tx) * dx + (y - ty) * dy) / U, (-(x - tx) * dy + (y - ty) * dx) / U];
    const aw = 0.12 * R / U, wb = back ? back.w / U : aw, sm = (x) => x * x * (3 - 2 * x), cl = (x) => Math.max(0, Math.min(1, x));
    // w0 a number (tapers to w1) or a function of 0..1 along the ribbon (the swelling); ramp(a, b) (optional, 0..1) scales the lit band
    // by the sample's local position; crack (optional) a local polygon filled dark inside the ribbon's outline
    const curve = (ctrl) => {
      const rt = ctrl.map((c) => P(c[0], c[1])), Q = [rt[0]].concat(rt, [rt[rt.length - 1]]), cs = [];
      for (let i = 0; i < rt.length - 1; i++) {
        const p0 = Q[i], p1 = Q[i + 1], p2 = Q[i + 2], p3 = Q[i + 3];
        for (let j = 0; j < 10; j++) {
          const t = j / 10, t2 = t * t, t3 = t2 * t, c = (a, b, c2, e) => 0.5 * (2 * b + (-a + c2) * t + (2 * a - 5 * b + 4 * c2 - e) * t2 + (-a + 3 * b - 3 * c2 + e) * t3);
          cs.push({ x: c(p0[0], p1[0], p2[0], p3[0]), y: c(p0[1], p1[1], p2[1], p3[1]) });
        }
      }
      cs.push({ x: rt[rt.length - 1][0], y: rt[rt.length - 1][1] });
      return cs;
    };
    // r59: a pose's curve resampled to NS samples by index fraction, as the first point plus each segment's length and heading
    // (from the hand's forward axis, unwrapped along the ribbon), so blended poses unroll instead of collapsing
    const NS = 41, h0 = Math.atan2(dy, dx), mx = (a, b, f) => a + (b - a) * f;
    const track = (ctrl) => {
      const cs = curve(ctrl), pt = [], len = [], ang = [];
      for (let i = 0; i < NS; i++) {
        const f = i / (NS - 1) * (cs.length - 1), j = Math.min(cs.length - 2, Math.floor(f)), u = f - j;
        pt.push([mx(cs[j].x, cs[j + 1].x, u), mx(cs[j].y, cs[j + 1].y, u)]);
      }
      for (let i = 1; i < NS; i++) {
        const vx = pt[i][0] - pt[i - 1][0], vy = pt[i][1] - pt[i - 1][1];
        let a = Math.atan2(vy, vx) - h0;
        a -= 2 * Math.PI * Math.round(a / (2 * Math.PI));
        if (i > 1) a += 2 * Math.PI * Math.round((ang[i - 2] - a) / (2 * Math.PI));
        len.push(Math.hypot(vx, vy)); ang.push(a);
      }
      return { x: pt[0][0], y: pt[0][1], len, ang };
    };
    // poses = [grip, open, fist] as { c: control points, w0, w1 }: blended grip to open by `open`, then to the fist by `curl`
    const blend = (poses) => {
      const t = poses.map((p) => track(p.c)), mm = (g, o, f) => mx(mx(g, o, op), f, cv);
      const cs = [{ x: mm(t[0].x, t[1].x, t[2].x), y: mm(t[0].y, t[1].y, t[2].y) }];
      for (let i = 0; i < NS - 1; i++) {
        const l = mm(t[0].len[i], t[1].len[i], t[2].len[i]), a = mm(t[0].ang[i], t[1].ang[i], t[2].ang[i]) + h0, q = cs[i];
        cs.push({ x: q.x + l * Math.cos(a), y: q.y + l * Math.sin(a) });
      }
      return { cs, w0: mm(poses[0].w0, poses[1].w0, poses[2].w0), w1: mm(poses[0].w1, poses[1].w1, poses[2].w1) };
    };
    const ribbon = (cs, w0, w1, ramp, crack) => {
      const m = cs.length, one = typeof w0 === "function";
      let tot = 0;
      cs.forEach((q, k) => { if (k) tot += Math.hypot(q.x - cs[k - 1].x, q.y - cs[k - 1].y); q.s = tot; });
      cs.forEach((q, k) => {
        const a = cs[Math.max(0, k - 1)], b = cs[Math.min(m - 1, k + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        q.nx = -(b.y - a.y) / l; q.ny = (b.x - a.x) / l; q.t = k / (m - 1); q.s /= tot || 1; q.w = (one ? w0(q.s) : w0 + (w1 - w0) * q.t) * U;
      });
      const edge = (q, o) => [q.x + q.nx * q.w * o, q.y + q.ny * q.w * o];
      ctx.fillStyle = shade; ctx.beginPath();
      for (let k = 0; k < m; k++) { const e = edge(cs[k], 0.5); k ? ctx.lineTo(e[0], e[1]) : ctx.moveTo(e[0], e[1]); }
      for (let k = m - 1; k >= 0; k--) { const e = edge(cs[k], -0.5); ctx.lineTo(e[0], e[1]); }
      ctx.closePath(); ctx.fill();
      if (crack) {
        ctx.save(); ctx.clip(); ctx.fillStyle = "rgba(0,0,0,0.65)"; ctx.beginPath();
        crack.forEach((p, i) => { const g = P(p[0], p[1]); i ? ctx.lineTo(g[0], g[1]) : ctx.moveTo(g[0], g[1]); });
        ctx.closePath(); ctx.fill(); ctx.restore();
      }
      // the lit band: sg its side, bf its thickness as a share of the width. The swelling keeps the side it starts on (the arm's),
      // as thick as the arm's band, and thins out before the fork; a ribbon's band follows the light and thins to nothing at each turn
      // r103i: the swelling's band takes the arm's side at the wrist (back.lx, ly: the unit from the arm's centre to its lit edge)
      const s1 = back && back.lx !== undefined ? (cs[1].nx * back.lx + cs[1].ny * back.ly >= 0 ? 1 : -1) : (cs[1].nx + cs[1].ny) < 0 ? 1 : -1;
      cs.forEach((q) => {
        const f = q.nx + q.ny, l = loc(q.x, q.y);
        q.sg = one ? s1 : f < 0 ? 1 : -1;
        q.bf = one ? 0.35 * U * (q.s < 0.5 ? wb + (aw - wb) * q.s / 0.5 : aw) / q.w * (1 - sm(cl((q.s - 0.74) / 0.16)))
          : 0.35 * Math.min(1, Math.abs(f) / 0.3) * cl((q.w / U - 0.025) / 0.04) * (ramp ? ramp(l[0], l[1]) : 1);
      });
      for (let k = 1; k < m; k++) if (cs[k].sg !== cs[k - 1].sg) cs[k - 1].bf = cs[k].bf = 0;
      ctx.fillStyle = lit;
      for (let k0 = 0, k = 1; k < m; k++) {
        const sg = cs[k0].sg;
        if (k < m - 1 && cs[k].sg === sg) continue;
        ctx.beginPath();
        for (let j = k0; j <= k; j++) { const e = edge(cs[j], 0.5 * sg); j > k0 ? ctx.lineTo(e[0], e[1]) : ctx.moveTo(e[0], e[1]); }
        for (let j = k; j >= k0; j--) { const e = edge(cs[j], (0.5 - cs[j].bf) * sg); ctx.lineTo(e[0], e[1]); }
        ctx.closePath(); ctx.fill();
        k0 = k;
      }
    };
    const out = (a) => sm(cl((0.54 - a) / 0.08));
    // r59: open is 0 (grip) to 1 (open), curl 0 to 1 toward the fist; -1 is the fist
    const op = open === -1 ? 1 : +open, cv = open === -1 ? 1 : curl || 0;
    ctx.save();
    // hook and coil root inside the swelling and are drawn under it, so they leave it without a seam
    // r60: every pose starts with the same lead (hl the hook's, kl the coil's): two points just inside the swelling's flank
    const hl = [[0.60, -0.09], [0.50, -0.095]], kl = [[0.60, 0.04], [0.50, 0.055]];
    const hk = blend([{ c: hl.concat([[0.37, -0.14], [0.25, -0.22], [0.10, -0.25], [-0.02, -0.21]]), w0: 0.11, w1: 0.02 },
      { c: hl.concat([[0.38, -0.135], [0.25, -0.20], [0.13, -0.24], [0.04, -0.32]]), w0: 0.11, w1: 0.02 },
      { c: hl.concat([[0.38, -0.16], [0.24, -0.215], [0.10, -0.20]]), w0: 0.11, w1: 0.02 }]);
    ribbon(hk.cs, hk.w0, hk.w1, out);
    const co = blend([{ c: kl.concat([[0.38, 0.13], [0.24, 0.17], [0.08, 0.15], [-0.11, 0.08], [-0.12, -0.08], [0.0, -0.14], [0.11, -0.08], [0.12, 0.02]]), w0: 0.13, w1: 0.02 },
      { c: kl.concat([[0.38, 0.13], [0.22, 0.27], [0.02, 0.33], [-0.17, 0.29], [-0.30, 0.33], [-0.35, 0.44]]), w0: 0.13, w1: 0.02 },
      { c: kl.concat([[0.34, 0.15], [0.16, 0.17], [0.021, 0.08], [0.034, -0.0725], [0.16, -0.125], [0.251, -0.0525], [0.234, 0.0425], [0.16, 0.065]]), w0: 0.13, w1: 0.035 }]);
    ribbon(co.cs, co.w0, co.w1, out);
    // the swelling: from the arm (back, the wrist at local (0.74, -0.05)) straight down the hand's axis to a blunt point at a 0.34
    // the crack: a hairline lens from a 0.60 to 0.40 on the swelling's axis, 0.014 wide at its middle
    ribbon(curve([back ? loc(back.x, back.y) : [1.0, -0.05], [0.74, -0.05], [0.60, -0.03], [0.48, -0.012], [0.34, 0]]),
      (s) => (s < 0.78 ? wb + (0.28 - wb) * sm(s / 0.78) : 0.02 + 0.26 * (1 - Math.pow((s - 0.78) / 0.22, 2))), 0, null,
      [[0.60, -0.03], [0.55, -0.0173], [0.50, -0.008], [0.45, -0.003], [0.40, -0.004], [0.45, -0.0135], [0.50, -0.022], [0.55, -0.0278]]);
    ctx.restore();
  }

  // r52a part 2: an arm rooted in socket `sock`: a ribbon (the mass's two tones) out round the disc to the wrist, then the bare hand.
  // T the pinch point, d the unit reach direction, U the hand length; grow 1 = half the first step, 2 = up to E, 3 = whole + hand.
  // via (optional): forced interior route points (one {x,y} or an array), the route is then [socket, ...via, wrist]. wv (0..3): the held S-wave pose. Returns { pts } (the route, the wrist last).
  function arm(ctx, W, H, g, sock, T, d, U, open, grow, via, wv, curl) {
    const sk = sockets(W, H, 10, true)[sock];
    if (!sk) return null;
    const C = g.C, R = g.R, PI = Math.PI;
    const Wr = { x: T.x - d.x * 0.95 * U, y: T.y - d.y * 0.95 * U };
    const bl = via && via.pts && via.hd ? via : null;   // r55d: blend mode, { pts, hd }: the interior points and the hand direction are given
    const pts = via ? [sk].concat(bl ? bl.pts : via.length === undefined ? [via] : via, [Wr]).map((p) => ({ x: p.x, y: p.y })) : route(W, H, g, sock, T, d, U);
    // r54: the hand faces the way the arm arrives (hd, from the last route point to T) and the wrist sits inside the
    // hand's back lump at local (WA, -0.05) (clear of its hole), so arm and hand join; a lead-in at a 1.5 makes the arm arrive straight
    const WA = 0.74, n = pts.length; let lw = pts[n - 2], hl = Math.hypot(T.x - lw.x, T.y - lw.y);
    let hd = bl ? bl.hd : hl >= U ? { x: (T.x - lw.x) / hl, y: (T.y - lw.y) / hl } : d;
    const at = (a, b) => ({ x: T.x - hd.x * a * U - hd.y * b * U, y: T.y - hd.y * a * U + hd.x * b * U });
    pts[n - 1] = at(WA, -0.05);
    // blend mode: the lead-in is always added, never behind the last interior point
    const hlU = bl ? ((T.x - lw.x) * hd.x + (T.y - lw.y) * hd.y) / U : 0;
    const rt = bl ? pts.slice(0, -1).concat([at(Math.min(1.5, 0.5 * (hlU + WA)), -0.05), pts[n - 1]]) : hl > 2.2 * U ? pts.slice(0, -1).concat([at(1.5, -0.05), pts[n - 1]]) : pts;
    const tn = pal(), lit = tn[0], shade = tn[1];
    // r53: the arm is one smooth curve (Catmull-Rom) through the route, a tapered polygon with an S-wave along its normal
    const P = [rt[0]].concat(rt, [rt[rt.length - 1]]), cs = [];
    for (let i = 0; i < rt.length - 1; i++) {
      const p0 = P[i], p1 = P[i + 1], p2 = P[i + 2], p3 = P[i + 3];
      for (let j = 0; j < 10; j++) {
        const t = j / 10, t2 = t * t, t3 = t2 * t, c = (a, b, c2, e) => 0.5 * (2 * b + (-a + c2) * t + (2 * a - 5 * b + 4 * c2 - e) * t2 + (-a + 3 * b - 3 * c2 + e) * t3);
        cs.push({ x: c(p0.x, p1.x, p2.x, p3.x), y: c(p0.y, p1.y, p2.y, p3.y) });
      }
    }
    cs.push({ x: rt[rt.length - 1].x, y: rt[rt.length - 1].y });
    const cum = [0];
    for (let i = 1; i < cs.length; i++) cum.push(cum[i - 1] + Math.hypot(cs[i].x - cs[i - 1].x, cs[i].y - cs[i - 1].y));
    const L = cum[cum.length - 1] || 1, Ld = grow >= 3 ? L : L * grow / 3;
    const w0 = 0.3 * R, w1 = 0.12 * R, amp = 0.12 * R, ph = (wv || 0) * PI / 2;
    const base = [];   // samples up to the drawn length: point, unit normal, width, the waved point
    for (let i = 0; i < cs.length && cum[i] <= Ld + 1e-6; i++) base.push({ s: cum[i], x: cs[i].x, y: cs[i].y, i });
    if (base[base.length - 1].s < Ld - 1e-6) {
      const i = base[base.length - 1].i, f = (Ld - cum[i]) / ((cum[i + 1] - cum[i]) || 1);
      base.push({ s: Ld, x: cs[i].x + (cs[i + 1].x - cs[i].x) * f, y: cs[i].y + (cs[i + 1].y - cs[i].y) * f, i: i + 0.5 });
    }
    base.forEach((q, k) => {
      const a = cs[Math.max(0, Math.min(cs.length - 1, Math.floor(q.i) - 1))], b = cs[Math.min(cs.length - 1, Math.ceil(q.i + 0.01) + 1)];
      // r54: a growing arm tapers over its drawn length (a whole small tentacle, not a thick stump); the wave follows the
      // full length (growth uncovers the final curve) under a sin^2 envelope, so root and wrist leave straight
      const l = Math.hypot(b.x - a.x, b.y - a.y) || 1, u = q.s / L;
      q.nx = -(b.y - a.y) / l; q.ny = (b.x - a.x) / l; q.w = w0 + (w1 - w0) * Math.min(1, q.s / (Ld || 1));
      const o = amp * Math.pow(Math.sin(PI * u), 2) * Math.sin(3 * PI * u + ph);
      q.wx = q.x + q.nx * o; q.wy = q.y + q.ny * o;
    });
    const m = base.length, edge = (q, o) => [q.wx + q.nx * q.w * o, q.wy + q.ny * q.w * o];
    ctx.save();
    ctx.fillStyle = shade; ctx.beginPath();
    for (let k = 0; k < m; k++) { const e = edge(base[k], 0.5); k ? ctx.lineTo(e[0], e[1]) : ctx.moveTo(e[0], e[1]); }
    for (let k = m - 1; k >= 0; k--) { const e = edge(base[k], -0.5); ctx.lineTo(e[0], e[1]); }
    ctx.closePath(); ctx.fill();
    // lit band on the side facing the upper-left light
    // r54: one polygon per run of segments lit on the same side (no seams or ticks between per-segment quads)
    // r103i: the band never changes sides along the arm: it keeps the side the arm's first 0.3 of its full length faces the light by
    // (taken on the whole curve, so growth does not move it), full thickness to the wrist, and the hand's swelling carries it on
    ctx.fillStyle = lit;
    let ke = 0;
    while (ke < cs.length - 1 && cum[ke] < 0.3 * L) ke++;
    const asg = ((cs[ke].x - cs[0].x) - (cs[ke].y - cs[0].y)) < 0 ? 1 : -1, sgOf = () => asg;
    base.forEach((q) => { q.bf = 0.35; });
    for (let k0 = 0, k = 1; k < m; k++) {
      const sg = sgOf(base[k0]);
      if (k < m - 1 && sgOf(base[k]) === sg) continue;
      ctx.beginPath();
      for (let j = k0; j <= k; j++) { const e = edge(base[j], 0.5 * sg); j > k0 ? ctx.lineTo(e[0], e[1]) : ctx.moveTo(e[0], e[1]); }
      for (let j = k; j >= k0; j--) { const e = edge(base[j], (0.5 - base[j].bf) * sg); ctx.lineTo(e[0], e[1]); }
      ctx.closePath(); ctx.fill();
      k0 = k;
    }
    ctx.restore();
    const poly = (p, col) => { ctx.fillStyle = col; ctx.beginPath(); p.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.fill(); };
    // r52 fix B: the drawn end and its unit direction, for the closed hand while growing or pulling back
    // r54: the direction is taken over the last 0.25 R (the last sample can sit a hair after the one before)
    let kt = Math.max(0, m - 2);
    while (kt > 0 && base[m - 1].s - base[kt].s < 0.25 * R) kt--;
    const ta = base[kt], tb = base[m - 1];
    // r55a: over the last unit of grow the fist turns to the whole hand's direction (hd), so the switch at 3 does not jump
    let ta0 = Math.atan2(tb.wy - ta.wy, tb.wx - ta.wx);
    const dh = Math.atan2(hd.y, hd.x) - ta0, dw = Math.max(0, Math.min(1, grow - 2)), ta1 = ta0 + Math.atan2(Math.sin(dh), Math.cos(dh)) * dw;
    const tip = { x: tb.wx, y: tb.wy, ux: Math.cos(ta1), uy: Math.sin(ta1) };
    // the blunt root lump where the ribbon leaves the fold; r52 motion: it grows with the arm (r55a: nothing at grow 0, 1.4x at 0.5, eased to 1 by 1.5; a function of grow, so retract plays it backwards)
    const sm = (x) => x * x * (3 - 2 * x);
    const sw = grow <= 0 ? 0 : grow < 0.5 ? 1.4 * sm(grow / 0.5) : grow < 1.5 ? 1.4 - 0.4 * sm(grow - 0.5) : 1;
    if (sw > 0) {
      const lump = [[-0.2, 0.04], [-0.1, -0.12], [0.12, -0.1], [0.2, 0.05], [0.08, 0.14], [-0.1, 0.12]].map((q) => [sk.x + q[0] * R * sw, sk.y + q[1] * R * sw]);
      poly(lump, shade);
      ctx.save(); ctx.beginPath(); lump.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.clip();
      ctx.fillStyle = lit; ctx.fillRect(sk.x - 0.3 * R * sw, sk.y - 0.3 * R * sw, (0.3 + 0.02) * R * sw, 0.6 * R * sw);
      ctx.restore();
    }
    // r58: the hand's swelling starts on the arm itself: its waved centre and width 0.42 U (r59, was 0.28) before the drawn end
    let kb = m - 1;
    while (kb > 0 && base[m - 1].s - base[kb].s < 0.42 * U) kb--;
    const back = { x: base[kb].wx, y: base[kb].wy, w: base[kb].w, lx: base[kb].nx * asg, ly: base[kb].ny * asg };
    if (grow >= 3) splitHand(ctx, T.x, T.y, hd.x, hd.y, open, U, R, lit, shade, back, curl);
    // r54: the growing tip's closed hand puts its local (WA, -0.05) on the drawn end, as the whole arm does
    else if (tip) splitHand(ctx, tip.x + (tip.ux * WA - tip.uy * 0.05) * U, tip.y + (tip.uy * WA + tip.ux * 0.05) * U, tip.ux, tip.uy, 1, U, R, lit, shade, back, curl);
    return { pts, hd };
  }

  return { draw, owns, sockets, pose, tones, arm, route, SNAPS, KIND };
})();

window.GenChains = (function () {
  "use strict";

  // Universes as spots on a wobbly tree that loops back to the start; some turn
  // blue, then red; the old one takes red ones, souls go home, a red mass swells.
  const GREY = "#6e5e60", GREY_D = "#5a4c4e", GREY_L = "#8a7a7c";
  const BLUE = "#3f6f9a", RED = "#b8525a", RED_D = "#8e3037", SOUL = "#e8d0c8";
  const LUMP = ["#4a141c", "#5c1114", "#6b2029", "#8e3037", "#a03b3a"];
  const END = 8.0, T_TAKE0 = 4.5, T_TAKE_DT = 0.34;

  let geo = null, geoKey = "";

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function build(W, H) {
    const m = Math.min(W, H), r = rng(7311);
    const S = { x: 0.40 * W, y: 0.50 * H };
    const nodes = [{ x: S.x, y: S.y, par: -1, gen: 0, rad: 0.034 * m, t0: 0 }];
    let frontier = [0];
    for (let g = 1; g <= 5 && nodes.length < 46; g++) {
      const next = [];
      frontier.forEach((pi) => {
        const p = nodes[pi];
        const kids = g === 1 ? 4 : (r() < 0.55 ? 2 : 1 + (r() < 0.5 ? 1 : 0));
        const base = g === 1 ? r() * 6.28 : Math.atan2(p.y - S.y, p.x - S.x);
        for (let k = 0; k < kids && nodes.length < 46; k++) {
          const a = g === 1 ? base + k * 1.57 + (r() - 0.5) * 0.9 : base + (r() - 0.5) * 2.2;
          const d = (0.1 + r() * 0.07) * m * (g === 1 ? 1.1 : 1);
          const x = clamp(p.x + Math.cos(a) * d * 1.15, 0.05 * W, 0.95 * W);
          const y = clamp(p.y + Math.sin(a) * d, 0.08 * H, 0.92 * H);
          nodes.push({ x, y, par: pi, gen: g, rad: (0.026 - g * 0.002 + r() * 0.008) * m, t0: g * 0.5 + r() * 0.35 });
          next.push(nodes.length - 1);
        }
      });
      frontier = next;
    }
    const kidCount = nodes.map(() => 0);
    nodes.forEach((n) => { if (n.par >= 0) kidCount[n.par]++; });
    nodes.forEach((n, i) => {
      // wobbly blob and wobbly edge offsets
      n.blob = []; for (let k = 0; k < 9; k++) n.blob.push(0.78 + r() * 0.44);
      n.wob = []; for (let k = 0; k < 7; k++) n.wob.push((r() - 0.5) * 0.05 * m);
      n.leaf = kidCount[i] === 0 && n.gen >= 2;
      n.bulge = (r() < 0.5 ? -1 : 1) * (0.18 + r() * 0.2);
      n.t0 = Math.min(n.t0, 2.7);
      n.tBlue = 1e9; n.tRed = 1e9; n.take = -1;
    });
    // blue, then some of those red; red ones are taken by the old one in order
    const cand = nodes.map((n, i) => i).filter((i) => i > 0);
    cand.sort(() => r() - 0.5);
    cand.slice(0, 15).forEach((i) => { nodes[i].tBlue = 2.2 + r() * 1.5; });
    const reds = cand.slice(0, 11).sort((a, b) => nodes[a].tBlue - nodes[b].tBlue);
    reds.forEach((i, k) => { nodes[i].tRed = Math.max(nodes[i].tBlue + 0.5, 3.3 + k * 0.1); });
    const take = reds.slice(0, 11);
    take.forEach((i, k) => { nodes[i].take = k; nodes[i].tTake = T_TAKE0 + k * T_TAKE_DT; });
    // tumor lumps
    const lumps = [];
    for (let k = 0; k < 16; k++) {
      lumps.push({ a: r() * 6.28, d: r(), s: 0.5 + r() * 0.7, c: LUMP[Math.floor(r() * LUMP.length)], j: [r(), r(), r(), r(), r(), r(), r()] });
    }
    // fallen body pieces per taken node
    const bits = [];
    for (let k = 0; k < nodes.length * 3; k++) bits.push([r() - 0.5, r(), r() - 0.5]);
    geo = { m, S, nodes, lumps, bits, rest: nodes.map((n) => ({ x: n.x, y: n.y })) };
  }

  function tumorRad(t) {
    const k = clamp((t - 4.3) / 3.7, 0, 1);
    return geo.m * (0.03 + 0.17 * Math.floor(k * 12) / 12);
  }

  function pushed(n, rad) {
    if (n.par < 0) return n;
    const S = geo.S, dx = n.x - S.x, dy = n.y - S.y, d = Math.hypot(dx, dy) || 1;
    const lim = rad * 1.45 + n.rad;
    if (d >= lim) return n;
    return { x: S.x + dx / d * lim, y: S.y + dy / d * lim };
  }

  function blob(ctx, x, y, rad, jit, col) {
    ctx.fillStyle = col;
    ctx.beginPath();
    for (let k = 0; k < jit.length; k++) {
      const a = k / jit.length * 6.2832 + 0.3;
      const px = x + Math.cos(a) * rad * jit[k], py = y + Math.sin(a) * rad * jit[k];
      if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  function wob(ctx, ax, ay, bx, by, w, amt, f0, f1) {
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    ctx.beginPath();
    const n = w.length;
    for (let k = 0; k <= n; k++) {
      const u = f0 + (f1 - f0) * k / n, o = k === 0 || k === n ? 0 : w[k - 1] * amt;
      const px = ax + dx * u + nx * o, py = ay + dy * u + ny * o;
      if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.stroke();
  }

  function drawOne(ctx, W, H, tx, ty, reach) {
    const x = 0.88 * W, base = 1.02 * H, h = 0.78 * H, w = h * 0.12;
    ctx.fillStyle = GREY_D;
    ctx.beginPath();
    ctx.moveTo(x - w, base); ctx.lineTo(x - w * 0.5, base - h * 0.55);
    ctx.lineTo(x - w * 0.8, base - h * 0.8); ctx.lineTo(x - w * 0.3, base - h * 0.96);
    ctx.lineTo(x + w * 0.3, base - h * 0.98); ctx.lineTo(x + w * 0.6, base - h * 0.8);
    ctx.lineTo(x + w * 0.5, base - h * 0.5); ctx.lineTo(x + w, base);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = GREY;
    ctx.beginPath();
    ctx.moveTo(x - w, base); ctx.lineTo(x - w * 0.5, base - h * 0.55);
    ctx.lineTo(x - w * 0.8, base - h * 0.8); ctx.lineTo(x - w * 0.3, base - h * 0.96);
    ctx.lineTo(x - w * 0.05, base - h * 0.97); ctx.lineTo(x - w * 0.1, base - h * 0.5);
    ctx.lineTo(x - w * 0.15, base);
    ctx.closePath(); ctx.fill();
    // long arm to the target spot
    const sx = x - w * 0.6, sy = base - h * 0.78;
    const ex = sx + (tx - sx) * reach, ey = sy + (ty - sy) * reach;
    const mx = (sx + ex) / 2, my = (sy + ey) / 2 - 0.06 * H;
    ctx.strokeStyle = GREY_D; ctx.lineWidth = w * 0.4; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(mx, my); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.fillStyle = GREY_D;
    ctx.beginPath(); ctx.moveTo(ex - w * 0.3, ey - w * 0.4); ctx.lineTo(ex - w * 0.9, ey); ctx.lineTo(ex - w * 0.3, ey + w * 0.4); ctx.closePath(); ctx.fill();
  }

  function draw(ctx, W, H, t, reduced) {
    if (!W || !H) return;
    if (reduced) t = END;
    if (t < 0) t = 0;

    ctx.fillStyle = "#2a0a10";
    ctx.fillRect(0, 0, W, H);
    if (window.GenSoup) {
      try { GenSoup.drawBackdrop(ctx, W, H); } catch (e) { /* skip backdrop */ }
    }
    const key = W + "x" + H;
    if (key !== geoKey) { geoKey = key; build(W, H); }
    if (!geo) return;

    const g = geo, N = g.nodes, m = g.m, S = g.S;
    const rad = tumorRad(t);
    const P = N.map((n) => pushed(n, rad));
    const alive = (n) => t >= n.t0 && !(n.take >= 0 && t >= n.tTake);
    const stepT = Math.floor(t * 8) / 8;
    ctx.lineCap = "round"; ctx.lineJoin = "round";

    // return edges: leaves bend back round into the start
    N.forEach((n, i) => {
      if (!n.leaf || t < n.t0 + 0.4 || (n.take >= 0 && t >= n.tTake)) return;
      const p = P[i], mx = (p.x + S.x) / 2, my = (p.y + S.y) / 2;
      const dx = S.x - p.x, dy = S.y - p.y;
      const cx = mx - dy * n.bulge * 1.6, cy = my + dx * n.bulge * 1.6;
      ctx.strokeStyle = GREY_D; ctx.lineWidth = Math.max(1.5, 0.0035 * m);
      ctx.beginPath(); ctx.moveTo(p.x, p.y);
      ctx.quadraticCurveTo(cx, cy, S.x + (p.x - S.x) * 0.0, S.y);
      ctx.stroke();
    });

    // branches
    N.forEach((n, i) => {
      if (n.par < 0 || t < n.t0 || (n.take >= 0 && t >= n.tTake)) return;
      const a = P[n.par], b = P[i];
      const grow = clamp((t - n.t0) / 0.5, 0, 1);
      ctx.strokeStyle = GREY_D; ctx.lineWidth = Math.max(2, 0.006 * m);
      wob(ctx, a.x, a.y, b.x, b.y, n.wob, 1, 0, grow);
      if (t >= n.tRed) {
        const c = clamp((t - n.tRed) * 0.45, 0, 0.45);
        ctx.strokeStyle = RED; ctx.lineWidth = Math.max(2, 0.005 * m);
        wob(ctx, b.x, b.y, a.x, a.y, n.wob.slice().reverse(), 1, 0, c);
      }
    });

    // spots
    N.forEach((n, i) => {
      if (!alive(n) || t < n.t0) return;
      const p = P[i], grow = clamp((t - n.t0) / 0.4, 0.3, 1);
      const col = t >= n.tRed ? RED : (t >= n.tBlue ? BLUE : GREY);
      blob(ctx, p.x, p.y, n.rad * grow, n.blob, col);
      if (t < n.tBlue) blob(ctx, p.x - n.rad * 0.25, p.y - n.rad * 0.2, n.rad * 0.45 * grow, n.blob, GREY_L);
    });

    // start spot
    blob(ctx, S.x, S.y, N[0].rad * 1.5, N[0].blob, GREY);
    blob(ctx, S.x - N[0].rad * 0.4, S.y - N[0].rad * 0.3, N[0].rad * 0.7, N[0].blob, GREY_L);

    // tumor: lumpy flat red mass over the start
    if (t > 4.3) {
      g.lumps.forEach((l) => {
        const lr = rad * l.s * 0.62, d = l.d * rad * 0.7;
        const cx = S.x + Math.cos(l.a) * d, cy = S.y + Math.sin(l.a) * d;
        ctx.fillStyle = l.c;
        ctx.beginPath();
        for (let k = 0; k < 7; k++) {
          const a = k / 7 * 6.2832, q = 0.6 + l.j[k] * 0.7;
          const px = cx + Math.cos(a) * lr * q, py = cy + Math.sin(a) * lr * q;
          if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py);
        }
        ctx.closePath(); ctx.fill();
      });
    }

    // taken ones: falling body pieces and the soul going home
    let target = null;
    N.forEach((n, i) => {
      if (n.take < 0 || t < n.tTake - 0.3) return;
      const p = n, dt = t - n.tTake;
      if (dt < 0) { target = target || p; return; }
      if (dt < 1.2) {
        for (let k = 0; k < 3; k++) {
          const b = g.bits[i * 3 + k], f = Math.floor(dt * 8) / 8;
          ctx.fillStyle = k === 1 ? RED_D : RED;
          const bx = p.x + b[0] * n.rad * 2.5 * (0.5 + f), by = p.y + (f * f * 3 + 0.2) * m * 0.12 * (0.6 + b[1]);
          const s = n.rad * 0.35 * (1 - f * 0.5);
          ctx.beginPath(); ctx.moveTo(bx, by - s); ctx.lineTo(bx + s, by + s * 0.6); ctx.lineTo(bx - s * 0.8 + b[2] * s, by + s); ctx.closePath(); ctx.fill();
        }
      }
      if (dt < 0.2) target = p;
      // soul along the chain of branches back to the start
      const path = [];
      for (let j = i; j >= 0; j = N[j].par) path.push(P[j]);
      let L = 0; const seg = [];
      for (let j = 0; j + 1 < path.length; j++) { const d = Math.hypot(path[j + 1].x - path[j].x, path[j + 1].y - path[j].y); seg.push(d); L += d; }
      const u = clamp((dt - 0.1) / 1.4, 0, 1);
      const sr = 0.007 * m;
      if (u < 1) {
        let walk = Math.floor(u * 12) / 12 * L, j = 0;
        while (j < seg.length - 1 && walk > seg[j]) { walk -= seg[j]; j++; }
        const f = seg[j] ? walk / seg[j] : 0;
        const x = path[j].x + (path[j + 1].x - path[j].x) * f, y = path[j].y + (path[j + 1].y - path[j].y) * f;
        ctx.fillStyle = SOUL; ctx.beginPath(); ctx.arc(x, y, sr, 0, 6.2832); ctx.fill();
      } else {
        // piled around the start
        const a = n.take * 2.4 + 0.5, d = rad * 1.05 + sr * 2;
        ctx.fillStyle = SOUL; ctx.beginPath(); ctx.arc(S.x + Math.cos(a) * d, S.y + Math.sin(a) * d * 0.9, sr, 0, 6.2832); ctx.fill();
      }
    });

    // the old one, reaching for the next red spot
    if (t >= T_TAKE0 - 0.8 && t < END + 1) {
      const nxt = N.filter((n) => n.take >= 0 && t < n.tTake + 0.2).sort((a, b) => a.take - b.take)[0];
      const tgt = nxt || target;
      const reach = nxt ? clamp((t - (nxt.tTake - 0.7)) / 0.5, 0.15, 1) : 0.15;
      drawOne(ctx, W, H, tgt ? tgt.x : 0.7 * W, tgt ? tgt.y : 0.5 * H, stepT >= 0 ? reach : 0);
    }
  }

  // The same branching, small: fitted to a disc of radius r, progress u 0..1.
  // Grey spots branch out, tips go blue, later the blue turns red.
  let inGeo = null;

  function buildIn(r0) {
    const r = rng(4471), NN = 130;
    const nodes = [{ x: -0.04, y: 0.03, par: -1, gen: 0, rad: 0.07, t0: 0 }];
    let guard = 0;
    while (nodes.length < NN && guard++ < 4000) {
      const i = nodes.length;
      const rad = Math.max(0.012, 0.062 * (1 - i / NN * 0.8) * (0.65 + r() * 0.7));
      // each universe aims at its own spot (golden-angle spiral over the whole disc)
      // and is born from one of the nearest existing universes
      const ta = i * 2.39996 + (r() - 0.5) * 0.5, tr = 0.84 * Math.sqrt((i + 0.5) / NN);
      const tx = Math.cos(ta) * tr, ty = Math.sin(ta) * tr;
      const near = nodes.map((n, j) => ({ j, d: Math.hypot(n.x - tx, n.y - ty) })).sort((u, v) => u.d - v.d);
      const pi = near[Math.floor(r() * r() * Math.min(3, near.length))].j;
      const p = nodes[pi];
      const a = Math.atan2(ty - p.y, tx - p.x) + (r() - 0.5) * 1.2;
      const d = (p.rad + rad) * (0.9 + r() * 0.5);
      const x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d;
      if (Math.hypot(x, y) > 0.9 - rad) continue;
      let ok = true;
      for (let j = 0; j < i && ok; j++) if (Math.hypot(nodes[j].x - x, nodes[j].y - y) < (nodes[j].rad + rad) * 0.82) ok = false;
      if (!ok) continue;
      nodes.push({ x, y, par: pi, gen: nodes[pi].gen + 1, rad, t0: 0.02 + 0.3 * Math.pow(i / NN, 0.9) });
    }
    const kc = nodes.map(() => 0);
    nodes.forEach((n) => { if (n.par >= 0) kc[n.par]++; });
    nodes.forEach((n, i) => {
      n.blob = []; for (let k = 0; k < 9; k++) n.blob.push(0.8 + r() * 0.4);
      n.wob = []; for (let k = 0; k < 7; k++) n.wob.push((r() - 0.5) * 0.06);
      n.tBlue = 1e9; n.tRed = 1e9;
      n.tip = kc[i] === 0;
    });
    // blue is fed in slowly (a few tips first, then more); later most of it turns red
    const cand = nodes.map((n, i) => i).filter((i) => i > 0);
    cand.sort((a, b) => (nodes[b].tip - nodes[a].tip) * 0.5 + (nodes[a].t0 - nodes[b].t0) * 0.6 + (r() - 0.5) * 0.9);
    const nb = Math.floor(cand.length * 0.9);
    cand.slice(0, nb).forEach((i, k) => { nodes[i].tBlue = 0.33 + Math.pow(k / nb, 1.7) * 0.4 + r() * 0.03; });
    const byBlue = cand.slice(0, nb).sort((a, b) => nodes[a].tBlue - nodes[b].tBlue);
    const nr = Math.floor(nb * 0.72);
    byBlue.slice(0, nr).forEach((i, k) => { nodes[i].tRed = Math.max(nodes[i].tBlue + 0.08, 0.66 + (k / nr) * 0.28) + r() * 0.03; });
    inGeo = nodes;
  }

  function drawIn(ctx, cx, cy, r, u, reduced) {
    if (!(r > 0)) return;
    if (reduced) u = 1;
    u = clamp(u, 0, 1);
    if (!inGeo) buildIn();
    const N = inGeo;
    const P = N.map((n) => ({ x: cx + n.x * r, y: cy + n.y * r }));
    ctx.save();
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    N.forEach((n, i) => {
      if (n.par < 0 || u < n.t0) return;
      const a = P[n.par], b = P[i];
      const grow = clamp((u - n.t0) / 0.04, 0, 1);
      ctx.strokeStyle = GREY_D; ctx.lineWidth = Math.max(1.5, 0.014 * r);
      wob(ctx, a.x, a.y, b.x, b.y, n.wob, r, 0, grow);
      if (u >= n.tRed) {
        ctx.strokeStyle = RED; ctx.lineWidth = Math.max(1.5, 0.011 * r);
        wob(ctx, b.x, b.y, a.x, a.y, n.wob.slice().reverse(), r, 0, clamp((u - n.tRed) * 4, 0, 0.45));
      }
    });
    N.forEach((n, i) => {
      if (u < n.t0) return;
      const p = P[i], grow = clamp((u - n.t0) / 0.03, 0.3, 1);
      const col = u >= n.tRed ? RED : (u >= n.tBlue ? BLUE : GREY);
      blob(ctx, p.x, p.y, n.rad * r * grow, n.blob, col);
      if (u < n.tBlue) blob(ctx, p.x - n.rad * r * 0.25, p.y - n.rad * r * 0.2, n.rad * r * 0.45 * grow, n.blob, GREY_L);
    });
    ctx.restore();
  }

  return { draw, drawIn };
})();

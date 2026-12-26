/* js/genesis/genesis-ritual.js — the fifth spire's ritual: the pact rift,
   the blessing, the corrupting help, the drain of Obrokxus's brood, the
   corrupted souls and spells into the newborn Hound, drawn from the same
   saga state S as genesis-saga.js. */
(function () {
  const G = window.Gen;
  const { clamp, mix, smooth, mulberry } = Util;
  /* the child's lit / shade, ashen grey-brown to gold as aelCure goes 0..1 (5 steps) */
  const CH_LIT = ["#7a6e60", "#92805a", "#ae9254", "#c4a14e", "#d8b04a"], CH_SH = ["#4a4238", "#5c4a30", "#70562c", "#7e5c28", "#8a6424"];

  /* ---- warlock births: one edge passes feet to head, the new body below it, the old above, both solid; a 0.8 s closed form of the beat's fraction inside the old cross-fade window.
     mid / end: that window as beat fractions; top: the taller body above the ground, half: the line's half width (both in H) ---- */
  const BIRTH = {
    c: { beat: "cadmus", L: "cadL", U: "cU", Y: "cY", mid: 0.66, end: 0.76, low: 0.01, top: 0.22, half: 0.032, rgb: "255,92,64" },
    ael: { beat: "aelius", L: "aelL", U: "aelU", Y: "aelY", mid: 0.65, end: 0.76, low: -0.02, top: 0.10, half: 0.026, rgb: "255,220,120" },
    v: { beat: "velindra", L: "velL", U: "vU", Y: "vY", mid: 0.68, end: 0.78, low: 0, top: 0.155, half: 0.036, rgb: "185,120,255" },
  };
  /* x: 0 before, 1 after; solid: the new body is at full alpha; cut: the edge's height while it passes; old(a): the old body's alpha */
  function birth(S, k) {
    const b = BIRTH[k], L = S[b.L];
    const x = clamp((L - b.mid) * G.BEATS[G.idxOf(b.beat)].dur / 0.8 + 0.5, 0, 1), p = smooth(x);
    const y = S[b.Y] + (b.low - p * (b.low + b.top)) * G.H;
    return { b, x, p, y, solid: x > 0 && L < b.end, cut: x < 1 && L < b.end ? y : null, old: (a) => x <= 0 ? a : x < 1 ? 1 : 0 };
  }
  /* clip to one side of the edge (the caller saves and restores) */
  function cut(ctx, y, below) { ctx.beginPath(); ctx.rect(-1e5, below ? y : y - 1e5, 2e5, 1e5); ctx.clip(); }

  /* ---- where the ritual's target sits: the nest pit, rising to the
     Hound's chest once it is born ---- */
  function target(S) {
    const b = S.hBorn || 0, nx = G.sx(S.nestU);
    const x = G.sx(mix(S.nestU, S.hU, b)) + b * S.hFace * 0.033 * G.H;
    const y = mix(GenMain.surfY(nx) + 4, S.hY - 0.047 * G.H, b);
    return { x, y };
  }

  /* ---- seeded rosters, fractions only: screen-space is applied at
     draw time, never baked in here ---- */
  const BROOD = (function () {
    const r = mulberry(7707);
    const list = [];
    for (let i = 0; i < 12; i++) {
      const side = i % 2 ? 1 : -1;
      const du = side * (0.07 + r() * 0.22);
      const lane = r() * 0.5;
      const hs = 0.030 + r() * 0.012;
      const delay = r() * 0.35;
      const spin = (r() < 0.5 ? -1 : 1) * (1 + r() * 1.5);
      const face = side > 0 ? -1 : 1;
      const variant = i % 3;
      const ph = r() * 6.283;
      list.push({ du, lane, hs, delay, spin, face, variant, ph });
    }
    return list;
  })();

  const SOULS = (function () {
    const r = mulberry(7711);
    const list = [];
    for (let i = 0; i < 56; i++) {
      const ang0 = r() * 6.283;
      const r0 = 0.10 + r() * 0.32;
      const delay = r() * 0.45;
      const kind = i % 2;
      const spin = 3 + r() * 3;
      const size = 1.6 + r() * 1.6;
      list.push({ ang0, r0, delay, kind, spin, size });
    }
    return list;
  })();

  const TAINT = { lit: "#6e0a10", shade: "#2a0407", glow: "200,36,40", core: "#e8b0a8", shape: "velindra" };

  const MOTES = (function () {
    const r = mulberry(7717);
    const list = [];
    for (let i = 0; i < 10; i++) {
      const ox = (r() - 0.5) * 0.9;
      const oy = r() * 1.1;
      const ph = r() * 6.283;
      const s = 2 + r() * 2;
      list.push({ ox, oy, ph, s });
    }
    return list;
  })();

  /* beat time (s) at which a brood with this delay sets off (p reaches 0.05 below), inverting
     the saga's drain = smooth((fifthL - 0.46) / 0.42) */
  const unsmooth = y => 0.5 - Math.sin(Math.asin(1 - 2 * y) / 3);
  const departTime = (delay, dur) => (0.46 + 0.42 * unsmooth(delay + 0.55 * unsmooth(0.05))) * dur;

  /* ---- a thorn shard flying from a drained spire toward the target,
     drawn as two triangles split along its spine ---- */
  function drawShard(ctx, g, j, T) {
    const pj = clamp(g.pulled * 1.6 - j * 0.2, 0, 1);
    if (pj <= 0 || pj >= 1) return;
    const q = 1 - j * 0.18;
    const x0 = g.x + g.ln * q, y0 = g.topY - g.th0 * q;
    const cx = (x0 + T.x) / 2, cy = Math.min(y0, T.y) - 0.10 * G.H;
    const u = 1 - pj;
    const px = u * u * x0 + 2 * u * pj * cx + pj * pj * T.x;
    const py = u * u * y0 + 2 * u * pj * cy + pj * pj * T.y;
    let tx = 2 * u * (cx - x0) + 2 * pj * (T.x - cx);
    let ty = 2 * u * (cy - y0) + 2 * pj * (T.y - cy);
    const tlen = Math.hypot(tx, ty) || 1;
    tx /= tlen; ty /= tlen;
    const perpx = -ty, perpy = tx;

    const L = Math.max(6, g.tw * 1.4) * (1 - 0.6 * pj);
    const halfW = 0.18 * L;
    const tipX = px + tx * L, tipY = py + ty * L;
    const lx = px + perpx * halfW, ly = py + perpy * halfW;
    const rx = px - perpx * halfW, ry = py - perpy * halfW;

    ctx.save();
    ctx.globalAlpha = (1 - pj * pj * pj) * clamp(pj / 0.3, 0, 1);
    ctx.beginPath();
    ctx.moveTo(lx, ly); ctx.lineTo(tipX, tipY); ctx.lineTo(px, py); ctx.closePath();
    ctx.fillStyle = g.lit;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(px, py); ctx.lineTo(tipX, tipY); ctx.lineTo(rx, ry); ctx.closePath();
    ctx.fillStyle = "#2a0407";
    ctx.fill();
    ctx.restore();
  }

  function drawUnder(ctx, S, F) {
    /* ---- the pact rift: the sinner Almur locked away ---- */
    if (S.pact > 0.01) {
      const xr = G.sx(S.cU - 0.07), yr = GenMain.surfY(xr) + 3;
      const R = Math.min(G.W, G.H) * 0.05, p = S.pact;
      ctx.save();
      GenPaint.flatGlow(ctx, xr, yr - 0.1 * R, 1.6 * R, "150,20,30", 0.5 * p);
      ctx.beginPath();
      ctx.ellipse(xr, yr, 1.1 * R * p, 0.18 * R * p, 0, 0, 6.283);
      ctx.fillStyle = `rgba(6,0,2,${0.95 * p})`;
      ctx.fill();
      const blink = clamp((Math.sin(G.t * 0.9) + 0.97) / 0.10, 0, 1);
      if (blink > 0.01) {
        ctx.fillStyle = `rgba(224,58,42,${p * blink})`;
        ctx.beginPath();
        ctx.arc(xr - 0.35 * R * p, yr - 0.03 * R, 0.07 * R, 0, 6.283);
        ctx.arc(xr + 0.35 * R * p, yr - 0.03 * R, 0.07 * R, 0, 6.283);
        ctx.fill();
      }
      for (let k = 0; k < 5; k++) {
        const keep = clamp((0.50 + 0.03 * k + 0.03 - S.cadL) / 0.03, 0, 1);
        if (keep <= 0.01) continue;
        const x = xr + (k - 2) * 0.4 * R * p;
        const w = 0.09 * R, x0 = x - w * 0.5, x1 = x + w * 0.5;
        const yTop = yr - 0.28 * R * keep, yBot = yr + 0.22 * R * keep;
        const splitX = x0 + 0.3 * w;
        ctx.globalAlpha = p * keep;
        ctx.fillStyle = "#d8b04a";
        ctx.fillRect(x0, yTop, splitX - x0, yBot - yTop);
        ctx.fillStyle = "#8a6424";
        ctx.fillRect(splitX, yTop, x1 - splitX, yBot - yTop);
      }
      ctx.restore();
    }

    /* ---- blessing ground glow ---- */
    if (S.bless > 0.01) {
      GenPaint.flatGlow(ctx, G.sx(S.aelU), S.aelY, 0.07 * G.H, "255,206,80", 0.35 * S.bless);
    }

    /* ---- mortal forms ---- */
    const cB = birth(S, "c"), cOld = cB.old(clamp(S.cadL / 0.12, 0, 1));
    if (cOld > 0.01) {
      /* he stands alive: weight shifting and a breath, on two periods; leans to the pit as the tendrils take him; turns by a squeeze */
      const x = G.sx(S.cU), m = S.cMortalM, take = clamp(S.cadL * G.BEATS[G.beat].dur - 5, 0, 1);
      ctx.save();
      if (cB.cut != null && cB.x > 0) cut(ctx, cB.cut, false);
      ctx.translate(x, S.cY);
      ctx.scale(0.35 + 0.65 * Math.abs(m), 1 + 0.012 * Math.sin(G.t * 2 * Math.PI / 2.3));
      ctx.translate(-x, -S.cY);
      F.drawMortal(ctx, x, S.cY, 0.10 * G.H, { a: cOld, face: m < 0 ? -1 : 1, walk: 0, tilt: 0.03 * Math.sin(G.t * 2.0944) + 0.12 * take * take * (3 - 2 * take) });
      ctx.restore();
    }
    const vB = birth(S, "v"), vOld = vB.old(clamp((S.velL - 0.04) / 0.16, 0, 1));
    if (vOld > 0.01) {
      const flick = 0.75 + 0.25 * Math.sin(G.t * 23) * Math.sin(G.t * 7.3);
      const vx = G.sx(S.vU);
      ctx.save();
      if (vB.cut != null && vB.x > 0) { cut(ctx, vB.cut, false); ctx.translate(0, 0.035 * G.H * vB.p); }   /* the taller red form sinks into the edge: both heads meet at one height */
      F.drawWarlock(ctx, vx, S.vY, 0.13 * G.H, TAINT, {
        a: vB.x > 0 ? 1 : vOld * flick, face: S.vFace, pose: "stand", key: "vt", ph: 5.1, tilt: 0.06 * Math.sin(G.t * 17),
      });
      for (let i = 0; i < MOTES.length; i++) {
        const m = MOTES[i];
        const x = vx + m.ox * 0.13 * G.H + 3 * Math.sin(G.t * 9 + m.ph);
        const y = S.vY - m.oy * 0.13 * G.H + 3 * Math.cos(G.t * 11 + m.ph);
        ctx.fillStyle = `rgba(200,36,40,${0.8 * vOld})`;
        ctx.fillRect(x - m.s * 0.5, y - m.s * 0.5, m.s, m.s);
      }
      ctx.restore();
    }

    /* ---- the drain: spires, the brood and souls feeding the Hound ---- */
    if (S.fifthL > 0 && S.fifthL < 1) {
      const T = target(S);

      if (GenMain.spireGeom) {
        for (let k = 0; k < GenMain.SPIRES.length; k++) {
          const g = GenMain.spireGeom(k, S);
          if (!g || g.pulled <= 0.001) continue;
          for (let j = 0; j < 4; j++) drawShard(ctx, g, j, T);
        }
      }

      const a = clamp((S.fifthL - 0.10) / 0.10, 0, 1);
      const creep = smooth(clamp((S.fifthL - 0.10) / 0.36, 0, 1));
      for (let i = 0; i < BROOD.length; i++) {
        const b = BROOD[i];
        const p = smooth(clamp((S.drain - b.delay) / 0.55, 0, 1));
        if (p >= 0.999 || a <= 0.01) continue;
        const u = S.nestU + b.du * (1 - 0.35 * creep);
        const x0 = G.sx(u);
        const sz0 = b.hs * G.H;
        const y0 = GenMain.surfY(x0) - b.lane * 0.012 * G.H;
        const sz = sz0 * (1 - 0.75 * p);
        const x = mix(x0, T.x, p);
        const yc = mix(y0 - 0.45 * sz0, T.y, p) - Math.sin(Math.PI * p) * 0.12 * G.H;
        const dur = G.BEATS[G.beat].dur;
        const walk = b.ph + 9 * Math.min(S.fifthL * dur, departTime(b.delay, dur));
        ctx.save();
        ctx.translate(x, yc);
        ctx.rotate(b.spin * p * Math.PI);
        if (window.GenHosts) {
          GenHosts.drawAbom(ctx, 0, 0.45 * sz, sz, { a: a * (1 - p * p * p), face: b.face, walk, pose: "march", variant: b.variant, ph: b.ph });
        }
        ctx.restore();
      }

      const vis = clamp((S.fifthL - 0.22) / 0.12, 0, 1);
      if (vis > 0) {
        for (let i = 0; i < SOULS.length; i++) {
          const s = SOULS[i];
          const p = clamp((S.drain - s.delay) / 0.55, 0, 1);
          if (p >= 1) continue;
          const pos = pp => {
            const r = s.r0 * G.H * Math.pow(1 - pp, 1.4);
            const ang = s.ang0 + s.spin * pp + G.t * 0.4;
            return { x: T.x + Math.cos(ang) * r * 1.2, y: T.y + (Math.sin(ang) * 0.35 - 0.45) * r };
          };
          const a = vis * (1 - Math.pow(p, 4));
          const head = pos(p);
          /* the standing tail blends into the path's tail as the soul leaves */
          let tail = pos(Math.max(0, p - 0.05));
          const out = clamp(p / 0.05, 0, 1);
          if (out < 1) {
            const r = s.r0 * G.H;
            const ang = s.ang0 + G.t * 0.4 - 0.25;
            tail = { x: mix(T.x + Math.cos(ang) * r * 1.2, tail.x, out), y: mix(T.y + (Math.sin(ang) * 0.35 - 0.45) * r, tail.y, out) };
          }
          if (s.kind === 0) {
            GenPaint.flatGlow(ctx, head.x, head.y, s.size * 3, "226,214,210", 0.35 * a);
            ctx.strokeStyle = `rgba(226,214,210,${0.6 * a})`;
            ctx.lineWidth = s.size * 0.6;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(tail.x, tail.y); ctx.lineTo(head.x, head.y); ctx.stroke();
            ctx.fillStyle = `rgba(240,232,228,${a})`;
            ctx.fillRect(head.x - s.size * 0.5, head.y - s.size * 0.5, s.size, s.size);
          } else {
            ctx.strokeStyle = `rgba(200,36,40,${0.9 * a})`;
            ctx.lineWidth = s.size * 0.8;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(tail.x, tail.y); ctx.lineTo(head.x, head.y); ctx.stroke();
          }
        }
      }
    }
  }

  /* ---- latched hits: each fires once as its threshold is crossed,
     resets once its state has fallen back well below it ---- */
  let pactLatch = false, aelLatch = false, velLatch = false, houndLatch = false;

  function drawOver(ctx, S, gems) {
    /* ---- the hurt child, on Aelius's own spot (the blessing falls there and he rises from it), drawn after him in the mortals' gold; hurt: kneeling and dim until his fire stands it up bright ---- */
    const aB = birth(S, "ael"), aOld = aB.old(clamp((S.aelL - 0.04) / 0.14, 0, 1));
    if (aOld > 0.01) {
      const cx = G.sx(S.aelU);
      /* kneels, then stands in overlapping phases over the cure span (aelL 0.62-0.70): head lifts, hand pushes on the knee, body rises, settles, far arm swings; once the settle is done (su 1) kneel is 0 and the standing code draws him */
      const su = clamp((S.aelL - 0.62) / 0.08, 0, 1);
      const rise = smooth(clamp((su - 0.20) / 0.65, 0, 1));
      ctx.save();
      if (aB.cut != null && aB.x > 0) cut(ctx, aB.cut, false);
      window.GenFig.drawMortal(ctx, cx, S.aelY, 0.09 * G.H, { a: aB.x > 0 ? 1 : aOld * (0.75 + 0.25 * S.aelCure), face: S.aelFace, walk: 0, kneel: su >= 1 ? 0 : Math.max(1 - rise, 0.001), bow: 1 - smooth(clamp(su / 0.35, 0, 1)), push: 1 - smooth(clamp((su - 0.55) / 0.15, 0, 1)), dip: 0.02 * Math.sin(Math.PI * clamp((su - 0.85) / 0.15, 0, 1)), armSwing: 0.6 * Math.sin(Math.PI * clamp((su - 0.20) / 0.70, 0, 1)), breath: 0.08 * Math.sin(G.t * 2.0944) * (1 - clamp(su / 0.15, 0, 1)), lit: CH_LIT[Math.round(clamp(S.aelCure, 0, 1) * 4)], shade: CH_SH[Math.round(clamp(S.aelCure, 0, 1) * 4)] });
      ctx.restore();
      GenFlight.healWrap(ctx, cx, S.aelY, 0.09 * G.H, S.aelHeal * 0.6 * smooth(clamp((S.aelAmt - 0.05) / 0.6, 0, 1)), G.t, smooth(clamp((S.aelChild - 0.01) / 0.25, 0, 1)), 1); // starts only as Aelius fades in, fades out with the child; uneven points under the flames
    }
    /* ---- births: the line of light on each edge, dying as it leaves the head ---- */
    for (const k in BIRTH) {
      const B = birth(S, k);
      if (B.cut == null || B.x <= 0) continue;
      const a = smooth(clamp(B.p / 0.12, 0, 1)) * (1 - smooth(clamp((B.p - 0.68) / 0.2, 0, 1)));
      const t = Math.max(1.5, 0.004 * G.H) / (G.camZ || 1), w = B.b.half * G.H, x = G.sx(S[B.b.U]);
      ctx.fillStyle = `rgba(${B.b.rgb},${a})`;
      ctx.beginPath(); ctx.moveTo(x - w, B.y); ctx.lineTo(x, B.y - t / 2); ctx.lineTo(x + w, B.y); ctx.lineTo(x, B.y + t / 2); ctx.fill();
    }
    /* ---- teach: Meridian burns knowledge into Cadmus ---- */
    if (S.teach > 0.01 && S.mdAmt > 0.1) {
      /* his seal beams are drawn under his figure in the saga (no seals drawn, no cast: from the gem as before) */
      if (!gems.mdG.seals) GenVoid.drawTintBeam(ctx, gems.mdG.gx, gems.mdG.gy, G.sx(S.cU), S.cY - 0.06 * G.H, "200,32,40", S.teach * S.mdAmt * 0.8);
    }

    /* ---- pact tendrils: the rift reaches for Cadmus's chest ---- */
    if (S.pact > 0.2) {
      const xr = G.sx(S.cU - 0.07), yr = GenMain.surfY(xr) + 3;
      const cx = G.sx(S.cU), cy = S.cY - 0.08 * G.H;
      const open = clamp((S.pact - 0.2) / 0.2, 0, 1);
      GenVoid.drawTintBeam(ctx, xr, yr, cx, cy, "120,10,20", S.pact * 0.9 * open);
      ctx.save();
      ctx.strokeStyle = `rgba(10,0,3,${0.85 * S.pact * open})`;
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      for (let i = 0; i < 3; i++) {
        const mx = (xr + cx) / 2, my = (yr + cy) / 2;
        const off = Math.sin(G.t * 3 + i * 2.1) * 0.04 * G.H;
        const dx = cx - xr, dy = cy - yr;
        const len = Math.hypot(dx, dy) || 1;
        const px = -dy / len, py = dx / len;
        ctx.beginPath();
        ctx.moveTo(xr, yr);
        ctx.quadraticCurveTo(mx + px * off, my + py * off, cx, cy);
        ctx.stroke();
      }
      ctx.restore();
    }

    /* ---- blessing: light falls on Aelius ---- */
    if (S.bless > 0.01) {
      const x = G.sx(S.aelU);
      GenVoid.drawTintBeam(ctx, x, -20, x, S.aelY - 0.03 * G.H, "255,206,80", S.bless);
      GenPaint.flatGlow(ctx, x, S.aelY - 0.04 * G.H, 0.06 * G.H, "255,240,200", 0.5 * S.bless);
    }

    /* ---- help: Cadmus's corrupting aid reaches Velindra ---- */
    if (S.vHelp > 0.01 && S.cAmt > 0.1) {
      const cx = G.sx(S.vU), cy = S.vY - 0.08 * G.H;
      GenVoid.drawTintBeam(ctx, gems.cG.gx, gems.cG.gy, cx, cy, "170,60,40", S.vHelp * 0.85 * gems.cG.k * gems.cG.ahead(cx));
      GenVoid.drawTintBeam(ctx, gems.cG.gx, gems.cG.gy, cx, cy, "140,70,210", S.vHelp * S.vAmt * gems.cG.k * gems.cG.ahead(cx));
    }

    /* ---- weapons: Velindra forges orbiting blades ---- */
    if (S.vForge > 0.01 && S.vAmt > 0.1) {
      const cx = G.sx(S.vU), cy = S.vY - 0.19 * G.H;
      const amt = S.vForge * S.vAmt;
      for (let i = 0; i < 3; i++) {
        const ang = G.t * 1.2 + i * 2.094;
        const orbR = 0.05 * G.H;
        const bx = cx + Math.cos(ang) * orbR, by = cy + Math.sin(ang) * orbR;
        const len = 0.045 * G.H, w = 0.012 * G.H;
        const dx = Math.cos(ang), dy = Math.sin(ang);
        const px = -dy, py = dx;
        const tipX = bx + dx * len * 0.5, tipY = by + dy * len * 0.5;
        const backX = bx - dx * len * 0.5, backY = by - dy * len * 0.5;
        const lx = bx + px * w * 0.5, ly = by + py * w * 0.5;
        const rx = bx - px * w * 0.5, ry = by - py * w * 0.5;
        ctx.save();
        ctx.globalAlpha = amt;
        ctx.beginPath();
        ctx.moveTo(tipX, tipY); ctx.lineTo(lx, ly); ctx.lineTo(backX, backY); ctx.closePath();
        ctx.fillStyle = "#b884f0";
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(tipX, tipY); ctx.lineTo(rx, ry); ctx.lineTo(backX, backY); ctx.closePath();
        ctx.fillStyle = "#56288a";
        ctx.fill();
        ctx.restore();
        GenPaint.flatGlow(ctx, bx, by, 0.02 * G.H, "140,70,210", 0.3 * amt);
      }
    }

    /* ---- ritual: three warlocks' gems and Aelius's open hands feed the target ---- */
    if (S.ritual > 0.01) {
      const T = target(S);
      const feeds = [
        [gems.mdG, S.mdAmt, "200,32,40"],
        [gems.cG, S.cAmt, "170,60,40"],
        [gems.vG, S.vAmt, "140,70,210"],
      ];
      /* Aelius feeds no beam: a heal stream from his palms into each other gem, whose beam then burns brighter */
      const aelOn = S.aelAmt > 0.1 && gems.aelG.gx;
      const fed = clamp((S.ritual - 0.1) / 0.1, 0, 1) * (gems.aelG && gems.aelG.ae || 0);
      for (let i = 0; i < feeds.length; i++) {
        const [gem, amt, rgb] = feeds[i];
        if (aelOn && amt > 0.1) GenFlight.healStream(ctx, gems.aelG.px || gems.aelG.gx, gems.aelG.px ? gems.aelG.py : gems.aelG.gy, gem.gx, gem.gy, fed, 0.07 * G.H * 1.6, G.t, S.ritual * fed * Math.min(S.aelAmt, amt));
        if (amt > 0.1 && !(i === 0 && gem.seals)) GenVoid.drawTintBeam(ctx, gem.gx, gem.gy, T.x, T.y, rgb, S.ritual * amt * 0.9 * (gem.k === undefined ? 1 : gem.k * gem.ahead(T.x)) * (gem.open ?? 1) * (1 + 0.4 * fed * (aelOn ? 1 : 0))); /* vel-anim-7d: hers waits for her cast to open */
      }
      GenPaint.flatGlow(ctx, T.x, T.y, 0.05 * G.H * (0.6 + 0.4 * S.drain), "200,36,40", 0.5 * S.ritual);
    }

    /* ---- latched hits ---- */
    if (S.pactHit > 0.5 && !pactLatch) {
      pactLatch = true;
      G.glare(0.3);
      G.shake = Math.max(G.shake, 0.5);
      G.rings.push({ x: G.sx(S.cU), y: S.cY - 0.08 * G.H, r: 10, a: 1 });
    }
    if (S.cadL < 0.4) pactLatch = false;

    if (S.aelL >= 0.56 && S.aelL < 0.9 && !aelLatch) {
      aelLatch = true;
      G.glare(0.225);
      G.rings.push({ x: G.sx(S.aelU), y: S.aelY - 0.07 * G.H, r: 8, a: 0.8 });
    }
    if (S.aelL < 0.4) aelLatch = false;

    if (S.velL >= 0.62 && S.velL < 0.9 && !velLatch) {
      velLatch = true;
      G.glare(0.25);
      G.shake = Math.max(G.shake, 0.4);
      G.rings.push({ x: G.sx(S.vU), y: S.vY - 0.08 * G.H, r: 10, a: 1 });
    }
    if (S.velL < 0.4) velLatch = false;

    if (S.hBorn > 0.05 && S.fifthL < 1 && !houndLatch) {
      houndLatch = true;
      G.glare(0.4);
      G.shake = Math.max(G.shake, 0.8);
      G.zoomKick = Math.max(G.zoomKick, 0.05);
      const T = target(S);
      G.rings.push({ x: T.x, y: T.y, r: 12, a: 1 });
    }
    if (S.fifthL < 0.5) houndLatch = false;
  }

  window.GenRitual = { target, drawUnder, drawOver, birth, cut };
})();

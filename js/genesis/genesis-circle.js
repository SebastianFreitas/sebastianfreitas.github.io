window.GenCircle = (function () {
  "use strict";

  let geo = null, geoKey = "";

  function hash(i) {
    const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  }

  function lerp(a, b, u) { return a + (b - a) * u; }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  function build(W, H) {
    const m = Math.min(W, H);
    const C = { x: 0.56 * W, y: 0.50 * H };
    const R = 0.15 * m;
    const P = { x: 0.20 * W, y: 0.36 * H };   // r52b: clear of the caption box (x 0.31-0.69 W, y < 0.18 H) at its biggest

    let pileTop;
    if (window.GenEye) {
      const p = GenEye.pile(W, H);
      pileTop = { x: p.x, y: p.y - p.h };
    } else {
      pileTop = { x: 0.5 * W, y: 0.80 * H };
    }
    const ringBot = { x: C.x, y: C.y + R };
    const pmid = {
      x: (pileTop.x + ringBot.x) / 2 - 0.04 * W,
      y: (pileTop.y + ringBot.y) / 2,
    };

    // colour thread: nearest ring point to P
    const dPx = P.x - C.x, dPy = P.y - C.y;
    const angP = Math.atan2(dPy, dPx);
    const ringPt = { x: C.x + Math.cos(angP) * R, y: C.y + Math.sin(angP) * R };
    const mid = { x: (P.x + ringPt.x) / 2, y: (P.y + ringPt.y) / 2 - 0.12 * H };

    // the life layer: a 2-arm spiral of dust specks, a handful of rose
    // sparks riding the arms, and four blue souls, all deterministic
    const life = { specks: [], sparks: [] , souls: [] };
    let idx = 0;
    for (let arm = 0; arm < 2; arm++) {
      for (let i = 0; i < 18; i++) {
        life.specks.push({
          arm, i,
          size: 0.003 + 0.003 * hash(idx * 3 + 701),
          alt: (idx % 3 === 0),
          hb: hash(idx * 3 + 700),
        });
        idx++;
      }
    }
    let sIdx = 0;
    for (let arm = 0; arm < 2; arm++) {
      for (let i = 0; i < 18; i += 4) {
        life.sparks.push({
          arm, i,
          ox: (hash(sIdx * 5 + 800) - 0.5) * 0.03,
          oy: (hash(sIdx * 5 + 801) - 0.5) * 0.03,
          hb: hash(sIdx * 5 + 802),
          order: sIdx,
        });
        sIdx++;
      }
    }
    for (let j = 0; j < 4; j++) {
      life.souls.push({
        angle: hash(j * 7 + 900) * Math.PI * 2,
        radFrac: 0.6 * hash(j * 7 + 901),
        hb: hash(j * 7 + 902),
      });
    }

    // outside blue: the four survivors plus more specks (mostly round them), and
    // red bits that peel off the star toward the nearest of those blues
    const blues = [];
    if (window.GenSoup) {
      GenSoup.finalBlues(W, H).forEach((b) => blues.push({ x: b.x, y: b.y, r: b.r, t0: 0 }));
    }
    const nb0 = blues.length, NS = 30;
    const outside = (x, y) => x > 0.02 * W && x < 0.98 * W && y > 0.03 * H && y < 0.97 * H &&
      Math.hypot(x - C.x, y - C.y) > R * 1.2 && Math.hypot(x - P.x, y - P.y) > 0.05 * m;
    for (let k = 0, g = 0; k < NS && g < 400; g++) {
      let x, y;
      if (nb0 && hash(g * 5 + 1100) < 0.75) {
        const a = blues[Math.floor(hash(g * 5 + 1101) * nb0)];
        const ang = hash(g * 5 + 1102) * Math.PI * 2, d = m * (0.03 + 0.07 * hash(g * 5 + 1103));
        x = a.x + Math.cos(ang) * d; y = a.y + Math.sin(ang) * d;
      } else {
        x = W * (0.03 + 0.94 * hash(g * 5 + 1104)); y = H * (0.05 + 0.9 * hash(g * 5 + 1105));
      }
      if (!outside(x, y)) continue;
      blues.push({ x, y, r: m * (0.005 + 0.005 * hash(g * 5 + 1106)), t0: 3.4 + 3.6 * k / NS });
      k++;
    }
    // targets: blues on the right of the circle, already showing when the bits arrive
    // the middle-right blue group (not the corner): top up to 9 specks there, 6 get eaten
    const inBox = (b) => b.x > 0.72 * W && b.x < 0.77 * W && b.y > 0.40 * H && b.y < 0.52 * H;
    let grp = blues.filter((b) => inBox(b) && b.t0 <= 6.4);
    for (let g = 0; grp.length < 9 && g < 120; g++) {
      const x = W * (0.72 + 0.05 * hash(g * 5 + 1300)), y = H * (0.40 + 0.12 * hash(g * 5 + 1301));
      if (grp.some((o) => Math.hypot(o.x - x, o.y - y) < 0.03 * m)) continue;
      const nb = { x, y, r: m * (0.006 + 0.005 * hash(g * 5 + 1302)), t0: 3.4 + 2.5 * hash(g * 5 + 1303) };
      blues.push(nb); grp.push(nb);
    }
    const right = grp.map((b, i) => ({ b, h: hash(i * 7 + 1210) })).sort((a, b) => a.h - b.h).slice(0, 6).map((o) => o.b);
    const wp = { x: C.x + 0.2 * R, y: C.y - R * 1.75 };
    const NB = 72, bits = [];
    for (let j = 0; right.length && j < NB; j++) {
      const f = j / NB, tg = right[j % right.length];
      const ang = hash(j * 3 + 1201) * Math.PI * 2, d = tg.r * (0.05 + 0.5 * hash(j * 3 + 1202));
      const tx = tg.x + Math.cos(ang) * d, ty = tg.y + Math.sin(ang) * d;
      const t0 = 3.7 + 1.5 * f;
      bits.push({
        tx, ty, cx: 2 * wp.x - (P.x + tx) / 2, cy: 2 * wp.y - (P.y + ty) / 2,
        t0, dur: 6.5 + 0.9 * f - t0,
        ph: hash(j * 3 + 1204) * 6.28, wa: m * (0.008 + 0.014 * hash(j * 3 + 1205)),
      });
    }

    const E = window.GenEye ? GenEye.pool(W, H) : P;   // where the eye's star sits when the circle opens
    geo = { m, C, R, P, E, pileTop, ringBot, pmid, ringPt, mid, life, blues, bits };
  }

  function drawOutsideBlue(ctx, geo, t) {
    if (!window.GenSoup) return;
    geo.blues.forEach((b, i) => {
      if (t < b.t0 || b.t0 === 0) return;
      // r50b step 4: from S 9.5 the outside blue thins and shrinks (the story decides)
      const k = window.GenRootStory ? GenRootStory.blueScale(t, i) : 1;
      if (k <= 0) return;
      GenSoup.shaded(ctx, b.x, b.y, b.r * k, GenSoup.PAL.blueLit, GenSoup.PAL.blue, geo.m);
    });
  }

  // red bits peel off the star and wander slowly to the blue, never into the circle
  function drawRedMigrate(ctx, geo, t) {
    const tq = Math.floor(t / 0.1) * 0.1, P = geo.P, C = geo.C, lim = geo.R * 1.12;
    ctx.fillStyle = "#b8525a";
    // travel at the r4 size, shrink while landing so each clump settles about 2x its speck
    const szA = geo.m * 0.019, szB = geo.m * 0.008;
    for (const b of geo.bits) {
      if (tq < b.t0) continue;
      const u = clamp((tq - b.t0) / b.dur, 0, 1), e = u * u * (3 - 2 * u);
      const w = Math.sin(u * Math.PI) * Math.sin(u * 5 + b.ph) * b.wa;
      const q = 1 - e;
      let x = q * q * P.x + 2 * q * e * b.cx + e * e * b.tx + w * 0.7;
      let y = q * q * P.y + 2 * q * e * b.cy + e * e * b.ty + w;
      const dx = x - C.x, dy = y - C.y, d = Math.hypot(dx, dy);
      if (d < lim) { x = C.x + dx / d * lim; y = C.y + dy / d * lim; }
      const sz = szA + (szB - szA) * clamp((u - 0.7) / 0.3, 0, 1);
      const s = sz * (0.6 + 0.6 * b.ph / 6.28), k = b.ph;
      ctx.beginPath();
      for (let v = 0; v < 6; v++) {
        const an = v * 1.047 + k, rr = s * (0.65 + 0.35 * Math.sin(k * 3 + v * 2.1));
        ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr);
      }
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawRing(ctx, geo, steps, m) {
    if (steps <= 0) return;
    ctx.strokeStyle = "#9a8f8c";
    ctx.lineWidth = Math.max(2, 0.012 * m);
    const seg = Math.PI * 2 / 8;
    for (let i = 0; i < steps; i++) {
      const a0 = Math.PI / 2 + i * seg;
      const a1 = a0 + seg;
      ctx.beginPath();
      ctx.arc(geo.C.x, geo.C.y, geo.R, a0, a1);
      ctx.stroke();
    }
  }

  function drawRimHighlight(ctx, geo, m) {
    ctx.strokeStyle = "#c4bab6";
    ctx.lineWidth = Math.max(2, 0.012 * m);
    ctx.beginPath();
    ctx.arc(geo.C.x, geo.C.y, geo.R, Math.PI, 1.5 * Math.PI);
    ctx.stroke();
  }

  function drawGreyThread(ctx, geo, t, m) {
    if (t < 0.2) return;
    const u = clamp((t - 0.2) / 1.8, 0, 1);
    const uq = Math.floor(u * 8) / 8;
    if (uq <= 0) return;
    ctx.strokeStyle = "#9a8f8c";
    ctx.lineWidth = Math.max(2, 0.005 * m);
    ctx.beginPath();
    ctx.moveTo(geo.pileTop.x, geo.pileTop.y);
    const cx = lerp(geo.pileTop.x, geo.pmid.x, uq);
    const cy = lerp(geo.pileTop.y, geo.pmid.y, uq);
    const ex = lerp(geo.pileTop.x, geo.ringBot.x, uq);
    const ey = lerp(geo.pileTop.y, geo.ringBot.y, uq);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
    ctx.stroke();
  }

  function drawRoseThread(ctx, geo, t, m) {
    // the red is no longer tied to the circle: no line; the star grows through the beat
    // r53: grows to about 2x (cap 2.0; r52b capped 3.2); the S 6.0 growth is spread over 6.0, 6.25, 6.5
    // r52 fix A: the ONE star (the eye's, which no longer draws its own here) opens at the eye's spot and size,
    // hops to P in three held steps (S 1.0, 1.25, 1.5), then grows from the eye's size with no drop; rays held still (t 99)
    const ts = window.GenRootStory ? GenRootStory.warp(t) : t;   // r70a: the growth ramp runs on the story's clock, the bumps on their own (starBump)
    const sc = Math.min(2.0, 1 + 0.6 * clamp((Math.floor(ts / 0.25) * 0.25 - 3.4) / 4.0, 0, 1) + (window.GenRootStory ? GenRootStory.starBump(t) : 0));
    const tab = ts < 5.5 ? 0.012 : ts < 6.0 ? 0.02 : ts < 6.25 ? 0.0235 : ts < 6.5 ? 0.029 : 0.034;
    const hop = t < 1.0 ? 0 : t < 1.25 ? 1 / 3 : t < 1.5 ? 2 / 3 : 1;
    const x = lerp(geo.E.x, geo.P.x, hop), y = lerp(geo.E.y, geo.P.y, hop);
    if (window.GenEye) {
      GenEye.drawPowerPoint(ctx, x, y, m * sc, 99, Math.max(0.034 / sc, tab));
    } else {
      ctx.fillStyle = "#b8525a";
      ctx.beginPath();
      ctx.arc(x, y, 0.012 * m, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawLifeLayer(ctx, geo, C, R, lt, m) {
    const q = Math.floor(lt / 0.2);
    const rot = Math.floor(lt / 0.4) * 0.12;

    for (const sp of geo.life.specks) {
      if (q < sp.i / 2) continue;
      if (Math.floor((lt + sp.hb * 3) / 0.6) % 5 === 0) continue;
      const r_i = R * (0.12 + 0.78 * sp.i / 17);
      const angle = sp.arm * Math.PI + 2.2 * (r_i / R) + rot;
      const x = C.x + Math.cos(angle) * r_i;
      const y = C.y + Math.sin(angle) * r_i;
      const size = m * sp.size;
      ctx.fillStyle = sp.alt ? "#9a8f8c" : "#6f6664";
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const sk of geo.life.sparks) {
      if (q < 6 + sk.order) continue;
      if (Math.floor((lt + sk.hb * 3) / 0.7) % 4 === 0) continue;
      const r_i = R * (0.12 + 0.78 * sk.i / 17);
      const angle = sk.arm * Math.PI + 2.2 * (r_i / R) + rot;
      const x = C.x + Math.cos(angle) * r_i + sk.ox * R;
      const y = C.y + Math.sin(angle) * r_i + sk.oy * R;
      const size = m * 0.004;
      ctx.fillStyle = "#b8525a";
      ctx.fillRect(x - size, y - size, size * 2, size * 2);
    }

    for (let k = 0; k < geo.life.souls.length; k++) {
      const so = geo.life.souls[k];
      if (q < 12 + k) continue;
      if (Math.floor((lt + so.hb * 3) / 0.8) % 6 === 0) continue;
      const rad = so.radFrac * R;
      const x = C.x + Math.cos(so.angle) * rad;
      const y = C.y + Math.sin(so.angle) * rad;
      const size = m * 0.004;
      ctx.fillStyle = "#5b8fd6";
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawUniverse(ctx, W, H, t, Cover, Rover) {
    if (!W || !H) return;
    const key = W + "x" + H;
    if (key !== geoKey) { geoKey = key; build(W, H); }
    if (!geo) return;
    const C = Cover || geo.C;
    // r52b: the floor grows out from the centre in three held steps (S 3.0 0.4 R, 3.25 0.75 R, 3.5 full), flat discs
    const R = (Rover || geo.R) * (Cover || t >= 3.5 ? 1 : t >= 3.25 ? 0.75 : 0.4);

    ctx.fillStyle = "#5a4c4e";
    ctx.beginPath();
    ctx.arc(C.x, C.y, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(C.x, C.y, R, 0, Math.PI * 2);
    ctx.clip();
    if (!flatDisc) {
      ctx.fillStyle = "#6e5e60";
      ctx.fillRect(C.x - R, C.y - R, 0.64 * R, 2 * R);
    }
    ctx.restore();
  }

  function draw(ctx, W, H, t, reduced) {
    if (!W || !H) return;
    if (reduced) t = 40.5;
    if (t < 0) t = 0;
    if (t > 40.5) t = 40.5;   // r70a: the story's real length (story 22)

    const key = W + "x" + H;
    if (key !== geoKey) { geoKey = key; build(W, H); }
    if (!geo) return;

    const tw = window.GenRootStory ? GenRootStory.warp(t) : t;   // r70a: the old ones' dress clock runs on the story's clock
    const arcCount = t >= 2.0 ? clamp(Math.floor((t - 2.0) / 0.15) + 1, 0, 8) : 0;

    if (window.GenEye) { try { GenEye.setPileCut(arcCount); GenEye.setPileTaken(window.GenRootStory ? GenRootStory.taken(t) : 0); } catch (e) { /* skip cut */ } }
    if (window.GenRoles) {
      try { GenRoles.draw(ctx, W, H, 99, reduced, tw >= 11 ? tw - 11 : -1, t); if (window.GenRootMass) GenRootMass.draw(ctx, W, H, t, reduced); }
      catch (e) { /* skip backdrop */ }
      finally {
        if (window.GenEye) { try { GenEye.setPileCut(0); GenEye.setPileTaken(0); } catch (e) { /* skip cut */ } }
      }
    } else if (window.GenEye) {
      try { GenEye.setPileCut(0); GenEye.setPileTaken(0); } catch (e) { /* skip cut */ }
    }

    if (t >= 3.0) {
      drawUniverse(ctx, W, H, t);
    }

    drawRing(ctx, geo, arcCount, geo.m);

    if (t >= 4.4) {
      drawRimHighlight(ctx, geo, geo.m);
    }

    drawGreyThread(ctx, geo, t, geo.m);
    drawOutsideBlue(ctx, geo, t);
    drawRoseThread(ctx, geo, t, geo.m);
    if (window.GenRootStory && t >= 3.0) GenRootStory.draw(ctx, W, H, t, geo, reduced);
  }

  // the chains scene sets this while its camera is inside the disc: one flat floor tone, no lit band
  let flatDisc = false;
  return { draw, drawUniverse, setFlat: (v) => { flatDisc = !!v; } };
})();

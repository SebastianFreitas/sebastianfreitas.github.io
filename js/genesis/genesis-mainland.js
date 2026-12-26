/* genesis-mainland.js — the mainland: the ridge bands, the surface cache
   every figure stands on, the red spires rooted in the ground, the city
   with roofs and lamps, rising to towers after the war, and the nest pit.
   Screen-space painters fed by the saga state S
   (rise/scar/corrupt/civAmt/nestAmt...). */
window.GenMain = (function () {
  const G = window.Gen;
  const { clamp, mix, hash1, mulberry, ridge, smooth } = Util;
  const { litShade, offsetShade, merlons, poly, circle } = Paint;
  const { fillRidge, gridXs, mixHex, flatGlow, mainHeight, mainBandHeight, mainDome } = GenPaint;
  const { MAIN_U, MAIN_HALF, CITY_U, NEST_U, DECK, MAIN_BANDS, sx } = G;

  /* ---- the height field: the dome shape plus broad war-rubble mounds on
     the east half (scar-driven, never retreats) instead of the old jagged
     sawtooth eastJag, which this replaces entirely ---- */
  function rubble(wu, scar) {
    const east = clamp((wu - MAIN_U + 0.06) / MAIN_HALF, 0, 1);
    return scar * Math.pow(east, 0.8) * (0.025 + 0.045 * ridge(wu * 4.3 + 17.1)) * mainDome(wu);
  }
  function heightAt(wu, scar) {
    return mainHeight(wu, 0) + rubble(wu, scar);
  }
  function surfYAt(wu, rise, scar) {
    return mix(G.H + 28, G.H * DECK - heightAt(wu, scar) * G.H, rise);
  }

  /* ---- the screen-space cache: the near band's polyline, the same one
     the ground was actually painted with, so anything standing on it
     (spires, towers, the nest) samples the real drawn surface ---- */
  const SURF = { x0: 0, step: 5, n: 0, ys: new Float32Array(1024), rise: 0, scar: 0 };

  function surfY(px) {
    if (SURF.n < 2) return surfYAt((px - G.W * 0.5) / G.W + G.cam, SURF.rise, SURF.scar);
    const i = clamp((px - SURF.x0) / SURF.step, 0, SURF.n - 1);
    const i0 = Math.floor(i);
    const i1 = Math.min(SURF.n - 1, i0 + 1);
    const f = i - i0;
    return SURF.ys[i0] + (SURF.ys[i1] - SURF.ys[i0]) * f;
  }
  function surfSlope(px) {
    return (surfY(px + 6) - surfY(px - 6)) / 12;
  }

  /* ---- the spire roster: corruption's thorns, 40 of them, seeded once ---- */
  const SPIRES = (function () {
    const r = mulberry(9006);
    const list = [];
    for (let i = 0; i < 40; i++) {
      const u = 0.08 + r() * 0.82;
      const w = 0.010 + r() * 0.024;
      const h = 0.12 + r() * 0.34;
      const born = mix(0.52, 0.02, u / 0.9) + r() * 0.18;
      const lean = (r() - 0.5) * 0.08;
      const teeth = 5 + Math.floor(r() * 4);
      const ph = r() * 6.28;
      const barb = r() < 0.6;
      list.push({ u, w, h, born, lean, teeth, ph, barb });
    }
    return list;
  })();

  /* ---- drain: spires near the nest lose their thorns from the top as
     their pieces fly off into the newborn Hound ---- */
  function spirePull(sp, S) {
    if (!S || !(S.drain > 0)) return 0;
    const d = Math.abs(MAIN_U + sp.u * MAIN_HALF - S.nestU) / 0.24;
    if (d >= 1) return 0;
    return smooth(clamp((S.drain - 0.4 * d) / 0.6, 0, 1));
  }

  /* growth front (S.spikeFront, optional): a spire rises in 0.35 s once passed, 12 % over, then settles;
     its wave spires rise at their own `up` and sink in 0.4 s from `down` */
  function frontRise(sp, S) {
    const f = S.spikeFront;
    if (!f) return 1;
    const wave = sp.up !== undefined;
    const q = (wave ? f.t - sp.up : f.age(MAIN_U + sp.u * MAIN_HALF - f.u0)) / 0.35;
    if (q <= 0) return 0;
    const r = q < 0.7 ? 1.12 * smooth(q / 0.7) : mix(1.12, 1, smooth(clamp((q - 0.7) / 0.3, 0, 1)));
    return wave ? r * (1 - smooth(clamp((f.t - sp.down) / 0.4, 0, 1))) : r;
  }

  /* per-spire geometry, shared with whatever draws the flying pieces;
     callers must call this after drawMainland has run in the same frame,
     since it reads the surfY() cache drawMainland fills */
  function spireGeom(k, S) {
    const corrupt = S && S.spikeFront ? S.spikeFront.full : (S && S.corrupt) || 0;
    if (corrupt <= 0.06) return null;
    /* k past the roster is the front's wave, full size whatever the corruption */
    const sp = k < SPIRES.length ? SPIRES[k] : S.spikeFront.wave[k - SPIRES.length];
    const wave = sp.up !== undefined;
    if (sp.born > corrupt) return null;
    const grow = wave ? 1 : clamp((corrupt - sp.born) / 0.22, 0, 1);
    const x = sx(MAIN_U + sp.u * MAIN_HALF);
    const tw = sp.w * G.H * mix(0.7, 1, grow);
    const th0 = sp.h * G.H * (wave ? 1 : grow * mix(0.55, 1.15, corrupt) * (0.85 + 0.15 * Math.sin(G.t * 1.3 + sp.ph)));
    const ln = sp.lean * G.H * grow;
    const pulled = spirePull(sp, S);
    const front = frontRise(sp, S);
    if (front <= 0) return null;
    const th = th0 * (1 - pulled) * front;
    const rootY = surfY(x) + 2;
    const topY = rootY - 0.10 * tw;
    const lit = hash1(k * 7) < 0.4 ? "#4a070b" : "#6e0a10";
    return { sp, x, grow, tw: tw * Math.min(1, front), ln: ln * front, th0, th, pulled, rootY, topY, lit };
  }

  /* ---- the city roster: three bands far to near, one mulberry(9008) draw ---- */
  const CITY = (function () {
    const r = mulberry(9008);
    function band(n, hMin, hMax, wMin, wMax, isNear) {
      const list = [];
      for (let i = 0; i < n; i++) {
        const u = -0.88 + r() * 1.76;
        const w = wMin + r() * (wMax - wMin);
        const h = hMin + r() * (hMax - hMin);
        const born = u < 0 ? 0.02 + 0.48 * r() : 0.60 + 0.38 * r();
        const rr = r();
        const roof = rr < 0.25 ? 0 : rr < 0.60 ? 1 : rr < 0.85 ? 2 : 3;
        const lamp = isNear && i % 5 === 0;
        const wseed = Math.floor(r() * 1e6);
        list.push({ u, w, h, born, roof, lamp, wseed });
      }
      return list;
    }
    /* the warlocks' district: [u, w, h, born, roof]; born past every civAmt before `return` */
    const district = (rows) => rows.map(([u, w, h, born, roof], i) =>
      ({ u, w, h, born, roof, lamp: false, wseed: 417000 + 7919 * i + Math.round(1000 * w), added: true }));
    return {
      far:  band(90, 0.10, 0.28, 22, 54, false),
      mid:  band(60, 0.08, 0.24, 29, 64, false).concat(district([
        [-0.735, 34, 0.09, 0.66, 1], [-0.648, 40, 0.08, 0.70, 0], [-0.588, 30, 0.14, 0.62, 1],
        [-0.262, 36, 0.13, 0.64, 1], [-0.196, 32, 0.11, 0.72, 2], [-0.128, 38, 0.10, 0.68, 1],
      ])),
      near: band(40, 0.07, 0.20, 35, 80, true).concat(district([
        [-0.566, 46, 0.09, 0.64, 0], [-0.532, 36, 0.09, 0.70, 1], [-0.497, 42, 0.07, 0.62, 1],
        [-0.473, 34, 0.06, 0.74, 1], [-0.386, 36, 0.06, 0.72, 1], [-0.360, 44, 0.08, 0.60, 1],
        [-0.327, 35, 0.09, 0.68, 0], [-0.295, 48, 0.09, 0.66, 1], [-0.718, 38, 0.06, 0.70, 1],
        [-0.157, 40, 0.07, 0.66, 1],
      ])),
    };
  })();
  const CITY_BANDS = [
    { list: CITY.far,  lit: "#1f282d", shade: "#141a1e", alpha: 0.55, win: false, wall: false, tower: 0.35 },
    { list: CITY.mid,  lit: "#222c32", shade: "#161d21", alpha: 0.78, win: true,  wall: false, tower: 0.50 },
    { list: CITY.near, lit: "#26323a", shade: "#182025", alpha: 1,    win: true,  wall: true,  tower: 0.55 },
  ];

  function drawMainland(ctx, S) {
    const rise = (S && S.mainRise) || 0;
    if (rise < 0.02) return;
    const scar = (S && S.scar) || 0;
    const corrupt = (S && S.corrupt) || 0;
    const deckY = G.H * DECK;
    const bottom = G.H + 80;
    const step = 5;
    /* the land shears down and away past the rim instead of stopping dead;
       this is the furthest that tail still reaches back into frame */
    const tail = 0.16 * G.W + (G.H + 160 - deckY) / 1.1;
    const xL = sx(MAIN_U - MAIN_HALF);
    const xR = sx(MAIN_U + MAIN_HALF);
    if (xR < -tail || xL > G.W + tail) return;
    const left = -60;
    const right = G.W + 60;

    const rimY = (wu, shear, out, seed) => {
      const d = Math.max(0, Math.abs(wu - MAIN_U) - MAIN_HALF - (out || 0));
      const broken = 1 + (ridge(wu * 26, seed || 7703) - 0.5) * 0.55
                       + (ridge(wu * 62, (seed || 7703) + 11) - 0.5) * 0.22;
      return deckY + d * G.W * (shear || 2.2) * broken;
    };

    const cu = corrupt * 0.7;
    for (const b of MAIN_BANDS) {
      const pts = [];
      for (const [px, wu] of gridXs(left, right, step)) {
        const dome = mainDome(wu);
        const y = dome > 0.002
          ? deckY - mainBandHeight(wu, b) * G.H
          : rimY(wu, 2.9, 0, 7703) + 8;
        if (y > G.H + 120) continue;
        pts.push([px, mix(G.H + 24, y, rise)]);
      }
      if (pts.length < 3) continue;
      ctx.globalAlpha = rise;
      fillRidge(ctx, pts, bottom, mixHex(b.lit, "#2e171a", cu * 0.6), mixHex(b.shade, "#1c0e0e", cu * 0.6));
      ctx.globalAlpha = 1;
    }

    /* the near range: everything stands on this one, so its polyline
       (after the rise blend) is what gets cached for surfY() below */
    const top = [];
    for (const [px, wu] of gridXs(left, right, step)) {
      const dome = mainDome(wu);
      const y = dome > 0.002 ? deckY - heightAt(wu, scar) * G.H : rimY(wu, 2.9, 0, 7703);
      if (y > G.H + 120) continue;
      top.push([px, mix(G.H + 28, y, rise)]);
    }
    if (top.length < 3) return;

    ctx.globalAlpha = rise;
    fillRidge(ctx, top, bottom, mixHex("#1a222a", "#3a1a1e", cu), mixHex("#10161b", "#24100f", cu));
    ctx.globalAlpha = 1;

    if (top.length > SURF.ys.length) SURF.ys = new Float32Array(top.length);
    SURF.x0 = top[0][0];
    SURF.step = top[1][0] - top[0][0];
    SURF.n = top.length;
    for (let i = 0; i < top.length; i++) SURF.ys[i] = top[i][1];
    SURF.rise = rise;
    SURF.scar = scar;

    if (corrupt > 0.06 || (S && S.spikeFront)) {   /* spireGeom gates each one */
      ctx.globalAlpha = rise * 0.95;
      const count = SPIRES.length + (S && S.spikeFront ? S.spikeFront.wave.length : 0);
      for (let k = 0; k < count; k++) {
        const g = spireGeom(k, S);
        if (!g) continue;
        const { sp, x, grow, tw, ln, th, topY, pulled, lit: litCol } = g;

        /* root: sample the ground with the polyline it was actually drawn
           with, not the height field, so nothing floats or buries itself;
           this stays put even as the thorn above it is drained away */
        const xs0 = x - 0.75 * tw, xs1 = x - 0.35 * tw, xs2 = x, xs3 = x + 0.35 * tw, xs4 = x + 0.75 * tw;
        const ys0 = surfY(xs0) + 2, ys1 = surfY(xs1) + 2, ys2 = surfY(xs2) + 2, ys3 = surfY(xs3) + 2, ys4 = surfY(xs4) + 2;
        const mh = smooth(clamp(grow / 0.55, 0, 1));   /* the mound rises with its young spire */
        const rootPts = [
          [xs0, ys0 + 10 * mh], [xs0, ys0],
          [xs1, ys1 - 0.06 * tw * mh], [xs2, ys2 - 0.10 * tw * mh], [xs3, ys3 - 0.06 * tw * mh],
          [xs4, ys4], [xs4, ys4 + 10 * mh],
        ];
        litShade(ctx, () => poly(ctx, rootPts), x - 0.3 * tw, "#4a070b", "#2a0407");

        if (pulled >= 0.999) continue;

        /* thorn: a spine that leans, edges serrated with a per-tooth hash;
           left half and right half are filled as two separate polygons so
           the shade split follows the lean instead of a straight cut */
        const n = sp.teeth;
        const spine = [], leftEdge = [], rightEdge = [];
        for (let i = 0; i <= n; i++) {
          const q = i / n;
          const sy = topY - th * q;
          const sxp = x + ln * q;
          const edge = tw * 0.5 * Math.pow(1 - q, 0.62);
          const sign = i % 2 === 0 ? 1 : -1;
          const tooth = (hash1(k * 31 + i) - 0.5) * 0.25 * tw * sign;
          spine.push([sxp, sy]);
          leftEdge.push([sxp - edge + tooth, sy]);
          rightEdge.push([sxp + edge + tooth, sy]);
        }
        const leftPoly = leftEdge.slice();
        for (let i = n - 1; i >= 0; i--) leftPoly.push(spine[i]);
        const rightPoly = spine.slice();
        for (let i = n - 1; i >= 0; i--) rightPoly.push(rightEdge[i]);

        poly(ctx, leftPoly); ctx.fillStyle = litCol; ctx.fill();
        poly(ctx, rightPoly); ctx.fillStyle = "#2a0407"; ctx.fill();

        if (sp.barb) {
          for (const q of [0.45, 0.7]) {
            const sy = topY - th * q;
            const sxp = x + ln * q;
            const baseA = [sxp, sy - 0.125 * tw];
            const baseB = [sxp, sy + 0.125 * tw];
            const tip = [sxp - 0.5 * tw * Math.cos(Math.PI / 6), sy - 0.5 * tw * Math.sin(Math.PI / 6)];
            poly(ctx, [baseA, baseB, tip]);
            ctx.fillStyle = litCol;
            ctx.fill();
          }
        }
      }
      ctx.globalAlpha = 1;
    }
  }

  /* the warlocks' own buildings, the bridge's painters: u as the roster's, h = base to `top`
     in G.H, t0 = seconds into `return` it starts going up, dur = how long it takes (dawn goes
     up tier by tier, see shownShare). lit, shade: what the buildings
     round it take; glass, share: that colour in their windows; clear: the part of its
     front with no house; row: the hill row whose ground it stands on; depth: the CITY_BANDS index it is drawn just before. Listed back
     to front */
  const LANDMARKS = [
    { name: "gore",   u: -0.69, h: 0.19, t0: 4.6, dur: 1.3, depth: -1, row: 2, tint: 0.5,   /* up on the hill */
      lit: "#40363a", shade: "#261d21", glass: "#9a3a30", share: 0.5 },
    { name: "dawn",   u: -0.40, h: 0.30, t0: 3.2, depth: -1, row: 1, tint: 0.3,   /* halfway up, the city climbing on above it */
      lit: "#5c332b", shade: "#3a211e", glass: "#f5d06b", share: 0.9 },
    { name: "accord", u: -0.28, h: 0.17, t0: 4.2, dur: 1.2, depth: 2, tint: 0.45,   /* white stone: dimmed more */
      lit: "#626a70", shade: "#3e464d", glass: "#f3ead6", share: 1, clear: 0.5 },
  ];
  /* before `return` the near houses stay low on these spans, [u, half width in G.H] */
  const OLD_FEET = [[-0.74, 15 * 0.42 / 58], [-0.45, 12 * 0.46 / 60], [-0.17, 15 * 0.40 / 54]];
  const landArt = (lm) => (window.GenLandmarks && window.GenLandmarks[lm.name]) || (window.LandArt && window.LandArt[lm.name]);
  const landSprites = new Map();

  /* painted and tinted once per size and dpr; keeps its alpha for the window test */
  function landSprite(lm, art, u, dpr) {
    const key = u.toFixed(4) + "@" + dpr;
    let s = landSprites.get(lm.name);
    if (s && s.key === key) return s;
    const [x0, y0, x1, y1] = art.box;
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.ceil((x1 - x0) * u * dpr));
    c.height = Math.max(1, Math.ceil((y1 - y0) * u * dpr));
    const g = c.getContext("2d", { willReadFrequently: true });
    g.setTransform(u * dpr, 0, 0, u * dpr, -x0 * u * dpr, -y0 * u * dpr);
    art.paint(g, 1 / u);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-atop";
    g.globalAlpha = lm.tint;
    g.fillStyle = "#1b2833";
    g.fillRect(0, 0, c.width, c.height);
    s = { key, canvas: c, data: g.getImageData(0, 0, c.width, c.height).data };
    landSprites.set(lm.name, s);
    return s;
  }

  /* this frame's landmarks on screen: span, and base at the lowest ground under them, a little sunk
     (depth -1: the ground of its hill row) */
  let places = [];
  const placeLandmarks = () => LANDMARKS.flatMap((lm) => {
    const art = landArt(lm);
    if (!art) return [];
    const u = lm.h * G.H / art.top;
    const x = sx(MAIN_U + lm.u * MAIN_HALF);
    const left = x + art.box[0] * u, right = x + art.box[2] * u;
    let y = -Infinity;
    for (let i = 0; i <= 12; i++) {
      const px = mix(left, right, i / 12);
      const up = lm.depth < 0 && window.GenHill ? GenHill.lift(lm.u + (px - x) / (sx(MAIN_U + MAIN_HALF) - sx(MAIN_U)), lm.row) * G.H : 0;
      y = Math.max(y, surfY(px) - up);
    }
    return [{ lm, art, u, x, y: y + 4, left, right }];
  });

  /* keeps a landmark above the ground line, where its neighbours' walls end */
  function clipToLand(ctx, left, right) {
    const pad = right - left;
    ctx.beginPath();
    ctx.moveTo(left - pad, -G.H);
    for (let x = left - pad; x < right + pad; x += 6) ctx.lineTo(x, surfY(x) + 6);
    ctx.lineTo(right + pad, surfY(right + pad) + 6);
    ctx.lineTo(right + pad, -G.H);
    ctx.closePath();
    ctx.clip();
  }

  /* the share of a landmark's height standing at tau, counted from its top: it comes up out of
     the ground. dawn goes keep first, then its three tiers */
  function shownShare(lm, art, tau) {
    if (tau == null) return 1;
    if (lm.name !== "dawn") return riseEase(clamp((tau - lm.t0) / lm.dur, 0, 1));
    const f = (y) => (y - art.box[1]) / (art.box[3] - art.box[1]);
    const e = (a, b) => riseEase(clamp((tau - a) / (b - a), 0, 1));
    const [y3, y2, y1] = art.rise || [art.box[1], art.box[1], art.box[1]];   // no tiers: all of it with the last
    return f(y3) * e(3.2, 4.1) + (f(y2) - f(y3)) * e(4.4, 5.1) + (f(y1) - f(y2)) * e(4.9, 5.6) + (1 - f(y1)) * e(5.4, 6.2);
  }

  /* draws what has gone up so far of one depth, its bottom edge in place, and returns it for the window test */
  function drawLandmarks(ctx, S, a, depth) {
    const marks = [], tau = S.cityTau;
    if (tau == null && G.beat <= G.idxOf("return")) return marks;
    const dpr = ctx.canvas.width / G.W;
    for (const { lm, art, u, x, y, left: lmLeft, right: lmRight } of places) {
      if (lm.depth !== depth) continue;
      const L = shownShare(lm, art, tau);
      if (L <= 0) continue;
      const [x0, y0] = art.box;
      const sprite = landSprite(lm, art, u, dpr);
      const { width, height } = sprite.canvas;
      const shown = L < 1 ? Math.ceil(height * L) : height;
      const left = x + x0 * u, top = y + y0 * u + (height - shown) / dpr;
      ctx.save();
      clipToLand(ctx, lmLeft, lmRight);
      ctx.globalAlpha = a;
      ctx.drawImage(sprite.canvas, 0, 0, width, shown, left, top, width / dpr, shown / dpr);
      /* accord's live is its beam, which washes over the scene: left out. The others' fade in once whole */
      const lit = tau == null ? 1 : clamp((tau - (lm.name === "dawn" ? 6.2 : lm.t0 + lm.dur)) / 0.4, 0, 1);
      if (lit > 0 && art.live && lm.name !== "accord") {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(u, u);
        ctx.globalAlpha = a * lit;
        art.live(ctx, 1 / u, G.t, a * lit);
        ctx.restore();
      }
      ctx.restore();
      marks.push({ left, top, shown, dpr, width, data: sprite.data });
    }
    return marks;
  }

  /* whether a screen point is on a landmark's standing masonry */
  const onLandmark = (marks, x, y) => marks.some((m) => {
    const px = Math.floor((x - m.left) * m.dpr), py = Math.floor((y - m.top) * m.dpr);
    return px >= 0 && px < m.width && py >= 0 && py < m.shown && m.data[4 * (py * m.width + px) + 3] > 127;
  });

  /* one building's geometry at this frame; towers are the buildings that
     rise into skyscrapers as S.modern climbs, each on its own delay */
  function cityGeom(tw, band, amt, modern, final) {
    const grow = clamp((amt - tw.born) / 0.20, 0, 1);
    const x = sx(MAIN_U + tw.u * MAIN_HALF);
    const hScale = G.H / 900;
    /* its height in the old city, as `return` finds it */
    const was = tw.h * G.H * clamp((0.55 - tw.born) / 0.20, 0, 1) * mix(0.38, 1.08, 0.55);
    /* before `return`: a near building on a landmark's ground stays low */
    const inFront = !final && band.wall && OLD_FEET.some(([u, half]) =>
      Math.abs(x - sx(MAIN_U + u * MAIN_HALF)) < tw.w * hScale / 2 + half * G.H);
    /* `final`, the grown city: composed round dawn */
    const dawn = final ? places.find((p) => p.lm.name === "dawn") : undefined;
    const fronts = final && band.wall
      ? places.filter((p) => p.lm.depth >= 0 && x + tw.w * hScale / 2 > p.left && x - tw.w * hScale / 2 < p.right) : [];
    const front = fronts[0];
    const off = dawn ? Math.abs(x - dawn.x) : 0;
    const isTower = !inFront && !front && !tw.added && hash1(tw.wseed + 77) < band.tower;
    const kb = isTower ? smooth(clamp((modern - 0.55 * hash1(tw.wseed + 91)) / 0.45, 0, 1)) : 0;
    const w = tw.w * hScale * mix(1, 0.82, kb);
    const hOld = tw.h * G.H * grow * mix(0.38, 1.08, amt);
    const hTower = (0.24 + 0.16 * hash1(tw.wseed + 5)) * G.H;
    let h = mix(hOld, hTower, kb);
    if (inFront) h = Math.min(h, Math.max(was, 0.08 * G.H));
    let yl = surfY(x - w / 2) + 6;
    let yr = surfY(x + w / 2) + 6;
    const ground = Math.min(yl, yr);
    let kind = tw.roof, mast = 0.07 * G.H, gone = false;
    if (front) {
      const low = (0.030 + 0.020 * hash1(tw.wseed + 131)) * G.H;
      if (kind > 1) kind = hash1(tw.wseed + 137) < 0.5 ? 1 : 0;
      /* the clear middle: accord's hall */
      gone = fronts.some((p) => {
        const clear = (p.lm.clear || 0) * (p.right - p.left) / 2;
        return clear > 0 && Math.abs(x - p.x) < clear + 0.58 * w;
      });
      h = low;
      h = gone ? 0 : h * grow;
    } else if (dawn) {
      /* the one envelope over the whole grown city, roof and mast included */
      const d = Math.max(0, dawn.left - x, x - dawn.right);
      const env = mix(0.085, 0.09, smooth(clamp(d / (900 * G.H / 1080), 0, 1))) * G.H;
      let limit = Math.min(env, ground - (dawn.y - env)) * (0.6 + 0.4 * hash1(tw.wseed + 141));
      if (kb > 0.5) {
        mast = Math.min(mast, 0.2 * limit);
        h = Math.min(h, (limit - mast) / 1.06);
      } else {
        if (kind === 3 && 1.6 * w > 0.5 * limit) kind = 1;
        const cap = Math.max(limit - [0.06, 0.45, 0.42, 1.6][kind] * w, 0.02 * G.H);
        h = Math.min(h, cap);
      }
      /* nothing shrinks while going up: an old house over the envelope keeps its height,
         except below dawn's hill, where the front stays low */
      h = Math.max(h, Math.min(was, mix(0.10, 0.22, smooth(clamp(d / (0.25 * G.H), 0, 1))) * G.H), 0.02 * G.H * grow);
    }
    const yt = ground - h;
    const noLamp = gone || (!!dawn && off < 100 * G.H / 1080);
    /* under dawn's span, or in front of a landmark: when it starts up */
    const under = dawn && x >= dawn.left && x <= dawn.right ? dawn : front;
    return { x, w, h, yl, yr, yt, grow, kb, kind, mast, gone, noLamp, before: under && under.lm.t0 };
  }

  /* the colours a building takes and how strongly, by its distance in G.H to a landmark's
     edge: dawn's full to 0.12, gone by 0.40; the others' full to 0.02, gone by 0.18, and
     over dawn's only where full. Wobbled per building so the edge is ragged and a few grey
     ones stand inside */
  function quarter(tw, band, x) {
    const wobble = 0.12 * (hash1(tw.wseed + 151) - 0.5) + (hash1(tw.wseed + 163) < 0.1 ? 0.4 : 0);
    let main = null, mainHue = 0, other = null, otherHue = 0;
    for (const p of places) {
      const isMain = p.lm.name === "dawn";
      const full = isMain ? 0.12 : 0.02, none = isMain ? 0.40 : 0.18;
      const s = clamp((none - Math.max(0, p.left - x, x - p.right) / G.H - wobble) / (none - full), 0, 1);
      if (isMain) { if (s > 0) { main = p.lm; mainHue = s; } }
      else if (s > otherHue) { other = p.lm; otherHue = s; }
    }
    /* right at dawn's foot every house is its district's */
    const dawn = places.find((p) => p.lm.name === "dawn");
    if (dawn && x > dawn.left && x < dawn.right) return { tint: dawn.lm, hue: band.win ? 1 : 1 / 3 };
    const takeOther = other && (otherHue >= 1 || !main);
    return { tint: takeOther ? other : main, hue: (takeOther ? otherHue : mainHue) * (band.win ? 1 : 1 / 3) };
  }

  /* seconds into `return` when the front from the old city's east edge reaches u */
  const frontAt = (u) => u <= 0 ? mix(1.5, 4.6, -u / 0.88) : mix(2.6, 4.6, u / 0.88);
  /* a building's rise over 0..1: a short soft start (the first quarter), then a cubic ease-out */
  const riseEase = (k) => {
    const r = 0.25;
    return 1 - Math.pow(1 - (k < r ? k * k / (2 * r) : k - r / 2) / (1 - r / 2), 3);
  };
  /* seconds into `return` when the hill's front, from Mordrial's building, reaches u on a row */
  const uc = LANDMARKS.find((lm) => lm.name === "dawn").u;
  const hillAt = (u, row) => 1.9 + 2.0 * Math.abs(u - uc) + 0.25 * (row - 1);

  /* one building as this frame draws it, or null before it exists. With
     S.cityTau (seconds into `return`, null elsewhere) it goes from its geometry at the
     start of the beat to the one at the end on its own clock, in stages */
  function cityBuilding(tw, band, S, lampA) {
    const tau = S.cityTau;
    const roof = (g) => (g.kb < 0.5 ? 1 - 2 * g.kb : 0) * smooth(clamp(g.grow / 0.26, 0, 1));
    const crown = (g) => g.kb > 0.5 ? 2 * g.kb - 1 : 0;
    const panes = (g, alpha, maxH, soft) => ({ x: g.x, w: g.w, y: g.yt + 0.12 * g.w, alpha, maxH, soft });
    if (tau == null) {
      if (tw.born >= S.civAmt) return null;
      const after = G.beat > G.idxOf("return");
      const g = cityGeom(tw, band, S.civAmt, S.modern || 0, after);
      if (after) Object.assign(g, quarter(tw, band, g.x));
      const fine = after ? smooth(clamp(g.grow, 0, 1)) : 0;
      return Object.assign(g, { fine, alpha: mix(band.alpha, 1, fine), rs: g.gone ? 0 : roof(g), cs: crown(g), ant: 1, light: 1, lampA: g.noLamp ? 0 : lampA,
        win: panes(g, g.gone ? 0 : g.grow, Infinity) });
    }
    const u = tw.u;
    const g0 = cityGeom(tw, band, 0.55, 0), g1 = cityGeom(tw, band, 1, 0.75, true);
    let T = frontAt(u) + 0.5 * hash1(tw.wseed + 33);
    /* a house taller than it ends is down before the landmark behind it rises past */
    if (g1.before !== undefined && g0.h > g1.h) T = Math.min(T, g1.before - 0.6);
    const p = clamp((tau - T) / 1.7, 0, 1);
    if (p === 0 && g0.grow === 0) return null;
    const step = (from, to) => clamp((p - from) / (to - from), 0, 1);
    const q = riseEase(step(0.08, 0.60));
    const h = mix(g0.h, g1.h, q), w = mix(g0.w, g1.w, q);
    const yl = g1.yl, yr = g1.yr;
    const g = { x: g1.x, w, h, yl, yr, yt: Math.min(yl, yr) - h, grow: g1.grow, kb: mix(g0.kb, g1.kb, q) };
    Object.assign(g, quarter(tw, band, g.x));
    g.hue *= q;
    g.kind = p < 0.60 ? g0.kind : g1.kind;
    g.mast = g1.mast;
    g.gone = g1.gone && h < 1;
    g.rs = p < 0.60 ? roof(g0) * (1 - step(0, 0.12)) : g1.gone ? 0 : roof(g1) * step(0.60, 0.78);
    g.cs = crown(g1) * step(0.60, 0.78);
    g.ant = step(0.78, 0.92);
    g.light = step(0.92, 1);
    g.fine = step(0.60, 1);
    g.alpha = mix(band.alpha, 1, g.fine);
    g.lampA = g1.noLamp ? 0 : g.light;
    /* the lit height runs `soft` past the top, so a row fades in over about 0.12 s and all are full at p = 1 */
    const soft = 0.186 * h;
    g.win = p < 0.55
      ? panes(g0, g0.grow * (1 - step(0, 0.12)), Infinity)
      : panes(g1, g1.gone ? 0 : g1.grow, p < 1 ? step(0.55, 1) * (h + soft) : Infinity, soft);
    return g;
  }

  const dusk = (c, u) => mixHex(c, "#0d1114", u);

  /* each window of a building's grid as it stands, lit or not; `up` is how far a rising row has faded in */
  function eachPane(tw, band, g, visit) {
    const { yl, yt } = g, { x, w, y, maxH, soft } = g.win;
    const hScale = G.H / 900;
    const rowStep = 11 * hScale, colStep = 9 * hScale;
    const yBot = yl - 10, ground = yt + g.h;
    const xL2 = x - w / 2 + 4, xR2 = x + w / 2 - 4;
    /* the grown city: half the houses have taller panes */
    const tall = hash1(tw.wseed + 201) < 0.5 ? g.fine : 0;
    const pw = mix(2.2, 2.6 * G.H / 1080, tall), ph = mix(3, 5 * G.H / 1080, tall);
    let row = 0;
    for (let wy = y; wy <= yBot; wy += rowStep, row++) {
      if (maxH !== Infinity && (wy < yt || ground - wy >= maxH)) continue;
      const up = maxH === Infinity ? 1 : Math.min(1, (maxH - (ground - wy)) / soft);
      let col = 0;
      for (let wx = xL2; wx <= xR2; wx += colStep, col++) {
        if (band === CITY_BANDS[1] && onLandmark(cityNow.marks, wx + 1.1, wy + 1.5)) continue;
        visit(wx, wy, pw, ph, tw.wseed + row * 17 + col * 3, up);
      }
    }
  }

  /* the grown city's details over wall and roof: flat, lit from the left, fading in with `fine` */
  function drawFront(ctx, tw, band, g, c) {
    const { x, w, h, yl, yr, yt, rs, kind, fine } = g;
    const s = G.H / 1080, left = x - w / 2, pick = (n) => hash1(tw.wseed + n);
    const side = (px, lit, shade) => px < c.xSplit ? lit : shade;
    const strip = (y, out, tall, lit, shade) => litShade(ctx,
      () => poly(ctx, [[left - out, y], [left - out, y + tall], [left + w + out, y + tall], [left + w + out, y]]),
      c.xSplit, lit, shade);
    const base = Math.min(yl, yr) - 5;
    ctx.globalAlpha = c.a * fine;

    if (g.win.alpha > 0 && band.win) {
      eachPane(tw, band, g, (wx, wy, pw, ph, key, up) => {
        if (hash1(key) < 0.30 || wy < yt + 4 * s) return;
        ctx.globalAlpha = c.a * fine * g.win.alpha * up;
        ctx.fillStyle = side(wx, dusk(c.litC, 0.45), dusk(c.shadeC, 0.45));
        ctx.fillRect(wx, wy, pw, ph);
      });
      ctx.globalAlpha = c.a * fine;
    }

    if (rs > 0.01) {
      /* eave shadow, over the seam between wall and roof, then the cornice */
      strip(yt - s, 0, 3 * s, dusk(c.roofLit, 0.3), dusk(c.roofShade, 0.3));
      strip(yt + 2 * s, 1.5 * s, 2 * s, c.litC, c.shadeC);
      strip(yt + 4 * s, 0, 1.5 * s, dusk(c.litC, 0.35), dusk(c.shadeC, 0.35));

      if ((kind === 1 && pick(221) < 0.75) || (kind === 0 && pick(221) < 0.35)) {
        const first = pick(223) < 0.5 ? -1 : 1;
        for (const dir of pick(227) < 0.4 ? [first, -first] : [first]) {
          const cx = x + dir * 0.27 * w, cw = Math.max(2.5 * s, 0.11 * w);
          const foot = kind === 1 ? yt - 0.45 * w * rs * (1 - 0.27 / 0.58) + s : yt - 0.06 * w * rs;
          const top = foot - (kind === 1 ? 0.15 : 0.18) * w * rs;
          ctx.fillStyle = side(cx, c.roofLit, c.roofShade);
          ctx.fillRect(cx - cw / 2, top, cw, foot - top);
          ctx.fillStyle = side(cx, c.litC, c.shadeC);
          ctx.fillRect(cx - cw / 2 - 0.5 * s, top, cw + s, 1.5 * s);
        }
      }
    }

    if (h > 1.5 * w && h > 40 * s) {
      const y = yt + h * (0.45 + 0.2 * pick(229));
      strip(y, s, 1.5 * s, c.litC, c.shadeC);
      strip(y + 1.5 * s, 0, 1.5 * s, dusk(c.litC, 0.3), dusk(c.shadeC, 0.3));
    }

    if (h > 22 * s) {
      const arches = w > 18 * s && pick(233) < 0.4 ? 3 : 1;
      const aw = arches > 1 ? 0.16 * w : Math.max(3.5 * s, 0.15 * w);
      const tall = (arches > 1 ? 8 : 10) * s;
      const at = arches > 1 ? x : x + (pick(239) - 0.5) * 0.5 * w;
      for (let i = 0; i < arches; i++) {
        const cx = at + (i - (arches - 1) / 2) * 1.6 * aw;
        ctx.fillStyle = side(cx, dusk(c.litC, 0.55), dusk(c.shadeC, 0.55));
        ctx.beginPath();
        ctx.moveTo(cx - aw / 2, base);
        ctx.arc(cx, base - tall + aw / 2, aw / 2, Math.PI, Math.PI * 2);
        ctx.lineTo(cx + aw / 2, base);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.globalAlpha = c.a;
  }

  /* walls, roof or crown of one building; `a` is the city's own alpha */
  function drawShell(ctx, tw, band, g, a) {
    const { x, w, h, yl, yr, yt, kb, rs, cs, ant, light } = g;
    const hScale = G.H / 900;
    const xSplit = x - 0.15 * w;
    let litC = mixHex(band.lit, "#4a6070", 0.45 * kb);
    let shadeC = mixHex(band.shade, "#26323c", 0.45 * kb);
    if (g.tint) {
      litC = mixHex(litC, g.tint.lit, g.hue);
      shadeC = mixHex(shadeC, g.tint.shade, g.hue);
    }
    if (g.gone) return yt;
    /* opaque, in the colour it showed over the hill (mid) or the sky (far); */
    const { fine } = g;
    if (g.alpha > band.alpha) {
      const back = band === CITY_BANDS[0] ? "#0d1114" : "#232c33";
      litC = mixHex(back, litC, band.alpha / g.alpha);
      shadeC = mixHex(back, shadeC, band.alpha / g.alpha);
    }

    litShade(ctx, () => poly(ctx, [[x - w / 2, yl], [x - w / 2, yt], [x + w / 2, yt], [x + w / 2, yr]]),
      xSplit, litC, shadeC);

    const tone = (0.28 + 0.16 * hash1(tw.wseed + 211)) * fine;
    const roofLit = dusk(litC, tone), roofShade = dusk(shadeC, tone);
    let roofTop = yt;
    if (rs > 0.01) {
      if (g.kind === 1) {
        roofTop = yt - 0.45 * w * rs;
        litShade(ctx, () => poly(ctx, [[x - w / 2 - 0.08 * w, yt], [x, roofTop], [x + w / 2 + 0.08 * w, yt]]),
          xSplit, roofLit, roofShade);
      } else if (g.kind === 2) {
        const rx = 0.5 * w, ry = 0.42 * w * rs;
        roofTop = yt - ry;
        litShade(ctx, () => { ctx.beginPath(); ctx.ellipse(x, yt, rx, ry, 0, Math.PI, Math.PI * 2); ctx.closePath(); },
          xSplit, roofLit, roofShade);
      } else if (g.kind === 3) {
        roofTop = yt - 1.6 * w * rs;
        litShade(ctx, () => poly(ctx, [[x - 0.25 * w, yt], [x, roofTop], [x + 0.25 * w, yt]]),
          xSplit, roofLit, roofShade);
      } else {
        roofTop = yt - 0.06 * w * rs;
        litShade(ctx, () => poly(ctx, [[x - 0.55 * w, yt], [x - 0.55 * w, roofTop], [x + 0.55 * w, roofTop], [x + 0.55 * w, yt]]),
          xSplit, roofLit, roofShade);
      }
    }
    if (fine > 0) drawFront(ctx, tw, band, g, { xSplit, litC, shadeC, roofLit, roofShade, a: a * g.alpha });

    if (cs > 0) {
      const cbH = 0.06 * h * cs;
      const cbW = 0.62 * w;
      const setbackTop = yt - cbH;
      litShade(ctx, () => poly(ctx, [[x - cbW / 2, yt], [x - cbW / 2, setbackTop], [x + cbW / 2, setbackTop], [x + cbW / 2, yt]]),
        xSplit, litC, shadeC);
      const antW = Math.max(1, 1.5 * hScale);
      const antTop = setbackTop - g.mast * cs * ant;
      ctx.fillStyle = shadeC;
      ctx.fillRect(x - antW / 2, antTop, antW, setbackTop - antTop);
      roofTop = antTop;
      if (band.win && light) {
        ctx.globalAlpha = a * (g.alpha || band.alpha) * cs * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(G.t * 3 + tw.wseed))) * light;
        circle(ctx, x, roofTop, 1.8 * hScale, "#ff4a3a");
        ctx.globalAlpha = a * (g.alpha || band.alpha);
      }
    }
    return roofTop;
  }

  function drawPanes(ctx, tw, band, g, winBoost) {
    const { kb } = g, { alpha } = g.win;
    if (alpha <= 0) return;
    eachPane(tw, band, g, (wx, wy, pw, ph, hkey, up) => {
      if (hash1(hkey) >= 0.30) return;
      const warm = hash1(hkey + 401) < mix(0.78, 0.35, kb);
      const flicker = 0.75 + 0.25 * Math.sin(G.t * 2.1 + tw.wseed);
      ctx.globalAlpha = flicker * band.alpha * alpha * winBoost * up;
      const own = g.tint && hash1(hkey + 907) < g.hue && hash1(hkey + 811) < g.tint.share;
      ctx.fillStyle = own ? g.tint.glass : warm ? "#f5d06b" : "#8fb0b8";
      ctx.fillRect(wx, wy, pw, ph);
    });
  }

  /* walls, roof or crown, lamp and its glow: both passes draw a building with this */
  function drawBuilding(ctx, tw, band, g, a, within = (draw) => draw()) {
    ctx.globalAlpha = a * (g.alpha || band.alpha);
    g.top = drawShell(ctx, tw, band, g, a);
    if (tw.lamp && g.lampA > 0) {
      ctx.globalAlpha = g.lampA;
      circle(ctx, g.x, g.top, 2.5, "#f5d06b");
      ctx.globalAlpha = 1;
      within(() => flatGlow(ctx, g.x, g.top, 22 * G.H / 900, "245,208,107", 0.7 * g.lampA));
      ctx.globalAlpha = a * band.alpha;
    }
  }

  /* this frame's buildings per band, for both passes and drawCityFront */
  let cityNow = null;
  function drawCity(ctx, S) {
    const amt = (S && S.civAmt) || 0;
    if (amt < 0.01) return;
    places = placeLandmarks();
    const rise = (S && S.mainRise) || 0;
    const ret = (S && S.ret) || 0;
    const lock = (S && S.lock) || 0;
    const modern = (S && S.modern) || 0;
    const vis = clamp(amt * 3, 0, 1);
    const winBoost = mix(0.35, 1, Math.max(ret, lock * 0.4));
    const lampA = clamp((ret - 0.25) / 0.3, 0, 1);

    cityNow = { a: vis * rise, winBoost, bands: [], marks: [] };

    /* the hill of the grown city, furthest row first, gore and dawn standing between rows 2 and 1;
       each row goes up 0.35 s after the one in front. It stands before the far band, whose
       old houses it buries as it rises */
    const grown = S.cityTau != null || G.beat > G.idxOf("return");
    const drawHill = () => {
      for (let row = 3; row >= 1; row--) {
        if (row === 1) drawLandmarks(ctx, S, vis * rise, -1);
        if (!window.GenHill) continue;
        ctx.save();
        const since = (u) => S.cityTau - hillAt(u, row);
        const d0 = S.cityTau == null ? 0 : (S.cityTau - 1.9 - 0.25 * (row - 1)) / 2.0;
        GenHill.drawRow(ctx, S, row, {
          a: vis * rise,
          H: G.H,
          x: (u) => sx(MAIN_U + u * MAIN_HALF),
          y: (u) => surfYAt(MAIN_U + u * MAIN_HALF, SURF.rise, SURF.scar),
          ground: (u) => S.cityTau == null ? 1 : smooth(clamp(since(u) / 0.9, 0, 1)),
          big: (u, seed) => S.cityTau == null ? 1 :
            riseEase(clamp((since(u) - 0.65 - 0.2 * hash1(seed + 33)) / 0.75, 0, 1)),
          house: (u, seed) => S.cityTau == null ? 1 :
            riseEase(clamp((since(u) - 0.75 - 0.3 * hash1(seed + 33)) / 0.55, 0, 1)),
          tree: (u, seed) => S.cityTau == null ? 1 :
            smooth(clamp((since(u) - 0.9 - 0.3 * hash1(seed + 33)) / 0.4, 0, 1)),
          zone: S.cityTau == null ? null : { uc, started: d0, done: d0 - 0.8 },
        });
        ctx.restore();
      }
    };

    /* pass 1: walls and roofs for all three bands, far to near; the city
       wall rampart is drawn in the near band's turn, before its towers */
    for (const band of CITY_BANDS) {
      const depth = CITY_BANDS.indexOf(band);
      if (grown && depth === 1) drawHill();
      const marks = drawLandmarks(ctx, S, vis * rise, depth);
      if (band.wall) cityNow.marks = marks;
      ctx.globalAlpha = vis * rise * band.alpha;

      if (band.wall) {
        const wallH = 0.045 * G.H * amt * (1 - modern);
        if (wallH >= 1) {
          const spans = grown ? places.filter((p) => p.lm.depth >= 0) : [];
          const xWallL = sx(CITY_U - 0.30);
          const xWallR = sx(CITY_U + 0.30);
          const rampart = (rh) => {
            for (let x0 = xWallL; x0 < xWallR; x0 += 40) {
              const x1 = Math.min(x0 + 40, xWallR);
              const g0 = surfY(x0), g1 = surfY(x1);
              const xSplit = x0 + 0.35 * (x1 - x0);
              litShade(ctx, () => poly(ctx, [[x0, g0], [x0, g0 - rh], [x1, g1 - rh], [x1, g1]]),
                xSplit, band.lit, band.shade);
            }
            const wallTop = surfY((xWallL + xWallR) * 0.5) - rh;
            merlons(ctx, xWallL, xWallR, wallTop, 8, Math.min(6, rh), 6, band.lit, band.shade, xWallL + 0.35 * (xWallR - xWallL));
          };
          /* outside every landmark's span */
          ctx.save();
          for (const p of spans) {
            ctx.beginPath();
            ctx.rect(-G.W, -G.H, 3 * G.W, 3 * G.H);
            ctx.rect(p.left, -G.H, p.right - p.left, 3 * G.H);
            ctx.clip("evenodd");
          }
          rampart(wallH);
          ctx.restore();
          /* inside one it sinks, down as the landmark starts up */
          for (const p of spans) {
            const rh = S.cityTau == null ? 0 : wallH * (1 - smooth(clamp((S.cityTau - (p.lm.t0 - 0.7)) / 0.7, 0, 1)));
            if (rh < 1) continue;
            ctx.save();
            ctx.beginPath();
            ctx.rect(p.left, -G.H, p.right - p.left, 3 * G.H);
            ctx.clip();
            rampart(rh);
            ctx.restore();
          }
        }
      }

      const list = [];
      cityNow.bands.push(list);
      for (const tw of band.list) {
        const g = cityBuilding(tw, band, S, lampA);
        if (!g) continue;
        list.push({ tw, band, g });
        drawBuilding(ctx, tw, band, g, vis * rise);
      }
    }

    /* pass 2: lit windows, mid and near bands only */
    for (const list of cityNow.bands) {
      for (const { tw, band, g } of list) if (band.win) drawPanes(ctx, tw, band, g, winBoost);
    }
    ctx.globalAlpha = 1;
  }

  /* the outline drawShell gives a roof, added to the current path */
  function roofPath(ctx, { x, w, yt, rs, kind }) {
    if (rs <= 0.01) return;
    if (kind === 2) {
      ctx.moveTo(x - 0.5 * w, yt);
      ctx.ellipse(x, yt, 0.5 * w, 0.42 * w * rs, 0, Math.PI, Math.PI * 2);
    } else if (kind === 1 || kind === 3) {
      const r = kind === 1 ? 0.58 * w : 0.25 * w;
      ctx.moveTo(x - r, yt);
      ctx.lineTo(x, yt - (kind === 1 ? 0.45 : 1.6) * w * rs);
      ctx.lineTo(x + r, yt);
    } else ctx.rect(x - 0.55 * w, yt - 0.06 * w * rs, 1.1 * w, 0.06 * w * rs);
    ctx.closePath();
  }

  /* `return`: the near buildings over a figure's box are
     drawn again after the figures, so these walk behind them */
  function drawCityFront(ctx, S, boxes, troops) {
    if (S.cityTau == null || !cityNow) return;
    const over = cityNow.bands[2].filter(({ g }) => !g.gone && boxes.some((b) =>
      g.x + g.w / 2 > b[0] && g.x - g.w / 2 < b[2] && g.yt - 1.6 * g.w < b[3] && Math.max(g.yl, g.yr) > b[1]));
    if (!over.length) return;
    /* redraw only inside those buildings' boxes, but every near building that reaches in, in pass 1's order;
       a crown's box stops at the crown, so its antenna stays as pass 1 drew it, under its glow */
    const clips = over.map(({ g }) => [Math.floor(g.x - 0.6 * g.w), Math.floor(g.cs > 0 ? g.yt - 0.06 * g.h * g.cs : g.top - 4),
      Math.ceil(g.x + 0.6 * g.w), Math.ceil(Math.max(g.yl, g.yr) + 1)]);
    const x0 = Math.min(...clips.map((c) => c[0])), y0 = Math.min(...clips.map((c) => c[1]));
    const x1 = Math.max(...clips.map((c) => c[2])), y1 = Math.max(...clips.map((c) => c[3]));
    const glow = 22 * G.H / 900;
    const list = cityNow.bands[2].filter(({ tw, g }) => {
      const rx = Math.max(0.6 * g.w, tw.lamp ? glow : 0), ry = tw.lamp ? glow : 4;
      return g.x + rx > x0 && g.x - rx < x1 && g.top - ry < y1 && Math.max(g.yl, g.yr) + 1 > y0;
    });
    ctx.save();
    ctx.beginPath();
    for (const [a, b, c, d] of clips) ctx.rect(a, b, c - a, d - b);
    ctx.clip();
    /* a glow, a mid-band window or a soldier goes back only on walls and roofs redrawn here (the first n), never twice on open sky or on a figure */
    const onWalls = (n, draw) => {
      ctx.save();
      ctx.beginPath();
      for (const { g } of list.slice(0, n)) {
        if (g.gone) continue;
        ctx.rect(g.x - g.w / 2, g.yt, g.w, Math.max(g.yl, g.yr) - g.yt);
        roofPath(ctx, g);
        if (g.cs > 0) ctx.rect(g.x - 0.31 * g.w, g.yt - 0.06 * g.h * g.cs, 0.62 * g.w, 0.06 * g.h * g.cs);
      }
      ctx.clip();
      draw();
      ctx.restore();
    };
    list.forEach(({ tw, band, g }, i) => drawBuilding(ctx, tw, band, g, cityNow.a, (draw) => onWalls(i + 1, draw)));
    onWalls(list.length, () => {
      for (const { tw, band, g } of cityNow.bands[1]) {
        if (g.x + g.w / 2 > x0 && g.x - g.w / 2 < x1) drawPanes(ctx, tw, band, g, cityNow.winBoost);
      }
    });
    for (const { tw, band, g } of list) drawPanes(ctx, tw, band, g, cityNow.winBoost);
    ctx.globalAlpha = 1;
    onWalls(list.length, troops);
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawNestPit(ctx, S) {
    const n = (S && S.nestAmt) || 0;
    if (n < 0.01) return;
    const x = sx(NEST_U);
    const y = surfY(x) + 4;
    const R = Math.min(G.W, G.H) * 0.06 * n;
    const slope = surfSlope(x);
    const tilt = 0.5 * Math.atan(slope);

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);

    flatGlow(ctx, 0.1 * R, 0, 1.3 * R, "200,36,40", 0.45 * n * (0.8 + 0.2 * Math.sin(G.t * 2.2)));

    ctx.fillStyle = `rgba(50,6,8,${0.7 * n})`;
    ctx.beginPath(); ctx.ellipse(0, 0, 2.1 * R, 0.42 * R, 0, 0, 6.283); ctx.fill();

    const hx = 0.2 * R, hy = 0.04 * R;
    ctx.fillStyle = `rgba(8,0,1,${0.97 * n})`;
    ctx.beginPath(); ctx.ellipse(hx, hy, 1.4 * R, 0.28 * R, 0, 0, 6.283); ctx.fill();

    offsetShade(ctx, () => { ctx.beginPath(); ctx.ellipse(hx, hy, 1.4 * R, 0.28 * R, 0, 0, 6.283); ctx.closePath(); },
      0, -0.12 * R, `rgba(120,14,20,${0.8 * n})`, `rgba(8,0,1,${0.97 * n})`);

    ctx.strokeStyle = `rgba(140,16,22,${0.5 * n})`;
    ctx.lineWidth = 1.2;
    ctx.lineCap = "round";
    for (let k = 0; k < 5; k++) {
      const sign = k % 2 === 0 ? 1 : -1;
      const mag = 0.5 + 0.12 * k;
      const len = R * (1.1 + 0.45 * Math.sin(G.t * 1.8 + k));
      for (const ang of [Math.PI + sign * mag, sign * mag]) {
        const dx = Math.cos(ang), dy = Math.sin(ang) * 0.3;
        const rx0 = 2.1 * R * Math.cos(ang), ry0 = 0.42 * R * Math.sin(ang);
        ctx.beginPath();
        ctx.moveTo(rx0, ry0);
        ctx.quadraticCurveTo(rx0 + dx * len * 0.45, ry0 + dy * len * 0.45, rx0 + dx * len, ry0 + dy * len);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  return { heightAt, surfYAt, surfY, surfSlope, drawMainland, drawCity, drawCityFront, drawNestPit, SPIRES, spireGeom, frontRise };
})();

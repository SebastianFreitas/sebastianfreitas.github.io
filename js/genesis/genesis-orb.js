/* genesis-orb.js — cutscene painters: the rip, key lights, trails, the
   orb, rings, beams and names; second half of GenVoid */
(function () {
  const G = window.Gen;
  const { smooth, clamp, mix } = Util;
  const { ROOT_U, BURY_U, YELLOW_KEYS, RED_KEYS, ORB_STYLE, NAME_DELAY, NAME_FADE,
          linear, sx } = G;
  const { flatGlow, flatSphere, rexSurfY } = GenPaint;

  function drawRip(ctx, flesh, amt) {
    if (!flesh || amt < 0.02) return;
    const { cx, cy, rx, ry } = flesh;
    const x0 = cx - rx * 0.92;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = `rgba(255,230,190,${0.85 * amt})`;
    ctx.lineWidth = 1.4 + amt * 2.2;
    ctx.beginPath();
    const steps = 14;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = x0 + Math.sin(u * 18 + G.t * 9) * (2 + amt * 5) + u * rx * 0.08;
      const y = cy - ry * 0.72 + u * ry * 1.44;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  function keyAt(keys, u) {
    if (u <= keys[0].t) return { x: keys[0].x, y: keys[0].y };
    for (let i = 1; i < keys.length; i++) {
      if (u <= keys[i].t) {
        const a = keys[i - 1], b = keys[i];
        const span = Math.max(0.0001, b.t - a.t);
        const k = (u - a.t) / span;
        const s = span < 0.055 ? Math.pow(k, 0.38) : smooth(k);
        return { x: mix(a.x, b.x, s), y: mix(a.y, b.y, s) };
      }
    }
    const last = keys[keys.length - 1];
    return { x: last.x, y: last.y };
  }

  function lightsAt(uBirth, uFight, uLand, flesh) {
    const exitX = flesh ? flesh.cx - flesh.rx * 0.92 : sx(ROOT_U) - Math.min(G.W, G.H) * 0.28;
    const exitY = flesh ? flesh.cy + flesh.ry * 0.04 : G.H * 0.5;
    const west = flesh ? flesh.cx - flesh.rx - Math.min(G.W, G.H) * 0.12 : exitX;
    const arenaX = west - Math.min(G.W, G.H) * 0.34;
    const arenaY = G.H * 0.40;
    const span = Math.min(G.W, G.H);
    const emerge = clamp(uBirth * 1.35, 0, 1);
    const yK = keyAt(YELLOW_KEYS, uFight);
    const rK = keyAt(RED_KEYS, uFight);
    let yx = mix(exitX, arenaX + yK.x * span * 0.44, emerge);
    let yy = mix(exitY, arenaY + yK.y * span * 0.32, emerge);
    let rx = mix(exitX, arenaX + rK.x * span * 0.44, emerge);
    let ry = mix(exitY, arenaY + rK.y * span * 0.32, emerge);
    yx = Math.min(yx, west);
    rx = Math.min(rx, west);

    /* Rex's last act: he closes his whole body around Obrokxus, and
       the two of them go down together into what becomes the ground */
    const wrap = smooth(clamp((uFight - 0.80) / 0.10, 0, 1));
    const landLin = linear("land");
    const dropP = clamp((uFight - 0.88) / 0.12, 0, 1) * 0.35 + clamp(landLin / 0.45, 0, 1) * 0.65;
    const bx = sx(BURY_U);
    const by = rexSurfY(BURY_U) + G.H * 0.10;
    rx = mix(rx, bx, smooth(dropP));
    ry = mix(ry, by, dropP * dropP);
    yx = mix(yx, rx, wrap);
    yy = mix(yy, ry, wrap);
    const bury = smooth(clamp((landLin - 0.30) / 0.30, 0, 1));

    return {
      yx, yy, rx, ry,
      yAmt: emerge * (1 - wrap * 0.35) * (1 - bury),
      rAmt: emerge * (1 - bury * 0.6),
      originX: rx,
      originY: ry,
      die: dropP, wrap, bury, recede: 0,
    };
  }

  function pushTrail(list, x, y) {
    if (!G.tick60) return;
    list.push({ x, y });
    if (list.length > 16) list.shift();
  }

  function drawTrail(ctx, list, rgb, amt, dark) {
    if (amt < 0.02 || list.length < 2) return;
    ctx.save();
    if (!dark) ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    for (let i = 1; i < list.length; i++) {
      const u = i / list.length;
      ctx.strokeStyle = `rgba(${rgb},${(dark ? 0.42 : 0.55) * u * amt})`;
      ctx.lineWidth = mix(1.2, dark ? 5.5 : 7, u);
      ctx.beginPath();
      ctx.moveTo(list[i - 1].x, list[i - 1].y);
      ctx.lineTo(list[i].x, list[i].y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawOrb(ctx, x, y, amt, kind, scale) {
    if (amt < 0.02) return;
    const s = scale == null ? 1 : scale;
    const big = kind === "obrokxus" || kind === "hound";
    const R = Math.min(G.W, G.H) * (kind === "hound" ? 0.055 : big ? 0.072 : 0.048) * s * (0.7 + amt * 0.5);
    ctx.save();
    if (kind === "rex") {
      ctx.globalCompositeOperation = "source-over";
      flatGlow(ctx, x, y, R * 2.2, ORB_STYLE.rex.glow, amt);
      flatSphere(ctx, x, y, R * 0.62, ORB_STYLE.rex.lit, ORB_STYLE.rex.shade, ORB_STYLE.rex.core, amt);
    } else if (kind === "almur") {
      ctx.globalCompositeOperation = "source-over";
      flatGlow(ctx, x, y, R * 2.2, ORB_STYLE.almur.glow, amt);
      flatSphere(ctx, x, y, R * 0.62, ORB_STYLE.almur.lit, ORB_STYLE.almur.shade, ORB_STYLE.almur.core, amt);
    } else if (kind === "maelu") {
      ctx.globalCompositeOperation = "source-over";
      flatGlow(ctx, x, y, R * 2.2, ORB_STYLE.maelu.glow, amt);
      flatSphere(ctx, x, y, R * 0.62, ORB_STYLE.maelu.lit, ORB_STYLE.maelu.shade, ORB_STYLE.maelu.core, amt);
    } else if (kind === "ixu") {
      const a = amt;
      ctx.globalCompositeOperation = "source-over";
      flatGlow(ctx, x, y, R * 2.2, ORB_STYLE.ixu.glow, a);
      flatSphere(ctx, x, y, R * 0.62, ORB_STYLE.ixu.lit, ORB_STYLE.ixu.shade, ORB_STYLE.ixu.core, a);
    } else if (kind === "orochronus") {
      const a = amt;
      ctx.globalCompositeOperation = "source-over";
      flatGlow(ctx, x, y, R * 2.2, ORB_STYLE.orochronus.glow, a);
      flatSphere(ctx, x, y, R * 0.62, ORB_STYLE.orochronus.lit, ORB_STYLE.orochronus.shade, ORB_STYLE.orochronus.core, a);
      ctx.strokeStyle = `rgba(226,232,244,${0.55 * a})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(x, y, R * 1.15, 0, 6.283); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(G.t * 2.4) * R, y + Math.sin(G.t * 2.4) * R);
      ctx.stroke();
    } else if (kind === "ulden") {
      const a = amt;
      ctx.globalCompositeOperation = "source-over";
      flatGlow(ctx, x, y, R * 2.2, ORB_STYLE.ulden.glow, a);
      flatSphere(ctx, x, y, R * 0.62, ORB_STYLE.ulden.lit, ORB_STYLE.ulden.shade, ORB_STYLE.ulden.core, a);
      ctx.fillStyle = `rgba(214,232,255,${0.8 * a})`;
      for (let k = 0; k < 3; k++) {
        const ang = G.t * 1.6 + k * 2.094;
        ctx.beginPath();
        ctx.arc(x + Math.cos(ang) * R * 1.3, y + Math.sin(ang) * R * 1.3, 1.6, 0, 6.283);
        ctx.fill();
      }
    } else if (kind === "mordrial") {
      flatGlow(ctx, x, y, R * 2.4, "190,30,36", amt);
      ctx.fillStyle = `rgba(18,8,12,${0.94 * amt})`;
      ctx.beginPath(); ctx.arc(x, y, R * 0.7, 0, 6.283); ctx.fill();
      ctx.save();
      ctx.beginPath(); ctx.arc(x, y, R * 0.7, 0, 6.283); ctx.clip();
      ctx.fillStyle = `rgba(200,32,40,${0.78 * amt})`;
      ctx.fillRect(x - R, y - R, R, R * 2);
      ctx.fillStyle = `rgba(240,238,232,${0.78 * amt})`;
      ctx.fillRect(x, y - R, R, R * 2);
      ctx.restore();
      ctx.fillStyle = `rgba(255,250,245,${0.8 * amt})`;
      ctx.beginPath(); ctx.arc(x, y, R * 0.16, 0, 6.283); ctx.fill();
    } else if (kind === "cadmus") {
      ctx.globalCompositeOperation = "source-over";
      flatGlow(ctx, x, y, R * 2.2, ORB_STYLE.cadmus.glow, amt);
      flatSphere(ctx, x, y, R * 0.62, ORB_STYLE.cadmus.lit, ORB_STYLE.cadmus.shade, ORB_STYLE.cadmus.core, amt);
    } else if (kind === "aelius") {
      ctx.globalCompositeOperation = "source-over";
      flatGlow(ctx, x, y, R * 2.2, ORB_STYLE.aelius.glow, amt);
      flatSphere(ctx, x, y, R * 0.62, ORB_STYLE.aelius.lit, ORB_STYLE.aelius.shade, ORB_STYLE.aelius.core, amt);
    } else if (kind === "velindra") {
      ctx.globalCompositeOperation = "source-over";
      flatGlow(ctx, x, y, R * 2.2, ORB_STYLE.velindra.glow, amt);
      flatSphere(ctx, x, y, R * 0.62, ORB_STYLE.velindra.lit, ORB_STYLE.velindra.shade, ORB_STYLE.velindra.core, amt);
    } else if (kind === "hound") {
      flatGlow(ctx, x, y, R * 1.9, "110,10,16", amt);
      ctx.fillStyle = `rgba(16,2,4,${0.96 * amt})`;
      ctx.beginPath();
      ctx.ellipse(x, y, R * 0.85, R * 0.62, Math.sin(G.t * 1.3) * 0.12, 0, 6.283);
      ctx.fill();
      ctx.strokeStyle = `rgba(220,30,36,${0.85 * amt})`;
      ctx.lineWidth = 1.4;
      ctx.lineCap = "round";
      for (let i = 0; i < 7; i++) {
        const ang = G.t * 0.4 + i * (6.283 / 7);
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(ang) * R * 0.35, y + Math.sin(ang) * R * 0.28);
        ctx.lineTo(x + Math.cos(ang) * R * 0.95, y + Math.sin(ang) * R * 0.72);
        ctx.stroke();
      }
      ctx.fillStyle = `rgba(235,40,44,${0.75 * amt})`;
      ctx.beginPath(); ctx.arc(x, y, R * 0.18, 0, 6.283); ctx.fill();
    } else {
      flatGlow(ctx, x, y, R * 1.7, "120,12,18", amt);
      ctx.fillStyle = `rgba(22,3,5,${0.96 * amt})`;
      ctx.beginPath(); ctx.arc(x, y, R * 0.72, 0, 6.283); ctx.fill();
      ctx.fillStyle = `rgba(150,18,24,${0.55 * amt})`;
      ctx.beginPath(); ctx.arc(x, y, R * 0.22, 0, 6.283); ctx.fill();
      ctx.fillStyle = `rgba(8,1,2,${0.9 * amt})`;
      ctx.beginPath(); ctx.arc(x, y, R * 0.08, 0, 6.283); ctx.fill();
    }
    ctx.restore();
  }

  function drawRings(ctx) {
    if (!G.rings.length) return;
    ctx.save();
    for (const r of G.rings) {
      ctx.globalCompositeOperation = r.grey ? "source-over" : "lighter";
      ctx.strokeStyle = r.grey ? `rgba(58,58,58,${r.a})` : `rgba(255,180,140,${0.7 * r.a})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, 6.283); ctx.stroke();
    }
    ctx.restore();
  }

  function drawBeam(ctx, ax, ay, bx, by, amt) {
    if (amt < 0.08) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = `rgba(255,230,170,${0.55 * amt})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    ctx.strokeStyle = `rgba(140,20,28,${0.28 * amt})`;
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.restore();
  }

  function drawTintBeam(ctx, ax, ay, bx, by, rgb, amt) {
    if (amt < 0.06) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = `rgba(${rgb},${0.58 * amt})`;
    ctx.lineWidth = 2.1;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    ctx.strokeStyle = `rgba(${rgb},${0.16 * amt})`;
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.restore();
  }

  function yWob(ph, amp) {
    return G.H * 0.36 + Math.sin(G.t * 1.35 + ph) * G.H * (amp || 0.018);
  }

  /* who is who. The lines name them once; the labels keep naming
     them, quietly, for as long as they are on the deck. */
  const NAME_W = new Map();
  const NAME_GAP = 3, NAME_NEAR = 44, NAME_GLIDE = 120;   // px between rows; px of approach over which one opens; px/s
  const NAME_UNDER = { MORDRIAL: "CADMUS", OBROKXUS: "THE HOUND" };   // who takes the lower row when they share a spot
  const nameOff = new Map(), nameOrder = new Map();
  let held = null, nameT = -1, nameW = 0, nameH = 0;
  /* forgets where the labels had glided to: the next flush places them afresh */
  function resetNames() { nameOff.clear(); nameOrder.clear(); }
  function drawName(ctx, x, y, amt, text, drop) {
    if (amt < 0.12 || !text) return;
    if (amt >= 0.5 && G.nameSeen[text] == null) G.nameSeen[text] = G.t;
    if (G.nameSeen[text] == null) return;
    if (x < -80 || x > G.W + 80) return;
    const late = clamp((G.t - G.nameSeen[text] - NAME_DELAY) / NAME_FADE, 0, 1);
    if (late <= 0) return;
    const a = clamp((amt - 0.12) / 0.35, 0, 1) * 0.72 * late;
    const dy = y + (drop == null ? 26 : drop);
    const cz = G.camZ || 1;
    const k = cz > 1 ? (1 + (cz - 1) * 3 / 7) / cz : 1;   // under the blessing camera a label grows only to 1.3x
    if (held) held.push({ x, y: dy, k, a, text });
    else paintName(ctx, x, dy, k, a, text);
  }
  function paintName(ctx, x, dy, k, a, text) {
    ctx.save();
    if (k !== 1) { ctx.translate(x, dy); ctx.scale(k, k); ctx.translate(-x, -dy); }   // about its own anchor
    ctx.font = '500 10px "IBM Plex Mono", ui-monospace, monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    let w = NAME_W.get(text);
    if (w == null) { w = ctx.measureText(text).width; NAME_W.set(text, w); }
    ctx.fillStyle = `rgba(8,11,13,${0.62 * a})`;
    ctx.fillRect(x - w * 0.5 - 5, dy - 3, w + 10, 15);
    ctx.fillStyle = `rgba(220,230,232,${a})`;
    ctx.fillText(text, x, dy);
    ctx.restore();
  }

  /* Labels drawn between holdNames and flushNames never stack: the lower of
     two that would overlap drops to the next row, opening as they close in
     and gliding there. A seek starts afresh; a redraw of the same clock holds. */
  function holdNames() { held = []; }
  function flushNames(ctx) {
    const L = held || [];
    held = null;
    const dt = G.t - nameT;
    nameT = G.t;
    if (dt < 0 || dt > 0.3 || G.W !== nameW || G.H !== nameH) resetNames();
    nameW = G.W; nameH = G.H;
    for (const n of L) {
      let w = NAME_W.get(n.text);
      if (w == null) {
        ctx.save(); ctx.font = '500 10px "IBM Plex Mono", ui-monospace, monospace';
        w = ctx.measureText(n.text).width; ctx.restore();
        NAME_W.set(n.text, w);
      }
      n.w = (w + 10) * n.k; n.h = 15 * n.k; n.push = 0;
    }
    const pairs = [];
    for (let i = 0; i < L.length; i++) {
      for (let j = i + 1; j < L.length; j++) {
        const A = L[i], B = L[j];
        const gap = Math.abs(A.x - B.x) - (A.w + B.w) / 2;
        if (gap >= NAME_NEAR) continue;
        const key = A.text + "/" + B.text, d = B.y - A.y;
        let under = NAME_UNDER[A.text] === B.text ? A : NAME_UNDER[B.text] === A.text ? B : null;
        if (!under || Math.abs(d) >= A.h + NAME_GAP) {
          // near level, the order they already had stands, so a crossing cannot flicker
          under = Math.abs(d) < 8 && nameOrder.has(key) ? (nameOrder.get(key) === A.text ? A : B) : d < 0 ? A : B;
        }
        nameOrder.set(key, under.text);
        const q = clamp((NAME_NEAR - gap) / (NAME_NEAR - NAME_GAP), 0, 1);
        pairs.push({ top: under === A ? B : A, under, r: q * q * (3 - 2 * q) });
      }
    }
    for (let pass = 1; pass < L.length; pass++) {
      for (const p of pairs) {
        const need = p.top.y + p.top.push + p.top.h + NAME_GAP - p.under.y;
        p.under.push = Math.max(p.under.push, need * p.r);
      }
    }
    const step = NAME_GLIDE * Math.max(0, dt);
    for (const n of L) {
      const was = nameOff.get(n.text);
      const off = was == null ? n.push : was + clamp(n.push - was, -step, step);
      nameOff.set(n.text, off);
      paintName(ctx, n.x, n.y + off, n.k, n.a, n.text);
    }
    for (const text of nameOff.keys()) if (!L.some(n => n.text === text)) nameOff.delete(text);
  }

  window.GenVoid = Object.assign(window.GenVoid || {}, {
    drawRip, lightsAt, pushTrail, drawTrail, drawOrb, drawRings, drawBeam,
    drawTintBeam, yWob, drawName,
    holdNames, flushNames, resetNames,
  });
})();

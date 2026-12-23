/* js/world/serus.js — Serus, coiled around the Watcher's rim */
(function () {
  const { P, F, setA, depthAlpha } = window.World;

  // Serus's closure (day/night) and season (summer/winter), both 0..1.
  // At load: winter day, matching today's look.
  function serusPhase() {
    const { t } = F;
    const dn = 0.5 + 0.5 * Math.sin(t * 6.283 / 60 - 1.5708);
    const k = Math.min(1, Math.max(0, (dn - 0.25) / 0.5));
    const closure = k * k * (3 - 2 * k);
    const sn = 0.5 + 0.5 * Math.sin(t * 6.283 / 240 + 1.5708);
    const season = sn * sn * (3 - 2 * sn);
    return { closure, season };
  }

  const ss = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };

  function drawSerus(x, y, R, ph) {
    const { ctx, t } = F;
    ctx.save(); ctx.translate(x, y); ctx.rotate(-t * 0.03);
    const N = 288, TURNS = 3, NH = 24, FH = 0.035;
    const Rout = R * (0.3 + 0.45 * ph.season);
    const pitch = Rout * 0.8 / TURNS;
    let hw0 = 0.5 * pitch * (0.42 + 0.68 * ph.closure);
    hw0 *= 1 + 0.03 * Math.sin(t * 0.8);
    const still = Util.reduced();
    const core = Math.max(0, Math.min(1, (ph.closure - 0.8) / 0.2));

    // Tail flick: a brief sinuous kick near the tail, most of the time at rest
    const TF_PERIOD = 47, TF_LEN = 3.2;
    const tl = (t + 5) % TF_PERIOD;
    const tk = tl < TF_LEN ? tl / TF_LEN : 0;
    const env = Math.pow(Math.sin(Math.PI * tk), 2);

    // Neck and head half-widths
    const hn = Math.max(0.042 * Rout, Math.min(hw0, 0.055 * Rout));
    const hh = Math.max(1.36 * hn, 0.074 * Rout);
    // Breathing swell passing down the body
    const swellAt = ((t / 6) % 1) * 1.5 - 0.45;
    const breath = f => still ? 1 : 1 + 0.1 * Math.exp(-Math.pow((f - swellAt) / 0.08, 2));
    // Head sway, in and out and along the coil
    const swayR = still ? 0 : 0.022 * Rout * Math.sin(t * 0.7);
    const swayA = still ? 0 : 0.03 * Rout * Math.sin(t * 0.47 + 1.3);

    // Sample positions, packed toward the tip for a round snout
    const fs = [];
    for (let k = 0; k <= NH; k++) fs.push(FH * (k / NH) * (k / NH));
    for (let i = Math.floor(FH * N) + 1; i <= N; i++) fs.push(i / N);

    // One spine; s is the arc length from the inner tip, in units of Rout, on the resting spiral
    const spine = [];
    let s = 0, px = 0, py = 0;
    for (const f of fs) {
      const a0 = f * TURNS * 6.283;
      const r0 = Rout * (0.16 + 0.84 * f);
      const qx = Math.cos(a0) * r0, qy = Math.sin(a0) * r0;
      if (spine.length) s += Math.hypot(qx - px, qy - py) / Rout;
      px = qx; py = qy;

      const fade = 1 - ss(s / 0.7);
      const a = a0 + swayA * fade / r0;
      let r = r0 + swayR * fade;
      if (!still) r += Rout * 0.022 * ss(f / 0.08) * Math.sin(f * 30 - t * 2.1);
      if (f > 0.6) r += hw0 * 0.9 * env * Math.sin((f - 0.6) * 14 - tk * 9) * ((f - 0.6) / 0.4);

      let hw;
      if (s < 0.09) { const u = s / 0.09; hw = hh * Math.sqrt(u * (2 - u)); }
      else if (s < 0.3) hw = hh + (hn - hh) * ss((s - 0.09) / 0.21);
      else {
        const tail = f < 0.45 ? 1 : 1 - 0.93 * ss((f - 0.45) / 0.55);
        hw = Math.max(R * 0.004, (hn + (hw0 - hn) * ss((s - 0.3) / 0.55)) * tail);
      }
      spine.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, hw: hw * breath(f), f, s });
    }

    const M = spine.length;
    spine.forEach((p, i) => {
      const a = spine[Math.max(0, i - 1)], b = spine[Math.min(M - 1, i + 1)];
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
      p.tx = dx / d; p.ty = dy / d; p.nx = p.ty; p.ny = -p.tx;
    });

    ctx.fillStyle = "#140d12"; setA(1);
    ctx.beginPath();
    spine.forEach((p, i) => ctx[i ? "lineTo" : "moveTo"](p.x + p.nx * p.hw, p.y + p.ny * p.hw));
    for (let i = M - 1; i >= 0; i--) {
      const p = spine[i];
      ctx.lineTo(p.x - p.nx * p.hw, p.y - p.ny * p.hw);
    }
    ctx.closePath(); ctx.fill("nonzero");

    // Night core: full closure reads as a solid eclipse
    if (ph.closure > 0.8) {
      const nr = Rout * 0.96 * core;
      ctx.beginPath(); ctx.arc(0, 0, nr, 0, 6.283); ctx.fill();
    }

    // Stripe: one faint centre line along the coil, starting behind the head
    ctx.beginPath();
    let started = false;
    for (const p of spine) {
      if (p.s < 0.24 || p.f > 0.95) continue;
      if (!started) { ctx.moveTo(p.x, p.y); started = true; }
      else ctx.lineTo(p.x, p.y);
    }
    ctx.strokeStyle = "rgba(125,112,118,1)";
    setA(0.16 + 0.08 * depthAlpha("bnote-watcher-serus"));
    ctx.lineWidth = Math.max(1, R * 0.0035);
    ctx.lineJoin = "round";
    ctx.stroke();
    setA(1);

    // Two slit eyes, pale almonds either side of the centre line
    const blinkAt = t % 5.3;
    const lid = (still || blinkAt > 0.22 ? 1 : 1 - Math.sin(Math.PI * blinkAt / 0.22)) * (1 - core);
    if (lid > 0.05) {
      const p = spine.find(p => p.s >= 0.085);
      const w = 0.019 * Rout, h = 0.017 * Rout * lid;
      ctx.fillStyle = "#dcdbd4";
      for (const side of [-1, 1]) {
        const ex = p.x + p.nx * side * p.hw * 0.48, ey = p.y + p.ny * side * p.hw * 0.48;
        ctx.beginPath();
        ctx.moveTo(ex - p.tx * w, ey - p.ty * w);
        ctx.quadraticCurveTo(ex + p.nx * h, ey + p.ny * h, ex + p.tx * w, ey + p.ty * w);
        ctx.quadraticCurveTo(ex - p.nx * h, ey - p.ny * h, ex - p.tx * w, ey - p.ty * w);
        ctx.fill();
      }
    }

    ctx.restore(); setA(1); ctx.lineWidth = 1; ctx.lineCap = "butt"; ctx.lineJoin = "miter";
  }

  P.serusPhase = serusPhase;
  P.drawSerus = drawSerus;
})();

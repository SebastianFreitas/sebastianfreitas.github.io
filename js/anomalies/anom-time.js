/* Void anomalies, time family. Effects register into window.Anomalies and
   draw with v.kit. */
(function () {
  "use strict";

  const A = window.Anomalies;

  /* ---- 11 Slow Band ----
     A curtain or edge growth of upright strands is copied twice a second and
     shown until the next copy, while everything beside it keeps gliding. */
  const HZ = 2;
  const FORMS = { veil: 4, edge: 4, patch: 1, scatter: 1, ribbon: 0 };
  const MAX = { veil: [0.42, 0.6], edge: [0.9, 0.46], patch: [0.45, 0.58], scatter: [0.98, 0.98] };   // of the screen
  const GAIN = { veil: 3, edge: 3.5, patch: 3, scatter: 4.3 };
  const EAT = { veil: [0.6, 0.9], edge: [0.15, 0.3], patch: [0.35, 0.6], scatter: [0.05, 0.11] };
  const SCALE = { veil: [1, 1.4], edge: [1.6, 2], patch: [2.2, 2.7], scatter: [4.8, 5.2] };
  const TILT = 0.25;                    // radians off upright
  const OLD = "rgba(0,0,0,0.55)";       // one tone step down on the held piece

  A.reg({
    n: 11, name: "Slow Band", fam: "time", layer: "over", cost: 2,
    life: [4, 9], inst: "g",
    line() { return "local strip updates at 2 hz · clocks on both sides agree"; },
    start(S, v) {
      const r = v.kit.rng(S.seed);
      let q = r() * Object.values(FORMS).reduce((s, x) => s + x, 0);
      const form = Object.keys(FORMS).find(k => (q -= FORMS[k]) < 0);
      const flip = r() < 0.5 ? 0 : Math.PI;
      S.M = v.kit.foot.make(S, "slow", v, {
        form, cell: 3, stages: 4, gain: GAIN[form], eat: EAT[form], k: [0.8, 1.6], turn: [flip - TILT, flip + TILT],
        scale: SCALE[form][0] + (SCALE[form][1] - SCALE[form][0]) * r(), maxW: v.W * MAX[form][0], maxH: v.H * MAX[form][1],
      });
      S.phase = r() / HZ;
      S.atOnce = r() < 0.5;             // leaves whole, not back through the stages
      S.top = 0;
      S.tick = S.g = null;
    },
    over(ctx, S, v) {
      if (v.a <= 0) return;
      // comes and goes a stage at a time, never cross-faded
      let g = Math.ceil(v.a * 4) / 4;
      if (S.atOnce) {
        S.top = Math.max(S.top, g);
        g = g < S.top && v.a < 0.5 ? 0 : S.top;
      }
      const M = S.M;
      if (!M.ok || !g) return;
      const x = Math.round(M.x * v.dpr), y = Math.round(M.y * v.dpr);
      const tick = v.kit.held(v.t + S.phase, HZ);
      if (tick !== S.tick || g !== S.g) {
        S.tick = tick; S.g = g;
        const B = window.Bridge, cv = B && B.ctx ? B.ctx.canvas : ctx.canvas;
        const w = Math.round(M.w * v.dpr), h = Math.round(M.h * v.dpr);
        const c = v.kit.scratch(110, w, h), p = c.getContext("2d"), k = M.cell * v.dpr;
        p.save();
        p.clearRect(0, 0, c.width, c.height);
        p.drawImage(cv, x, y, w, h, 0, 0, w, h);
        p.imageSmoothingEnabled = false;
        p.globalCompositeOperation = "destination-in";
        p.drawImage(v.kit.foot.at(M, g), 0, 0, M.tw * k, M.th * k);
        p.globalCompositeOperation = "source-atop";
        p.fillStyle = OLD;
        p.fillRect(0, 0, w, h);
        p.restore();
        S.strip = c;
      }
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(S.strip, x, y);
      ctx.restore();
    },
  });
})();

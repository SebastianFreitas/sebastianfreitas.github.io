/* anomalies: copy family. 16 Reflection: still water hangs under the ship in veils, drips or pools and returns the sky, and the ship upside down and blacked out. */
(function () {
  "use strict";

  const A = window.Anomalies;
  const WATER = "#0b0f12", BLACK = "#05070a";
  const RES = 1 / 3;                     /* the water is composed at a third of the size, for its cost */
  const SHUT = 0.8, GONE = 0.92, BLEED = 6, DASH_STEP = 2600;
  const TILT = 0.05;
  /* one entry per share of the roll; w, h: the least the water is drawn, of the screen. A scatter is too thin to read */
  const VEIL = { form: "veil", eat: [0.5, 1.1], w: 0.28, h: 0.29 };
  const EDGE = { form: "edge", eat: [0.1, 0.4], w: 0.56, h: 0.42 };
  const PATCH = { form: "patch", eat: [0.5, 1.1], w: 0.42, h: 0.47 };
  const FORMS = [VEIL, VEIL, VEIL, VEIL, EDGE, EDGE, EDGE, PATCH, PATCH];

  /* the hull as a flat black shape, or null */
  function silhouette(v) {
    const sp = v.kit.shipSprite();
    if (!sp) return null;
    const c = v.kit.scratch(161, sp.canvas.width, sp.canvas.height), g = c.getContext("2d");
    g.clearRect(0, 0, c.width, c.height);
    g.drawImage(sp.canvas, 0, 0);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = BLACK;
    g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = "source-over";
    return { canvas: c, ox: sp.ox / sp.scale, oy: sp.oy / sp.scale, w: sp.canvas.width / sp.scale, h: sp.canvas.height / sp.scale };
  }

  A.reg({
    n: 16, name: "Reflection", fam: "copy", layer: "under", cost: 2, life: [6, 8], still: true, inst: "radar", bend: { twin: 1 },
    line: () => "surface below the hull · depth 0 · returns us upside down",
    start(S, v) {
      const r = v.kit.rng(S.seed);
      const roll = (a, b) => a + (b - a) * r();
      const gap = roll(0.65, 0.9), wide = roll(0.45, 0.95), flip = r() < 0.5 ? 0 : Math.PI;
      S.strips = 10 + Math.floor(r() * 7);
      S.tint = roll(0.45, 0.65);
      S.speed = roll(0.6, 1.2);
      S.open = roll(0.14, 0.24);
      S.off = roll(-0.2, 0.2);            /* the mask's centre off the ship's x, in its widths */
      S.ship = silhouette(v);
      S.y = S.ship ? v.ship.y + S.ship.h * gap : 0;
      const f = S.f = FORMS[Math.floor(v.kit.rng(S.seed ^ 0x2C1B3C6D)() * FORMS.length)];
      S.M = S.ship ? v.kit.foot.make(S, "copy", v, {
        form: f.form, cell: 4, turn: [flip - TILT, flip + TILT], eat: f.eat, k: [0.6, 1.4], gain: 1.3, stages: 4,
        maxW: v.W * wide, maxH: v.H - S.y,
      }) : null;
      /* a growth rooted on the bottom edge is turned over, to root on the line */
      S.flip = !!S.M && S.M.y > 0 && S.M.y + S.M.h > v.H - 1;
      /* the water line's pieces: x, length, x, length ... */
      S.dash = [];
      for (let x = 0; x < DASH_STEP;) {
        const len = 18 + r() * r() * 150;
        S.dash.push(x, len);
        x += len + 6 + r() * 44;
      }
    },
    under(ctx, S, v) {
      const ship = S.ship, B = window.Bridge;
      if (!ship || !B || !B.ctx) return;
      const s = B.ship, pitch = s ? s.pitch : 0, face = s ? s.face : 1;
      const x = v.ship.x, y = v.ship.y + (s ? Math.sin(s.bob * 0.6) * 1.5 : 0);
      /* a diving ship pushes the water down; it never comes back up */
      const keel = ship.h - ship.oy + Math.abs(Math.sin(pitch)) * ship.w * 0.5;
      S.y = Math.max(S.y, y + keel + 4);
      const line = Math.round(S.y), M = S.M;
      const g = Math.min(v.u / S.open, (GONE - v.u) / (GONE - SHUT));
      const mask = line < v.H ? v.kit.foot.at(M, g) : null;
      if (!mask) return;

      /* the box, its top on the line; only the band it mirrors is read back */
      const dpr = v.dpr, w = Math.round(Math.max(M.w, S.f.w * v.W)), h = Math.round(Math.max(M.h, Math.min(S.f.h * v.H, v.H - line))), left = Math.round(x + S.off * w - w / 2), n = S.strips;
      const res = dpr * RES, sky = v.kit.scratch(160, w * res, h * res), k = sky.getContext("2d");
      k.clearRect(0, 0, sky.width, sky.height);
      k.drawImage(B.ctx.canvas, left * dpr, (line - h) * dpr, w * dpr, h * dpr, 0, 0, w * res, h * res);
      const c = v.kit.scratch(162, w * res, h * res), p = c.getContext("2d");
      const sign = face < 0 ? -1 : 1, wide = sign * Math.max(0.08, Math.abs(face));
      p.save();
      p.setTransform(res, 0, 0, res, 0, 0);
      p.clearRect(0, 0, w + 1, h + 1);

      /* the sky above the line, upside down */
      for (let i = 0; i < n; i++) {
        const a = Math.round(i * h / n), b = Math.round((i + 1) * h / n);
        p.save();
        p.scale(1, -1);
        p.drawImage(sky, 0, (h - b) * res, w * res, (b - a) * res, ripple(i, v.t, S) - BLEED, -b, w + BLEED * 2, b - a);
        p.restore();
      }
      p.globalAlpha = S.tint;
      p.fillStyle = WATER;
      p.fillRect(0, 0, w, h);

      /* the ship in the water, cut by the same strips */
      const mid = line - y, reach = ship.h + Math.abs(Math.sin(pitch)) * ship.w;
      p.globalAlpha = 1;
      for (let i = 0; i < n; i++) {
        const a = Math.round(i * h / n), b = Math.round((i + 1) * h / n);
        if (b < mid - reach || a > mid + reach) continue;
        p.save();
        p.beginPath();
        p.rect(0, a, w, b - a);
        p.clip();
        p.translate(x - left + ripple(i, v.t, S), mid);
        p.scale(1, -1);
        p.rotate(pitch);
        p.scale(wide, 1);
        p.drawImage(ship.canvas, -ship.ox, -ship.oy, ship.w, ship.h);
        p.restore();
      }

      /* the water is only where the mask keeps it */
      p.globalCompositeOperation = "destination-in";
      p.imageSmoothingEnabled = false;
      if (S.flip) {
        p.translate(0, h);
        p.scale(1, -1);
      }
      p.drawImage(mask, 0, 0, M.tw * M.cell * w / M.w, M.th * M.cell * h / M.h);
      p.restore();

      ctx.save();
      ctx.globalAlpha = v.a;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(c, left, line, c.width / res, c.height / res);
      /* where water meets air */
      if (M.form === "veil" || M.form === "edge") {
        ctx.globalAlpha = 0.35 * v.a;
        ctx.fillStyle = v.kit.COL.pale;
        for (let i = 0; i < S.dash.length; i += 2) {
          const l = Math.max(left, S.dash[i]), r = Math.min(left + w, S.dash[i] + S.dash[i + 1]);
          if (r > l) ctx.fillRect(l, line, r - l, 1.5);
        }
      }
      ctx.restore();
    },
  });

  /* strip i's sideways shift: 1 px at the top to at most 6 at the bottom, slowly */
  function ripple(i, t, S) {
    const d = i / (S.strips - 1);
    return (i & 1 ? 1 : -1) * (1 + 5 * d * (0.5 + 0.5 * Math.sin(t * S.speed + i * 1.9)));
  }
})();

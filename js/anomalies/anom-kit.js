/* Void anomalies kit: the drawing helpers the effects share, and selfTest(),
   which runs every registered effect. Sets Anomalies.kit and Anomalies.selfTest.
   Loads after the core and before the families. Bridge, Voidship and
   VoidshipHull are read at call time.
   Times are seconds; grab and put work in device px. */
(function () {
  "use strict";

  const A = window.Anomalies;

  /* #DCE6EE only at alpha <= 0.5 */
  const COL = { deep: "#161d21", mid: "#182025", lift: "#232c33", pale: "#DCE6EE" };

  /* the clear view (under the top bar, over the instruments): left, top, right, bottom as shares of W and H */
  const CLEAR = [0.132, 0.111, 0.965, 0.756];

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), a | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* t stepped at hz: at most 6 Hz; pass 2 or less for anything over a quarter of the screen */
  function held(t, hz) {
    const f = Math.min(hz, 6);
    return Math.floor(t * f) / f;
  }

  /* pooled canvases; contents stay while the size is unchanged. 0-2 are shared,
     n*10+j belongs to effect n and shrinks when its sighting ends */
  const pool = [];
  function scratch(i, w, h) {
    const c = pool[i] || (pool[i] = document.createElement("canvas"));
    w = Math.max(1, Math.ceil(w)); h = Math.max(1, Math.ceil(h));
    if (c.width !== w) c.width = w;
    if (c.height !== h) c.height = h;
    return c;
  }

  /* copy a rect of the bridge canvas into scratch i and return it */
  function grab(i, x, y, w, h) {
    const c = scratch(i, w, h), g = c.getContext("2d"), B = window.Bridge;
    g.clearRect(0, 0, c.width, c.height);
    if (B && B.ctx) g.drawImage(B.ctx.canvas, x, y, w, h, 0, 0, w, h);
    return c;
  }

  function shrink(n) {
    for (let i = n * 10; i < n * 10 + 10; i++) if (pool[i]) pool[i].width = pool[i].height = 1;
  }

  function put(ctx, src, x, y) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(src, x, y);
    ctx.restore();
  }

  /* px/s of scroll against the ship's travel, at most cap */
  function flow(v, cap) {
    return -cap * Math.tanh(v.vel / 9000);
  }

  /* px offset of a thing placed at start; stays within 0.4 screen at any speed */
  function drift(S, v, k) {
    return 0.4 * v.W * Math.tanh((S.camX0 - v.camX) * k / 30000);
  }

  /* { canvas, ox, oy, scale }: the ship's centre is at (ox, oy) in canvas px */
  function shipSprite() {
    const H = window.VoidshipHull, V = window.Voidship, B = window.Bridge;
    return H && V ? H.sprite(V.BASE.size, B ? B.dpr : 1) : null;
  }

  /* when a sighting ends its canvases shrink */
  const reg = A.reg;
  A.reg = function (def) {
    const end = def.end;
    def.end = function (S, v) {
      try { if (end) end(S, v); }
      finally { shrink(def.n); }
    };
    reg(def);
  };

  const kit = { rng, held, flow, scratch, grab, put, drift, shipSprite, COL, CLEAR };

  /* ---- self test ---- */
  const FRAMES = 600, LIMIT = [0.4, 1.2, 2.5], LAYERS = ["under", "over", "hud"];

  function run(d, ctx, seed) {
    selfTest.ms[d.n] = 0;
    const life = d.life;
    if (!life || !(life[0] > 0 && life[1] >= life[0] && life[1] < Infinity)) return "life does not end";
    const dur = life[1], dt = dur / (FRAMES - 1), S = {};
    const size = window.Voidship ? window.Voidship.BASE.size * 0.5 : 160;
    const v = { W: 1440, H: 900, dpr: 1, t: 0, dt: 0, camX: 200000, vel: 3000, u: 0, a: 0, ship: { x: 720, y: 450, r: size }, still: false, kit };
    S.seed = seed >>> 0; S.camX0 = v.camX;
    const out = { x: 1, y: 1 }, sane = q => q >= 0.3 && q <= 3;
    let spent = 0, started = false, i = 0;
    try {
      for (; i < FRAMES; i++) {
        v.t = i * dt; v.u = i / (FRAMES - 1); v.dt = dt;
        v.a = Math.max(0, Math.min(1, v.t / 0.5, (dur - v.t) / 0.7));
        v.camX += v.vel * dt;
        if (!started) {
          started = true;
          if (d.start) d.start(S, v);
          if (d.line) d.line(S);
        }
        for (const fn of LAYERS) {
          if (!d[fn]) continue;
          ctx.save();
          const m = ctx.getTransform(), alpha = ctx.globalAlpha, t0 = performance.now();
          d[fn](ctx, S, v);
          spent += performance.now() - t0;
          const n = ctx.getTransform(), same = m.a === n.a && m.b === n.b && m.c === n.c && m.d === n.d && m.e === n.e && m.f === n.f;
          const kept = ctx.globalAlpha === alpha;
          ctx.restore();
          if (!same) return fn + " leaves the transform changed";
          if (!kept) return fn + " leaves globalAlpha changed";
        }
        if (d.hull) {
          out.x = out.y = 1;
          const t0 = performance.now();
          d.hull(S, v, out);
          spent += performance.now() - t0;
          if (!sane(out.x) || !sane(out.y)) return "hull gives " + out.x + ", " + out.y;
        }
      }
    } catch (err) {
      return "throws " + err;
    } finally {
      selfTest.ms[d.n] = spent / Math.min(FRAMES, i + 1);
      try { if (started && d.end) d.end(S, v); }
      catch (err) { return "end throws " + err; }
    }
    const mean = spent / FRAMES, max = LIMIT[d.cost - 1];
    return mean > max ? "mean frame " + mean.toFixed(2) + " ms, limit " + max : null;
  }

  function selfTest(seed = 12345) {
    selfTest.ms = {};
    const c = document.createElement("canvas");
    c.width = 1440; c.height = 900;
    const ctx = c.getContext("2d"), bad = [];
    for (const d of A.defs()) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, c.width, c.height);
      const why = run(d, ctx, seed);
      if (why) bad.push(d.n + " " + d.name + ": " + why);
    }
    return bad;
  }

  selfTest.ms = {};
  A.kit = kit;
  A.selfTest = selfTest;
})();

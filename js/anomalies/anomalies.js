/* Void anomalies: rare reality glitches while the ship flies the void.
   Registry, lifecycle, scheduler, HUD detection and debug. The families
   (anom-*.js) register effects here; anom-kit.js adds Anomalies.kit later.
   window.Bridge is read lazily, never at parse time.
   Debug: ?anom=N, ?anom=7,19, ?anom=all, &anomt=0.5 */
window.Anomalies = (function () {
  "use strict";

  const MIN_VEL = 200, QUIET = 25, FIRST_ROLL = 3, ROLL_EVERY = 8, CHANCE = 0.25;
  const FADE_IN = 0.5, FADE_OUT = 0.7, KILL = 0.5, STILL_SECS = 5, LOG_AT = 0.8;
  const BEND = ["glare", "sway", "jitter", "nomic", "echo", "twin"];
  const CLS = { warp: "warp", blocks: "shift", static: "noise", smoke: "smoke", weather: "storm", motes: "dust",
    bugs: "swarm", blast: "blast", hull: "strain", time: "stall", copy: "double", leaks: "leak", glass: "ghost" };

  const DEFS = [], states = new Map(), slots = [], bag = [], rows = [];
  for (let i = 0; i < 3; i++) rows.push({ id: "", cls: "", inst: "", s: 0, pat: [0, 1.6, 0.5] });
  const v = { W: 1440, H: 900, dpr: 1, t: 0, dt: 0, camX: 0, vel: 0, u: 0, a: 0, ship: { x: 0, y: 0, r: 0 }, still: false, kit: undefined };

  const qs = new URLSearchParams(location.search);
  const want = qs.get("anom");
  const holdU = qs.has("anomt") ? Math.min(1, Math.max(0, +qs.get("anomt") || 0)) : null;
  const auto = !navigator.webdriver && !qs.has("anom");
  const urlSeed = qs.has("anomseed") ? qs.get("anomseed") >>> 0 : undefined;

  const squash = { x: 1, y: 1 };

  let count = 0, seen = 0, rolls = 0, flown = 0, nextRoll = FIRST_ROLL, quietUntil = 0;
  let slow = 1 / 60, lastDt = 0, marks = null, marksAge = 0, cycle = 0, fast = null;
  let warming = null, ready = false;   // the foot patterns: asked for once, settled

  /* ---- effect calls ---- */
  function fill(s) {
    const B = window.Bridge, d = s.def;
    if (B) {
      v.W = B.W; v.H = B.H; v.dpr = B.dpr; v.camX = B.camX; v.vel = B.vel;
      v.ship.x = B.W * 0.5; v.ship.y = B.ship ? B.ship.y : B.H * 0.5;
    }
    v.ship.r = window.Voidship ? Voidship.BASE.size * 0.5 : 160;
    v.t = s.t; v.u = s.t / s.dur; v.a = s.a; v.still = s.still;
    v.dt = s.still || holdU !== null ? 0 : lastDt;
    v.kit = api.kit;
    return states.get(d);
  }

  function finish(s) {
    if (!s.def) return;
    const d = s.def;
    try { if (s.started && d.end) d.end(fill(s), v); }
    catch (err) { console.warn("anomaly " + d.n + " end:", err); }
    s.def = null; s.started = false; count--;
    if (!count && !s.forced) quietUntil = performance.now() + QUIET * 1000;
  }

  function fail(s, err) {
    console.warn("anomaly " + (s.def && s.def.n) + ":", err);
    finish(s);
  }

  function call(s, fn, ctx) {
    ctx.save();
    try { s.def[fn](ctx, fill(s), v); }
    catch (err) { fail(s, err); }
    ctx.restore();
  }

  function draw(fn, ctx) {
    if (!count) return;
    for (let i = 0; i < slots.length; i++) {
      const s = slots[i];
      if (s.def && s.started && s.def[fn]) call(s, fn, ctx);
    }
  }

  /* ---- lifecycle ---- */
  /* no sighting starts before this has settled; a png that failed settles too */
  function warm() {
    if (warming) return;
    const foot = api.kit && api.kit.foot;
    warming = (foot ? foot.warm() : Promise.resolve()).then(() => { ready = true; });
  }

  function add(def, wait, forced, seed) {
    warm();
    let s = null;
    for (let i = 0; i < slots.length; i++) if (!slots[i].def) { s = slots[i]; break; }
    if (!s) slots.push(s = {});
    const B = window.Bridge, still = !!(B && B.reduced);
    s.def = def; s.wait = wait; s.forced = forced; s.still = still; s.started = false;
    s.age = 0; s.t = 0; s.a = 0; s.kill = -1; s.logged = false; s.cluster = 0;
    s.seed = seed;
    const roll = still ? 0 : seed === undefined ? Math.random() : (Math.imul(seed + 1, 2654435761) >>> 0) / 4294967296;
    s.dur = still ? STILL_SECS : def.life[0] + roll * (def.life[1] - def.life[0]);
    count++;
    return s;
  }

  function envelope(s) {
    s.t = holdU !== null ? holdU * s.dur : s.still ? s.dur * 0.5 : s.age;
    const at = holdU !== null ? s.t : s.age;
    let a = Math.max(0, Math.min(1, at / FADE_IN, (s.dur - at) / FADE_OUT));
    if (s.still) a = Math.ceil(a * 3) / 3;
    if (s.kill >= 0) a *= Math.max(0, 1 - s.kill / KILL);
    s.a = a;
  }

  function start(s) {
    s.started = true; seen++;
    envelope(s);
    const S = fill(s);
    s.W = v.W; s.H = v.H; s.dpr = v.dpr;
    S.seed = s.seed === undefined ? (Math.random() * 4294967296) >>> 0 : s.seed;
    S.camX0 = v.camX;
    try { if (s.def.start) s.def.start(S, v); }
    catch (err) { fail(s, err); }
  }

  function say(s) {
    const B = window.Bridge;
    s.logged = true;
    if (!B || !B.log || B.phone) return;
    try {
      const line = s.def.line && s.def.line(fill(s));
      if (line) B.log.push(line, "warn");
      if (s.cluster) B.log.push(s.cluster + " incoherent contacts · one bearing · none charted", "warn");
    } catch (err) { fail(s, err); }
  }

  function advance(s, dt, blocked) {
    if (!s.forced && blocked && s.kill < 0) {
      if (!s.started) { finish(s); return; }
      s.kill = 0;
    }
    if (!s.started) {
      if (!ready) return;
      s.wait -= dt;
      if (s.wait <= 0) start(s);
      return;
    }
    s.age += dt;
    if (s.kill >= 0) s.kill += dt;
    if (s.kill >= KILL || (holdU === null && s.age >= s.dur)) { finish(s); return; }
    envelope(s);
    if (!s.logged && s.age >= LOG_AT) say(s);
  }

  function reset() {
    for (let i = 0; i < slots.length; i++) finish(slots[i]);
  }

  /* effects keep caches made for one window size. A phone's address bar moves H a little */
  function resized(B) {
    for (let i = 0; i < slots.length; i++) {
      const s = slots[i];
      if (s.def && s.started && (B.W !== s.W || B.dpr !== s.dpr || Math.abs(B.H - s.H) > 120)) return true;
    }
    return false;
  }

  /* ---- scheduler ---- */
  function blockedNow(B, dt) {
    if (B.frozen || B.activeMark || B.scan || (window.Genesis && Genesis.active)) return true;
    if (B.env && B.env.w >= 0.5) return true;
    marksAge -= dt;
    if (!marks || marksAge <= 0) { marks = B.activeMarks(); marksAge = 0.5; }
    for (let i = 0; i < marks.length; i++) if (B.onScreen(B.wx(marks[i].x, marks[i].par), 60)) return true;
    return false;
  }

  function inVoid() {
    const B = window.Bridge;
    return !!(B && B.LAND && B.camX > B.LAND.mainland + 3.5 * B.SLOT && B.camX < B.LAND.watcher - 1.2 * B.SLOT);
  }

  const moves = d => d.layer.includes("over") && d.cost >= 2;
  const onHud = d => d.layer.includes("hud");

  function fits(d, picked, cost, single) {
    const B = window.Bridge;
    if (B.phone && !(d.phone && !onHud(d) && d.layer !== "log")) return false;
    if (B.reduced && !d.still) return false;
    if (single && slow > 1 / 40 && d.cost !== 1) return false;
    if (cost + d.cost > 3) return false;
    return !picked.some(p => p === d || p.fam === d.fam || (moves(p) && moves(d)) || (onHud(p) && onHud(d)));
  }

  function draw1(picked, cost, single) {
    for (let pass = 0; pass < 2; pass++) {
      for (let i = bag.length - 1; i >= 0; i--)
        if (fits(bag[i], picked, cost, single)) return bag.splice(i, 1)[0];
      bag.length = 0;
      bag.push(...DEFS);
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1)), x = bag[i];
        bag[i] = bag[j]; bag[j] = x;
      }
    }
    return null;
  }

  function roll() {
    const B = window.Bridge, r = Math.random();
    const single = !!(B.phone || B.reduced) || slow > 1 / 40;
    const n = single || r < 0.72 ? 1 : r < 0.94 ? 2 : 3;
    const picked = [];
    let cost = 0, wait = 0, last = null;
    while (picked.length < n) {
      const d = draw1(picked, cost, single);
      if (!d) break;
      picked.push(d); cost += d.cost;
      last = add(d, wait, false);
      wait += 0.6 + Math.random() * 0.9;
    }
    if (picked.length > 1) last.cluster = picked.length;
  }

  /* ---- debug ---- */
  function debug() {
    if (!DEFS.length) return;
    if (want === "all") {
      add(DEFS.slice().sort((a, b) => a.n - b.n)[cycle++ % DEFS.length], 0, true, urlSeed);
      return;
    }
    for (const id of want.split(",")) {
      const d = DEFS.find(x => x.n === +id);
      if (d) add(d, 0, true, urlSeed);
    }
  }

  /* ---- public ---- */
  function reg(def) {
    DEFS.push(def);
    states.set(def, {});
  }

  function step(dt) {
    const B = window.Bridge;
    if (!count && want === null && (!B || Math.abs(B.vel) <= MIN_VEL)) return;
    lastDt = dt;
    slow += (Math.min(dt, 0.1) - slow) * 0.05;
    if (!warming && inVoid()) warm();
    if (count && B && resized(B)) reset();
    if (want !== null && !count && B && B.started) debug();
    let blocked = false;
    if (B && B.started) blocked = blockedNow(B, dt);
    for (let i = 0; i < slots.length; i++) if (slots[i].def) advance(slots[i], dt, blocked);
    if (!auto || count || blocked || !B || !B.started || !DEFS.length) return;
    if (Math.abs(B.vel) <= MIN_VEL || !inVoid() || performance.now() < quietUntil) return;
    flown += dt;
    if (flown < nextRoll) return;
    nextRoll = flown + ROLL_EVERY;
    rolls++;
    if (Math.random() < CHANCE) roll();
  }

  function under(ctx) { draw("under", ctx); }
  function over(ctx) { draw("over", ctx); }

  function hud() {
    const B = window.Bridge;
    if (!count || (B && B.phone)) return;
    if (!fast || !fast.canvas.isConnected) {
      const el = document.getElementById("bhud-fast");
      fast = el && el.getContext("2d");
    }
    if (fast) draw("hud", fast);
  }

  /* the ship's stretch {x,y} from the effects that bend it, or null */
  function hull() {
    let out = null;
    for (let i = 0; count && i < slots.length; i++) {
      const s = slots[i];
      if (!s.def || !s.started || !s.def.hull) continue;
      if (!out) { out = squash; out.x = out.y = 1; }
      try { s.def.hull(fill(s), v, out); }
      catch (err) { fail(s, err); }
    }
    return out;
  }

  /* the HUD detects what is on screen: up to three signatures, and the soft instruments only */
  function bend(tg, sigOut) {
    if (!count) return;
    let used = 0;
    for (let i = 0; i < slots.length; i++) {
      const s = slots[i], d = s.def;
      if (!d || !s.started || s.a <= 0) continue;
      if (d.bend) for (let k = 0; k < BEND.length; k++) {
        const f = BEND[k];
        if (d.bend[f]) tg[f] = Math.max(tg[f], d.bend[f] * s.a);
      }
      if (!sigOut || used >= rows.length) continue;
      const q = rows[used++];
      q.id = "an-" + (d.n < 10 ? "00" : d.n < 100 ? "0" : "") + d.n;
      q.cls = CLS[d.fam] || d.fam; q.inst = d.inst; q.s = s.a;
      q.pat[0] = 1.5 + (d.n % 7) * 0.5;
      let j = 0;
      while (j < sigOut.length && sigOut[j].s >= q.s) j++;
      if (j >= 3) continue;
      for (let m = Math.min(sigOut.length, 2); m > j; m--) sigOut[m] = sigOut[m - 1];
      sigOut[j] = q;
    }
  }

  /* with a seed, the hit is the only one live and the same every time */
  function force(n, seed) {
    const d = DEFS.find(x => x.n === n);
    if (!d) return false;
    if (seed !== undefined) reset();
    else for (let i = 0; i < slots.length; i++) if (slots[i].def === d) finish(slots[i]);
    const s = add(d, 0, true, seed === undefined ? undefined : seed >>> 0);
    if (ready) start(s);   // else advance() starts it once the patterns are in
    const B = window.Bridge;
    if (B && B.startLoop) B.startLoop();
    return true;
  }

  function report() {
    const live = slots.filter(s => s.def);
    return {
      active: live.map(s => s.def.n), seen, rolls,
      cost: live.reduce((sum, s) => sum + s.def.cost, 0),
      inVoid: inVoid(), defs: DEFS.length,
    };
  }

  document.addEventListener("site:genesis-start", reset);
  window.addEventListener("pagehide", reset);

  const api = {
    reg, defs: () => DEFS, step, under, over, hud, hull, bend, force, report,
    get busy() { return count > 0; },
  };
  return api;
})();

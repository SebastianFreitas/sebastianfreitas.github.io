/* voidscape-console.js — the VoidScape mission console as a stage toy ("vs-console", Play.stage) in
   "You buy your own risk". The old Forge.map console, restored: three monitors ("MAIN OBJECTIVE SEARCHER"),
   SEARCH rolls three missions (searching, then found, repeatable), EMPOWER adds a modifier to the
   picked path up to the cap, a click on a found monitor picks it. Mission and modifier rolls are
   copied from the game's tables. Nothing animates at idle; frames only while SEARCHING or a button flash. */
window.PlayVoidscapeConsole = (function () {
  const P = window.Play, G = window.ForgeGuns, U = window.Util;
  if (!P || !G || !U) return { report: () => null };
  const { rnd, rint, pick } = G;
  const clamp = U.clamp;
  const MAX_PATH_MODS = 2, MAX_EMPOWER = 9;   // ForgeGuns no longer exports these

  /* ---- run-modifier table and mission rolls (as the game's console had them) ---- */
  const RUN_MODS = [
    { text: "Weapon level", lo: 1, hi: 4, op: "plus", w: 100 },
    { text: "Mission length", lo: 1, hi: 9, op: "plus", w: 100 },
    { text: "Double drop chance", lo: 0, hi: 0, op: "non", w: 25 },
    { text: "Monsters potentially found per room", lo: 2, hi: 5, op: "plus", w: 100 },
    { text: "All side rooms are special", lo: 0, hi: 0, op: "non", w: 25 },
    { text: "Chance for encounters to drop health", lo: 0, hi: 0, op: "non", w: 100 },
    { text: "Danger", lo: 0, hi: 0, op: "non", w: 4 },
    { text: "Movement speed", lo: 10, hi: 49, op: "red", w: 100 },
    { text: "Located boons", lo: 2, hi: 3, op: "plus", w: 50 },
    { text: "ERROR", lo: 0, hi: 0, op: "non", w: 4 },
    { text: "Located additional rewards", lo: 0, hi: 0, op: "non", w: 10 },
    { text: "Gun parts drops", lo: 1, hi: 4, op: "plus", w: 100 },
    { text: "50% reduced healing", lo: 0, hi: 0, op: "non", w: 100 },
    { text: "Monster health", lo: 15, hi: 99, op: "plus", w: 250 },
    { text: "Monster damage", lo: 1, hi: 9, op: "plus", w: 250 },
    { text: "Monster action speed", lo: 1, hi: 24, op: "inc", w: 250 },
    { text: "Cannot use grenade", lo: 0, hi: 0, op: "non", w: 100 },
    { text: "UnknownX", lo: 0, hi: 0, op: "non", w: 8 },
    { text: "UnknownY", lo: 0, hi: 0, op: "non", w: 8 },
    { text: "Monsters are immune to fire damage", lo: 0, hi: 0, op: "non", w: 100 },
    { text: "Monsters are immune to cold damage", lo: 0, hi: 0, op: "non", w: 100 },
    { text: "Monsters are immune to poison damage", lo: 0, hi: 0, op: "non", w: 100 },
    { text: "Monsters are immune to physical damage", lo: 0, hi: 0, op: "non", w: 100 },
  ];

  function rollRunMod(exclude) {
    const candidates = RUN_MODS.filter(m => !exclude.includes(m.text));
    const cand = pick(candidates, m => m.w);
    if (cand.op === "non") return { text: cand.text, val: 0, line: cand.text };
    const val = rint(cand.lo, cand.hi);
    let line;
    if (cand.op === "plus") line = `+${val} ${cand.text}`;
    else if (cand.op === "inc") line = `${val}% INCREASED ${cand.text}`;
    else line = `${val}% REDUCED ${cand.text}`;
    return { text: cand.text, val, line };
  }

  function regood(m) {
    const n = m.mods.length;
    const has = name => m.mods.some(mm => mm.text === name);
    const depth = m.len;
    const elite = 5 + n + rint(1, Math.max(2, n));
    const special = has("All side rooms are special") ? 75 : 25 + 2 * n + rint(1, 4 * n);
    const z = (2 * n + rint(1, 2 * n)) * (has("Double drop chance") ? 2 : 1);
    const drop = (1 + z * 3 / 100).toFixed(2);
    m.good = [`${depth} DEPTH LEVEL`, `${elite}% ELITE CHANCE`, `${special}% SPECIAL ROOMS`, `${drop}% WEAPON DROP`];
  }

  function makeMission() {
    const weights = [0, 10, 20, 10, 4, 2, 1];
    const idx = pick(weights.map((w, i) => i), i => weights[i]);
    const n = clamp(idx, 1, 1 + MAX_PATH_MODS);
    const mods = [];
    const names = [];
    for (let i = 0; i < n; i++) {
      const m = rollRunMod(names);
      names.push(m.text);
      mods.push(m);
    }
    let len = rint(10, 20);
    for (const m of mods) if (m.text === "Mission length") len += m.val;
    const mission = { mods, len, lines: null };
    regood(mission);
    return mission;
  }

  /* ---- console look (bench-space px, as forge.js drew it) ---- */
  const CONS_W = 640, MON_W = 150, MON_GAP = 8, LINE_H = 13, MIN_SCREEN_LINES = 7;
  const BTN_X = 484, BTN_W = 110, BTN_H = 26, BAR_H = 16;   // button column right of the monitors
  const FLASH = 0.3, ERR_FLASH = 0.4;   // seconds
  const PAD = 12, PHONE_S = 1.3, ROW = 44;
  const C = {
    green: "#82cc3c", greenInk: "#1e4a10", blue: "#4633cc", blueInk: "#b8f26a",
    red: "#d92b2b", redInk: "#c8ff5a", yellow: "#e6d43a", yellowInk: "#3d3608",
    screen: "#0a1a10", bad: "#ff6b5a", good: "#8bf27a",
  };
  const FONT = 'bold 12px "IBM Plex Mono", Consolas, monospace';
  const FONT_S = 'bold 11px "IBM Plex Mono", Consolas, monospace';

  let V = null, box = null, L = null, dirty = false, keyed = false;
  let mon = [0, 1, 2].map(() => ({ st: "found", m: makeMission() }));
  let selected = -1, searching = false, searchT = 0, searchIdx = 0, t = 0, found = false;
  let screenH = MIN_SCREEN_LINES * LINE_H + 8;
  const cflash = { search: null, empower: null };

  /* ---- actions ---- */
  function setStatus(s) { if (V) V.status(s); }
  function flashOk(k) { cflash[k] = { kind: "ok", text: null, until: t + FLASH }; }
  function flashErr(k, text) { cflash[k] = { kind: "err", text, until: t + ERR_FLASH }; }

  function searchTick(dt) {
    if (!searching) return;
    searchT += dt;
    while (searchIdx < 3 && searchT > (searchIdx + 1) * 0.6) {
      mon[searchIdx] = rnd() < 0.5 ? { st: "found", m: makeMission() } : { st: "failed", m: null };
      searchIdx++;
    }
    if (searchIdx >= 3) {
      if (!mon.some(m => m.st === "found")) mon[0] = { st: "found", m: makeMission() };
      searching = false; found = true; dirty = true;
      setStatus("READY");
    }
  }
  function searchAction() {
    if (searching) return false;
    mon = [0, 1, 2].map(() => ({ st: "searching", m: null }));
    selected = -1; searching = true; searchT = 0; searchIdx = 0; dirty = true;
    setStatus("SEARCHING");
    if (V && V.reduced) searchTick(10);
    return true;
  }
  function empowerAction() {
    if (selected < 0) { flashErr("empower", "SELECT A PATH"); return true; }
    const mission = mon[selected].m;
    if (mission.mods.length >= MAX_EMPOWER) { flashErr("empower", "MAX"); return true; }
    const m = rollRunMod(mission.mods.map(x => x.text));
    mission.mods.push(m);
    if (m.text === "Mission length") mission.len += m.val;
    mission.lines = null;
    regood(mission);
    flashOk("empower"); dirty = true;
    return true;
  }

  /* ---- drawing ---- */
  function tile(g, x, y, w, h, fill, ink, text) {
    g.save();
    g.globalAlpha = 0.9; g.fillStyle = fill; g.fillRect(x, y, w, h);
    g.globalAlpha = 1; g.fillStyle = ink;
    g.textBaseline = "middle"; g.textAlign = "left";
    g.fillText(String(text).toUpperCase(), x + 7, y + h / 2);
    g.restore();
  }
  function wrap(g, text, maxW) {
    const lines = [];
    let line = "";
    for (const w of text.split(" ")) {
      const test = line ? line + " " + w : w;
      if (!line || g.measureText(test).width <= maxW) line = test;
      else { lines.push(line); line = w; }
    }
    if (line) lines.push(line);
    return lines;
  }
  function missionLines(g, mission) {
    if (mission.lines) return mission.lines;
    let lines = [];
    for (const m of mission.mods) lines = lines.concat(wrap(g, m.line.toUpperCase(), MON_W - 14));
    return (mission.lines = lines);
  }
  function drawScreen(g, mv, x, y) {
    g.textAlign = "left"; g.textBaseline = "alphabetic";
    if (mv.st === "searching") {
      g.fillStyle = C.good;
      g.fillText("SEARCHING" + ".".repeat(1 + Math.floor(t * 4) % 3), x, y);
    } else if (mv.st === "failed") {
      g.fillStyle = C.bad; g.fillText("NO SIGNAL", x, y);
    } else if (mv.st === "found") {
      let line = 0;
      g.fillStyle = C.bad;
      for (const l of missionLines(g, mv.m)) { g.fillText(l, x, y + line * LINE_H); line++; }
      g.fillStyle = C.good;
      for (const s of mv.m.good) { g.fillText(s, x, y + line * LINE_H); line++; }
    }
  }
  function drawButton(g, label, fl) {
    let f = C.green, i = C.greenInk, txt = label;
    if (fl && fl.until > t) {
      if (fl.kind === "ok") { f = C.yellow; i = C.yellowInk; } else { f = C.red; i = C.redInk; txt = fl.text; }
    }
    tile(g, 0, 0, BTN_W, BTN_H, f, i, txt);
  }
  function at(g, x, y, fn) { g.save(); g.translate(x, y); g.scale(L.s, L.s); fn(); g.restore(); }

  // bench-space heights: the screens are as tall as the tallest found monitor
  function measure(g) {
    g.font = FONT_S;
    let max = 0;
    for (const mv of mon) if (mv.st === "found") max = Math.max(max, missionLines(g, mv.m).length + mv.m.good.length);
    screenH = Math.max(MIN_SCREEN_LINES, max) * LINE_H + 8;
  }

  // wide: the console as forge.js laid it out. phone: header, SEARCH and EMPOWER rows (44 px hit), three monitors stacked
  function layout(v) {
    V = v; box = v.canvas.parentNode; dirty = false;
    measure(v.ctx);
    const W = v.W, monH = BAR_H + screenH, phone = W < 560;
    const hit = (x, y, w, h) => ({ x, y, w, h });
    L = { phone, mons: [], btn: {} };
    if (!phone) {
      const s = Math.min((W - 2 * PAD) / CONS_W, 1.6), ox = (W - CONS_W * s) / 2;
      L.s = s; L.hw = CONS_W; L.hx = ox; L.hy = PAD;
      for (let i = 0; i < 3; i++) L.mons.push(hit(ox + i * (MON_W + MON_GAP) * s, PAD + 32 * s, MON_W * s, monH * s));
      L.btn.search = hit(ox + BTN_X * s, PAD + 32 * s, BTN_W * s, BTN_H * s);
      L.btn.empower = hit(ox + BTN_X * s, PAD + 64 * s, BTN_W * s, BTN_H * s);
      L.h = (48 + screenH + 6) * s + 2 * PAD;
    } else {
      const s = PHONE_S, colW = (MON_W + 6) * s, x0 = Math.round((W - colW) / 2);
      let y = PAD;
      L.s = s; L.hw = Math.min((W - 2 * PAD) / s, 192); L.hx = Math.round((W - L.hw * s) / 2); L.hy = y;   // the bold title needs ~173 units
      y += BTN_H * s + 8;
      L.btn.search = hit(x0, y, BTN_W * s, ROW); y += ROW;
      L.btn.empower = hit(x0, y, BTN_W * s, ROW); y += ROW + 8;
      for (let i = 0; i < 3; i++) { L.mons.push(hit(x0, y, MON_W * s, monH * s)); y += monH * s + 8; }
      L.h = y - 8 + PAD;
    }
    const h = Math.ceil(L.h) + "px";
    if (box.style.height !== h) box.style.height = h;   // the box follows the console as EMPOWER adds lines
  }

  function draw(g) {
    if (dirty) layout(V);
    at(g, L.hx, L.hy, () => { g.font = FONT; tile(g, 0, 0, L.hw, BTN_H, C.green, C.greenInk, "MAIN OBJECTIVE SEARCHER"); });
    for (let i = 0; i < 3; i++) {
      const q = L.mons[i], mv = mon[i];
      at(g, q.x, q.y, () => {
        g.font = FONT_S;
        let f = C.blue, ink = C.blueInk;
        if (selected === i) { f = C.green; ink = C.greenInk; }
        tile(g, 0, 0, MON_W, BAR_H, f, ink, `PATH ${i + 1}`);
        g.save(); g.globalAlpha = 0.9; g.fillStyle = C.screen; g.fillRect(0, BAR_H, MON_W, screenH); g.restore();
        g.save(); g.beginPath(); g.rect(0, BAR_H, MON_W, screenH); g.clip();
        drawScreen(g, mv, 7, BAR_H + 14);
        g.restore();
      });
    }
    const dy = L.phone ? (ROW - BTN_H * L.s) / 2 : 0;
    const bs = L.btn.search, be = L.btn.empower;
    at(g, bs.x, bs.y + dy, () => { g.font = FONT; drawButton(g, "SEARCH", cflash.search); });
    at(g, be.x, be.y + dy, () => {
      g.font = FONT; drawButton(g, "EMPOWER", cflash.empower);
      tile(g, BTN_W + 4, 0, 42, BTN_H, C.red, C.redInk, selected >= 0 && mon[selected].m ? String(mon[selected].m.mods.length * 4) : "-");
    });
    if (!found && !V.covered) P.bracket(g, bs.x - 5, bs.y + dy - 4, bs.x + bs.w + 5, bs.y + dy + BTN_H * L.s + 4, { len: 8, thick: 2 });
  }

  /* ---- input ---- */
  const inRect = (q, x, y) => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h;
  const monAt = (x, y) => L.mons.findIndex((q, i) => inRect(q, x, y) && mon[i].st === "found");

  function press(x, y) {
    if (inRect(L.btn.search, x, y)) return searchAction();
    if (inRect(L.btn.empower, x, y)) return empowerAction();
    const m = monAt(x, y);
    if (m < 0 || m === selected) return false;
    selected = m;
    return true;
  }
  function move(x, y) {
    V.cursor(inRect(L.btn.search, x, y) || inRect(L.btn.empower, x, y) || monAt(x, y) >= 0);
    return false;
  }

  function setup(v) {
    layout(v);
    if (!keyed) {   // Enter or Space presses SEARCH, the first target
      keyed = true;
      v.canvas.addEventListener("keydown", e => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault(); e.stopImmediatePropagation();
        if (press(L.btn.search.x + 1, L.btn.search.y + 1) !== false) v.wake();
      });
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => {
      for (const mv of mon) if (mv.m) mv.m.lines = null;
      layout(v); v.wake();
    });
  }

  function step(dt) {
    if (!(dt > 0)) return;
    t += dt;
    for (const k of ["search", "empower"]) if (cflash[k] && cflash[k].until <= t) cflash[k] = null;
    searchTick(dt);
  }
  function atRest() {
    if (searching) return false;
    for (const k of ["search", "empower"]) if (cflash[k] && cflash[k].until > t) return false;
    return true;
  }

  function report() {
    const r = V ? V.canvas.getBoundingClientRect() : null, k = r ? r.width / V.W : 1;
    const at = q => ({ x: r.left + (q.x + q.w / 2) * k, y: r.top + (q.y + q.h / 2) * k, w: q.w * k, h: q.h * k });
    const targets = r ? { search: at(L.btn.search), empower: at(L.btn.empower) } : null;
    if (r) L.mons.forEach((q, i) => { targets["path" + (i + 1)] = at(q); });
    return {
      monitors: mon.map(m => m.st), missions: mon.map(m => m.m ? m.m.mods.length : 0),
      selected, searching, found, marker: !found, targets,
    };
  }

  P.register({ name: "vs-console", seed: 11, tick: 250, setup, step, draw, resize: layout, atRest, press, move });
  return { report };
})();


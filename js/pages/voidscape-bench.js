/* voidscape-bench.js — the VoidScape crafting bench as a stage toy ("vs-bench", Play.stage) in
   "The bench". Paints Forge.bench into the stage canvas. Parts never run out; four tiles
   pick the gun's base. Nothing animates at idle; only a flashing button needs frames. */
window.VoidBench = (function () {
  const P = window.Play, F = window.Forge;
  if (!P || !F) return { gun: () => (F ? F.gun() : null) };
  const B = F.bench;
  const BTN = [{ k: "add", y: 140 }, { k: "remove", y: 168 }, { k: "scrap", y: 196 }];   // bench-space button rows (forge.js)
  const BTN_W = 190, BTN_H = 24;

  // phone (a portrait box, under 553 px): two stacked bands, each the same B.draw clipped at its own scale.
  // top = modifier rows and picker (bench x 200-500, y 32-220), bottom = type, stats, buttons (x 0-190)
  const TOP = { x: 200, y: 32, w: 300, h: 188 }, LOW = { x: 0, y: 0, w: BTN_W, h: 220 };
  const ROW = 44, PAD = 10;   // button rows at 44 px pitch; the top band sits 10 px in from the stage frame

  let V = null, scale = 1, ox = 0, oy = 0, hover = -1, changed = false;
  let phone = false, s1 = 1, s2 = 1, a1x = 0, a1y = 0, a2x = 0, a2y = 0, grow = 8;   // grow: the picker hit grown up and down to 44 px

  function layout(v) {
    V = v;
    scale = Math.min(V.W * 0.86 / B.W, V.H * 0.8 / B.H, 2.4);
    ox = Math.round((V.W - B.W * scale) / 2);
    oy = Math.round((V.H - B.H * scale) / 2);
    phone = V.H > V.W;
    if (!phone) return;
    s1 = (V.W - 2 * PAD) / TOP.w; s2 = ROW / 28;
    grow = Math.max(8, (ROW - B.pick.h * s1) / 2);
    const gap = Math.max(0, (V.H - TOP.h * s1 - LOW.h * s2) / 3);
    a1x = PAD; a1y = Math.round(gap);
    a2x = Math.round((V.W - LOW.w * s2) / 2); a2y = Math.round(V.H - gap - LOW.h * s2);
  }
  // canvas-space hit rectangles on the phone, with the bench-space centre B.hit is called at
  function phoneTargets() {
    const t = [];
    B.bases.forEach((n, i) => {
      const q = pickRect(i);
      t.push({ k: n, x: a1x + (q.x - TOP.x) * s1, y: a1y + (q.y - TOP.y) * s1 - grow, w: q.w * s1, h: q.h * s1 + 2 * grow, lx: q.x + q.w / 2, ly: q.y + q.h / 2 });
    });
    BTN.forEach(b => t.push({ k: b.k, x: a2x, y: a2y + (b.y + BTN_H / 2) * s2 - ROW / 2, w: BTN_W * s2, h: ROW, lx: BTN_W / 2, ly: b.y + BTN_H / 2 }));
    return t;
  }
  const phoneAt = (x, y) => phoneTargets().findIndex(q => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h);
  function setup(v) { layout(v); }

  function step(dt) { B.step(dt); }
  function atRest() { return !B.lively(); }

  function bracket(ctx) {
    const b = BTN[0], L = 8, T = 2, pad = 4;
    if (phone) {
      const q = phoneTargets()[B.bases.length];
      P.bracket(ctx, q.x - pad, q.y, q.x + q.w + pad, q.y + q.h, { len: L, thick: T });
      return;
    }
    const l = ox + (-pad) * scale, t = oy + (b.y - pad) * scale;
    const r = ox + (BTN_W + pad) * scale, bt = oy + (b.y + BTN_H + pad) * scale;
    P.bracket(ctx, l, t, r, bt, { len: L, thick: T });
  }

  function band(ctx, R, ax, ay, s) {
    ctx.save();
    ctx.beginPath(); ctx.rect(ax, ay, R.w * s, R.h * s); ctx.clip();
    ctx.translate(ax - R.x * s, ay - R.y * s);
    ctx.scale(s, s);
    B.draw(ctx, 0, 0);
    ctx.restore();
  }

  function draw(ctx) {
    if (phone) {
      band(ctx, TOP, a1x, a1y, s1);
      band(ctx, LOW, a2x, a2y, s2);
      if (!changed) bracket(ctx);
      return;
    }
    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);
    B.draw(ctx, 0, 0);
    ctx.restore();
    if (!changed) bracket(ctx);
  }

  const buttonAt = (x, y) => BTN.findIndex(b => x >= ox && x <= ox + BTN_W * scale && y >= oy + b.y * scale && y <= oy + (b.y + BTN_H) * scale);
  const pickRect = i => ({ x: B.pick.x + i * B.pick.step, y: B.pick.y, w: B.pick.w, h: B.pick.h });
  const local =(x, y) => ({ x: (x - ox) / scale, y: (y - oy) / scale });

  function press(x, y) {
    if (phone) {
      const q = phoneTargets()[phoneAt(x, y)];
      return !!q && !!B.hit(q.lx, q.ly);
    }
    const p = local(x, y);
    return !!B.hit(p.x, p.y);
  }
  function move(x, y) {
    const p = local(x, y);
    const h = phone ? phoneAt(x, y) : buttonAt(x, y);
    V.cursor(phone ? h >= 0 : B.over(p.x, p.y));
    if (h === hover) return false;
    hover = h;
    return true;
  }

  // a finished bench change
  document.addEventListener("forge:gun", function () {
    changed = true;
    document.dispatchEvent(new CustomEvent("voidbench:gun"));
  });

  function report() {
    const g = F.gun();
    const r = V ? V.canvas.getBoundingClientRect() : null, k = r ? r.width / V.W : 1;
    const at = b => ({ x: r.left + (ox + BTN_W / 2 * scale) * k, y: r.top + (oy + (b.y + BTN_H / 2) * scale) * k });
    const pickAt = i => { const q = pickRect(i); return { x: r.left + (ox + (q.x + q.w / 2) * scale) * k, y: r.top + (oy + (q.y + q.h / 2) * scale) * k, w: q.w * scale * k, h: q.h * scale * k }; };
    const picker = {};
    if (r) B.bases.forEach((n, i) => { picker[n] = pickAt(i); });
    if (r && phone) {
      const t = {};
      phoneTargets().forEach(q => { t[q.k] = { x: r.left + (q.x + q.w / 2) * k, y: r.top + (q.y + q.h / 2) * k, w: q.w * k, h: q.h * k }; });
      return { gun: { type: g.type, level: g.level, mods: g.mods.length, base: B.baseOf(g.type) }, parts: null, marker: !changed, targets: t };
    }
    return {
      gun: { type: g.type, level: g.level, mods: g.mods.length, base: B.baseOf(g.type) },
      parts: null,
      marker: !changed,
      targets: r ? Object.assign({ add: at(BTN[0]), remove: at(BTN[1]), scrap: at(BTN[2]) }, picker) : null,
    };
  }

  P.register({ name: "vs-bench", seed: 9, tick: 250, setup, step, draw, resize: layout, atRest, press, move });
  return { gun: () => F.gun(), report };
})();

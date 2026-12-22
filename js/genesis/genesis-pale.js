/* genesis-pale.js: the pale body inside the burst titan (trade seconds, 9.8 to 14.7). It sinks and tips where the hill stood, falls, lies still, heaves, splits, and breaks open plate by plate as what was inside straightens. Pure function of tt. */
window.GenPale = (function () {
  const G = window.Gen;
  const LIGHT = "#6b6f73", DARK = "#3d4043", HOLLOW = "#1c1e20";
  const S = 0.9, AT = -60;   // size, and where it lies: px from the centre
  const OUT = 9.8, LAND = 11.4, SPLIT = 12.9, BREAK = 13.7;

  /* RoughPale's shape (local: x from its middle, y from the ground) cut into six plates. Each cut runs top, under-side line, bottom. */
  const CUTS = [
    { top: [[-165, -26]], low: [[-165, -26]] },
    { top: [[-118, -92], [-108, -66], [-104, -39]], low: [[-104, -39], [-90, -26], [-96, -14]] },
    { top: [[-62, -96], [-54, -78], [-48, -56]], low: [[-48, -56], [-60, -28], [-56, 0]] },
    { top: [[-6, -104], [-14, -70], [-4, -42]], low: [[-4, -42], [-16, -24], [-22, -2]] },
    { top: [[60, -96], [44, -80], [52, -53]], low: [[52, -53], [40, -28], [58, 0]] },   // the split
    { top: [[92, -104], [112, -76], [104, -48]], low: [[104, -48], [90, -24], [96, -4]] },
    { top: [[165, -58]], low: [[165, -58], [150, -24], [164, 0]] },
  ];
  const TOP = [[[-152, -72]], [[-84, -80]], [[-30, -130]], [[22, -112]], [], [[128, -74]]];
  const UNDER = [[[-118, -44]], [[-90, -34]], [], [[34, -58]], [[88, -44]], [[122, -52]]];
  const FOOT = [[[-140, 0]], [], [], [], [], []];
  const PLATES = TOP.map((top, i) => {
    const a = CUTS[i], b = CUTS[i + 1], under = UNDER[i];
    return {
      light: [...a.top, ...top, ...b.top, ...under.slice().reverse()],
      whole: [...a.top, ...top, ...b.top, ...b.low, ...FOOT[i].slice().reverse(), ...a.low.slice().reverse()],
    };
  });
  const LEFT = 4;   // plates 0 to 3 are the left half
  const ORDER = [5, 4, 2, 0, 1, 3];   // which goes when: the two at the split first, the outer ends last

  const clamp = (v) => Math.max(0, Math.min(1, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const deck = () => 0.64 * G.H;

  function fill(ctx, pts, col) {
    ctx.beginPath();
    pts.forEach((v, i) => i ? ctx.lineTo(v[0], v[1]) : ctx.moveTo(v[0], v[1]));
    ctx.closePath();
    ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.lineJoin = "bevel";   // the stroke shuts the seams between plates
    ctx.fill(); ctx.stroke();
  }

  /* rotate the context about a local point */
  function about(ctx, p, rot) { ctx.translate(p[0], p[1]); ctx.rotate(rot); ctx.translate(-p[0], -p[1]); }

  /* the heave: the back plates hinge up and settle */
  function lift(tt) {
    const h = (t0, dur, deg) => tt > t0 && tt < t0 + dur ? deg * Math.sin(Math.PI * (tt - t0) / dur) : 0;
    return (h(12.25, 0.36, 10) + h(12.6, 0.3, 17)) * Math.PI / 180;
  }

  /* plate i's way off once it breaks: tips outward, slides off the front edge, drops out of the picture; false once gone */
  function fling(ctx, i, tt) {
    const k = clamp((tt - BREAK - 0.1 * ORDER[i]) / 0.5);
    if (k >= 1) return false;
    if (k > 0) {
      const w = PLATES[i].whole, mx = w.reduce((s, v) => s + v[0], 0) / w.length;
      const out = i < LEFT ? -1 : 1, drop = (G.H - deck()) / S + 220;   // 220: the plate's own height, to clear the bottom edge
      ctx.translate(mx + 90 * out * k * k, drop * k * k);
      ctx.rotate(0.7 * out * k * k);
      ctx.translate(-mx, 0);
    }
    return true;
  }

  function plate(ctx, i, tt) {
    ctx.save();
    if (!fling(ctx, i, tt)) { ctx.restore(); return; }
    fill(ctx, PLATES[i].whole, DARK);
    const a = lift(tt);
    if (a && i >= 1 && i <= 4) {
      const c = i < LEFT ? CUTS[i] : CUTS[i + 1];
      about(ctx, c.top[c.top.length - 1], i < LEFT ? -a : a);
    }
    fill(ctx, PLATES[i].light, LIGHT);
    ctx.restore();
  }

  /* how each half sits once split: tipped out onto its outer end, 14 degrees between them */
  const HALF = [{ pivot: [-140, 0], deg: -5, dx: -8 }, { pivot: [164, 0], deg: 9, dx: 10 }];
  const open = (tt) => { const k = clamp((tt - SPLIT) / 0.4); return k * k * (3 - 2 * k); };

  function tip(ctx, side, k) {
    const h = HALF[side];
    ctx.translate(h.dx * k, 0);
    about(ctx, h.pivot, h.deg * k * Math.PI / 180);
  }

  function half(ctx, side, tt) {
    ctx.save();
    tip(ctx, side, open(tt));
    for (let i = side ? LEFT : 0; i < (side ? PLATES.length : LEFT); i++) plate(ctx, i, tt);
    ctx.restore();
  }

  /* the dark inside, strung between the two cut edges; a rigid piece of its own at the break */
  function hollow(ctx, tt) {
    const k = open(tt);
    if (!k) return;
    const cut = [...CUTS[LEFT].top, ...CUTS[LEFT].low.slice(1)];
    const moved = (side) => cut.map((v) => {
      const h = HALF[side], a = h.deg * k * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), x = v[0] - h.pivot[0], y = v[1] - h.pivot[1];
      return [h.pivot[0] + h.dx * k + x * c - y * s, h.pivot[1] + x * s + y * c];
    });
    ctx.save();
    if (fling(ctx, LEFT, tt)) fill(ctx, [...moved(0), ...moved(1).reverse()], HOLLOW);   // leaves with the plate right of the split
    ctx.restore();
  }

  /* where the whole body is: upright in the chest, sinking and tipping ever faster, one rock, then flat on the deck */
  function place(ctx, tt) {
    const u = clamp((tt - OUT) / (LAND - OUT)), run = u ** 5;   // run: the part that gathers into the fall
    const k = lerp(run, u, 0.15), rot = -Math.PI / 2 * (1 - k);   // 0.15, 0.3: the slow share of the turn and of the sink
    const c = Math.cos(rot), s = Math.sin(rot);
    let low = 0;   // the lowest point under its middle, so it never sinks through the deck
    for (const p of PLATES) for (const v of p.whole) low = Math.max(low, (v[0] * s + (v[1] + 65) * c) * S);
    const x = G.sx(0) + AT * k, y = Math.min(lerp(0.34 * G.H, deck() - 65 * S, lerp(run, u, 0.3)), deck() - low);
    ctx.translate(x, y); ctx.rotate(rot); ctx.scale(S, S); ctx.translate(0, 65);
    const rock = clamp((tt - LAND) / 0.2);
    if (rock > 0 && rock < 1) about(ctx, [164, 0], 0.07 * Math.sin(Math.PI * rock));
  }

  const live = (tt) => !G.reduced && tt >= 9.8 && tt < BREAK + 1;

  /* under the births: the whole body until it splits, then the hollow and the right half */
  function back(ctx, tt) {
    if (!live(tt)) return;
    ctx.save();
    place(ctx, tt);
    if (tt < SPLIT) { for (let i = 0; i < PLATES.length; i++) plate(ctx, i, tt); }
    else { hollow(ctx, tt); half(ctx, 1, tt); }
    ctx.restore();
  }

  /* over the births: the left half, so what climbs out comes from between them */
  function front(ctx, tt) {
    if (!live(tt) || tt < SPLIT) return;
    ctx.save();
    place(ctx, tt);
    half(ctx, 0, tt);
    ctx.restore();
  }

  function mouth() { return { x: G.sx(0) + AT + 65 * S, y: deck() - 88 * S }; }

  return { back, front, mouth, ready: true };
})();

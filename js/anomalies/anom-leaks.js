/* anomalies: leaks family. 23 Missing Name: a label hangs in space, its leader pointing at nothing. */
(function () {
  "use strict";

  const A = window.Anomalies;
  const NAME = "<unnamed 0x00>", FONT = '500 18px "IBM Plex Mono", monospace';

  /* one flat step darker than the backdrop, #0e1115 */
  const TONE = "#07090b";
  /* one form per sighting, each at its own size; maxW and maxH are of W and H */
  const FORMS = {
    patch: { scale: 1.4, maxW: 0.4, maxH: 0.42, eat: [0.6, 1.1], k: [0.5, 0.9] },
    scatter: { scale: 3, maxW: 1.4, maxH: 0.6, eat: [0.5, 0.9], k: [0.5, 0.9] },
    ribbon: { thick: 2.4, maxW: 0.85, maxH: 0.65, eat: [0.5, 0.9], k: [0.5, 0.9] },
    edge: { scale: 2.2, maxW: 1.6, maxH: 0.65, eat: [0.6, 1.2], k: [0.5, 0.9] },
  };
  const NAMES = Object.keys(FORMS);
  const UX = 0.738, UY = 0.675;   /* the leader's slope, as a unit step */

  const CLEAR = window.Anomalies.kit.CLEAR;
  const AREA = 0.015, ROLLS = 20;   // least kept mask in the clear view, of the screen; most rolls of the place

  /* share of the screen that the kept mask covers inside the clear view */
  function seen(S, v, M) {
    let n = 0;
    for (let i = 0; i < M.depth.length; i++) {
      if (!M.depth[i]) continue;
      const x = M.x + S.dx + (i % M.tw + 0.5) * M.cell, my = M.y + (Math.floor(i / M.tw) + 0.5) * M.cell;
      const y = S.flip ? v.H - my : my + S.dy;
      if (x >= CLEAR[0] * v.W && x <= CLEAR[2] * v.W && y >= CLEAR[1] * v.H && y <= CLEAR[3] * v.H) n++;
    }
    return n * M.cell * M.cell / (v.W * v.H);
  }

  /* how many separate pieces of some size (25 cells, 400 px at the least cell) the mask keeps */
  function apart(M) {
    const left = M.depth.slice(), tw = M.tw;
    let n = 0;
    for (let i = 0; i < left.length; i++) {
      if (!left[i]) continue;
      const open = [i];
      let size = 0;
      left[i] = 0;
      while (open.length) {
        const p = open.pop(), x = p % tw;
        size++;
        for (const q of [p - tw, p + tw, x ? p - 1 : -1, x < tw - 1 ? p + 1 : -1])
          if (left[q]) { left[q] = 0; open.push(q); }
      }
      if (size >= 25) n++;
    }
    return n;
  }

  /* how far to move one side of the box into the clear view; a side cut by the screen's edge stays on it */
  function into(a, len, from, to, full) {
    if (a <= 0.5 || a + len >= full - 0.5) return 0;
    return Math.round(len > to - from ? (from + to - len) / 2 - a : Math.max(from - a, Math.min(0, to - a - len)));
  }

  /* where this mask goes: an edge rooted at the bottom is turned over to hang from the top */
  function settle(S, v, M) {
    S.flip = M.form === "edge" && M.y + M.h >= v.H - 0.5;
    S.cut = M.x <= 0.5 || M.x + M.w >= v.W - 0.5;
    S.dx = into(M.x, M.w, CLEAR[0] * v.W, CLEAR[2] * v.W, v.W);
    S.dy = into(M.y, M.h, CLEAR[1] * v.H, CLEAR[3] * v.H, v.H);
  }

  /* the kept point of the patch nearest its box centre that a label can hang from, spiralling out; null if none */
  function seek(S, v, M) {
    const my = M.y + M.h / 2, cx = M.x + M.w / 2 + S.dx, cy = S.flip ? v.H - my : my + S.dy;
    for (let r = 0, max = Math.max(M.tw, M.th); r <= max; r++)
      for (let j = -r; j <= r; j++)
        for (let i = -r; i <= r; i += Math.abs(j) === r ? 1 : 2 * r) {
          const x = Math.round(cx + i * M.cell), y = Math.round(cy + j * M.cell);
          if (v.kit.foot.when(M, x - S.dx, S.flip ? v.H - y : y - S.dy) < 0) continue;
          for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
            const L = hang(S, v, x, y, a * S.sx, b * S.sy);
            if (L) return L;
          }
        }
    return null;
  }

  /* the label and leader hung off (ex, ey) toward (sx, sy); null unless wholly in the clear view and off the
     ship. lo and hi are how far it can drift and stay so */
  function hang(S, v, ex, ey, sx, sy) {
    const bx = Math.round(ex + sx * S.len * UX), y = Math.round(ey + sy * S.len * UY - 7.5);
    const x = sx > 0 ? bx + 6 : bx - 6 - S.w, far = sx > 0 ? x + S.w : x;
    const l = Math.min(far, bx, ex - 5), r = Math.max(far, bx, ex + 5);
    const t = Math.min(y - 15, ey - 7), b = Math.max(y + 8, ey + 7);
    let lo = CLEAR[0] * v.W - l, hi = CLEAR[2] * v.W - r;
    if (lo > 0 || hi < 0 || t < CLEAR[1] * v.H || b > CLEAR[3] * v.H) return null;
    const dy = Math.max(t - v.ship.y, v.ship.y - b, 0);
    if (dy < v.ship.r) {
      const half = Math.sqrt(v.ship.r * v.ship.r - dy * dy), from = v.ship.x - half - r, to = v.ship.x + half - l;
      if (from < 0 && to > 0) return null;
      if (from >= 0) hi = Math.min(hi, from);
      else lo = Math.max(lo, to);
    }
    return { x, y, far, bx, ex, ey, qx: ex - (sx > 0 ? 4.5 : 1.5), qy: ey + (sy < 0 ? 0.5 : -6.5), lo, hi };
  }

  /* a mask at a rolled place; no seed is the sighting's own */
  function place(S, v, seed) {
    const f = FORMS[S.form];
    return v.kit.foot.make(S, "leaks", v, {
      seed, form: S.form, cell: 4, stages: 4, gain: 2, eat: f.eat, k: f.k, scale: f.scale, thick: f.thick && f.thick * Math.min(1, v.W / v.H / 1.1),   // narrow screens: still a long thin shape
      maxW: f.maxW * v.W, maxH: f.maxH * v.H,
    });
  }

  function patch(ctx, S, v, shift) {
    const M = S.M, mask = v.kit.foot.at(M, Math.min(1, v.u / S.grow, (1 - v.u) / S.grow));
    if (!mask) return;
    const c = v.kit.scratch(230, M.tw, M.th), g = c.getContext("2d");
    g.save();
    g.clearRect(0, 0, M.tw, M.th);
    g.fillStyle = TONE;
    g.fillRect(0, 0, M.tw, M.th);
    g.globalCompositeOperation = "destination-in";
    g.drawImage(mask, 0, 0);
    g.restore();
    ctx.save();
    if (S.flip) {
      ctx.translate(0, v.H);
      ctx.scale(1, -1);
    }
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = v.a;
    ctx.drawImage(c, 0, 0, M.tw, M.th, M.x + S.dx + shift, M.y + S.dy, M.tw * M.cell, M.th * M.cell);
    ctx.restore();
  }

  A.reg({
    n: 23, name: "Missing Name", fam: "leaks", layer: "under", cost: 1, life: [5, 8], inst: "str", phone: true, still: true,
    line: () => "label received with no object · reads unnamed · points at clear space",
    start(S, v) {
      const r = v.kit.rng(S.seed ^ 0x23);
      S.w = 0; S.lab = null; S.sought = false;
      S.sx = r() < 0.5 ? -1 : 1; S.sy = r() < 0.5 ? -1 : 1;
      S.len = 50 + 60 * r();
      S.grow = 0.15 + 0.1 * r();
      S.rand = r;
      S.form = NAMES[Math.floor(r() * NAMES.length)];
      S.rolls = 0;
      S.M = null;
      S.dx = S.dy = 0; S.flip = S.cut = false;
    },
    under(ctx, S, v) {
      ctx.save();
      ctx.font = FONT;
      if (!S.w) S.w = Math.ceil(ctx.measureText(NAME).width);
      /* one build a frame at most: a roll is judged the frame after it, and a miss is rolled again */
      if (!S.M) {
        S.rolls = 1;
        S.M = place(S, v);
      } else if (!S.sought && S.M.ok) {
        settle(S, v, S.M);
        const last = S.rolls >= ROLLS;   // the last roll is taken as it is
        const good = last || seen(S, v, S.M) >= AREA && (S.form !== "scatter" || apart(S.M) >= 3);
        const L = good ? seek(S, v, S.M) : null;
        if (L || last) {
          S.sought = true;
          S.lab = L;
        } else {
          S.rolls++;
          S.M = place(S, v, Math.floor(S.rand() * 4294967296));
        }
      }
      if (!S.sought && S.M.ok) {   // still rolling: nothing to show yet
        ctx.restore();
        return;
      }
      const drift = v.kit.drift(S, v, 0.15) * 0.5;
      let L = S.lab, shift = 0;
      if (L) {
        shift = S.cut ? 0 : Math.round(Math.max(L.lo, Math.min(L.hi, drift)));   // drifting a cut side would bare it
        patch(ctx, S, v, shift);
      } else {   // no pattern, so no patch: the label at its own place
        const x = Math.round(Math.max(90, Math.min(v.W - S.w - 12, v.W * 0.63 + drift))), y = Math.round(v.H * 0.23);
        L = { x, y, far: x + S.w, bx: x - 6, ex: x - 70, ey: y + 66, qx: x - 74.5, qy: y + 66.5 };
      }
      ctx.globalAlpha = v.a * 0.5;   // the kit's cap for the cold white
      ctx.fillStyle = ctx.strokeStyle = v.kit.COL.pale;
      ctx.textBaseline = "alphabetic";
      ctx.fillText(NAME, L.x + shift, L.y);
      /* underline, elbow, leader, and a small open end at clear space */
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(L.far + shift, L.y + 7.5);
      ctx.lineTo(L.bx + shift, L.y + 7.5);
      ctx.lineTo(L.ex + shift, L.ey);
      ctx.stroke();
      ctx.strokeRect(L.qx + shift, L.qy, 6, 6);
      ctx.restore();
    },
  });
})();

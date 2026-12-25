/* Torn: the cream paper behind the game page links (.torn, on hover) and the red one behind the key words in the text (main.case .key, always), css/game-pages.css:
   24 hand-made shapes, dealt in page order; none repeats until all 24 are used.
   Units: px on a 48 px tall strip. Everything scales by height / 48, never by width: a longer strip only gets a longer middle.
   Shape: l, r  the ends, top to bottom, [inset from that end, y]
          t, b  the long edges, [x, depth into the paper]; x < 0 counts from the right end
          g     the worn grain [left width, right width], tilt in degrees; a negative grain is turned upside down
   Ends are calmed when drawn (mask: calm 0.55, soft 0.45), so a deep end never sticks far out of a thin rim; the numbers below stay as drawn.
   The key-word paper is 31 px tall (0.65 of the strip), so the grain and cuts read like the top bar's pressed tab (owner 2026-12-24).
   Torn.shapes; Torn.mask(shape, w, h, pad, dpr) canvas, drawn straight (CSS turns it); Torn.deal(n) n different shapes; Torn.apply(root) */
(function () {
  "use strict";
  const SHAPES = [
    { name: "tongue",    l: [[4,2],[1,9],[3,24],[0,35],[5,48]], r: [[19,0],[16,9],[18,15],[3,18],[0,24],[4,31],[17,34],[14,43],[18,48]], t: [[38,1],[43,3.5],[47,0]], b: [[60,1]], g: [20,7], tilt: -1.4 },
    { name: "wedge",     l: [[3,0],[0,6],[2,30],[0,44],[4,48]], r: [[5,7],[1,11],[4,25],[2,38],[7,42]], t: [[52,1],[-40,5]], b: [[34,0],[38,3],[44,0],[-34,4]], g: [-24,9], tilt: 1.1 },
    { name: "cut corner",l: [[8,1],[2,6],[4,20],[0,31],[3,48]], r: [[27,0],[21,3],[9,14],[7,20],[1,26],[3,38],[0,48]], t: [[30,0]], b: [[-52,0],[-46,3.5],[-43,0]], g: [16,-12], tilt: 1.8 },
    { name: "bite",      l: [[2,0],[0,11],[5,15],[17,21],[15,28],[4,32],[1,43],[5,48]], r: [[7,1],[1,5],[3,22],[0,36],[4,48]], t: [[-42,0],[-37,3],[-34,1]], b: [[46,2]], g: [8,21], tilt: -1 },
    { name: "leaning",   l: [[19,0],[15,8],[13,19],[6,33],[4,41],[0,48]], r: [[0,0],[3,9],[7,21],[12,30],[13,41],[19,48]], t: [[58,1.5]], b: [[-60,0],[-55,2.5],[-49,0.5]], g: [9,-13], tilt: 0.8 },
    { name: "stairs",    l: [[6,0],[1,4],[3,27],[0,46],[2,48]], r: [[18,0],[17,13],[10,15],[11,29],[3,32],[0,41],[2,48]], t: [[44,0],[47,2.5],[54,0]], b: [], g: [-22,6], tilt: -2 },
    { name: "dry brush", l: [[2,1],[0,14],[3,30],[1,47]], r: [[3,0],[0,19],[2,37],[4,48]], t: [[-62,1.5]], b: [[40,1]], g: [46,38], tilt: 1.3 },
    { name: "point",     l: [[7,0],[3,7],[5,26],[1,42],[6,48]], r: [[13,0],[9,5],[6,13],[1,17],[0,24],[7,30],[9,39],[19,48]], t: [], b: [[36,0],[42,3.5],[45,0]], g: [18,-10], tilt: -0.9 },
    { name: "split",     l: [[3,0],[0,9],[2,40],[7,48]], r: [[3,0],[0,7],[2,14],[12,19],[13,25],[7,29],[5,36],[1,41],[6,48]], t: [[50,0],[56,2.5],[59,0.5]], b: [[-58,1.5]], g: [-26,5], tilt: 1.6 },
    { name: "low strip", l: [[5,0],[1,6],[4,24],[2,41],[3,48]], r: [[4,0],[0,12],[3,27],[1,38],[2,42]], t: [[34,1]], b: [[-74,0],[-69,5.5],[-44,6.5],[-20,5.5]], g: [21,15], tilt: -1.7 },
    { name: "peeled",    l: [[4,6],[0,12],[3,29],[1,44],[5,48]], r: [[8,0],[2,4],[4,18],[0,33],[3,48]], t: [[20,5.5],[46,6.5],[53,0.5]], b: [[-36,0],[-33,2.5],[-27,0]], g: [17,-20], tilt: 1.2 },
    { name: "chewed",    l: [[7,0],[2,6],[4,14],[11,18],[13,24],[8,27],[7,36],[1,40],[4,48]], r: [[5,0],[0,8],[3,34],[1,48]], t: [[-48,1.5]], b: [[54,0],[59,3],[66,0.5]], g: [13,24], tilt: -1.3 },
    { name: "worn round",l: [[13,0],[5,4],[1,13],[0,29],[4,41],[12,48]], r: [[11,1],[4,6],[0,18],[1,33],[6,43],[14,48]], t: [[-54,0.5]], b: [[42,1.5]], g: [28,25], tilt: 0.9 },
    { name: "hook",      l: [[3,0],[0,18],[4,33],[2,48]], r: [[14,0],[12,11],[16,22],[13,30],[7,35],[0,38],[2,45],[5,48]], t: [[-50,0],[-46,3.5],[-41,0]], b: [], g: [-19,8], tilt: -1.9 },
    { name: "high hook", l: [[2,0],[0,8],[8,13],[15,19],[11,31],[14,40],[10,48]], r: [[6,0],[1,6],[3,29],[0,40],[7,48]], t: [], b: [[-44,0],[-38,3],[-35,0.5]], g: [7,-22], tilt: 1.5 },
    { name: "waist",     l: [[1,0],[3,14],[0,26],[4,37],[1,48]], r: [[2,0],[5,11],[1,24],[4,40],[0,48]], t: [[24,2.5],[62,4],[-28,2]], b: [[30,3],[-56,4.5],[-22,1.5]], g: [15,13], tilt: 1 },
    { name: "belly",     l: [[10,6],[3,10],[0,23],[5,34],[9,43]], r: [[8,5],[2,12],[4,25],[0,34],[11,44]], t: [[40,0.5],[-46,0]], b: [[48,0],[-40,1]], g: [-20,17], tilt: -1.1 },
    { name: "crack",     l: [[5,0],[0,5],[3,22],[1,48]], r: [[2,0],[0,15],[4,29],[1,44],[6,48]], t: [[-24,0.5],[-19,5],[-18,11],[-15,6],[-10,0]], b: [[38,1.5]], g: [23,6], tilt: 1.7 },
    { name: "cracked low",l: [[6,0],[2,8],[0,31],[4,48]], r: [[9,0],[3,3],[1,24],[5,39],[0,48]], t: [[60,1.5]], b: [[10,0],[16,5],[18,10],[20,4],[27,0.5]], g: [9,-26], tilt: -0.8 },
    { name: "blade",     l: [[4,0],[0,10],[2,37],[5,48]], r: [[0,0],[5,5],[9,18],[17,31],[20,42],[27,48]], t: [[-66,0],[-60,2],[-57,0]], b: [], g: [-29,4], tilt: 1.4 },
    { name: "chipped",   l: [[18,0],[12,6],[9,5],[3,14],[0,27],[2,48]], r: [[4,0],[0,20],[3,36],[9,42],[12,48]], t: [], b: [[-50,1],[-45,3],[-42,0]], g: [12,18], tilt: -1.5 },
    { name: "torn step", l: [[15,0],[14,16],[5,19],[3,33],[0,38],[4,48]], r: [[3,0],[1,13],[5,25],[0,42],[2,48]], t: [[52,1.5]], b: [[44,0],[47,2.5],[53,0]], g: [7,-23], tilt: 1.9 },
    { name: "swallow",   l: [[2,0],[1,6],[5,13],[14,18],[16,24],[12,29],[9,38],[3,43],[1,48]], r: [[7,0],[2,5],[0,22],[3,48]], t: [[-38,0],[-35,2.5],[-29,0]], b: [[-64,1.5]], g: [10,27], tilt: -1.2 },
    { name: "ragged",    l: [[3,1],[0,16],[2,48]], r: [[7,0],[10,5],[7,13],[12,18],[11,24],[2,29],[0,38],[6,43],[4,48]], t: [[42,1]], b: [[34,0.5],[39,3.5],[43,0]], g: [-31,10], tilt: 0.9 }
  ];

  const base = document.currentScript ? new URL("../../art/wear/", document.currentScript.src).href : "../art/wear/";
  const img = {};
  const ready = Promise.all(["tab-tl", "tab-br"].map(function (n) {
    return new Promise(function (res) {
      const im = new Image();
      im.onload = function () { img[n] = im; res(); };
      im.onerror = function () { res(); };
      im.src = base + n + ".png";
    });
  }));

  /* pad: px of paper beside the words. Ends deeper than it are pressed in, so they never reach a letter. */
  function mask(S, w, h, pad, dpr) {
    const s = h / 48, W = w / s, k = Math.min(1, pad / (22 * s)), c = document.createElement("canvas");
    c.width = Math.ceil(w * dpr); c.height = Math.ceil(h * dpr);
    const g = c.getContext("2d"), at = function (x) { return x < 0 ? W + x : x; };
    const byX = function (a, b) { return a[0] - b[0]; };
    /* calmer ends (owner 2026-12-24, the tongue on "storm": "a bit extreme"): an end cuts freely through 0.55 of the paper beside the words (as drawn, before k presses it in), and past that its depth
       counts for under a half, so no tongue, hook or slant sticks far out of a thin rim. The shapes above keep the numbers they were drawn with. */
    const calm = Math.max(6, 0.55 * pad / s), soft = function (x) { return x > calm ? calm + (x - calm) * 0.45 : x; };
    const lx = function (p) { return [soft(p[0]) * k, p[1]]; }, rx = function (p) { return [W - soft(p[0]) * k, p[1]]; };
    /* on a short strip the marks counted from the left stay in the left half, the others in the right half */
    const edge = function (list, from, to) {
      return list.filter(function (p) { return p[0] < 0 ? -p[0] < W / 2 : p[0] < W / 2; })
        .map(function (p) { return [at(p[0]), p[1]]; }).filter(function (p) { return p[0] > from + 2 && p[0] < to - 2; }).sort(byX);
    };
    const L = S.l.map(lx), R = S.r.map(rx), last = L.length - 1, rl = R.length - 1;
    const pts = edge(S.t, L[0][0], R[0][0]).concat(R,
      edge(S.b, L[last][0], R[rl][0]).reverse().map(function (p) { return [p[0], 48 - p[1]]; }), L.slice().reverse());
    g.scale(c.width / W, c.height / 48);
    const most = Math.max(4, pad / s), gl = Math.min(Math.abs(S.g[0]) * k, most), gr = Math.min(Math.abs(S.g[1]) * k, most);   /* the grain stops at the words */
    g.fillRect(gl - 1.5, 0, W - gl - gr + 3, 48);   /* laps over the grain a little, so no seam shows */
    [["tab-tl", 0, gl, S.g[0] < 0], ["tab-br", W - gr, gr, S.g[1] < 0]].forEach(function (q) {
      if (!img[q[0]]) { g.fillRect(q[1], 0, q[2], 48); return; }
      g.save();
      if (q[3]) { g.translate(0, 48); g.scale(1, -1); }
      g.drawImage(img[q[0]], q[1], 0, q[2], 48);
      g.restore();
    });
    g.globalCompositeOperation = "destination-in";
    g.beginPath();
    pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); });
    g.closePath(); g.fill();
    return c;
  }

  function deal(n) {
    const left = SHAPES.slice(), out = [];
    while (out.length < n) {
      if (!left.length) left.push.apply(left, SHAPES.filter(function (S) { return out.slice(-6).indexOf(S) < 0; }));   /* a second round never starts with a shape just seen */
      out.push(left.splice(Math.floor(Math.random() * left.length), 1)[0]);
    }
    return out;
  }

  function paint(el) {
    const cs = getComputedStyle(el, "::before"), w = parseFloat(cs.width), h = parseFloat(cs.height), dpr = window.devicePixelRatio || 1;
    if (!(w > 0 && h > 0)) return;
    const key = Math.round(w) + "x" + Math.round(h) + "@" + dpr;
    if (el._tornKey === key) return;
    el._tornKey = key;
    const pad = Math.max(0, parseFloat(getComputedStyle(el).paddingLeft) - parseFloat(cs.left));
    el.style.setProperty("--torn", "url(" + mask(el._torn, w, h, pad, dpr).toDataURL() + ")");
    /* the lift of one end stays under an eighth of the height, so a long strip turns less */
    const cap = Math.asin(Math.min(1, 0.12 * h / w)) * 180 / Math.PI;
    el.style.setProperty("--torn-tilt", Math.max(-cap, Math.min(cap, el._torn.tilt)).toFixed(2) + "deg");
  }

  async function apply(root) {
    await ready;
    const els = Array.prototype.slice.call((root || document).querySelectorAll(".page-game main.case .key, .torn")), hand = deal(els.length);
    const ro = window.ResizeObserver ? new ResizeObserver(function (es) { es.forEach(function (e) { paint(e.target); }); }) : null;
    els.forEach(function (el, i) { if (!el._torn) el._torn = hand[i]; paint(el); if (ro) ro.observe(el); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { apply(); });
  else apply();

  window.Torn = { shapes: SHAPES, mask: mask, deal: deal, apply: apply, ready: ready };
})();

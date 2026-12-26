/* The warlocks' buildings for the Mainland cutscene: the bridge's three redrawn
   with many small parts so they read as bigger inside the same outline.
   Art units as in js/world/art/: origin base centre, y up is negative.
   About 8 screen px per unit at 1080. */
(function () {
  "use strict";

  const { poly, litShade, rect, circle } = Paint;
  const { band, arch, litRect } = LandKit;

  const fill = (g, pts, colour) => { poly(g, pts); g.fillStyle = colour; g.fill(); };
  const shaded = (g, pts, split, lit, shade) => litShade(g, () => poly(g, pts), split, lit, shade);
  /* many small rects [cx, yb, w, h] in one fill */
  function panes(g, list, colour) {
    g.beginPath();
    for (const [x, y, w, h] of list) g.rect(x - w / 2, y - h, w, h);
    g.fillStyle = colour;
    g.fill();
  }
  /* ragged footing under the base line, so a slope hides it */
  function skirt(g, x0, x1, lit, shade) {
    const w = x1 - x0;
    const pts = [[x0, 0.4], [x1, 0.4]];
    for (const [f, y] of [[0.95, 1.9], [0.84, 1.6], [0.73, 3], [0.6, 2.3], [0.46, 3.1], [0.33, 2.2], [0.2, 2.9], [0.07, 1.7]]) pts.push([x0 + f * w, y]);
    shaded(g, pts, x0 + 0.65 * w, lit, shade);
  }

  /* ===================== DAWN ===================== */
  const FD = { lit: "#a8452f", shade: "#6b2a1c", mortar: "#4a1d14", hole: "#1e0f0b", amber: "#c98a3e", stone: "#b8a58a", stoneShade: "#7a6a54", roof: "#4d2a26", roofShade: "#2e1916", sigil: "#f0d9a0", sigilShade: "#b89c62",
    low: "#963a27", lowShade: "#5c2116", mid: "#9e3f2b", midShade: "#63251a" };
  const FD_STONE = { lit: FD.stone, shade: FD.stoneShade };

  /* windows in groups [|x| centre, first row, rows, cols, left lit, right lit, row step] */
  const FD_DIM = [], FD_LIT = [];
  for (const [cx, y, rows, cols, litL, litR, step] of [
    [13, -8.4, 1, 4, 1, 0], [20.7, -8.4, 1, 4, 0, 1], [28.4, -8.4, 1, 3, 0, 0],
    [3, -15, 2, 3, 0, 1, 2.6], [10, -14.2, 3, 4, 0, 0, 2.6], [18.3, -13.8, 2, 4, 1, 0, 2.6], [22, -19, 2, 3, 0, 1, 1.9],
    [11.7, -25, 3, 3, 1, 0, 2.6], [15, -25, 2, 2, 0, 1, 2.6],
    [2.2, -43, 2, 4, 0, 1, 2.8], [7.3, -42.8, 2, 2, 1, 0, 2.8], [8.8, -35.4, 2, 1, 0, 0, 3],
    [1.6, -52.3, 2, 3, 1, 0, 2],
  ]) for (const s of [-1, 1]) for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const lit = (s < 0 ? litL : litR) && (r * 3 + c) % 5 !== 3;
    (lit ? FD_LIT : FD_DIM).push([s * cx + (c - (cols - 1) / 2) * 0.85, y - r * (step || 0), 0.32, 0.9]);
  }
  /* small windows inside some of the blind arches */
  for (const x of [-28.4, -20.7, -13, 14.9, 22.6, 30.3]) FD_LIT.push([x, -3.2, 0.32, 0.9]);

  /* towers [x, foot, eaves, half width, apex, window rows] */
  const FD_TOWERS = [
    [-30.5, -11, -18.6, 1.9, -24.5, 2], [30.5, -11, -17.2, 1.9, -23, 1],
    [-21, -22, -35, 2.6, -42, 4], [21, -22, -33.5, 2.6, -40.5, 5],
  ];
  for (const [x, foot, eaves, hw, , rows] of FD_TOWERS) for (let r = 0; r < rows; r++) for (const dx of [-0.6, 0.6]) {
    const y = foot - 2.2 - r * (foot - eaves - 3) / Math.max(1, rows - 1);
    ((r + (dx > 0) + (x > 0)) % 3 === 0 ? FD_LIT : FD_DIM).push([x + dx * hw / 1.9, y, 0.32, 0.9]);
  }
  const FD_FIRE = FD_LIT.filter((w, i) => i % 3 === 0);

  /* a setback tier: brick body, the shadow its cornice casts, stone band, merlons */
  function dawnTier(g, hw, foot, top, lit, shade) {
    litRect(g, -hw + 0.5, foot, hw - 0.5, top + 0.8, lit, shade);
    rect(g, -hw + 0.5, top + 0.8, hw - 0.5, top + 1.6, FD.mortar);
    band(g, 0, hw, top + 0.8, 0.8, FD_STONE);
    for (let x = -hw; x <= hw - 0.6; x += (2 * hw - 0.8) / Math.round(hw * 1.25)) {
      litRect(g, x, top, x + 0.8, top - 1, lit, shade);
    }
  }
  function dawnTower(g, [x, foot, eaves, hw, apex]) {
    litRect(g, x - hw, foot, x + hw, eaves, FD.lit, FD.shade);
    band(g, x, hw + 0.35, foot, 0.7, FD_STONE);
    band(g, x, hw + 0.35, eaves, 0.8, FD_STONE);
    shaded(g, [[x - hw - 0.5, eaves - 0.8], [x + hw + 0.5, eaves - 0.8], [x, apex]], x, FD.roof, FD.roofShade);
  }

  function paintDawn(g) {
    skirt(g, -34, 34, FD.stoneShade, "#4f4436");
    litRect(g, -33.2, 0.6, 33.2, -1.4, FD.stone, FD.stoneShade);

    // ground tier: fortress wall, blind arches, buttresses
    dawnTier(g, 33, -1.4, -11, FD.low, FD.lowShade);
    for (const x of [11.1, 13, 14.9, 18.8, 20.7, 22.6, 26.5, 28.4, 30.3]) for (const s of [-1, 1]) arch(g, s * x, -1.4, 1.4, 5.8, FD.mortar);
    for (const x of [-32.2, -24.6, -16.8, -9, 9, 16.8, 24.6, 32.2]) {
      shaded(g, [[x - 0.8, -1.4], [x + 0.8, -1.4], [x + 0.55, -9.4], [x - 0.55, -9.4]], x + 0.1, FD.low, FD.mortar);
      shaded(g, [[x - 0.65, -9.4], [x + 0.65, -9.4], [x, -10.6]], x, FD.stone, FD.stoneShade);
    }

    // second and third tiers
    dawnTier(g, 25, -11, -22, FD.low, FD.lowShade);
    dawnTier(g, 17.5, -22, -33, FD.mid, FD.midShade);

    // the old keep's shaft, and the brick buttresses leaning up to it
    litRect(g, -10, -33, 10, -49, FD.lit, FD.shade);
    for (const s of [-1, 1]) {
      shaded(g, [[s * 20, -22], [s * 18, -22], [s * 9.8, -40.5], [s * 9.8, -43.2]], s < 0 ? 0 : -12, FD.mid, FD.midShade);
      shaded(g, [[s * 16, -33], [s * 14, -33], [s * 9.8, -44.3], [s * 9.8, -47]], s < 0 ? 0 : -12, FD.mid, FD.midShade);
    }

    // two tall towers on the second tier, two low ones on the corners
    for (const tw of FD_TOWERS) dawnTower(g, tw);

    // slim corner turrets of the keep
    for (const x of [-10.2, 10.2]) dawnTower(g, [x, -33, -48, 1.2, -55]);

    // the flat brick field behind the emblem
    shaded(g, [[-8.6, -24.6], [8.6, -24.6], [8.6, -42], [-8.6, -42]], 3, FD.lit, FD.shade);
    rect(g, -8.6, -23.8, 8.6, -24.6, FD.mortar);

    // battlement: corbels, parapet, small merlons
    litRect(g, -11, -48.4, 11, -49.5, FD.stone, FD.stoneShade);
    panes(g, [-9, -7.5, -6, -4.5, -3, -1.5, 0, 1.5, 3, 4.5, 6, 7.5, 9].map((x) => [x, -47.6, 0.6, 0.8]), FD.stoneShade);
    litRect(g, -11, -49.5, 11, -50.6, FD.lit, FD.shade);
    for (let i = 0; i < 12; i++) {
      const x = -11 + i * 1.9;
      litRect(g, x, -50.6, x + 1.1, -52, FD.lit, FD.shade);
    }

    // top turret and roof
    litRect(g, -4, -50.6, 4, -55.5, FD.lit, FD.shade);
    band(g, 0, 4.8, -55.5, 0.8, FD_STONE);
    shaded(g, [[-5.4, -56.3], [5.4, -56.3], [0, -63]], 0, FD.roof, FD.roofShade);
    rect(g, -0.12, -62.6, 0.12, -65, FD.roofShade);

    // tall gate, warm light inside, and the broad stair
    arch(g, 0, -2, 9, 10, FD.stone);
    arch(g, 0, -2, 6.6, 8.8, FD.hole);
    arch(g, 0, -2, 5, 7.6, FD.amber);
    arch(g, 0, -2, 2.8, 5, "#e8a54a");
    panes(g, [[-1.3, -2, 0.3, 6.6], [0, -2, 0.3, 7.6], [1.3, -2, 0.3, 6.6]], FD.mortar);
    for (let i = 0; i < 6; i++) {
      const y = 2.2 - i * 0.7, hw = 9 - i * 0.8;
      rect(g, -hw, y, hw, y - 0.7, FD.stone);
      rect(g, -hw, y, hw, y - 0.25, FD.stoneShade);
    }

    panes(g, FD_DIM, FD.hole);
    panes(g, FD_LIT, FD.amber);

    // Mordrial roundel, deep stone ring
    g.save();
    g.translate(0, -33.5);
    g.scale(6.5 / 4.15, 6.5 / 4.15);
    circle(g, 0, 0, 4.15, FD.stone);
    g.save();
    g.beginPath();
    g.arc(0, 0, 4.15, 0, Math.PI * 2);
    g.clip();
    rect(g, 1.2, 5.6, 6, -6.4, FD.stoneShade);
    g.restore();
    circle(g, 0, 0, 3.6, FD.stoneShade);
    circle(g, 0, 0, 3.15, FD.hole);
    g.scale(0.66, 0.66);
    g.translate(0, 32.5);
    litShade(g, () => {
      g.beginPath();
      g.arc(0, -36.4, 0.9, 0, Math.PI * 2);
    }, 0.3, FD.sigil, FD.sigilShade);
    shaded(g, [[-4.1, -34.9], [-0.8, -35.3], [0.8, -35.3], [4.1, -34.9], [4.1, -34.3], [0.8, -34.2], [-0.8, -34.2], [-4.1, -34.3]], 0.3, FD.sigil, FD.sigilShade);
    shaded(g, [[-0.8, -35.3], [0.8, -35.3], [1.0, -31.5], [1.6, -28.3], [-1.6, -28.3], [-1.0, -31.5]], 0.3, FD.sigil, FD.sigilShade);
    g.restore();
  }

  function liveDawn(g, px, t, a) {
    const w = Math.sin(t * 2.2);
    fill(g, [[0.1, -65], [2.4, -64.6 + 0.3 * w], [4.4, -64.4 + 0.5 * w], [2.4, -63.8 + 0.3 * w], [0.1, -63.6]], FD.lit);

    g.globalAlpha = a * (0.55 + 0.25 * Math.sin(t * 1.9));
    panes(g, FD_FIRE, "#e8a54a");

    g.globalCompositeOperation = "source-over";
    g.globalAlpha = a;
  }

  /* ===================== GORE ===================== */
  const GL = { lit: "#5b5553", shade: "#2f2a2a", rib: "#726966", band: "#47403e", bandShade: "#231e1e", hole: "#120a0b", seam: "#ff4a2a" };
  // [baseX, height, baseHalfWidth, twistAmp, phase]
  const GL_SPIRES = [[-3, 58, 4.3, 1.4, 0.0], [-9, 44, 3.3, 1.0, 1.3], [4, 50, 3.8, -1.2, 2.6], [10, 36, 2.9, 0.8, 3.9]];

  function spireAt(sp, f) {
    const [baseX, height, hw, twistAmp, phase] = sp;
    return { x: baseX + Math.sin(f * 4 + phase) * twistAmp * f, y: -height * f, hw: hw * Math.pow(1 - f, 1.5) + 0.12 * (1 - f) };
  }
  const spireX = (i, y) => spireAt(GL_SPIRES[i], -y / GL_SPIRES[i][1]).x;

  function paintSpire(g, sp) {
    const N = 10;
    const pts = [];
    for (let k = 0; k <= N; k++) pts.push(spireAt(sp, k / N));
    const side = (m) => pts.map((p) => [p.x + m * p.hw, p.y]);
    for (let k = 0; k < N; k++) {
      const p = pts[k], q = pts[k + 1];
      shaded(g, [[p.x - p.hw, p.y], [p.x + p.hw, p.y], [q.x + q.hw, q.y], [q.x - q.hw, q.y]], p.x + 0.3 * p.hw, GL.lit, GL.shade);
    }
    // ribs
    for (const [m0, m1, colour] of [[-0.62, -0.48, GL.rib], [-0.08, 0.06, GL.shade], [0.64, 0.76, GL.band]]) {
      fill(g, side(m0).slice(0, -2).concat(side(m1).slice(0, -2).reverse()), colour);
    }
    // bands, closer and finer toward the top
    [0.14, 0.27, 0.39, 0.5, 0.6, 0.69, 0.77, 0.84].forEach((f, i) => {
      const p = spireAt(sp, f), h = 0.7 - 0.55 * f, o = 0.4 - 0.25 * f;
      shaded(g, [[p.x - p.hw - o, p.y], [p.x + p.hw + o, p.y], [p.x + p.hw + o, p.y - h], [p.x - p.hw - o, p.y - h]], p.x + 0.3 * p.hw, GL.rib, GL.bandShade);
      if (i % 2) {
        const r = 1.3 - f;
        for (const s of [-1, 1]) {
          const x = p.x + s * (p.hw + o);
          fill(g, [[x, p.y], [x, p.y - h], [x + s * r, p.y - h - r]], s < 0 ? GL.band : GL.bandShade);
        }
      }
    });
    // rows of red slits
    const slits = [];
    for (const f of [0.2, 0.33, 0.445, 0.55, 0.645, 0.73]) {
      const p = spireAt(sp, f), n = Math.max(1, Math.floor(p.hw * 1.3));
      for (let j = 0; j < n; j++) slits.push([p.x + (j - (n - 1) / 2) * 0.75, p.y, 0.26, 1.3 - f]);
    }
    panes(g, slits, GL.seam);
  }

  /* a pointed opening */
  function lancet(g, cx, yb, hw, h) {
    g.beginPath();
    g.moveTo(cx - hw, yb);
    g.lineTo(cx - hw, yb - h * 0.6);
    g.quadraticCurveTo(cx - hw, yb - h * 0.85, cx, yb - h);
    g.quadraticCurveTo(cx + hw, yb - h * 0.85, cx + hw, yb - h * 0.6);
    g.lineTo(cx + hw, yb);
    g.closePath();
  }

  function paintGore(g) {
    skirt(g, -13, 14, GL.bandShade, "#161212");

    // flying struts, from the base up to the outer spires
    for (const [x, i, y] of [[-13, 1, -15], [14, 3, -13], [-12.4, 1, -8], [13.4, 3, -7]]) {
      const xb = spireX(i, y);
      fill(g, [[x, -2], [x + (x < 0 ? 0.6 : -0.6), -2], [xb, y], [xb, y - 0.6]], GL.band);
      rect(g, x + (x < 0 ? 0 : -0.7), -2, x + (x < 0 ? 0.7 : 0), -4.2, GL.band);
      fill(g, [[x + (x < 0 ? 0 : -0.7), -4.2], [x + (x < 0 ? 0.7 : 0), -4.2], [x + (x < 0 ? 0.35 : -0.35), -5.8]], GL.bandShade);
    }

    for (const i of [1, 3, 2, 0]) paintSpire(g, GL_SPIRES[i]);
    // blunt needle so the tallest tip still reads at its full height
    const tip = spireAt(GL_SPIRES[0], 1);
    fill(g, [[tip.x - 0.22, -56], [tip.x + 0.22, -56], [tip.x + 0.1, -58], [tip.x - 0.1, -58]], GL.lit);

    // thin bridges with hung struts
    for (const [i, j, y] of [[1, 0, -23], [0, 2, -31], [2, 3, -18]]) {
      const x0 = spireX(i, y), x1 = spireX(j, y), m = (x0 + x1) / 2;
      rect(g, x0, y, x1, y - 0.45, GL.rib);
      fill(g, [[x0, y + 2], [m, y], [x1, y + 2], [x1, y + 1.55], [m, y - 0.0], [x0, y + 1.55]], GL.bandShade);
      const posts = [];
      for (let x = x0 + 0.8; x < x1 - 0.4; x += 0.8) posts.push([x, y - 0.45, 0.16, 0.6]);
      panes(g, posts, GL.band);
    }

    // the engine front: gable, pinnacles, furnace arch
    shaded(g, [[-6.4, -2], [6.8, -2], [6.8, -10], [0.2, -16], [-6.4, -10]], 2.6, GL.band, GL.bandShade);
    fill(g, [[-6.9, -10], [0.2, -16.6], [7.3, -10], [6.4, -9.8], [0.2, -15.5], [-6, -9.8]], GL.rib);
    for (const x of [-6, -3.9, 4.3, 6.4]) {
      litRect(g, x - 0.45, -2, x + 0.45, -11, GL.lit, GL.shade);
      shaded(g, [[x - 0.55, -11], [x + 0.55, -11], [x, -14]], x, GL.lit, GL.shade);
    }
    lancet(g, 0.2, -2, 3.2, 11.4);
    g.fillStyle = GL.rib;
    g.fill();
    lancet(g, 0.2, -2, 2.6, 10.6);
    g.fillStyle = GL.hole;
    g.fill();
    g.save();
    g.clip();
    const gr = g.createRadialGradient(0.2, -2, 0, 0.2, -2, 6);
    gr.addColorStop(0, "#ff6a32");
    gr.addColorStop(0.45, "rgba(200,40,20,0.7)");
    gr.addColorStop(1, "rgba(120,20,15,0)");
    g.fillStyle = gr;
    g.fillRect(-6, -13, 12, 11);
    panes(g, [[-1.5, -2, 0.22, 4.5], [-0.65, -2, 0.22, 4.5], [0.2, -2, 0.22, 4.5], [1.05, -2, 0.22, 4.5], [1.9, -2, 0.22, 4.5], [0.2, -4.4, 5.4, 0.22]], GL.hole);
    g.restore();
    panes(g, [-5, -4.95, 5.35, 5.4].map((x, i) => [x, i % 2 ? -7.4 : -4.4, 0.3, 1.5]), GL.seam);

    // foundation, small doors, pipes
    litShade(g, () => poly(g, [[-13, 0.6], [14, 0.6], [14, -2.2], [-13, -2.2]]), 0.5 + 0.3 * 13.5, GL.band, GL.bandShade);
    for (const x of [-10.5, -7.8, 8.4, 11.2]) arch(g, x, 0.6, 1.1, 2, GL.hole);
    for (let i = 0; i < 3; i++) rect(g, -2.6 - 0.4 * i, -1.3 + 0.65 * i, 3 + 0.4 * i, -2 + 0.65 * i, i % 2 ? GL.band : GL.rib);
    for (const [x0, x1, y] of [[-13, -4, -2.6], [4.4, 14, -2.6], [-11.6, -6.4, -5], [6.8, 12.4, -4.6]]) {
      rect(g, x0, y, x1, y - 0.55, GL.shade);
      rect(g, x0, y - 0.35, x1, y - 0.55, GL.rib);
      for (let x = x0 + 0.6; x < x1; x += 2.1) rect(g, x, y + 0.2, x + 0.35, y - 0.75, GL.band);
    }
    for (const x of [-11.6, -8.8, 9.2, 12.2]) {
      litRect(g, x - 0.3, -2.2, x + 0.3, -7.4, GL.lit, GL.shade);
      rect(g, x - 0.45, -7.4, x + 0.45, -7.9, GL.band);
    }
  }

  /* a toothed wheel; the shade split stays put while it turns */
  function gear(g, x, y, r, turn) {
    g.save();
    g.beginPath();
    for (let i = 0; i < 40; i++) {
      const th = turn + i * Math.PI / 20, rr = (i % 4) < 2 ? r : r * 0.76;
      g.lineTo(x + Math.cos(th) * rr, y + Math.sin(th) * rr);
    }
    g.closePath();
    g.fillStyle = GL.rib;
    g.fill();
    g.clip();
    g.fillStyle = GL.band;
    g.fillRect(x + 0.3 * r, y - r, r, 2 * r);
    g.restore();
    circle(g, x, y, r * 0.48, GL.bandShade);
    circle(g, x, y, r * 0.18, GL.hole);
  }

  const GL_SPARK_DX = [-1.2, 0.3, 1.5];

  function liveGore(g, px, t, a) {
    gear(g, 0.2, -18.5, 2.5, t * 0.5);
    gear(g, -7.4, -13.5, 1.25, -t);
    gear(g, 7.6, -11.5, 1.2, -t);

    g.globalAlpha = a * (0.2 + 0.1 * Math.sin(t * 5.3));
    lancet(g, 0.2, -2, 2.4, 4.2);
    g.fillStyle = "#ff5a26";
    g.fill();
    g.globalAlpha = a;

    const p = spireAt(GL_SPIRES[0], 1), y0 = p.y - 0.5;
    const k = 1 + 0.15 * Math.sin(t * 3);
    g.globalCompositeOperation = "lighter";
    const gr = g.createRadialGradient(p.x, y0, 0, p.x, y0, 1.7 * k);
    gr.addColorStop(0, `rgba(255,70,40,${0.11 * a})`);
    gr.addColorStop(1, "rgba(255,70,40,0)");
    g.fillStyle = gr;
    g.fillRect(p.x - 1.7 * k, y0 - 1.7 * k, 3.4 * k, 3.4 * k);
    g.globalCompositeOperation = "source-over";
    circle(g, p.x, y0, 0.45 * k, GL.seam);

    for (let i = 0; i < 3; i++) {
      const ph = (t * 0.5 + i / 3) % 1;
      g.globalAlpha = a * (1 - ph);
      circle(g, p.x + GL_SPARK_DX[i] * ph, y0 + ph * ph * 4, 0.12, "#ffb070");
    }

    g.globalCompositeOperation = "source-over";
    g.globalAlpha = a;
  }

  /* ===================== ACCORD ===================== */
  const DA = { lit: "#eeebe2", shade: "#aeaa9c", deep: "#848176", hole: "#2d2c28", warm: "#c9ab6c", gold: "#e8c46a", glow: "#fbe7b0" };

  const DA_WIN = [];
  for (const x of [-7.3, -5.7, -4.1, 4.1, 5.7, 7.3]) DA_WIN.push([x, -14, 0.45, 1.8]);
  for (const x of [-1.9, -0.65, 0.65, 1.9]) DA_WIN.push([x, -21.6, 0.4, 2.8], [x, -26, 0.38, 2.6]);
  for (const x of [-1.6, 1.6]) DA_WIN.push([x, -32.4, 0.34, 3.4]);
  for (const x of [-0.8, 0, 0.8]) DA_WIN.push([x, -41.2, 0.28, 2.2]);
  for (const x of [-11.2, 11.2]) DA_WIN.push([x - 0.5, -4.2, 0.36, 2], [x + 0.5, -4.2, 0.36, 2]);

  /* a slim post with a point */
  function pinnacle(g, x, yb, h) {
    litRect(g, x - 0.28, yb, x + 0.28, yb - h, DA.lit, DA.shade);
    shaded(g, [[x - 0.42, yb - h], [x + 0.42, yb - h], [x, yb - h - 2]], x, DA.lit, DA.shade);
  }

  function paintAccord(g) {
    skirt(g, -14, 14, DA.shade, DA.deep);

    // bell tower: three setback tiers and the spire
    litRect(g, -3.5, -16, 3.5, -29.5, DA.lit, DA.shade);
    litRect(g, -2.7, -29.5, 2.7, -39, DA.lit, DA.shade);
    litRect(g, -1.8, -39, 1.8, -45, DA.lit, DA.shade);
    for (const x of [-3.5, 3.5]) pinnacle(g, x, -27, 4.5);
    for (const x of [-2.7, 2.7]) pinnacle(g, x, -37, 3.8);
    for (const x of [-1.8, 1.8]) pinnacle(g, x, -44, 2.6);
    band(g, 0, 3.9, -29.5, 0.7, DA);
    band(g, 0, 3.1, -39, 0.6, DA);
    band(g, 0, 2.2, -45, 0.5, DA);
    shaded(g, [[-1.8, -45.5], [1.8, -45.5], [0, -54]], 0, DA.lit, DA.shade);
    // belfry and its small sun
    arch(g, 0, -31.2, 1.9, 6.4, DA.hole);
    g.beginPath();
    for (let i = 0; i < 16; i++) {
      const th = i * Math.PI / 8, r = i % 2 ? 0.34 : 0.85;
      g.lineTo(Math.cos(th) * r, -34.9 + Math.sin(th) * r);
    }
    g.fillStyle = DA.gold;
    g.fill();

    // side chapels stepping down
    for (const s of [-1, 1]) {
      for (const [x, hw, top] of [[s * 11.2, 1.5, -9], [s * 13, 0.9, -5.6]]) {
        litRect(g, x - hw, -2.4, x + hw, top, DA.lit, DA.shade);
        band(g, x, hw + 0.2, top, 0.5, DA);
        shaded(g, [[x - hw, top - 0.5], [x + hw, top - 0.5], [x, top - 0.5 - hw * 1.3]], x, DA.lit, DA.shade);
      }
      arch(g, s * 13, -2.4, 0.8, 1.8, DA.hole);
      pinnacle(g, s * 12.4, -8, 2.2);
    }

    // hall: back wall, door, slim columns
    rect(g, -9.6, -2.4, 9.6, -10.6, DA.deep);
    arch(g, 0, -2.6, 3, 7, DA.lit);
    arch(g, 0, -2.6, 2.2, 6.4, DA.hole);
    arch(g, 0, -2.6, 1, 4.2, DA.warm);
    for (const x of [-7.7, -6.1, -4.5, -2.9, 2.9, 4.5, 6.1, 7.7]) arch(g, x, -2.6, 0.55, 2.4, DA.hole);
    for (const c of [-9.2, -6.9, -5.3, -3.7, -2.1, 2.1, 3.7, 5.3, 6.9, 9.2]) {
      rect(g, c - 0.3, -2.4, c, -10.6, DA.lit);
      rect(g, c, -2.4, c + 0.3, -10.6, DA.shade);
      rect(g, c - 0.5, -10, c + 0.5, -10.6, DA.lit);
      rect(g, c - 0.45, -2.4, c + 0.45, -2.9, DA.shade);
    }
    band(g, 0, 10, -10.6, 1.3, DA);

    // second roof tier with its windows, then the pediment
    litRect(g, -8.4, -11.9, 8.4, -16.8, DA.lit, DA.shade);
    for (const x of [-8.1, -6.5, -4.9, -3.3, 3.3, 4.9, 6.5, 8.1]) rect(g, x - 0.18, -11.9, x + 0.18, -16.8, DA.shade);
    band(g, 0, 9, -16.8, 0.7, DA);
    for (const x of [-8.6, 8.6]) pinnacle(g, x, -11.9, 6);
    shaded(g, [[-4.6, -17.5], [4.6, -17.5], [0, -20.2]], 0, DA.lit, DA.shade);
    fill(g, [[-3.2, -17.9], [3.2, -17.9], [0, -19.7]], DA.shade);
    circle(g, 0, -18.6, 0.5, DA.gold);
    arch(g, 0, -12.2, 2.2, 3.8, DA.hole);
    circle(g, 0, -14.6, 0.6, DA.gold);

    // lit windows
    for (const [x, y, w, h] of DA_WIN) arch(g, x, y, w, h, DA.warm);

    // stepped base and front stair
    litShade(g, () => poly(g, [[-14, 0.6], [14, 0.6], [14, -0.6], [-14, -0.6]]), 0.3 * 14, DA.lit, DA.shade);
    litShade(g, () => poly(g, [[-13.4, -0.6], [13.4, -0.6], [13.4, -1.5], [-13.4, -1.5]]), 0.3 * 13.4, DA.lit, DA.shade);
    litShade(g, () => poly(g, [[-12.7, -1.5], [12.7, -1.5], [12.7, -2.4], [-12.7, -2.4]]), 0.3 * 12.7, DA.lit, DA.shade);
    rect(g, -13.4, -0.45, 13.4, -0.65, DA.deep);
    rect(g, -12.7, -1.35, 12.7, -1.55, DA.deep);
    for (let i = 0; i < 5; i++) {
      const y = 0.6 - i * 0.6, hw = 3.6 - i * 0.32;
      rect(g, -hw, y, hw, y - 0.6, DA.lit);
      rect(g, -hw, y, hw, y - 0.2, DA.shade);
    }
    for (const x of [-4.1, 4.1]) pinnacle(g, x, 0.6, 2.6);
  }

  function liveAccord(g, px, t, a) {
    g.globalAlpha = a * (0.35 + 0.15 * Math.sin(t * 1.3));
    panes(g, DA_WIN.map(([x, y, w, h]) => [x, y, w, h - w / 2]), DA.glow);
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = a;
  }

  window.GenLandmarks = {
    dawn: { box: [-34, -65, 34, 3.2], top: 63, paint: paintDawn, live: liveDawn, rise: [-33, -22, -11] },
    gore: { box: [-15, -62, 15, 3.2], top: 58, paint: paintGore, live: liveGore },
    accord: { box: [-15, -58, 15, 3.2], top: 54, paint: paintAccord, live: liveAccord },
  };
})();

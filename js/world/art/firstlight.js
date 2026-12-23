/* ===========================================================
   FIRSTLIGHT — the Kingdom of First Light.

   Every painter works in "art units": the origin is the anchor,
   the base centre where the building meets the ground, +x runs
   right and +y runs DOWN (so heights are negative y). `paint`
   draws the static sprite once into an offscreen canvas; `under`
   and `live` are called every frame, before and after that
   sprite is copied onto the main canvas, in the same unit space.
   =========================================================== */

(function () {
  const RexArt = window.RexArt = window.RexArt || {};

  const { rect, poly, line, litShade, merlons } = Paint;
  const { archWin, cutFoot } = RexKit;

  /* ================= KINGDOM OF FIRST LIGHT ================= */

  // tone pairs are [lit, shade]
  const FL = {
    near: ["#e6e4df", "#a3a6ab"], mid: ["#a3a6ab", "#8a93a0"], far: ["#8a93a0", "#5b6370"],
    roof: ["#8a93a0", "#5b6370"], hole: "#2a2e35", glow: "#f3c969", dark: "#5b6370", light: "#fffaf0", flag: "#e8c24a"
  };

  // the lantern tower stands at LX and the great gate at GX: the castle is the right end of the region
  const LX = 10, GX = 8.6;
  // what hides a bird on the far side of its orbit [x0, x1, yTop]
  const STONE = [[9, 11, -30.2], [8.7, 11.3, -30.6], [8.6, 12.2, -24], [7.65, 9.55, -26.2], [11.15, 13.25, -27.4],
    [7.4, 14.7, -17.5], [6.25, 8.55, -20.4], [13.6, 15.8, -18.2], [5.1, 7.1, -24.4], [12.65, 14.55, -22.5],
    [4.4, 15.6, -11.5], [3.15, 5.65, -14.6], [-7.3, 3.6, -13.5], [-9.35, -7.05, -16.2]];
  // a plain loop: this runs for every far bird on every frame
  function behindStone(x, y) {
    for (let i = 0; i < STONE.length; i++) {
      const s = STONE[i];
      if (x >= s[0] && x <= s[1] && y >= s[2]) return true;
    }
    return false;
  }
  // ten birds on flat orbits: centre x, centre y, x radius
  const BIRD_X = [10, 10, 9.5, 9, 8, 7, 5, -8.2, -8.2, -8.2];
  const BIRD_Y = [-31, -28, -25.5, -23, -20, -17, -13, -17.5, -15, -12.5];
  const BIRD_R = [2.5, 3.5, 4.5, 5.5, 6.5, 7.8, 9, 2, 3, 3.6];

  // a block with its right 35% in shadow
  function vol(g, x0, x1, yT, yB, tone) {
    litShade(g, () => { g.beginPath(); g.rect(x0, yT, x1 - x0, yB - yT); }, x0 + 0.65 * (x1 - x0), tone[0], tone[1]);
  }

  function flat(g, pts, color) {
    poly(g, pts);
    g.fillStyle = color;
    g.fill();
  }

  function pyramid(g, x, hw, yBase, yTip) {
    flat(g, [[x - hw, yBase], [x, yTip], [x, yBase]], FL.roof[0]);
    flat(g, [[x, yBase], [x, yTip], [x + hw, yBase]], FL.roof[1]);
  }

  function dot(g, x, y, s, color) {
    rect(g, x - s / 2, y - s / 2, x + s / 2, y + s / 2, color);
  }

  function paintFirstLight(g, px) {
    const r = Util.mulberry(5417);
    const between = (lo, hi) => lo + (hi - lo) * r();
    const s = Math.max(0.11, px);
    const M = Math.max(0.34, 3 * px);
    const snap = v => Math.round(v / px) * px;

    // every window is rolled at one fixed scale, so the random stream, and with it the whole
    // town, comes out the same at every screen size; only the dot's place snaps to the real pixel
    const REF = 1 / 35.6;
    const snapRef = v => Math.round(v / REF) * REF;

    // windows run in galleries, one row a floor; lights cluster by bay
    function windows(x0, x1, yT, yB, tone, splitAt) {
      const bays = [];
      for (let x = x0; x < x1; x += 1.6) bays.push(between(0.3, 1));
      const split = splitAt === undefined ? x0 + 0.65 * (x1 - x0) : splitAt;
      for (let row = yT + 0.35; row <= yB - 0.12; row += 1.02) {
        const y = snap(row);
        for (let slot = x0 + 0.15; slot < x1; slot += 0.3) {
          const at = snapRef(slot);
          if (at < x0 + 0.12 || at > x1 - 0.12) continue;
          const chance = bays[Math.floor((at - x0) / 1.6)] * (tone === FL.far ? 0.5 : 0.8);
          if (r() >= chance) continue;
          const dark = tone === FL.near && at < split && r() >= 1 / 7;
          const x = snap(slot);
          if (x < x0 + 0.12 || x > x1 - 0.12) continue;
          dot(g, x, y, s, dark && x < split ? FL.dark : FL.glow);
        }
      }
    }

    function teeth(x0, x1, yTop, side, tone, split) {
      merlons(g, x0, x1, yTop, side, side, side, tone[0], tone[1], split);
    }

    // a lesser tower standing on a tower's or the keep's roof
    function turret(x, yRoof, tone) {
      vol(g, x - 0.2, x + 0.2, yRoof - 0.55, yRoof, tone);
      teeth(x - 0.2, x + 0.2, yRoof - 0.55, Math.max(0.11, px), tone, x + 0.06);
    }

    // square shaft from the ground, wider head band, merlons
    function tower(cx, hw, top, tone, crowned) {
      const H = hw + 0.25;
      vol(g, cx - hw, cx + hw, top, 2, tone);
      windows(cx - hw, cx + hw, top + 0.98, 0.3, tone);
      rect(g, cx - hw, top + 0.8, cx + hw, top + 0.98, tone[1]);
      vol(g, cx - H, cx + H, top, top + 0.8, tone);
      const inset = crowned ? 0.55 : 0;
      teeth(cx - H + inset, cx + H - inset, top, M, tone, cx + 0.3 * H);
      if (crowned) for (const x of [cx - H + 0.2, cx + H - 0.2]) turret(x, top, tone);
    }

    // a curtain wall; `back` is the [x0, x1] of the masonry behind it, which takes a shadow course;
    // `casts` are the right edges of the towers standing on it, each throwing a flat shadow to its right
    function wall(x0, x1, yTop, back, split = x0 + 0.65 * (x1 - x0), casts = []) {
      if (back) rect(g, back[0], yTop - 1.1, back[1], yTop, FL.near[1]);
      litShade(g, () => { g.beginPath(); g.rect(x0, yTop, x1 - x0, 2 - yTop); }, split, FL.near[0], FL.near[1]);
      for (const c of casts) rect(g, c - 0.3, yTop, c + 0.45, 2, FL.near[1]);
      windows(x0, x1, yTop + 0.2, 0.3, FL.near, split);
      rect(g, x0, yTop, x1, yTop + 0.2, FL.near[1]);
      teeth(x0, x1, yTop, M, FL.near, split);
    }

    function pennant(x, y) {
      rect(g, x - s / 2, y - 1.1, x + s / 2, y, FL.near[1]);
      flat(g, [[x, y - 1.1], [x + 0.75, y - 0.9], [x, y - 0.7]], FL.flag);
    }

    function banner(x, y, len) {
      flat(g, [[x - 0.22, y], [x + 0.22, y], [x + 0.22, y + len], [x, y + len - 0.3], [x - 0.22, y + len]], FL.flag);
    }

    // a town house with a hip roof; in the mid row about one in seven is a small square tower
    function house(x0, x1, top, tone) {
      const cx = (x0 + x1) / 2;
      if (tone === FL.mid && r() < 0.15) {
        const high = top - between(0.8, 1.8);
        vol(g, x0, x1, high, 2, tone);
        teeth(x0, x1, high, 0.2, tone, x0 + 0.65 * (x1 - x0));
        dot(g, snap(cx), snap(high + 0.5), s, FL.glow);
        return;
      }
      vol(g, x0, x1, top, 2, tone);
      pyramid(g, cx, (x1 - x0) / 2 + 0.15, top, top - between(0.7, 1.1));
      if (r() < 0.75) dot(g, snap(between(x0 + 0.2, x1 - 0.2)), snap(top + between(0.3, 0.8)), s, FL.glow);
    }

    // the front wall steps up towards the castle
    const wallTop = x => x < -9.6 ? -3.2 : x < -2.2 ? -4 : -4.8;

    // 1. The region's far side: two towers
    tower(-8.2, 0.9, -16.2, FL.far);
    pennant(-8.2, -16.2);
    tower(-12.6, 0.7, -10.8, FL.far);

    // 2. Aqueduct from the far tower to the castle: a tall arcade under a gallery of small arches,
    // each pier's right half in shade
    const bay = 10.9 / 6;
    const rr = (bay - 0.4) / 2;
    g.beginPath();
    g.rect(-7.3, -13.5, 10.9, 15.5);
    for (let i = 0; i < 18; i++) {
      const a = -7.3 + (i + 0.5) * bay / 3 - 0.18;
      g.moveTo(a, -12.4);
      g.lineTo(a, -12.92);
      g.arc(a + 0.18, -12.92, 0.18, Math.PI, 2 * Math.PI);
      g.lineTo(a + 0.36, -12.4);
      g.closePath();
    }
    for (let i = 0; i < 6; i++) {
      const a = -7.3 + i * bay + 0.2;
      g.moveTo(a, 2);
      g.lineTo(a, -11.9 + rr);
      g.arc(a + rr, -11.9 + rr, rr, Math.PI, 2 * Math.PI);
      g.lineTo(a + 2 * rr, 2);
      g.closePath();
    }
    g.fillStyle = FL.mid[0];
    g.fill("evenodd");
    for (let i = 1; i < 6; i++) rect(g, -7.3 + i * bay, -11.9 + rr, -7.3 + i * bay + 0.2, 2, FL.mid[1]);
    rect(g, -7.3, -12.22, 3.6, -12.06, FL.mid[1]);

    // 3. The town: a far row of houses, the temple and its spire, a sparse near row
    for (let x = -13; x < 2.6;) {
      const w = between(0.9, 1.6);
      house(x, x + w, wallTop(x) - between(2.6, 4.2), FL.mid);
      x += w + between(0, 0.25);
    }
    vol(g, -11.3, -10.4, -10.2, 2, FL.near);
    pyramid(g, -10.85, 0.6, -10.2, -12.9);
    dot(g, snap(-10.85), snap(-9.6), s, FL.glow);
    vol(g, -10.5, -8.6, -7.9, 2, FL.near);
    pyramid(g, -9.55, 1.1, -7.9, -9.1);
    archWin(g, -9.55, -7.5, 0.45, 1);
    g.fillStyle = FL.glow;
    g.fill();
    for (let x = -13.4; x < 2;) {
      const w = between(0.9, 1.5);
      house(x, x + w, wallTop(x) - between(1, 2), FL.near);
      x += w + between(0.1, 0.8);
    }

    // 4. The region's front wall, lit along its whole length, and the town gate
    wall(-14.6, -9.6, -3.2, null, -9.6);
    wall(-9.6, -2.2, -4, null, -2.2);
    wall(-2.2, 3, -4.8, null, 3);
    tower(-14.6, 0.9, -6.4, FL.near, true);
    tower(-9.6, 0.6, -5.4, FL.near);
    tower(-2.2, 1, -8, FL.near, true);
    pennant(-2.2, -8);
    for (const c of [-6.8, -5.2]) tower(c, 0.45, -5.6, FL.near);
    archWin(g, -6, -1.1, 0.9, 3.1);
    g.fillStyle = FL.hole;
    g.fill();

    // 5. The castle's two far towers
    tower(6.1, 0.75, -24.4, FL.far);
    tower(13.6, 0.7, -22.5, FL.far);

    // 6. Lantern tower
    vol(g, LX - 1, LX + 1, -30.2, 2, FL.near);
    windows(LX - 1, LX + 1, -27.8, -23.8, FL.near);
    archWin(g, LX, -29.7, 1, 1.8);
    g.fillStyle = FL.glow;
    g.fill();
    vol(g, LX - 1.3, LX + 1.3, -30.6, -30.2, FL.near);
    pyramid(g, LX, 1.3, -30.6, -33.4);
    g.beginPath();
    g.arc(LX, -33.6, 0.22, 0, 2 * Math.PI);
    g.fillStyle = FL.glow;
    g.fill();

    // 7. Upper keep and its two unequal turrets
    vol(g, 8.6, 12.2, -24, 2, FL.near);
    windows(8.6, 12.2, -23.8, -17.3, FL.near);
    rect(g, 8.6, -24, 12.2, -23.8, FL.near[1]);
    teeth(8.6, 12.2, -24, M, FL.near, 10.94);
    for (const [c, hw, top, tip] of [[8.6, 0.7, -26.2, -27.6], [12.2, 0.8, -27.4, -29]]) {
      vol(g, c - hw, c + hw, top, 2, FL.near);
      windows(c - hw, c + hw, top + 0.98, -17.3, FL.near);
      rect(g, c - hw, top + 0.8, c + hw, top + 0.98, FL.near[1]);
      vol(g, c - hw - 0.25, c + hw + 0.25, top, top + 0.8, FL.near);
      pyramid(g, c, hw + 0.25, top, tip);
    }

    // 8. Lower keep
    wall(7.4, 14.7, -17.5, [7.9, 13], 14.7, [8.3]);
    tower(7.4, 0.9, -20.4, FL.near, true);
    tower(14.7, 0.85, -18.2, FL.near, true);
    pennant(14.7, -18.2);
    banner(9.4, -16.3, 3.2);

    // 9. Ward wall
    wall(4.4, 15.55, -11.5, [6.5, 15.55], 15.55, [5.4]);
    tower(4.4, 1, -14.6, FL.near, true);
    pennant(4.4, -14.6);
    tower(14.95, 0.6, -13.4, FL.near);

    // 10. Outer wall and gatehouse
    wall(3, 15.55, -6.8, [3.4, 15.55], 15.55, [3.5, 7.2, 12.6]);
    tower(2.6, 0.9, -9, FL.near);
    tower(14.75, 0.8, -8.6, FL.near);
    for (const c of [GX - 2.7, GX + 2.7]) {
      tower(c, 1.3, -9.4, FL.near, true);
      banner(c, -8.3, 2.2);
    }
    const gate = () => archWin(g, GX, -4.2, 2.6, 6.2);
    gate();
    g.fillStyle = FL.hole;
    g.fill();
    g.save();
    gate();
    g.clip();
    for (let i = 1; i <= 9; i++) {
      const x = GX - 1.3 + 0.26 * i;
      rect(g, x - px / 2, -4.2, x + px / 2, 2, FL.near[1]);
    }
    for (let i = 1; i <= 8; i++) {
      const y = -4.2 + 0.52 * i;
      rect(g, GX - 1.3, y - px / 2, GX + 1.3, y + px / 2, FL.near[1]);
    }
    g.restore();

    // 11. Three flat-based clouds: one on the castle's shoulder, one across the far tower, one high and alone
    // [x0, x1, base, max radius]
    for (const [x0, x1, base, rMax] of [[1.6, 8.4, -21.5, 0.8], [-12.2, -6.2, -13.95, 0.7], [-4.2, 0.4, -27.2, 0.5]]) {
      const puffs = [];
      const n = Math.round(between(6, 8));
      for (let i = 0; i < n; i++) {
        const rr = 0.2 + (rMax - 0.2) * Math.sin(Math.PI * (i + 0.5) / n) * between(0.75, 1);
        puffs.push([x0 + 0.22 + (x1 - x0 - 0.44) * i / (n - 1), rr]);
      }
      const trace = () => {
        g.beginPath();
        g.rect(x0 + 0.22, base - 0.3, x1 - x0 - 0.44, 0.3);
        for (const [x, rr] of puffs) {
          g.moveTo(x + rr, base - 0.6 * rr);
          g.arc(x, base - 0.6 * rr, rr, 0, 2 * Math.PI);
        }
      };
      g.save();
      g.beginPath();
      g.rect(x0 - 1, base - 3, x1 - x0 + 2, 3);
      g.clip();
      trace();
      g.fillStyle = FL.mid[0];
      g.fill();
      g.clip();
      rect(g, x0 - 1, base - 0.18, x1 + 1, base, FL.mid[1]);
      g.restore();
    }

    // 12. A tiny ordinary castle in the gateway, for scale
    const t = FL.near;
    // a shaft up from the ground with a wider head band and teeth
    const small = (x, hw, head, top) => {
      vol(g, x - hw, x + hw, top, 0.5, t);
      vol(g, x - head, x + head, top, top + 0.16, t);
      teeth(x - head, x + head, top, s, t, x + 0.3 * head);
    };
    vol(g, GX - 0.75, GX + 0.75, -0.25, 0.5, t);
    teeth(GX - 0.75, GX + 0.75, -0.25, s, t, GX + 0.225);
    for (const x of [GX - 0.75, GX + 0.75]) small(x, 0.17, 0.23, -0.5);
    small(GX, 0.23, 0.3, -0.8);
    dot(g, GX, -0.4, s, FL.glow);
    rect(g, GX - 0.06, 0.3, GX + 0.06, 0.5, FL.hole);
    for (let x = -5; x < GX - 1.5; x += between(0.35, 0.9)) dot(g, snap(x), 0.5 - s / 2, s, FL.glow);

    // 13. Foot cut
    cutFoot(g, -16, 16, 0.5);
  }

  function underFirstLight(g, px, t, a) {
    g.globalCompositeOperation = "lighter";
    g.globalAlpha = a * (0.75 + 0.25 * Math.sin(t * 0.5));
    for (const y of [-46, -58, -70]) {
      const hw = 0.3 + 2.1 * (-28.8 - y) / 41.2;
      flat(g, [[LX - 0.3, -28.8], [LX + 0.3, -28.8], [LX + hw, y], [LX - hw, y]], "rgba(255,244,214,0.03)");
    }
    g.globalCompositeOperation = "source-over";
  }

  function liveFirstLight(g, px, t, a) {
    // the First Light in its lantern: a white core inside the window's gold rim
    g.globalAlpha = a * (0.75 + 0.25 * Math.sin(t * 2.3));
    archWin(g, LX, -29.5, 0.56, 1.42);
    g.fillStyle = FL.light;
    g.fill();

    g.globalAlpha = a;
    line(g, [[LX, -33.2], [LX, -33.9]], "rgba(230,230,220,0.8)", px * 1.2);

    const s1 = Math.sin(t * 3 - 0.9);
    const s2 = Math.sin(t * 3 - 1.8);
    const s3 = Math.sin(t * 3 - 2.7);
    g.globalAlpha = a * 0.9;
    flat(g, [[LX, -33.88], [LX + 0.27, -33.85 + 0.05 * s1], [LX + 0.53, -33.81 + 0.067 * s2], [LX + 0.8, -33.73 + 0.083 * s3],
      [LX + 0.53, -33.65 + 0.067 * s2], [LX + 0.27, -33.58 + 0.05 * s1], [LX, -33.55]], FL.flag);

    // birds on flat orbits
    const d = Math.max(px, 0.11);
    for (let i = 0; i < 10; i++) {
      const th = (i % 2 ? -1 : 1) * t * (0.05 + 0.01 * i) + 1.9 * i;
      const x = BIRD_X[i] + BIRD_R[i] * Math.cos(th);
      const y = BIRD_Y[i] + 0.12 * BIRD_R[i] * Math.sin(th);
      const far = Math.sin(th) < 0;
      // the lantern's roof is a triangle, the rest of the stone is boxes
      const roofed = y <= -30.6 && Math.abs(x - LX) <= 1.3 * (y + 33.4) / 2.8;
      if (far && (roofed || behindStone(x, y))) continue;
      g.globalAlpha = a * (far ? 0.35 : 0.9);
      dot(g, x, y, d, FL.near[0]);
    }
    g.globalAlpha = a;
  }

  RexArt.firstlight = { box: [-16, -34, 16, 2], paint: paintFirstLight, under: underFirstLight, live: liveFirstLight };
})();

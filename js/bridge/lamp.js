/* ===========================================================
   LAMP — one definition, one surface. (was beacon.js)

   Renamed off beacon.js because uBlock/EasyList and friends
   silently drop any http://…/beacon.js request. file:// was
   fine; the local server looked like the span had no marks
   and entry claims never grew a flying +1.

   A lamp marks something unfiled. Claiming it raises a level.
   It is painted into a canvas scene:

     Beacon.draw(ctx, x, y, opts)   the mark itself
     Beacon.HIT                     px radius for a hit test
   =========================================================== */

window.Beacon = (function () {

  const GOLD = "245,208,107";   // game pages pass gold: true
  const LAMP = "228,221,198";   // bridge: cream (--lamp)
  const CORE = "255,245,220";
  const HIT  = 34;   // px radius for clicking one                 // px radius for a canvas hit test

  /* ---------- the bridge's mark: plain gold line-work --------
     One diamond, open at the corners; every state is the same lines.
     Gold and label white follow js/hud/hud-c25.js. */
  const BG = "240,190,80";
  const WHITE = "220,230,238";
  const NODASH = [];

  // a diamond of radius R turned by rot; closed, or four sides each stopping `gap` short of the corners
  function diamond(ctx, x, y, R, rot, gap) {
    ctx.beginPath();
    const side = R * Math.SQRT2;
    for (let i = 0; i < 4; i++) {
      const a0 = rot + i * Math.PI / 2 - Math.PI / 2, a1 = a0 + Math.PI / 2;
      const x0 = x + Math.cos(a0) * R, y0 = y + Math.sin(a0) * R;
      const x1 = x + Math.cos(a1) * R, y1 = y + Math.sin(a1) * R;
      if (gap > 0) {
        const f = gap / side, dx = x1 - x0, dy = y1 - y0;
        ctx.moveTo(x0 + dx * f, y0 + dy * f); ctx.lineTo(x1 - dx * f, y1 - dy * f);
      } else {
        if (!i) ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
      }
    }
    if (!(gap > 0)) ctx.closePath();
    ctx.stroke();
  }

  // a scene beacon's frame: a square turned by rot, closed, or as four corner brackets (gap > 0)
  function square(ctx, x, y, R, rot, gap) {
    if (!(gap > 0)) { diamond(ctx, x, y, R, rot + Math.PI / 4, 0); return; }
    ctx.beginPath();
    const arm = R * 0.42;
    for (let i = 0; i < 4; i++) {
      const a = rot + Math.PI / 4 + i * Math.PI / 2;
      const cx = x + Math.cos(a) * R, cy = y + Math.sin(a) * R;
      const b0 = a + Math.PI * 0.75, b1 = a - Math.PI * 0.75;   // along the two sides meeting at this corner
      ctx.moveTo(cx + Math.cos(b0) * arm, cy + Math.sin(b0) * arm);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + Math.cos(b1) * arm, cy + Math.sin(b1) * arm);
    }
    ctx.stroke();
  }

  function tick(ctx, x, y, a, r0, r1) {
    const c = Math.cos(a), s = Math.sin(a);
    ctx.moveTo(x + c * r0, y + s * r0); ctx.lineTo(x + c * r1, y + s * r1);
  }

  function drawHud(ctx, x, y, o, A, t, blink) {
    const active = !!o.active, hover = !!o.hover, claimed = !!o.claimed;
    const still = !!(window.Bridge && Bridge.reduced);
    const k = (o.k || 1) * (hover ? 1.35 : 1) * (active ? 1.2 : 1);
    // untouched: big, bright, pinging; claimed: smaller, still, quieter but never faint
    const R = (claimed ? 12 : 16) * k;
    const phase = Number.isFinite(o.phase) ? o.phase : 0;
    ctx.lineCap = "butt"; ctx.lineJoin = "miter";
    // a scene beacon is a turning square of corner brackets with a play mark; the rest are still diamonds
    const sc = !!o.cutscene, rot = sc && !claimed && !still ? t * 0.5 : 0;
    const frame = (r, gap) => sc ? square(ctx, x, y, r * 1.1, rot, gap) : diamond(ctx, x, y, r, 0, gap);

    // ping: a second diamond grows off the first, then rests
    if (!claimed && !active && !still) {
      const period = hover ? 1 : 2;   // two pings 0.35 s apart, then a rest
      for (const lag of [0, 0.35]) {
        const ph = (((t + phase - lag) % period) + period) % period;
        const dur = period * 0.6;   // each ping ends before the next starts
        if (ph >= dur) continue;
        const p = ph / dur;
        ctx.strokeStyle = `rgba(${BG},${(lag ? 0.6 : 1) * (1 - p) * A})`;
        ctx.lineWidth = 2 - p;
        frame(R + 34 * k * (1 - (1 - p) * (1 - p)), 0);
      }
    }

    // the base diamond: open at the corners, closed when active
    const aBase = claimed ? 0.65 : 0.9 + 0.1 * (still ? 1 : blink);
    ctx.strokeStyle = `rgba(${BG},${aBase * A})`;
    ctx.lineWidth = claimed ? 1.5 : (hover ? 3 : 2.5);
    frame(R, active ? 0 : 3);


    // active: an outer diamond of dashes, crawling round
    if (active) {
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = `rgba(${BG},${0.85 * A})`;
      ctx.setLineDash([4, 4]);
      ctx.lineDashOffset = still ? 0 : -t * 8;
      frame(R + 10 * k, 0);
      ctx.setLineDash(NODASH); ctx.lineDashOffset = 0;
    }

    // the centre plus
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = `rgba(${BG},${(claimed ? 0.65 : 1) * A})`;
    ctx.beginPath();
    if (sc) {   // a play mark: an open triangle pointing right
      ctx.lineJoin = "round";
      ctx.moveTo(x - 3.5 * k, y - 5 * k); ctx.lineTo(x + 5 * k, y); ctx.lineTo(x - 3.5 * k, y + 5 * k); ctx.closePath();
    } else {
      ctx.moveTo(x - 3, y); ctx.lineTo(x + 3, y);
      ctx.moveTo(x, y - 3); ctx.lineTo(x, y + 3);
    }
    ctx.stroke();
    ctx.lineJoin = "miter";

    // its name, on a short gold lead from the bottom corner
    if (o.label && (hover || !claimed)) {
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = `rgba(${BG},${A})`;
      const ly = y + (sc ? R * 1.6 : R);   // clear of the turning square's corners
      ctx.beginPath(); ctx.moveTo(x, ly + 4); ctx.lineTo(x, ly + 10); ctx.stroke();
      ctx.font = `600 11px "IBM Plex Mono", monospace`;
      ctx.letterSpacing = "1px";
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      ctx.fillStyle = `rgba(${WHITE},${(hover ? 1 : 0.85) * A})`;
      ctx.fillText(o.label.toUpperCase(), x, ly + 13);
      ctx.letterSpacing = "0px";
      ctx.textAlign = "start"; ctx.textBaseline = "alphabetic";
    }

    // the moment it's taken: eight ticks leaving and a diamond growing, fading
    if (o.pop > 0.001) {
      const p = 1 - o.pop, r0 = R + 4 + p * 46 * k;
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = `rgba(${BG},${o.pop * 0.9})`;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) tick(ctx, x, y, i * Math.PI / 4 + Math.PI / 8, r0, r0 + 6);
      ctx.stroke();
      frame(R + 40 * k * p, 0);
    }
    ctx.lineCap = "butt"; ctx.lineJoin = "miter"; ctx.lineWidth = 1;
  }


  /* ---------- canvas ----------------------------------------
     opts: { t, k, alpha, active, hover, claimed, xp, phase }
       t       seconds, for the pulse
       k       size multiplier
       alpha   overall fade, for entering/leaving the frame
  --------------------------------------------------------- */
  function draw(ctx, x, y, o) {
    const t      = Number.isFinite(o.t) ? o.t : 0;
    const phase  = Number.isFinite(o.phase) ? o.phase : 0;
    // a non-finite alpha must make a beacon invisible, never reach
    // addColorStop as rgba(...,NaN) — that throws and takes the frame
    const A = Number.isFinite(o.alpha) ? o.alpha : (o.alpha == null ? 1 : 0);
    if (!(A >= 0.02)) return;

    const LAMP_ = o.gold ? GOLD : LAMP;
    const active = !!o.active, hover = !!o.hover;
    const k = (o.k || 1) * (hover ? 1.35 : 1) * (active ? 1.2 : 1);

    // steady once you're reading it, a slow breathe otherwise
    const blink = active ? 1
      : 0.74 + 0.26 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.9 + phase), 1.6);

    if (!o.gold) { drawHud(ctx, x, y, o, A, t, blink); return; }

    // a wide soft halo, so it separates from the scene behind it
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 38 * k);
    glow.addColorStop(0, `rgba(${LAMP_},${0.26 * blink * A})`);
    glow.addColorStop(0.45, `rgba(${LAMP_},${0.08 * blink * A})`);
    glow.addColorStop(1, `rgba(${LAMP_},0)`);
    ctx.fillStyle = glow;
    ctx.fillRect(x - 42 * k, y - 42 * k, 84 * k, 84 * k);

    // a ring that never goes out, so it reads as a thing you can click
    ctx.strokeStyle = `rgba(${LAMP_},${(0.26 + 0.14 * blink) * A})`;
    ctx.lineWidth = 1;
    if (o.cutscene) {
      // a cutscene beacon: two thin arcs, ( ), gaps top and bottom,
      // standing clear outside the body (past the hover ring at 17)
      const R = 21 * k, g = 0.5;   // g: half-gap angle from vertical
      ctx.strokeStyle = `rgba(${LAMP_},${(0.6 + 0.2 * blink) * A})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(x, y, R, -Math.PI / 2 + g, Math.PI / 2 - g);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, R, Math.PI / 2 + g, 1.5 * Math.PI - g);
      ctx.stroke();
      ctx.lineWidth = 1;
    } else {
      ctx.beginPath(); ctx.arc(x, y, 11 * k, 0, 6.283); ctx.stroke();
    }

    const arm = (9 + 4 * blink) * k;
    ctx.strokeStyle = `rgba(${CORE},${0.55 * blink * A})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x - arm, y); ctx.lineTo(x + arm, y);
    ctx.moveTo(x, y - arm); ctx.lineTo(x, y + arm);
    ctx.stroke();
    ctx.lineWidth = 1;

    ctx.fillStyle = `rgba(${CORE},${(0.75 + 0.25 * blink) * A})`;
    ctx.beginPath(); ctx.arc(x, y, 2.7 * k, 0, 6.283); ctx.fill();

    if (active || hover) {
      ctx.strokeStyle = `rgba(${LAMP_},${(active ? 0.85 : 0.6) * A})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(x, y, 17 * k, 0, 6.283); ctx.stroke();
      ctx.lineWidth = 1;
    }
    // and its name, so it's obvious there's something to open
    if (o.label && (hover || !o.claimed)) {
      ctx.font = o.gold ? `500 ${Math.round(9.5 * k)}px "IBM Plex Mono", monospace`
        : `500 ${Math.round(11 * k)}px Oranienbaum, "IBM Plex Mono", serif`;
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      ctx.fillStyle = `rgba(228,221,198,${(hover ? 0.9 : 0.42) * A})`;
      ctx.fillText(o.label.toUpperCase(), x, y + 22 * k);
      ctx.textAlign = "start"; ctx.textBaseline = "alphabetic";
    }

    // the moment it's taken
    if (o.pop > 0.001) {
      const p = 1 - o.pop;                       // 0 at the instant of the click
      const ring = 10 + p * 90 * k;
      ctx.lineWidth = 2 * o.pop;
      ctx.strokeStyle = `rgba(${LAMP_},${o.pop * 0.45})`;
      ctx.beginPath(); ctx.arc(x, y, ring, 0, 6.283); ctx.stroke();

      ctx.lineWidth = 1.5 * o.pop;
      ctx.strokeStyle = `rgba(${CORE},${o.pop * 0.28})`;
      ctx.beginPath(); ctx.arc(x, y, ring * 0.55, 0, 6.283); ctx.stroke();

      ctx.lineWidth = 1;
    }
  }

  return { draw, HIT };
})();

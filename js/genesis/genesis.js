/* ===========================================================
   GENESIS — how the span began.

   Autoplay cinematic. First Setting visit (or Intro Cutscene)
   plays the record from the point: the span comes out of the
   left of the frame, the old ones walk the deck, Primordisentia
   is found and warped then bound, two lights tear out and fight
   in the void. Obrokxus escapes into the void; Almur follows. Rex becomes Rex the Surface.
   Then the chase, the children's war, the warlocks born one by one
   (Cadmus, Aelius, Velindra) and bound fifth in a ritual of all four,
   the Hound, Mordrial's fall, and the duel that has not ended. Skip /
   Escape jumps to the fade into the live bridge.

   Direction: u grows east, east is screen right, and the record
   runs west. Whoever is running away holds the smaller u of a pair.
   =========================================================== */

window.Genesis = (function () {
  const G = window.Gen;
  const { smooth, clamp, mix, approach } = Util;
  const { FORCE, JUMP, reduced, BEATS, ROOT_U, MAIN_U, EAST_U, CITY_U, NEST_U, DIVE_DEPTH,
          FLEE_CAM_RATE, ET_CAM_RATE, TICK_STEP, TICK_SLACK, pending, idxOf, since, linear,
          only, sx } = G;
  const { fillBg, drawMotes, drawChaos, drawPoint, drawOpening, drawLastPoint, drawRip, lightsAt, pushTrail, drawTrail,
          drawOrb, drawRings, drawBeam, drawName } = GenVoid;
  const LAND_CUT = { x: 0, top: 0, bot: 0, w: 0, tipX: 0, tipY: 0, footX: 0, footY: 0 };
  const { chaseAt, chaseCamLead, escapeCam, escapeCamLead, drawRexLand, drawRexHole,
          drawBuried, drawGodsBirth } = GenRex;
  const { drawSaga, drawLiveWorld } = GenSaga;

  const overlay = document.getElementById("genesis");
  const tagEl   = document.getElementById("genesis-tag");
  const lineEl  = document.getElementById("genesis-line");
  const sayEl   = document.getElementById("genesis-say");   // screen-reader live region, outside the aria-hidden overlay
  function say(t) { if (sayEl && sayEl.textContent !== t) sayEl.textContent = t; }
  const copyEl  = overlay && overlay.querySelector(".genesis-copy");
  const ticksEl = document.getElementById("genesis-ticks");
  const trackEl = document.getElementById("genesis-track");
  const prevEl  = document.getElementById("genesis-prev");
  const nextEl  = document.getElementById("genesis-next");
  const skipEl  = document.getElementById("genesis-skip");
  const pauseEl = document.getElementById("genesis-pause");
  const host    = document.getElementById("bridge-hero");

  let copyTimer = 0;
  let hitG = null, hitW = 0, hitH = 0, hitCx = 0, hitCy = 0;
  /* the hit's flash: opaque dark grey round the point, a little darker toward the corners; cached per size */
  function hitGrad(ctx, cx, cy) {
    const ix = cx | 0, iy = cy | 0;
    if (!hitG || hitW !== G.W || hitH !== G.H || hitCx !== ix || hitCy !== iy) {
      hitW = G.W; hitH = G.H; hitCx = ix; hitCy = iy;
      const far = Math.hypot(Math.max(cx, G.W - cx), Math.max(cy, G.H - cy)) + 160;
      const core = Math.min(0.9, 0.25 * Math.hypot(G.W, G.H) / far);
      hitG = ctx.createRadialGradient(cx, cy, 0, cx, cy, far);
      hitG.addColorStop(0, "#16202a");   // the sea's cold navy strata, darkening to the page's #0d1114 at the corners
      hitG.addColorStop(core, "#141d26");
      hitG.addColorStop(1, "#0d1114");
    }
    return hitG;
  }
  let broke = false;
  let impOn = false;   // the overlay carries .flat: an impact frame or root's one-tone floor is showing
  let roundOn = false;   // the overlay carries .round: from the point to the burst
  let warming = false;   // warm() draws on a throwaway canvas: no caption, no bar
  /* the Mainland beats show no caption (the screen reader still gets the line); the name labels are canvas text */
  const UNCAPTIONED = new Set(["landfall", "firstlock", "cadmus", "aelius", "velindra", "four", "fifth", "fall", "return", "now", "eternity"]);
  function paintCopy(immediate) {
    const b = BEATS[G.beat];
    if (warming || !b || !copyEl) return;
    if (overlay) overlay.dataset.beat = b.id || "";
    clearTimeout(copyTimer);
    const hidden = UNCAPTIONED.has(b.id);
    if (!b.line || !b.dur || hidden) {   // a 0 s beat is passed straight through: its words never reach the DOM
      copyEl.classList.remove("on");
      copyEl.classList.add("out");
      if (tagEl) tagEl.textContent = "";
      if (lineEl) lineEl.textContent = "";   // an empty caption takes no room: the painters that measure it see none
      say(hidden && b.line && b.dur ? (b.tag ? b.tag + ". " + b.line : b.line) : "");
      return;
    }
    if (!immediate && copyEl.classList.contains("on") && tagEl && lineEl
      && tagEl.textContent === b.tag && lineEl.textContent === b.line) return;   // same words: no swap
    const show = () => {
      copyEl.classList.remove("on", "out");
      if (tagEl) tagEl.textContent = b.tag;
      if (lineEl) lineEl.textContent = b.line;
      say(b.tag ? b.tag + ". " + b.line : b.line);
      requestAnimationFrame(() => copyEl.classList.add("on"));
    };
    const fading = copyEl.classList.contains("out") && tagEl && tagEl.textContent;   // an old line is still fading out (the elements beat lasts no time): wait for it, no instant swap
    const wait = b.capAt && G.local < b.capAt ? (b.capAt - G.local) * 1000 : 0;   // a beat's capAt holds its caption back until that many seconds into the beat
    if (!wait && (immediate || !(copyEl.classList.contains("on") || fading))) { show(); return; }
    copyEl.classList.remove("on");
    copyEl.classList.add("out");
    copyTimer = setTimeout(show, Math.max(420, wait));
  }

  function paintTicks() {
    if (warming || !trackEl) return;
    let bar = trackEl.querySelector(".genesis-prog");
    if (!bar) {
      trackEl.innerHTML = '<span class="genesis-prog"><i></i></span>';
      bar = trackEl.querySelector(".genesis-prog");
    }
    const fill = bar && bar.querySelector("i");
    const n = Math.max(1, BEATS.length - 1);
    const dur = Math.max(0.001, (BEATS[G.beat] && BEATS[G.beat].dur) || 1);
    let u = clamp((G.beat + clamp(G.local / dur, 0, 1)) / n, 0, 1);
    const sp = segSpan();
    if (sp) u = clamp((G.BEAT_START[G.beat] + G.local - sp.t0) / (sp.t1 - sp.t0), 0, 1);
    if (fill) fill.style.width = (u * 100).toFixed(2) + "%";
  }

  function go(i) {
    G.beat = clamp(i, 0, BEATS.length - 1);
    G.local = 0;
    broke = i > idxOf("break");
    if (BEATS[G.beat] && BEATS[G.beat].id === "flee") {
      G.trailY.length = 0;
      G.trailR.length = 0;
    }
    if (BEATS[G.beat] && BEATS[G.beat].id === "eternity") {
      G.trailR.length = 0;
      G.trailM.length = 0;
      G.trailA.length = 0;
      G.trailH.length = 0;
    }
    if (BEATS[G.beat] && BEATS[G.beat].id === "gods") {
      for (const tg of G.trailG) tg.length = 0;
    }
    paintCopy();
    paintTicks();
  }

  let seg = null;   // id of the segment being played, else null

  /* the playing segment's span: first beat a, last beat b, global seconds t0..t1 */
  function segSpan() {
    if (!seg || !G.SCENES[seg]) return null;
    return G.sceneSpan(seg);
  }

  function remember() {
    if (window.XP && XP.flag) XP.flag(seg ? "genesis-seg-" + seg : "genesis");
  }

  function veilCanvas() {
    const cv = document.getElementById("bridge-canvas");
    if (!cv) return;
    const c = cv.getContext("2d");
    if (!c) return;
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = "#0d1114";
    c.fillRect(0, 0, cv.width, cv.height);
    c.restore();
  }

  function resetFX() {
    G.trailY.length = 0;
    G.trailR.length = 0;
    G.trailM.length = 0;
    G.trailA.length = 0;
    G.trailH.length = 0;
    for (const tg of G.trailG) tg.length = 0;
    G.rings.length = 0;
    G.flash = 0;
    G.glares.length = 0;
    G.glareNow = 0;
    G.clashCool = 0;
    G.tickAcc = 0;
    G.tick60 = false;
    G.shakeRX = 0;
    G.shakeRY = 0;
    for (const k in G.nameSeen) delete G.nameSeen[k];
    if (window.GenVoid && GenVoid.resetNames) GenVoid.resetNames();
  }

  /* black veil over the page: segments fade in and out through it (full plays cut) */
  let veilTimer = 0, veil = null, segBusy = false, ending = false, seaming = false, hop = 0;
  function veilTo(o, ms, then) {
    if (!veil) {
      veil = document.createElement("div");
      veil.className = "genesis-veil";
      veil.setAttribute("aria-hidden", "true");
      veil.hidden = true;
      document.body.appendChild(veil);
    }
    if (veil.hidden) {
      veil.style.transition = "none";
      veil.style.opacity = "0";
      veil.hidden = false;
    }
    void veil.offsetWidth;
    veil.style.transition = "opacity " + ms + "ms ease-in-out";
    veil.style.opacity = String(o);
    clearTimeout(veilTimer);
    veilTimer = setTimeout(() => { if (o === 0) veil.hidden = true; if (then) then(); }, ms);
  }

  /* full play: cross into the next scene through the veil (cut when reduced) */
  function seam(next) {
    if (reduced) { seek(next, 0); return; }
    seaming = true;
    const mine = hop;   // a skip or seek during the fade-in bumps hop and wins
    veilTo(1, 350, () => {
      if (G.active && hop === mine) seek(next, 0);
      veilTo(0, 450, () => { seaming = false; });
    });
  }

  function finish() {
    if (!G.active || ending) return;
    if (seg && !reduced) {
      ending = true;
      veilTo(1, 800, () => { ending = false; finishNow(); veilTo(0, 1000); });
      return;
    }
    finishNow();
  }

  function finishNow() {
    if (!G.active) return;
    G.active = false;
    if (window.GenHill) GenHill.free();
    setPause(false);
    removeEventListener("wheel", holdPage, { passive: false });
    removeEventListener("touchmove", holdPage, { passive: false });
    remember();
    if (overlay) {
      // a focused Skip/Next button would keep focus inside a subtree we're
      // about to aria-hide; let it go first (it drops to the page, as before)
      if (overlay.contains(document.activeElement)) document.activeElement.blur();
      overlay.hidden = true;
      overlay.setAttribute("aria-hidden", "true");
    }
    if (tagEl) tagEl.textContent = "";
    if (lineEl) lineEl.textContent = "";
    say("");
    document.documentElement.classList.remove("genesis-on");
    if (host) host.classList.remove("is-cinematic");
    const doneSeg = seg;
    seg = null;
    document.dispatchEvent(new CustomEvent("site:genesis-done", {
      detail: { mode: G.thenMode, camX: G.thenCamX, segment: doneSeg, url: segUrl },
    }));
  }

  function play(opts) {
    if (G.active) return;
    if (reduced && !FORCE) return;
    warm();   // whatever is still cold is built before the first frame, not mid-play
    G.thenMode = (opts && opts.thenMode) || "void";
    G.thenCamX = opts && opts.thenCamX;
    if (G.thenCamX == null && window.World && G.thenMode === "void")
      G.thenCamX = (window.XP && XP.known) ? World.LAND.bridge : Marks.camUnder("bnote-void");   // first visit: land under the Void beacon
    G.active = true;
    remember();     // counted from the start: leaving mid-way doesn't replay it
    addEventListener("wheel", holdPage, { passive: false });
    addEventListener("touchmove", holdPage, { passive: false });
    G.beat = 0;
    G.local = 0;
    G.shake = 0;
    G.t = 0;
    setPause(false);
    tShift = 0;
    lastEnvT = 0;
    G.cam = 0;
    G.camTarget = 0;
    G.zoom = 1;
    G.zoomTarget = 1;
    G.zoomKick = 0;
    if (G.sparks) G.sparks.length = 0;
    resetFX();
    veilCanvas();
    if (overlay) {
      overlay.hidden = false;
      overlay.setAttribute("aria-hidden", "false");
    }
    document.documentElement.classList.add("genesis-on");
    if (host) host.classList.add("is-cinematic");
    try { scrollTo({ top: 0, behavior: "instant" }); } catch (e) {}
    const jump = JUMP;
    if (jump) {
      const i = idxOf(jump[1]);
      if (i > 0) {
        seek(i, 0);
      }
    }
    paintCopy();
    paintTicks();
    document.dispatchEvent(new CustomEvent("site:genesis-start"));
  }

  /* true when the segment started or is fading in */
  let segUrl = false;   // the running segment came from ?gscene, not a beacon click
  function playScene(id, fromUrl) {
    const s = G.SCENES[id];
    if (G.active || segBusy || !s) return false;
    segUrl = !!fromUrl;
    if (reduced && !FORCE) return false;
    if (reduced) return startScene(id, s);
    segBusy = true;
    veilTo(1, 700, () => {
      segBusy = false;
      // a failed start still signals done, so the waiting note opens
      if (!startScene(id, s))
        document.dispatchEvent(new CustomEvent("site:genesis-done", { detail: { segment: id, url: segUrl } }));
      veilTo(0, 900);
    });
    return true;
  }

  function startScene(id, s) {
    if (G.active) return false;
    seg = id;
    play({ thenMode: "void" });
    if (!G.active) { seg = null; return false; }
    const j = JUMP && G.SCENE === id ? idxOf(JUMP[1]) : -1;
    const i = j >= 0 ? j : idxOf(s.from);
    if (i > 0) seek(i, 0);
    return true;
  }

  /* build the lazy canvases and caches ahead of the first cutscene: paint the opening frames on a
     throwaway canvas at the size and DPR the bridge draws at, then put the state back; nothing shows.
     Each stage is warm only once it really finished, and only for that size: a resize makes it cold. */
  let ws = { key: null, point: false, drawn: false, break: false, walk: false, deb: 0, debN: -1, births: false, bir: 0, burst: false, tried: {} };
  function warmSize() {
    const b = window.Bridge;
    const dpr = b && b.W ? b.dpr : 1;
    return { W: Math.max(2, b && b.W ? b.W : innerWidth), H: Math.max(2, b && b.H ? b.H : innerHeight), dpr: dpr };
  }
  function warmSkipped(forced) {
    return G.active || (reduced && !forced) || innerWidth <= 640 || innerHeight > innerWidth || !!(window.Bridge && Bridge.portrait);
  }
  /* paints beat b (from its second `at`, the camera settled) or runs work in it, at size z; true when it ran through */
  function warmBeat(z, b, work, at) {
    if (G.active) return false;
    const keep = { active: G.active, beat: G.beat, local: G.local, W: G.W, H: G.H, cam: G.cam, camTarget: G.camTarget, zoom: G.zoom, zoomDraw: G.zoomDraw, paused: G.paused };
    const cv = document.createElement("canvas");
    cv.width = Math.round(z.W * z.dpr);
    cv.height = Math.round(z.H * z.dpr);
    const ctx = cv.getContext("2d");
    ctx.setTransform(z.dpr, 0, 0, z.dpr, 0, 0);
    const nSparks = G.sparks ? G.sparks.length : 0, nRings = G.rings ? G.rings.length : 0;
    let ok = false;
    warming = true;
    try {
      G.active = true;
      G.cam = 0; G.camTarget = 0; G.zoom = 1; G.zoomDraw = 0;
      G.W = z.W; G.H = z.H;
      go(idxOf(b));
      if (at) { G.local = at; const aim = camAim(); G.cam = G.camTarget = aim.target; G.zoom = aim.zoom; }
      if (work) work(); else draw(ctx, { W: G.W, H: G.H });
      ok = true;
    } catch (e) {
      console.warn("genesis warm " + b + (work ? " step" : "") + ": " + (e && e.message || e));   // once: the stage is not retried at this size
    } finally {
      G.active = keep.active;
      G.beat = keep.beat; G.local = keep.local; G.W = keep.W; G.H = keep.H;
      G.cam = keep.cam; G.camTarget = keep.camTarget; G.zoom = keep.zoom; G.zoomDraw = keep.zoomDraw; G.paused = keep.paused;
      if (G.sparks) G.sparks.length = Math.min(G.sparks.length, nSparks);
      if (G.rings) G.rings.length = Math.min(G.rings.length, nRings);
      if (window.GenArmies) GenArmies.reset();
      broke = false;
      resetFX();
      warming = false;
    }
    return ok;
  }
  /* runs the next cold unit (point, drawn, break, each debris step, walk, each birth measure, burst); true while units remain */
  function warmStep(forced) {
    if (warmSkipped(forced === true)) return false;
    const z = warmSize(), key = z.W + "|" + z.H + "|" + z.dpr;
    if (ws.key !== key) ws = { key: key, point: false, drawn: false, break: false, walk: false, deb: 0, debN: -1, births: false, bir: 0, burst: false, tried: {} };
    if (window.GenHill && !ws.hill) { ws.hill = true; GenHill.build(); return true; }   // the city's layout, once a load
    for (const b of ["point", "drawn", "break"]) {
      if (ws[b] || ws.tried[b]) continue;
      ws.tried[b] = true;   // a stage that throws is not retried at this size, so neither the gate nor play() loops
      ws[b] = warmBeat(z, b);
      return true;
    }
    const rt = window.GenRockTitans;
    if (rt && rt.debrisSteps) {
      const units = rt.debrisSteps();
      ws.debN = units.length;
      if (ws.deb < ws.debN) {
        // a failing step stops the rest of the debris units: one warning per load (the step stays un-advanced for the cutscene)
        if (warmBeat(z, "walk", units[ws.deb])) ws.deb++;
        else { ws.deb = ws.debN; ws.tried.walk = true; }   // the walk draw would build the debris again and warn a second time
        return true;
      }
    }
    if (!ws.walk && !ws.tried.walk) {
      ws.tried.walk = true;
      ws.walk = warmBeat(z, "walk");
      return true;
    }
    const gb = window.GenBirths;
    if (gb && gb.warm && !ws.births) {   // one creature a call; before the burst, whose frame draws them all
      if (!warmBeat(z, "trade", () => { ws.births = gb.warm(ws.bir++) === true; })) ws.births = true;
      return true;
    }
    if (window.GenBurst && !ws.burst && !ws.tried.burst) {
      ws.tried.burst = true;
      ws.burst = warmBeat(z, "trade", null, 9.8);   // its first frame, which cuts the slabs
      return true;
    }
    return false;
  }
  /* one function per unit, so the gate can run them a frame apart */
  function warmSteps() {
    if (warmSkipped()) return [];
    const n = 6 + (window.GenRockTitans && GenRockTitans.debrisSteps ? GenRockTitans.debrisSteps().length : 0)
      + (window.GenBirths && GenBirths.warm ? GenOld.ROSTER.length : 0);
    return Array.from({ length: n }, () => warmStep);
  }
  function warm() {
    if (window.GenHill) GenHill.build();   // also on the screens warmStep skips
    let guard = 4000; while (guard-- > 0 && warmStep(true)); }
  /* after a real resize every stage is cold: re-warm it one unit per idle slot, so play() finds it done and
     does not block its first frame. Stops when warm, when a play starts, or when the tab is hidden. */
  let rewarmT = 0;
  function rewarm() {
    if (document.hidden || !warmStep()) return;
    if (window.requestIdleCallback) requestIdleCallback(rewarm, { timeout: 1000 });
    else setTimeout(rewarm, 50);
  }
  addEventListener("resize", () => {
    clearTimeout(rewarmT);
    rewarmT = setTimeout(rewarm, 400);   // after the bridge has taken the new size
  });

  function segmentSeen(id) {
    return !!(window.XP && XP.has("genesis-seg-" + id));
  }

  let tShift = 0, lastEnvT = 0;
  function setPause(on) {
    G.paused = !!on;
    if (pauseEl) {
      pauseEl.textContent = G.paused ? "play" : "pause";
      pauseEl.setAttribute("aria-pressed", G.paused ? "true" : "false");
    }
  }

  function skip() {
    if (!G.active) return;
    hop++;
    if (seg) { finish(); return; }
    const last = idxOf("now");
    if (G.beat >= last && G.local > 0.12) { finish(); return; }
    go(last);
  }

  function seek(i, frac) {
    if (!G.active) return;
    hop++;
    const sp = segSpan();
    i = clamp(i, sp ? sp.a : 0, sp ? sp.b : BEATS.length - 1);
    broke = i > idxOf("break");
    frac = clamp(frac, 0, 1);
    if (i === BEATS.length - 1) frac = 0;
    if (i !== G.beat) go(i);
    paintCopy(true);
    const dur = BEATS[i].dur;
    G.local = frac >= 1 ? dur - 0.001 : frac * dur;
    if (sp && i === sp.b) G.local = Math.min(G.local, Math.max(0, sp.t1 - G.BEAT_START[i] - 0.05));
    resetFX();
    G.shake = 0;
    G.zoomDraw = G.beat >= idxOf("burst") && G.beat <= idxOf("land") && window.GenRexOut && !G.reduced && GenRexOut.shake() ? GenRexOut.cam().z : 0;   // as step() does, so a paused seek draws the right zoom
    const aim = camAim();
    G.cam = aim.target;
    G.camTarget = aim.target;
    G.zoom = aim.zoom;
    G.zoomTarget = aim.zoom;
    G.zoomKick = 0;
    if (window.GenArmies) GenArmies.reset();
    if (G.sparks) G.sparks.length = 0;
    paintTicks();
  }

  function stepBeat(dir) {
    if (!G.active) return;
    const sp = segSpan();
    if (dir > 0) {
      if (G.beat >= BEATS.length - 1) { finish(); return; }
      if (sp && (G.beat >= sp.b || G.BEAT_START[G.beat + 1] >= sp.t1)) { skip(); return; }
      seek(G.beat + 1, 0);
    } else {
      seek(G.local > 1.5 ? G.beat : G.beat - 1, 0);
    }
  }

  function seekFromPointer(e) {
    if (!trackEl) return;
    const r = trackEl.getBoundingClientRect();
    const u = clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1);
    const sp = segSpan();
    if (sp) {
      const t = sp.t0 + u * (sp.t1 - sp.t0 - 0.05);
      let i = sp.a;
      while (i < sp.b && G.BEAT_START[i + 1] <= t) i++;
      seek(i, (t - G.BEAT_START[i]) / Math.max(0.001, BEATS[i].dur));
      return;
    }
    const pos = u * (BEATS.length - 1);
    const i = Math.floor(pos);
    seek(i, pos - i);
  }

  /* slow push-in / pull-out per beat: [from, to] applied over the beat */
  const ZOOM = {
    point: [1.00, 1.08], drawn: [1.08, 1.00], break: [1.00, 1.05],
    elements: [1.05, 0.97], matter: [0.97, 1.00], trade: [1.00, 1.30], walk: [1.30, 1.02],
    root: [1.02, 1.06], enter: [1.06, 1.09],
    soup: [1.09, 1.09], eye: [1.09, 1.09], roles: [1.09, 1.09], circle: [1.09, 1.09], chains: [1.09, 1.09], corrupt: [1.09, 1.09],
    burst: [1.06, 1.06], shed: [1.06, 1.06], duel: [1.06, 1.06], drop: [1.06, 1.06],
    land: [1.00, 1.00], gods: [1.00, 1.00], calm: [1.00, 1.00], deep: [0.95, 1.00],
    slip: [1.00, 1.05], flee: [1.05, 1.00], war: [1.00, 1.06], stalemate: [1.06, 1.02],
    landfall: [1.00, 1.02],
    firstlock: [1.02, 1.08], cadmus: [1.08, 1.10], aelius: [1.10, 1.06], velindra: [1.06, 1.10],
    four: [1.10, 1.02], fifth: [1.02, 1.10], fall: [1.10, 1.00],
    return: [1.00, 1.05], eternity: [1.05, 1.00], now: [1.00, 1.00],
  };

  /* enter: held-step push into the flesh ball, ending in a hard cut */
  const ENTER_ZOOM = [1.06, 1.22, 1.45, 1.8];
  function enterStep() { return Math.min(3, Math.floor(G.linear("enter") * 5)); }
  // 3.4 s on the camera creeps in a little, four held steps, while rushing pieces (drawInsidePlaceholder) cover the plunge until the dark layer at 3.9 s
  function enterZoom() {
    const t = G.secs("enter");
    return t >= 3.4 ? ENTER_ZOOM[3] * (1 + 0.1 * (Math.min(3, Math.floor((t - 3.4) * 8)) + 1)) : ENTER_ZOOM[t < 3.3 ? Math.min(2, enterStep()) : enterStep()];   // camera held back until 3.3 s so the landing shows
  }

  const FALL_END_U = G.MAIN_U + 0.18;   // where the fall leaves the camera
  function camAim() {
    let target = 0;
    const uWalk  = since("walk");
    const uRoot  = since("root");
    const uFlee  = since("flee");
    const uWar   = since("war");
    const uStall = since("stalemate");
    const uLock  = since("firstlock");
    const uCad   = since("cadmus");
    const uAel   = since("aelius");
    const uVel   = since("velindra");
    const uFour  = since("four");
    const uFifth = since("fifth");
    const uFall  = since("fall");
    const uRet   = since("return");
    const uEt    = since("eternity");
    let camRateOverride = null;
    if (uEt > 0) {
      /* ride Almur west, a little ahead of him, and lead by exactly
         the smoothing lag so he holds his place in frame all the way
         out */
      /* unclamped into `now`, so he and the camera run on to the cut */
      const etP = linear("eternity") + Math.max(0, G.secs("now")) / G.beatDur("eternity");
      camRateOverride = mix(1.20, ET_CAM_RATE, smooth(clamp(etP / 0.22, 0, 1)));
      /* leaves the city over about 1.1 s */
      target = mix(CITY_U - 0.06, escapeCam(etP) + escapeCamLead(etP, camRateOverride), smooth(clamp(etP / 0.12, 0, 1)));
    }
    else if (uRet > 0.02)
      target = mix(FALL_END_U, CITY_U - 0.06, smooth(uRet));
    else if (uFall > 0.02) {
      /* hold on the air fight over the duel ground, ease back, and from
         7 s glide to a stop with Mordrial where he dies; `return`
         leaves from there */
      const onFight = mix(NEST_U + 0.04, MAIN_U + 0.28, smooth(clamp(uFall / 0.25, 0, 1)));
      target = mix(onFight, MAIN_U - 0.04, smooth(clamp((uFall - 0.80) / 0.20, 0, 1)));
      target = mix(target, FALL_END_U, G.beat === G.idxOf("fall") ? smooth(clamp((G.local - 7.0) / 0.5, 0, 1)) : 1);
    }
    else if (uFifth > 0.02)
      target = mix(MAIN_U + 0.10, NEST_U + 0.02, smooth(uFifth));
    else if (uFour > 0.02)
      target = mix(MAIN_U - 0.18, MAIN_U + 0.10, smooth(uFour));
    else if (uVel > 0.02)
      target = mix(MAIN_U - 0.26, MAIN_U - 0.18, smooth(uVel));
    else if (uAel > 0.02)
      target = mix(MAIN_U - 0.14, MAIN_U - 0.26, smooth(uAel));
    else if (uCad > 0.02)
      target = mix(MAIN_U + 0.04, MAIN_U - 0.14, smooth(uCad));
    else if (uLock > 0.02)
      target = mix(MAIN_U - 0.10, MAIN_U + 0.04, smooth(uLock));
    else if (uStall > 0.02)
      target = mix(MAIN_U + 0.08, MAIN_U - 0.08, smooth(uStall));
    else if (uWar > 0.02)
      /* starts exactly where the chase left the camera, so the pull
         back onto the battlefield is a move and not a cut */
      target = mix(EAST_U + 0.16, MAIN_U + 0.10, smooth(uWar));
    else if (uFlee > 0) {
      /* framed on the three of them, not on a fixed sweep — the fixed
         sweep is what pushed the two chasers off the left edge */
      const fP = linear("flee");
      target = chaseAt(fP).cam + chaseCamLead(fP);
    }
    else if (uWalk < 0.001) target = 0;
    else if (G.beat === G.idxOf("enter"))
      target = ROOT_U - 0.50 + 0.50 * (enterStep() / 3);
    else if (G.beat > G.idxOf("enter") && G.beat <= G.idxOf("corrupt"))
      target = ROOT_U;
    else if (G.beat >= G.idxOf("burst") && G.beat <= G.idxOf("drop"))
      target = ROOT_U - 0.50;   // root's frame: the womb on the right third, its west face and the open dark beside it
    else if (G.beat === G.idxOf("land"))
      target = ROOT_U - 0.50;
    else if (uRoot > 0.02)
      /* root through rex the surface hold still with half the womb
         past the right edge; panning further east shows its ragged side.
         during the surface beat it eases onto where the chase camera
         starts, so the flee beat opens on a move and not a jerk */
      target = mix(ROOT_U - 0.50, chaseAt(0).cam + chaseCamLead(0),
        G.beat === G.idxOf("gods") ? since("gods") : since("land"));
    else {
      /* walk: the camera drifts a little to the right for the first ~3.5 s, well slower than
         every walker, then holds; after the walk beat it is back on the root value */
      target = G.beat > G.idxOf("walk") ? ROOT_U - 0.50
        : 0.10 * smooth(clamp(G.local / 3.5, 0, 1));
    }
    if (G.beat === G.idxOf("landfall")) target = GenOpen.cam().u;
    let camRate = 1.55;
    if (uWalk > 0.001 && uRoot < 0.02) camRate = 2.25;
    if (uFlee > 0 && uWar < 0.02) camRate = FLEE_CAM_RATE;
    if (camRateOverride != null) camRate = camRateOverride;
    const cur = BEATS[G.beat];
    const zk = (cur && ZOOM[cur.id]) || [1, 1];
    const tbz = G.secs("break"), iBr = G.idxOf("break");
    // break and elements zoom keep their old 6 s and 4 s, running on under matter and trade (trade's own push-in takes over by max)
    const oldZ = tbz < 6 ? mix(1.00, 1.05, smooth(tbz / 6)) : tbz < 10 ? mix(1.05, 0.97, smooth((tbz - 6) / 4)) : 1;
    const zoom = G.reduced ? 1
      : G.beat >= iBr && G.beat < G.idxOf("trade") ? Math.max(1, oldZ)
      : G.beat === G.idxOf("trade") ? Math.max(1, oldZ, mix(zk[0], zk[1], smooth(clamp(G.local / Math.max(0.001, cur ? cur.ease || cur.dur : 1), 0, 1))))
      : G.beat === G.idxOf("enter") ? enterZoom()
      : (G.beat >= G.idxOf("burst") && G.beat <= G.idxOf("drop")) && window.GenRexOut ? GenRexOut.cam(true).z  // the 1x frame (the whole womb), then in on the fist; drop pulls back from there
      : Math.max(1, mix(zk[0], zk[1], smooth(clamp(G.local / Math.max(0.001, cur ? cur.ease || cur.dur : 1), 0, 1))));   // never below 1: a pulled-back frame shows dark strips beside the sea and bridge
    return { target, rate: camRate, zoom };
  }

  function step(dt) {
    if (!G.active) return false;
    if (ending || seaming) return true;   // frozen under the fade-out / the seam veil
    if (G.paused) return true;            // clock held; the loop still draws the frame
    G.t += dt;
    G.local += dt;
    const ce = BEATS[G.beat] && BEATS[G.beat].capEnd;   // a beat's capEnd starts its caption's fade-out that many seconds into the beat
    if (ce && G.local >= ce && copyEl && copyEl.classList.contains("on")) { clearTimeout(copyTimer); copyEl.classList.remove("on"); copyEl.classList.add("out"); }
    G.tickAcc += dt;
    G.tick60 = G.tickAcc >= TICK_STEP - TICK_SLACK;
    if (G.tick60) {
      G.tickAcc = Math.min(G.tickAcc - TICK_STEP, TICK_STEP);
      G.shakeRX = Math.random() - 0.5;
      G.shakeRY = Math.random() - 0.5;
    }
    G.shake = Math.max(0, G.shake - dt * 3.6);
    G.flash = Math.max(0, G.flash - dt * 3.2);
    G.clashCool = Math.max(0, G.clashCool - dt);
    for (let i = G.rings.length - 1; i >= 0; i--) {
      G.rings[i].r += dt * 220;
      G.rings[i].a -= dt * 1.35;
      if (G.rings[i].a <= 0) G.rings.splice(i, 1);
    }
    if (G.sparks) {
      for (let i = G.sparks.length - 1; i >= 0; i--) {
        const s = G.sparks[i];
        s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 900 * dt; s.t += dt;
        if (s.t > 0.45) G.sparks.splice(i, 1);
      }
    }

    G.zoomDraw = G.beat >= G.idxOf("burst") && G.beat <= G.idxOf("land") && window.GenRexOut && !G.reduced && GenRexOut.shake() ? GenRexOut.cam().z : 0;   // the Rex stretch draws the stepped camera; the old lagging G.zoom runs on unseen, so the stretch's end picks it up (read before the aim: cam() resets G.zoom in the cut, as the aim's call did)
    const aim = camAim();
    G.camTarget = aim.target;
    G.zoomTarget = aim.zoom;
    G.zoomKick = Math.max(0, G.zoomKick - dt * 0.16);
    if ((G.beat === G.idxOf("enter") && !G.reduced) || G.beat === G.idxOf("landfall")) {
      /* held steps: snap, never morph */
      G.cam = G.camTarget;
      G.zoom = G.zoomTarget + G.zoomKick;
    } else {
      G.cam = approach(G.cam, G.camTarget, aim.rate, dt);
      G.zoom = approach(G.zoom, G.zoomTarget + G.zoomKick, 3.0, dt);
    }
    paintTicks();

    if (seg && G.BEAT_START[G.beat] + G.local >= segSpan().t1) { finish(); return false; }
    const b = BEATS[G.beat];
    if (b && G.local >= b.dur) {
      if (G.beat >= BEATS.length - 1) { finish(); return false; }
      const cut = G.beat === G.idxOf("enter") && !G.reduced;
      if (!seg && G.sceneOf(G.beat + 1) !== G.sceneOf(G.beat)) seam(G.beat + 1);
      else go(G.beat + 1);
      if (cut && G.beat === G.idxOf("enter") + 1) {   // enter ends in a hard cut: the next beat starts at its own zoom (as a seek does), never easing back out of the push-in
        const a2 = camAim();
        G.cam = G.camTarget = a2.target;
        G.zoom = G.zoomTarget = a2.zoom;
        G.zoomKick = 0;
      }
    }
    return true;
  }

  function bump(windows, u) {   // 0..1 bump that rises over a window and settles 0.10 after it
    let v = 0;
    for (const [a, b] of windows) {
      const k = (u - (a - 0.02)) / ((b - a) + 0.12);
      if (k > 0 && k < 1) v = Math.max(v, Math.sin(Math.PI * k));
    }
    return v;
  }

  /* the blessing camera (aelius only): the whole frame eases in to BLESS.z about one fixed screen point (x, y in fractions, so no edge is ever bared) and back out; exactly 1 at both ends of the beat and in every other beat */
  const BLESS = { z: 1.7, in: 1.2, out: 6.5, ease: 1.3, x: 0.45, y: 0.21 };
  function blessZoom() {
    if (G.reduced || G.beat !== idxOf("aelius")) return 1;
    const t = G.secs("aelius"), s5 = v => { const k = clamp(v, 0, 1); return k * k * k * (k * (6 * k - 15) + 10); };
    return 1 + (BLESS.z - 1) * s5((t - BLESS.in) / BLESS.ease) * (1 - s5((t - BLESS.out) / BLESS.ease));
  }

  function draw(ctx, env) {
    if (!G.active) return;
    G.sparks = G.sparks || [];
    G.W = env.W; G.H = env.H;
    if (env.t != null) {
      if (G.paused) tShift += env.t - lastEnvT;   // the frame loop's clock runs on; ours holds
      lastEnvT = env.t;
      G.t = env.t - tShift;
    }

    /* seconds into the break (-1 elsewhere): the hit is at 0.5 s, the shake runs 0.5 to 1.0 s */
    const tb = G.beat === idxOf("break") ? G.secs("break") : -1;
    let hitShake = 0;
    if (tb >= 0.5 && tb < 1.0) { const k = 1 - (tb - 0.5) / 0.5; hitShake = 5.2 * k * k; }
    const shk = G.reduced ? 0 : G.shake + hitShake;
    let sxh = G.shakeRX * shk * 12;
    let syh = G.shakeRY * shk * 9;
    const au = G.beat >= idxOf("burst") && G.beat <= idxOf("land") && window.GenRexOut ? GenRexOut.shake() : null;
    const gtRaw = G.t;
    if (au) { sxh = au.x; syh = au.y; G.t -= au.h; }   // the background layers read the clock held at the tick (restored before Rex draws)   // the Rex stretch: no random shake, the authored offset
    const bz = G.camZ = blessZoom();   // drawName holds the labels back against it
    ctx.save();   // closed at the end of draw
    ctx.translate(BLESS.x * G.W * (1 - bz), BLESS.y * G.H * (1 - bz));
    ctx.scale(bz, bz);
    ctx.save();
    ctx.translate(sxh, syh);
    const z = G.zoomDraw || G.zoom || 1;
    if (z !== 1) {
      let zx = G.W * 0.5, zy = G.H * 0.5;
      if ((G.beat >= G.idxOf("burst") && G.beat <= G.idxOf("land")) && window.GenRexOut) {   // zoom in about the fist as it comes
        const c = GenRexOut.cam(), f = clamp((z - c.z0) / Math.max(0.001, c.z1 - c.z0), 0, 1);
        zx = mix(zx, c.fx, f); zy = mix(zy, c.fy, f);
      }
      ctx.translate(zx, zy);
      ctx.scale(z, z);
      ctx.translate(-zx, -zy);
    }

    const uDrawn = G.beat === idxOf("point") || G.beat === idxOf("drawn")   // the bridge draws from T 2.2 to 4.4
      ? smooth(clamp(((G.beat === idxOf("point") ? G.secs("point") : 2 + G.secs("drawn")) - 2.2) / 2.2, 0, 1)) : since("drawn");
    const uBreak = G.beat < idxOf("break") ? 0 : smooth(clamp(G.secs("break") / G.BREAK_SECS, 0, 1));   // pinned to the old 6 s
    const uWalk  = since("walk");
    const uRoot  = since("root");
    const uSwarm = since("enter");
    const uWomb  = since("drop");
    const pastBirth = G.beat >= G.idxOf("land") ? 1 : 0;
    const uBirth = pastBirth;
    const uFight = pastBirth;
    const uLand  = since("land");
    const uFlee  = since("flee");
    const uNow   = only("now");

    /* from enter on the placeholder below paints opaque over the whole outside scene;
       skip it while the cover is full (the fade-in at the start of enter still paints it) */
    const covered = G.beat > G.idxOf("enter") && G.beat <= G.idxOf("corrupt")
      || (G.beat === G.idxOf("enter") && linear("enter") >= 0.78);
    let L = null;
    const vk = !!window.GenValkhar && G.beat >= idxOf("gods") && G.beat <= idxOf("stalemate");   // inside Rex at the Valkhar spot: its own drawing, no outside landscape
    if (vk) GenValkhar.draw(ctx);
    if (!covered && !vk) {
      fillBg(ctx);
      if (window.GenTier3) GenTier3.draw(ctx, G.W, G.H, z, sxh, syh);
      const bl = G.BEATS[G.beat].id === "break" && window.GenTier3 ? GenTier3.offset("brim") : null;
      const lurched = !!(bl && bl.dx !== 0);
      // the far-realm blobs read as one flat ellipse behind the walkers: dim them through walk and root, back to full once the womb beat begins
      const farDim = 1 - 0.75 * uWalk * (1 - since("enter"));
      const amt = clamp((uBreak * 0.4 + uWalk * 0.55) * (1 - uLand * 0.7) * farDim, 0, 1);
      if (G.sceneOf(G.beat) !== "birth") drawChaos(ctx, lurched && G.local < 2.5 ? Math.min(1, amt + 0.14) : amt);
      const streak = uWalk * (1 - uRoot) * 52
        + uFlee * (1 - since("war")) * 70
        + since("eternity") * 84
        + (G.beat === G.idxOf("landfall") ? 70 * Math.abs(GenOpen.camU(G.local + 1 / 60) - GenOpen.camU(G.local)) * 60 / GenOpen.cruise : 0);   /* by camera speed, 70 at cruise */
      drawMotes(ctx, clamp(uBreak * 0.55 + uWalk * 0.45 + uLand * 0.15 + uFlee * 0.2, 0, 1), streak);
      GenElem.drawResidue(ctx);   // what the first waves left in the void, for good

      const iDeep = idxOf("deep"), iSlip = idxOf("slip");
      let dive = 0;
      if (G.beat === iDeep) dive = smooth(clamp(linear("deep") / 0.30, 0, 1));
      else if (G.beat === iSlip) dive = 1 - smooth(clamp((linear("slip") - 0.45) / 0.55, 0, 1));
      const diveY = dive * DIVE_DEPTH * G.H;
      ctx.save();
      ctx.translate(0, -diveY);

      /* implode 0-0.4 s, a short dark beat to 0.5 s, then the point is gone (the hit) */
      const iPoint = idxOf("point"), iDrawn = idxOf("drawn");
      const dPt = G.BEATS[iPoint].dur, dDr = G.BEATS[iDrawn].dur;
      const tension = G.beat < iPoint ? 0
        : G.beat === iPoint ? clamp(linear("point") * dPt / (dPt + dDr), 0, 1)
        : G.beat === iDrawn ? clamp((dPt + linear("drawn") * dDr) / (dPt + dDr), 0, 1)
        : 1;
      const pointVis = tb >= 2.1 || G.beat > idxOf("break") ? 0   // past 0.5 the point is gone; its rings fly open and out
        : (G.beat > iPoint ? 1 : mix(0.75, 1, linear("point")));
      drawPoint(ctx, pointVis, 0, tension);

      /* the instant the point breaks: a kick; the flash, ring and shake are drawn from tb */
      const breakLin = G.beat < idxOf("break") ? 0 : clamp(G.secs("break") / G.BREAK_SECS, 0, 1);   // pinned to the old 6 s
      if (breakLin > 0.20 && !broke) {
        broke = true;
        G.zoomKick = Math.max(G.zoomKick, 0.05);
      }
      const tbs = G.secs("break");
      if (window.GenGiants && tbs >= 2.8 + G.TITAN_HOLD && tbs < 5.85 + G.TITAN_HOLD) { ctx.save(); unzoom(ctx, z); GenGiants.loom(ctx, G.W, G.H, tbs); ctx.restore(); }   // the killer giant passes behind the standing titans (T 13.3 to 16.35)
      const tTrade = G.secs("trade");
      if (tTrade >= GenTitanFight.BURST && tTrade < 13) { ctx.save(); unzoom(ctx, z); GenRockTitans.bigD(ctx); ctx.restore(); }   // the survivor, grown into giant D, stands behind the breaking hill for about a second
      // the birth modules take over today's drawing while on; births.on(10.9) is true once that module is ready at all
      const burst = !!window.GenBurst && GenBurst.on(tTrade), births = !!window.GenBirths && GenBirths.on(tTrade), born = !!window.GenBirths && GenBirths.on(10.9);
      if (burst) GenBurst.draw(ctx, tTrade);
      else if (GenRockTitans.on(tbs)) GenRockTitans.draw(ctx, tbs);   // rest-pose rock titans take the rocks' slot
      else if (!(tb >= 0.5 && tb < 3)) GenMatter.drawRocks(ctx, tbs);   // outside the burst the rocks sit under the bridge too (inside it they are drawn with the clots)
      GenVoid.drawSpan(ctx, uDrawn);
      GenElem.draw(ctx);        // wave one: dust, air, wind, sound, colour, light (under the old ones, so the figures hide it)
      GenElem.drawAirDrift(ctx);   // the glass and the three stars: background, under every old one
      if (window.GenCeiling) GenCeiling.draw(ctx, G.W, G.H, GenElem.seaRise(G.W, G.H), G.reduced ? 0 : gtRaw);   // the raw clock, also inside the Rex stretch: a held clock can step back by a float's width, which restarts the ceiling's gust clock for good   // the ceiling mass, grown on the sea's clock
      /* the fight opens on a calm, plain womb: from burst through drop the shards, chips, travellers, inside layer, veins, cry and motes are off
         (eased out over the last second of corrupt, back in over the first 1.5 s of land) */
      const iBurst = idxOf("burst"), iDrop = idxOf("drop");
      const plain = G.beat >= iBurst && G.beat <= iDrop ? 1
        : G.beat === iBurst - 1 ? smooth(clamp(G.secs(G.BEATS[G.beat].id) - (G.BEATS[G.beat].dur - 1), 0, 1))
        : G.beat === iDrop + 1 ? 1 - smooth(clamp(G.secs(G.BEATS[G.beat].id) / 1.5, 0, 1))
        : 0;
      G.plain = plain;
      const gated = fn => { if (plain >= 0.99) return; ctx.save(); ctx.globalAlpha *= 1 - plain; fn(); ctx.restore(); };
      gated(() => GenOld.drawShards(ctx, clamp((breakLin - 0.22) / 0.70, 0, 1), lurched ? 0.15 : 0));
      const march = mix(0.05 * smooth(clamp((tTrade - 11.4 - GenTitanFight.ADD) / 1.6, 0, 1)), 1, G.linear("walk"));   // step off early, then a steady linear pace
      // the old ones still climbing out of the mass sit behind its stones
      if (!births) gated(() => GenOld.drawOldOnes(ctx, { emerge: tTrade, walk: march, cling: 0, still: 0, watch: 0, flesh: null, look: sx(0), layer: "inside" }));
      GenMatter.draw(ctx);      // wave two: flesh, stone, insects, storms; the stone gathers into the mass the old ones climb out of

      const pain = 0.4 + uRoot * 0.2 + uSwarm * 1.15 * (1 - uWomb) + uWomb * 0.12;
      const approaching = clamp((G.cam - (ROOT_U - 0.95)) / 0.55, 0, 1);
      const uLandG = G.beat === idxOf("land") && window.GenRexOut && GenRexOut.landNow() != null ? smooth(GenRexOut.landNow() / G.BEATS[idxOf("land")].dur) : uLand;   // the land's clock on the table
      const fleshVis = approaching * (1 - uLandG * 0.28);
      const shedD = G.BEATS[idxOf("shed")].dur, sB0 = G.secs("burst"), sB = sB0 >= G.BEATS[idxOf("burst")].dur ? Math.max(G.BEATS[idxOf("burst")].dur, sB0 - shedD) : sB0;   // the shed beat holds the fight's clock
      const sT = G.beat >= idxOf("burst") && G.beat <= idxOf("land") && window.GenRexOut && GenRexOut.shake() ? Math.floor(sB * 12 + 1e-6) / 12 : sB;   // inside the Rex stretch the clock reads the output tick
      const dX = sT - G.BEATS[idxOf("burst")].dur, dLen = G.BEATS[idxOf("duel")].dur, sE = sT - (dLen - 9.25) * clamp((dX - 3) / (dLen - 3), 0, 1);   // the duel runs longer than its old 9.25 s: from 3 s into it the womb's clock closes up the extra, so drop and land deflate at the same beat times as before
      const tD = clamp((sE - 10.65) / 21.75, 0, 1);   // 0.6 s after burst barge (10.05), reaching 1 at the end of land as before (it was 3.4 s over 27.6 s on the old, longer timeline)
      G.wombDeflate = smooth(Math.pow(tD, 1.6));   // slow at first, most of the height goes in drop and land
      const geom = GenFlesh.fleshGeom(uWomb);
      const sealAmt = clamp(uWomb * 1.2, 0, 1) * (G.beat < idxOf("land") ? 1 : 0);
      const rootWomb = window.GenRootWomb && (G.beat === idxOf("root") || G.beat === idxOf("enter"));   // the Root scene's womb: a storm of flesh, no face
      if (fleshVis > 0.02 && !rootWomb) GenFlesh.drawSeal(ctx, geom, sealAmt * fleshVis * (1 - plain));   // behind the body on purpose
      const calmOn = (G.beat > G.idxOf("calm") || (G.beat === G.idxOf("calm") && (G.local >= 0.5 || G.reduced))) ? 1 : 0;
      const cling = clamp(uRoot * 0.25 + uSwarm * 0.9, 0, 1);
      const still = uWomb;
      const watch = clamp(uBirth * 0.4 + uFight, 0, 1);
      const tE = G.beat === idxOf("enter") && !G.reduced ? G.secs("enter") : 0;   // enter's clock: the debris of the titans' burst stops at 2.5 s
      const flesh = rootWomb ? GenRootWomb.draw(ctx, geom, fleshVis) : GenFlesh.drawFlesh(ctx, fleshVis, pain, uWomb, calmOn, G.beat >= G.idxOf("burst"), plain);   // no eyes or mouths from the Rex scene on
      const cryAmt = fleshVis * clamp(0.5 * uRoot + 1.0 * uSwarm * (1 - uWomb) + 0.15 * uWomb, 0, 1) * (1 - calmOn) * (1 - plain);
      if (!rootWomb) GenFlesh.drawCry(ctx, flesh, cryAmt);
      if (!rootWomb) GenFlesh.drawPatches(ctx, flesh,uSwarm * (1 - 0.85 * uWomb) * fleshVis * (1 - calmOn) * (1 - plain) * (G.beat >= idxOf("burst") && G.beat <= idxOf("land") ? 0 : G.beat === idxOf("land") + 1 ? smooth(clamp(G.secs(BEATS[G.beat].id) / 1.5, 0, 1)) : 1), GenOld.ROSTER);   // no coloured discs from burst on, through land
      const soulAmt = clamp((uRoot - 0.2) / 0.5, 0, 1) * mix(0.45, 1, uWomb) * (1 - uBirth * 0.55) * (1 - plain);
      if (!rootWomb) GenFlesh.drawSouls(ctx, flesh, soulAmt, uWomb);

      /* the old ones climb out of the mass one by one through the trade beat, and start
         down the span before it ends, so the procession never stops */
      if (tE < 2.5 && !born) gated(() => GenRockTitans.drawDebris(ctx, tTrade));   // deck and float chips of the titans' burst, behind the front old ones
      if (window.GenPale) GenPale.back(ctx, tTrade);
      if (births) GenBirths.draw(ctx, tTrade);
      else if (G.beat < idxOf("burst")) GenOld.drawOldOnes(ctx, { emerge: tTrade, walk: march, cling, still, watch, flesh, look: flesh ? flesh.cx - flesh.rx : sx(0) });
      if (window.GenPale) GenPale.front(ctx, tTrade);
      if (burst) GenBurst.drawFront(ctx, tTrade);

      G.t = gtRaw;
      if (window.GenRexOut) GenRexOut.draw(ctx);   // burst, duel and drop: Rex and Obrokxus out of the womb, in front of it

      L =lightsAt(uBirth, uFight, uLand, flesh);

      if (uFight > 0.08 && uLand < 0.2) G.shake = Math.max(G.shake, 0.22 + uFight * 0.2);
      if (uFight > 0.82 && uLand < 0.2) G.shake = Math.max(G.shake, 0.55 + (1 - L.yAmt) * 0.45);
      if (uBirth > 0.35 && uBirth < 0.95) G.shake = Math.max(G.shake, 0.32);

      const landTq = G.beat === idxOf("land") && window.GenRexOut ? GenRexOut.landNow() : null;   // the land's clock on the 12 per second table (null off it)
      const landRise = smooth(clamp((landTq != null ? smooth(landTq / G.BEATS[idxOf("land")].dur) : uLand) / 0.9, 0, 1));
      /* inside Rex the depths paint opaque rock over everything below
         1.69 screen heights, so the land fill can stop just under that */
      const depthsOn = (G.beat === iDeep || G.beat === iSlip) && dive >= 0.001;
      const hasCut = window.GenRexOut && GenRexOut.cutGeom;
      drawRexLand(ctx, landRise, sx(G.ROOT_U - 0.42), G.H * 0.86, depthsOn ? G.H * 1.72 : null,
        hasCut ? GenRexOut.cutGeom(LAND_CUT) : null, hasCut ? GenRexOut.cutPath : null, landTq);
      if (au) G.t = gtRaw - au.h;   // the Rex stretch: the sea reads the held clock too
      GenElem.drawSea(ctx);   // the sea bed, over the matter, flesh and land, under the gods
      drawGodsBirth(ctx, flesh);
      if (window.GenDepths) GenDepths.drawDepths(ctx, dive, diveY);
      drawRexHole(ctx);
      drawSaga(ctx);
      ctx.restore();
    }
    if (uSwarm > 0.1 && since("soup") < 0.2) G.shake = Math.max(G.shake, 0.18);

    drawInsidePlaceholder(ctx);
    if (G.beat === G.idxOf("soup") && window.GenSoup) GenSoup.draw(ctx, G.W, G.H, G.local, G.reduced);
    if (G.beat === G.idxOf("eye") && window.GenEye) GenEye.draw(ctx, G.W, G.H, G.local, G.reduced);
    if (G.beat === G.idxOf("roles") && window.GenRoles) GenRoles.draw(ctx, G.W, G.H, G.local, G.reduced);
    if (G.beat === G.idxOf("circle") && window.GenCircle) GenCircle.draw(ctx, G.W, G.H, G.local, G.reduced);
    if (G.beat === G.idxOf("chains") && window.GenChains) GenChains.draw(ctx, G.W, G.H, G.local, G.reduced);
    if (G.beat === G.idxOf("corrupt") && window.GenCorrupt) GenCorrupt.draw(ctx, G.W, G.H, G.local, G.reduced);

    if (L && L.die > 0.02 && L.die < 0.55 && G.beat !== idxOf("land")) {   // the dark red wash of the old fight-to-land cut; land follows drop now, so it opened on a full-frame step
      const p = 1 - Math.abs(L.die - 0.22) / 0.22;
      if (p > 0) {
        ctx.fillStyle = `rgba(40,4,8,${0.22 * p})`;
        ctx.fillRect(-20, -20, G.W + 40, G.H + 40);
      }
    }
    const flash = Math.max(G.flash, window.GenSaga ? GenSaga.glareLevel() : 0);
    if (flash > 0.02) {
      ctx.fillStyle = `rgba(200,200,205,${0.18 * flash})`;
      ctx.fillRect(-20, -20, G.W + 40, G.H + 40);
    }
    if (tb >= 1.6 && tb < G.BEATS[idxOf("break")].dur) {   // the clots outlast the wash: they hand over to the sea and the air
      if (window.GenGiants) { ctx.save(); unzoom(ctx, z); GenGiants.draw(ctx, G.W, G.H, tb); ctx.restore(); }   // the giants drift and leave (all gone by 3.35 s), same layer as in the blast
      drawTorn(ctx, tb, sx(0), 0.46 * G.H);
      if (tb < 3) {
        GenElem.drawClots(ctx, tb);
        GenMatter.drawRocks(ctx, tb);   // in front of the clots, under the bridge
      }
      GenVoid.drawSpan(ctx, uDrawn);
      GenMatter.drawSwarmBreak(ctx);   // the insects, over the bridge as in matter
    }
    if (tb >= 0.5 && tb < 1.6) {
      /* the bang: a cold navy full-frame wash, full at onset (tb 0.5), one smooth fall to nothing by tb 1.1 */
      const fu = Math.max(0, 1 - (tb - 0.5) / 0.6), fa = fu * fu;
      if (fa > 0.005) {
        ctx.globalAlpha = fa;
        ctx.fillStyle = hitGrad(ctx, sx(0), 0.46 * G.H);
        ctx.fillRect(-160, -160, G.W + 320, G.H + 320);
      }
      const rx = sx(0), ry = 0.46 * G.H;
      const m = Math.min(G.W, G.H);
      ctx.globalAlpha = 1;
      drawOpening(ctx, 1);   // the point's rings, flung out over the wash, under the giants, the torn ring, the debris and the bridge
      if (window.GenGiants) { ctx.save(); unzoom(ctx, z); GenGiants.draw(ctx, G.W, G.H, tb); ctx.restore(); }   // the giants come in from 0.95 s, dark against its light, over the wash, under the torn ring, the clots and the bridge
      drawTorn(ctx, tb, sx(0), 0.46 * G.H);
      GenElem.drawClots(ctx, tb);   // the clots thrown from the hole, under the bridge
      GenMatter.drawRocks(ctx, tb);   // the rocks in front of them, still under the bridge
      GenVoid.drawSpan(ctx, uDrawn);   // the bridge stays through the wash: drawn again over it
      GenMatter.drawSwarmBreak(ctx);   // the insects, thrown out by the blast, over the bridge
    }

    ctx.restore();
    if (G.beat === idxOf("walk")) drawLastPoint(ctx, G.secs("walk"));   // screen space: the camera has drifted, the point lights where the opening's stood

    const imp = !!(window.GenRexOut && G.beat >= idxOf("burst") && G.beat <= idxOf("drop") && GenRexOut.impact(ctx));   // the Rex stretch's two impact frames: flat field and flat figures over everything above
    const noScrim = imp || !!(window.GenChains && (G.beat === idxOf("chains") || G.beat === idxOf("corrupt")) && GenChains.flatFloor());   // root's one-tone floor inside the grey circle is a flat field too
    if (overlay && !warming && noScrim !== impOn) { impOn = noScrim; overlay.classList.toggle("flat", noScrim); }   // the overlay's soft dark scrim (bridge.css .genesis) would show on the flat field: off for those frames
    const round = G.beat === idxOf("point") || G.beat === idxOf("drawn") || (G.beat === idxOf("break") && G.secs("break") < 0.5);   // until the burst the scrim is round: an oval shows behind the rings
    if (overlay && !warming && round !== roundOn) { roundOn = round; overlay.classList.toggle("round", round); }

    if (G.beat === idxOf("trade") && !G.reduced && !warming) GenTitanFight.warp(ctx, G.secs("trade"), sx(0), (0.64 - 0.3) * G.H, G.W, G.H);   // the end of reality warps: the painted scene breaks up round the hit point, before the fades; the caption and controls are not on this canvas

    if (uNow > 0.001) {
      const fade = smooth(uNow);
      if (fade < 0.5) {
        ctx.fillStyle = `rgba(13,17,20,${fade / 0.5})`;
        ctx.fillRect(0, 0, G.W, G.H);
      } else {
        drawLiveWorld(ctx, 1);
        ctx.fillStyle = `rgba(13,17,20,${1 - (fade - 0.5) / 0.5})`;
        ctx.fillRect(0, 0, G.W, G.H);
      }
    }
    ctx.restore();
  }

  /* undo the camera zoom: the edge-sunk traces are screen-space, so they stay inside the frame */
  function unzoom(ctx, z) {
    if (z === 1) return;
    ctx.translate(G.W * 0.5, G.H * 0.5);
    ctx.scale(1 / z, 1 / z);
    ctx.translate(-G.W * 0.5, -G.H * 0.5);
  }

  /* the burst: a torn ring round the point, uneven hard-edged pieces of the shock ring, each flying at its own speed and turning until it is off screen */
  function drawTorn(ctx, tb, x, y) {
    const a = G.reduced ? 0.25 : tb - 0.5;
    if (a < 0 || (G.reduced && tb >= 1.0)) return;
    const m = Math.min(G.W, G.H), h = GenVoid.hh, N = 22;
    ctx.fillStyle = "#242424";
    for (let i = 0; i < N; i++) {
      if (i % 6 === 2 || i === 11) continue;   // the missing pieces: 17 left
      const th = (i + 0.7 * (h(i, 1, 90) - 0.5)) * 6.283 / N;
      const r = m * (0.07 + 0.17 * (1 - Math.exp(-a / 0.09)) + (0.45 + 0.65 * h(i, 2, 90)) * a);
      const R = 0.24 * m, half = (0.35 + 0.75 * h(i, 3, 90)) * Math.PI / N, w = m * (0.012 + 0.05 * h(i, 4, 90) * h(i, 5, 90));
      ctx.save();
      ctx.translate(x + Math.cos(th) * r, y + Math.sin(th) * r);
      ctx.rotate(th + (h(i, 6, 90) - 0.5) * 4.4 * a);
      ctx.beginPath();
      for (let j = 0; j < 10; j++) {   // out along the outer edge, back along the inner one, every corner torn differently
        const out = j < 5, u = (out ? j : 9 - j) / 4, q = half * (2 * u - 1) + (h(i, j, 91) - 0.5) * half * 0.5;
        const rr = R + (out ? 0.5 : -0.5) * w * (0.35 + 1.3 * h(i, j, 92));
        const px = Math.cos(q) * rr - R, py = Math.sin(q) * rr;
        j ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  function drawInsidePlaceholder(ctx) {
    const a = idxOf("enter"), b = idxOf("corrupt");
    if (!(a < BEATS.length && G.beat >= a && G.beat <= b)) return;
    const tEn = G.beat === a ? G.secs("enter") : 99;
    const rushing = tEn >= 3.4 && tEn < 3.9, layering = tEn >= 3.9 && tEn < 4.4 && window.GenRootWomb;   // 3.4 s the plunge, 3.9 s the dark layer
    const cover = G.beat === a ? (tEn >= 4.4 ? 1 : 0) : 1;
    ctx.save();
    const pr = ctx.canvas.width / G.W;
    ctx.setTransform(pr, 0, 0, pr, 0, 0);
    ctx.globalAlpha = cover;
    const e = smooth(clamp((tEn - 4.5) / 0.45, 0, 1));   // 4.5 s on: ease the two ellipses onto soup's inside
    const body = () => {
      const W = G.W, H = G.H, m = (a, b) => a + (b - a) * e;
      ctx.fillStyle = "#2a0a10";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#4a141c";
      ctx.beginPath();
      ctx.ellipse(W * 0.5, H * 0.5, W * m(0.46, 0.62), H * m(0.42, 0.60), 0, 0, Math.PI * 2);
      ctx.fill();
      const cx = W * m(0.46, 0.46), rx = W * m(0.30, 0.46), ry = H * m(0.27, 0.44);
      ctx.fillStyle = "#6b2029";
      ctx.beginPath();
      ctx.ellipse(cx, H * 0.5, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      if (e > 0) {   // soup's lit round area, clipped to the mid ellipse, grows in with it
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, H * 0.5, rx, ry, 0, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = "#8e3037";
        ctx.beginPath();
        ctx.ellipse(cx - rx * m(0.62, 0.43), H * 0.5, rx * m(0.50, 0.45), ry * 1.05, 0, 0, Math.PI * 2);   // its edge ends on the soup wall's lit arc (0.47 W)
        ctx.fill();
        ctx.restore();
        if (window.GenSoup) {   // soup's inside (wall and sheets of flesh) comes up over the oval, growing to soup's own zoom so the cut to soup does not jump
          const z = 1 + (ZOOM.soup[0] - 1) * e;
          ctx.save();
          ctx.globalAlpha = cover * e;
          ctx.translate(W * 0.5, H * 0.5);
          ctx.scale(z, z);
          ctx.translate(-W * 0.5, -H * 0.5);
          GenSoup.drawBackdrop(ctx, W, H);
          ctx.restore();
        }
      }
    };
    if (rushing && window.GenRootWomb) { ctx.globalAlpha = 1; GenRootWomb.rush(ctx, G.W, G.H, (tEn - 3.4) / 0.5); }
    else if (layering) { ctx.globalAlpha = 1; GenRootWomb.tear(ctx, G.W, G.H, (tEn / 5 - 0.5) / 0.5, body); }
    else if (cover > 0) body();
    ctx.restore();
  }

  /* ---- input --------------------------------------------- */
  // attached in play(), removed in finish(): the page scrolls freely otherwise
  function holdPage(e) {
    if (!G.active) return;
    e.preventDefault();
  }

  if (overlay) {
    overlay.addEventListener("click", e => {
      if (e.target === skipEl || e.target === pauseEl) return;
      e.stopPropagation();
    });
    overlay.addEventListener("pointerdown", e => {
      if (e.target === skipEl || e.target === pauseEl) return;
      e.stopPropagation();
    });
  }
  if (skipEl) {
    skipEl.addEventListener("click", e => {
      e.stopPropagation();
      skip();
    });
  }
  if (pauseEl) {
    pauseEl.addEventListener("click", e => {
      e.stopPropagation();
      setPause(!G.paused);
      pauseEl.blur();   // keep focus off it so Space never presses it a second time
    });
  }
  if (trackEl) {
    trackEl.addEventListener("pointerdown", e => {
      if (!G.active) return;
      e.preventDefault();
      try { trackEl.setPointerCapture(e.pointerId); } catch (err) {}
      seekFromPointer(e);
    });
    trackEl.addEventListener("pointermove", e => {
      if (!G.active || !trackEl.hasPointerCapture(e.pointerId)) return;
      seekFromPointer(e);
    });
  }
  if (prevEl) prevEl.addEventListener("click", e => { e.stopPropagation(); stepBeat(-1); });
  if (nextEl) nextEl.addEventListener("click", e => { e.stopPropagation(); stepBeat(1); });
  addEventListener("keydown", e => {
    if (!G.active) return;
    if (e.key === "Escape") { e.preventDefault(); skip(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); stepBeat(-1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); stepBeat(1); }
    else if (e.key === " " || e.code === "Space") {
      e.preventDefault();
      if (!e.repeat) setPause(!G.paused);
    }
  }, true);
  addEventListener("keyup", e => {
    if (G.active && (e.key === " " || e.code === "Space")) e.preventDefault();   // no click on a focused button
  }, true);

  document.addEventListener("site:enter", e => {
    const d = e.detail || {};
    if (G.active) return;
    const segId = G.SCENE;
    /* a URL-started play waits for the gate and its fade to be gone (gate:gone; window.gateGone if it already fired) */
    const afterGate = fn => {
      if (window.gateGone) setTimeout(fn, 80);
      else document.addEventListener("gate:gone", () => setTimeout(fn, 80), { once: true });
    };
    if (segId) {
      afterGate(() => { if (!G.active) playScene(segId, true); });
      return;
    }
    if (FORCE) {
      afterGate(() => { if (!G.active) play({ thenMode: "void" }); });
      return;
    }
  });

  return {
    get active() { return G.active; },
    get pending() { return pending(); },
    get seaming() { return seaming; },
    play, playScene, playSegment: playScene, warm, warmStep, warmSteps, segmentSeen, skip, seek, step, draw,
  };
})();

/* js/bridge/bridge-readout.js — the log's voice, hull damage, and the canvas instrument bank */
(function () {
  const B = window.Bridge;
  if (!B) return;
  const { host, LAND, SLOT, CAM, activeMarks } = B;
  const { fmt } = Util;

  /* ── the readout ───────────────────────────────────────────
     Every line is an instrument talking: gravity, pressure, air,
     temperature, field, dose, strain, range. On a surface the
     numbers sit where they should. Out on the span they don't,
     and in the worst places they leave the dial entirely and
     take a piece of the hull with them. */
  B.voice = BridgeVoice.create({
    get camX() { return B.camX; }, get vel() { return B.vel; }, get chaosNow() { return B.chaosNow; },
    get futureNow() { return B.futureNow; }, get ship() { return B.ship; },
    get env() { return B.env; },
    get breaches() { return breaches; }, activeMarks, LAND, SLOT, CAM,
  });
  const { pickOne, rnd, rint, fuelPool, ANY, ZONES, ERR_RESP, DC_RESP, REPAIR_STEP, DEGRADED, zoneAt, zoneHeat } = B.voice;

  /* ── hull damage ──────────────────────────────────────────
     A crit reading isn't just a red line: it opens a sector,
     and damage control closes it again over the next half
     minute, out loud. */
  let breaches = [], damageCool = 0, degradeAt = 0;
  const MAX_BREACH = 3;

  /* the eight sectors lie on the four drawn parts (aft to fore); env.ship is what the HUD's ship diagram reads:
     parts 0..1 damage per part, hits the live breaches (u along the ship, v down it, t age s, fixed 0..1 weld) */
  const SEC_PART = [0, "mid", "mid", "hull", "hull", "top", "top", "nose", "nose"];
  const HIT_AT = { mid: [0.12, 0.55], hull: [0.45, 0.86], top: [0.36, 0.14], nose: [0.93, 0.5] };
  const shipEnv = () => B.env && B.env.ship;
  function partSync() {
    const sh = shipEnv(); if (!sh) return;
    for (const p in sh.parts) sh.parts[p] = 0;
    for (const b of breaches) sh.parts[b.hit.part] = Math.min(1, sh.parts[b.hit.part] + (1 - b.integrity) * (1 - b.hit.fixed));   // stacked hits on a part add up, up to all of it
  }

  const PART_NAME = { mid: "engine", top: "top", hull: "hull", nose: "nose" };
  function takeDamage(label, sev, part, reading) {
    const taken = breaches.map(b => b.sec);
    const free = [];
    for (let i = 1; i <= 8; i++) if (taken.indexOf(i) < 0 && (!part || SEC_PART[i] === part)) free.push(i);
    if (!free.length) return false;
    const sec = pickOne(free);
    part = SEC_PART[sec];
    const integrity = Math.max(0, Math.min(0.88, 1 - sev * (sev >= 1 ? rnd(1, 1.1) : rnd(0.5, 1.1))));   // a heavy hit (sev 1) takes the whole part
    const dur = 14 + sev * 22 + rnd(0, 8);

    B.log.push(`${reading ? PART_NAME[part] : "hull"} sector ${sec} · ${label} · integrity ${Math.round(integrity * 100)}%`, "err");
    if (reading) B.log.push(reading, "err");
    B.log.push(pickOne(DC_RESP)(sec), "rep");

    if (window.Instruments && Instruments.impact) Instruments.impact(sec, 0.4 + sev * 3.2);
    if (window.Instruments && Instruments.setRepair) Instruments.setRepair(sec, true);

    const hit = { part, u: HIT_AT[part][0] + rnd(-0.04, 0.04), v: HIT_AT[part][1] + rnd(-0.06, 0.06), t: 0, fixed: 0 };
    if (shipEnv()) shipEnv().hits.push(hit);
    breaches.push({ sec, label, integrity, t: 0, dur, next: dur * 0.34, hit });
    partSync();
    damageCool = 18 + Math.random() * 16;
    return true;
  }
  B.takeDamage = takeDamage;

  /* a site's field stresses one part: heat the engine, wear and density the lower hull, radiation and chaos the sensing side, g and shear the nose.
     One hit per crossing of the threshold inside a site, one per part per 6 s, never past MAX_BREACH */
  const SITE_HIT = {
    mid: ["engine bay scorch", e => e.heat, v => `heat ${Math.round(v * 100)}% · bay past rated · nothing is burning`],
    hull: ["lower plating wear", e => Math.max(e.wear, (e.rho - 1) / 1.2), v => `wear ${Math.round(Math.min(1, v) * 100)}% · plating thinning · no contact made`],
    top: ["sensor deck burn", e => Math.max(e.rad, e.chaos * 0.9), v => `dose ${Math.round(v * 100)}% · deck over limit · shielding reads intact`],
    nose: ["nose shear crack", e => Math.max(e.gAnom, e.jitter * 1.4), v => `shear ${Math.round(v * 100)}% · prow flexing · nothing pushes it`],
  };
  const siteArmed = { mid: true, hull: true, top: true, nose: true }, siteCool = { mid: 0, hull: 0, top: 0, nose: 0 };
  let siteGap = 0;   // shared: no site hit on any part until it runs out, so a burst reads as separate hits
  B.siteHits = function (e, dt) {
    if (siteGap > 0) siteGap -= dt;
    for (const p in SITE_HIT) {
      const v = SITE_HIT[p][1](e);
      if (siteCool[p] > 0) siteCool[p] -= dt;
      if (v < 0.45) siteArmed[p] = true;
      if (!siteArmed[p] || v < 0.6 || e.w < 0.4 || siteCool[p] > 0 || siteGap > 0 || breaches.length >= MAX_BREACH) continue;
      siteCool[p] = 6;
      if (takeDamage(SITE_HIT[p][0], 0.3 + 0.5 * Math.min(1, v), p, SITE_HIT[p][2](v))) { siteArmed[p] = false; siteGap = rnd(1.5, 3); }
    }
  };

  /* five repair units (env.ship.units, each {id, state: dock|out|work|back, part, t s in the state, d s the flight takes}): each is 20% of the repair capacity.
     They launch from the dock 0.25 s apart, split over the open breaches by damage (each gets one first), weld only once landed, and return when it seals */
  const NUNITS = 5, REPAIR_BASE = 0.6;   // ~3.6x the r5 rate (flight time is not welding: measures 3x)
  let unitGap = 0; const unitBreach = [];
  function unitCount(b, us) { let n = 0; for (let i = 0; i < us.length; i++) if (unitBreach[i] === b && us[i].state !== "dock" && us[i].state !== "back") n++; return n; }
  function workCount(b, us) { let n = 0; for (let i = 0; i < us.length; i++) if (unitBreach[i] === b && us[i].state === "work") n++; return n; }
  const want = new Map();
  function needyBreach(us) {   // the open breach that should get the next unit: heavier parts want more, each gets one first
    let wsum = 0; for (const b of breaches) wsum += 1 - b.integrity;
    wsum = wsum || 1;
    const spare = Math.max(0, NUNITS - breaches.length); let left = spare;
    want.clear();
    for (const b of breaches) { const w = Math.floor(spare * (1 - b.integrity) / wsum); want.set(b, 1 + w); left -= w; }
    breaches.slice().sort((a, b) => a.integrity - b.integrity).forEach(b => { if (left > 0) { want.set(b, want.get(b) + 1); left--; } });   // the heaviest takes the remainder
    let best = null, bc = 0;
    for (const x of breaches) {
      const c = unitCount(x, us);
      if (c < want.get(x) && (!best || c < bc || (c === bc && x.integrity < best.integrity))) { best = x; bc = c; }
    }
    return best;
  }
  function runUnits(dt) {
    const sh = shipEnv(); if (!sh) return;
    if (!sh.units) { sh.units = []; for (let i = 0; i < NUNITS; i++) sh.units.push({ id: i, state: "dock", part: null, t: 0, d: 1 }); }
    const us = sh.units;
    if (!sh.queued) sh.queued = {};   // sh.queued[part]: an open breach no unit has reached yet (cleared when one starts work)
    us.forEach((u, i) => {
      u.t += dt;
      const b = unitBreach[i];
      if (u.state !== "dock" && u.state !== "back" && (!b || breaches.indexOf(b) < 0)) {
        const nb = needyBreach(us);   // sealed: straight on to the next open breach that is short of units, home only when none is
        if (nb) { u.state = "out"; u.part = nb.hit.part; u.t = 0; u.d = rnd(0.8, 1.2); unitBreach[i] = nb; }
        else { u.state = "back"; u.t = 0; u.d = rnd(0.8, 1); unitBreach[i] = null; }
      }
      else if (u.state === "out" && u.t >= u.d) { u.state = "work"; u.t = 0; }
      else if (u.state === "back" && u.t >= u.d) { u.state = "dock"; u.part = null; u.t = 0; }
    });
    if (unitGap > 0) unitGap -= dt;
    for (const k in sh.queued) delete sh.queued[k];
    if (!breaches.length) return;
    let idle = -1;
    for (let i = 0; i < us.length; i++) if (us[i].state === "dock") { idle = i; break; }
    let starved = null;
    for (const b of breaches) {
      if (!starved && unitCount(b, us) === 0) starved = b;
      if (workCount(b, us) === 0) sh.queued[b.hit.part] = true;
    }
    if (idle < 0 && starved) {   // every unit is busy and a breach has none: send one from the best-staffed breach straight to it
      let rich = breaches[0];
      for (const b of breaches) if (unitCount(b, us) > unitCount(rich, us)) rich = b;
      if (unitCount(rich, us) > 1) {
        const i = us.findIndex((u, j) => unitBreach[j] === rich && u.state === "work");
        if (i >= 0) { const u = us[i]; u.state = "out"; u.part = starved.hit.part; u.t = 0; u.d = rnd(0.8, 1.2); unitBreach[i] = starved; }
      }
    }
    if (idle >= 0 && unitGap <= 0) {
      const b = needyBreach(us);
      if (b) { const u = us[idle]; u.state = "out"; u.part = b.hit.part; u.t = 0; u.d = rnd(0.8, 1.2); unitBreach[idle] = b; unitGap = 0.25; }
    }
  }

  function runRepair(dt) {
    if (damageCool > 0) damageCool -= dt;
    runUnits(dt);
    if (!breaches.length) { degradeAt = 0; return; }

    for (let i = breaches.length - 1; i >= 0; i--) {
      const b = breaches[i];
      b.t += dt;
      const sh0 = shipEnv(), working = sh0 && sh0.units ? workCount(b, sh0.units) : 0;
      b.hit.t = b.t; b.hit.fixed = Math.min(1, b.hit.fixed + working * 0.2 * REPAIR_BASE * dt / (1 + (1 - b.integrity)));   // units on the spot weld it; none landed yet, nothing moves
      const prog = b.hit.fixed;
      if (prog >= 1) {
        breaches.splice(i, 1);
        const sh = shipEnv(), hi = sh ? sh.hits.indexOf(b.hit) : -1; if (hi >= 0) sh.hits.splice(hi, 1);
        partSync();
        if (window.Instruments && Instruments.setRepair) Instruments.setRepair(b.sec, false);
        B.log.push(`sector ${b.sec} sealed · integrity ${rint(94, 99)}% · nominal`, "good");
        continue;
      }
      if (b.t >= b.next && prog > 0) {
        b.next = b.t + b.dur * rnd(0.26, 0.4);
        const pct = Math.round((b.integrity + (1 - b.integrity) * prog) * 100);
        B.log.push(pickOne(REPAIR_STEP)(b.sec, pct), "rep");
      }
    }
    partSync();

    degradeAt += dt;
    if (degradeAt > 11 && breaches.length) {
      degradeAt = 0;
      B.log.push(pickOne(DEGRADED)(pickOne(breaches)), "warn");
    }
  }
  B.runRepair = runRepair;

  function idleLine() {
    const z = ZONES[zoneAt(B.camX)] || ZONES.void;
    const heat = zoneHeat(zoneAt(B.camX));
    const r = Math.random();

    if (z.crit.length && r < z.p.crit * heat && damageCool <= 0 && breaches.length < MAX_BREACH) {
      const c = pickOne(z.crit);
      B.log.push(c.t(), "crit");
      if (!takeDamage(c.label, c.sev)) B.log.push(pickOne(ERR_RESP)());
      return;
    }
    if (z.err.length && r < (z.p.crit + z.p.err) * heat) {
      B.log.push(pickOne(z.err)(), "err");
      if (Math.random() < 0.7) B.log.push(pickOne(ERR_RESP)());
      return;
    }
    if (z.warn.length && r < (z.p.crit + z.p.err + z.p.warn) * heat) {
      B.log.push(pickOne(z.warn)(), "warn");
      return;
    }
    B.log.push(pickOne(z.read.concat(ANY, fuelPool()))());
  }
  let readingAt = 0;
  let nextIdle = 3.5;

  /* which landmark's voice the signal instrument should show */
  const VOICE_OF = {
    "bnote-land": "mainland", "bnote-rex": "rex", "bnote-root": "root",
    "bnote-watcher": "watcher", "bnote-bridge": "bridge", "bnote-future": "future",
    "bnote-void": "void",
    "bnote-planet-zero": "zero", "bnote-planet-voidscape": "voidscape",
    "bnote-planet-heavylight": "heavylight", "bnote-planet-conclusus": "conclusus",
  };

  B.lastRegion = ""; B.nearest = null;
  function checkRegion() {
    let near = null, nd = Infinity;
    for (const m of activeMarks()) {
      const d = Math.abs(B.camX - m.cam);
      if (d < SLOT * 1.6 && d < nd) { near = m; nd = d; }
    }
    B.nearest = near;
    const name = near ? near.name : "open span";
    if (name === B.lastRegion) return;
    B.lastRegion = name;
    if (near) B.log.push(`entering ${near.name.toLowerCase()} — ${near.sub.toLowerCase()}`, "loc");
    else B.log.push("open span · nothing charted here", "loc");
  }
  B.checkRegion = checkRegion;

  /* the census only reports in, it doesn't sit on the panel — void only.
     It syncs its mark on arrival, so the first line is a delta and not
     the whole counter, and it speaks rarely enough to stay a texture. */
  const CENSUS = [
    n => `filed ${fmt(n)} more · remainder unknown`,
    n => `census +${fmt(n)} · ${fmt(B.catalogued)} on record`,
    n => `${fmt(n)} new entries · ${rint(2, 40)} unresolved`,
    n => `intake ${fmt(n)} · backlog ${fmt(rint(4000, 90000))}`,
  ];
  let filedMark = 0, filedAt = 0, filedIn = false, filedGap = 16;
  function reportFiled(dt) {
    const inCity = Math.abs(B.camX - LAND.mainland) < SLOT * 1.4;
    if (!inCity) { filedAt = 0; filedIn = false; return; }
    if (!filedIn) { filedIn = true; filedMark = B.catalogued; filedAt = 0; filedGap = 14 + Math.random() * 12; }
    filedAt += dt;
    if (filedAt > filedGap) {
      filedAt = 0;
      filedGap = 14 + Math.random() * 12;
      const since = Math.round(B.catalogued - filedMark);
      filedMark = B.catalogued;
      if (since > 0) B.log.push(pickOne(CENSUS)(since));
    }
  }
  B.reportFiled = reportFiled;

  let movingNow = false;
  function updateHUD(dt) {
    if (Math.abs(B.camX - LAND.mainland) < SLOT * 1.4)
      B.catalogued += (160 + Math.abs(B.vel) * 0.02) * dt;

    checkRegion();
    reportFiled(dt);
    runRepair(dt);

    readingAt += dt;
    if (readingAt > nextIdle && B.log.idle) {
      readingAt = 0;
      nextIdle = 3.2 + Math.random() * 3.4;
      idleLine();
    }
    B.log.run(dt);

    const moving = Math.abs(B.vel) > 200;
    if (moving !== movingNow) { movingNow = moving; host.classList.toggle("moving", moving); }
  }
  B.updateHUD = updateHUD;

  /* canvas-only half of the HUD: runs after the frame's DOM writes, so the
     font sets inside don't force a second style recalculation */
  function drawInstruments(dt) {
    if (B.stepEnv) B.stepEnv(dt);
    if (window.Instruments) {
      const st = B.ship ? Voidship.stats(B.ship) : null;
      const r = {
        camX: B.camX, vel: B.vel,
        speedN: st ? st.speedN : Math.min(1, Math.abs(B.vel) / CAM.maxFling),
        chaos: B.chaosNow,
        future: B.futureNow,
        env: B.env,
        spanPct: (CAM.max - B.camX) / (CAM.max - CAM.min) * 100,
        travelled: B.travelled,
        region: B.lastRegion,
        voice: B.nearest ? (VOICE_OF[B.nearest.id] || "void")
                         : (B.futureNow > 0.45 ? "future" : "void"),
        marks: activeMarks().map(m => ({
          id: m.id, cam: m.cam, oy: m.oy, name: m.name,
          claimed: !!(window.XP && XP.has("beacon-" + m.id)),
        })),
        ship: st,
        shipOy: B.ship && B.H ? B.ship.y / B.H : null,
      };
      Instruments.draw(dt, r);
      if (B.fitHud && !B.phone) { B.fitHud(); HudC25.draw({ env: B.env, st, r, dt }); }
      if (window.Anomalies) Anomalies.hud();
    }
  }
  B.drawInstruments = drawInstruments;
})();

/* js/bridge/bridge-panel.js — the log, and the setting panel gear */
(function () {
  const B = window.Bridge;
  if (!B) return;
  const { host, ctx, CAM, VOID_MIN, VOID_MAX, LAND, begin } = B;
  const { smooth } = Util;

  /* ---- the readout: a log that keeps writing, instruments under it ---- */
  B.log = BridgeLog.create(null);
  HudC25.mount(document.getElementById("bhud"));
  /* the hero has no size while the gate holds it: fit whenever the box, the dpr or the bar moves */
  let hudKey = "";
  B.fitHud = () => {
    const tb = document.querySelector(".topbar");
    const bb = tb ? tb.offsetTop + tb.getBoundingClientRect().height : undefined; /* layout bottom: the bar-away slide is a transform and must not move the span line */
    const key = B.W + "x" + B.H + "@" + B.dpr + "/" + bb + "/" + HudC25.wing();
    if (key === hudKey || !B.W || !B.H) return;
    hudKey = key;
    HudC25.resize(B.W, B.H, B.dpr, bb);
  };

  /* camera positions saved by this tab (Back / reload / same-tab return).
     Runs when the bridge opens. */
  function applyPendingView() {
    const v = B.pendingView;
    B.pendingView = null;
    if (!v) return;
    const clampTo = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
    if (Number.isFinite(v.voidCamX)) B.camX = clampTo(v.voidCamX, VOID_MIN, VOID_MAX);
  }
  B.applyPendingView = applyPendingView;

  const VIEW_KEY = Util.KEYS.VIEW;
  function saveView() {
    if (!B.entered) return;
    Util.write(sessionStorage, VIEW_KEY, JSON.stringify({ mode: "void", voidCamX: B.camX }));
  }
  B.saveView = saveView;
  addEventListener("pagehide", saveView);

  /* The ship's record: the HUD paints a row of scene triangles, category tabs
     and the open category's lore (HudC25.setRec), and #hrec lays one blank
     button over each box it publishes. Rebuilt on every claim, when a cutscene
     ends and when the boxes change. The list is closed at load. */
  const SCENE_NAMES = { birth: "Birth", root: "Root", rex: "Rex", valkhar: "Valkhar", mainland: "Mainland" };
  const CATS = ["mainland", "rex", "void"];
  const hrec = document.getElementById("hrec");
  /* pinned and showAll are recShow's: a held hover, and every triangle lit on screen only */
  let open = null, hov = null, pinned = false, showAll = false, rec = null, read = [];
  /* reopen a read beacon's note: no XP, no cutscene, no log line; the ship stops at the beacon */
  function reopenReading(m) {
    if (!window.Genesis || Genesis.active) return;
    if (B.ship) {
      Voidship.setThrusting(B.ship, false);
      Voidship.clearCourse(B.ship);
      B.ship.vel = 0; B.ship.vy = 0;
    }
    B.vel = 0;
    B.activeMark = m;
    B.camX = m.cam;
    B.showNote(m);
  }
  function buildRec() {
    if (!hrec || !window.XP || !B.MARKS) return;
    const ord = XP.readOrder;
    const rank = m => ord.indexOf("beacon-" + m.id);
    read = B.MARKS.filter(m => XP.has("beacon-" + m.id)).sort((a, b) => rank(a) - rank(b));
    const order = (window.Gen && Gen.SCENE_ORDER) || Object.keys(SCENE_NAMES);
    const catOf = m => m.cat || "void";
    rec = {
      tris: [{ key: "intro", name: "full intro", on: true }].concat(order.map(id => ({
        key: "scene-" + id,
        name: (SCENE_NAMES[id] || id).toLowerCase(),
        on: showAll || !!(window.Genesis && Genesis.segmentSeen(id)),
      }))),
      tabs: CATS.map(c => ({ key: "cat-" + c, name: c, n: read.filter(m => catOf(m) === c).length })),
      open,
      rows: read.filter(m => catOf(m) === open)
        .map(m => ({ key: "lore-" + m.id, label: m.name.replace(/^the\s+/i, "").toLowerCase() })),
      hov,
    };
    if (window.HudC25 && HudC25.setRec) HudC25.setRec(rec);
    syncButtons();
    return rec;
  }
  /* buttons are kept by key, so a rebuild under the pointer or the focus does not replace them */
  function syncButtons() {
    const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
    const labels = {};
    rec.tris.forEach(t => { if (t.on) labels[t.key] = "Play " + (t.key === "intro" ? t.name : cap(t.name)); });
    rec.tabs.forEach(t => { if (t.n > 0) labels[t.key] = cap(t.name) + ", " + t.n + " read"; });
    rec.rows.forEach(r => { labels[r.key] = read.find(m => "lore-" + m.id === r.key).name; });
    const boxes = ((window.HudC25 && HudC25.recBoxes && HudC25.recBoxes()) || []).filter(x => labels[x.key]);
    const twin = key => Array.prototype.find.call(hrec.children, b => b.dataset.key === key);
    const fa = document.activeElement;
    const focusKey = fa && hrec.contains(fa) ? fa.dataset.key : null;
    Array.from(hrec.children).forEach(b => { if (!boxes.some(x => x.key === b.dataset.key)) b.remove(); });
    boxes.forEach((box, i) => {
      let b = twin(box.key);
      if (!b) {
        b = document.createElement("button");
        b.type = "button";
        b.className = "hrec-b";
        b.dataset.key = box.key;
        b.addEventListener("pointerdown", e => e.stopPropagation());
        b.addEventListener("click", () => pick(box.key));
        b.addEventListener("pointerenter", () => setHov(box.key));
        b.addEventListener("focus", () => setHov(box.key));
        b.addEventListener("pointerleave", () => setHov(null));
        b.addEventListener("blur", () => setHov(null));
        hrec.insertBefore(b, hrec.children[i] || null);
      }
      b.setAttribute("aria-label", labels[box.key]);
      if (box.key.startsWith("cat-")) b.setAttribute("aria-expanded", String(box.key === "cat-" + open));
      Object.assign(b.style, { left: box.l + "px", top: box.t + "px", width: box.w + "px", height: box.h + "px" });
    });
    if (focusKey != null) {
      const t = twin(focusKey);
      if (t && t !== document.activeElement) t.focus({ preventScroll: true });
    }
  }
  function setHov(key) {
    if (pinned || key === hov) return;
    hov = key;
    buildRec();
  }
  function close() {
    if (open === null) return;
    open = null;
    if (hov && hov.startsWith("lore-")) { hov = null; pinned = false; }
    buildRec();
  }
  function pick(key) {
    if (!window.Genesis || Genesis.active) return;
    if (key === "intro") Genesis.play({ thenMode: "void", thenCamX: LAND.bridge });
    else if (key.startsWith("scene-")) Genesis.playScene(key.slice(6));
    else if (key.startsWith("cat-")) {
      open = open === key.slice(4) ? null : key.slice(4);
      buildRec();
    } else {
      const m = read.find(r => "lore-" + r.id === key);
      close();
      if (m) reopenReading(m);
    }
  }
  B.recShow = (cat, key) => {
    open = cat || null;
    hov = key || null;
    pinned = true;
    showAll = true;
    return buildRec();
  };
  ["pointerover", "pointermove", "pointerdown"].forEach(type => addEventListener(type, e => {
    if (!pinned || !e.isTrusted) return;
    pinned = false;
    hov = null;
    buildRec();
  }, true));
  addEventListener("pointerdown", e => { if (hrec && !hrec.contains(e.target)) close(); }, true);
  addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  document.addEventListener("site:genesis-start", close);
  document.addEventListener("hud:rec", buildRec);
  document.addEventListener("xp:award", buildRec);
  document.addEventListener("site:genesis-done", buildRec);
  addEventListener("load", buildRec);
  addEventListener("pageshow", buildRec);
  addEventListener("storage", e => { if (!e.key || e.key === Util.KEYS.PROFILE) buildRec(); });

  document.addEventListener("site:genesis-start", () => {
    begin();
    host.classList.add("is-cinematic");
    B.endBurn();
    B.stopSteering();
    if (B.ship) {
      Voidship.setThrusting(B.ship, false);
      Voidship.clearCourse(B.ship);
      B.ship.vel = 0; B.ship.vy = 0;
      B.ship.alpha = 0;
    }
    B.vel = 0;
    B.clearMark();
  });

  document.addEventListener("site:genesis-done", e => {
    host.classList.remove("is-cinematic");
    const mode = (e.detail && e.detail.mode) || "void";
    const destCam = e.detail && e.detail.camX;
    if (destCam != null) B.camX = destCam;
    else if (mode === "void") B.camX = LAND.bridge;
    B.vel = 0;
    if (B.ship) {
      B.ship.vel = 0; B.ship.vy = 0;
      Voidship.clearCourse(B.ship);
      B.ship.alpha = 0;
    }
  });

})();

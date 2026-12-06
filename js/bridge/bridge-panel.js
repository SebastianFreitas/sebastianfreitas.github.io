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

  /* The Data Archive: lore (every read beacon note, in the order read), then
     cutscenes ("Full intro" always, a scene once its seen flag is set).
     Rebuilt on every claim and when a cutscene ends. The header folds it at
     every width; it starts open wide and folded under the narrow query, and
     crossing the query resets it. A row pick folds it only when narrow. */
  const SCENE_NAMES = { birth: "Birth", root: "Root", rex: "Rex", valkhar: "Valkhar", mainland: "Mainland" };
  const arch = document.getElementById("arch");
  const narrow = matchMedia("(max-width: 900px), (max-height: 520px) and (pointer: coarse)");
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
  function buildArchive() {
    if (!arch || !window.XP || !B.MARKS) return;
    const read = B.MARKS.filter(m => XP.has("beacon-" + m.id));
    const ord = XP.readOrder;
    const rank = m => ord.indexOf("beacon-" + m.id);
    read.sort((a, b) => rank(a) - rank(b));
    /* a rebuild destroys the focused button: remember which, and refocus its twin below */
    const fa = document.activeElement;
    const focusKey = fa && arch.contains(fa) ? fa.dataset.key : null;
    arch.textContent = "";
    const el = (tag, cls, text) => {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text != null) e.textContent = text;
      return e;
    };
    const head = el("button", "arch-head hud-click", "archive");
    head.type = "button";
    head.dataset.key = "head";
    head.addEventListener("pointerdown", e => e.stopPropagation());
    head.addEventListener("click", () => setShut(!arch.classList.contains("shut")));
    arch.appendChild(head);
    const row = (key, label, go) => {
      const b = el("button", "arch-row hud-click", label);
      b.type = "button";
      b.dataset.key = key;
      b.addEventListener("pointerdown", e => e.stopPropagation());
      b.addEventListener("click", () => {
        if (!window.Genesis || Genesis.active) return;
        if (narrow.matches) setShut(true);
        go();
      });
      return b;
    };
    arch.appendChild(el("div", "arch-gh", "lore"));
    const list = el("div", "arch-list");
    if (!read.length) list.appendChild(el("span", "arch-empty", "no readings yet"));
    read.forEach(m => list.appendChild(row("lore-" + m.id, m.name, () => reopenReading(m))));
    arch.appendChild(list);
    arch.appendChild(el("div", "arch-gh", "cutscenes"));
    const cuts = el("div", "arch-scenes");
    cuts.appendChild(row("intro", "Full intro", () => Genesis.play({ thenMode: "void", thenCamX: LAND.bridge })));
    const order = (window.Gen && Gen.SCENE_ORDER) || Object.keys(SCENE_NAMES);
    order.forEach(id => {
      if (window.Genesis && Genesis.segmentSeen(id))
        cuts.appendChild(row("scene-" + id, SCENE_NAMES[id] || id, () => Genesis.playScene(id)));
    });
    arch.appendChild(cuts);
    syncHead();
    if (focusKey != null) {
      const t = Array.prototype.find.call(arch.querySelectorAll("button"), b => b.dataset.key === focusKey);
      if (t && !t.disabled) t.focus({ preventScroll: true });
    }
  }
  function syncHead() {
    const head = arch && arch.querySelector(".arch-head");
    if (!head) return;
    head.setAttribute("aria-expanded", arch.classList.contains("shut") ? "false" : "true");
  }
  function setShut(on) {
    arch.classList.toggle("shut", on);
    syncHead();
  }
  if (arch) {
    /* .narrow tells bridge-marks.js which rect the cues clear */
    const start = () => { arch.classList.toggle("narrow", narrow.matches); setShut(narrow.matches); };
    start();
    narrow.addEventListener("change", start);
  }
  document.addEventListener("xp:award", buildArchive);
  document.addEventListener("site:genesis-done", buildArchive);
  addEventListener("load", buildArchive);
  addEventListener("pageshow", buildArchive);
  addEventListener("storage", e => { if (!e.key || e.key === Util.KEYS.PROFILE) buildArchive(); });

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

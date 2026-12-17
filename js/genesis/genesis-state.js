/* genesis-state.js — the one object every genesis file reads and writes:
   the script (BEATS), the world constants, the seeded scenery, the
   transport state (beat, local, cam, …) and the timeline queries. */
window.Gen = (function () {
  const { mulberry, smooth, clamp, mix } = Util;
  const G = {};

  G.FORCE = /(?:[?&])genesis(?:=1)?(?:&|$)/.test(location.search);
  G.JUMP  = /[?&]gbeat=([a-z]+)/.exec(location.search);
  const SCENE_Q = /[?&]gscene=([a-z]+)/.exec(location.search) || /[?&]gseg=([a-z]+)/.exec(location.search);
  G.SCENE = null;   /* ?gscene=<id> (or the ?gseg alias); validated against SCENES below */
  /* dev switches run once: take them out of the URL so reload and
     Back don't run them again */
  (function dropParams(names) {
    try {
      const url = new URL(location.href);
      let changed = false;
      names.forEach(n => { if (url.searchParams.has(n)) { url.searchParams.delete(n); changed = true; } });
      if (changed) history.replaceState(history.state, "", url.pathname + url.search + url.hash);
    } catch (e) {}
  })(["genesis", "gbeat", "gseg", "gscene"]);
  G.reduced = Util.reduced();
  G.TITAN_HOLD = 5;   // seconds the four rock titans stand whole in the matter beat before giant C burns the fourth and the rest clash

  // Archived (owner 2026-10-20): Rex coming into being. Restore between corrupt and burst:
  // { id: "rex", dur: 7.5, tag: "XVI · Rex Immotus",
  //   line: "Rex Immotus came into being so vast that he tore his universe apart and kept growing past many more, until the chains settled round him like rivers." },
  G.BEATS = [
    { id: "point", dur: 2.0, tag: "I · Before the record",
      line: "Only a point, and all that would ever be inside it. Then the span, cold and straight: the first law." },
    { id: "drawn", dur: 3.5, tag: "I · Before the record",
      line: "Only a point, and all that would ever be inside it. Then the span, cold and straight: the first law." },
    { id: "break", dur: 3.45, tag: "III · The breaking",
      line: "The point broke. What came out of it we cannot name. It had no colour of its own, and no shape that would hold." },
    { id: "elements", dur: 0, tag: "IV · What had no body",
      line: "First came what had no body: the dust, the air, the wind, the sound, the colour and the light. No law held for long, and every law changed its mind." },
    { id: "matter", dur: 2.5 + G.TITAN_HOLD, tag: "V · Matter",
      line: "Then came matter: flesh, and stone, and things that were both. It floated, it fell, it broke. Small lives crawled out of it and died where they crawled." },
    { id: "trade", dur: 9.0 + GenTitanFight.ADD, tag: "VI · The old ones",
      line: "The four stones would not stay stones. They rose taller than the span, met at one point and broke, and out of what they left every old one was born." },
    { id: "walk",  dur: 7.0, tag: "VII · One side",
      line: "Some took the span west, and of them nothing is written. This record follows those who went east." },
    { id: "root",  dur: 5.8, tag: "VIII · Primordisentia",
      line: "At the far end they found a cry, and the cry was a body, greater than the sky." },
    { id: "enter", dur: 5.0, tag: "IX · Inward",
      line: "Beside the bridge hung a ball of flesh, the Primordisentia's womb. Inside, nothing had a shape yet." },
    { id: "soup", dur: 7.0, tag: "X · The soup",
      line: "Within it churned a soup of red and blue, and the red fed on the blue." },
    { id: "eye", dur: 7.0, tag: "XI · The eye",
      line: "Something older opened an eye. Everything it looked at fell to dust, and the colour ran out of the dust." },
    { id: "roles", dur: 8.0, tag: "XII · The roles",
      line: "The old ones came to watch. They took roles as enforcers, watchers, mothers and messengers, and changed their bodies to fit." },
    { id: "circle", dur: 11.75, tag: "XIII · The first universe",
      line: "One of them drew a circle. The dust was pulled in, and one thread of colour with it: the first universe, with little feeling and no magic." },
    { id: "chains", dur: 17.25, tag: "XIV · Chains",
      line: "Each universe gave birth to the next, linked like rings of chain mail, until there were billions. The later ones carried magic." },
    { id: "corrupt", dur: 11.5, tag: "XV · Corruption",
      line: "Some rings turned red. The old ones cut them out and returned them to the soup. The red that would not come out was sent up, and it built." },
    { id: "burst", dur: 8.9 + 49 / 12, tag: "XVI · Out",
      line: "The womb tore. Obrokxus, born of a corrupted universe, came out first, and the void changed him." },
    { id: "shed", dur: 7.1, capAt: 2.05, capEnd: 5.15, tag: "XVII · The void",
      line: "Rex Immotus leapt out after him. The void burned him in the air as it had burned Obrokxus. His stone cracked and fell away, and what caught Obrokxus was taller and no longer the same." },
    { id: "duel", dur: 11, tag: "XVIII · The fight",
      line: "They fought in the open, body and soul against the chaos of the void." },
    { id: "drop", dur: 6.0, tag: "XIX · The fall",
      line: "Rex dragged himself back to the wound he had torn and died there, with Obrokxus crushed beneath him." },
    { id: "land", dur: 7.0, tag: "XX · The land",
      line: "Rex had become the land and the bridge between the womb and the world." },
    { id: "gods", dur: 7.0, tag: "XXI · Through him",
      line: "The gods were not born into the void. They passed through him. Every newborn soul carries a piece of him." },
    { id: "calm", dur: 5.5, tag: "XXII · The womb",
      line: "Outside, the womb floated quiet again." },
    { id: "deep", dur: 11.0, tag: "XXIII · Inside Rex",
      line: "They went down after him, into the deepest places of Rex. Chaos rose to meet them, answering to no one. Ten thousand years the war ran." },
    { id: "slip", dur: 7.0, tag: "XXIV · The hold breaks",
      line: "In time Rex's hold on him weakened. Obrokxus slipped free of the body that covered him, and climbed." },
    { id: "flee", dur: 11.6, tag: "XXV · Obrokxus flees",
      line: "He tore up through Rex and left a hole where he had been. Two lights followed: Almur Enkravum, the law in gold and red, and Maelu, pale as a wound that heals." },
    { id: "war", dur: 9.2, tag: "XXVI · Their children",
      line: "The gods did not finish it. Their children did: Vorath, Malgrur, Seravim, and a war with no end." },
    { id: "stalemate", dur: 5.4, tag: "XXVII · Nothing won",
      line: "Even so, the war led to nothing. It took everything, and gave nothing back." },
    { id: "firstlock", dur: 6.8, tag: "XXVIII · Mordrial",
      line: "Out of the war they made one thing together, half Seravim and half Malgrur: Mordrial, the first warlock." },
    { id: "cadmus", dur: 10.0, tag: "XXIX · Cadmus Baalzur",
      line: "Cadmus was a mortal, a veteran of the war and one of its few survivors. Mordrial taught him, and with that teaching he made a pact with a sinner older than any mortal, one Almur had locked away. So rose the second warlock: the Harbinger of Domination, Mordrial's right hand." },
    { id: "aelius", dur: 8.6, tag: "XXX · Aelius Luxent",
      line: "The powers needed a balance. A child was found, one in a billion, who could receive the blessing of Maelu herself. More than that, she was kind, as Cadmus was not. She became the third." },
    { id: "velindra", dur: 11.0, tag: "XXXI · Velindra",
      line: "The fourth was never chosen. Chaos touched Velindra and she lived. To bear it she gave herself to the corruption, whose soldiers felt no pain and thrived in agony, and hoped for peace there. Both sides hunted her, until Cadmus took an interest. Helped for the first time in her life, she flourished, and made weapons of ruin." },
    { id: "four", dur: 6.0, tag: "XXXII · Four of the void",
      line: "Four stood against the dark: Mordrial of the Void, Cadmus Baalzur, Aelius Luxent, and Velindra the Chaos Binder." },
    { id: "fifth", dur: 10.5, tag: "XXXIII · The Hound",
      line: "The fifth took all four of them. Eldrin walked into the nest, and every corrupted soul and spell around it was drawn in after him, and the red spires with them. The Hound walked out." },
    { id: "fall", dur: 8.6, tag: "XXXIV · Mordrial fell",
      line: "They met Obrokxus, and the fight outlasted counting. Mordrial fell. The rest called it victory, and went home." },
    { id: "return", dur: 7.6, tag: "XXXV · The mainland",
      line: "They returned to the living and to the void. Only Almur believed that Obrokxus had survived." },
    { id: "eternity", dur: 8.8, tag: "XXXVI · Still searching",
      line: "Obrokxus slipped past the edge of every record. Almur went after him, and he is searching still." },
    { id: "now",   dur: 2.6, tag: "", line: "" },
  ];

  const BEAT_INDEX = {};
  G.BEATS.forEach((b, i) => { BEAT_INDEX[b.id] = i; });

  G.BEAT_START = [];
  (function () {
    let acc = 0;
    for (let i = 0; i < G.BEATS.length; i++) { G.BEAT_START[i] = acc; acc += G.BEATS[i].dur; }
    G.BEAT_START[G.BEATS.length] = acc;
  })();

  /* a scene is whole beats, `from` to `to` (its last beat, played in full) */
  G.SCENES = {
    birth:    { from: "point",     to: "walk" },
    root:     { from: "root",      to: "corrupt" },
    rex:      { from: "burst",      to: "land" },
    valkhar:  { from: "gods",      to: "stalemate" },
    mainland: { from: "firstlock", to: "now" },
  };
  G.SCENE_ORDER = ["birth", "root", "rex", "valkhar", "mainland"];

  G.sceneSpan = function (id) {
    const s = G.SCENES[id];
    const a = BEAT_INDEX[s.from], b = BEAT_INDEX[s.to];
    return { a: a, b: b, t0: G.BEAT_START[a], t1: G.BEAT_START[b + 1] };
  };
  G.sceneOf = function (beatIdx) {
    for (let k = 0; k < G.SCENE_ORDER.length; k++) {
      const sp = G.sceneSpan(G.SCENE_ORDER[k]);
      if (beatIdx >= sp.a && beatIdx <= sp.b) return G.SCENE_ORDER[k];
    }
    return null;
  };
  G.sceneT = function () {
    const id = G.sceneOf(G.beat);
    return G.BEAT_START[G.beat] + G.local - (id ? G.sceneSpan(id).t0 : 0);
  };

  (function () {
    if (SCENE_Q && G.SCENES[SCENE_Q[1]]) G.SCENE = SCENE_Q[1];
    /* ?gscene narrows ?gbeat to beats inside the scene */
    if (G.SCENE && G.JUMP) {
      const sp = G.sceneSpan(G.SCENE), i = BEAT_INDEX[G.JUMP[1]];
      if (i == null || i < sp.a || i > sp.b) G.JUMP = null;
    }
  })();
  G.wombDeflate = 0;   // 0..1: the womb loses height and slides right behind Rex's land, from his burst to the end of the land (set per frame from the beat and time in genesis.js, never accumulated)
  G.ROOT_U = 4.0;
  G.DECK   = 0.64;
  G.BAY_U  = 0.125;
  G.SPAN_START_U = -0.72;
  G.REX_U  = G.ROOT_U - 0.52;
  G.MAIN_U = G.ROOT_U - 5.35;
  G.MAIN_HALF = 0.92;
  /* One axis, one convention, so this never has to be guessed at
     again: u grows EAST, and east is the right of the screen. The
     record runs the other way — west, to the left. So whoever is
     running away always holds the SMALLER u of a pair, and whoever
     is chasing always holds the larger one. The two names below
     were the wrong way round, which is where the sides kept
     swapping. */
  G.EAST_U = G.MAIN_U + 0.40;   /* east rim: where Obrokxus stops */
  G.WEST_U = G.MAIN_U - 0.38;   /* west side: the gods' own ground */
  G.CITY_U = G.MAIN_U - 0.46;
  G.NEST_U = G.MAIN_U + 0.50;
  G.ET_END_U = G.MAIN_U - 3.85;
  G.ET_START_U = G.MAIN_U - 0.58;
  G.FLEE_START_U = G.REX_U - 0.18;
  G.BURY_U = G.FLEE_START_U;      /* where Rex and Obrokxus go into the ground, and where he comes out */
  G.DEEP_U = G.ROOT_U - 0.47;     /* the deepest pocket inside Rex */
  G.DEEP_Y = 1.62;              /* its centre, in screen heights below the top of the frame */
  G.DIVE_DEPTH = 1.12;          /* how far the camera sinks, in screen heights */
  G.FLEE_CAM_RATE = 2.20;
  G.ET_CAM_RATE   = 2.60;
  G.SIEGE_GODS = [
    { kind: "almur",     name: "ALMUR",     rgb: "210,70,48",   ang: 3.40, ph: 0.0 },
    { kind: "maelu",        name: "MAELU",       rgb: "255,206,80",  ang: 1.31, ph: 1.3 },
    { kind: "ulden",     name: "ULDEN",     rgb: "70,130,255",  ang: 5.49, ph: 2.6 },
    { kind: "ixu",     name: "IXU",     rgb: "255,240,220", ang: 4.60, ph: 3.9 },
    { kind: "orochronus", name: "OROCHRONUS", rgb: "196,206,226", ang: 5.70, ph: 5.2 },
  ];

  /* the gods' height, a fraction of the screen's short side; about 0.11 x
     1.5, 144 px at a 900 px short side. Almur draws 1.3 h inside his
     painter, Serus is 1.5 h long; Obrokxus (0.26 H blob, 0.34 H in the
     depths) still dwarfs them */
  G.GOD_H = 0.16;
  /* the strike shape shared by the gods: sin(c) above STRIKE_S0 rises
     and falls smoothly, so the act holds about 1.5 s of the 3.7 s cycle */
  G.STRIKE_S0 = 0.29;
  G.strikePulse = c => smooth(clamp((Math.sin(c) - G.STRIKE_S0) / 0.25, 0, 1));
  /* Serus (orochronus) in the birth walk: twice the others' size */
  G.SERUS_SCALE = 2.0;

  G.YELLOW_KEYS = [
    { t: 0.00, x:  0.36, y: -0.10 },
    { t: 0.10, x:  0.36, y: -0.10 },
    { t: 0.14, x: -0.42, y: -0.34 },
    { t: 0.23, x: -0.38, y: -0.28 },
    { t: 0.27, x:  0.04, y:  0.00 },
    { t: 0.38, x:  0.44, y:  0.26 },
    { t: 0.42, x:  0.44, y:  0.26 },
    { t: 0.46, x: -0.12, y: -0.42 },
    { t: 0.52, x:  0.00, y:  0.00 },
    { t: 0.62, x: -0.46, y:  0.22 },
    { t: 0.68, x: -0.08, y: -0.06 },
    { t: 0.76, x:  0.14, y:  0.08 },
    { t: 0.84, x: -0.04, y: -0.02 },
    { t: 0.88, x:  0.06, y:  0.00 },
    { t: 1.00, x:  0.22, y: -0.14 },
  ];
  G.RED_KEYS = [
    { t: 0.00, x: -0.32, y:  0.14 },
    { t: 0.14, x: -0.20, y:  0.08 },
    { t: 0.27, x: -0.02, y:  0.02 },
    { t: 0.40, x:  0.22, y: -0.16 },
    { t: 0.52, x:  0.04, y:  0.02 },
    { t: 0.64, x: -0.18, y:  0.18 },
    { t: 0.70, x:  0.08, y:  0.00 },
    { t: 0.80, x:  0.12, y:  0.06 },
    { t: 0.88, x: -0.08, y: -0.12 },
    { t: 0.94, x: -0.18, y: -0.16 },
    { t: 1.00, x: -0.14, y: -0.10 },
  ];

  G.REX_BANDS = [
    { lit: "#39485a", shade: "#26313d",
      amp: 0.062, base: 0.30, seed: 1201, drift: 0.16, rampAt: 0.52, climb: 0.34 },
    { lit: "#2b3742", shade: "#1c242d",
      amp: 0.078, base: 0.18, seed: 3307, drift: 0.13, rampAt: 0.58, climb: 0.28 },
    { lit: "#2a3640", shade: "#1b2228",
      amp: 0.095, base: 0.07, seed: 5501, drift: 0.10, rampAt: 0.64, climb: 0.22 },
  ];
  G.REX_WEST = G.ROOT_U - 0.98;
  G.REX_EAST = G.ROOT_U - 0.02;

  // lit/shade/glow/core colours for each flat god orb
  G.ORB_STYLE = {
    rex: { lit: "#f58a34", shade: "#b4461e", glow: "245,138,52", core: "#ffe2be" },
    almur: { lit: "#d24030", shade: "#8e1a1c", glow: "210,64,48", core: "#fff4dc" },
    maelu: { lit: "#f6f2ea", shade: "#c9bfae", glow: "255,206,80", core: "#ffd64a" },
    ixu: { lit: "#fff6ea", shade: "#d8ccc0", glow: "255,240,220", core: "#ffffff" },
    orochronus: { lit: "#5e6178", shade: "#262833", glow: "196,206,226", core: "#f0f4ff" },
    ulden: { lit: "#4682ff", shade: "#2240a0", glow: "70,130,255", core: "#e8f2ff" },
    cadmus: { lit: "#a3101c", shade: "#5c0810", glow: "170,18,28", core: "#f2e6d8", shape: "cadmus" },
    aelius: { lit: "#1ea064", shade: "#10603c", glow: "30,160,100", core: "#e6fff0", shape: "aelius" },
    velindra: { lit: "#8c46d2", shade: "#56288a", glow: "140,70,210", core: "#f0dcff", shape: "velindra" },
  };

  /* three bands, like Rex: the ones behind sit higher and paler,
     which is what stops the join from reading as a cut-out */
  G.MAIN_BANDS = [
    { base: 0.205, amp: 0.062, seed: 6101, cell: 4.4, shear: 1.9, out: 0.10,
      lit: "#232c35", shade: "#141b21" },
    { base: 0.172, amp: 0.052, seed: 6203, cell: 6.1, shear: 2.4, out: 0.05,
      lit: "#1c242b", shade: "#11171c" },
  ];

  G.active = false; G.beat = 0; G.local = 0; G.thenMode = "void"; G.thenCamX = null;
  G.W = 0; G.H = 0; G.t = 0; G.shake = 0; G.flash = 0; G.clashCool = 0;
  G.cam = 0; G.camTarget = 0;
  /* slow cinematic push/pull per beat; zoomKick is a clash punch */
  G.zoom = 1; G.zoomTarget = 1; G.zoomKick = 0;
  G.trailY = []; G.trailR = []; G.trailM = []; G.trailA = []; G.trailH = []; G.rings = [];
  G.trailG = [[], [], [], [], []];
  /* trails and shake jitter step 60 times a second, not once per frame,
     so a high-refresh screen doesn't shorten the trails or buzz the shake.
     A step this close to due still counts, or timestamp jitter would skip one at 60 Hz. */
  G.TICK_STEP = 1 / 60;
  G.TICK_SLACK = 0.002;
  G.tickAcc = 0;
  G.tick60 = false;                // set by step(): this frame is a 60 Hz step
  G.shakeRX = 0; G.shakeRY = 0;    // shake direction, re-rolled each step
  G.nameSeen = {};
  G.NAME_DELAY = 1.5;
  G.NAME_FADE = 0.8;

  G.motes = []; G.souls = []; G.troops = []; G.brothers = [];
  G.cityFar = []; G.cityMid = []; G.cityNear = []; G.spikes = [];
  (function seed() {
    const { motes, souls, troops, brothers, cityFar, cityMid, cityNear, spikes } = G;
    const r = mulberry(4242);
    for (let i = 0; i < 280; i++)
      motes.push({ u: r(), y: r(), rr: 0.4 + r() * 1.4, ph: r() * 6.28, a: 0.06 + r() * 0.28 });
    // burn the rolls the old seeded roster used, so everything seeded after keeps its values
    for (let i = 0; i < 56; i++)
      for (let k = 0; k < 18; k++) r();
    for (let i = 0; i < 90; i++)
      souls.push({ u: r(), v: r(), ph: r() * 6.28, rr: 0.5 + r() * 1.2, a: 0.2 + r() * 0.5 });
    function troop(kind, home0, home1, n) {
      for (let i = 0; i < n; i++) {
        troops.push({
          kind,
          ph: r() * 6.28,
          lane: (r() - 0.5) * 0.14,
          gait: 0.5 + r() * 1.0,
          s: 0.62 + r() * 0.55,
          born: Math.pow(r(), 0.72),
          home: home0 + r() * (home1 - home0),
          reach: 0.06 + r() * 0.16,
        });
      }
    }
    troop("vorgath",   0.10,  0.78, 74);
    troop("seraphin", -0.78, -0.10, 52);
    troop("malgrur",  -0.72, -0.08, 52);
    function seedBand(list, n, minH, maxH, minW, maxW, lit) {
      for (let i = 0; i < n; i++) {
        /* -1 is the west rim, +1 the east one. The west is settled
           first and the east last, because the east is the front */
        const u = -0.88 + r() * 1.76;
        const east = (u + 0.88) / 1.76;
        const tw = {
          u,
          w: minW + r() * (maxW - minW),
          h: minH + r() * (maxH - minH),
          /* west of the front it is a city all through the war;
             east of it nothing stands until the war ends */
          born: (east < 0.5 ? mix(0.02, 0.46, east / 0.5)
                            : mix(0.60, 0.94, (east - 0.5) / 0.5)) + r() * 0.04,
          ph: r() * 6.28,
          windows: [],
        };
        if (lit) {
          const cols = Math.max(1, Math.floor(tw.w / 11));
          const rows = Math.max(2, Math.floor(tw.h * 42));
          for (let cx = 0; cx < cols; cx++)
            for (let cy = 0; cy < rows; cy++)
              if (r() < 0.30)
                tw.windows.push({
                  dx: 4 + cx * 11, dy: 7 + cy * 14,
                  a: 0.28 + r() * 0.58, fl: r() * 6.28, warm: r() < 0.78,
                });
        }
        list.push(tw);
      }
    }
    seedBand(cityFar, 128, 0.26, 0.58, 12, 34, false);
    seedBand(cityMid,  86, 0.19, 0.46, 16, 40, false);
    seedBand(cityNear, 54, 0.15, 0.38, 20, 48, true);
    for (let i = 0; i < 42; i++) {
      const west = r();
      const teeth = [];
      for (let k = 0; k < 5 + Math.floor(r() * 4); k++) teeth.push(r());
      spikes.push({
        u: 0.08 + west * 0.82,
        w: 14 + r() * 38,
        h: 0.12 + r() * 0.32,
        born: mix(0.52, 0.02, west) + r() * 0.18,
        lean: (r() - 0.5) * 34,
        teeth,
        ph: r() * 6.28,
        shade: r(),
      });
    }
    for (let i = 0; i < 110; i++)
      brothers.push({ ang: r() * 6.283, rad: r(), sp: (r() < 0.5 ? -1 : 1) * (0.25 + r() * 0.9),
                      ph: r() * 6.28, size: 5 + r() * 12, born: Math.pow(r(), 0.8), hue: r() });
  })();

  G.pending = function () {
    if (G.reduced && !G.FORCE) return false;
    return !(window.XP && XP.has("genesis"));
  };

  G.idxOf = function (id) {
    const i = BEAT_INDEX[id];
    return i == null ? G.BEATS.length : i;
  };
  G.since = function (id) {
    const i = G.idxOf(id);
    if (G.beat < i) return 0;
    if (G.beat > i) return 1;
    return smooth(G.local / Math.max(0.001, G.BEATS[i].dur));
  };
  G.linear = function (id) {
    const i = G.idxOf(id);
    if (G.beat < i) return 0;
    if (G.beat > i) return 1;
    return clamp(G.local / Math.max(0.001, G.BEATS[i].dur), 0, 1);
  };
  G.only = function (id) {
    const i = G.idxOf(id);
    if (G.beat !== i) return 0;
    return smooth(G.local / Math.max(0.001, G.BEATS[i].dur));
  };

  G.sx = function (u) { return (u - G.cam) * G.W + G.W * 0.5; };

  /* the break plays on for 6 s of its own clock (secs("break")) though the beat is cut short: pinned ramps and gates read this */
  G.BREAK_SECS = 6;
  G.inBreak = function () { return G.beat >= G.idxOf("break") && G.secs("break") < G.BREAK_SECS; };

  G.beatDur = function (id) {
    const b = G.BEATS[G.idxOf(id)];
    return (b && b.dur) || 1;
  };

  /* seconds since beat `id` began: negative before it, still counting after it */
  G.secs = function (id) {
    return G.BEAT_START[G.beat] + G.local - G.BEAT_START[G.idxOf(id)];
  };

  return G;
})();

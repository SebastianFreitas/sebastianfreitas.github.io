# Map

The reference half of CLAUDE.md, moved here on 2026-09-25 so that it is
grepped on demand instead of loaded into every session and every Explore
call. Rules live in CLAUDE.md; this file is facts: purposes, exports,
load order, storage keys, where things live, the roadmap. Keep it true: a
new file, a moved function or a new export gets its row fixed in the same
commit. Grep for a file name, a function or a concept; never read the whole
file. The map holds purpose and exports, not line counts (file-guard reports
sizes at read time).

## Owner's words

Owner's words → code names. Add a line when the owner uses a word the code does not.

- the receptor mountain / the white part: the cream top of the hull sketch (tower, terraces and the instruments standing on them) in `js/ship/voidship-hull.js`; the tower's antenna = the three-mast bundle on the tower's crown
- the ship's rolls/rotations: pitch = nose tilts in the screen plane (`ship.pitch`; capped +-90 deg so the belly never faces up; every press turns the ship to the aim first, the motors only engage once the nose is within ~10deg)
- the ship's turn = yaw swing through head-on to face the other way (`yaw`/`yawTarget`, js/ship/voidship.js); barrel roll: dropped 2026-11-05
- the lost city (in hell), Valkhar: Rex place `bnote-rex-valkhar` (world.js REX_PLACES, art js/world/art/valkhar.js, note in depths/lore.js)
- the navigation bar (beacon positions): the span line at the top of the HUD (js/hud/hud-c25.js)
- the sys bank, systems monitor: the HUD's right wing (js/hud/hud-c25.js); sys model js/hud/tiles-sys.js `tickSys`, alarm clock js/hud/instruments.js
- the dude (Conclusus) = the man on the stage toy, `cc_idle1` in `js/pages/conclusus.js`
- the cockpit, the HUD: js/hud/ (tiles and framework), css/bridge.css; HUD tiles row in "Where things live"
- the bridge, the hero: js/bridge/ (the index.html canvas world, ship, marks, notes), css/bridge.css
- beacon (the code says lamp): js/bridge/lamp.js (adblockers drop "beacon"); beacon claims in bridge-marks.js; roster js/bridge/marks.js
- the gate (loading screen once per tab: name, line and one centred progress bar, opens by itself): js/site/entry.js (load kind), js/site/intro.js (bar, steps, exit), css/gate.css
- the level chip, rank card, level burst: js/site/xp.js (chip, ranks), js/site/surge.js (burst, card), css/beacon.css
- the record (lore tabs and cutscene triangles under the HUD log; no panel element): js/bridge/bridge-panel.js
- the readout, the log, the voice: js/bridge/bridge-log.js (typed queue), bridge-voice.js (what it says), bridge-readout.js (HUD glue)
- the places that bend the instruments: js/bridge/bridge-sites.js (SITES, GD_SITES), bridge-env.js
- depth nodes, lore beacons: js/depths/ (depths.js core, one file per cluster), js/depths/lore.js (Rex, Watcher, Void, Mainland notes)
- Game Dev sector (cut from the site): archive/gamedev/ (planet.js, gdworld/, zones.js, storm.js); see archive/gamedev/README.md
- Local archive pile (untracked, outside the repo): `C:/Users/Traff/Desktop/sebas/portfolio-archive/`, see its `LOG.md`; open only when the owner names it
- Eroded banners (rejected worn box ends): archive/eroded-banners/ (tools/worn.py, its caps, CSS diff, README.md); open only when the owner names it
- Red side lines (owner's tuned red line pieces on rank card, glimpse card, gate, Work rows): archive/red-side-lines/ (js/redlines.js, css/redlines.css, README.md); never delete; open only when the owner names it
- the bench, the run console (VoidScape): js/forge/forge.js, forge-guns.js, forge-missions.js
- Work row preview: `a.obj` rows in section#work on index.html show a clip and a game-page button on hover (js/site/work-preview.js, css/style.css)
- Sector Zero storm (archived): archive/gamedev/js/gamedev/storm.js
- the case pages, a page's toy: standalone pages `projects/<key>.html`; toy js/pages/<page>.js registers on js/pages/play.js
- the cutscene, the Genesis: js/genesis/ (BEATS in genesis-state.js, overlay css in css/bridge.css)
- the span, the live span: js/genesis/genesis-void.js (monumental span, far realms)
- anomalies, rare events in the void: js/anomalies/
- the sea, the river (the banded strip at the genesis frame bottom): js/genesis/genesis-elements.js (seaK, drawSea; drawn every frame from genesis.js)
- the ceiling mass (drifting clouds along the top, grow with the sea): js/genesis/genesis-ceiling.js (GenCeiling.draw: every cloud drawn in code since 2026-10-28, no sprites; drift + wobble)
- genesis-ceiling.js arrival follows GenElem.seaLevel, the floor's own water level; the air rolls out to the floor's line at rest via GenElem.seaLineRest; objects sit in it as pieces
- genesis-ceiling.js resolveHangers (end of prep): hangers that cross a rock are shortened to the nearest hit or dropped (never across a rock's own eye), roots spaced in layout order, tips capped at 0.28 H
- genesis-ceiling.js resolveHangers (cont.): hangers hidden under another cloud body re-rooted onto it (farthest free anchor) or dropped; bare big front clouds keep their own hanger; tiny-cloud tails mirrored or cut when they cross a rock; the left rock slides to close a band sliver.
- genesis-ceiling.js drawSprites paints rocks, hangers and eyes before the cloud bodies (extras sit behind the clouds)
- the womb, the flesh ball, Primordisentia: js/genesis/genesis-flesh.js (fleshGeom, drawFlesh, drawSeal)
- the old ones: js/genesis/genesis-oldones.js (24 beings), painters in genesis-oldkin.js
- the east-goers (dressed old ones): js/genesis/genesis-oldkin.js (Bare/Dressed painters), clothes in genesis-attire.js
- the carers: CARERS (eye, chime, mound) in js/genesis/genesis-oldones.js
- the Hound: drawHound in js/genesis/genesis-titans.js; its ritual in genesis-ritual.js
- the war, angels and devils: js/genesis/genesis-armies.js (sim), genesis-hosts.js, genesis-seraphin.js (angels), genesis-malgrur.js (devils)
- the sky shadows, tier 3: js/genesis/genesis-tier3.js, break giants genesis-giants.js; palette genesis-eldpal.js
- the Rex kingdoms: js/world/rex.js; art in js/world/art/ (firstlight, crimson, bonespire, titans, valkhar, law)
- the Mainland factions: js/world/city.js drawLandPlace; art in js/world/art/ (shattered, libertech, dawn, accord, gore)
- the tear: js/world/admin-tear.js (the Administration's cut in reality)
- the Watcher's alien: js/world/serus.js (Serus), inside js/world/watcher.js
- the ship, the wedge hull, the shard: js/ship/voidship*.js (art, prow = the shard)
- v bump, cache bust: tools/bump.py
- the top bar, topbar: css/style.css (topbar rules); pinned on scroll; its centre XP (level square, rank ring, name plate, pips, ref) is hidden on `.topbar.is-solid` and `.page-case .topbar`, so it shows only over the bridge
- "quiet auditor" (or any rank title): the rank name plate in the top bar, the span `js/site/xp.js` builds (`data-wear="tab"`); the words change with rank.

## Shared state conventions

Every JS file is an IIFE that publishes or extends one global on `window`.
Two folders share one state object across files, the way the cutscene
shares `Gen`:

- **`js/bridge/`**: `bridge.js` declares `const B = window.Bridge = {}`. Every
  other bridge file starts `const B = window.Bridge; if (!B) return;`,
  destructures constants and containers once (`CAM`, `MARKS`, `host`,
  `scale`, `wx`, `markScreen`, …) and reads mutable state at call time
  (`B.camX`, `B.vel`, `B.sceneMode`, `B.ship`, `B.W`, `B.H`, `B.t`,
  `B.activeMark`, `B.xswitch`, `B.log`, `B.voice`, `B.pacer`, …). Functions
  used across files are published as `B.fn` and called as `B.fn(...)`. To
  find every reader and writer of a field, grep `B.name` across the folder.
- **`js/world/`**: `world.js` publishes `World` with `F` (per-frame:
  `ctx, W, H, camX, t, vel, chaosNow, futureNow, dtNow, V`) and `P` (painter
  registry). Each painter file destructures what it needs from `World`,
  starts every painter with `const { ctx, W, H, t } = F;` (only the fields
  it reads), and ends with `P.drawX = drawX`. `draw` in the core sets `F`
  and calls `P.*` in a fixed order.
- **`js/gdworld/`**: `gdworld.js` publishes `GdWorld` with the frame `F`
  (`ctx, W, H, camX, t, dt, vel, sc, k, gy, red, w[4], wsum`), the registry
  `P`, `GAMES`, `dens`, `sx`, `scatter`, `each` and `draw`. Each painter
  file starts `const G = window.GdWorld; if (!G) return;`, builds its
  element lists at load with `scatter`, reads `F` only inside its paint
  functions (it is empty until the first draw) and registers `G.P.<id> =
  { base, wash, layers: [{ par, paint }], grade }`. `World.draw` hands the
  whole gamedev frame to `GdWorld.draw`; only the ship is shared with the
  Void.

## File map

### js/lib

| File | Purpose | Publishes |
|---|---|---|
| `util.js` | Shared maths (`clamp mix smooth approach easeOut wrapPi mulberry hash1 vnoise ridge fmt`), `reduced()`/`coarse()` media queries, storage `KEYS` + `read`/`write`/`remove` | `window.Util`. Loaded first on every page |
| `paint.js` | Flat-art primitives (`poly line rect circle lin rad litShade offsetShade merlons fillRidge`) | `window.Paint` |
| `pacer.js` | rAF scheduler: paints on refresh boundaries, parks to a 10 fps timer at rest, wakes on input; opt `scrollWake`: a page scroll wakes it and it never parks within 2 s of one | `window.Pacer {create}` |

### js/site

| File | Purpose | Publishes / uses |
|---|---|---|
| `xp.js` | Site-wide progression | `window.XP` |
| `entry.js` | Head-time load kind (the gate shows once per tab, for every kind): `restore` / `deeplink` / `returning` / `first` | `window.SiteEntry {kind, sector, view}` |
| `intro.js` | Entry gate, once per tab: warm chain under one progress bar, idle runner after it, fill glide, exit; loads last | `window.gateGone`, event `gate:gone`; uses `SiteEntry`, `XP`, `Genesis.warmStep` |
| `surge.js` | Level burst at the chip on `xp:surge` (no label while `html.bar-peek`); the rank card on `xp:rankup` (the only thing that sends `xp:freeze`, dismissed by click/key or after 3.8 s); `glimpse` card after the Void segment | `window.Surge {play, rankUp, glimpse}` |
| `embed.js` | Click-to-load itch.io iframes | `window.Embed {reset}` |
| `stage.js` | Work + Experience scale: sets `--stage-s` = min(window / 1600, 1.2) on `<html>` from 1200px up (css `.stage` zooms by it, laid out 1600px wide), 1 below; rects read under it are screen px, divide by `Stage.s()` | `window.Stage {s}` |
| `creep.js` | Homepage page-darkness gradient from the bridge's bottom colour down to the boxes' black (never darker), still; `?bg=1` shows an owner tuning panel, localStorage `bgTune2` | `window.Creep {place}` |
| `banner.js` | Seeded cream text banner: plate = main's `.xp-name` recipe, tab = nav tab; `apply` masks `[data-banner]` labels (bullet below) | `window.Banner {schema, params, ready, draw, dataURL, apply}` |
| `torn.js` | Game pages only: 24 hand-made torn paper shapes (the owner's, never redrawn), dealt in page order; `apply` masks `main.case .key` (red, always) and `.torn` link words (cream, hover/focus) (bullet below) | `window.Torn {shapes, mask, deal, apply, ready}` |
| `barwear.js` | Top bar, 1200 px+ fine pointer: 3-4 small glass breaks cut into the plate's wave (CSS var `--bar-cut`) in the empty stretches beside the rank slot, plus a catch-light svg `.bar-lit`; redraws on resize. Also the wordmark growth (bullet below) | `window.BarWear {apply, info}` |
| `xp-pic.js` | DF Block photos: cross-fades the four `.xp-pic` imgs (`.on`, css opacity 1.2 s) every 6 s, camera first; one setTimeout chain, paused off screen / tab hidden / reduced motion; loads only the next (`data-src`); phone keeps the camera | none |
| `xp-games.js` | G.Round tile strip (`.xg-plain` = no Steam page): prev/next scroll the snap row one tile and wrap; a 4.5 s auto-step, paused off screen, hidden tab, hover/focus/touch, reduced motion | `window.XpGames {sync}` |
| `shapes.js` | Seeded raster wear masks (`--wear`) on `[data-wear]` boxes; clips the Work rows and Experience plate with glass-break edges | `window.Shapes {rng, apply, wear, edgeProfile, wearPresets, wearKinds}` |
| `art/wear/` | The tab hover paper mask: `tab-tl.png` (184x140, top-left corner) and `tab-br.png` (160x140, bottom-right), used by `.topbar nav a::before` in `css/style.css` (18px / 16px corners, solid middle strip) | none |
| `art/anom/` | The void anomalies' erosion patterns, 256 px tileable PNGs: static blocks smoke bent sink slow rain bolt motes bugs copy leaks glass farblast chain swell; made by `tools/anompat.py`, read by `anom-foot.js` | none |
| `redlines.js` | Seeded red line pieces on plates (Work rows, cards, notes, 404, case bodies): one `svg.redlines` per `[data-redlines]` plate, edge read from its `::before` clip-path, lazy and size-debounced redraw | `RedLines.draw(el, opts)` |
| `work-preview.js` | `window.WorkPreview`: hover or focus on a Work row marks it (`.is-peek`), plays its `video.obj-clip` only after a real pointer move (or focus), pauses out of view, hidden or after two loops with no move (`.obj-go` is always shown); see bullet below | none |
| `lazy-video.js` | Swaps in `media/**/sd/` encodes on slow connections | none |
| `back.js` | Game pages only: "Back to Work" does `history.back()` when the referrer is the homepage (bfcache restore), else the href works | `BackLink.fromHome()` |
- `banner.js` plate: tab PNGs as 37x28/32x28 end caps + `.xp-name` clip-path, no `Shapes.wear`
- `banner.js` tab: art/wear tab PNGs + nav polygon (`NAV_CLIP` per top-bar tab)
- `banner.js` titles: `TITLE_CLIP` per title (1-4 the Games titles, 5-7 the Experience titles on `.xp-t`), picked by `data-title="n"`, 1-based, wraps; new titles add `data-banner="tab" data-title`
- `torn.js`: `window.Torn {shapes, mask, deal, apply, ready}`; 24 hand-made torn paper shapes, dealt in page order: red behind `main.case .key` (always), cream behind `.torn` link words (hover/focus); `mask` calms deep ends; sets `--torn`, `--torn-tilt`; CSS at the end of `css/game-pages.css`
- `banner.js` apply: `Banner.apply(root)` paints `--banner: url(png)` (alpha mask, no text) on `[data-banner="plate|tab"]`, opt. `data-banner-on="before"` and `data-banner-seed`; ResizeObserver repaint; self-boots.
- `shapes.js` row-glass: preset for the Work rows (desktop), glass breaks on their top edges (`LAYOUTS`) plus a catch-light (`wkEdgeLight`); `wearPlate`/`quad` clip the rows and the Experience plate.
- `shapes.js` slices: text on top; at 1200 px and up `xpShape` sets the Experience box and `colsFor()` lays its two columns (G.ROUND left with the `.xp-games` tile-strip box, DF Block right)
- `shapes.js` DF Block photo: `.xp-pic` holds four imgs (`dfblock-3` first), sized by `colsFor` to fill the DF side (DF text left edge to the diagonal, plate top to bottom), cut by the plate outline (`clipConvex`); css darkens and fades it; phone shows the camera only
- `shapes.js` DF photo placement: `PIC_AT` in `colsFor` places each photo by its subject; `xp-pic.js` cross-fades them
- `shapes.js` Experience plate height: content-based, strip captions bottom + 64 px (`draw`, redrawn after `document.fonts.ready`); `XH` and css `height` are only the first guess
- `shapes.js` slice fit: `clipConvex()` intersects each row's picture clip with the plate quad so no picture shows outside the plate; `draw()` sets `--xp-W` (plate width); the Experience plate uses `colsFor` columns and its photo is clipped the same way.
- `shapes.js`: kinds mode (opt-in `opts.kinds`) sets `el._wearSites` and `el._wearKinds`; no preset uses it yet.
- `shapes.js`: nav links carry no `data-wear`; the tab hover paper is masked by the two old grainy PNG corners in `art/wear/` (css `.topbar nav a::before`).
- `shapes.js` wear: `Shapes.wear(el, preset, seed)` paints a seeded PNG mask into `--wear` and sets `--shape: none`; 10 presets in `wearPresets` (depth as % of the short side, bites per edge, corner chips).
- `shapes.js` wear seed: from `data-seed` or preset+index, so a box keeps its wear across reloads; `Shapes.apply(root)` wears boxes added later (gate, surge veils, bridge notes). CSS keeps a literal polygon as the no-JS fallback: `clip-path: var(--shape, <polygon>)`, `mask-image: var(--wear, none)`.
- `intro.js` chain: `#gate-bar-fill` moves by the CSS `gate-creep` first (reduced motion: `setFill`), then a Web Animations glide on its transform (compositor), re-planned at each warm-up step's end; one step per painted frame, each with a timeout and a `gate:<name>` measure.
- `intro.js` open: the gate opens by itself when full (8 s cap); an exit (Escape, top bar link) stops the chain and hands its unrun steps to the runner. Dispatches `site:preload` synchronously, so it loads last.
- `intro.js` idle runner: runs left-over gate steps and `Genesis.warmStep` units (`idle:` measures), one per `requestIdleCallback`, only when the last unit's cost fits before the next painted frame.
- `intro.js` runner pacing: at N > 1 refreshes per paint the room is `B.pacer.lastPaint` + N refreshes; on the 2 s cap it waits a painted frame and asks again; paused while hidden, Genesis plays or the gate is held.
- `intro.js` exit: removes the gate at once, fades a copy (`.gate-fade`) over 0.3 s, then fires `gate:gone` on `document` once and sets `window.gateGone`; the runner resumes on it.
- `barwear.js` also drives the "SF" wordmark growing into the full name: measures the hidden letters into `--wm-w`, sets `.wm-fits` only where the expanded name ends 24px+ left of `.xp-slot`, and runs touch first-tap-expands (`.wm-open`).

- `work-preview.js`: hover or focus marks the row (`.is-peek`, no turn); its `video.obj-clip` plays where the picture is (`.is-live`) only after a real pointer move over the row, or on focus; `.obj-go` always shows, hover underlines it. No preview on touch.
- `work-preview.js` one row at a time: a scroll under a still pointer starts no clip; the hover look moves to the row under the pointer, the others close (a scroll out of Work closes all). A closed clip pauses, keeps its time: a real move over its row resumes it, over another row rewinds it.
- `work-preview.js` hold: the clip holds its frame when the row leaves view, the tab hides, or two loops pass with no move, and plays on at the next move; a real pointer leave of Work stops and rewinds it; keeps `.work.is-scrolling`; lands an old `#<key>` link on its row.
- `xp.js`: level chip (badge + 10 pips toward the next rank), `RANKS` (shape + name, one per 10 levels, `rankOf`), bar growth on a claim (no flying box or tag, never freezes the world); only the bridge awards XP, cross-tab sync, `?reset=1`
- `xp.js` growth: `award` adds at once, `ceremony` walks the bar up one level per 600 ms (`B.barPeek` first, fill starts 400 ms later), extra awards just raise the target; `busy` while it walks; `xp:ceremony-done` at the end; `onRankUp` is the hook for ship upgrades.
- `xp.js` publishes: `window.XP {award, has, total, rankOf, rankStep, ranks, mount, reset, …}`; fires `xp:surge` once per level filled and `xp:rankup` once per rank crossed

### js/hud

| File | Purpose | Publishes / uses |
|---|---|---|
| `instruments.js` | The HUD's clock, alarms and sys-model host (tiles gone) | `window.Instruments {draw, alarmLevel, registerTiles, alert, impact, setRepair, now}` |
| `tiles-sys.js` | The ship-systems model (no painters) | registers `{tickSys, impact, setRepair, sys, repairState}` |
| `hud-models.js` | Wing readings as shared functions (old tiles and hud-c25 call the same); exports listed below | `window.HudModels` |
| `hud-c25.js` | C25 HUD line art on one canvas, values from one data object | `window.HudC25` `{mount, draw, resize, report, nearestUnread, wing, k, setRec, recBoxes}`; event `hud:rec` |

- `instruments.js`: `draw` ticks `t` (`now`), the sys model and `tickAlarms` (env rules) → `arbitrate` (one warning at a time); `alert` crit sets `HudModels.critUntil`; `registerTiles` holds the sys model's factory
- `hud-models.js` left: `dist, contacts, blipAngle, bearingOf, strength, signal, resF, RES_LO, ce, sc, driftOf, leftLamps, live, sys`.
- `hud-models.js` right: `busLoads, cabTAt, cells, cabTrace, stress, rightLamps, JOINT_U, RING_U, critUntil` (crit burst set by `Instruments.alert`).
- `hud-c25.js` colours by hull part: four RGB values in total on both wings (line 8; alpha varies, the RGB never; owner 2026-11-29); `tools/hudrec.py` reads them from line 8
- `hud-c25.js`: `GOLD` #F0BE50 engine, fuel, power (alias `C_MID`); `C_TOP` cold white #DCE6EE human side, sensing kit, labels (`GREY` = it at low alpha; `CREAM` alias)
- `hud-c25.js`: `C_HULL` #7686CE navy of the ship's underpart (lower hull, non-human crew); `REDT` hot red #DC4038 nose resonance (aliases `C_NOSE`, `RED`)
- `hud-c25.js`: span line (live: marks, `nearestUnread()`, you pin), left/right wings, log (`sampleData()` for now); static linework cached per resize; mounted by bridge-panel.js, painted from `drawInstruments`
- `hud-c25.js` signature monitor: `paintSig` draws up to 3 `env.sig` rows (id, class, trace, `> inst`, strength) in C_HULL right of the resonance slope; fixed slots, fades.
- `hud-c25.js` ship diagram damage: red patch = `env.ship.parts[part]` as a % of the part (dm quantile of a cached distance index); critical at >= 0.85: red outline, flicker, flecks, blinking readout; hit cracks, seal sweep + flash
- `hud-c25.js` damage readouts: one right-aligned column `top/nose/eng/belly NN%` (` q` while queued) at x 1630, y 900/911/922/933; `dc` dock of 5 units under the tail at 1814,907, 10 px pitch, gold tick on docking
- `hud-c25.js` repair units (`env.ship.units`: dock, out, work, back): slots 1-2 welders (cross, arc + spark fan), 3-4 patchers (bar, fading seam), 5 scanner (hollow diamond + dot, sweep line)
- `hud-c25.js` jitter: `leftNow` builds the drawn-only `dz` on the white instruments (drift, g, radar ghosts, str, rad); no per-frame allocation.
  - wing size steps: one `SIZE - +` stepper (no % shown) above the left wing's top-left (screen px, `marks`/`paintMarks`/`markAt`) steps both wings (1, 1.25, 1.5, 1.75; `Util.KEYS.HUD_WING`), scaled from their corners; span line does not scale.
  - wing fit: `wingFit` draws the largest stored-or-lower step with `XL*q*v + 12 <= W/2` (1.25 at 2000x1009); above step 1 the log rises above the wings' floor line; `HudC25.wing()` feeds `B.fitHud`.
- `tiles-sys.js`: `tickSys` couples `o2`/`co2`/`kpa`/`dose`/`mag`/`hullT`/`hx` to `env` (`wear jitter rad sway heat frozen`), keeps `sys.hullInt`, `sys.wear`, `sys.omega` (turn rate) and `sys.lastImpact`, plus the lower deck `tL kpaL rhL h2so4 co2L`, which the C25 right wing reads

### js/bridge

Load order is the table order; nine bridge files share `B`. `bridge-sites.js`
does not — it is pure data, no dependency on `B`.

| File | Purpose | Publishes on `B` / `window` |
|---|---|---|
| `bridge.js` | Core | `window.Bridge`, `B.startWarm()` (gate starts the live loop under the cover), events `bridge:live` (after the live loop's second frame; also `bridge:arrive`, `B.liveFrames`) |
| `bridge-notes.js` | Notes: `hostBox`, `showNote`, `measureNote`, `placeNote`, `selectMark`, `fileMark`, `clearMark`; hints `HINT_STEPS`/`hintDone` | `B.hostBox showNote measureNote placeNote selectMark clearMark hintDone noteEls` |
| `bridge-input.js` | Pointer/burn input | `B.markAt clientToCourse courseForMark stopSteering beginBurn endBurn retargetFromPointer coversViewport` |
| `bridge-motifs.js` | The four motif drawers lifted from `archive/gamedev` | `window.BridgeMotifs {draw}` |
| `bridge-marks.js` | `drawCue`/`drawCueLine`/`drawMarks`, `marksSettled`; debug `beaconReport` | `B.drawMarks marksSettled` |
| `bridge-poi.js` | Beacon detect-then-scan beat: brackets + POINT OF INTEREST label at range, 1 s SCANNING plate (name, percent, fill) above the ship on contact, then `fileMark` awards; cancels if the ship leaves; colour from `--hud-lamp-rgb` | `B.poiScan poiStep drawPoi` |
| `bridge-panel.js` | Record state for the HUD's log rail (`buildRec`, `#hrec` hit buttons), view persistence; `B.recShow` | `B.applyPendingView saveView`; `window.__bridgeRefit` |
| `bridge-depths.js` | `spawnDepth`, `revealDepths` (runs once at load, again on `pageshow`/`storage`); debug `depthsReport`, `depthsReveal`, `depthAlpha` (read by `js/world`) | `B.spawnDepth revealDepths`; `window.depthAlpha` |
| `bridge-env.js` | The environment model | `B.env stepEnv`; `window.envReport` |
| `bridge-readout.js` | `B.voice = BridgeVoice.create` (voice state carries `env`) | `B.takeDamage runRepair checkRegion reportFiled updateHUD drawInstruments` |
| `bridge-loop.js` | Movement `step`, `atRest`, `B.pacer = Pacer.create`, `render`, `paintOnce` (also the HUD's first paint), tail `syncPhone()` + topbar observer; debug `pacingReport shipReport` | `B.step atRest render paintOnce B.hold(on) B.held` (hold rests the pacer) |
| `bridge-sites.js` | The places that bend the instruments | `window.BridgeSites {SITES, GD_SITES, lines}` |
| `bridge-voice.js` | What the readout says per region (`ZONES`, merges in `BridgeSites.lines()` as `site:<id>`), warn/err/crit odds | `window.BridgeVoice {create(S)}` |
| `bridge-log.js` | The typed-out readout queue | `window.BridgeLog {create(el)}` → `{push, run, setMax, idle, lines}`; types with a null `el` too |
| `marks.js` | Landmark roster: `MARKS` (Void beacons); `PLANETS` is an empty shim | `window.Marks {MARKS, PLANETS: [], visible, camUnder}`; uses `World` |
| `lamp.js` | Canvas beacon draw + `HIT` radius (named lamp because adblockers drop "beacon") | `window.Beacon {draw, HIT}` |

- `bridge-notes.js`: `BEACON_SEGMENT` maps four beacons (void→birth, root, rex, rex-valkhar→valkhar) to Genesis scenes; its first claim plays it (`Genesis.playScene`) and after `xp:ceremony-done` (xp.js, 4.5 s fallback) plus a 500 ms beat.
- `bridge-notes.js`: the note opens on `site:genesis-done`; once seen it carries a "Watch again" link.
- `bridge-notes.js`: beacon XP keys stay `genesis-seg-<id>` so saved progress survives the scene split.
- `bridge-notes.js`: `selectMark` hints, stops the ship and starts the scan (`B.poiScan`); `fileMark` awards, logs, reveals and shows the note. `showNote` adds a `.nhead` strip (beacon name + READING COMPLETE) and no longer draws the site's red line pieces.
- `genesis.js`: segment plays fade a black `.genesis-veil` (css/bridge.css) in and out via `veilTo`; full plays cut.

- `bridge.js`: `host`/`cv`/`ctx`, map consts (`SLOT LAND BOUNDS CAM VOID_MIN VOID_MAX HIT`), canvas `resize`, phone/portrait queries + `syncPhone`, gate deferral `readyBridge`/`startLoop`/`repaintUnderGate` + `site:preload`/`site:enter`, state,
- `bridge.js`: scene-mode consts (`ZERO_MARK VS_MARK HL_MARK CONC_MARK XSTAGE`), `B.ship = Voidship.create`, `xp:freeze`, cursor, sheet, projection `viewUnitsNow`/`scale`/`wx`/`onScreen`/`flyK`/`markScreen`, `begin`
- `bridge.js` publishes: `window.Bridge`; `B.resize syncPhone startLoop activeMarks viewUnitsNow scale wx onScreen flyK markScreen begin`
- `bridge-input.js`: `coversViewport` sets `B.visible` only while `#bridge-hero` covers the viewport (passive scroll + resize), so the loop pauses the moment anything else shows
- `bridge-input.js`: `markAt`, `clientToCourse`, `courseForMark`, `beginBurn`, `endBurn`, `retargetFromPointer`, listeners, `coversViewport`/`syncCover`, `onPortrait`
- `bridge-panel.js`: `B.log = BridgeLog.create(null)`, mounts `HudC25` and `B.fitHud` (no flag; phones get no HUD, D25)
- `bridge-panel.js`: archive (lore + Full intro and seen scenes, rebuilt on claim and `site:genesis-done`): `applyPendingView`, `saveView`, `site:genesis-start`/`-done`, `drawIris`
- `bridge-panel.js` publishes: `B.applyPendingView saveView fitHud`
- `bridge-env.js`: `B.env = {chaos, future, nomic, wear, jitter, sway, glare, rad, heat, contained, link, frozen, echo, g, rho, twin, gAnom, tag, site, siteName, w, n1, n2, n3, t, sig}`;
- `bridge-env.js` `env.sig`: up to 3 fixed per-site signatures `{id "sg-nnnn", cls, s, pat [Hz, ratio, rough], inst}` (readings only; class from the site's strongest field);
- `bridge-env.js`: `B.stepEnv(dt)` blends the world curves (`chaosAt`/`futureAt`) with every site whose gate node is revealed (`window.depthAlpha`) by distance weight, then eases;
- `bridge-env.js` `B.env.ship {parts, hits, units, queued}`: the ship diagram's damage, written by bridge-readout (`takeDamage(label, sev, part)`, `partSync`, `B.siteHits(e, dt)` called from `stepEnv`); read by hud-c25 (red part fill) and `report().ship`
- `voidship-hull.js` `blueprint()` also returns `parts` (one outline canvas per part) for the HUD to recolour; and `tanks` (part -> {path: Path2D, x0, x1, y0, y1}) for the HUD damage patch (hit-point fill clipped to the path)
- `bridge-env.js`: a site's `osc` may be one object or an array, each `{field, period, lo, hi, shape: "sine" | "square" | "pulse", duty?, phase?}`; debug `window.envReport`
- `bridge-readout.js`: `runUnits(dt)` moves the 5 repair units (`env.ship.units`) out, to work and back; a breach welds at units working x 0.2 x REPAIR_BASE 0.6 / (1 + damage) from the first landing; on seal units go to the next short-staffed breach, else home; `queued[part]` marks unstaffed ones
- `bridge-readout.js` also: hull `takeDamage`/`runRepair`, `idleLine`, `checkRegion`, census `reportFiled`, `updateHUD`, `drawInstruments` (calls `B.stepEnv(dt)`, passes `env` to `Instruments.draw`); `VOICE_OF` maps the marks to voices; in gamedev the dominant site's id is the voice
- `bridge-sites.js`: `SITES` (void setting, 18 entries, order matters — later entries override earlier ones) and `GD_SITES` (one per game, `r` 33000 so neighbours meet halfway, `tags` rotating and an `osc` list per game),
- `bridge-sites.js`: each `{id, name, gate, x, r \| ramp, f:{fields}, tag, osc?, tags?}`; `lines(S, h)` returns one readout zone per site (same shape as `bridge-voice.js` `ZONES`)
- `bridge-voice.js`: `zoneAt` returns the dominant site (`env.w >= 0.5`) before the x-range checks; extra optics/coherent lines in the void, watcher, root and unnamed zones

### js/anomalies

Void anomalies: rare visual glitches while the ship flies the void. Load order
is the table order, after `bridge-loop.js`. Shoot them with `tools/anomshot.py`.

| File | Purpose | Publishes |
|---|---|---|
| `anomalies.js` | Registry, lifecycle, scheduler, bend, hud layer, debug `?anom=` `&anomt=`; reads `window.Bridge` lazily | `window.Anomalies {reg defs step under over hud hull bend force report busy}` |
| `anom-kit.js` | Drawing helpers shared by the effects, and the per-effect self test | `Anomalies.kit`, `Anomalies.selfTest` |
| `anom-forms.js` | The form family: one long or uneven soft field (veil, edge, ribbon, patch, scatter) | `Anomalies.kit.forms {NAMES plan}` |
| `anom-foot.js` | Footprint mask from a rolled form and a random piece of an `art/anom/` pattern, in nested growth stages | `Anomalies.kit.foot {KEYS warm make at when log}` |
| `anom-warp.js` | Warp family (class `warp`), effects register with `Anomalies.reg` | |
| `anom-blocks.js` | Blocks family (class `shift`) | |
| `anom-static.js` | Static family (class `noise`) | |
| `anom-smoke.js` | Smoke family (class `smoke`) | |
| `anom-weather.js` | Weather family (class `storm`) | |
| `anom-motes.js` | Motes family (class `dust`) | |
| `anom-bugs.js` | Bugs family (class `swarm`) | |
| `anom-blast.js` | Blast family (class `blast`) | |
| `anom-hull.js` | Hull family (class `strain`) | |
| `anom-time.js` | Time family (class `stall`) | |
| `anom-copy.js` | Copy family (class `double`) | |
| `anom-leaks.js` | Leaks family (class `leak`) | |
| `anom-glass.js` | Glass family (class `ghost`), desktop only | |

### js/depths

| File | Purpose |
|---|---|
| `depths.js` | Core: `CLUSTERS` registry, `add`, `waveOf`, `LAYOUTS` (`rows arc chain branch`), `nodes()` | `window.Depths {nodes, clusters, add}` |
| `lore.js` | The four lore-beacon clusters in order: `bnote-rex` (10), `bnote-watcher` (2), `bnote-void` (3, `bnote-bridge-*`), `bnote-land` (5); mostly pinned with `at:` |

### js/ship

| File | Purpose | Publishes |
|---|---|---|
| `voidship.js` | `BASE` tunables | `window.Voidship` |
| `voidship-art.js` | Hull painter (blits the `VoidshipHull` sprite; mid-turn draws the baked `VoidshipTurnFrames` frame), RCS jet painter (`rcsPass`: one tapered plume per row, rooted on the blitted hull), fumes and wake painters | `window.VoidshipArt` |
| `voidship-prow.js` | The shard | extends `window.VoidshipArt {drawProwBack, drawProw, drawEmber, emberOf, PROW}` |
| `voidship-turnframes.js` | The ship as one solid, baked turned 0 to 90 degrees (mirrored above); loaded by index.html after `voidship-hull.js`; the game's U-turn draws its frames | `window.VoidshipTurnFrames {depth, bake, prepare, frameAt}` |
| `voidship-hull.js` | The hull, side view at rest, wired in: `sprite(L, dpr)` bakes it once per size, `drawHull` blits it; `anchors` give the bell mouths and the ring | `window.VoidshipHull {drawRest, tintRing, dressRing, stats, sprite, anchors, blueprint}` |

- `voidship.js`: `create`, `setThrusting` (release rule), `step` (a held pointer sets `ship.demand` by its distance, d0..d1 → 0..100% of top speed, and `ship.engine`, the live output; wanted velocities → yaw → `ease` → arrival → fuel → pitch → fumes), `settled`, `stats`, `draw`
- `voidship.js`: `rcsStep` (end of `step`): `ship.rcs[]` per-jet envelope (0.04 s rise, 0.07 s fall); fires from the turning accelerations `aP aY aF` past dead bands, on the side that pushes that way; no gas; `settled()` needs `!ship.rcsAny`
- `voidship.js` publishes: `window.Voidship {BASE, create, resize, setPower, setCourse, setThrusting, setAim, clearCourse, step, draw, screenPos, touching, touchingMark, stats, canBurn, addFuel, settled}`
- `voidship-art.js`: `block` + polygon helpers `tracePts fillPoly vol seg box`, palette (`LIT MID SHADE DEEP EDGE LAMP COLD RED WHITE DRIVE_*`), bell seats `BELL_UP BELL_MAIN`,
- `voidship-art.js`: `drawHull(g, ship, L, t, turn)` blits the `VoidshipHull` sprite; mid-turn it draws `VoidshipTurnFrames.frameAt(set, yaw)` at the sprite origin, and at rest each draw calls `prepare(L, dpr, 2)` to bake the set a little at a time, `bake` finishing it if a turn starts early
- `voidship-art.js`: `drawTether(g, ship, env)` (the held-pointer thrust gauge: track d0..d1, fill = live speed, tick = demand), `drawFumes` (`drawFlame` + `flameA/flameP` at each bell, puffs fade while `turning`), `drawWake`, `EMIT SUST RCS jetLog TRAIL_SEATS` (seated on the two bells; two trails)
- `voidship-art.js`: RCS jets: `RCS` rows `{id, bank, kind, x, y}` (one spot each, L units); `rcsPass(g, ship, L, far, img, set, fk, sp, dpr)` roots each plume on the blitted hull, far pass before it, near after; `jetLog {canvas, jets[{id, level, cx, cy, ux, uy}]}` feeds `tools/turnproof.py`
- `voidship-art.js`: vertical jet ports: `VENT {w, d, cap}` (port size, L units) and `ventRoots(img, sp, L, dpr)` (each top/belly row's root via `jetRoot`), both exported for the hull bake
- `voidship-art.js`: local frame +x nose, +y down, units of hull length L; the shard is `voidship-prow.js`'s: at rest `drawProw` is baked into the hull sprite (no ember) and `drawEmber` draws the rest ember live over the blit, mid-turn the baked turn frames draw it
- `voidship-turnframes.js`: `depth(L, dpr)` gives the half-thickness of every pixel of the rest sprite; `bake(L, dpr)` renders it turned 0 to 90 degrees in 121 whole-ship frames (`{n, w, h, ax, ay, frames, ms, bytes}`, `ax`/`ay` = sprite origin, the turn axis).
- `voidship-turnframes.js`: `frameAt(set, yawDeg)` picks one frame (`{canvas, mirror}`, mirrored above 90). Called by `drawHull` in `voidship-art.js` for the U-turn and by `tools/turnproof.py`.
- `voidship-hull.js`: script tag after `voidship-prow.js`; `tintRing` and `dressRing` are baked into the sprite (band tint; band structure and the purple clamp)
- `voidship-hull.js`: `sprite()` bakes the four vertical jet ports (plate and closed slot) at `VoidshipArt.ventRoots` points, sized by `VoidshipArt.VENT`; `rcsPass` lights the same slot when a top/belly jet fires
- `voidship-hull.js`: `sprite()` returns `{ canvas, ox, oy, scale, rows }` (`rows` = per pixel row `{ w }`, the head-on half-width the baked turn reads); no `band`
- `voidship-prow.js`: a broken-off chunk of the giant energy-giving metal Libertech built the ship around, doubling as ram and power core.
- `voidship-prow.js` rest shapes: `BODY FACETS SPURS RIDGE` (also `PROW`), two slabs `SLAB_T SLAB_S`, `STUMPS`, `GLINTS`, short ember `REST_EMBER` (alpha = `emberOf(ship, t)`: pulse + strain, fixed pulse under `Util.reduced()`)
- `voidship-prow.js` turn tables: the same stone knife projected, a fat root filling the ring thinning to the flat tip: `PLATES SEAMS BRACES` at the root, `ring` at the hull joint (`RING_U RING_W RING_RO RING_RI`).
- `voidship-prow.js`: the computed turn (`drawProwTurn`, `ZB`, `FINS`) is gone; the turn is `voidship-turnframes.js`.
- `voidship-prow.js` rest: `drawProwBack` is the red glow behind it. Palette `RUST_* EMBER`

### js/forge

The VoidScape bench/console/floor plan; only `projects/voidscape.html` loads it (forge-guns, forge-missions, forge, voidscape-bench, voidscape-mapgen); `index.html` does not.

| File | Purpose | Publishes |
|---|---|---|
| `forge-guns.js` | The one `rnd`/`rint`/`pick`, `MAX_MODS`, weapon tables, `rollMod`, `makeGun`, `randomGun`, `stats` | `window.ForgeGuns` |
| `forge-missions.js` | The floor plan `genPlan` | `window.ForgeMissions {genPlan}`; uses `ForgeGuns` |
| `forge.js` | Bench and console state, `tile`, `drawBench`, `cellColor`/`drawPlanArea`, `drawConsole`; `bench` seam | `window.Forge {gun, bench {W, H, step, draw, hit, over, lively, parts}}`; driven by `voidscape-bench.js` |


### Archived (archive/gamedev/, loaded by no page)

The Game Dev sector, cut from the site; see `archive/gamedev/README.md`. Paths below are under `archive/gamedev/`. The five motif drawers from here now live in `js/bridge/bridge-motifs.js`.

| File | Purpose | Publishes |
|---|---|---|
| `js/gamedev/storm.js` | Sector Zero storm: `COMPS`/`HOLD`/`STORM`, `layout`, `ROSTER`, `PAINTERS`, cycle `startStorm`/`gust`/`snapHome`, `stepFlicker`, ghost `LINES`/`stepLines`, `step`, `draw`, `report` | `window.Storm {step, draw, lively, report}`; fed by `bridge-marks.js` `stormEnv` |
| `js/gamedev/zones.js` | Backdrop art around Conclusus / HeavyLight / VoidScape | `window.Zones {step, draw, report}`; fed by `bridge-marks.js` `zonesEnv` |
| `js/bridge/planet.js` | Placeholder worlds for the Game Dev sector, `THEMES` per game | `window.Planet {draw}` |
| `js/depths/{zero,voidscape,heavylight,conclusus}.js` | One planet cluster each | `Depths.add` |
| `index-beacon-notes.html` | The four planet note asides cut from index.html (fragment) | none |

`js/gdworld/` is described next.

- `zones.js`: sprite pipeline `CPAL`/`CSPR` (local) and `HPAL`/`HSPR` (read from `HeavyLightSprites`, js/shared) → `spriteCanvas` → `blitSprite`, `HL_GROUPS`, `LANTERN`, `BEAM`, `dropCrate`/`stepCrates`;
- `zones.js`: HeavyLight drawn at `hlZoom()` (= backdrop `px()`/2) through one transform, layout compact enough to fit under the ceiling at 900 H; Conclusus likewise at `ccZoom()` (= `GdWorld.P.conclusus.px()`/2), `CPLATS` compacted, `CC_LIFT` lift threshold

#### js/gdworld

The Game Dev sector's world: four backgrounds, one per game, that meld by
distance. Each game's field is centred on its planet (`Marks.PLANETS[i].x`),
full within 17 100 units, half at about 27 500 and empty at `R` = 38 000, so
the screen empties between planets before the next game's outriders appear.
Sizes are "px at a 1440-wide hero" × `F.k`; layers are painted far → near
across all four games at once; `wash`/`grade` are screen-space and weighted
by the game's weight at the camera. Nothing here reads `Bridge`.

| File | Purpose | Publishes |
|---|---|---|
| `gdworld.js` | Core | `window.GdWorld` |
| `gd-zero.js` | Sector Zero, "the room in the lantern's reach" | `GdWorld.P.zero` |
| `gd-voidscape.js` | VoidScape, "the run, only up" | `GdWorld.P.voidscape` |
| `gd-heavylight.js` | HeavyLight, "the game's own tiles" | `GdWorld.P.heavylight` |
| `gd-conclusus.js` | Conclusus, "the game's own slabs" | `GdWorld.P.conclusus` |

- `gdworld.js`: `GAMES`, `R`, `GROUND` (0.64, the old deck line), `dens(i, x)`, the frame `F`, `sx(x, par)`, seeded `scatter(seed, i, n, par, fy0, fy1)`, `each(list, pad, fn)`, the sector dust,
- `gdworld.js`: `draw` (sky blend of the games' `base` colours → dust → washes → every layer by `par` → grades), `clear`/`clearBox` (0..1 fade round every visible mark, from `F.marks`)
- `gd-zero.js`: the game's storeroom (drop-ceiling grid fading to black, open steel racks with a few boxes and binders, one black doorway every six slots,
- `gd-zero.js`: plank floor with scratches) baked by `buildStrip` into one repeating `repeat-x` pattern per pixel scale and height (`stripPattern`), at par 0.7;
- `gd-zero.js`: shown at `AMB` 0.10 everywhere and inside three drifting lantern `POOLS` as three stepped `RINGS` each, faded by `clearBox`; the game's two flickers (dip, rare hard off) from `F.t`, none with reduced motion; `px()` = min(3, round(3k)); no wash, no grade
- `gd-voidscape.js`: dark, quiet corridor `module`s tilted and chained by stairs, dim mouths and strip lights, pipes with valve wheels, a few small portals high and low, dice/canisters/medkits on the floor band; all faded by `clearBox` round the marks; faint red clouds and ground heat;
- `gd-voidscape.js`: grade = red vignette
- `gd-heavylight.js`: one tile grid at par 0.7 over the full height: open band 0.18–0.79 H, ceiling mass from the top edge and floor mass to the bottom edge (`base` [0,0,0]); pixel scale `px()` = min(3, max(2, round(3k))), published on `GdWorld.P.heavylight.px` for zones.js;
- `gd-heavylight.js`: interior cells batched through `solidPattern(p)`; floor/ceiling stepped in whole tiles (`ridge`, × `dens`, 1-tile minimum within 520k px of the planet and round every mark via `clearBox`), sparse floating platforms;
- `gd-heavylight.js`: `tileCanvas(m, v)` autotiles a light crenellated rim on every exposed side plus inner-corner nubs (colours from the Unity sewer tiles); back wall via `backPattern(p)`; no wash, no grade
- `gd-conclusus.js`: the game's 32 px platforms (`FL` floor1-4 × `GR` Grass1-5 letter strings → `slabCanvas(f, g)`, cached) floating on the flat #2f2427 void (`base`) in staircases, pairs and runs of ≤3 (`chunk(kk, NR)`, 7-column chunks) on a 32 px column / 8 px row grid,
- `gd-conclusus.js`: band 0.18–0.79 H, par 0.7; empty round the planet on screens ≥ 900 wide (zones.js draws the game's sprites there at the same scale; 0.45 dim on narrow screens) and faded by `clearBox`; `grade` = 40 slow #afc084 motes;
- `gd-conclusus.js`: `px()` = min(3, round(3k)), published for zones.js

### js/world

| File | Purpose |
|---|---|
| `world.js` | Core | `window.World {SLOT, LAND, BOUNDS, DECK, VIEW_UNITS, chaosAt, futureAt, draw, F, P, …}` |
| `vortex.js` | `drawVortex(x, y, R, opts)`: a flat layered cloud mass (`VORTEX_LAYERS`, deepest first, each a `layerPath` with a pinwheel hole) with hard radial shade and puffs pulled in; opts `seed outer layers alpha puffs`; first used by the Watcher |
| `void.js` | `drawVoid` (parked homepage bridge: base fill + blobs from an offscreen cache; bullets below), `drawChaos`, `drawTendrils`, `drawPresences`, `drawFragments` (`FRAGMENTS`), `drawFuture` |
| `watcher.js` | `WATCHER_SHARDS`/`WATCHER_CRACKS`, `drawWatcher` (calls `P.drawVortex`, `P.serusPhase`/`P.drawSerus`), `RED_STAR`, `drawRedStar` |
| `serus.js` | `serusPhase`, `drawSerus` (the alien coiled in the Watcher) |
| `nephilim.js` | `NEPHILIM` anchor, `nephRng`, `NEPH_*` (palette, worlds, bodies, spans), `buildWorld` (`NephLife` hook), `drawVine`, `buildSpan`, `drawNephilim` |
| `nephilim-life.js` | `window.NephLife`: the life painted on the eight worlds, `ocean` to `garden` (`over` for what stands off the rim) |
| `admin-tear.js` | `ADMIN_TEAR`, `TEAR_JAG`, `TEAR_MOTES`/`SPECKS`/`STITCH`, `tearLine`/`tearHalf`/`tearPath`, `drawAdminTear` (a cut in reality: warped lattice sheared into the wound, lit lip, void with specks, infall motes, gold sutures at the tips) |
| `vikings.js` | `VIKINGS`, `VIKING_STARS`/`LINES`/`MAG`, `drawVikings` |
| `rex.js` | `fillRidge` wrapper, `drawRex`, `drawHell`, `rexInterior`, `drawRexPlaces` (reads `window.RexArt`) |
| `city.js` | `drawBand`, `drawCityNear`, `drawLandPlace` (reads `window.LandArt`), `drawRoot`, `drawBridge` (`GenVoid.paintSpan` into a stage; the hero blits the top, `#bridge-legs` the bottom) |

- `void.js` `drawVoid`: the cache is redrawn when a blob moves 1 device px or size/DPR/camX change
- `void.js` `drawVoid`: `B.idleCache === false` draws directly; stats in `P.voidBackStats`
- `world.js`: `VIEW_UNITS`, `SLOT`, `LAND`, `BOUNDS`, `DECK`, `FLOOR`, `BAY`, `chaosAt`, `futureAt`, seeded `city` and particle arrays, Rex consts `REX_BANDS`/`REX_FROM`/`REX_END`/`HELL_AT`/`rexHeight`/`REX_PLACES`, `rexSprite` cache, `depthAlpha`/`setA`/`faded`,
- `world.js`: `MAIN_PAR` + faction anchors, `F`, `P`, `scale`/`wx`/`onScreen`, `draw` (paint order lives here; a gamedev frame is handed to `GdWorld.draw`)

### js/world/art

Each place file is `const RexArt = window.RexArt = window.RexArt || {}` (or
`LandArt`) plus one section and one `RexArt.<key> = {box, paint, live, …}`.
Shape: Rex entries `{box, paint, live}` (`firstlight` also `under`); Land
entries `{box, top, paint, live}`. `+y` is UP in the land painters.

| File | Key | Notes |
|---|---|---|
| `rex-kit.js` | `window.RexKit {archWin, lancet, cutFoot, pocket, trace, spill, lip}` | loads first |
| `firstlight.js` `crimson.js` `bonespire.js` | `RexArt.firstlight / .crimson / .bonespire` | surface; Bone Spire is the style reference |
| `titans.js` `valkhar.js` `law.js` | `RexArt.titans / .valkhar / .law` | caverns; Titans is the style reference; `*_POCKET` call `pocket()` at parse time |
| `land-kit.js` | `window.LandKit {band, arch, litRect}` | loads before the factions |
| `shattered.js` `libertech.js` `dawn.js` `accord.js` `gore.js` | `LandArt.shattered / .libertech / .dawn / .accord / .gore` |  |

### js/genesis

All share `window.Gen` (`G`). Values that change per frame are read as
`G.x` at call time; constants, arrays and helpers are destructured once.

| File | Purpose | Publishes |
|---|---|---|
| `genesis-state.js` | `BEATS` (36 beats; `rex` birth beat archived as a comment), `SCENES` + `SCENE_ORDER` (birth point–walk, root root–corrupt, rex burst–land, valkhar gods–stalemate, mainland landfall–now), `sceneSpan/sceneOf/sceneT`, `?gscene=<id>` (`?gseg` alias) | `window.Gen` |
| `genesis-paint.js` | flat-art helpers `flatGlow flatSphere mixHex fillRidge gridXs rexLandHeight mainHeight mainDome eastJag mainSurfY standY` | `window.GenPaint` |
| `genesis-eldpal.js` | the eldritch palette: 21 named tokens as `{lit, mid, shade}`, tier-3 sky steps, `SEA` (five sea families, read by genesis-elements.js); `tone report contrast swatchSheet` | `window.GenEldPal` |
| `genesis-ceilkinds.js` | registry of ceiling hanging objects; draws sprout, tuft, fin | `window.GenCeilKinds` (`add list pick deck palette hues`) |
| `genesis-ceilclouds.js` | one opaque ceiling cloud design from the owner sketch: three flat stacked layers (CEILCLOUD tones), each swaying on its own, cached geometry, layer-tagged underside anchors for hanging objects | `window.GenCeilClouds` (`add list deck`) |
| `genesis-ceilmembrane.js` | `GenCeilMembrane.build(kind, x, y, w, h, seed)` / `draw`: navy ceiling cloud body as one membrane, five painters (bundle, B4, strand, slab, split; `shape` in genesis-ceiling.js picks by seed); loads before genesis-ceiling.js | `window.GenCeilMembrane` |
| `genesis-ceilkinds-plant.js` / `-metal.js` / `-cloud.js` / `-odd.js` | family files, load after the registry and before genesis-ceiling.js; each calls `GenCeilKinds.add` (built: plant, metal, odd, cloud) | none |
| `genesis-ceiling.js` | the ceiling mass: every cloud drawn in code, hangers and eyes (see "Owner's words" bullets for `resolveHangers`, `drawSprites`) | `window.GenCeiling = { draw, sets }` |
| `genesis-ceilshapes.js` | the ceiling's flat metal stones as Path2D: stepped slab and the -///- symbol, chipped edges, one sheen band; `glass` still exported but no longer drawn on the ceiling | `window.GenCeilShapes` (`metal`, `glass`) |
| `genesis-ceilkinds3.js` | ceiling hanger worm (pale ringed, tapered, on metal rocks) and the eye drawer for metal rocks' eye sites (crack that opens into one of four looks, one open at a time via a module scheduler; no slit hanger) | `window.GenCeilHang3` (`kinds`, `eye`, `eyeSite`) |
| `genesis-ceilkinds2.js` | extra ceiling hangers (bead chain, stepped bar, pointed teeth, pendulum), seeded; not in the GenCeilKinds deck | `window.GenCeilHang` (`kinds`) |
| `genesis-tier3.js` | tier 3, the sky shadows (plan phase 16) | `window.GenTier3` |
| `genesis-giants.js` | the three break-beat giants A, B, C, the loom and giant D | `window.GenGiants {draw, loom, KILLER_SIDE, drawD, D_H, D_W}` |
| `genesis-void.js` | Far realms, motes, the monumental span (`paintSpan`, `paintLimb`, `hh` shared with the homepage bridge) | `window.GenVoid` |
| `genesis-flesh.js` | the Primordisentia: `fleshGeom fleshPath drawFlesh` (lobes, veins, eyes, mouths; `calm` arg = smooth still ball, eyes and mouths shut, dark top band), `drawPatches` (the old ones' colours), `drawSouls`, `drawCry`, `drawSeal` (the gold womb) | `window.GenFlesh` |
| `genesis-rootwomb.js` | the Root scene's womb from outside (beats root, enter): ~52 flat red body pieces shoving and overlapping, no face; own palette | `window.GenRootWomb {draw}` |
| `genesis-soup.js` | `soup` beat inside the womb: red dots eat the blue in held steps; `drawBackdrop`, `clipHoles` (clip to a flesh sheet's holes), `finalReds` (post-eat layout), `shaded`, `PAL` shared with later inside beats | `window.GenSoup` |
| `genesis-eye.js` | `eye` beat: tier-3 lidless arc cut by the frame; colour leaves as sparks into a power point, grey dust lands in one centre mound: `draw`, `drawPile` (after `draw(.., noPile)`), `drawPowerPoint`, `pile`, `pool`, `setPileCut(k)` (hide the top k pile rows) | `window.GenEye` |
| `genesis-roles.js` | `roles` beat inside: eye end state as backdrop; bare east-goers (GenOld.drawKind, dressed:false) walk in held steps to their `SPOT` (x, foot y, scale, what they stand behind: near or far flesh sheet, the pile), watch the pool, take notes (tablets) | `window.GenRoles` |
| `genesis-circle.js` | `circle` beat inside | `window.GenCircle` |
| `genesis-chains.js` | `chains` beat inside (ROUGH r1, with `corrupt`): `scene(T)` now only plays `GenCircle.draw` at S = 7.5 + T (the old camera scene is kept, unused); `draw`; `drawIn` (small version in circle); `flatFloor()`; `hand`, `blob`, `rng` (shared by rootmass) | `window.GenChains` |
| `genesis-rootmass.js` | r52a root only: the slab old one turns into a grey mass in held snaps (S 0.5-2.25); arms grow from sockets; `draw(ctx,W,H,S,reduced)`, `owns`, `sockets(W,H,S)`, `tones`, `arm(...)`, `route(...)`, `pose`, `SNAPS`, `KIND` (roles reads it) | `window.GenRootMass` |
| `genesis-rootstory.js` | ROUGH r50a/b story clock S (circle t, +7.5 chains, +15.5 corrupt): grey ball, tree, blue, red, lift, tears, souls; `draw(ctx,W,H,S,g,reduced)`, `stats`, `last`, `check` (capture flag, off), `grips`, `blueScale`, `starBump` | `window.GenRootStory` |
| `genesis-corrupt.js` | `corrupt` beat inside: `draw` calls `GenChains.scene(8+t)`; the old hex-ring field (`drawHex`) is kept, unused | `window.GenCorrupt` |
| `genesis-rexout.js` | `burst` to `land`: Obrokxus peeks out; Rex barges out in `shed`, is poisoned, curls round him; in `drop` he heats, flows into the land ramp, stays as the gate | `window.GenRexOut`, `src`, `shake`, `impact`, `landNow`, `probe` |
| `genesis-elements.js` | wave one after the break | `window.GenElem {seaRise, seaLevel, seaLine, seaLineRest, airFront, airStart, airLift, seaRiseDone, draw, drawResidue, drawSea, paintSea, drawAirDrift, rage, layerBegin, layerEnd, dimK}` |
| `genesis-sky.js` | ARCHIVED, OFF (GLASS_ON = false): the cracked-glass sky: fractures and shards burst from the split point over the air half | `window.GenesisSky {draw}` (glass shatter from the flash to the end of birth) |
| `genesis-insects.js` | wave two | `window.GenInsects {LIST, move, colors, drawBody, drawShards, rng}`: the 8 eldritch insect kinds, roster (190 objects), movements and tint drift, pure in t; drawn through `GenSwarm` |
| `genesis-swarm.js` | wave two | `window.GenSwarm {draw(ctx, t, {spots, from, leaveAt})}`: the sketch's air/bridge/water places and paths on the cutscene frame; thrown out of the blast, live in place, leave by motion; called from `GenMatter.draw` and `drawSwarmBreak` |
| `genesis-matter.js` | wave two | `window.GenMatter {draw, drawSwarmBreak, drawRocks, drawRockAt, rockPose, ROCKS, chunkAt, MASS, massScale}` |
| `genesis-titanbodies.js` | The four new rock-titan bodies; draws only, onto an empty layer; the fight's T arms, damage and the Slime's pour live here | `window.GenTitanBodies {NAMES, PAL, BOX, draw, slimePoint, cover, STATUE_BITES, SLIME_BITES}` |
| `genesis-titanfight.js` | Trade-beat titan fight: clock, rays, cracks, shards, end warp; loaded before genesis-state.js | `window.GenTitanFight {T, BURST, ADD, PULSES, HOLD, SHARD_LIFE, at, drawRays, level, rnd, drawChips, warp, thin, breakAway, cover, stone, crack, drawCracks, shards}` |
| `genesis-rocktitans.js` | Four rock titans: grow in matter, meet in trade and burst into debris the old ones grow from; see bullets | `window.GenRockTitans {on, draw, bigD, LAYOUT, buildDebris, debrisSteps, drawDebris, partRest}` |
| `genesis-oldones.js` | 24 old ones, no two alike | `window.GenOld` (also `PAINT deckSpot litSplit eyeDot figCover captionBand OLD_DIM birthT birthK`) |
| `genesis-oldkin.js` | Painters for the fourteen new old ones | extends `window.GenOld` |
| `genesis-burst.js` | Trade burst: slabs and shards | `window.GenBurst` (`on draw drawFront`) |
| `genesis-pale.js` | The pale body inside the burst titan | `window.GenPale` (`back front mouth`) |
| `genesis-births.js` | Births out of the chunks | `window.GenBirths` (`on draw warm turn pose bounds TABLE`) |
| `genesis-attire.js` | the attire kit (plan phase 7) | `window.GenAttire` |
| `genesis-figures.js` | flat silhouette cast | `window.GenFig` |
| `genesis-flight.js` | flying style in the ring fight: Aelius's fire kit (`palmFlame`, `healStream`, `healWrap`); Mordrial's, Cadmus's and Velindra's moving cloaks are in genesis-figures | `window.GenFlight` |
| `genesis-titans.js` | adds `drawTitan` (`"rex"`: stand/lunge/grapple/fall, `cool`; `"obrokxus"` = his first form, the blob: stand/lunge/climb/flee; `"centihorse"`/`"worm"` dispatch to genesis-obrok.js) and `drawHound` (options below) | extends `window.GenFig` |
| `genesis-duo.js` | Rex Immotus (stone blocks) and Obrokxus form 1 (centipede), drawn by `genesis-rexout.js` | `GenDuo.drawRex`, `rexPlates`, `drawRexFingers`, `rexAnchors`, `rexJoints`, `drawObrok1` |
| `genesis-voidforms.js` | Void Rex and Obrokxus (bullets) | `GenVoidForms` (exports: see bullets below; `growK(t0, t1, t)` is the pulsed 0..1 growth) |
| `genesis-obrok.js` | Obrokxus's later forms | extends `window.GenFig` |
| `genesis-gods.js` | the five gods, one painter each, registered in `GenFig.GOD_PAINT` and picked by `drawGod` on `o.kind` | extends `window.GenFig {GOD_PAINT, godHand, almurSweep}` |
| `genesis-hosts.js` | the war's figures, flat and lit from the left | `window.GenHosts {ABOM, ABOM_PAL}` |
| `genesis-seraphin.js` | the angels as winged beasts of light, no halos: `o.form` `"bird"` (crane) / `"hound"` (sighthound) / `"stag"` (gold antlers), big feathered `wing()`s (far wing a V behind), `o.fly` = flight pose (body around `y - 0.55s`), cast glow at `HAND` | sets `GenHosts.drawAngel` |
| `genesis-malgrur.js` | the devils: `o.form` `"gaunt"` (tall, thin, crooked, two horns; most of them) / `"bat"` (membrane wings, always flies) / `"fiend"` (delegates to the old `drawDevil`, captured at parse time); cast flame at `HAND` | replaces `GenHosts.drawDevil` |
| `genesis-vorgath.js` | more vorgath forms pushed onto `GenHosts.ABOM`: `bloat` (swollen sack, eye cluster, maw), `whelp` (segmented crawler after Obrokxus's centipede form), `maw` (walking skull-jaw) | extends `GenHosts.ABOM` |
| `genesis-landmarks.js` | the warlocks' three buildings for the cutscene: the bridge's redrawn with many small parts, same box and top | `window.GenLandmarks {dawn, gore, accord}` |
| `genesis-hill.js` | three terraces of baked buildings climbing a hill behind the keep: earth, walls, zigzag street, lanes, spans; u mainland units, rows 1 (near) to 3 | `window.GenHill {lift, drawRow, build, free}` |
| `genesis-mainland.js` | Mainland bands, spires, city and nest pit | `window.GenMain` |
| `genesis-armies.js` | the war simulation | `window.GenArmies` |
| `genesis-orb.js` | `drawRip lightsAt` (titan keyframe paths) `pushTrail drawTrail drawOrb drawRings drawBeam drawTintBeam yWob drawName` | extends `window.GenVoid` |
| `genesis-rex.js` | Rex chase, fight and the ending | `window.GenRex` |
| `genesis-valkhar.js` | Valkhar scene beats gods..stalemate inside Rex (rough): five gods from the left, form 2 right, battle, wall + city + meat land, war and stalemate figures, form 2 breaks, form 3 beams out | `window.GenValkhar` |
| `genesis-open.js` | Mainland opening beat `landfall`: pure `at(t)`, `stage(S)` over sagaAt's state (drawSaga calls it), `under`, `over` | `window.GenOpen {T,cruise,on,at,stage,state,cam,camU,under,over,audit}` |
| `genesis-depths.js` | `drawDepths`: rock, ribs, stalactites, the pocket, Obrokxus in Rex's grip, three gods (almur, maelu, ulden) striking him (deep and slip; no army, D38), the year counter | `window.GenDepths` |
| `genesis-saga-state.js` | `sagaAt`; `aMo` (Aelius's `lag`) | extends `window.GenSaga` |
| `genesis-ritual.js` | the warlock births and the Hound's ritual | `window.GenRitual` |
| `genesis-saga.js` | The saga painter and live world; passes `lag` | extends `window.GenSaga` |
| `genesis.js` | Cutscene conductor: DOM, transport (`play`, `playScene` = `playSegment`, `segmentSeen`, `skip`, `seek`, `seaming`); full play veil-fades at each scene seam, camera, draw; `warm` pre-paints beat starts offscreen | `window.Genesis` |

- `genesis-titans.js`: `drawHound` options `pose, aim, vx, vy, gone, bend, shake, shakeLag, whip, shakeLag2, idle, lope`; `F.houndMouth(..., shake)`; `F.houndSole`, `F.houndPlant`, `F.houndReach`, `F.houndGait` (the air gallop only), `F.houndLope` (the gallop home).
  - `F.houndMix` (blends two poses), `F.hdWind` (strength of the cloak and tail wind, 1 = full); `GenSaga.houndDbg` and `GenSaga.birthDbg` hold debug numbers, set in `genesis-saga.js`.
  - `F.houndNum` (`sole`, `rump`, `sil`, `spineLen`, `root`, `strip`, `rear`, `hemTrail`, `hemLift`, `hood`, `idle`, `nape`); `sil`, `strip`, `rear`, `hemTrail`, `hemLift`, `hood`, `idle` and `nape` only while `F.houndWant` is set.
    Likewise `F.velDbg` needs `F.velWant`, `F.cadNum` `F.cadWant`, `aelDump` `F.aelWant` (cshot sets them).
- `genesis-state.js`: beat `shed` sits after `burst` (the void Rex's change); its caption and `duel`'s sit in a right column (`css/bridge.css`, `.genesis-copy` by `data-beat`).
- `genesis-voidforms.js` exports: `drawPlateBreak`, `plateRevealClip`, `drawRexVoid`, `rexVoidPolys`, `rexVoidTable`, `rexVoidAnchors`, `drawRexChange`, `drawRexRubble`, `rexChangeAnchor`, `growK`, `drawObrokVoid`, `voidErodeClip`, `drawVoidErode`, `rexErodeParts`, `VPOSE`,
  `rexVoidJoints(o)` (the rig's joints for a pose; the walk's keys).
- `growK(t0, t1, t)`: pulsed 0..1 (three heaves); `o.g0` makes `drawRexChange` swell womb size to full.
- `genesis-voidforms.js`: void Rex is tall, thin and headless: a stepped stone stele on the near shoulder, a slanted slab on the far one, blade forearms, a keel pelvis, plinth feet, moss and algae crusts, and vine strands that hang by gravity in every pose and stop at the ground.
- `genesis-voidforms.js`: void Obrokxus is the pre-chaos form, a simpler flat purple centipede (lilac eye, no red) in form 1's coil; `o.chaos` 0..1 cracks and drops his plates head first to reveal `GenDuo.drawObrok1`, which is drawn whole at 1.
- `genesis-voidforms.js`: the `shed` argument of `drawRexVoid` is unused; lowercase table tones hang (vines and moss strands).
- `genesis-state.js` / `genesis.js`: `shed` has `capEnd` (5.15 s): the caption starts fading out that many seconds into the beat (`genesis.js` reads `BEATS[G.beat].capEnd`).
- `genesis-voidforms.js`: exports `voidErodeClip(ctx, parts, o)` (evenodd clip: real bites out of a body) and `drawVoidErode(ctx, parts, o)` (cut lines and drifting chips): the shared void effect, any creature, colours in `o.old` / `o.neu`.
- `genesis-voidforms.js`: `VPOSE` (exported) holds the void Rex's own joint poses; `rexVoidAnchors` and the pose mix read it first and fall back to `GenDuo.rexJoints`. In `duel` and `drop` the pose mix turns bones at their own length (`DU.rot` in `genesis-rexout.js`, passed to `lerpJ`).
- `genesis-voidforms.js`: `drawRexChange(ctx, x, y, h, o, c)` (c 0..1) is the change in the air, Obrokxus's plate break: each womb Rex part (`GenDuo.rexPlates`, posed at chg0) rides its nearest void bone, then cracks and falls (`drawPlateBreak`, `plChips`) from the grip hand along the body.
- `genesis-voidforms.js`: `o.chg` gives the change its pivot path, ground and duration. `drawRexRubble` keeps the loose and fallen shards drawn after c passes 1; `rexChangeAnchor` pins a body point to a path.
- `genesis-voidforms.js`: the poison (`o.venom` 0..1) seeps along slab seams with a hashed uneven width and short angular branches, pools at each join, and its front (`seamFront`) pauses at wrist, elbow, shoulder, chest and hip; all full at 1.0.
- `genesis-voidforms.js`: `drawPlateBreak(ctx, plate, t, o)` and `plateRevealClip` are the shared crack-and-fall of a stone plate and the clip showing the body where plates have gone (Obrokxus and Rex).
- `genesis-duo.js`: `rexPlates(x, y, h, o, out)` writes womb Rex's posed parts as bands (axis ends, half widths, lit and shade colours) in draw order, the same placement as `drawRex`.
- `genesis-voidforms.js`: `rexErodeParts` turns Rex's change bones into erode parts (with `tl`, the time its plate breaks off) so `genesis-rexout.js` (`rexErode`, `RXP`, `RXO`) runs the shared erode on Rex from the barge until the change ends.
- `genesis-voidforms.js`: seam tables: `SEAMJ` lists the joins (top slab, slab under it, start, span), `SEAMHAND` the line across the forearm's lower end, `SEAMK` the ridge cracks inside a slab.
- `genesis-rexout.js`: order of `burst` (BS table, seconds): peek 1.4, slip 2.5 (purple Obrokxus slips free), fly west to WEST 4.0, his change ob0 4.6 to ob1 7.4 (red held to calm 7.9), camera back at 1x by pull 8.3, the womb Rex barges at 8.55, then changes in the air.
- `genesis-rexout.js`: from ob1 7.4 Obrokxus roams the frame (`obRoam`: head on a trail by `RPK` and `roamP`, spine following, rest pose by tick 146) until the barge; every BS time from pull on is +`TRY` (49/12 s), and the `burst` beat's `dur` too. The times in the next line are before that shift.
- `genesis-rexout.js`: Rex's change runs 8.9 to 10.4 s (the first 1.5 s of `shed`); the void Rex makes the catch (grab 10.6 s), lands, rises and sets; `shed` holds the change, its rubble and the void Rex standing; his poses come from `VPOSE`.
- `genesis-rexout.js`: `src(s)` maps the output scene time to the source time for output ticks 129 to 176 (s 10.75 to 14.75, a tick table: held poses and snaps); `burst` draws at it, `cam` and others may read it.
- `genesis-rexout.js`: `shake()` is null outside the stretch and the authored px offset inside (genesis.js then drops the random shake, the zoom lag and reads the womb deflate clock on the tick); `cam` is stepped there.
- `genesis-rexout.js`: from barge on every clock that feeds a drawing runs on its old phase (`PH` = 5.0 s shift), so the frames match the shorter cutscene.
- `genesis-rexout.js`: the emergence helpers: `emCam` (the camera from the cut's opening to `BS.pull`, sets `G.zoom`), `obPose`/`obPeekBlend` (his path through the coil and back), `COILA` (the coil's angles), `gaitAt` (his leg clock) and `wph` (his body-wave phase).
- `genesis-rexout.js` callees: `GenDuo.drawObrok1` takes optional `o.rimK` (rim width, 2 in the cutscene); `GenVoidForms.drawObrokVoid` takes optional `o.fall` (how far his pieces fall).
- `genesis-rexout.js` callees, the tick table: `GenRex.drawRexLand` takes optional `tq` (the land's clock on the tick); `GenVoidForms.rexVoidPolys(o, sw, liftOnly)` with `liftOnly` returns only `{lift, low}` (no polys).
- `genesis-voidforms.js`: the void Rex table also takes moss tones `M N O`, algae tones `G H`, flower tones `F E` and an optional `PAL` colour override.
- `genesis-titanbodies.js`: the mound stays liquid after the crash (`o.wet`, `o.wetAt`).
- `genesis-rocktitans.js`: continuous sway to the end of each entry glide; `wetAt` stills the mound ahead of the stone patches.
- `genesis-titanfight.js`: the swallow (slide + lid) is lash 8.6 to 11.6, stone 11.6 to 12.4, cracks 12.4 to 13.2, burst 13.2; `ADD` moves everything after the old 1.6 s burst later.
- `genesis-rexout.js`: Rex recoils, leaps, catches Obrokxus, crashes, drags back to the cut; the places (cut, neck, foot; land never fills the cut) are laid out on the womb sunk 15% (`placed`, `wombG` undeflated); `bigTear` paints the dark cut on the live deflating womb (`draw(ctx)`).
- `G.wombDeflate` (0..1, `genesis-state.js`, set per frame in `genesis.js` from `G.secs("burst")`: 0 until Rex's barge at 3.4 s, 1 at the end of `land`): `fleshGeom` lowers the womb to 0.95 H about its base, draws the front in and slides it right behind the land. Replaces `wombSink`.
- `genesis-duo.js`: `drawRex` standing poses incl. `dive` (horizontal), `grip` (fist before the chest), `pry` (free hand across to the fist), `crouch`, `recoil`, `clutch` (free hand on the poisoned forearm), `curl`, `kneel`, `leap`.
- `genesis-duo.js`: lying poses `crawl` (far arm reaching, near fist under the chest), `prone`, `crawlReach`, `crawlPlant`, `crawlPull`, `lowCurl` (the low turn after the crush); `GenDuo.rexHandOff(pose, a)` gives the hand offset a beat uses to pin it.
- `genesis-duo.js`: `drawRex` options `o.raise`, `o.melt`, `o.head`, `o.venom`, `o.venomA`.
- `genesis-duo.js`: `rexAnchors` keys head, grip, hand/elbow F/B; `drawObrok1` options `o.glow`, `o.gait`, poses `held`, `coil`.
- `genesis-state.js`: world constants, state (`cam`, `zoom`, `zoomKick`, trails, rings, `sparks`), O(1) `idxOf`, `since/linear/only/sx/beatDur`, `G.BEAT_START` + `G.secs(id)` (seconds since a beat began, negative before it), dev params `?genesis=1` / `?gbeat=<name>`;
- `genesis-state.js`: `G.GOD_H` (0.16) is the gods' height as a fraction of the screen; `G.SERUS_SCALE` (2.0) is Serus's size multiple in the birth walk
- `genesis-state.js`: `G.STRIKE_S0` (0.29) and `G.strikePulse(c)` are the gods' shared strike shape in deep and slip (act about 1.5 s of the 3.70 s cycle); `genesis-gods.js` `strikeOf` inverts `STRIKE_CA` from it
- `genesis-tier3.js`: the Brim, Comb, Lintel and Arc as flat near-background shapes cut by the top edge, screen-fixed (undoes zoom and shake), `POSE` per beat with held-step motion `mv` (drift, lurch, enter, fade, pass, level; plan phase 17), `offset(k)` gives a being's current offset,
- `genesis-giants.js`: A, B and C cross one by one, each a rigid turn and shift (never a scale), rolling or tipping as it leaves
- `genesis-giants.js`: owner sketch sheet mapped to the screen, behind the bridge, screen-fixed; dark TIER3 tones; drawn in the explosion (in at tb 0.95, 1.25, 1.55 s; out from 2.1, 2.45, 2.8 s).
- `genesis-giants.js`: `loom` brings C back in the matter beat to kill a rock titan.
- `genesis-tier3.js`: `tines(k)` the comb's tine screen xs while it acts (plan phase 18), caption-box t1 clip, haze bands; `pocket(x, y)` makes far lights and motes skip round them; drawn right after `fillBg`
- `genesis-void.js`: `fillBg`, `drawMotes`, `drawChaos` (the far realms: parallax dark blobs + far lights), `drawPoint` (pressure rings, mind specks, cracks), `drawOpening` (its rings and flakes, drawn over the burst's wash),
- `genesis-void.js`: `paintSpan(ctx, {W,H,camX,deckY,ky,fogEnd})` (the same span body with explicit inputs and a settled beat; the homepage bridge) and `drawSpan` (the monumental bridge: slab, piers, arches, dark red rail)
- `genesis-void.js` `drawSpan`: deck and hanging cities from `trade`, pier nests from `walk`, plan phase 19; clears, masks and blits only a device-pixel box around the span, plan phase 23
- `genesis-circle.js`: roles end state as backdrop; a grey thread rises from the pile and draws the ring in 8 held arcs from the bottom (pile shrinks a row per arc via `GenEye.setPileCut`), the rose thread + power point from P,
- `genesis-circle.js`: then a living universe (flat disc + band, turning 2-arm speck spiral, rose sparks, blue souls): `draw`, `drawUniverse(ctx,W,H,t,C?,R?)` (chains' opening disc)
- `genesis-elements.js`: dust, air, wind, sound, colour, light; 460 particles, rage events; `drawResidue` = the permanent void traces (dust, wind, colour stains, lights, sound rings) drawn every frame after the far realms; stains and rings are out from `walk` through `root`, back over `land`;
- `genesis-elements.js`: late in `elements` each particle freezes and snaps in held steps to the sea, the rail top or the sky (`posAt`, `drawSplit`) (plan phase 21).
- `genesis-elements.js`: `drawSea` draws the crooked waste at the frame bottom: debris falls and heaps, then forms (spires, ledges, loops, stairs, self-contradicting kinds) rise out of the heaps; colours are `GenEldPal.SEA` families keyed to world x.
- `genesis-matter.js`: 100 flesh/stone/meld chunks (float, fall, break, meld pairs) that fly briefly then gather into one mass (`MASS`, slot per chunk, `gatherK`) resting on the span;
- `genesis-matter.js`: through trade its four rocks are skipped while `GenRockTitans.on` (the titans take the mass to the clash); the four path spots and the blast point handed to `GenSwarm.draw` (the old grey insects are gone), 7 lawless storms (air, rain, fire, lightning)
- `genesis-oldones.js`: one each of the ten old kinds (slot 0 the headless gentleman, east, bare until a `dress` beat, then a GenAttire suit: `dressNow gentlemanBare gentlemanDressed`; eye, mass, blinker and roller switch the same way;
- `genesis-oldones.js`: `windAt`/`frostNow` set `GenAttire.weather` per frame, each `<kind>Dressed` a new body per D28; `place()` acts for east-goers: stutter, mime gait, held-pose kneel and bow, twitch, `p.gest`;
- `genesis-oldones.js`: in the `dress` beat each east-goer flips `o.dressed` at its own `dressAt` time after `drawMaking` cloth steps; in the `leave` beat every rim old one but the carers (`CARERS`: eye, chime, mound) and the brothers goes out left to right by x, half then gone,
- `genesis-oldones.js`: leaving a `drawPin` of its `o.hue` that runs along the rim and out, `p.pinU`) plus fourteen painted in genesis-oldkin.js, six locomotions (walk, slide, fly, blink, roll); humanoid/animal-like kinds go west (side -1), the strange ones east;
- `genesis-oldones.js`: rises out of its debris chip from `birthT(idx)` (trade 3.0 + rank x 0.12) in one eased slide of 1.2-1.6 s (`birthK`), from the chip's ground line `GenRockTitans.partRest(idx).gr` (the chip sinks under it); walk from 8.4;
- `genesis-oldones.js`: reduced motion: upright and awake at `deckSpot` from trade 0,
- `genesis-oldones.js`: break confetti gates: `figCover(x,y)` and `captionBand()` gate the break confetti.
- `genesis-oldones.js`: `drawOldOnes` takes `env.emerge` and `env.layer` ("inside" layer kept for the draw order, draws nothing since the births replaced the climb): `ROSTER_SPECS ROSTER ORDER place drawOldOnes drawShards drawKind makeOne`
- `genesis-oldkin.js`: painters for the fourteen new old ones (tower pearl bundle needle slab bloom comb veil knot husk chime prism swarmling mound;
- `genesis-oldkin.js`: every east-goer (tower bundle slab comb chime mound swarmling prism bloom veil needle knot) switches `<kind>Bare`/`<kind>Dressed` on `O.dressNow`, each Dressed a new body with its clothes per D28), registered into `GenOld.PAINT`
- `genesis-attire.js`: flat garment painters registered by `reg(piece, kind, spec)` and drawn with `draw(ctx, piece, x, y, s, opt)` (unit coords, `fit` tailored/found, `sq`, `dir`, `seed`, `snow`;
- `genesis-attire.js`: `weather {w,g,t,frost}` shears pieces about the anchor and defaults `snow`, set by `GenOld.windAt`), lit from the left in three flat bands, cached to offscreen canvases; `sheet(ctx, w, h, piece)` review sheet; worn by the dressed east-goers from `dress` on
- `genesis-figures.js`: `drawGod` (crowns: bars/rings/orbit/clock/petals/spikes), `drawWarlock` (returns the cast point: staff gem, Aelius's hands, Cadmus's lead palm; a style's `shape` picks its silhouette from `GenFig.WARLOCK_LOOKS`);
- `genesis-figures.js`: `drawTroop`, `drawMortal` + shared `fillPoly shadedPoly quad withTilt`;
- `genesis-figures.js`: `drawWarlock` option `md` `{S cast vx vy gone turn}` drives Mordrial's cloak and hood; `wind` 0..1 stands in for `S` when it is left out;
- `genesis-figures.js`: `drawWarlock` returns `ae` (Aelius's open-hands amount, 0 to 1, that grows the ritual streams) and `px, py` (near palm); option `wu` (world u: his speed comes from it, so a camera pan never leans his body; a move over 1.5 h in one frame is a cut that resets his memories)
- `genesis-figures.js`: Aelius's cloak and hood (`folds.hood`, `AEL_HOOD`) carry no cloth state: `cloakWave(look.folds, o)` draws them from the clock and options `lag(dt)` (his offset `dt` s ago, in h) and `lagEnd`
- `genesis-figures.js`: `drawGod` dispatches to `GenFig.GOD_PAINT[o.kind]` when set (genesis-gods.js), the robed figure is the fallback
- `genesis-figures.js`: in `drawWarlock` a look's `hover` = the float's height, `trail` = the hem's lag behind it, both scaled by `o.float` (default 1, 0 = off)
- `genesis-figures.js`: Mordrial's cloak state is `GenFig.wkMem.md` (for `cshot.py --dump`): `x y bxr fxr wxf`, `fy` the float's offset, `tl` the hem's lift
- `genesis-obrok.js`: `drawCentihorse` (the centipede horse from flee through fall, flying: the 18 legs row through the air like oars (extended on the backward power stroke, folded on the recovery, wave head to tail), stand/run/lunge,
- `genesis-obrok.js`: `o.air` spreads the stroke wide) and `drawWorm` (the floating worm at the end of fall and in eternity, `o.speed`); `obrokEye(kind, x, y, h, o)` = where each form's eye is, which every beam aims at
- `genesis-gods.js`: `almur` (cobra on a throne), `maelu` (crane with huge white wings), `ulden` (empty dark hood, owl eyes, beard on a thread), `orochronus` (Serus, a black serpent dragon);
- `genesis-gods.js`: painter `o` fields `gait` (steps taken), `cyc`/`cw` (strike pulse angle/weight), `bind` (pull back), `lean`, `reach`; idle `breathOf`/`bobOf`, strikes `strikeOf`;
- `genesis-gods.js`: `ixu` (pearl-headed figure, three-piece tentacled gown, two clawed arms; leaves in gods, never strikes); `godHand(kind, x, yFoot, h, o, tx, ty)` = where each god's beam leaves it; kit `catmull`/`ribbon`/`vol`
- `genesis-hosts.js`: `drawDevil` (the humanoid devil: horns, tail, hooves, trident; kept as the rare `"fiend"` form),
- `genesis-hosts.js`: `drawAbom` (bone and flesh, dispatches by `variant` mod length into the `ABOM` registry: 0 `drawBrute` / 1 `drawCrawler` / 2 `drawStalker`, more pushed by genesis-vorgath.js);
- `genesis-hosts.js`: all `(ctx, x, y, s, o)` with y the foot line, `o = {a, face, walk, pose, down, lunge, cast, ph, variant, form, fly}`; `HAND` = casting-hand offset
- `genesis-landmarks.js`: gore, dawn and accord `{box, top, paint, live}` in bridge art units; `genesis-mainland.js` prefers them over `LandArt`; the bridge keeps its own
- `genesis-mainland.js`: mainland bands, the surface cache `surfY(px)`/`surfYAt(wu, rise, scar)` every figure stands on, rooted red spires (`SPIRES`, `spireGeom(k, S)`; spires near the nest shrink to stumps as `S.drain` pulls them into the Hound), the city (roofs, walls, windows, lamps),
- `genesis-mainland.js`: `frontRise(sp, S)` is a spire's rise while the landfall growth front `S.spikeFront` (set by `genesis-open.js`, `{u0, west, east, age, full, t, wave}`) passes; while it is set `spireGeom(k, S)` takes k past `SPIRES` into `wave`
- `G.camZ`: the blessing zoom, set every draw in `genesis.js`, read by `drawName` in `genesis-orb.js` to hold name labels back against it
- `genesis-orb.js`: names drawn between `holdNames` and `flushNames(ctx)` never stack (the lower drops a row, gliding); `resetNames` forgets the offsets, as after a seek or resize
- `genesis-mainland.js`: `drawCityFront(ctx, S, boxes, troops)`: in `return`, redraws the near buildings that reach into the figures' `boxes`, so the figures walk behind them
- `genesis-saga-state.js`: `S.cityTau` = seconds into `return`, null in every other beat; times the grown city's build in `genesis-mainland.js` and `genesis-hill.js`
- `genesis-ritual.js`: `birth(S, k)` = the old-to-new body edge of a warlock birth (`x solid cut old(a)`); `cut(ctx, y, below)` clips to one side of it
- `genesis-saga.js`: `G.glare(amp)` adds a mainland hit flash (also called from `genesis-ritual.js`); `glareLevel` = this frame's strength, swelling and fading on the scene clock
- `genesis-obrok.js`: `drawCentihorse` option `o.land(x, y)` returns where a screen point lands on the ground; a leg that would pass under it folds instead, bone lengths kept
- `genesis-mainland.js`: the nest pit; `cityGeom` — after the war (`S.modern`) a share of each band rises into skyscrapers one by one (glassier walls, setback crown, antenna with a red light), the rampart sinks
- `genesis-mainland.js`: `LANDMARKS` (from `return`: dawn and gore up on the `GenHill` hill, accord in front; `depth` = band drawn before, -1 = hill; `cityGeom` keeps the city low, `district` adds houses, `quarter` colours them)
- `genesis-armies.js`: angels (`seraphin`) and devils (`malgrur`) against abominations of bone and flesh (`vorgath`); `step(dt, S)`, `draw(ctx, S)`, `reset()` (march, front tide, melee lunges and sparks, casters loosing `BOLTS` that land as `BURSTS`, deaths, corpses, reinforcements);
- `genesis-armies.js`: each troop has a `form` and `alt` (flight height in sizes, 0 = grounded; set once in `host()` from `hash1`), `liftOf(T, s)` = bob, swoop in a fight, fall on death; fliers paint after the ground troops, their corpse waits out the fall (`hold`);
- `genesis-armies.js`: bolts leave from and aim at the lifted height (`dy0`, `dy1`); seeded `rnd` (mulberry 9011), no Math.random; painters from `GenHosts`
- `genesis-rex.js`: `chaseAt chaseFightAt ringFightAt`, the ending `escapeAt escapeDrift escapeCam escapeCamLead` (the worm gets away west, Almur follows alone), `drawRexLand` (hot rock cooling to slate, fissures), `drawRexHole`, `drawRexGrip`, `drawBuried` (the eye in the ground),
- `genesis-rex.js`: `drawGodsBirth` (five gods walk west inside the land to the deck, each with a chip of Rex)
- `genesis-saga-state.js`: every saga quantity for the frame (feet via `GenMain.surfYAt`, the warlock births `cMortal teach pact aelChild bless vTaint vHelp vForge`, the Hound's ritual `ritual drain hBorn`, Mordrial's fall/dark, Obrokxus's lash and sinking,
- `genesis-saga-state.js`: the Hound's walk home `hGo`, `hGone`; its wait, crouch and take-off `hWait hCrouch hTrav hLopeX`,
- `genesis-saga-state.js`: his forms `oFrom oForm oMorph` (blob → centihorse in flee, centihorse → worm late in fall), `oHide` (buried on the mainland) and `oAir`, Eldrin, facing and walk flags, `hGU/hGY`, `fallBeat/etBeat`, `modern` (the city's rise to towers over return + early eternity))
- `genesis-saga-state.js`: `ouPin`, where Obrokxus is pinned x-wise while the Hound bites him (his `ou` at fall 0.30); the attack is staged in `genesis-saga.js`.
- `genesis-saga-state.js`: Aelius's `aelReady` (landed and settled in `fifth`, may cast), `aelU` (own even-speed path, not `walkK`/`home`), `aelHeal aelCure`;
- `genesis-ritual.js`: `target(S)`, `drawUnder` (Cadmus's pact rift with Almur's gold seal, Velindra tainted, then the drain: Obrokxus's brood (abominations, `BROOD`), souls, corrupted magic and spire shards pulled into the Hound),
- `genesis-ritual.js`: `drawOver` (teaching/pact/blessing/help beams, Velindra's blades, three ritual beams plus Aelius's heal streams scaled by `ae`, the healed child, latched flashes)
- `genesis-saga.js`: `drawSaga` (ground/city/nest via GenMain, armies via GenArmies, `GenRitual.drawUnder`/`drawOver`, the cast as figures, Obrokxus's two-form cross-fade clipped to the ground while `oHide`, beams from hands/gems, Mordrial's death, clashes), `drawLiveWorld`;
- `genesis-saga.js`: `drawSaga` casts Aelius on `S.aelReady`, passes `wu: S.aelU`, and heals the struck one in `fall`;
- `genesis-saga.js`: `O_SCALE` sizes Obrokxus's forms 1 / ½ / ¼ (`hOf`), each drawn on the same body centre
- `genesis-giants.js`: `loom(ctx,W,H,ts)` is the killer giant C, back at secs("break") 3.85 to 5.85 s; `drawD(ctx,x,footY,scale)` is the fourth giant D, the survivor titan's (rings) body, a cached sprite D_W x D_H = 900 x 1000 design units, called from GenRockTitans (`bigD`).
- `genesis-rocktitans.js`: `bigD(ctx)` draws giant D in the giants' layer; `SURVIVOR` (not exported) is the titan index that becomes D; D rises from behind the bridge as the Hollow breaks away (`HOLLOW_BREAK`, ring pieces first) and sinks back behind it; no small leftover copy.
- `genesis-rocktitans.js`: drawn from `genesis.js` at `break` secs >= 3.45 in the blast rocks' slot (before `drawSpan`); each titan paints its `GenTitanBodies` body every frame into its own BOX-sized layer (body clock from snaps 5, still in reduced motion).
- `genesis-duo.js`: `drawRex(ctx,x,y,h,o)` with `o.pose` (stand, reach, slap, grip, dead), `o.fist`, `o.raise` 0..1 (arm down to overhead), `o.head`, `o.melt` 0..1 (lower body dissolves into womb red)
- `genesis-duo.js`: `drawRexFingers` same args, after what sits in the fist; `rexAnchors(x,y,h,o,out)` fills {x,y} for `head collar chest waist grip` and `shoulder/elbow/wrist/hand` + `B`/`F`;
- `genesis-duo.js`: `drawObrok1(ctx,x,y,s,o)`: `s` spine length, `o.face`, `o.path`, `o.eye`, `o.glow` 0..1 his own body burning red (no halo shape), `o.pose` `coil` or `held` (middle in the fist, ends writhe on the clock `o.t`), `o.hang` 1 in `drop` (both ends hang and twitch)
- `genesis-duo.js`: `drawRex`'s `o.warm`, `o.warmX`, `o.warmY` warm-tint the stones near the grip
- `genesis-rocktitans.js`: the layers are blitted under the rock-to-titan group transform and the clash slide; the victim uses a frozen once-built layer and the Hollow breaks away live (`breakAway`); the old pieces and rocks stay only as the debris source.
- `genesis.js`: DOM/overlay, caption crossfade, transport `play/skip/seek/finish`, `camAim` (+ per-beat `ZOOM` push/pull), `step` (zoom, sparks), the `draw` conductor (Act 1 wiring, the break flash (titans or `drawRocks`), titans in the fight, the depths, the saga, the now-fade),
- `genesis.js`: the two waves (`GenElem`/`GenMatter`), the old ones' two layers (inside the mass before `GenMatter.draw`, the rest after) and `march` timing, input

### js/pages

The case pages' play layer. Every file is an IIFE on one global; the toys
only ever read `V` from `Play` and never reach into the bridge.

| File | Purpose | Publishes |
|---|---|---|
| `play.js` | Shared stage layer: toy registry, inline stages (`Play.stage`), sprite cache, corner brackets | `window.Play {register, stage, sprite, blit, bracket}` |
| `conclusus.js` | Conclusus toy on the inline stage (`Play.stage`): ledges over the whole plate; the man teleports into a green copy on the ledge nearest the pointer (the game's shadow) | `window.PlayConclusus {report}` (with `targets`; `move` returns `false` on no change) |
| `game-page.js` | Boots a game page's stages from markup: each `figure.gp-stage[data-toy]` runs `Play.stage(el, data-toy)`; last, deferred script of the two stage pages | `window.GamePage {boot}` |
| `voidscape-console.js` | The mission console stage toy `vs-console` (`#vs-console-stage`): three monitors, SEARCH, EMPOWER, pick a path; carries its own mission rolls; booted by `game-page.js` | `window.PlayVoidscapeConsole {report}` |
| `voidscape-mapgen.js` | The map stage toy `vs-map` (`#vs-map-stage`): top-down level plan from `ForgeMissions.genPlan` (the game's room rules), a press generates a new level; booted by `game-page.js` | `window.VoidMapgen {report}` |
| `voidscape-bench.js` | The crafting bench as the stage toy `vs-bench` (`#vs-bench-stage`): paints `Forge.bench` with unlimited parts and a four-tile base picker | `window.VoidBench {report}` |

- `play.js`: `sprite(pal, def, scale)` pixel-sprite cache (2x default), `blit`, `bracket(ctx, l, t, r, b, {len, thick})` the four cream corner marks (Conclusus, bench and map use it)
- `play.js`: each stage canvas has `tabindex="0"`; Enter or Space presses the first point of the toy's `report().targets` (same `spec.press` path as a pointer press)
- `play.js`: `Play.stage(figureEl, name)` runs a registered toy in an inline `figure.gp-stage` canvas sized by `.gp-stage-box` (stage-local input, frames only on screen, `spec.tick` 250 ms at rest, dt capped at 1 s);
  builds at any width (no phone gate); touch shows hover on `pointerdown` and acts on `pointerup` unless `pointercancel` came
- `play.js`: a stage handler (`move`, `press`) returning `false` changed nothing, so `Play.stage` skips the wake and the paint; any other return paints. Game-page toys give no XP: owner, 2026-11-16, "Should game-page toys and reading give XP again?": "Bridge only"
- `play.js`: a stage toy may set `spec.tick` to 2^31-1 for no at-rest paints (Conclusus); a pointer event paints one frame unless the handler returned `false`
- `conclusus.js`: 7-8 ledges on three tiers (`cc_plat_*`, 256x144 grid); hover = a dim green copy (`cc_greenA`) on the nearest ledge; click = the man teleports into it, green bursts at both ends, no cooldown; cream marker on the top-left ledge until the first teleport
- `conclusus.js`: spec `tick` 2^31-1, so no at-rest paints (frames only while a burst lives or on a pointer event); the status slot stays empty
- `conclusus.js`: `report()` = man, ghost, marker, teleports, bursts, draws, ledges, `targets {next, tl, tr, ledges}` (`next` first: the ledge Enter teleports to, the one after the man's), all viewport px; toyshot beats idle, hover, tp, after
- `voidscape-bench.js`: `report()` gives gun (with base), parts (null), marker and `targets {add, remove, scrap, basic, shotgun, machinegun, sniper}`; the cream marker sits on ADD NEW MODIFIER until the gun first changes
- `voidscape-mapgen.js`: two panels, PLAN left (top-down `ForgeMissions.genPlan`, the RoomGenerator port, no bars) and a wider VIEW right (the same plan leaning back, lifted by z, boss red on top); a press builds a new level, both views revealed together in at most 1.2 s
- `voidscape-mapgen.js`: VIEW lays each cell out on the game's tiles at the game's scale (k = 1/24): open rooms, 2-wide corridors, 12-step stair flights, raised rooms with entry steps, real-height walls on closed edges, a faint floor shadow; the key starts with start
- `voidscape-mapgen.js`: `report()` gives `cells` (type, main, gx, gy, z, client x, y), `side` (main cells' client x, y in the tilted view), `panels` (both rects), VIEW's drawing `footW`, `footH` and fit `f`, `rooms`, `builds`, `marker`, `draws`, `done`, `targets {generate}`

### js/shared

Data read by both the bridge and a case page. No drawing, no state.

| File | Purpose | Publishes |
|---|---|---|
| `heavylight-sprites.js` | The HeavyLight game's palette `HPAL` (11 colours, letter `a` = | `window.HeavyLightSprites {HPAL, HSPR}` |

- `heavylight-sprites.js`: index 0) and its 16 px sprites `HSPR` (floor/wall/drip/pillar/plat tiles, spike, symbol, box, lamp, key, lantern), `{w, h, ox, oy, px}` letter strings; moved verbatim out of zones.js (plan fixHeavyLightPage D35);
- `heavylight-sprites.js`: loaded before `gamedev/zones.js` in `index.html`

### css, pages, tools

| File | Purpose |
|---|---|
| `css/style.css` | Base site: topbar, sections, project pages, small screens. Tokens, breakpoints and the z-index ladder are documented at the top |
| `css/gate.css` | The entry gate: dim scrim over the bridge, the centred name, line and 2 px bar (cream fill on a faint track, `scaleX` transition). index only |
| `css/bridge.css` | Everything hero/cockpit: HUD, notes (see bullet below), the shared HUD scale (`--hud-label-size`, `--hud-value-size`, `--hud-quiet-a`...) and clickable class `.hud-click`, setting panel, boot terminal, genesis overlay (slim top controls, no bars). index only |
| `css/beacon.css` | Level chip and pips, surge burst, rank card |
| `css/game-pages.css` | Shared game-page art style, loaded after `style.css`: tokens, `header.gp-head` opener, section counters, media, end `nav.case-nav`, CSS-only slot `gp-figure`. Rules prefixed `.page-game.page-case main.case`. Game pages only |
| `css/game-pages-conclusus.css` | Conclusus's own rules, keyed `main.case[data-redlines="case-conclusus"]`; linked after `css/game-pages.css` by that page only. Game pages only |
| `css/game-pages-heavylight.css` | HeavyLight's own rules, keyed `main.case[data-redlines="case-heavylight"]`; linked after `css/game-pages.css` by that page only. Game pages only |
| `css/game-pages-sector-zero.css` | Sector Zero's own rules, keyed `main.case[data-redlines="case-sector-zero"]`; linked after `css/game-pages.css` by that page only. Game pages only |
| `css/game-pages-voidscape.css` | VoidScape's own rules, keyed `main.case[data-redlines="case-voidscape"]`; linked after `css/game-pages.css` by that page only. Game pages only |
| `css/art/dirt-a.webp` | Static transparent dirt tile (1440x1280, repeat-y): dry-brush, scratches, big ink marks; tokens `--dirt-a`, `--dirt-size` in style.css `:root`; used by the wall only (veils), never a plate. Gate detail in the bullet below |
| `wash.webp`, `folder-glow.webp` (were in `css/art/`) | Archived outside the repo under `portfolio-archive/2026-11-18-review/`; no longer used |
| `llms.txt` | Plain-text summary for LLM tools: roles wanted, one line per game, experience, education, contact; keep it in step with the site |
| `index.html` | Homepage; JSON-LD Person in the head; `section#about` (facts and links) between the bridge and the Games rows; Experience plate (G.Round, DF Block); footer has the education line; four Work rows under the bridge (red line closes the bridge box, css/bridge.css); see bullet below |
| `media/experience/` | Experience pictures: `ground-1..26.webp` (G.Round `.xg-tile` strip), `dfblock-1,3,4,5.webp` (DF Block photos), `ground-brand.webp` (G.ROUND logo bg), `dfblock-brand.webp` (DF Block logo); `CREDITS.md` credits the photos and logo |
| `ground-certificate.pdf` | G.Round certificate, beside `cv.pdf`; linked as `a.xp-cert` "Certificate (PDF)" in the G.Round Experience row |
| `section#experience[data-red-line]` | `off` hides the tall red line on the Experience plate (`.xp-shape > .xp-red`); `on` shows it (css/style.css, comment in index.html) |
| `projects/conclusus.html` | Case page for Conclusus, a precision platformer on the HeavyLight base (thirty levels, a planted shadow you teleport back to, pins that launch you, safe/deadly silhouettes; Unity, WebGL); toy `js/pages/conclusus.js` |
| `projects/sector-zero.html` | Case page for Sector Zero, a horror prototype where a text file is the physics engine (Unreal 5) |
| `projects/voidscape.html` | Case page for VoidScape, a first-person roguelike where the player rolls their own difficulty (Unity, C#); two stages (`#vs-bench-stage`, `#vs-map-stage`), the bench started by `Play.stage(...)` in the page script, the map from its own JS |
| `projects/heavylight.html` | Case page for HeavyLight, a 2D puzzle platformer where light carries momentum (Unity, WebGL); no stage toy |
| `404.html` | Not-found page (root-absolute `/css/…` and `/js/…` paths) |
| `tools/nav-flows.test.py` | Playwright flows (Work-row hover, case-page click and beacon-nav flows: see `--list`; `work-hover` checks the hover preview); starts its own server on a free port; `ROOT` is the repo root |
| `og-image.jpg` | Link-preview share image (1200x630 JPEG of the Games rows), named by og:image in index.html and 404.html |
| `tools/snap.py` | Screenshot regression; case-page scenes load `/#<name>`; `work-hover` scene (VoidScape row hovered 1.5 s); also 404, glimpse/rank cards, footer, phone scenes; `capture` flags `--only`, `--phone-width <px>`, `--reduced-motion` |
| `tools/bump.py` | Sets every `?v=` across the HTML pages; works from any cwd |
| `tools/merge-cachebust.py` | Git merge driver for `*.html`: merges with every `?v=` number treated as equal, then writes the highest back, so bumps never conflict; installed by `try.py` |
| `tools/pagecheck.py` | Lighthouse stand-in: `py -3 tools/pagecheck.py <page> [--phone] [--reduced-motion]` prints bytes by type, LCP/CLS/long tasks, sideways scroll, hidden, clipped, bare text, tilted `::before`; exit 1 on scroll/hidden/clipped/bare |
| `tools/hudshot.py` | Bridge HUD shots into `snapshots/<run>/`, prints `HudC25.report()`: `--c25` (no-op), `--size WxH`, `--at <mark>`, `--x`, `--site`, `--claimed`, `--read`, `--burn`, `--wait <s>`, `--hurt [parts]`, `--sev`, `--touch`, `--rec`, `--wing`; exits 1 on a console error |
| `tools/anomshot.py` | Void anomaly shots into `snapshots/<run>/`: `<ids|all>`, `--size`, `--t`, `--phone`, `--webm`, `--seeds`; exits 1 on a console error or, with `--seeds`, footprints too alike |
| `tools/hudrec.py` | HUD colour census: `py -3 tools/hudrec.py . <run> <hudshot args> [--pair <before run>]`; counts wing draw ops off the HUD palette per shot (`<shot>-census.txt`, JSON beside the PNG), `--pair` stacks before above after |
| `tools/gframes.py` | Tiles genesis beat frames for review into `snapshots/frames/<run>/<beat>.png`; imports `tools/snap.py` |
| `tools/gwebm.py` | Records a real-time webm of genesis beats: `py -3 tools/gwebm.py <out_dir> <first_beat> [<last_beat>] [--size 1280x720]`; writes `<out_dir>/genesis-<first>[-<last>].webm` (opens with the loading gate), exits 1 on a console error |
| `tools/open-check.py` | `py -3 tools/open-check.py`: prints `GenOpen.audit()` and the landfall end vs firstlock start deltas; exits 1 on a console error |
| `tools/anompat.py` | Makes the anomalies' erosion patterns `art/anom/*.png` (fixed seeds; `--sheet <path>` for review), exits 1 when a pattern's numbers fail |
| `tools/voidsheet.py` | Void forms sketch sheet: `<out_dir> [--webm]` writes `voidforms.png` (womb vs void forms, a 16:9 mock, the chaos change row), `voidposes.png` (void Rex, 19 poses), `rex-change.png`, `obrok-void-x8.png`; `--webm` records `obrok-change.webm` and `rex-change.webm` |
| `tools/cshot.py` | Cutscene round capture into `snapshots/cshot/<scene>/r<round>/` (sheet, closeup, data, webm); `--fig <name>` one warlock (`--pair`, `--thin 4`, `--anim body`); `--rebox`, `--sheet <name> --row` pair sheets; imports `tools/snap.py` |
| `tools/cshot.py` clips | `--follow` crops on Velindra (with `--pair-clip <round>`: `pair_follow.webm`); `--clip --pair-clip <round>` alone writes `pair.webm` (whole frames, before left, after right) |
| `tools/pairvid.py` | Before/after clip from two `cshot.py` rounds' `frames/`: same crop (`--box --scale`, `--auto <data.json,..>`, `--follow w,h,s` with it: a close crop on his head), labelled strip, `--frames a,b;c,d`; writes webm or mp4 and `_mid.png` |
| `tools/rexsheet.py` | Rex pose sheet: `<run> [--mix a,b] [--venom N] [--cool N]` draws every pose of `genesis-duo.js` to `snapshots/rexsheet/<run>/poses.png` and prints limb bone-length ratios to `stand` plus `MAX LENGTH DEVIATION` |
| `tools/banner-lab.html` | Banner lab page (`py -3 serve.py`, `/tools/banner-lab.html`): loads `js/site/shapes.js`, `js/site/banner.js` and `banner-lab.js`; dark tool page; `?sheet=N&seed=S[&set=k:v,..]` renders only the sheet onto `#cv` |
| `tools/banner-lab.js` | `window.BannerLab`: a control and lock per `Banner.schema` key, seed, Plate/Tab presets, sheet of seeded variants, PNG export at 2x/4x, state in URL hash |
| `tools/turnproof.py` | Bakes the turn frames on a blank page (two webms, pose sheet), or `--game` records the real bridge; `--move flip/pitch/hop/all` (held presses on the game clock, per-move true-size `-sheet.png` and `-x3.png`), `--slow K`; writes to `--out` (default `<temp>/turnproof`) |
| `tools/mediacut.py` | Game-page media: `probe`, `sheet <run>` (one review PNG per page), `encode <run> <picks.json>`, `apply ... --owner-ok`; writes only to `../media-work/<run>/`, refuses repo paths; Pillow + ffmpeg |
| `tools/jscheck.py` | Loads JS files into a headless page in order and reports syntax/runtime errors; `--eval` runs against a 1440×900 canvas; imports `start_server` from nav-flows |
| `tools/toyshot.py` | One case-page toy in seconds (loads `/projects/<name>.html`); Conclusus beats, heavylight loads with no stage, FAIL on a console error |
| `tools/bannersheet.py` | Headless banner-lab sheet PNG: `py -3 tools/bannersheet.py <out.png> [--n 24] [--seed 1] [--set key=val ...] [--preset plate\|tab] [--scale 2] [--compare ref.png]`; compare = ref left, generated right; exits 1 on a blank canvas or console error |
| `tools/plateref.py` | Shoots the live name plate and nav tab as ref PNGs: `py -3 tools/plateref.py <plate.png> <tab.png>`; refs for `bannersheet.py --compare` |
| `tools/titansheet.py` | `py -3 tools/titansheet.py <out_dir> [--layout path]`: 2000x1009 sketch sheet of the four rock titans (plan rock-titans phase 1) with per-titan and per-piece numbers; exit 1 on a console error or a failed size, gap, share or top check |
| `.claude/plans/research/rock-titans-sketch/layout.js` | `window.TitanLayout`: the titans' sketch layout (roots, cores, pieces, filler, shears); read by titansheet.py, copied by phase 2 |
| `tools/ceilsheet.py` | `py -3 tools/ceilsheet.py <out_dir> [--family f] [--seed n]`: labelled sheet of every GenCeilKinds kind fully grown on the ceiling wash, one PNG per family plus all-silhouettes.png; exit 1 on console error or blank cell |
| `tools/ffshot.py` | Shots in the installed Firefox (Selenium, headless): `--path`, `--size WxH`, `--scroll SEL`, `--hover SEL`, `--wait ms`, `--out png`; `--games` shoots each Work row at rest and hovered, plus 390x844; exit 1 on errors |
| `tools/workcut.py` | Games rows cut check in the installed Firefox: every Work row's slab inside its clipping box and the window, text inside the slab, detail line hidden at rest/shown on hover, level, unmoved, no side scroll; exit 1 on a fail |
| `tools/gpbuild.py` | Game page generator: `py -3 tools/gpbuild.py` writes `projects/<slug>.html` and the `index.html` Work rows between `<!-- gp:rows -->` markers from `tools/gp/`; `--check` exits 1 naming differing files; `?v=` kept |
| `tools/gp/games.json` | The four games' data (shared fields, `page`, `card`, `switch`), ring order and `switchOrder` SZ VS CN HL; read by `tools/gpbuild.py` |
| `tools/gp/page.html` | Game page template (head with `{{social}}` og/twitter block and `{{jsonld}}` from the page's `ld` entry, top bar, `main`, `a.back`, `{{opener}}` (`header.gp-head`), `{{body}}`, `{{endnav}}` (`nav.case-nav`), switcher, footer, scripts); filled by `tools/gpbuild.py` |
| `tools/gp/<slug>.body.html` | Per-game page body between the opener and the end nav (both built from `games.json`) (four files: sector-zero, voidscape, conclusus, heavylight); edit these, not `projects/` |
| `tools/gp/vsfig.py` | VoidScape drawings FIG. 01, 03 and 06 to 09 and the loop thumbs: draws the SVGs (the bridge ones from `tools/gp/data/bridge-*.json`) into `tools/gp/fig/` and prints the word positions; run `tools/gpbuild.py` after |
| `tools/gp/vsplan.py` | Captures one short level from the map toy's generator (served with an export added) into `tools/gp/data/vs-plan.json`, which `vsfig.py` draws as `vs-run-thumb.svg`; run `vsfig.py` after |
| `tools/board.py` | Coordinator board: `record(event)` (called by board-hook), `--peek`, `--as`, `--all`, `selftest`, `pace` (reminder line only, no cap); each coordinator sees only rows it `add`ed (`owner` = its branch via `me()`) plus no-owner rows |
| `tools/usage-log.py` | Usage meter: `--week N --fable N` appends one line to `~/.claude/usage-readings.tsv` (spend, calls, over-150k spend since the last line); `--show [n]` prints recent lines with points per $100 |
| `tools/scrollperf.py` | Scroll-jank measure (finds the toy canvas `figure.gp-stage canvas`) |
| `.claude/agents/researcher.md` | Shared (synced). Lean agent (Read, Grep, Glob, Bash, Write, WebSearch, WebFetch; no CLAUDE.md): research across files and the web, writes a report to a named file; replaces general-purpose in research and writing briefs |
| `.claude/agents/plan.md` | Project file (not synced). Replaces the built-in `Plan` agent: read-only, Fable high, designs a plan or specs outside `/plan` and returns it as its reply |
| `.claude/agents/reviewer-light.md` | Shared (synced). Sonnet copy of reviewer for diffs under 150 lines |
| `tools/cleanup.py` | Shared (synced). Deletes landed session branches and their worktrees |
| `tools/try.py` | Shared (synced). Try or land a session branch |
| `tools/try_project.py` | Portfolio hooks for the shared `try.py`/`try_commit.py` |
| `tools/try_commit.py` | Shared (synced). The owner's Commit |
| `tools/autoplan.py` | Shared (synced). Run a plan unattended |
| `serve.py` / `serve.bat` | No-cache static server, port from `PORT` env or `sys.argv[1]`, default 8765; always serves its own folder (`os.path.dirname(__file__)`), not the caller's cwd, so it works run from a worktree (8000 avoided: stale SW) |
- `media/experience/`: ground tiles are plain 460x215 Steam headers; dfblock photos 16:9, 720 px; ground-brand is the 600 px gameround.co logo, dimmed behind the G.ROUND side of the Experience box.
- `tools/pagecheck.py`: `<page>` is `index.html`, `index.html#<row id>` or a game page such as `projects/sector-zero.html`
- `css/art/dirt-a.webp`: the gate is a dim scrim over the bridge with the name, the line and one centred cream hairline bar (`css/gate.css`); no dirt, no redlines.
- `css/game-pages.css`: ends with a "per page" part for rules only one page needs, keyed `main.case[data-redlines="case-<page>"]` (HeavyLight's opener); `.clip.gp-narrow` caps 4:3 or taller media at 50rem. Game pages carry no `<style>` block
- `css/game-pages.css`: `gp-dia` = gameplay-loop diagram (figure.gp-dia > .gp-dia-body > .gp-dia-rail + ol.gp-dia-flow > li); steps numbered by counter `gp-dia`; rails placed by gp-dia-from-N / gp-dia-to-N; stacks under 900 px
- `css/game-pages.css`: `gp-dia-hub` = hub figure on VoidScape FIG. 02 and Conclusus FIG. 09 (hub centre, a run each side, hairline lanes; `gp-dia-pair`, `-lane`, `-node`, `-start`); stacks below 1200 px. Old nested-rail classes (tall, mid, inner, fwd, one, dash, two, via, red) are gone.
- `css/game-pages.css`: gp-dia is on VoidScape (FIG. 01 to 10) and Sector Zero (FIG. 03, the loop and its stack); HeavyLight has one (FIG. 07, on the shared `gp-dia-flow` + `gp-dia-stack`); Conclusus has six (FIG. 02, 04, 06, 07, 09, 12).
- `css/game-pages.css`: `ul.gp-dia-stack > li` = outcome cards a step branches into (Sector Zero FIG. 03, Edit); ::before arrow, ::after fan line, li::before stubs
- `css/game-pages.css`: `nav.gp-switch` = fixed right-edge switcher listing the 3 other games as torn cream paper on hover (`.gp-sw-bn.torn`, shapes from `js/site/torn.js`; cream arrow outside the paper, red on hover), outside main (after `</main>`), on the 4 game pages
- `css/game-pages.css`: `figure.gp-stage` = the inline toy stage `Play.stage` fills (label row with its `.gp-stage-status` slot, `.gp-stage-box` sizes the canvas, caption); shown at 390. `projects/conclusus.html` uses it in "One shadow, planted from the ground"
- `projects/heavylight.html`: uses `media/heavylight/lamps.jpg`
- `projects/conclusus.html`: uses `media/conclusus/route.webp` (FIG. 01's level frame, 780x440; the route is an svg over it, `cc-route` in `css/game-pages-conclusus.css`)
- `projects/conclusus.html`: FIG. 07 (the platform timers, `cc-timer`) uses three composites of the game's sprites: `media/conclusus/timer-1.webp`, `timer-2.webp`, `timer-3.webp` (recipe in `.claude/rules/game-pages/conclusus.md`)
- `projects/conclusus.html`: FIG. 08 (the way to the door, `cc-door`) uses six cut-outs from the game's clip frames: `media/conclusus/door.webp`, `door-broken.webp`, `key.webp`, `piece-1.webp`, `piece-2.webp`, `piece-3.webp` (source boxes in `.claude/rules/game-pages/conclusus.md`)
- `projects/conclusus.html`: FIG. 10 (what the colours mean, `cc-colour`) uses three composites of the game's sprites: `media/conclusus/colour-goal.webp`, `colour-safe.webp`, `colour-kills.webp` (recipe in `.claude/rules/game-pages/conclusus.md`)
- `css/bridge.css`: the notes' reading-window override block (bezel, `.nhead`, HUD palette) sits under the `---- reading window` comment.
- `tools/workcut.py`: sizes are `WxH`, `@z` opens at zoom, `~z` zooms while open.
- `tools/board.py`: default print = ACT lines, rows in a `KEEP` state and rows changed since that area's last print (`meta.shown`), the rest one "not shown:" line; `--all` and a window's first print (`meta.win`, bumped by `record`) are the full board
- `tools/board.py` state: `.claude/board.json` / `board.md` (gitignored; `board.md` always full), `BOARD_FILE` overrides
- `index.html`: `.obj-ghost` is a hidden measuring copy of main's layout. div.stage holds the Work rows (own zoom by --stage-s); each Work row has its hover clip (`video.obj-clip`) and button (`span.obj-go`). Inline head script is only the service-worker purge
- `hudshot.py`: `--x <world x>`, `--site <SITES id>` (implies `--claimed`), `--read <n>`, `--burn <s>`, `--hurt [parts]` / `--sev <0..1>` (damage via `Bridge.takeDamage`, shot name gains `-hurt`), `--touch` (phone check, no shot); imports `tools/snap.py`
- `hudshot.py`: `--rec <cat>[,<sceneKey>]` (opens a record tab through `Bridge.recShow`, after `--read`), `--wing <step>` (HUD wing 1 / 1.25 / 1.5 / 1.75, stored before the reload)

- `tools/snap.py`: `capture`, `compare`, `list`; `page-<name>-toy` scenes shoot each case-page stage canvas in the viewport at three scroll stops (`TOY_STOPS`; `toy_frame`, `toy_ink`, whose `TOY_INK` counts the stage canvas);
- `tools/snap.py`: `page-<name>-desktop`/`-phone` full-page shots first switch every `img[loading=lazy]` to eager and wait up to 15 s for it (`EAGER_SET`/`EAGER_DONE`/`EAGER_BAD`); a broken picture fails the scene before any PNG is written
- `tools/snap.py`: imports `start_server` from nav-flows; reads scene ids from `js/bridge/marks.js` and `js/genesis/genesis-state.js`
- `tools/nav-flows.test.py`: Conclusus flows `cc-read-xp`, `cc-scroll-pays-nothing`, `cc-teleport`, `cc-idle`; `cc-read-xp` expects no XP on game pages (owner: "Bridge only")
- `tools/nav-flows.test.py`: VoidScape flows `vs-map-generate` (boss last, 10..19 rooms, a press differs), `vs-bench` (base pick changes type), `vs-idle` (idle paint, both stages inked at 390); `cc-teleport`, `vs-map-generate`, `vs-bench` also pass a 390 tap
- `tools/toyshot.py`: `py -3 tools/toyshot.py <page> [--out PATH.png] [--t MS] [--y PX\|FRAC] [--beat idle|hover|tp|after] [--phone]` (`--phone` = 390 x 844 touch, beats tapped, `<page>-0-phone.png`)
  writes a viewport shot (default `snapshots/toys/<page>-<y>.png`, or `<page>-beat-<kind>.png`), prints the inked px count;
- `tools/toyshot.py`: conclusus beats `idle hover tp after` from `PlayConclusus.report().targets` (hover = mouse on tl, tp = click tr, shot mid-burst, after = 1500 ms later); a missing report or target exits 1; exits 1 on a blank/missing toy or a console error; imports `tools/snap.py`
- `tools/toyshot.py`: heavylight has no stage: it loads the page, writes no shot, prints one line and exits 0 (FAIL, exit 1, on a console or page error)
- `media/genesis-ceiling/`: removed 2026-11-15, nothing loaded it (owner's OK; restore with `git show aac55d87:<path>`): `back-cloud.png`, `back-cloud-gold.png` (rejected band), `layers.png` (layered try), `sprites/`, `ceil72-*.webp`, `ceil72.json`.
  - Since 2026-10-28 genesis-ceiling.js draws every cloud in code; its inlined `POOL` came from `ceil72.json` (the chosen "layers72" ceiling as trimmed sprites).
- `tools/scrollperf.py`: `py -3 tools/scrollperf.py <page> [--bar] [--runs N]`, headed Chromium 1440x900 DPR 1 in real time, wheel 120 px / 16 ms to the bottom and back; injected probe rAF loop (frame intervals), per-callback ms of the toy's rAF (stack in `pacer.js`/`js/pages/`),
- `tools/scrollperf.py`: layout reads inside toy frames (+ sites in an extra attribution run), longtask / long-animation-frame / layout-shift, CDP Layout/RecalcStyle/Script deltas; median of runs to `snapshots/perf/<page>-<stamp>.json`; `--bar` prints D37 PASS/FAIL, exits 1 on a FAIL
- `tools/cleanup.py`: `py -3 tools/cleanup.py [--dry-run] [--idle-hours 24] [--keep B] [--quiet]`; candidates are local `claude/*`, `worktree-*`, `plan-*` branches or any branch whose worktree is under `.claude/worktrees/`;
- `tools/cleanup.py`: one goes only when its work is on `main` (ancestor, `merge-tree` result equals main's tree, or a `Squashed from <b>:` commit newer than all its own commits), its worktree has no uncommitted or untracked files, `origin/<b>` has nothing extra,
- `tools/cleanup.py`: and nothing touched it for 24 h (tip time, worktree `index`/`HEAD` mtime); `git worktree remove` without `--force`, then `branch -D`; also removes empty unregistered folders in `.claude/worktrees/`; never touches origin;
- `tools/cleanup.py`: run by `session-start.py` (startup only) and at the end of `try.py --commit`
- `tools/try.py`: `py -3 tools/try.py` lists session branches; `py -3 tools/try.py <branch> [--path /url] [--port N]` checks it out detached into `../Portfolio-try` and launches it through `try_project.launch` (Enter stops, `commit` lands);
- `tools/try.py`: `py -3 tools/try.py main` serves this checkout; `--commit` calls `try_commit.land`
- `tools/try_project.py`: `setup` installs the `cachebust` merge driver (git config + `.git/info/attributes`, shared by all worktrees), `add_arguments` adds `--port`/`--path`, `launch` runs `serve.py` on a free port from 8766,
- `tools/try_project.py`: `before_commit` runs `bump.py` on the combined tree in `../Portfolio-try`
- `tools/try_commit.py`: squash via `git merge-tree`/`commit-tree` without touching the main checkout's files, refuses when the owner's uncommitted edits touch files the branch changes,
- `tools/try_commit.py`: runs `try_project.before_commit` (folded into the commit) and `verify` on the combined tree in `../Portfolio-try`, then `git merge --ff-only`, merges main back into the session branch, runs `cleanup.py`; never pushes
- `tools/autoplan.py`: `py -3 tools/autoplan.py [plan] [--budget USD] [--max-sessions N] [--line 160000] [--kill 185000] [--dry-run] [--here] [--force]`. From the main checkout it makes/reuses worktree `.claude/worktrees/plan-<name>` (branch `claude/plan-<name>`,
- `tools/autoplan.py`: writes its HERE) and re-runs itself there. One headless `claude -p` session per phase, prompt = header + `phase_brief()` (the plan's `.state.md`, the next runnable phase by Progress `Needs`, cited D's, Carry forward, saved specs);
- `tools/autoplan.py`: strips API billing env vars and stops on a usage limit (exit 3); never starts while questions wait or a blocker stands (exit 4, prints the answer route); stops on plan done, 3 partials, no progress, auth error or budget; logs and lock in `.claude/autoplan/`

### Load order

`index.html` head: `css/style.css`, `css/gate.css`, `css/beacon.css`,
`css/bridge.css`, then `js/lib/util.js`,
`js/site/xp.js`, `js/site/entry.js` (blocking, on purpose), then the inline
SW purge. Body tail, in this order:

`site/surge → bridge/lamp → depths/depths → depths/lore →
hud/instruments → hud/hud-models → hud/tiles-sys → hud/hud-c25 → lib/paint → world/art/* →
world/world → world/* → ship/voidship-art → ship/voidship-prow →
ship/voidship → lib/pacer → bridge/marks → bridge/bridge-sites →
bridge/bridge-log → bridge/bridge-voice → bridge/{bridge, bridge-notes,
bridge-input, bridge-motifs, bridge-marks, bridge-poi, bridge-panel, bridge-depths,
bridge-env, bridge-readout, bridge-loop} → anomalies/{anomalies, anom-kit,
anom-forms, anom-foot, anom-warp, anom-blocks, anom-static, anom-smoke, anom-weather, anom-motes, anom-bugs,
anom-blast, anom-hull, anom-time, anom-copy, anom-leaks, anom-glass} →
genesis/* → site/lazy-video →
site/embed → shared/heavylight-sprites → site/shapes → site/barwear → site/redlines →
site/intro`.

Index loads no toys and no `play.js`: the Work rows preview on hover (`work-preview.js`). `work-preview.js` loads
after `embed` and `shared/heavylight-sprites`, then `redlines`, then `intro.js`. `genesis/*` and `world/*` keep the order in `index.html` (grep
`<script`); the constraints below still hold.

Nothing uses `defer`/`async`. `intro.js` must stay last: it dispatches
`site:preload` synchronously at top level. Order constraints inside a
folder: core before parts (`world.js`, `depths.js`, `bridge.js`,
`instruments.js`, kits before places, `voidship-art` before `voidship-prow` before `voidship-hull` before `voidship`
(the prow extends `VoidshipArt` at parse time)); `bridge-sites` before
`bridge-voice`; `bridge-env` after `bridge-depths` and before
`bridge-readout`; `genesis-flesh` before
`genesis-rex` (it destructures `fleshPath` at parse time);
`genesis-figures`/`genesis-titans` before `genesis-rex`, `genesis-depths`
and `genesis-saga` (used at call time, kept before for clarity);
`genesis-hosts` after `genesis-figures` (destructures `fillPoly quad
withTilt` at parse time) and before `genesis-armies`/`genesis-ritual`;
`genesis-seraphin` and `genesis-malgrur` right after `genesis-hosts`
(they read `GenHosts` at parse time; malgrur captures the old
`drawDevil` before replacing it); `genesis-vorgath` after `genesis-hosts`
(it pushes onto `GenHosts.ABOM` at parse time);
`genesis-landmarks` right before `genesis-mainland`, with `genesis-hill`
right after `genesis-landmarks` (reads `LandKit` and `GenPaint` at parse time);
`genesis-mainland` and `genesis-armies` before `genesis-saga-state`/
`genesis-saga`; `genesis-saga-state` before `genesis-saga`;
`genesis-gods` after `genesis-figures` (destructures `fillPoly shadedPoly
quad withTilt` at parse time);
`genesis-titanbodies` directly before `genesis-rocktitans` (no dependencies);
`genesis-rocktitans` right after `genesis-oldkin` (needs `GenOld`, `GenMatter`);
`genesis-oldkin` right after `genesis-oldones` (registers into
`GenOld.PAINT` at parse time). Never bake `G.W`/`G.H` into data at load:
they are 0 until the cutscene sizes its canvas; store fractions and
multiply at draw time. `Util.clamp` has no default bounds: always pass
`0, 1`. Scripts carry `?v=N` cache-busters; bump them with
`py -3 tools/bump.py`.

Game pages (`projects/*.html`) load: `lib/util, site/xp, site/surge, [lib/pacer if pages/play], site/lazy-video, pages/play`, the page's toy files, then `site/banner, site/torn, site/shapes, site/barwear, site/redlines, site/back`; grep `<script` for exact order.

- Game page toy files, voidscape: `forge/{forge-guns, forge-missions, forge}` then `pages/{voidscape-bench, voidscape-mapgen}`.
- Game page extras: Conclusus adds `site/embed`, then `bridge/lamp` before its toy; HeavyLight adds `site/embed` only (no toy, and no `pages/play`).

### Where things live

| Concept | Go to |
|---|---|
| Rex kingdoms | `js/world/rex.js` `drawRexPlaces` + `world.js` `REX_PLACES`; art in `js/world/art/{firstlight,crimson,bonespire,titans,valkhar,law}.js` |
| Mainland factions | `js/world/city.js` `drawLandPlace`; art in `js/world/art/{shattered,libertech,dawn,accord,gore}.js` |
| Style references | Bone Spire `js/world/art/bonespire.js`, Titans cave `js/world/art/titans.js` |
| `litShade` | One copy, `js/lib/paint.js` |
| Camera / pan / projection | `js/bridge/bridge.js` `B.camX`, `wx()`, `markScreen`; input in `js/bridge/bridge-input.js` |
| Ship motion and feel | `js/ship/voidship.js` `BASE` + `step` + `setThrusting`; glue `bridge-input.js` `beginBurn`/`endBurn`/`retargetFromPointer`, `bridge-loop.js` `step`/`atRest` |
| Ship art and fumes | `js/ship/voidship-art.js` (the hull painter) and `js/ship/voidship-prow.js` (the red shard and the jaws that grip it); particle schema where `voidship.js` spawns them (`fumeAcc +=`) |
| Sector Zero storm (archived) | `archive/gamedev/js/gamedev/storm.js` |
| VoidScape bench / console / floor plan | `js/forge/forge.js` (+ `forge-guns.js`, `forge-missions.js`); driven by `js/pages/voidscape-bench.js` |
| Game-themed backdrops (archived) | `archive/gamedev/js/gamedev/zones.js`, `archive/gamedev/js/bridge/planet.js` |
| Game Dev background (archived) | `archive/gamedev/js/gdworld/` |
| Landmarks / beacons | `js/bridge/marks.js` `MARKS`; gated extras `js/depths/*` |
| Depth node spawn / reveal / fly-in | `js/bridge/bridge-depths.js`; timing consts `FLY_*` in `bridge.js` |
| Notes and hints | `js/bridge/bridge-notes.js` |
| View persistence, iris FX, archive (lore, cutscenes) | `js/bridge/bridge-panel.js` |
| Environment model / place readings | `js/bridge/bridge-env.js` (`B.env`, `B.stepEnv`) |
| Readout text | `js/bridge/bridge-voice.js` `ZONES`; site lines in `js/bridge/bridge-sites.js` `lines()`; glue and hull damage in `bridge-readout.js` |
| HUD | `js/hud/hud-c25.js`, models `hud-models.js`, sys model `tiles-sys.js`; clock and alarms `instruments.js` |
| Main rAF loop | `js/lib/pacer.js` (`frame`), created in `bridge-loop.js` as `B.pacer`; other loops in `intro.js`, `surge.js`, `xp.js` |
| Storage keys | `js/lib/util.js` `KEYS` (never type a key literal); exception: `bgTune2` (`js/site/creep.js`, only with `?bg=1`) |
| Entry gate | decision `js/site/entry.js`, UI `js/site/intro.js`, CSS `css/gate.css` + `css/bridge.css` boot terminal, bridge defers in `bridge.js` `readyBridge` |
| Cutscene | `js/genesis/` (see table) |
| Plan phase state (one phase per session) | `.claude/plans/<name>.state.md`, committed, exists only while that plan runs |
| Saved phase specs | `.claude/plans/<name>.spec-<phase>-<k>.md`: a design-only session's finished implementer specs, listed in the next session's phase brief, deleted in the commit that lands them |
| Shared workflow (synced with the owner's other projects) | master repo `C:/Users/Traff/Desktop/sebas/claude-workflow` (`files/` mirrors the project root, `sync.py status\|push\|pull <project>`) |
| Plan runner logs | `.claude/autoplan/<plan>/<timestamp>/` (gitignored): one stream-json `.jsonl` per headless session |
| Eldritch lore (tiers 1–3, old ones, why they dress, where clothes come from) | `.claude/lore/eldritch.md`; art rules `.claude/rules/art-style.md` "Eldritch"; plan genesis-eldritch.md; new beats after `womb` genesis-eldritch-beats.md (archived, `portfolio-archive/2026-11-18-review/`) |
| Cutscene review | `py -3 tools/gframes.py <run> [beats]` (frame sheets per beat); `py -3 tools/jscheck.py <files> --eval "<js>" --shot out.png` (headless load + draw check; there is no node) |
| Reduced motion | `Util.reduced()`; read in `bridge.js` top, `genesis-state.js`, `intro.js`, `lazy-video.js`; global collapse in `css/style.css` |
| Levels, ranks, rank card | `js/site/xp.js` `RANKS`/`rankOf`/`ceremony`/`onRankUp`; burst and card `js/site/surge.js`; styles `css/beacon.css`; freeze listener `bridge.js` (`xp:freeze`); future boons: Roadmap at the end of this file |
| Dev URL params | `?reset=1` in `xp.js`; `?genesis=1`, `?gbeat=<name>` and `?gscene=<id>` in `genesis-state.js` |
| Case-page toys (the Conclusus stage toy, the VoidScape map and bench) | `js/pages/<page>.js` |

- Environment model / place readings: one entry per place in `js/bridge/bridge-sites.js` (`SITES`, `GD_SITES`, gated by the depth node in `gate`); alarms in `js/hud/instruments.js` `tickAlarms`/`arbitrate`; the four Game Dev sites' physics and their `lines()` live in `bridge-sites.js` `GD_SITES`
- Cutscene: cast painters `genesis-figures.js` + `genesis-titans.js`, the five gods `genesis-gods.js`, Obrokxus's later forms `genesis-obrok.js`; the old ones `genesis-oldones.js`;
- Cutscene: the birth waves `genesis-elements.js` (wave one + permanent residue), `genesis-matter.js` (matter, swarm call, storms); the Primordisentia `genesis-flesh.js`; the mainland/spires/city `genesis-mainland.js`;
- Cutscene: the war `genesis-armies.js`, the war's figures `genesis-hosts.js`; the warlock births and the Hound's ritual `genesis-ritual.js`; the depths `genesis-depths.js`; captions `genesis-state.js` `BEATS`;
- Cutscene: zoom/captions `genesis.js` + `css/bridge.css` genesis block
- Plan phase state (one phase per session): first line `Status: phase-done\|partial\|questions\|blocked\|plan-done` (read by `tools/autoplan.py` and `session-start.py`); `## Questions` holds deferred phase questions, answered with `go` in the app; format in `.claude/skills/plan/SKILL.md`;
- Plan phase state (one phase per session): headless sessions follow `.claude/skills/plan/unattended.md`
- Shared workflow (synced with the owner's other projects): synced paths and hashes in `.claude/workflow.lock`; the shared rules are `.claude/rules/workflow.md`; `session-start.py` `workflow_sync_lines` prints `WORKFLOW SYNC:` on drift;
- Shared workflow (synced with the owner's other projects): the project's half (never synced) is `.claude/project/`: `modes/<mode>.md` (printed after the shared mode file), `playbook.md`, `implementer.md`, `reviewer.md`,
- `.claude/project/cutscene.md`: rules for a cutscene round (scene ledger, rough pass first, pictures in the real scene, `tools/cshot.py`, landing per approved beat); project-only. `sub-chat.md`, `verify.md` and `coordinator.md` point to it.
- Cutscene ledgers: `.claude/cutscene/<scene>.md` (`rex.md`, `valkhar.md`). `cutscene/cloak-wave-howto.md`: how to draw a waving warlock cloak (from Cadmus).
- `.claude/rules/game-pages.md`: shared game-page rules (generator, components, tokens, red, diagrams, stage toys); `.claude/rules/game-pages/<slug>.md` (four: sector-zero, voidscape, conclusus, heavylight): each page's figures, red details, kept-off copy, stage, owner quotes
- `.claude/project/cadmus-method.md`: how Cadmus was drawn (style points, method, what the owner rejected), for the Mordrial and Velindra chats; project-only
- `.claude/project/game-page-guide.md`: guide lines from Sector Zero for the VoidScape, HeavyLight and Conclusus pages (order, words, figures, how to work through a page); project-only
- `.claude/project/gp-spec.md`: the spec template the game-page chats copy (worktree line, Read first, fixed Acceptance, fault checklist); project-only
- `.claude/project/verify.md`: the portfolio's Verify steps (sketch round, flows, snap.py landing capture, toyshot, workcut, ffshot); project-only, never in workflow.lock. `CLAUDE.md` Verify points to it.
  `coordinator.md` (the coordinator window's procedure; it keeps no state, the board does), `sub-chat.md` (rules for a chat the coordinator started; its first line goes to the board),
- `coordinator.md`'s reasons and long cases (clearing, landing, usage) live in the project `playbook.md` "Coordinator: ..." sections.
- Shared workflow (synced with the owner's other projects): optional `settings.json` (merged into `.claude/settings.json` by `sync.py push`) and `file-guard.json`, plus `tools/try_project.py`; hooks: `git-guard.py`, `file-guard.py`, `context-watch.py`, `stop-guard.py`, `session-start.py`
- `.claude/hooks/board-hook.py`: UserPromptSubmit and Stop hook; loads the checkout's `tools/board.py` and calls `record(event)` (prompt = working, turn end = first line); silent, always exits 0
- `.claude/project/settings.json`: project hook fragment (board-hook on UserPromptSubmit and Stop) that `sync.py push` appends to `.claude/settings.json`
- `.claude/hooks/hooks_test.py`: `py -3 .claude/hooks/hooks_test.py [-k name]` runs the hook cases (blocking hooks, then prompt and session hooks)
- Case-page toys (the Conclusus stage toy, the VoidScape map and bench): shared layer `js/pages/play.js`; stages show at 390, touch acts on `pointerup`;
- Case-page toys (the Conclusus stage toy, the VoidScape map and bench): give no XP. Conclusus: the stage's teleport toy, a green copy of the man on the nearest ledge, a click teleports him into it
- Conclusus toy: resize only rescales (the man's spot, facing, marker and teleport count survive)

### Storage keys

All keys are in `js/lib/util.js` `Util.KEYS`: PROFILE `arcanis.profile.v1`
(xp.js; `{name, ref, level, claimed, seen, readOrder}`, `readOrder` = beacon ids in read order, absent on old profiles), HINTS `arcanis.hints.v2` (bridge-notes.js), VIEW `arcanis.view.v1`
session (bridge-panel/entry), SECTOR `arcanis.sector.v1` (bridge-panel/entry),
GLIMPSE_SEEN `arcanis.glimpse.seen` (surge.js; set when the glimpse card shows, so the cutscene's card appears once), SW_CLEANUP (index.html head), HUD_WING `arcanis.hudwing.v1` (hud-c25.js; wing scale 1 / 1.25 / 1.5 / 1.75),
ENTERED `arcanis.entered.v1` (sessionStorage; intro.js `finish()` writes it when the gate is exited, the index.html head script then adds `html.gate-skip` on later loads in the tab).
SEEN `arcanis.seen.v1` (localStorage; intro.js `finish()` writes the exit time; a visit within 7 days, a reload, back/forward or a same-origin referrer skips the gate's 3 s read hold, never the warm steps).
`?reset=1` wipes every key with the PREFIX.

## Future work briefs

Ready-to-paste starting prompts for work not begun yet, in `.claude/briefs/`.

- `lite-mode.md`: automatic lite mode for visitors whose browser draws on the CPU.

## Roadmap: rank boons (not built yet)

Ranks are every 10 levels (`xp.js` `RANK_STEP`, names in `RANKS`). The
site gives about 52 levels today (41 beacons at 1 each, 2 path awards, 9
from the project pages) against `TOTAL = 100`, so the highest reachable
rank is Starwright (level 50). Plan: each rank unlocks a ship or HUD
system, announced on the rank card.

- Lamplighter (10): radar range up; beacons show on the radar tile from
  further away.
- Wayfinder (20): labels for unvisited beacons (the minimap is gone; the C25 span line ticks them).
- Voidrunner (30): ship cruise speed up (`voidship.js` `BASE`).
- Beaconwarden (40): signal tile resolves one more site line; hull
  regenerates faster.
- Starwright (50): fuel tank larger, burn boost stronger.
- Higher ranks, once the site has the levels: Farseer sees gated depth
  nodes before they are revealed; Arcanist (max rank) can teleport to any
  claimed beacon.

Rules when building it: a boon reads `XP.rankOf(XP.level).index` at call
time (never cache it at load), lives with the system it changes, and the
rank card gains one line naming the boon. Readings stay visual first (see
Instrument readings). Raise `TOTAL` when new levels are added.

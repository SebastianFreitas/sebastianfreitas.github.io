# GPR-3: JavaScript of the four game pages (read-only research)

Worktree: ecstatic-hellman-c7bbbd. All `?v=424`, no `defer`/`async` anywhere: every tag is a classic blocking script at the end of `<body>` (after `</main>`, after the switcher and footer), so none blocks first paint of the DOM above it, but all parse-block the tail.

## 1. Script lists side by side

Line counts: voidscape.html 247, conclusus.html 258, sector-zero.html 488, heavylight.html 204.

| # | VoidScape (229-245) | Conclusus (243-256) | Sector Zero (473-486) | HeavyLight (192-202) |
|---|---|---|---|---|
| 1 | lib/util | lib/util | lib/util | lib/util |
| 2 | site/xp | site/xp | site/xp | site/xp |
| 3 | site/surge | site/surge | site/surge | site/surge |
| 4 | lib/pacer | lib/pacer | lib/pacer | lib/pacer |
| 5 | (none) | site/embed | (none) | site/embed |
| 6 | site/lazy-video | site/lazy-video | site/lazy-video | site/lazy-video |
| 7 | pages/play | pages/play | pages/play | (none) |
| 8 | forge/forge-guns, forge-missions, forge | (none) | (none) | (none) |
| 9 | pages/voidscape-bench, voidscape-mapgen | pages/conclusus | pages/sector-zero-records, sector-zero | (none) |
| 10 | site/banner, shapes, barwear, redlines, back | same 5 | same 5 | same 5 |
| 11 | inline `Play.stage(#vs-bench-stage,"vs-bench")` | inline `Play.stage(figure.gp-stage,"conclusus")` | inline `Play.open(#main,"zero")` behind a >=900 px matchMedia | none |

- Identical on all four, same order: util, xp, surge, pacer, lazy-video, banner, shapes, barwear, redlines, back (10 tags). `embed.js` is on Conclusus and HeavyLight only (the two with `.embed-shell`; grep count 1 each, 0 on the others). So the "shared" block is 10 tags plus embed on two.
- Page-only: embed (2 pages), play.js (3 pages; HeavyLight has none), forge x3 + bench + mapgen (VoidScape), conclusus.js, sector-zero-records.js + sector-zero.js, and the three different inline boot scripts.
- CSS: `play.css` is linked on voidscape, conclusus, sector-zero (line 21) but not heavylight; consistent with play.js.
- Active on a game page vs idle:
  - `util.js` (69): used by play.js and all toys, forge-guns.
  - `xp.js` (385): builds the chip into `#xp-slot` (xp.js:163, 375-376), reads the profile; no award is made on game pages (`cc-read-xp` test expects none). Active chrome.
  - `surge.js` (497): listens for `xp:surge`/`xp:rankup`; idle until an XP event. On a game page it effectively never fires, because nothing awards there. Loaded but idle (only the chip-level listeners).
  - `pacer.js` (195): only used by play.js; idle on HeavyLight.
  - `lazy-video.js` (140): active (`video[data-lazy]`: 5 on conclusus/sector-zero/voidscape, 1 on heavylight, lazy-video.js:25).
  - `embed.js` (30): delegated click on `.embed-play`; active on two pages.
  - `banner.js` (237): active (`[data-banner]` scan on DOMContentLoaded, banner.js:233: topbar tabs, back links, switcher, footer).
  - `shapes.js` (1918, the biggest file on the page): active (`[data-wear]` scan, shapes.js:1909-1911). Cost is high but it is real work.
  - `barwear.js` (163): only at >=1200 px fine pointer (barwear.js:7); idle below.
  - `redlines.js` (292): active, `[data-redlines]` is the `main.case` (redlines.js:275).
  - `back.js` (31): active (`a.back, a.gp-up`).
  - Strictly dead on a page: pacer.js + surge.js's reason to exist are the two borderline ones; nothing is 100% dead on all four.
- MAP.md:715-717 documents the same list; it says `embed` is not in the shared set, which matches.

## 2. play.js (634 lines) public API and dead code

`window.Play = { register, start, open, close, mount, handle, painted, stage, current(getter), sprite, blit, glow, award, MIN_W }` (play.js:633).

Two engines in one file:
- Full-page toy engine: `register`(22), `open`(28), `close`(40), `mount`(50), `handle`(57), `build`(60-376): fixed `canvas.play`, view `V` with `main/band/blocks/vis/top/gutter/free/blockAt`, measure/frame, doc tiles (76-245), window pointer/scroll/resize/load listeners (311-373), ResizeObservers (359-369).
- Inline stage engine: `stage`(454-628): own size, IntersectionObserver gating, slow tick timer, canvas-local pointer.
- Helpers: `sprite`(379), `blit`(407), `glow`(420), `award`(449 no-op), `painted`(631).

Who uses what (evidence from grep of js/, projects/, tools/):
| piece | VoidScape bench | VoidScape map | Conclusus | Sector Zero | HeavyLight |
|---|---|---|---|---|---|
| `register` | yes (bench.js:82) | yes (mapgen.js:304) | yes (conclusus.js:179) | yes (sector-zero.js:574) | - |
| `stage` | inline script | mapgen.js:305 (self-boots) | inline script | - | - |
| `open` | - | - | - | inline script only | - |
| `mount` | - | - | - | sector-zero.js:544,552 | - |
| `handle` | - | - | - | sector-zero.js:577 (`thunder()`) | - |
| `sprite`/`blit` | - | - | conclusus.js:44,118,141,149 | - | - |
| `glow` | - | - | - | sector-zero.js:514,516,521,522,532 | - |
| `award` | - | - | conclusus.js:98 (guarded `P.award &&`) | sector-zero.js:353 (unguarded) | - |
| stage `status()` | - | mapgen.js:282 | - | - | - |

Dead or unused:
- `doc: true` / `drawDoc` / `docX0` / `.play-tiles` machinery (play.js:76-85, 164-171, 174-245, 280, 286 `scrollWake`, 297, 309, 337, glowDoc 34/418-445): no spec sets `doc` (git grep finds `doc: true` only in play.js). About 90 lines plus `css/play.css:3,8-10` and `tools/snap.py:354` (`.play-tiles` lookup, would just find nothing).
- `Play.close` (40-47), `Play.current` getter, `Play.painted` (631), `Play.start` alias, `Play.MIN_W`: never called outside play.js (grep). `close` is only invoked internally when switching toys; with one toy per page it can never run.
- Switching logic (`current`, `if (current && current !== name) close()`, `current !== name` checks in every listener 334, 342, 353, 363, 369) is meaningless with one full-page toy per page; only sector-zero uses `open`.
- `spec.minW` (461), `spec.scroll` (338), `spec.release` for full-page, stage `pointerup/pointercancel` `release` (612-626): no toy defines `release`, `scroll` or `minW` (toys' spec keys: name, seed, tick, setup, step, draw, resize, atRest, press, move).
- `award`: a deliberate no-op (play.js:447-449, owner 2026-11-16 "Bridge only"). Not safe to just delete: sector-zero.js:353 calls it unguarded (TypeError if removed), conclusus.js:98 guards it, and `tools/nav-flows.test.py:1150-1161` wraps `Play.award` and asserts it was called once with `"play-conclusus"` (flow `cc-teleport`). Remove together with the test line and the two calls.
- `V.free`, `V.blockAt`, `V.vis` pooling: only the full-page engine; sector-zero uses `V.band`, `V.main`, `V.top`, `V.H`, `V.R`, `V.rnd`, `V.t`, `V.pointer`, `V.cursor`; nobody calls `V.free`/`V.blockAt` (grep in pages: none). `V.blocks`/`vis` are only used to feed those.
- HeavyLight has no toy now: loads no play.js (confirmed), has 0 canvases (nav-flows.test.py:1280).
- Stage `V` has `status()`, `el`, no `L/R/band`; full-page `V` has no `status`. Two incompatible V shapes under one spec contract.

Approx. live code: stage engine ~175 lines, full-page engine ~320 lines of which ~90 are tiles. Only sector-zero (582 lines) needs the full-page engine.

## 3. The toys

| file | lines | what it draws |
|---|---|---|
| pages/conclusus.js | 181 | 256x144 grid stage: 8 ledges from 5 pixel platform sprites, pixel man (sprite + flip), green ghost, burst particles, bracket marker |
| pages/sector-zero.js | 582 | full-page canvas in the free strip: 10 floating objects (terminal, chair, bucket, screwdriver, lantern, 4 crates, switch) drawn with `box()` rects, storm/thunder state machine, glow, DOM card (`aside.play-ui.record`) + hint `p.play-hint` |
| pages/sector-zero-records.js | 145 | data only: `ZeroRecords.RECORDS` text arrays (10 entries) |
| pages/voidscape-bench.js | 84 | thin adapter: scales and paints `Forge.bench` into the stage, 3 button rows + base picker, `bracket`, fires `voidbench:gun` |
| pages/voidscape-mapgen.js | 309 | two panels: plan (flat squares) and tilted side view of a `ForgeMissions.genPlan` level, offscreen cache, key strip, bracket, `status()` text |
| forge/forge.js | 238 | bench and console drawing (`tile`, `drawBench`, `drawPlanArea`...), `FONT` strings |
| forge/forge-guns.js | 137 | gun tables, own `rnd` |
| forge/forge-missions.js | 92 | `genPlan` |
| shared/heavylight-sprites.js | 34 | not loaded by any game page (index + bridge only) |

Duplicated logic across the toys (quotes and anchors):
- Corner bracket marker, three copies of the same loop:
  - conclusus.js:126-134 `function bracket(ctx, r) { const L = 3 * S, T = Math.max(1, Math.round(S / 2)); ... ctx.fillStyle = "#f1ecd8"; for (const [x, y, dx, dy] of [[l, t, 1, 1], [rr, t, -1, 1], [l, b, 1, -1], [rr, b, -1, -1]]) { ctx.fillRect(dx > 0 ? x : x - L, ...`
  - voidscape-bench.js:24-33 identical body with `L = 8, T = 2`
  - voidscape-mapgen.js:228-235 `sBracket(g, l, t, r, bt, L = 9)` identical body.
  Candidate: `Play.bracket(ctx, l, t, r, b, L, T)` (about 24 lines saved).
- "Look-first marker" state: `changed`/`teleports`/`!sBuilds` flags each toy keeps and reports as `marker` in `report()` (conclusus.js:121, bench.js:41/77, mapgen.js:272/298).
- Palette constants repeated as literals, not tokens: `"#f1ecd8"` (cream) in conclusus.js:129, bench.js:28, mapgen.js:27,215,230, forge.js:175; `"#c9c3ae"` in mapgen.js:223,269; `RED = "#6e1a1a"` mapgen.js:9. Each toy keeps its own palette (conclusus CPAL 14, sector-zero 11-14, mapgen RAMP 26-29). CSS tokens for the same colours live in css/game-pages.css (not read here).
- `report()` test hooks: every toy hand-builds client-space coordinates from `canvas.getBoundingClientRect()` and its own scale/offset: conclusus.js:158-177 (`client`), bench.js:67-80 (`at`, `pickAt`), mapgen.js:285-301 (`sClient`), sector-zero.js:562-572 (state only, no coords). Same pattern `r.left + (OX + x*S) * (r.width / V.W)`. Candidate `V.client(x, y)` on the stage V.
- Grid-fit layout: conclusus.js:39-44 (`S = floor(min(W/VW, H/VH)); OX = floor((W - VW*S)/2)`) vs bench.js:13-18 (`scale = min(W*.86/B.W, H*.8/B.H, 2.4); ox = round((W - B.W*scale)/2)`) vs mapgen `sGeo`. Same "centre a design box in the stage" idea; one `V.fit(w, h, opts)` would cover bench and conclusus.
- `V` kept in a module-level variable in each toy (`let V = null` conclusus.js:35, bench.js:11, `SV` mapgen.js:10): needed only for `report()`; play.js could expose `Play.handle(name).V` (stage returns V, but `handle()` returns toy.handle which exists only for full-page toys; stage V is not reachable by name).
- Canvas setup / DPR: only play.js does it (play.js:116-125 full-page, 495-506 stage: `Math.min(2, devicePixelRatio || 1)` twice, `canvas.width = Math.round(w * dpr)`, `setTransform(dpr...)`, `imageSmoothingEnabled = false`). The only bypass is mapgen.js:262-263 which makes an offscreen canvas and repeats `width = Math.round(v.W * v.dpr)` + `setTransform`. Tile code repeats the same lines again (play.js:217-223, 234-235). Within play.js itself the DPR/size block is written 3 times.
- Reduced motion: `U.reduced()` used in play.js:67, 475; mapgen reads `v.reduced` (252-256). Others not needed. One check per engine: fine. lazy-video.js:44 has its own `reduced` (matchMedia) not via Util (bypassed `Util.reduced`).
- easing/lerp/clamp/rnd: toys already use Util: `U.mix` (sector-zero.js:31, mapgen.js:33), `U.TAU`, `V.rnd` (mulberry from play.js). Bypassed: forge-guns.js:4 builds its own `Util.mulberry(Date.now()...)` (OK, deliberate: not seeded by V), `Math.PI * 2` in play.js:433 and sector-zero while `U.TAU` exists, `mixRgb` in sector-zero.js:30 wraps `U.mix` x3 (local helper, one use). Hex parsing in mapgen.js:33 (`parseInt(a.substr(i,2),16)`). No local clamp/lerp copies in page JS (checked: no `const clamp|lerp|ease`). Clamp is written longhand `Math.min(x, Math.max(...))` at conclusus.js:75, mapgen.js and sector-zero in places instead of `U.clamp` (not exhaustive).
- Text drawing: forge.js `tile()` (lines 33-35) positions text left/centre/right; mapgen.js:223,269-270 sets `g.font = "11px 'Space Mono'..."`; sector-zero.js:505 `'600 9px "IBM Plex Mono"'`. Three separate font strings, no shared text helper; forge.js has its own `FONT`/`FONT_S`.
- Hairline/box drawing: sector-zero `box()` (20-27, lit/shade split) is local and used only there; mapgen hairline (268) and forge `tile` are local. No shared helper exists to bypass.
- Sprite definitions: conclusus.js:16-24 six sprites inline (px strings; `flip()` helper 45-49 local). Sector-zero draws rects, no sprites. `Play.sprite` is used only by conclusus. `js/shared/heavylight-sprites.js` is for the homepage, not game pages.
- Pointer handling: full-page engine on window (311-331), stage on canvas (599-626); each toy supplies `press/move` with the contract "return false = no repaint" (move in conclusus:105,107, bench:56) while `move` in sector-zero returns undefined (repaint each move, fine because that engine ignores return except `press`). Inconsistent contract between the engines (play.js:324 `press` truthy => preventDefault; stage: `r !== false` wake, truthy preventDefault).
- Visibility/IO gating: only in play.js (stage: IO 582-587, visibilitychange 588; full-page: `alive: () => on && !document.hidden`, visibilitychange 371). No toy duplicates it. lazy-video.js has its own IO (121) for videos; independent.

## 4. Figure drawing: JS vs pure HTML/CSS

JS-drawn figures (all via `Play.stage` onto `figure.gp-stage > .gp-stage-box > canvas`):
- VoidScape: `#vs-bench-stage` (voidscape.html:170-172) and `#vs-map-stage` (181-183).
- Conclusus: one `figure.gp-stage` (138-140), no id (found by `document.querySelector("figure.gp-stage")`).
- Sector Zero: not a stage but the full-page `canvas.play` created by play.js (appended to `body`), plus DOM card and hint made in `setup()` (sector-zero.js:539-552).
- HeavyLight: none (0 canvases).

Pure HTML/CSS/inline SVG (no JS): all `figure.gp-dia` (VoidScape 4, Conclusus 5-6, Sector Zero 3, HeavyLight 1) and `figure.gp-figure` (Conclusus 2, Sector Zero 3 incl. `sz-room` lines 99-368 which is ~270 lines of markup, HeavyLight 2 with inline `svg.hl-svg`, `svg.gp-dia-ico`). They are in the HTML, styled in css/game-pages.css; no JS touches them (except shapes.js/banner.js scanning `data-wear`/`data-banner` attributes).

Init consistency: four different ways for the same job.
1. VoidScape bench: inline `<script>` by id (`getElementById("vs-bench-stage")`, voidscape.html:245).
2. VoidScape map: the toy file boots itself (mapgen.js:305) by id `vs-map-stage`; no inline.
3. Conclusus: inline `<script>` by `document.querySelector("figure.gp-stage")` + name string (conclusus.html:256).
4. Sector Zero: inline `<script>` with a matchMedia listener and `Play.open(#main,"zero")` (sector-zero.html:486).
There is no data attribute (`data-toy="vs-bench"`) linking a figure to a toy; the toy name is a string repeated in three places (spec name, inline script, MAP/test). Tools find stages by `figure.gp-stage` and ids `vs-bench-stage`/`vs-map-stage`.

## 5. Page boot, branching, data tables

- Boot order on every page: classic scripts execute in order at end of body: util, xp (waits DOMContentLoaded for `buildChip`, xp.js:375), surge, pacer, [embed], lazy-video, [play, toy files], banner/shapes/barwear/redlines (banner and shapes defer their apply to DOMContentLoaded if still loading; since scripts are at the end of body, `readyState` is `"loading"` and the handlers run at DOMContentLoaded), back, then the page's inline script, which runs before DOMContentLoaded: stage/open is called while layout may not be settled (play.js re-measures on `load`, ResizeObserver; stage has own ResizeObserver, `refit`).
- Inline scripts: voidscape.html:245, conclusus.html:256, sector-zero.html:486; none on heavylight.
- Per-page branching inside shared files: none by page name (`grep page === ` found none). Shared files branch on DOM: banner `[data-banner]`, shapes `[data-wear]`, redlines `[data-redlines]`, back `a.back, a.gp-up`. Id-keyed lookups: mapgen.js:305 `#vs-map-stage`; inline `#vs-bench-stage`; sector-zero.js:77 `main.case > .gp-head` (layout assumption in toy). play.js hard-codes `.topbar`, `main.case`, `.gp-stage-box`, `.gp-stage-status`, `.case` (play.js:62-63, 478-479).
- Per-game data tables in JS: toy names/seeds in `register` (conclusus seed 17, zero 29, vs-bench 9, vs-map 29); `ZeroRecords.RECORDS` (data, only JS, correct place); `LEDGES`, `DEFS` sprites (conclusus); Forge tables. Game titles and the switcher: lived only in HTML (3 `a.gp-sw-item` per page x4 = 12 near-identical blocks with `data-banner-seed="sw-sz|sw-vs|sw-cn|sw-hl"`, `data-title`, `data-banner-tilt`, e.g. heavylight.html:174-177), plus the `next`/`gp-up` nav (170). Also duplicated in `index.html`'s Work rows and `js/site/xp-games.js` (29 lines, not read in depth; possibly a title list). Banner outlines table in banner.js:81 keyed by `data-title="n"` (1-based index of outline, not game). So: a game title/short code/colour/seed table does not exist in JS; it is replicated as markup 4 times. `js/shared/` holds only heavylight-sprites (unrelated to this).

## 6. Performance and robustness

- Blocking: 17 (VoidScape), 14 (Conclusus), 14 (Sector Zero), 11 (HeavyLight) sync scripts, but all at the end of body; shapes.js (1918 lines) and surge.js (497) parse for everyone. No `defer`; moving to `defer` would be safe only if the inline boot scripts are folded into the loaded files first (inline scripts run before deferred ones).
- Under 900 px: all scripts still download and execute. `Play.stage` bails but registers a `matchMedia` change listener (play.js:462-472) and retains the closure; stages are `display:none` at <900 px (nav-flows.test.py:1523). `Play.open` returns null under 900 px; sector-zero's inline script keeps a `mq` change listener forever until it fires. play.js full-page `build()` creates canvas and window listeners only after open. The toy `setup()` of sector-zero builds DOM only when built, so fine. Forge files (467 lines) + bench + mapgen (309) are parsed and executed on phones for nothing: `voidscape-bench.js:62` adds a document listener at load time; `mapgen.js` runs `P.register` + `P.stage` at load (no-op under 900).
- Off-screen: stage engine gates by IntersectionObserver (play.js:582) and `visibilitychange`, ticks at 250 ms at rest. Initial `paint(0)` runs once at construction even off-screen (play.js:555-556). Full-page engine has no off-screen concept (one canvas, fixed); gated only by `on`/`document.hidden`; scroll listener cost per scroll (passive, cheap).
- Listeners never removed: full-page engine: window `pointermove/down/up/cancel/scroll/resize/load` + 2 ResizeObservers + visibility listener (play.js:311-373) live forever; stage: `addEventListener("resize", refit)` (564), ResizeObserver, IO, document `visibilitychange` (588), never disconnected; `mq` listener in `stage()` removed once fired. Pages are single-toy so this leaks nothing in practice (page lifetime).
- Layout reads in rAF: `frame()` calls `frameBox()` every frame (play.js:271, getBoundingClientRect on rootEl; for `main.case` root returns constants, no read, so Sector Zero pays nothing). `measure()` reads layout but only on resize/load/RO. Stage: `paint` does no layout reads; `local(e)` does `getBoundingClientRect` per pointer event (play.js:594). sector-zero `place()` reads `.gp-head` rect (sector-zero.js:77-78) but only in setup/resize. mapgen `report()` not hot. Verdict: clean (MAP states the same, MAP.md:537).
- Null guards: `Play.stage(null)` returns null (play.js:455); inline calls pass a possibly absent element safely. `Play.open(null)` returns null. sector-zero.js:352 `hint.style.bottom` assumes `hint` exists (set in setup, fine). sector-zero.js:353 unguarded `P.award`. conclusus.js:98 guarded. `topbar` null guarded (play.js:139). `mainEl` null returns null build => `toy.handle` null, then `toy.resume` is called later on a null handle? `open` at play.js:35 returns `toy.handle = null`, next `open` will call `build` again (OK). `Play.close` handles null handle. mapgen guards `ForgeMissions`. `voidscape-bench.js` early-return object if Forge missing but then `P.register` is skipped: fine. `window.VoidBench` missing `report` in the early branch: tools call `VoidBench.report()` would TypeError if Forge failed to load.
- Console error paths: `console.warn` in `Play.sprite` on bad px length (play.js:384); sector-zero script and the other toys have no try/catch; nav-flows/toyshot treat any console error as failure. Load-order failure modes: toy files silently `return` if `Util`/`Play` missing (conclusus.js:8, sector-zero.js:9), so a mistyped path yields a toy-less page with no error (but tools would flag missing report).
- `Play.stage` same-element guard uses WeakMap with `null` marker; calling it twice is safe.
- Stage `still` is declared (line 566) after `wakeUp` references it (538): works because wakeUp only runs later (TDZ trap if `wakeup` ever ran before line 566; `spec.setup` at 555 calling `V.wake()` would throw a ReferenceError). Worth fixing in a refactor.

## 7. Proposed target

Idea: one shared game-page boot with declarative registration. Everything vanilla, one IIFE, one global.

`window.GamePage` (new file `js/pages/game-page.js`, loaded after play.js and the toy files, replaces all four inline scripts and mapgen's self-boot):
- On `DOMContentLoaded` (or immediately if scripts are last) scan `[data-toy]` elements: `figure.gp-stage[data-toy="vs-bench"]` or `main.case[data-toy="zero" data-toy-mode="page"]`. For `mode=stage` call `Play.stage(el, name)`; for `page` call `Play.open(main, name)` with the one `>= 900 px` matchMedia wait (the logic now in sector-zero's inline script goes here once).
- Skip all of it with one matchMedia check at the top so phones never build anything; ideally also skip loading: a loader could `document.write`-free append `<script>` tags only if `matchMedia("(min-width: 900px)")` (still plain vanilla; but order must be kept with `async=false`).
- Toys register declaratively: `Play.register({ name, seed, tick, setup, step, draw, resize, atRest, press, move, report })`: `report` added to the spec and `Play.report(name)` returns `spec.report(V)`; then `window.PlayConclusus`, `VoidBench`, `VoidMapgen`, `PlayZero` globals become thin or disappear. Tools use `PlayConclusus.report()`, `VoidMapgen.report()`, `VoidBench.report()`, `PlayZero.report/thunder`; keep those names as aliases (or update the three Python tools in the same change).
- Per-game data: one `window.Games` table (or JSON in a shared file under `js/shared/games.js`) `{id, short, title, bannerSeed, bannerTitle, tilt, href}` used to generate the 12 switcher blocks, the `next` link and `gp-up`; this removes the repeated markup in four HTML files (3 x ~1 line each page, estimated 40-60 lines of HTML) but would make nav depend on JS: risk for no-JS and SEO; the owner's call. Lower-risk option: keep the markup, only dedupe the JS.

Helpers moving:
- `Play.bracket(ctx, l, t, r, b, {L, T, color})` from conclusus/bench/mapgen (about 30 lines saved, 3 copies to 1).
- `Play.fit(V, w, h, opts)` (design box centred, integer or fractional scale) used by conclusus and bench; `V.client(x, y)` for tests (about 20 lines saved).
- DPR/size block in play.js into one `fitCanvas(canvas, ctx, w, h)` used by full-page, stage, tiles, mapgen offscreen (about 15 lines).
- Palette tokens: `Play.INK = { cream: "#f1ecd8", dim: "#c9c3ae", red: ... }` or read from CSS variables once (one source for cream, red, ramp); mapgen RAMP and conclusus CPAL stay local data.
- `U.TAU` replaces `Math.PI * 2` (trivial); `U.reduced` in lazy-video.

Delete / merge:
- Delete from play.js: the `doc` tiles engine (~90 lines + css/play.css lines 3,8-10 + snap.py's `.play-tiles` read), `close`, `current`, `painted`, `start` alias, `MIN_W` export, the `current !== name` guards, `V.free/blockAt` and the pooled `vis` if no toy needs them (check sector-zero uses `V.vis`: it does not per grep; blocks only feed `free/blockAt`), `award` (plus conclusus.js:98, sector-zero.js:353 and the nav-flows.test.py:1150-1161 `cc-teleport` award assertion). Estimated total: 150-190 lines of 634.
- Merge: `sector-zero-records.js` (145 lines, data only) could stay separate (it is data) or move into sector-zero.js; low value. `voidscape-bench.js` + `voidscape-mapgen.js` could merge into one `voidscape-stages.js` (393 lines); the shared `bracket`/`report` helpers shrink them by ~35 lines.
- Split instead of merge: play.js into `play-stage.js` (stage engine + sprite/blit) and `play-page.js` (the full-page engine used only by Sector Zero), so Conclusus/VoidScape stop loading ~320 lines they never run (or fold the page engine into sector-zero.js, since it is the only client; ~320 lines moved, not saved).
- `embed.js` (30 lines) could be merged into lazy-video.js or a `game-boot` file; it is loaded on 2 of 4 pages only because of markup.
- Could shared site scripts be dropped from game pages? `pacer.js` is idle on HeavyLight; `surge.js` only reacts to XP events that never come on game pages; but they are part of site chrome (xp chip) so they stay for consistent top bar behaviour. Not recommended to touch in this pass.

Estimated line savings (rough): play.js -150 to -190, three bracket copies -30, report/layout helpers -20, inline scripts -3 lines of HTML x3 (replaced with `data-toy` attributes), GamePage +40 to +60. Net about -150 to -200 JS lines (about 3-4 % of the 4.5k lines in these pages' own JS; shapes.js dominates the bytes and is out of scope).

Risks:
- Load order: play.js before toys (toys read `window.Play` at IIFE top and return silently if absent); `ZeroRecords` before sector-zero; Forge before bench/mapgen; `GamePage` after all toys, before or after banner/shapes? It must run after DOM present; being last keeps the current order.
- Tools relying on current names: `tools/toyshot.py:34` `window.PlayConclusus.report()` + targets/`bursts`/`ghost`; `nav-flows.test.py:1032` `PlayConclusus.report`, `:1150` `Play.award` spy, `:1189,1276` `figure.gp-stage canvas`, `canvas.play` count 0 on Conclusus, `:1280` heavylight has 0 canvases, `:1429-1523` `VoidMapgen.report()` fields (`builds`, `cells`, `done`, `draws`, `rooms`, `side`, `panels`, `targets.generate`), `VoidBench.report()` (`gun`, `parts`, `marker`, `targets`), ids `vs-bench-stage`, `vs-map-stage`, two `figure.gp-stage` hidden at 390 px; `tools/snap.py:349,354,666` (`figure.gp-stage canvas` || `canvas.play`, `.play-tiles`, stage rect); `tools/scrollperf.py:53,170` (stack frames contain `/js/pages/` or `pacer.js`, so file moves out of `js/pages/` change its toy detection); `tools/jscheck.py` loads util/paint/genesis only (no game-page globals); `tools/pagecheck.py` takes `projects/<name>.html` (game-page branch at line 106); `tools/bump.py` rewrites the `?v=` params (new tags must follow the same `?v=NNN` pattern). No tool loads `Play.open`/`GamePage`.
- `PlayZero.thunder()` is a test/debug hook (uses `Play.handle("zero")`); do not remove `handle`.
- Moving to `defer` changes inline-script timing; the stage/IO code expects layout ready (stage `size()` falls back at play.js:554 when box is 0).
- MAP.md rows 520-545 and 715-717 describe play.js and the script list; they need updating with the change (project rule).
- The stage's TDZ ordering (`still` const used by `wakeUp`) should be fixed when the file is rewritten.
- HeavyLight must stay script-free of play.js (nav-flows asserts no canvas): if `GamePage` becomes a shared tag on all four pages it must no-op when there is nothing marked `data-toy`.

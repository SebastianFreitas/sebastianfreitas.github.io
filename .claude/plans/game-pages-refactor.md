# game-pages-refactor

Stage: done (closed 2026-12-05)
Started: 2026-12-04
Procedure: `.claude/skills/plan/interview.md` (the interview), then `run.md` (state in `.claude/plans/<name>.state.md` while running).
Path: light (D5)
Size: at most 29 KB (20 + 3 per phase past 6), each phase at most 2.5 KB (interview.md "Plan size")
Interview: A done · C done · 5 asked
Questions: ask   <- or auto: phase questions never defer, the recommended option is taken (run.md "Phase questions")

## Brief (owner's words, verbatim)

Owner, 2026-12-04, to the game-pages coordinator: "start a new fable chat high with the goal of writing one prompt for each of our page subchats and apply the changes. The goal: refactor research. I don't like how I have 4 repeating things. And make a plan, not build first. There's a lot you can do here so make sure the fable subchat knows it can go out of bounds to make it as professional as possible. Responsive. No repeated code. Everything."

Coordinator's task for this plan (not the owner's words): research the four game pages (`projects/*.html`), `css/game-pages.css`, the `play.js` toys and every JS/CSS they load; find every repeat (markup, CSS, JS, figure code, layout, nav, loading, media, and the four sub-chats' own specs and rules). Full licence to go big (shared templates or a data-driven builder, shared components, one stylesheet system, responsive phone to wide desktop, accessibility, performance, cleaner figure code) inside `CLAUDE.md`'s hard limits, keeping each page's approved look. Phases: the shared layer first, then one phase per page migrating onto it. Output: one go prompt per page sub-chat (four) plus one for the shared-layer builder, saved in the plan. The phases are run by those chats from the prompts, not by `autoplan.py`.

## Pass test (what "done" means; judged by the owner on sheets, D5, and by the commands)

- Owner's pick (D3): "One system, you judge sheets": figures and copy stay as approved.
- Judged on: per page one sheet, before (`main` 9ae036c6) beside after, at 390x844, 768, 1440x900 and 1920 (D14), for his verdict (`NEEDS VERDICT:`). And all of these exit 0 on the landing branch:
  - `py -3 tools/gpbuild.py --check` (the four pages and the homepage rows match their sources, D1).
  - `py -3 tools/pagecheck.py projects/<p>.html` and `... --phone`: scroll, hidden, clipped, bare all 0.
  - `py -3 tools/nav-flows.test.py game-page-loads game-page-roundtrip links shell cc-teleport cc-idle cc-read-xp cc-scroll-pays-nothing vs-map-generate vs-bench vs-idle` (the toy flows also at 390 once phase 3 lands).
  - `py -3 tools/toyshot.py voidscape` and `conclusus`, desktop and `--phone` (D14).
  - `py -3 tools/snap.py capture <run> --only page` then `compare`: a pure-move step (CSS split, nesting, generator's first run) shows every `page-*` scene `same`; later steps differ only where their phase says.
  - `grep -c "page-case:not(.page-404) main.case" css/game-pages*.css`: per sheet 1 + the kept-outside rules its top comment lists (516 lines today).

## Scope

- In: `projects/*.html` (generator output); new `tools/gpbuild.py`, `tools/gp/`; `index.html` Work rows only (`section#work`, 329-440); `css/game-pages.css`, four new `css/game-pages-<slug>.css`, `css/play.css` (deleted); `js/pages/*` (new `game-page.js`; `sector-zero.js`, `sector-zero-records.js` deleted); new `media/<slug>/og.jpg`; `.claude/rules/game-pages.md`, four page records, `.claude/project/gp-spec.md`, `verify.md`; `.claude/MAP.md` rows; in `tools/toyshot.py`, `snap.py`, `nav-flows.test.py`, `scrollperf.py` only the lines the removed toy, the phone stages and two width flags touch.
- Out (stays exactly as is): `css/style.css`, `css/beacon.css`, the top bar and footer markup, `js/site/*`, `js/lib/*`, `js/forge/*`, `js/bridge/*`, the homepage outside the Work rows, existing media files, every figure's drawing and every sentence of copy. No new check tool.

## Current state (explored 2026-12-05; anchors drift, grep the names)

- Removed toy (Sector Zero's `zero`): `js/pages/sector-zero.js:574` registers, `projects/sector-zero.html:486` boots it; data in `sector-zero-records.js`. Only it uses: in `js/pages/play.js` `open/close/mount/handle/build` (28-58, 60-376), `glow` (416-445), `award` (449; `conclusus.js:98` calls it), `painted` (631), `[data-off]` (46, 296): about 382 of 634 lines; all of `css/play.css` (linked at line 21 of three pages). Tools tied to it: `snap.py:717` (`page-sector-zero-toy`), `:349,354` (`canvas.play`, `.play-tiles`), `scrollperf.py:170`, `nav-flows.test.py:1150-1161` (`Play.award` spy), `:1277-1278`.
- Kept stages (`Play.stage`, `play.js:454-628`, Pointer Events at 599-626): bench `#vs-bench-stage` (`voidscape.html:170`, inline boot `:245`), map `#vs-map-stage` (`:181`; `voidscape-mapgen.js:304-305` boots itself), Conclusus `figure.gp-stage` (`conclusus.html:138`, inline boot `:256`). Phone gates: `play.js:461-473` and `css/game-pages.css:590`; `nav-flows.test.py:1499-1523` (`vs-idle`) asserts "hidden at 390".
- Per-game facts are typed in each page (head 6-12, `gp-head`, end nav, switcher), in `index.html` rows (SZ 331, VS 356, CN 382, HL 410), `nav-flows.test.py:46-48`, `snap.py:698`. Different on purpose: banner seeds (row: `data-seed` 21-24, `data-title` 1-4; switcher: `sw-sz/vs/hl/cn`, `data-title` 1/3/4/6, tilt -3/2/-1.5/1), VoidScape picture (page `enemy.webp`, row `voidscapeFrontPage.webp`), Role ("Solo" / "Solo, everything"), blurbs. Row only (`index.html:331-435`): the clip (`login`, `missions`, `pieces`, `lamps.mp4`), `is-flip` (VS, HL), the ghost line (its own text) and the ghost rows after Status (VS Play; CN Year, Base, Music; HL Year, Time), HeavyLight's engine "Unity — WebGL" (page "Unity, WebGL"). Page only: Genre, Sector Zero's fifth opener row (Build). Openers and end navs differ in line breaks (`sector-zero.html:42-47`, `:451`, `voidscape.html:48`).
- `css/game-pages.css` (906 lines) page-only ranges: conclusus 132-230; heavylight 118-131, 231-299, 885-906; sector-zero 301-449; voidscape 640-780. Dead: `.gp-facts`, `.gp-nums` (797-808). Switcher 818-884 is scoped `.page-game .gp-switch`, not under the prefix; it shows titles from 1500 px (832, 860, 879). Band rules 557, 565, 620, 683, 687 set the figure body's own box (a container cannot restyle itself); figures span the column (469, 487).
- Tools confirmed: `snap.py --phone-width <px>` (`:869`, height 667); flows `shell`, `links`, `work-hover` exist; `pagecheck.py --phone` is 375 wide; `toyshot.py:139` is 1440 only; `js/site/lazy-video.js:38` already sets each clip's poster to its same-name `.jpg` at runtime (14-82 KB each).

## Open items

- Go prompts: `.claude/plans/game-pages-refactor.prompts.md` (0 shared layer, 1-4 pages, 5 close).
- Build review (2026-12-05): two rounds, 8 and 2 findings, all fixed from the code (D15-D18; round 2: Constraints Run, phase 3 Remove). Ready gate: nothing left.
- questions for the owner: none.

## Decisions (while asking; `(auto)` = taken while running)

- D1-D18 are folded into the phases and Constraints.
- D19 (owner, 2026-12-05, all nine phases in one question): "Right (Recommended)". No split, no merge, nothing missing.

## Initial idea

Initial idea skipped (light path).

## Constraints (every phase)

- Limits: plain HTML, CSS, vanilla JS (one IIFE, one `window.X` per file), no npm or node; tools `py -3`. No `<style>` in a page; inline `style` only `--gp-pos` and the two embed backgrounds. `?v=` numbers are never typed or bumped on a branch (D18): `try.py --commit` runs `bump.py` on the landed tree (`tools/try_project.py:57`). New, moved or deleted file: its MAP row in the same commit.
- Run (D5): each phase is one task of a sub-chat (`.claude/project/sub-chat.md`) that writes its own specs from the phase section; every phase session also reads `## Current state`; not `autoplan.py`; no `look-judge`. Phases 1-4 and 9: the shared-layer chat, in order. Phases 5-8: one page chat each, started from `main` after phases 1-4 landed, at the same time. Landing only on the owner's "land <name>".
- Pages are generator output (D1, D9): edit `tools/gp/*` (served like the rest of `tools/`, linked from nowhere, not in `sitemap.xml`), never `projects/*.html`; run `py -3 tools/gpbuild.py` and commit sources and output together.
- Look (D3): figures and copy stay as approved; spacing, type and breakpoints snap to the shared scale; desktop may shift a few pixels. A pure move (split, nesting, first build) must show every `page-*` scene `same`.
- Who checks: the implementer runs the commands and reports numbers; `reviewer` (`reviewer-light` under 150 lines) reads the diff; the sub-chat opens one strip at 1024 once (the 900-1199 band has no sheet) and writes one line; the owner judges the sheets (`NEEDS VERDICT:` with the strip paths).
- Sheets (D14): before = a detached worktree of `main` 9ae036c6 in the scratchpad, shot with `--root <dir>`. Per page three captures each side: `py -3 tools/snap.py capture <run> --only page-<slug>` (390 and 1440), `... capture <run>-768 --only page-<slug>-phone --phone-width 768`, `... capture <run>-1920 --only page-<slug>-desktop --desktop-width 1920`. One strip per width, in the scratchpad: `ffmpeg -y -i <before.png> -i <after.png> -filter_complex "xstack=inputs=2:layout=0_0|w0_0:fill=black" <strip.png>`. Never a full capture (it hangs on `bridge-void-*`, `genesis-*`).
- Touch (D7): a mouse press acts on `pointerdown` as now; a touch shows the hover state on `pointerdown` and acts on `pointerup` when no `pointercancel` came, so a scroll that starts on a stage never fires it. A target under 44 px makes the stage's box taller, never the drawing smaller.
- Scale (D3; phase 2 builds it): breakpoints 600, 900, 1200, 1500, written `(width < 900px)` / `(width >= 900px)`; type `--gp-fs-1..6` = 11, 12, 13, 15, 17, 20 px in rem (0.72rem, 11.52 px, becomes 12; 9 and 10 px text becomes 11); tracking `--gp-tr-1..4` = 0.04, 0.1, 0.14, 0.2em; `--gp-measure` replaces the shadowed `--measure`.
- Phone stages (D7; phase 3 builds them, 7 and 8 tune), at 390: column 390 - 2 x 20 = 350, the 16:9 box 350 x 197.
  - Conclusus: scale 1, the 256 x 144 level at (47, 26); a press goes to the nearest ledge, so the target is the whole box. No change.
  - Map: the key strip needs about 410 px (36 letters x 6.7 + 6 x 28), so under 420 px it is two rows of three (198 and 212 px), `kh` 44, in a 16:10 box (350 x 219): panel height stays 219 - 44 = 197 - 22 = 175 px. Widths stay 40/60 (`voidscape-mapgen.js:39`): 140 and 350 - 140 - 24 = 186 px.
  - Bench: one row gives scale 350 x 0.86 / 500 = 0.60: 6.6 px text, 114 x 14 px buttons. So under 553 px wide two bands, each `B.draw` under a clip with its own scale: top = modifier rows and picker (bench x 200-500, y 32-220) at 350/300 = 1.17: 350 x 219, picker cells 84 x 28, hit grown 8 px up and down; bottom = type, stats, buttons (x 0-190) at 44/28 = 1.57: 299 x 346, button rows at 44 px pitch, hit snapped to the row. Box 3:5 (350 x 583).
- Page phases (5-8): every clip, picture and embed has its alt or `aria-label` read, every figure its sr-only sentence. Share card (D10): `py -3 tools/snap.py capture gpr-og --only page-<slug>-desktop --desktop-width 1200`, then `ffmpeg -y -i <that png> -vf crop=1200:630:0:0 -q:v 3 media/<slug>/og.jpg`; `ffprobe` prints 1200x630; rebuild. Checks (implementer): `py -3 tools/gpbuild.py --check`; `py -3 tools/pagecheck.py projects/<slug>.html` and `--phone`: all 0; `py -3 tools/nav-flows.test.py game-page-loads game-page-roundtrip links`; `git status --short` lists only the phase's files. `reviewer` on the diff. Then the page's four strips: `NEEDS VERDICT:`.
- Owner verdicts not to undo: one red detail per figure where reading starts, no forced step numbers; own-style pictograms stay, no imitation game art; toys and reading give no XP; HeavyLight has no stage, VoidScape two; Sector Zero's top-down room looks as it does; VoidScape FIG. 02-04 "All pass", its two prices stay off the page; HeavyLight figures "Right as they are", lamps clip under Lamps; Conclusus FIG. 07 only the arrow red; no switcher banner unless hovered; sections stay flat children of `main`, one `.back`, switcher after `</main>`.

## Progress

| # | Phase | Kind | Needs | Rests on | Status |
|---|---|---|---|---|---|
| 1 | Shared · generator and data | code | - | D1, D4, D8, D9, D10, D14, D15 | done |
| 2 | Shared · stylesheet system | code | 1 | D3, D4, D6, D11, D13, D16, D17 | done (sheets: owner "Pass", 2026-12-05) |
| 3 | Shared · play layer and page boot | code | 1, 2 | D2, D4, D6, D7, D14 | done |
| 4 | Shared · rules and process | doc | 1, 2, 3 | D4, D5, D6 | done |
| 5 | Page · HeavyLight | code | 1-4 | D3, D4, D10 | done (0cd2384a) |
| 6 | Page · Sector Zero | code | 1-4 | D3, D4, D10, D12 | done (db7e5d2c) |
| 7 | Page · Conclusus | code | 1-4 | D3, D4, D7, D10 | done (65d2b44a) |
| 8 | Page · VoidScape | code | 1-4 | D3, D4, D7, D10 | done (95d83102; red pass ae87e035) |
| 9 | Close | review | 5-8 | D5 | done (2026-12-05) |

## Phases

### Phase 1 · Shared · generator and data (code)

Reviewed: Right (D19)

1. Before any page edit: `snap.py` gets `--desktop-width <px>` (as `--phone-width`, `:869`). Capture the before runs of all four pages (Constraints "Sheets").
2. `tools/gp/games.json` (D8): the four games in ring order SZ, VS, CN, HL. Shared once: `slug`, `title`, `code`, `obj`, `status`, `engine`, `language`, `switchOrder` (SZ, VS, HL, CN). The differences (Current state) as fields: `page.{description, lead, genre, meta, art, artPos, role, css, scripts}`, `card.{seed, dataSeed, dataTitle, picture, clip, flip, role, hook, line, ghostLine, ghostProps, engine}`, `switch.{seed, dataTitle, tilt}`. No visible word, seed or picture changes.
3. `tools/gp/page.html`: head, top bar, `<main>`, `a.back`, `{{body}}`, `</main>`, switcher, footer, scripts. `tools/gp/<slug>.body.html`: `header.gp-head` to the end `nav.case-nav`, byte for byte from today's page (D15).
4. `tools/gpbuild.py` (stdlib only) writes the four `projects/<slug>.html` and the Work rows in `index.html` between new markers `<!-- gp:rows -->` and `<!-- /gp:rows -->` (D4a). `--check` builds in memory and exits 1 naming every file whose bytes differ. `?v=` numbers are kept from the existing output (a new tag takes the file's highest) and ignored by `--check`.
5. First build reproduces today: `git diff --stat projects/ index.html` shows only the two marker lines; else the template is fixed, never the page.
6. Then the opener and end nav move into the template, filled from `games.json`, one row per line as HeavyLight's (D15): only line breaks change; all `same`.
7. Then head and media (D4b, D10): every `video.clip` gets `poster` (its same-name `.jpg`) and `width`/`height` read with `ffprobe`, typed in the body files (16 clips: VS 5, HL 1, CN 5, SZ 5). `img.gp-art` gets `fetchpriority="high"`. Only when `media/<slug>/og.jpg` exists the template emits `og:image` (`https://sebastianfreitas.github.io/media/<slug>/og.jpg`), its 1200 x 630 size, an alt from the title and `twitter:card summary_large_image`; else today's `summary`.

Verification (implementer): `py -3 tools/gpbuild.py --check` exits 0. After each of steps 5, 6, 7: `py -3 tools/snap.py capture gpr-p1 --only page`, then `compare`: all `same`; after step 7 a scene may differ only inside a `video.clip` box, each listed. `py -3 tools/nav-flows.test.py game-page-loads game-page-roundtrip links shell work-hover` pass. `reviewer` on the diff.

### Phase 2 · Shared · stylesheet system (code)

Reviewed: Right (D19)

Each step: one commit, one `py -3 tools/snap.py capture <run> --only page` and `compare` with the step before.
1. Pure move: the page-only ranges (Current state) leave `css/game-pages.css` for `css/game-pages-<slug>.css`, linked after the shared sheet by that page only (`page.css`). The red head numeral rule Conclusus and Sector Zero both carry goes to the shared sheet once. `.gp-facts`, `.gp-nums` deleted. All `same`.
2. Prefix (D11): each of the five sheets opens one block `.page-game.page-case:not(.page-404) main.case { }` with its rules nested inside (`:not(.page-404)` stays, else `p` rules lose to `css/style.css:1173`). All `same`; a rule that breaks keeps its full selector outside the block, listed in the sheet's top comment; the Pass test grep counts them, and the counts go to Carry forward.
3. Breakpoints onto the scale (Constraints): 559, 560 and 599 become 600; 1500 stays (D17). 999 and the 900-1199 band become container queries on the figure, never its body (D16, Current state): `container-type: inline-size` on `figure.gp-dia` and `figure.gp-figure`; the band's 900 floor stays a media query. Measure the figure at viewports 999/1000 and 1199/1200 and put each threshold between its two readings (expected 900 px: 899 and 900; 1100 px: 1079 and 1120). A figure the container breaks keeps its media queries, named in the sheet comment. 1099 is HeavyLight's art only (phase 5). No sheet width crosses a moved line, so all `same`, also at `--desktop-width` 1024, 1150, 1250.
4. Tokens (Constraints "Scale") on `.page-game` (the switcher and footer stop redeclaring, line 823), shared sheet only; also the colour literals at 812, 823, 845.
5. Phone switcher (D13): HeavyLight's phone row (885-906) returns to the shared sheet as the rule on all four pages under 600 px; chips 44 px tall under `(pointer: coarse)`.
6. Focus and motion (D4c): a 1 px cream `:focus-visible` outline, offset 2 px (the switcher's), on `.embed-play`, column links and `.gp-stage canvas`; the reduced-motion block (872) kept.

Verification (implementer): the compares above; `py -3 tools/pagecheck.py projects/<p>.html`, `--phone` and `--phone --reduced-motion` for the four pages: all 0; `py -3 tools/gpbuild.py --check`. `reviewer` on the diff. Then the sheets of all four pages at 390, 768, 1440, 1920: `NEEDS VERDICT:`.

### Phase 3 · Shared · play layer and page boot (code)

Reviewed: Right (D19)

- Remove (D2): everything Current state lists for the removed toy, its two JS files, `css/play.css` and its three links, the tool lines tied to it; also `current`, `start`, `MIN_W`, the `doc` tiles and the `P.award` call: `conclusus.js:98` becomes `teleports++;` (the counter stays: 121, 173 read it).
- Boot: new `js/pages/game-page.js` (`window.GamePage`), the last script on the two stage pages: for each `figure.gp-stage[data-toy]` (`vs-bench`, `vs-map`, `conclusus`) it calls `Play.stage(el, el.dataset.toy)`. The inline boots and mapgen's self-boot go; every script tag gets `defer`, order kept. HeavyLight and Sector Zero load neither.
- Phone: both gates go; the three stages run at every width under the Touch rule, built to the sizes of Constraints "Phone stages". The map's and the bench's phone boxes are set by `[data-toy]` in the VoidScape sheet; `js/forge/*` is untouched.
- Helpers: `Play.bracket(ctx, l, t, r, b, opts)` replaces the three copies; `still` declared before `wakeUp` uses it (566, 538).
- Keyboard (D4c): each stage canvas gets `tabindex="0"`; Enter or Space presses the first point of the toy's `report().targets`.
- Tools: `toyshot.py --phone` (390 x 844 with touch, `:139`); `vs-idle` flips to "both stages visible and inked at 390"; `cc-teleport` loses the award spy; `vs-bench`, `vs-map-generate`, `cc-teleport` also run at 390 by tap.

Verification (implementer): the Pass test's `nav-flows.test.py` line passes; `py -3 tools/toyshot.py voidscape` and `conclusus`, each also `--phone`: exit 0; at 390 `VoidBench.report().targets` printed: every pitch 44 px or more; `py -3 tools/pagecheck.py projects/<p>.html --phone` for VoidScape and Conclusus: all 0; snap compare: HeavyLight `same`, the others differ only at the removed canvas and the phone stages; `git grep -c "Play.open\|Play.award\|\bP\.award\|PlayZero\|play.css"` in `js css projects tools`: 0. `reviewer` on the diff.

### Phase 4 · Shared · rules and process (doc)

Reviewed: Right (D19)

Read `.claude/plans/research/gpr-4-process.md` sections 2 and 6 first.
- `.claude/rules/game-pages.md` (173 lines) keeps only the shared part, about 100 lines: components by name (their markup lives in `tools/gp/page.html` and the sheet comments), the spacing and type tokens, the breakpoint scale, the generator rule, the Touch rule. Red is stated once, as one list. Fixed: the `.go` colour contradiction, the step-count wording, `?v=311`, the appendix at 112-135 folded into its sections, "every scene that is not `page-*` must be `same`" replaced by `--only page`.
- Four records `.claude/rules/game-pages/<slug>.md`, 15 to 30 lines, with `paths:` naming `tools/gp/<slug>.body.html`, `css/game-pages-<slug>.css` and that page's JS: its figures and numbering, each figure's one red detail, the copy facts kept off the page, `--gp-pos`, its stage or none, the owner's quotes with dates. Sector Zero's is new.
- `.claude/project/gp-spec.md`: the spec template the page chats copy: worktree line, Read first (shared rules + the page record), the fixed Acceptance (the Constraints commands), and the fault checklist: one red detail where reading starts, no forced numbers, outer arrows touch their card, label 2.5rem from the frame top, caption starts `FIG. 0N`, an sr-only sentence, no inline style, no figure under the phone switcher.
- `.claude/project/verify.md` game-page lines: `gpbuild.py --check`, `--only page`, the two width flags, `pagecheck --phone` is 375, `toyshot.py --phone`.
- `.claude/MAP.md`: rows for every file phases 1-3 added, moved or deleted, and the `play.js` rows (520-545, 715-717).
- A path listed in `.claude/workflow.lock`: stop and report.

Verification (implementer): `wc -l`: rules file 110 or less, each record 15-30; `grep -c "^## Red" .claude/rules/game-pages.md` = 1; `grep -c "v=311"` = 0; every path a rule names exists (`git ls-files`). `reviewer`: each contradiction in gpr-4 section 2 is gone and no owner quote was lost. Then the shared layer goes to the owner with phase 2's verdict: "land <name>".

### Phase 5 · Page · HeavyLight (code)

Reviewed: Right (D19)

Touches only `tools/gp/heavylight.body.html`, `css/game-pages-heavylight.css`, `media/heavylight/og.jpg`, `.claude/rules/game-pages/heavylight.md` and the regenerated page. No JS, no stage, never one.
- Markup onto the shared shape: FIG. 01 `hl-beam` and FIG. 02 `hl-lamps` (`gp-figure` with page classes on the body), FIG. 03 `hl-pick`: its 13 `:has(.hl-pick)` rules become one modifier class on the figure. Each change proven `same`.
- Opener art: the 900-1099 rule that hides the man in red becomes a container query on the opener (column 810-989 px in that band, so `width < 990px` inside the 900 block); if the art cannot sit in a container it stays the page's one literal breakpoint, named in the record. The pixel anchors (-928, -299, 520/650, 362/404 px) stay.
- Literals onto tokens: every px font size, tracking and card width (15rem, 18rem) in the sheet; `.hl-itch` gets the focus outline.
- Phone: `.hl-labels` (nowrap, 6 columns of about 45 px at 390) must not overlap: measured, and fixed by wrapping, never by shrinking type.
- Media: 1 clip (`lamps.mp4`, `gp-narrow`) and 1 picture.

Verification (implementer): Constraints "Page phases".

### Phase 6 · Page · Sector Zero (code)

Reviewed: Right (D19)

Touches only `tools/gp/sector-zero.body.html`, `css/game-pages-sector-zero.css`, `media/sector-zero/og.jpg`, `.claude/rules/game-pages/sector-zero.md` and the regenerated page. No JS left.
- Removed toy's leftovers: `git grep -n "play-ui\|play-hint\|PlayZero\|data-off"` in the body file, sheet and record: 0. A sentence of copy that describes the removed toy is quoted to the owner in the verdict, never rewritten.
- Room plan drawn once (D12): `svg.sz-land` (103-209) and `svg.sz-port` (210-319) hold the same shapes (106-206 and 214-314, the portrait inside `<g transform="rotate(90)">`; confirm by diff). The shapes are written once in a `<defs>` of an SVG that is never `display: none`, and both draw them with `<use>`; each keeps its own grid rect, pattern id and labels. `page-sector-zero-desktop` and `-phone` `same`; else both stay as they are (owner: "the top down room can be left how it is").
- Markup onto the shared shape: `sz-room`, `sz-shell`, `sz-rec` sit on the figure, the other pages put the page class on the body: one way, proven `same`; the blank lines at 320-348 go.
- Literals onto tokens: px font sizes, the 10 px `.sz-room-tag` becomes 11, the SVG text sizes (36 and 26 under 600) stay (drawing). `.sz-room-tag` (nowrap, placed in %) must stay inside the plan box at 390: measured.
- Media: 5 clips (`sz-shell` uses `sr-only` already).

Verification (implementer): Constraints "Page phases".

### Phase 7 · Page · Conclusus (code)

Reviewed: Right (D19)

Touches only `tools/gp/conclusus.body.html`, `css/game-pages-conclusus.css`, `js/pages/conclusus.js`, `media/conclusus/og.jpg`, `.claude/rules/game-pages/conclusus.md`, the `cc-*` flows in `tools/nav-flows.test.py` and the regenerated page.
- Markup onto the shared shape: `cc-parts` (FIG. 01) and `cc-beat` (FIG. 05) sit on the figure: one way with the other pages, proven `same`; `figure.cc-parts div.gp-dia-body` exists only to outrank a `:has()` rule and goes if nesting made it needless.
- Stage: the status span gets `aria-live="polite"` (VoidScape has it); at 390 (Constraints "Phone stages") the ghost shows on touch down and the man teleports on lift; the stage head (label and status, `nowrap`) must fit 350 px.
- Literals onto tokens: px font sizes (the 9 px at 183 becomes 11), tracking.
- Phone, known tight and not changed: FIG. 06 `.cc-tl` leaves about 178 px for 30 cells and 29 gaps of 2 px, 4 px a cell; it goes on the sheet for the owner as it is. `.cc-jump-t` now hides under 600 (was 560).
- Media: 5 clips, 1 picture, 1 embed. The store link `sebastianfreitas.itch.io/conlusus` (spelled without the "c"): open it once and report what it answers; do not edit it.
Verification (implementer): Constraints "Page phases"; plus `py -3 tools/nav-flows.test.py cc-teleport cc-idle cc-read-xp cc-scroll-pays-nothing` and `py -3 tools/toyshot.py conclusus`, also `--phone`: exit 0.

### Phase 8 · Page · VoidScape (code)

Reviewed: Right (D19)

Touches only `tools/gp/voidscape.body.html`, `css/game-pages-voidscape.css`, `js/pages/voidscape-bench.js`, `voidscape-mapgen.js`, `media/voidscape/og.jpg`, `.claude/rules/game-pages/voidscape.md`, the `vs-*` flows in `tools/nav-flows.test.py` and the regenerated page.
- Markup: FIG. 02-04 use `gp-dia-body` only as a shell around `vs-board`, `vs-dmg`, `vs-offer`: kept, named in the record. `.vs-board` is read twice by a screen reader (its text and the sr-only sentence): it gets `aria-hidden="true"` as FIG. 03 has. The 8 `.vs-f*` meter rules stay (no inline style).
- Stages at 390 (Constraints "Phone stages"; phase 3 built them): tune only what the strips show wrong, inside the two JS files; both stage heads must fit 350 px.
- Literals onto tokens: px font sizes, tracking, the lane and card widths; the sheet is the largest (141 lines).
- Tablet band, measured at `--desktop-width` 1024 and 1150: `.vs-mods li` (nowrap, 13 px mono) must not leave its card. At 390 the board keeps about 110 px for a meter (350 - 60 - 180).
- Media: 5 clips, 4 pictures. The two prices stay off the page.
Verification (implementer): Constraints "Page phases"; plus `py -3 tools/nav-flows.test.py vs-map-generate vs-bench vs-idle` and `py -3 tools/toyshot.py voidscape`, also `--phone`: exit 0.

### Phase 9 · Close (review)

Reviewed: Right (D19)

Run by the shared-layer chat on a fresh branch from `main`, after the four pages landed.
- Landing order (the pages may be built at once, they land one at a time): HeavyLight, Sector Zero, Conclusus, VoidScape. Each page branch merges `main` first, then runs `py -3 tools/gpbuild.py` and `--check`: a conflict in a generated file is settled by rebuilding, never by hand.
- Sweep: every class selector in `css/game-pages*.css` is used in `tools/gp/*` or `js/pages/*` (a one-off script in the scratchpad lists the unused; each is deleted or named as kept); `git grep -c "play.css\|PlayZero\|Play.open\|\bP\.award\|gp-facts\|gp-nums\|sector-zero-records"`: 0 outside `.claude/plans/`.
- The whole Pass test, every command, on that branch; `py -3 tools/snap.py capture gpr-final --only page` compared with each page's approved after-run: `same`.
- `.claude/MAP.md` rows checked against `git ls-files css js/pages tools/gp`.

Verification: the implementer reports each Pass test command with its exit code and numbers; `reviewer` on `git diff main...HEAD`; nothing for the owner to judge unless the sweep changed a pixel (then that page's strips, `NEEDS VERDICT:`).

## Carry forward

- (each phase adds what the next must know: measured thresholds, run names of the approved after-captures, anything a check showed that the plan did not expect)
- Phase 1 (2026-12-05, fe1dbf84): before runs `gpr-before`, `gpr-before-768`, `gpr-before-1920` from a detached 9ae036c6 worktree at `C:/Users/Traff/AppData/Local/Temp/gpr-before`. Template links each page sheet as `game-pages-{{slug}}.css?v=0` (gpbuild fills the number). `games.json` has `page.gap2` (blank lines before scripts) and inline boots as `page.scripts` entries starting `<`. VoidScape desktop differs from before only in one `video.clip` box (poster).
- Phase 2 (2026-12-05, d47b1e31..e8eee3c1): Pass-test grep is 2 per sheet (block + top comment), 0 rules kept outside in all five. Container thresholds measured: figure 899.1/900 at viewport 999/1000 -> `@container (width < 900px)`; 1032.1/1072 at 1199/1200 -> `(width < 1050px)`. Not tokenized on purpose: display sizes (1, 1.125, 1.5, 2, 2.5rem, clamp headings, 28-64 px numerals, SVG text) and 0.02/0.03/0.16em display tracking. `--gp-ink-deep: #0b0b0b` added. Figure `p, ul, li` take `--gp-measure` (style.css's 34rem would shrink them). Last after-run of phase 2: `gpr-p2e` (390/1440), `gpr-p2e-768`.
- Phase 9 (2026-12-05, close): baseline = main ae87e035 (pages landed plus the red pass). Sweep: 231 class names in the five sheets, none unused (generator and `404.html` count as users), no CSS deleted. Leftover grep 0 after dropping `gp-facts`/`gp-nums` from `rules/game-pages.md`; MAP toy wording fixed, every file has a row. gpbuild --check, pagecheck x8, nav-flows (11 flows), toyshot x4: all 0 failures; Pass-test grep 2 per sheet. Snap `gpr-p9-base` vs `gpr-p9-after`: 16/16 and 4/4 same, 1920 3 same plus `page-voidscape-desktop` 0.01% (no source change: clip timing). No pixel changed, nothing for the owner to judge.

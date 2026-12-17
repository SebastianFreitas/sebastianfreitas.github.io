# sz-storm: Sector Zero storm figure (FIG. 03) redone

Stage: done
Started: 2026-12-17
Procedure: `.claude/skills/plan/interview.md` (the interview), then `run.md` (state in `.claude/plans/<name>.state.md` while running).
Path: full   <- or light: one area, no new user-facing design (interview.md "Light path")
Size: at most 20 KB (10 KB on the light path), each phase at most 2.5 KB (interview.md "Plan size")
Interview: C done · 11 asked · ready gate passed (build round 2: 0 findings); Questions: ask (owner 12-17)
Questions: ask

## Brief (owner's words, verbatim)

2026-12-17, verdict on round 4's storm figure (FIG. 03 on /projects/sector-zero.html), relayed by the game-pages coordinator:
> the storm sucks dude you need to research, mayb recreate one fot eh obejcts in the game and make a plan jsut for it

Owner's answers the same day:
> 1) Plan now on Opus. 2) Hold everything: nothing lands until the storm is redone. 3) The plan may redesign all five panels.

## Pass test (what "done" means; judged by the `look-judge` or a named command)

- A viewer of FIG. 03 at 1920 and 390 can say (1) "that is a cassette tape, the one from the game's office", (2) "the storm lifted it and it floated", (3) "the lights went out and it was back on its spot, but changed: side B up" (D1, D9, D13). If any reads as a generic box or icon strip, it is not done.
- Judged on: the FIG. 03 crop at 1920 and 390 (SHOOT, Constraints), look-judge in this chat (it does not run headless: hud-colors `missed:`), before left / after right. Phases 1-2 judge the drawing only (the scene SVG): the caption and step words still say crate until phase 3 writes them, so the judge ignores the text under the scene.

## Scope

- In: FIG. 03 only: the `div.sz-storm2` block in `tools/gp/sector-zero.body.html` (h2 "The storm" to its figcaption, ~56-76), the `/* ==== sz-storm2 ... ==== */` CSS block in `css/game-pages-sector-zero.css` (~150-179), the FIG. 03 lines (14, 20) in `.claude/rules/game-pages/sector-zero.md`, the built `projects/sector-zero.html`.
- Out (stays exactly as is): every other figure and section of the page, `css/game-pages.css`, the shared red rules, `games.json`, other pages.

## Current state (explored 2026-12-17; anchors drift, grep the names)

- Body ~59 sr-only sentence; ~60 `div.gp-figure-body.sz-storm2` > `ol.sz-st-strip` of five `li` (`svg.sz-st-draw` 120-unit crate + `b` + `span`); ~68 `div.sz-st-aside` (file icon + two `p`); ~74 `figcaption.gp-cap` "FIG. 03 One crate through a storm."
- CSS: red = counter numerals `.sz-st-strip > li::before` (`--gp-num-sm` 28px, `--type-red` #6e1a1a); under 900 rows (6.5rem drawing left, text right), 5 columns from 900; `.sz-st-dark > *` opacity .3; strokes cream (`--type-cream` #e4ddc6) 1.5, `.gp-dia-dim` grey (`--gp-label` #8f8878); plate `--gp-plate` rgb(4 4 5).
- Current look: `sz-fixes/r9-0-1920.png`, `r9-0-390.png` (slatted crate in five boxes; reads as five icons). These are the "before" of every pair.
- Game facts (digest A, B): the storm floats office props (gravity off), a spring pulls them home, they snap to their start pose under a 0.5 s black screen.
- Gen: edit the body, `py -3 tools/gpbuild.py`; checks `gpbuild.py --check`, `pagecheck.py projects/sector-zero.html` (+ `--phone`).

## Open items

- none open. Review round 1 (12-17): tape 5's spot asked, answered "its own spot" (D13), folded into Constraints "Story" and phases 2-3.
- Ready gate round 1 (12-17, build/design/art): Pass test (3) = back on its spot, side B (D1, D9); phases 1-2 judge the drawing only; label = today's mono 500; non-scaling strokes (FIG. 04); band edges grey hairlines; old-tape outline 6 units larger so it shows (D13); phone rows get a room slice. Second build review: those lines only.
- review leftover: design review 4, THUNDER/LIFT words read as game jargon ("rolls a strength", "loses its roll"); kept, the owner approved them as written (D10).
- Settled without asking: reference = mesh thumbnail; aside kept (from code); phone = stacked rows (Piece 7 math); "a stronger storm comes back sooner" stays (the code's header comment says stronger = sooner); BACK's words go in step 1's column, under THUNDER (from `storm-q-changed` sketch a, `gen_qs.py:96`: BACK labelled at step 1's x); the phone rows still draw row 1 whole, side A (one tape per row, Piece 7).

## Decisions (while asking; folded into the phases in Part C; `(auto)` = taken while running)

- none: D12-D13 folded into Constraints "Story", D14 into the phases' `Reviewed:` lines.
- D15 (auto): phase 1 tuning (look-judge FAIL on (2)): window 30,20 170x135 with a filled cream bolt and grey rain, a cream flash wedge (opacity ~0.07) from window to desk, three cream gust lines (sw 1) curling up under copies 2-3, copies 2/3 at rotate(-5)/rotate(5), grey shadow ellipses on the desk under copies 2-3, drawer pedestal under the desk left. Reason: the judge's three faults, each answered by one visible cause.
- D16 (owner, 12-17, via the coordinator): the blackout is the wide dark band, sketch `sz-fixes/qbo-b-pair-1920.png` (owner picked "Wide dark band" over dimming the room and over tilt-only). Band about x 665-865 (widened from 690-810; nothing may clash), copy 4 faint (low-opacity grey, still dashed) at rotate(-8) wholly inside the band, numeral 5 moved beside the B tape on copy 1's spot (sketch put it at 8,262), clear of the gusts. missed: the plan sized the band for copy 4 only and drew copy 4 as bright as the lit copies; a blackout must take a real share of the room and dim what is inside it (phase 2 look-judge FAIL on (3), `sz-fixes/p2-look-judge.md`).
- D17 (owner, 12-17, via the coordinator): the blackout runs "dark to the end", sketch `sz-fixes/qbo2-b-pair-1920.png`, patch `sz-fixes/qbo2-b.patch` (script `qbo2.py b`): darkness from x 665 to the scene's right edge (no lit nook after it), the room's lines (shelf, desk edge, drawers, wall/floor) continue dim inside the dark, copy 4 faint inside; copy 5 gets a bright cream B tag and a clearer grey dashed old-tape outline. The sketcher noted the dim lines may want a slightly lighter grey. missed: D16 widened the band but left the room lit around it and a lit nook after it; a blackout has to end the strip in the dark (`sz-fixes/p2b-look-judge.md`).
- D18 (owner, 12-17, via the coordinator): "light it first", sketch `sz-fixes/qbo3-a-pair-1920.png`, patch `sz-fixes/qbo3-a.patch`, on top of D17: the lit room gets a lighter grey wall and floor, a ceiling lamp and a cream cone of light on the desk; past the seam the same lamp drawn dim and off on black; copy 4 a bright (light grey) dashed outline so the path reads 3-4-5. Fix the sketch's three faults while building: soften the hard vertical seam (it must read as a moment, not a wall), keep numeral 4 clear of the cone, let the cone end below the desk edge rather than level with it. missed: a blackout needs light to lose; the lit side had no visible light (`sz-fixes/p2c-look-judge.md`).
- D19 (owner, 12-17, via the coordinator): the owner judged `sz-fixes/p2d-pair-1920.png` himself: "Passes, go on". Phase 2 counts as passed on the drawing as built (c71d47d8); statement (3) is judged again with the step words at phase 5's last look check. missed: four look-judges failed "a moment in time" on a still strip with the words ignored; the owner is the judge when the look-judge keeps moving.
- D20 (owner, 12-17, via the coordinator): phone rows are "room crops", sketch `sz-fixes/qrow-a-pair-390.png`, patch `sz-fixes/qrow-a.patch`: each row's drawing is a crop of the desktop room behind the tape, filling the row: rows 1, 2, 3, 5 lit (wall tone, window with bolt and rain), rows 2-3 with cream gusts under the rising tape, rows 1 and 5 desk, drawers and lamp cone; row 4 full black with dim room lines, lamp off and the tape as a faint dashed outline. Fix the sketch's faults while building: row 1's bolt/window must not touch the tape; row 4's dim lines and lamp must read (lighter grey, bigger lamp); row 5's B tag reads against the crop; row 3's gusts untangled. D21 (owner, 12-17): the words "rolls a strength" / "loses its roll" stay (the game's terms). missed: Piece 7 gave each phone row one hairline of room, too little to read as a room (`sz-fixes/p4-look-judge.md`).
- D22 (owner, 12-17, via the coordinator): fix phone rows 2-3, sketch `sz-fixes/qrow2-a-pair-390.png`, patch `sz-fixes/qrow2-a.patch`: in rows 2 and 3 the tape at about half size, raised right, a desk line and a shadow ellipse below with clear space between; a bigger window with the cream bolt and visible rain beside the tape, not covered; cream gusts curling up under it; rows 1, 4, 5 unchanged. Fix the sketch's faults while building: row 3 tape lines thicker so its "A" reads; row 2 shadow darker; gusts with rounded ends. missed: the room crops kept the full-size tape in rows 2-3, so there was no room left to show it rising (`sz-fixes/p4b-look-judge.md`).

## Initial idea (full path, Part B; prose, beginning to end, as the owner experiences it)

The reader scrolls to "The storm" and sees one wide still picture of a corner of the office, the same cassette tape drawn five times along the path the storm takes it on, with a short line under each step. Nothing moves; the figure stays a still drawing like the page's others (from code: FIG. 03 is static SVG).

### Piece 1 · The tape
- The object is the game's audio cassette (D4), drawn in our own cream line work, never traced (`game-pages.md` "No fake game image"): shell 1.57:1 (standard cassette), a label strip with a small "A", a window with two reel hubs, four corner screws (thumbnail, digest D).
- Always drawn face-on so the reels stay readable; it turns only in the picture's plane, up to about 40° (form A sketch's peak). No labels or callouts on it (D4). Drawing as in the sketches (D11): 130 x 83 units, side letter boxed at the label's left, reel window with two hubs, bottom trapezoid, four screws.

### Piece 2 · The room and the path (form A, D5)
- One wide plate (form A sketch: 1070x450) on a `#101010` room tint (D11): a desk edge across the lower third, a window top-left with a lightning bolt, a shelf top-right, plain line work, no tags (D4). Flat front view, not 3D (D6).
- The tape five times along a dashed cream path: 1 on the desk, 2 just lifting and tilting, 3 at the top turned furthest, 4 in the blackout, 5 back on the desk (where: Piece 5). Red bold numerals 1-5 up-left of each copy, no discs: the figure's one red (D7, D11). Every copy cream and full strength except step 4 (form A sketch: no fading trail); outlines only, no fills (the figure's line style, from code).

### Piece 3 · The top of the float (D7)
- Copy 3 is cream like the others: no enemy shown, the owner said to ignore it (D7). The red stays on the numerals.

### Piece 4 · The blackout (D8)
- Step 4 sits in a full-height black band (the game's 0.5 s black screen, digest A): `#000`, 120 of 1070 units wide, a grey hairline down each edge (D11; `--gp-label` 1 unit, as the sketch's `hair()`, `gen_form1.py:33`); the tape inside it is a dashed cream outline caught halfway home (D8).

### Piece 5 · Back, but changed (D1)
- Copy 5 is back on the desk, flipped over: its label now reads "B" (D9). Everything else in the room is unchanged. Where: on its own starting spot, over a dashed outline of the old tape drawn 6 units larger so it shows round it (numbers: phase 2); steps 1 and 5 share that place and the path loops back to it (D13).

### Piece 6 · The words (D10)
- Under each step a cream caps label in today's style (mono 500) and one body-grey line (D11): THUNDER "Thunder rolls a strength." · LIFT "The tape loses its roll. It lifts." · FLOAT "Gravity off. It drifts." · BLACKOUT "Lights out." · BACK "Back in place. Side B up." (D10). BACK sits under THUNDER in step 1's column, since tape 5 is back on step 1's spot (D13).
- The two aside lines stay word for word under the scene ("Registered objects are untouched." / "A stronger storm comes back sooner.", from code). Caption "One tape through a storm." (D10); the screen-reader sentence says the same story in one line.

### Piece 7 · Phone (390)
- The wide scene cannot shrink to a phone: 358 px / 1070 = 0.33, so 13-unit text becomes 4.4 px and the tape about 43 px. So under 900 px it becomes five stacked rows, the tape left, number and words right, the dashed path running down between rows (from the math; form A narrow sketch); the numerals stay the one red (D7), step 4's row sits in the black band. Each row carries its slice of the room so it does not read as an icon (desk under rows 1, 2 and 5; numbers: phase 4).

## Walk-through (one line: the pieces were shown together)

- Pieces 1-7 · That is it; the one objection ("no 3d") was the room map's 3D view, plan sz-room D10, not this figure · D6

## Constraints (every phase)

- **The tape** (owner picked the cassette, D4; drawn from the mesh thumbnail, D3; numbers from the sketches he picked, D11): one `<symbol id="sz-tape" viewBox="-66 -43 132 86">` in its own `svg.sz-st-defs` (width 0, height 0, `position:absolute`, `aria-hidden`; never `display:none`: a `<use>` into a hidden SVG may not paint) first in `div.sz-storm2`, used by every copy with `<use href="#sz-tape">`; centred on 0,0: shell `rect -65,-41.5 130x83 rx5`; label strip `rect -56,-36 112x27` (stroke-width 1); letter box `rect -52,-34 20x23` (sw 1, never dashed); reel window `rect -40,-3 80x26 rx13` (sw 1); hubs `circle r9` and `r3.5` (sw 1) at x ±20, y 10; bottom trapezoid `M-32 41.5L-24 29H24L32 41.5` (sw 1); screws `circle r2` (sw 1) at (±58, ±35). The side letter is not in the symbol: each copy's `<g>` adds `<text x="-42" y="-17" text-anchor="middle">` "A" (B on copy 5), Barlow (`--type-head`) 700, 17 units, cream. Face-on always, turned only in the plane. No labels, callouts or tags anywhere on the scene (D4).
- **Colours** (D7, D11): lines cream 1.5; room hairlines (the band's edges too) `--gp-label` stroke-width 1; scene and rows on room tint `#101010`; blackout band `#000`; the one red is the step numerals (`--type-red`), no red tape, no discs, no other red.
- **Strokes keep their width** (from FIG. 04, `game-pages-sector-zero.css:91`): `vector-effect: non-scaling-stroke` on `#sz-tape :is(path, rect, circle)`, `.sz-st-scene :is(path, rect, polyline)` and `.sz-st-row :is(path, rect)`, so cream lines stay 1.5 px and detail lines 1 px at any width (the phone row is 0.65 scale: 1 unit would be 0.65 px). Dashes then count in px; at 1920 the scene is about 1:1, so the sketch's dashes hold.
- **Story** (D1, D8, D9, D13): step 4 is a dashed cream outline (`stroke-dasharray 5 5`) inside a full-height black band; step 5 is back on its own starting spot (step 1's, `translate(120 251)`), flipped: letter B, over a dashed outline of the old tape 6 units larger on top and sides, its foot on the desk (phase 2), so it shows round the shell; the path loops back to it; nothing else in the room changed. Steps 1 and 5 share that one drawing.
- **Shots:** SHOOT = `py -3 C:/Users/Traff/AppData/Local/Claude-Data/claude_pzs8sxrjxfjjc/side-session-notes/local_32885675-2b9e-4fef-9341-d5b38054ad53/sz-fixes/shoot.py <worktree> <outdir> <tag> "FIG. 03"` writes `<tag>-0-1920.png` and `<tag>-0-390.png` and prints page errors (must be 0); `sz-fixes/pair.py before after out` makes the pair, before = `r9-0-*`. The phase session never opens a picture; the look-judge does.
- Every phase ends with `py -3 tools/gpbuild.py`, `gpbuild.py --check` exit 0, `pagecheck.py projects/sector-zero.html` and `--phone` print 0. Only the sz-storm2 block changes (`git diff --stat` names the 3-4 Scope files only).

## Progress

| # | Phase | Kind | Needs | Rests on | Status |
|---|---|---|---|---|---|
| 1 | Scene and tape (look proof) | code | - | Constraints | done 26640e82 (tuning pass p1b; run chat re-judges (2)) |
| 2 | Blackout and return | code | 1 | Constraints | done c71d47d8 (owner passed it, D19) |
| 3 | The words | code | 1 | Constraints | done 2f3fcd54 |
| 4 | Phone rows | code | 1, 3 | Constraints | done (c5442218, d600a917; judge p4c in run chat) |
| 5 | Last look check and docs | review | 2, 3, 4 | - | done (c122c04c, eed7ddff; judge p5 pairs in run chat); look-judge PASS 1920 + 390, run chat 12-17 |
| 6 | Remove the old panels | code | 5 | - | done 0c352b36; p6 = p5 pixel-identical 1920 + 390; reviewer-light PASS |

Needs: earlier phases whose output it builds on. Rests on: decisions still in the list, or Brief. Status: todo, done <sha>, deferred Q<k>.

## Phases

### 1 · Scene and tape (look proof)
Deliverable: one wide `svg.sz-st-scene` (viewBox `0 0 1070 450`, `aria-hidden`, `fill none`, stroke cream 1.5, round joins and caps) first inside `div.sz-storm2`, before the `ol`; flat front view, not 3D (D6); form = one wide multi-exposure scene (D5). Inside, in order: `rect 0,0 1070x450 #101010`; hairlines `M0 400H1070M1048 0V400`; window `rect 30,22 130x100` (label grey) + hairlines `M95 22V122M30 72H160`; bolt cream polyline `120,34 111,53.8 121.8,53.8 109.2,79`; shelf hairlines `M870 118H1048M900 118v-34h40v34M960 118v-52h34v52`; desk cream `M20 292H1048M20 306H1048M60 306V400M1010 306V400`; path cream dashed `3 6`: `M120,251C155,243.5 260,225.2 330,206C400,186.8 470,140.2 540,136C610,131.8 681.7,161.8 750,181` (Catmull-Rom through centres 1-4; phase 2 adds the loop back); the tape symbol (Constraints); copies 1-3 side A at `translate(120 251)`, `translate(330 206) rotate(12)`, `translate(540 136) rotate(38)`; numerals 1-3 at (x−112, y−62) of each centre: (8,189), (218,144), (428,74), `--type-head` 700 34 units, `--type-red`. Copy 3's bounds 153.5 x 145.4 (130cos38+83sin38) span y 63-209: clear of the shelf (x ≥ 870). CSS ≥900: scene `display:block; width:100%; height:auto`; hide `.sz-st-draw` and `.sz-st-strip > li::before`; <900: scene `display:none`. Files: body ~56-76, CSS ~150-179.
Verification: implementer: Constraints checks; SHOOT tag `p1`; number: scene width at 1920 = figure body inner width (print it); numeral px = 34 x width/1070 ≥ 24 px, else raise numerals to 40 units. look-judge (in the run chat) on the `p1` 1920 pair, statements (1) and (2) only, on the drawing only (Pass test); FAIL after one tuning pass stops the run.
Reviewed: right (D14).

### 2 · Blackout and return
Deliverable: band `rect 690,0 120x450 #000` after the path, before the copies, hairlines `M690 0V450` and `M810 0V450` (stroke `--gp-label`, sw 1: Constraints "Colours"); copy 4 `translate(750 181) rotate(-16)`, dashed `5 5` (letter box stays solid), side A; copy 5 = phase 1's copy 1 `<g>` at `translate(120 251)` with its letter changed to B (Constraints "Story"); just before it the old tape's outline `rect 49,203.5 142x89 rx8`, stroke `--gp-label`, sw 1, dasharray `2 5`: the shell (55-185, 209.5-292.5) grown 6 units on top and sides, foot kept at 292.5 on the desk, so it shows round copy 5 without moving it (D13 wants it seen; the sketch's same-size rect, `gen_qs.py:93`, hid under the shell); clear of numeral 1 (x ≤ 28) and numeral 5 (x ≥ 196, y ≤ 189); numeral 1 stays at (8,189); numerals 4, 5 at (638,119), (196,189) (5 up-right: x 120+76, clear of copy 2's left edge 258 and numeral 2's y 120-144). Path loop appended to phase 1's path: `C818.3,200.2 870,235 840,262C810,289 300,284 200,276C160,273 130,263 120,251`; lowest y 282.4 < desk 292, and 279 under copy 2 (bottom 260.1). Copy 4 is 147.8 wide (130cos16+83sin16), so it overhangs the 120 band by 14 a side, as in the picked sketch: keep. Files: body scene SVG only.
Verification: implementer: Constraints checks; path `getBBox()` bottom ≤ 290 (else lower the loop's middle control ys by the excess); outline gap = 6 x scene width/1070 ≥ 4 px at 1920 (print it), else grow to `rect 47,201.5 146x91 rx9`; SHOOT tag `p2`. look-judge on the `p2` 1920 pair, statements (1), (2), (3), on the drawing only (Pass test); FAIL stops the run.
Reviewed: right (D14).

### 3 · The words
Deliverable: each `li`'s `b` and `span` take the five lines (D10): THUNDER "Thunder rolls a strength." · LIFT "The tape loses its roll. It lifts." · FLOAT "Gravity off. It drifts." · BLACKOUT "Lights out." · BACK "Back in place. Side B up." `b` keeps today's style unchanged (mono 500 `--gp-fs-2` caps, `--gp-tr-3`, cream; `game-pages-sector-zero.css:161`), `span` `--gp-body`. ≥900: `grid-template-columns: 225fr 210fr 210fr 210fr 215fr` (track edges at midpoints between copies 120/330/540/750 of 1070; the 5th track stays empty), `li` 1-4 in columns 1-4, `li` 5 `grid-column:1; grid-row:2` (BACK under THUNDER: tape 5 is on step 1's spot, Constraints "Story"), text centred, directly under the scene (`margin-top: var(--gp-2)`), the `li` drawings stay hidden; under 900 nothing of this applies (phase 4's rows). Caption "One tape through a storm."; sr-only sentence: "One tape through a storm. Thunder rolls a strength, the tape loses its roll and lifts, drifts with gravity off, the lights go out, and it is back in place with side B up. Registered objects are untouched. A stronger storm comes back sooner." Aside unchanged. Files: body ~56-76, CSS ~150-179.
Verification: implementer: Constraints checks; at 1920 each `b` centre vs its copy's centre (columns 10.5/30.8/50.5/70.1 % vs copies 11.2/30.8/50.5/70.1 %; `b` 5 vs 11.2 %) within 16 px, else use `240fr 180fr 240fr 180fr 230fr` (centres exactly 120/330/540/750) and re-measure; SHOOT tag `p3`. `reviewer-light` on the diff.
Reviewed: right (D14).

### 4 · Phone rows
Deliverable: under 900, each `li` gets a small `svg.sz-st-row` (viewBox `-80 -75 160 150`, 6.5rem wide, in today's drawing column) with `<use href="#sz-tape">` and its letter, same turn as its copy (0, 12, 38, -16, 0), row 4 dashed, row 5 letter B; the old `.sz-st-draw` stays hidden. Each row's slice of the room, drawn before its tape, cream 1.5 like the scene's desk (design review: the rows must not read as icons): row 1 = the scene cropped round copy 1, minus (120,251): desk `M-80 41H80M-80 55H80` (desk 292/306) and leg `M-60 55V75` (leg x 60); row 2 = desk edge `M-80 72H80` (the desk is 86 below copy 2 in the scene, pulled up to the row's foot: gap 72 − 54.1 = 18 units shows the lift); row 3 = no room (the scene round copy 3 is empty air; its tape fills 145.4 of 150); row 4 = the band; row 5 = row 1's desk and leg plus the old tape's outline `rect -71,-47.5 142x89 rx8` (phase 2's, minus (120,251)), `--gp-label` sw 1, dashed `2 5`. The list sits on `#101010`; row 4's `li` background `#000` full width with a grey hairline top and bottom (`1px solid var(--gp-label)`, Constraints "Colours"); a cream dashed `3 6` line runs down the drawing column's centre between rows; numerals stay `li::before` red. 160 x 150 fits copy 3's 153.5 x 145.4; tape = 130 x 104/160 = 84.5 px wide at 6.5rem, its lines 1.5 / 1 px (Constraints "Strokes keep their width"). ≥900: `.sz-st-row` hidden. Files: body list items, CSS ~150-179.
Verification: implementer: Constraints checks; `pagecheck --phone` 0; SHOOT tag `p4`. look-judge on the `p4` 390 pair, statements (1), (2), (3); FAIL stops the run.
Reviewed: right (D14).

### 5 · Last look check and docs
Deliverable: rules file `.claude/rules/game-pages/sector-zero.md` lines 14 and 20 say FIG. 03 is "One tape through a storm": one wide scene of the game's cassette five times along its float path, the path looping back so tape 5 (side B) sits on its starting spot (`svg.sz-st-scene`, `#sz-tape`), stacked rows under 900, red = numerals 1-5. MAP row only if MAP names the storm figure.
Verification: SHOOT tag `p5`; look-judge on both pairs, statements (1), (2), (3) at 1920 and 390; the pairs go to the owner. `reviewer` on `git diff main...HEAD`. FAIL stops the run.
Reviewed: right (D14).

### 6 · Remove the old panels
Deliverable: delete the five old `svg.sz-st-draw` crate drawings and their CSS (`.sz-st-draw*`, `.sz-st-dark`, the rules that hid them); keep the aside's file icon. Files: body, CSS.
Verification: implementer: Constraints checks; SHOOT tag `p6`; `p6` vs `p5` pixel-identical at both widths (PIL difference bbox `None`), else restore the rule that changed it. `reviewer-light`.
Reviewed: right (D14).

## Carry forward

- Phase 1 (3d99bcae): `svg.sz-st-defs` holds `#sz-tape`; `svg.sz-st-scene` children in Deliverable order. At 1920 scene width = figure body inner width = 990 px (scale 0.925); numerals 34 units = 31.5 px (kept). Shots `sz-fixes/p1-0-*.png`, pairs `sz-fixes/p1-pair-1920.png`, `p1-pair-390.png`. pagecheck prints `tilted: 3` desktop / `4` phone (not in exit code, no baseline compared).
- Phase 1b (26640e82, D15): copy boxes (scene units) 1: 55,209.5-185,292.5; 2: 261.6,159-398.4,253; 3: 471.6,89-608.4,183. Gusts ≥ 9.8 from every shell; each crosses the path once. Classes `.sz-st-bolt`, `.sz-st-flash`, `.sz-st-gust`; non-scaling selector covers polygon, ellipse. Window to numeral 1 is ~9.5 units (spec asked 12; rect kept as given). Phase 2's copy 4 rotate(-16) may now read steep next to -5/5: phase 2 may gentle it to about -8 only if the judge says so.
- Phase 2 D16 (7f8e7aa9): band `rect 665,0 200x450` + hairlines x 665/865; copy 4 `rotate(-8)`, opacity .4 via `.sz-st-dash` CSS (bbox x 679.8-820.2, inside the band); numeral 5 at (8,262). The path runs under the band (drawn before it), as in the sketch.
- Phase 3 (2f3fcd54): words, caption and sr-only sentence per D10; ≥900 strip grid `225fr 210fr 210fr 210fr 215fr`, `column-gap 0`, `row-gap var(--gp-2)`, li padding `0 var(--gp-1)`; `b` centre offsets at 1920 -7/0/0/0/-7 px (fallback columns not needed); strip and scene both 990 px, same left, strip 16 px below. li drawings still in markup (hidden ≥900); under 900 only the words changed.
- Phase 4 (c1d5b330): under 900 each `li` has `svg.sz-st-row` (104 px) with room slice, `<use href="#sz-tape">` and letter; row 4 `g.sz-st-dash`, row 5 outline `.sz-st-old` (D17 look, not the older `2 5` wording); `li` 4 `#000` with `--gp-label` borders; `li::after` dashed line 1-4 between drawings (row 3's crosses the band's top hairline). `.sz-st-draw` hidden under 900 by plain `display:none`; >=900 `.sz-st-row` and `li::after` hidden.

# sz-room: Sector Zero room figure (FIG. 04) redone

Stage: done
Started: 2026-12-17
Procedure: `.claude/skills/plan/interview.md` (the interview), then `run.md` (state in `.claude/plans/<name>.state.md` while running).
Path: full (a new look the visitor sees: D1)
Size: at most 20 KB (10 KB on the light path), each phase at most 2.5 KB (interview.md "Plan size")
Interview: A, B, C done · ready gate passed (build round 2 fixed, D18 folded) · missed: shot tags collide with sz-storm's (D20); per-kind object marks (D21)
Questions: ask   (owner 12-17: a mid-run question parks that phase and waits for him)

## Brief (owner's words, verbatim)

2026-12-17, verdict on round 4's room figure (FIG. 04 "One room, on purpose" on /projects/sector-zero.html), relayed by the game-pages coordinator:
> One room, on purpose it still looks sily , hwo u using the spalce, make a plan just for it. use a subagent idk

Earlier verdict (round 3):
> also on one room on purpose you can use the space better

Owner's standing answers the same day: plan on Opus; hold everything, nothing lands until this is redone. Shares tools/gp/sector-zero.body.html and css/game-pages-sector-zero.css with plan sz-storm, which is bound to this checkout (HERE); the two plans run one after the other here, order to be recorded as a D.

## Pass test (what "done" means; judged by the `look-judge` or a named command)

- Owner-approved (D7), no tags (D9), flat (D10): at 1920 and 390 a viewer says (1) "the room fills its figure: no empty band or blank stretch"; (2) "from the shapes alone I can tell what is in the room and where: the cabinet rows, the table, the desks and chair, the door at the far end; and the three areas 1 START, 2 REACH, 3 DEEP"; (3) "it is the game's one room, drawn clean and flat from above", not "a pile of boxes".
- Numbers (D7): the drawing's bounds cover at least 85% of the box's inner (content) area; largest blank run at most 240 px at 1920 and 190 px at 390 (D18) = the side of the largest square of box pixels (padding included) that touches no room shape (stroke or fill), the floor grid's hairlines, the zone numerals and words and the scale bars not counting (D18; the grid is the floor; r9's complaint was "middle mostly empty dark grid", Current state), on the 1920 and 390 crops (now about 70% cover at 1920); whether the floor looks used is the look-judge's call (D18).
- Judged on: crops of the figure box (`.gp-figure-body.sz-room`) at 1920 and 390, before beside after (the column stays, D5, so the lead's measure is not judged).

## Scope

- In: FIG. 04 only: the `<h2>One room, on purpose` section in `tools/gp/sector-zero.body.html` (lead p, `figure`, sr-only, caption), its block in `css/game-pages-sector-zero.css` (grep `sz-room`), the FIG. 04 line of `.claude/rules/game-pages/sector-zero.md`, gpbuild output.
- Out (stays exactly as is): every other figure and section (FIG. 03 belongs to plan sz-storm), `css/game-pages.css`, `tools/gp/page.html`, `games.json`, the column box (game-pages.md: `play.js` reads it). Width is settled by D5 (the figure stays in the text column): the blank right of the lead is every section's reading measure, outside Scope and the judged crop.

## Current state (explored 2026-12-17; anchors drift, grep the names)

- `missed:` lines of earlier plans: none touch page figures (cadmus, hound, hud-colors); one carries over: "look-judge does not run headless" (hud-colors, hound), so this plan's look checks run in a chat, not autoplan.
- History: a measured CAD plan from the level's actors approved 2026-12-01 ("way cooler"); 12-17 dimensions out, bars, tags, red zone numerals (page record "Owner rules" line 25), then "forget taging stuff" (D9); round 4's verdict is the Brief.
- Body `sector-zero.body.html` 77-304: h2, one-sentence lead (78), figure: sr-only (80), `div.gp-figure-body.sz-room > div.sz-room-plan` holding `svg.sz-land` (viewBox -10 -10 1172 590, 83-189) and `svg.sz-port` (viewBox -600 -10 610 1278, the same shapes in `rotate(90)`, 190-298), two `span.sz-room-tag` (299-300), caption "The room, drawn from the game's level." (303). Both SVGs carry every shape (`<use>` lost class rules, 12-05): a shape edit is made twice.
- Drawing units: 80 units = 1 m (bar `H160` = 2 M); room 1152 x 480 = 14.4 x 6.0 m outside, 16-unit walls (`sz-p`), door gap at x 1136, y 304-397.6 with a dashed swing (`sz-h`); zone dividers dashed at x 428.8 and 840.8; zone centres 222.4 / 634.8 / 988.4 (`sz-n`, y 550); bars x 0-160 at y 520 and 566.
- Contents drawn: 14 cabinet rows 192.5 x 73.1 (`sz-s` + bay ticks `sz-t`); outlines `sz-o`: 243.6 x 184.2 at (450, 15.8) (3.05 x 2.3 m, unnamed; likely `SM_Table`, see digest), 49.6 x 76.2 at (1083, 90) (TERMINAL 2), 80.8 x 158.3 at (16, 304) (TERMINAL desk); about 30 small tilted `sz-t` rects (clutter); chair as a circle with five spokes at (179.6, 430.4); one solid bar `sz-f`.
- CSS `game-pages-sector-zero.css` 85-125 (`sz-room` block): padding 24 px; under 900 the portrait SVG shows, max-width 480 px from 600.
- Look at r9 (viewed once): 1920: box about 1070 x 563 px, drawing about 1005 x 419 (70%); the middle mostly empty dark grid; the 3 x 2.3 m outline reads as a hole; bars and zone words in a strip under the plan. 390: portrait, numerals in a 70 px left gutter, bars bottom right.
- Rules that bind (game-pages.md, page record): one red category per figure (the zone numerals); no fake game image (own line work from measured data is fine); no key list (owner 12-17); present tense, never "planned" (memory); no figure under the phone switcher chips; 12 px type floor on phones; the figure stays a flat child of `main` after its lead.
- Research digest: `.claude/plans/research/sz-room-00-intake.md` (presentation precedents; the level's actor list).

## Open items

- Q Blank: counting only drawn room shapes (not words or bars), zone 2's free floor is 264 units = 233 px at 1920 (0.884 px/unit) and 186 px at 390 (0.705): the 120 px square cannot pass. Answered 12-17: loosen to the real floor (D18).

## Decisions (while asking; folded into the phases in Part C; `(auto)` = taken while running)

All folded (Plan size): D1 into the header; D7 into the Pass test; D2, D3, D4, D5, D9, D10, D11, D12, D14 into Constraints; D13, D15, D16 into the phases; D17 into Progress.
Review pass B: piece 3's table (D15), piece 6's width (phase 2 check), piece 4's word size (D16).
Ready gate r1 (build, design, art; 12-17): EXIT DOOR goes (D9), Pass test (2) needs no label, judged crop = figure box (D5), fill and draw order from sheet a, overlap check widened, phone 1 START x 140, `--sz-fill`; zone words and bars stay (D11, D12); blank count asked (Q Blank).
Review leftover: ready gate r2 (build) found three, fixed after it without a re-review (last round): overlap test by room-only pixels (Constraints "Shots"), no fallback for an over-limit blank square (pieces 5, 6, phase 1), phase 1 Math 233 px (D18).
- **D18 · Blank floor.** Only the room's own shapes count (not words or bars); largest blank run at most 240 px at 1920 and 190 px at 390; the look-judge decides whether the floor looks used (owner 12-17, answer a). Folded.
- **D19 (auto) · Zone 1 word lower.** BLANK 1920 overlap: `1 START` touched the cabinet edge above; y 225 -> 235 (piece 4 fallback, 10 units), re-run clean.
- **D20 (auto) · Shot tags `room<k>`.** Tags `p1`/`p2`/`p3` already hold sz-storm's shots in `sz-fixes/`; this plan shoots `room1`, `room2`, `room3` instead (same pairs, before = `room0`).
- **D21 (auto) · Per-kind marks (look retry).** Judge FAIL on (2): worktops (table, start desk, terminal 2 `rect.sz-o`) get `--sz-top: #3b3830` (cabinets, boxes, chair keep `--sz-fill`); terminal 2 gets a screen bar `rect.sz-f` 1118,104 5x48 like the start desk's; the 14 desk clutter quads `sz-dc` at opacity 0.45; chair `sz-ch` cream 1.5px. Interior marks only, no object added or moved.
- **D22 (owner, 12-17, via the coordinator) · Redraw the desks.** Sketch `sz-fixes/qroom-a-pair-1920.png`, patch `sz-fixes/qroom-a.patch` (desktop SVG only): every desk a worktop of desk proportions with the screen bar on its back edge and a tucked chair at its front; the bottom-left tangle becomes three calm axis-aligned boxes; the scale bars leave the floor. Fix the sketch's two faults while building: no dead black strip under the room (the bars go against a wall or room edge inside the figure, not a strip below it: Pass test (1), phase 1 removed the old strip), and the bottom-left chair must not read as a letter D. missed: D21 lightened worktops but never drew desks as desks (`sz-fixes/room1b-look-judge.md`).
- **D23 (auto) · Bars on the bottom wall.** Building D22 fault 1: viewBox stays 482; metres bar x 446-606 and feet bar x 630-776.3 side by side in zone 2, baselines y 456 against the bottom wall, labels y 438; first try (460 / 680-826.3) overlapped near x 800, shifted left. Bottom-left chair a tucked rounded rect 87,357 40x52 (fault 2).
- **D24 (owner, 12-17, via the coordinator) · Rebuild D22 as written.** The D22 build (7f6159dd) missed it (`sz-fixes/room1c-look-judge.md`); target is the sketch `sz-fixes/qroom-a-pair-1920.png`. The table is a plain table: no screen bar, no chair (it must not read as a desk). The scale bars leave the floor: on a wall inside the figure, not lying in zones 2 or 3, and no strip under the room. Every chair a plain rectangle tucked at its desk's front edge (nothing rounded that reads as a letter D). The block left of the bottom-left desk becomes a clear cabinet (the same mark as the other cabinets). missed: the D22 spec did not carry D22's "off the floor" and "not a D" as checks.
- **D25 (owner, 12-17, via the coordinator) · Phase 1 passed by the owner.** He judged `sz-fixes/room1d-pair-1920.png` himself: "Passes, go on". Phase 1 counts as passed as built (aebbc892). missed: four look-judges each found a new fault on (2); the owner is the judge when the look-judge keeps moving.

- **D25 (auto) · Bars on the zone 1 wall.** Building D24: `g.sz-b` stacked on the zone 1 bottom wall (x 106-266.3, baselines y 456 / 414), the only free wall run outside the zone 2/3 floor; feet bar nudged 3 units right to clear overlap.

## Initial idea (full path, Part B; prose, beginning to end, as the owner experiences it)

### 1 · The section around it
The heading "One room, on purpose", the one-sentence lead and the caption "The room, drawn from the game's level." stay word for word (from code: body 77-78, 303; nothing asks to change them). The figure stays a flat child of `main` after the lead (game-pages.md).

### 2 · The plan at 1920: what is different from the live one
The same measured room (14.4 x 6.0 m, 80 units = 1 m), flat from straight above (D10), with every shape in place (D3). What changes (against the r9 look, Current state): (a) the strip under the plan goes: zone words on their own floors, bars inside the room (piece 4), the box is just the room (piece 5); (b) the tags, the EXIT DOOR text and their CSS go (D9); (c) two weights (research digest, 80.lv: "everything the same value reads washed out"): the objects filled, clutter hair line (piece 3); (d) the table reads as a table, its clutter on top. Kept: 1 m floor grid, door gap with dashed swing, bay ticks, dashed zone dividers.

### 3 · What is in the room
Exactly the shapes the live plan draws, no more, no fewer (D3; from code, body 85-189): 14 cabinet rows with bay ticks, the 3.05 x 2.3 m outline at (450, 15.8) as the table (D15), the start desk at (16, 304) with its solid bar and chair (ring on five spokes), the second terminal at (1083, 90), the 0.56 m box at (1035, 108) beside it, about 30 clutter shapes. The 11 map-only interactables stay out, as now. How they stand out (D14): one solid dark tone a step above the floor (`#1f1e19`, sheet room-q-weight.png option a), edges as now, in the live draw order (Constraints "Weight").

### 4 · Zones and scale bars on the floor
No tags (D9). The zone numerals and words stay the figure's one red (D11), each on its zone's largest free floor, in plan units: 1 START in the corridor x 106-272, y 187-247; 2 REACH centred at (634.8, about 285) under the table; 3 DEEP centred at (about 960, 360) left of the door swing. Metric 0-1-2 M and feet 0-3-6 FT bars (6 ft = 0.9144 x the 2 m bar) at the bottom of zone 2, centred on x 635, y about 395-455 (D12). Sizes as live (numerals 34 units, bars 16), words 14 units (D16). Check: BLANK overlap (Constraints); fallback: move along its free floor.

### 5 · How it fills the box (D5, D7)
viewBox -1 -1 1154 482 (the room plus half a stroke; live is -10 -10 1172 590 with the strip). Inner width 1070 - 2 x 24 padding = 1022 px (Current state), so 1022 / 1154 = 0.886 px/unit; height 482 x 0.886 = 427 px; box about 1070 x 475 (live 563). Cover 100% (live about 70%). Blank run, room shapes only (D18): zone 2 (339 x 264 units) 233 px, under 240; zone 3 (165 x 210) 146 px. Check: BLANK at 1920; no fallback (BLANK hides words and bars; shapes are fixed, D3): a square over the limit stops the phase and goes to the owner with the measured px.

### 6 · Phone (under 900)
`sz-port` shows, as now, carrying every shape (page record). The plan turned upright, door end at the bottom, 1 START at the top (D13, the live rotation). viewBox -481 -1 482 1154, the 70-unit numeral gutter and the bars' corner go (live -600 -10 610 1278). About 340 px inner at 390 = 0.705 px/unit (live 0.557, 27% larger; measured in phase 2). Words and bars upright, outside the rotated group, on the same free floors (1 START in plan x 199-272, y 187-400; 2 REACH and the bars below the table; 3 DEEP left of the swing); numerals 64 units = 45 px, words and bar text 20 = 14 px (12 px floor). Blank run, room shapes only (D18): zone 2 264 units = 186 px, under 190. Check: BLANK at 390; no fallback, as piece 5.

### 7 · Screen reader and page record
The sr-only line becomes: "Top-down plan of the game's one room: rows of storage cabinets, a table, the terminal desk and chair where the player starts, a second terminal and the exit door at the far end. Dashed lines split it into three areas: 1 start, 2 reach, 3 deep. Scale bars show metres and feet." The FIG. 04 line of the page record is rewritten: flat plan, no tags, zones on the floor, bars inside the room, both SVGs.

## Walk-through (one line: the pieces were shown together)

- Pieces 1-7 · That is it (shown with sheet room-q-weight.png; the owner answered only the weight, option a) · D14

## Constraints (every phase)

- **Look** (D10, D9, D4, D3, D5): flat top-down plan, no 3D, no heights; no tags, labels, leaders, dimension numbers or key list; shapes only from the level's actors (live coordinates, none added or removed); in the text column. Both SVGs (`svg.sz-land`, `svg.sz-port`) carry every shape (`<use>` lost class rules, 12-05): a shape edit is made in both.
- **Weight** (D14; fill and order from sheet a, `sz-fixes/sk/gen_w.py`, which draws the live body 85-186 in order): `.gp-figure-body.sz-room { --sz-fill: #1f1e19; }` (named once, as the game-page CSS names its colours) and `.sz-room-plan :is(.sz-s, rect.sz-o) { fill: var(--sz-fill); fill-opacity: 1; }`. Solid: the 14 cabinet rects, table, start desk, terminal 2 (`rect.sz-o`), the two small `path.sz-s` boxes (body 145, 146), the chair `circle.sz-s`; bar paths are open lines, no area. Hair line, no fill: every `sz-t` (bay ticks, clutter, chair spokes). Edges as live. No reorder: live order is cabinets (86-141), table and desks (142-144), small boxes and clutter (145-177), chair, `sz-f` bar, walls, door, dividers, so table clutter (145, 157, 168, 173) and desk clutter already draw on top. Overlaps are the level's: the later shape covers the earlier one's overlapped part and its own edge closes the outline (94 over 90, 102 over 98, 90 over 86, 138 over 134, 114 over 110; the table over the ends of 138 and 126; the desk over 106), so every object keeps a closed outline and no clutter sits under a fill.
- **Red** (D11): the zone numerals 1 2 3 are the figure's one red (`--type-red`, 700 `--type-head`); the words START REACH DEEP stay `--gp-label` mono; dashed dividers at x 428.8 and 840.8 stay. Bars (D12): metric 0-1-2 M (160 units) over feet 0-3-6 FT (146.3 = 0.9144 x 160), ticks as live.
- **Shots:** SHOOT = `py -3 <notes>/sz-fixes/shoot.py <worktree> <notes>/sz-fixes <tag> "sec:One room, on purpose"` (notes = `C:/Users/Traff/AppData/Local/Claude-Data/claude_pzs8sxrjxfjjc/side-session-notes/local_32885675-2b9e-4fef-9341-d5b38054ad53`) writes `<tag>-0-1920.png`, `<tag>-0-390.png`, prints page errors (must be 0); `sz-fixes/pair.py before after out` makes pairs, before = `room0`. BLANK = `py -3 <notes>/sz-fixes/blank.py <worktree> <width>` (phase 1 writes it): prints `cover <n>%`, `square <n> px` (room shapes only: grid, numerals, words and bars hidden, D18), and `overlap <text>` per zone numeral, word, bar label or bar path whose screen box (text: per character, `getExtentOfChar`), grown by 4 units, holds any non-empty pixel of the room-only screenshot (the same shot as `square`: grid, numerals, words and bars hidden), so walls, tilted clutter and the item's own bar never count by box (review r2). The phase session never opens a picture; the look-judge does, judging the figure box only (Pass test) (in a chat: it does not run headless).
- Every phase ends with `py -3 tools/gpbuild.py`, `gpbuild.py --check` exit 0, `pagecheck.py projects/sector-zero.html` and `--phone` print 0; `git diff --stat` names only Scope files. Order with sz-storm (D2): whichever passes its ready gate first runs first; FIG. 03 lines and `sz-st-*` CSS are never touched.

## Progress

| # | Phase | Kind | Needs | Rests on | Status |
|---|---|---|---|---|---|
| 1 | Desktop plan (look proof) | code | - | Constraints | done aebbc892 (owner passed it, D25) |
| 2 | Phone plan | code | 1 | Constraints | done fd777f4f (look-judge PASS, run chat 12-17) |
| 3 | Words, record, last look check | doc + review | 1, 2 | - | done 116561a2 (reviewer PASS; look-judge PASS 1920 + 390, run chat 12-17) |

Needs: earlier phases whose output it builds on. Rests on: decisions still in the list, or Brief. Status: todo, done <sha>, deferred Q<k>.

## Phases

### 1 · Desktop plan (look proof)
Pieces 2-5. Reads: `tools/gp/sector-zero.body.html` 77-306, `css/game-pages-sector-zero.css` 85-130. Step 0, before any edit, alone: SHOOT tag `room0` (the before).
Deliverable: `svg.sz-land` viewBox `-1 -1 1154 482` (room 1152 x 480 plus half a stroke; the strip under the plan goes). Fill, no reorder (Constraints "Weight"). Delete the old `g.sz-n` (y 550) and `g.sz-b` (y 502-566), its `EXIT DOOR` text included (body 188, and 296 in phase 2): it is a label and goes with the tags (D9, owner "forget taging stuff"); the door gap and swing show the door. Write, after the dividers: `g.sz-n` with `<text x="189" y="225" text-anchor="middle">1<tspan class="sz-w" dx="8">START</tspan></text>`, 2 REACH at (634.8, 292), 3 DEEP at (960, 368) (sheet positions, `sk/gen_w.py`: 1 START in the corridor x 106-272, y 187-247; 2 REACH under the table; 3 DEEP left of the door swing at x 1042); `g.sz-b` at x 555, y 412: `<path class="sz-s" d="M555 412H715M555 412v-12M715 412v-12M635 412v-8"/>`, labels 0 / 1 / 2 M at y 394 (start / middle / end anchors at 555, 635, 715), feet `M555 458H701.3M555 458v-12M701.3 458v-12M628.2 458v-8`, labels 0 / 3 / 6 FT at y 440 (555, 628.2, 701.3), centred on zone 2 (x 635) below REACH. Delete both `span.sz-room-tag` and every `.sz-room-tag` CSS rule (D9). CSS from 1200 up: `.sz-land .sz-n .sz-w { font-size: 14px }` (D16: 14 x 1020/1154 = 12.4 px); the 900-1199 rule (23 units) stays.
Math: inner 1070 - 48 padding - 2 border = 1020 px, 1020/1154 = 0.884 px/unit, plan 1020 x 426 px; cover = 100% of the content box; largest blank run, room shapes only (D18): zone 2, 264 units = about 233 px (limit 240; piece 5).
Verification: implementer: Constraints checks; write `sz-fixes/blank.py` (outside the repo; Playwright + PIL): load the page at <width>, inject `.sz-g,.sz-n,.sz-w,.sz-b{display:none}` (D18: only room shapes count), screenshot `.gp-figure-body.sz-room`; a pixel is empty within 6 per channel of `--gp-plate` rgb(4 4 5); largest all-empty square by the DP method; cover = bounds of non-empty pixels over the content box; overlap as Constraints "Shots". BLANK 1920: cover at least 85%, square at most 240 px (D18; over it has no fallback: the phase stops and the measured px go to the owner), no overlap; on an overlap move the failing word or bar 10 units along its free floor (piece 4) and re-run, recording `D<n> (auto)`. SHOOT tag `p1`; pair with `room0`. `reviewer-light` on the diff. look-judge on the `p1` 1920 pair, Pass test statements (1), (2), (3) and whether the floor looks used (D18); FAIL after one nudge stops the run.
Reviewed: ready gate r1 (build, design, art), 12-17.

### 2 · Phone plan
Piece 6. Reads: body `svg.sz-port` (~190-300), CSS 107-125.
Deliverable: `svg.sz-port` viewBox `-1 -1 482 1154`, its group `transform="translate(480 0) rotate(90)"` (screen = (480 - plan y, plan x): 1 START at the top, the door end at the bottom, D13); fill and live order as phase 1 inside the group; the old `g.sz-b` (with EXIT DOOR) and `g.sz-n` outside the group deleted and rewritten upright, outside the group, one line each as phase 1: 1 START at (140, 246) (line about 103 units wide: numeral 25 + dx 8 + START 70, so screen x 88-192 = plan y 288-392, inside the free floor y 187-400 and clear of the chair at plan y 408-453; check: BLANK overlap; fallback: nudge), 2 REACH at (150, 640), 3 DEEP at (104, 1010); bars at x 60, y 735 (metric `M60 735H220`, ticks at 60, 140 (v-8), 220; labels y 717; feet `M60 781H206.3`, ticks 60, 133.2 (v-8), 206.3; labels y 763) (sheet `sk/gen_w.py` phone). CSS under 900: `.sz-port .sz-b text` 20px (was 26); numerals 64 and words `--gp-fs-6` (20) stay; the 600-899 `max-width: 480px` stays.
Math: inner at 390 = 390 minus the column's sides minus 2 x 8 px padding (`--gp-1`), about 340 px; 340/482 = 0.705 px/unit (live 0.557); words and bar text 20 x 0.705 = 14.1 px, numerals 45 px. Check: print the SVG's width at 390; if under 300 px (text under 12.4 px), raise words and bar text to 22 units.
Verification: implementer: Constraints checks; BLANK 390: cover at least 85%, square at most 190 px (D18), no overlap; fallback as phase 1. SHOOT tag `p2`. `reviewer-light`. look-judge on the `p2` 390 pair, statements (1), (2), (3) and whether the floor looks used (D18); FAIL stops the run.
Reviewed: ready gate r1 (build, design, art), 12-17.

### 3 · Words, record, last look check
Pieces 1, 7. Deliverable: the sr-only line becomes exactly: "Top-down plan of the game's one room: rows of storage cabinets, a table, the terminal desk and chair where the player starts, a second terminal and the exit door at the far end. Dashed lines split it into three areas: 1 start, 2 reach, 3 deep. Scale bars show metres and feet." (D15: "a table"). Heading, lead and caption unchanged. `.claude/rules/game-pages/sector-zero.md` FIG. 04 line (15) rewritten: flat top-down plan from the level's actors, no tags or dimensions, objects filled `--sz-fill` (#1f1e19) with cream edges, red zone numerals on each zone's floor, metre and feet bars inside zone 2, both SVGs carry every shape. Owner rules line 25 becomes: "Owner 2026-12-17: dimensions removed, metric + feet scale, red zone numerals; no tags or labels on the room plan (TERMINAL tags and EXIT DOOR dropped: "forget taging stuff"), no key list." The CSS comment above `.gp-figure-body.sz-room` is rewritten to the new markup: viewBoxes `-1 -1 1154 482` and `-1 -1 482 1154`, the classes in use (sz-p, sz-gf/sz-g, sz-s, sz-t, sz-o, sz-h, sz-f, sz-n/sz-w, sz-b bars), `--sz-fill`; no tags, no EXIT DOOR, no tag-anchor maths. MAP row only if MAP names FIG. 04 (grep).
Verification: implementer: Constraints checks; BLANK at 1920 (square at most 240 px) and 390 (at most 190 px) both pass (D18); SHOOT tag `p3`. look-judge on both `p3` pairs, statements (1), (2), (3) and whether the floor looks used (D18); the pairs go to the owner. `reviewer` on `git diff main...HEAD`. FAIL stops the run.
Reviewed: ready gate r1 (build, design, art), 12-17.

## Carry forward

- Phase 1 (35a07388): BLANK 1920 cover 99.6%, square 232 px, overlap none. `blank.py` lives in `sz-fixes/` (prints cover/square/overlap; ignores a 4 px edge band for cover). Bar paths unfilled by `.sz-room-plan .sz-b .sz-s { fill: none; }`. CSS comment already partly rewritten (viewBox, no tags); phase 3 finishes it. Body has a stray blank line where the tag spans were (phase 3 tidy). Shoot `room2`/`room3`, not `p2`/`p3` (D20).
- Phase 2 (fd777f4f): BLANK 390 cover 99.9%, square 175 px, overlap none; port width at 390 = 324 px.
- Phase 3 (116561a2): text only (sr-only line, rules lines 15/25, CSS comment, body blank line). BLANK 1920 99.6% / 232 px, 390 99.9% / 175 px, overlap none; gpbuild --check 0; pagecheck 0/0/0 both; SHOOT `room3` page errors 0; `reviewer` PASS on `git diff main...HEAD` (`sz-fixes/room3-review.md`). Look-judge does not run headless: the run chat judges `sz-fixes/room3-pair-1920.png` and `room3-pair-390.png` on Pass test (1), (2), (3) and floor used (D18), then sends both pairs to the owner.

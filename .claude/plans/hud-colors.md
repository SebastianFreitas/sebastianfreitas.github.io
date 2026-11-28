# hud-colors

Stage: done
Started: 2026-11-27
Procedure: `.claude/skills/plan/interview.md` (the interview), then `run.md` (state in `.claude/plans/<name>.state.md` while running).
Path: full (from Brief: filling the left wing adds things the visitor sees)
Size: at most 20 KB (10 KB on the light path), each phase at most 2.5 KB (interview.md "Plan size")
Interview: A done · B done · C done · 10 asked; ready gate passed 2026-11-27 (build reviews 1 and 2 applied) · missed: Hell before census under its range (D36); no contacts-0 x exists (D37); look-judge unavailable headless (D38); look proof approved without a judge (D39); record box assumed calm sT 929-944 but sT rides the plate slope (~868) (D40); every `--x` shot before 6968adad was at the bridge, so OPEN_X / D37 were measured at x 246000 (D43)
Questions: ask   <- or auto: phase questions never defer, the recommended option is taken (run.md "Phase questions")

## Brief (owner's words, verbatim)

> i wanna work more on the hud, doa a fable task to look at it all, and then look at the left wing, the problem with it is that there a lot fo empty space when we arent under effects, and we need to make the color proper in the full 2 wings, and use the 4 primary colors we decided on the gold for engine, white human, blue non human, red nose stuff chaos resonance artifact. i want this chat to make a plan, and then we build it with opus medium

(Run note, from the coordinator's brief: the build runs in this same chat on Opus medium once the plan is ready.)

## Pass test (what "done" means; judged by the `look-judge` or a named command)

Drafted from the Brief, taken by the owner 2026-11-27 (D17):
1. "Flying in calm space, the left wing looks as full as the right wing: I see no empty patch."
2. "On both wings I can tell who owns each monitor from its colour: gold engine, white human, blue non-human, red nose. I see no fifth colour."
3. "Nothing new on the left repeats the right wing, and every new thing is a real reading with a visual."
4. Colour census: drawn colours outside the palette = 0 on calm, `--site hell` and `--burn 2` (`tools/hudrec.py`, phase 1; the implementer runs it).
- Judged on: the tool's calm, `--site hell` and `--burn 2` shots (Carry forward); the `look-judge` on statements 1 to 3.
- Judge notes (every look check): the nose's cream belongs to the red nose monitor; a cold white pointer or mark on a gold or blue monitor is meant. Neither is a fifth colour or a wrong owner (D27, D34).

## Scope

- In: `js/hud/hud-c25.js` (the wing painters `paintLeft`, `paintSig`, `paintOutside`, `paintRight`, `paintShip`, `paintLife`; `leftNow`); `tools/hudshot.py` (one flag); the recorder, moved to `tools/hudrec.py`; `.claude/MAP.md` rows.
- Out (stays exactly as is): the nose as approved, with its cream scale, unread count, plates and every colour `paintSig` draws today (D4); the lamps' owner map (D10); the log, the span line and the size stepper (D9); every position, size and label text already on the wings; the open middle and the wing outline, including x 610-790, y 910-950 right of the slope (D5, D13); `js/hud/hud-models.js`, `js/bridge/`; `tools/bump.py`, a full `snap.py` capture and landing on `main` (the plan ends with the branch ready and the owner's "land" order).

## Current state (explored 2026-11-27; anchors drift, grep the names)

`js/hud/hud-c25.js` is 1352 lines, some over 1000 chars: grep, then read around the hit, never whole. Reference 2000x1009 at wing step 1: sketch px = screen px. Per-element colours and boxes: `research/hud-colors-00-intake.md`.

- Colours `:7-12`: `GOLD`, `CREAM 228,221,198`, `GREY`, `C_HULL` / `C_HULL_GLOW` (blue-purple), `C_TOP` (cold white), `C_MID = GOLD`, `C_NOSE`, `REDT`, `RED`; alphas `QUIET .42 / NORMAL .75 / BRIGHT .95`.
- Layers `:146-148`: `stat_` (static linework), `dyn` (slow: values, lamps), `dynF` (fast: sweeps, traces). Helpers: `text`, `line`, `dot`, `W_(str, size)`, label size `LBL()`.
- Shots: the default (calm) shot sits at the first mark, so it holds one contact (`E 1`, `1,387 m`, `sites 0`). The page clock is stopped: a tool runs frames with `page.clock.run_for`, never a page timer.
- `report()` (`:1342`, printed by the shot tool) lists text overlaps in `left.boxes` / `right.boxes`; as landed it already lists five, which the `hc-before` output holds.

## Open items

- review leftover: with two dim rim marks the inside of the sonar dial is still bare in open space (design review); the owner judges it at the phase 4 stop.
- review leftover: the calm rings assume a 22,000 m rim, the true range is 21,190 m (4%); as landed, untouched.
- review leftover: `leftNow` reads `Bridge` itself (`:1004`), though instruments.md says env and shared models only; as landed, the new readings follow its pattern.
- review leftover: at Hell a lane's trace band is 5 px; built as written, the phase 3 look check and the owner judge it.
- review leftover: Must stay has no counting tool; the reviewer's diff and the pairs carry it.
- review leftover: a rim mark at el 50 to 56 can touch the near value's key diamond by 1 px; the phase 4 look check sees it.

## Decisions (while asking; folded into the phases in Part C; `(auto)` = taken while running)

D1 to D35 are folded in (history: `git log` on this file). New ones start at D36.

- **D36 (auto):** Hell's before census reads `outside` 140 (76/64), 5 under the 145 floor; every offender is `CREAM`, so boxes and parser are sound (the plan's fault signs are another colour or 0), and the 30 s settle likely changed the scene from the unwaited record. Accepted as the before; later phases compare against `hc-before`, not the 2026-11-27 numbers.
- **D37 (auto):** no camera x gives `contacts 0` (4 tries, always 1, likely the next-beacon bearing); the plan's fallback takes the fewest: `OPEN_X` = 187720 (`contacts 1`, `sites 0`).
- **D38 (auto):** phase 2's look-judge could not run headless (agent type `look-judge` not registered in the session; a `researcher` stand-in is refused PNG reads by the Read hook); the look check passes to the supervisor with Q1, which runs the judge before asking the owner.
- **D39:** the owner approved phase 2's look proof (one white on both wings, cream only on the nose; crude record lanes and rim mark) from the calm, Hell and burn pairs, verbatim: *"all good take recomended continue"*. No look-judge ran (D38).
- **D40:** the field record is a fixed box: `yB` at the calm foot (~925, above the first contact text at 944) whatever the plates do; near a site the plates draw over the record's lower part only where they stand, and the record yields there (D11). Owner's answer to Q2, verbatim: *"1 Fixed box (Recommended)"*. Overrides phase 3's `yB = sT - 4`.
- **D41 (auto):** phase 3's look-judge could not run headless (as D38); the look check on the calm and Hell pairs passes to the supervisor with Q3, which runs the judge before asking the owner. The record clips at the drawn plate top `LF.plT` (calm 939: no clip; Hell 892), not `sT - 4`: Hell's upper plate rows are hidden, so `sT` (824) is the zone's top, not a plate's.
- **D42:** the owner approved phase 3's field record (two 30 s traces, chaos above unfrm, fixed at the calm foot, Hell's plates over the lower lane) from the calm, Hell and burn pairs, verbatim: *"1 Approve (Recommended)"*. No look-judge ran (D41).
- **D43 (auto):** `tools/hudrec.py`'s ARM dispatched `site:genesis-done` with no detail, so `bridge-panel.js:312` put `Bridge.camX` back to `LAND.bridge` (246000) before every recorded frame; ARM now passes `{camX: Bridge.camX}` (6968adad). Every `--x` shot before it (hc-before, hc-p2, hc-p3 `x187720`) was really at the bridge, so D37's `contacts 1, sites 0` at OPEN_X is unproven, and phase 4's `x187720` pair compares two places. Real x187720 now shows the signal mark and text.
- **D44:** the owner approved phase 4's last look (out-of-range signal and site marks with distances on the left dial's rim, blips fading into the rim near range) from the calm, Hell, burn and x187720 pairs, verbatim: *"1 Approved (Recommended)"*. No look-judge ran.

## Initial idea (full path, Part B; prose, beginning to end, as the owner experiences it)

In calm space at 2000x1009 both wings read in four colours with grey labels, and each of the left wing's two empty frames holds a live reading (Brief; D14-D16). Nothing moves or changes size outside those two frames.

### Piece 1 · Right wing, one white
Every number takes its monitor's colour: gold on the engine monitors (thrust heat's 12 strokes too), cold white on life, blue on `hull 100` and `fin 100`. The titles `life`, `ship`, `hull stress` turn grey like every other label. Cream pointers and marks (thrust pointer, hot zone, weakest cell) turn cold white so they stand out on any monitor; a lit lamp's tag takes its lamp's colour. Nothing moves or changes size.

### Piece 2 · Left wing, one white
Outside `rad 0.029`, `g 0.00`, `ext -91°` and the sound monitor's bars turn cold white. With a contact, the locked diamond, its key beside the near value and the faint ghost dots turn cold white too. Locator, speed, drift and lamps are already right. After pieces 1 and 2 cream is on screen only on the nose.

### Piece 3 · The field record (plate column)
Two thin red traces in two lanes: `chaos` (how incoherent space is) above, `unfrm` (how unformed) below. Each lane has its grey label at the left and its number (`0.50`, `0.64`) at the right, the live end, small, in the trace's red, and under them the last 30 s scrolling toward the nose with a dot on the newest point. As you fly the lines bend with the place; near a site they jump. Parked, both numbers hold still, the `unfrm` line is level and the `chaos` line carries the ship's own sensor noise: rougher the more incoherent space is, about 5 px either way in calm space. Near a site the plates stack up from the foot and the record squeezes into what is left above them: lanes about 50 px tall when calm, 17 px at Hell, gone under 12 px.

### Piece 4 · Beyond range (sonar face)
The dial is no longer bare when nothing is in range. The nearest unread signal sits on the rim, on its side and at its own height, as a dim blue copy of the blip it will become, with the span line's distance for it (`4.9 Gly`, `12 AU`, `unknown`) just inside. The nearest known site sits at the east or west end of the foot line, hollow if already met, with its distance in the dial's metres (`87k m`) one line above the `W n` / `E n` count there. Fly toward one: at 21,190 m (the rim, just past the `20k m` ring) it becomes the real blip 8 px inside the rim, brightening over the next 1,271 m instead of popping, and slides inward as today. When both lie the same way, the other half of the dial stays as today.

### Piece 5 · What stays
Everything under Scope, Out.

## Walk-through (one line: the pieces were shown together)

- Pieces 1-5 · That is it · D24

## Constraints (every phase)

- Four colours, each a monitor's owner: gold = engine, movement, power, fuel; cold white `C_TOP` = the human side and the normal sensing kit (air, cabin, radio, sound, gravity, radar); muted blue-purple `C_HULL` / `C_HULL_GLOW` = the non-human crew, lower hull, locator; red = the nose (resonance, chaos, artifact). No fifth colour; one base colour per monitor, mixing allowed; labels grey, one label size; lit lamps in their owner's hue; a pointer or mark that must stand out is cold white on any monitor (D1, D2, D3, D7, D34).
- Wing bounds: nothing outside the wing outline, the open middle stays empty, no divider lines or boxes (D5).
- A fill is a real `env` or ship reading that is live in open space, visual first with its number on it, never a mechanic, never the word "magic"; the left wing is the outside and never repeats the right; a calm fill yields to the effect content that owns the same box (D6, D11).
- `.claude/rules/instruments.md` binds: copy it into each spec's Rules. `art-style.md` does not (D8).
- Look-phase verification (2, 3, 4), implementer: the tool (Carry forward), run `hc-p<k>`, `--pair hc-before`: calm, `--site hell`, `--burn 2`: exit 0 (a console error fails it); census `outside` = 0 on each, else recolour the listed offenders; `report()` lists no overlap the `hc-before` output does not. Then `look-judge` (Judge notes) on the pair pictures, statements 1 to 3 (or the phase's narrower set), with the phase's tuning fallback once; FAIL again stops the run.
- Owner's verdict (D12): no phase passes its own look. Once its look-judge passes, a look phase writes `Q<k>` in the state file (the pair pictures' paths; options "Approved (Recommended) / Change it (say what in Other) / Drop this piece"), marks its row `deferred Q<k> · partial <sha>` and ends. Every later phase Needs it, so the run stops at `Status: questions` and the supervisor asks (run.md "Answer"), sending the pictures. Approved: the supervisor sets the row `done <sha>`. Otherwise the words become a D and the row runs again. Never `(auto)`: the header stays `Questions: ask`.
- Shots are `--size 2000x1009`; pictures and JSON live in `snapshots/` (gitignored).

## Progress

| # | Phase | Kind | Needs | Rests on | Status |
|---|---|---|---|---|---|
| 1 | Census tool and the before shots | code | - | Brief | done 9c7a902c |
| 2 | Look proof: one white, crude fills | code, look | 1 | Brief | done 91fed7c1 |
| 3 | The field record | code, look | 2 | Brief | done e4b4753b |
| 4 | Beyond range, last look | code, look | 3 | Brief | done 6968adad |

Rests on: decisions still in the list, or Brief. Status: todo, done <sha>, deferred Q<k>.

## Phases

### 1 · Census tool and the before shots
Deliverable (one spec): `git mv .claude/plans/research/hud-colors-rec.py tools/hudrec.py` with a MAP row. Same call; the JSON now goes beside the PNG in `snapshots/<run>/`. Add:
- The census, printed after each shot: `census: <shot> left <n> right <n> outside <n>`, then the first 12 offenders (colour, kind, box, text); all of them go to `<shot>-census.txt` beside the JSON. A wing op has its box centre at y >= 700 and x < 777 (left) or x > 1224 (right) (the log runs 777 to 1224, `hud-c25.js:869`). The size stepper is skipped: box centre inside x 12-97, y 727-752 (its tab, 5 ops). Palette, by rgb at any alpha (`col` is `#rrggbb` when opaque, else `rgba(...)`): `GOLD`, `GREY`, `REDT`, `RED`, `C_HULL`, `C_HULL_GLOW`, `C_TOP`, `C_NOSE` (`:7-10`) plus `46,50,84` and `70,76,120` (`BAR_AMB`, `:530`). Nose-only, allowed where the box centre is inside x 400-620, y 775-960 (D4): `CREAM`, `240,236,222`, `239,230,204`, `200,48,47`, `216,106,102`, `163,40,42`, `208,72,74`, `236,242,248` (`:571-573`; D31). `outside` = wing ops in neither list, `gradient` included.
- `--pair <before run>`: writes `<shot>-pair.png`, the before shot's strip y 700-1009 above this run's (Pillow, as `tools/snap.py`).
- In `tools/hudshot.py`: `--wait <s>`, one `snap.settle(page, s * 1000)` before the burn hold or the plain shot (`:115`): a burn shot stays 2 s into its burn.
- The before set, run `hc-before`: calm, `--site hell`, `--burn 2`, each with `--wait 30`. → phase decides: measure one shot's wall time; over 120 s use `--wait 10` everywhere and say so in Carry forward.
- `OPEN_X`: → phase decides: from `Bridge.activeMarks()` (`.cam`) and `BridgeSites.SITES` (`.x`), a camera x (what `--x` sets, `hudshot.py:74`) whose shot reports `contacts 0` and `sites 0` (start at the middle of the widest gap between marks); none exists: the x with the fewest contacts. Write it to Carry forward and shoot it into `hc-before` too.
Files: `tools/hudrec.py`, `tools/hudshot.py`, `.claude/MAP.md`; reads to design: the recorder, `tools/hudshot.py`.
Verification (implementer): the four commands exit 0; census numbers per shot. Expected before any HUD edit (recorded 2026-11-27 without `--wait`): every offender is `CREAM`; `outside` calm 139 (76 left, 63 right), Hell 185, burn 192, each within 40. Another colour, or 0: the boxes or the colour parser are wrong, fix them.
Reviewed: owner 2026-11-27 (D32)
Notes: done 9c7a902c. One `--wait 30` shot ~44 s, so `--wait 30` stays. hc-before: calm 76/63/139, Hell 76/64/140 (D36), burn 133/62/195, x187720 76/63/139; all offenders CREAM. OPEN_X 187720 (D37).

### 2 · Look proof: one white, crude fills
Deliverable, spec A (final): every cream op on a wing outside the nose is recoloured; a number takes its monitor's colour (D14). Gold: `28.1` V, `4.5` kW, fuel `100 %` and `full`, thrust heat `hot 80`, `0 %` and its 12 strokes. `C_TOP`: cabin `21.4°`, `g 0.00` (both wings), `o2` and its `21`, outside `rad 0.029` and `ext -91°`, the sound bars, and with a contact the locked diamond, key diamond and ghost dots (`:425 :459 :428`) (D19). `C_HULL`: `hull 100`, `fin 100` (`:801-802`; D18). `GREY`: the titles `life`, `ship`, `hull stress`. The rest are pointers and marks (about 36 on the right, 20 on the left): `C_TOP` on every monitor, never the monitor's colour (D34). A lit right lamp's tag takes its lamp's colour: pass `tc` at `:773` as the left does at `:375` (`lamp` falls back to `CREAM`, `:220`). Alphas, sizes and positions unchanged; `paintSig` untouched. Find them by grepping `CREAM` and the helpers that default to it, `head` / `big` (`:139 :141`), `edge`, `rd`, `lamp` (`:175 :198 :204`), in the six wing painters (D31); trap: `paintLeft :252`, `paintDrift :489` and `paintOutside :662` declare a local `GOLD = C_TOP`.
Spec B (crude stand-ins for pieces 3 and 4, replaced by phases 3 and 4; positions, colours and `o.rim`: read this plan's phase 3 Box and A lane bullets and phase 4 Dial line, Data, Signal mark, Site mark and Strength bullets): `leftNow` sets `o.rec = { cv: e.chaos, uv: e.future }` and `o.rim`; `paintSig` has no `env` and reads `LF.rec` (D31). After `sT` is known (`:541`), in that box, two lanes (`chaos` over `unfrm`), each with its label, its number and one level line at `cv` / `uv` (no history, no noise), only when the box is at least 26 px tall. In the dial, the two rim marks, each with its text, with no ramp, drop or lift rules.
Files: `js/hud/hud-c25.js` only (reads to design: it, the before JSON for boxes, those plan bullets).
Verification (Constraints, run `hc-p2`): Must stay: everything above y 700 and the log. Judge: the three pairs on statements 1 to 3; statement 1 passes when calm's plate column and dial each hold a reading (level lines and bare rim marks do); tuning fallback: an element the judge names as a fifth colour or a wrong owner is recoloured by spec A's rule.
Reviewed: owner 2026-11-27 (D32); round 2: spec B's plan reads, statement 1's bar
Notes: done 91fed7c1 (780a9fb4 one white, 91fed7c1 crude fills). Census 0/0/0 on all four hc-p2 shots, review PASS. Look-judge not run (D38); owner approved (D39). Signal mark drew in no shot (phase 4).

### 3 · The field record
Deliverable (one spec, replaces the crude lanes; piece 3; D15, D20, D21, D25):
- Data, in `leftNow` (`:1003`): two buffers of 300 beside `strBuf` (`:1001`), one sample per 0.1 s = 30 s. `unfrm` stores `e.future`. `chaos` stores `clamp(e.chaos + e.jitter * e.n1, 0, 1)`: `e.jitter` is 0.3 x chaos in open space (`bridge-env.js:94`) and `e.n1` is the ship's noise channel, -1..1, a new target every 0.25 s (`bridge-env.js:135-138`). The first sample fills both buffers with the live value. `o.rec` (phase 2) gains the buffers `c`, `u`, and `o.rep` (`:1084`) gains `rec: [chaos max - min, unfrm max - min]`; `leftSample()` has none and the painter draws nothing without it.
- Box: x0 402 (the near value ends at 396, `:457`) to x1 487 (the slope's edge at y 830 is 492.9, `LS :168`, minus half its 2.5 px line = 491.6); y 830 (the big `0.08` ends at 824) to yB = `sT - 4`. Lane h = (yB - 830 - 2) / 2; `chaos` on top (lamp order), `unfrm` below, 2 px between. Calm: `sT` 929 to 944, h 46 to 54. Hell: box 36, h 17. h < 12: draw nothing.
- A lane: its label (`chaos` / `unfrm`, `GREY`, `LBL()`) left at x0 and the steady number (`cv` / `uv`, two decimals, `LBL()`, `REDT` at `NORMAL` as the trace; D30) right-aligned at x1, both on baseline top + 9, in `dyn`. Under them the trace band, top + 12 to the lane's bottom, in `dynF`: 300 samples on x 402 to 485 (83 px, 3.6 per px), y = bottom - v x band, 1 px `REDT` at `NORMAL`, a 2.0 dot on the newest point (x 485) at `BRIGHT` (the speed trace's form, `:275`).
- Roughness: calm jitter 0.15 x band 34 to 42 px = 5 to 6 px peak. Check: after `--wait 30` calm, `left.rec[0]` in the tool's `report:` line times the band is 4 to 14 px; under 4 double the noise term, over 14 halve it (`D<n> (auto)`). `left.rec[1]` stays under 0.02.
Files: `js/hud/hud-c25.js`; reads to design: it and `js/bridge/bridge-env.js:86-143`.
Verification (Constraints, run `hc-p3`): an overlap `report()` adds in calm or Hell: lower yB 4 px more. The roughness numbers. Must change: x 400-490, y 828-945. Must stay: the rest of both wings against `hc-p2`. Judge: the calm and Hell pairs, statement 1 on the plate column; tuning fallback: the roughness rule.
Reviewed: owner 2026-11-27 (D32)
Notes: code done ad77f198, e4b4753b (fixed box yB 925, lanes 830-876 / 878-924, band 34; clip at `LF.plT`, in `report:` as `plT`: calm 939 no clip, Hell 892). Census 0/0/0 on four hc-p3 shots (`--wait 40`), left-wing overlaps 0. Roughness rec [0.285, 0.0095] x 34 = 9.7 px, noise term unchanged. Look-judge unavailable headless (D41); owner approved (D42).

### 4 · Beyond range, last look
Deliverable (one spec, replaces the crude marks; D16, D22, D23). Dial: CX 262.5, foot CY 930, half-width 128, height 112 (`:231`).
- Data, in `leftNow`: `o.rim = { sig, site }`, each set only at or past `HudModels.RANGE` (22,000 units = 21,190 m at `mpu`, `:1006`). `sig`, from `nu = nearestUnread()` (`:957`, `null` when all are read): `nu.dir`, `nu.mark.oy`, `nu.label`, `n = o.contacts`. `site`: the nearest `BridgeSites.SITES` entry with an `x` passing `o.sites`' gate test (`:1016`), with its `d`, side and `met`. In range the blip takes over on that angle, 8 px inside the rim (`:403 :455`).
- Signal mark: el = 12 + 66 x (1 - oy), clamped 12 to 78 deg (`:402`), at (CX ± cos el x 128, CY - sin el x 112). Glyph (D28), by `n`: 0 = filled diamond, half-size 4.3 (`:425`); 1 = hollow diamond 4.3 (`:450`); 2+ = dot, radius 2.1 (`:451`). Text: `nu.label` (never metres, D33), centred at (CX ± cos el x 102.4, CY - sin el x 89.6), baseline + 3.
- Site mark: (CX ± 128, CY - 4), diamond half-size 3.2, hollow when met (`:453-456`). Text: `Math.round(d x mpu / 1000) + "k m"` (`87k m`, as the ring labels, `:433`), aligned as the `W n` / `E n` count (x 138.5 / 386.5), baseline 916.
- Strength: marks `C_HULL_GLOW` at `QUIET`; text `C_HULL_GLOW`, `LBL()`, `NORMAL` (D29). Ramp (D28): a contact or site blip with r = d / RANGE (raw `Math.hypot(b)`, `|s.d|`) over 0.94 (the size clamp, `:421`) draws at its own alpha x k, k = q + (1 - q) x (1 - r) / 0.06, q = `QUIET` / `BRIGHT` (`:425 :450 :451 :456`).
- Rules: both on one side and el < 19: the signal's text centre lifts to y 899. A text within 4 px of a drawn blip is dropped, its mark stays. Marks in `dynF`, text in `dyn`.
Files: `js/hud/hud-c25.js`; reads to design: it and `js/hud/hud-models.js:13-45`.
Verification (Constraints, run `hc-p4`, plus a fourth shot `--x <OPEN_X>`; census 0 on all four is Pass test 4): an overlap `report()` adds: that text is dropped. At `OPEN_X` the JSON holds both marks and both texts (the signal's only at `contacts 0`), in calm the site's. Ramp: a shot at `--x 314660` (the ungated Watcher, `bridge-sites.js:28`: 336,000 - 21,340, east, r 0.97) draws its diamond at alpha 0.65 ± 0.03, else fix the ramp. Must change: the dial, x 130-396, y 816-932. Must stay: the rest against `hc-p3`. Judge: the four pairs, `OPEN_X`'s on statements 2 and 3 only (its bare dial is the owner's, Q4); tuning fallback: text the judge cannot read goes to `BRIGHT`.
Reviewed: owner 2026-11-27 (D32); round 2: `OPEN_X` and ramp checks
Notes: code de9e59b8 (rim marks, ramp, `rimDrop` in report), tool fix 6968adad (hudrec ARM reset `camX` to the bridge 246000 every frame: every earlier `--x` shot was really at the bridge, D43). Census 0/0/0 on calm, Hell, `--burn 2`, x187720, x314660. Ramp: Watcher diamond alpha 0.647 at r 0.97. x187720: both marks and both texts (`13 Gly`, `143k m`). Look-judge unavailable headless; Q4 to the supervisor.

## Carry forward

- Tool, every shot: `py -3 tools/hudrec.py . <run> --size 2000x1009 --wait 30 [--site hell | --burn 2 | --x <n>] [--pair hc-before]` (phase 1; `--wait 10` if phase 1 says so).
- `OPEN_X` = 187720 (`contacts 1`, `sites 0`; no x reaches contacts 0, D37). Wall time of one `--wait 30` shot: ~44 s (`--wait 30` stays).
- hc-before shot names: `hud-2000x1009` (calm), `hud-2000x1009-hell-claimed`, `hud-2000x1009-burn`, `hud-2000x1009-x187720`; census calm 139, Hell 140, burn 195, open 139 (left/right in phase 1 Notes).
- `tools/hudrec.py` hard-codes the nose colours `240,236,222` and `216,106,102` (not in `hud-c25.js:571-573`); the rest of the palette is read from `js/hud/hud-c25.js` at run time.
- Recorded before: calm `chaos 0.51`, `future 0.63`, `jitter 0.15`, `res 0.08`; Hell `chaos 0.22`, `jitter 0.22`, `res 0.40`.

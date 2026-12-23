# Mordrial finish: floating, a cloak like a flag in the wind, ready to merge

Stage: done
Started: 2026-12-21
Procedure: `.claude/skills/plan/interview.md` (the interview), then `run.md` (state in `.claude/plans/mordrial-finish.state.md` while running).
Path: light (one area, a finishing pass on a look he approved: no Initial idea)
Size: 20 KB at most, each phase 2.5 KB at most (interview.md "Plan size")
Interview: A and C done 2026-12-21 (light path: no B) · 4 asked, all as recommended (D12-D15) · open: none · missed: how were the hold numbers (43.4, 23.0) measured? (D16, D17); is 9 px enough while he casts and glides, and must waves start at the shoulders? (D20); why do the views differ after the deletions? (D21)
Questions: auto
Follows: `.claude/plans/mordrial-polish.md` (done; its D48-D64 record what was built).
Chat: a coordinator sub-chat (rules in Constraints).

## Brief (owner's words, verbatim)

Owner, 2026-12-21, via the cutscenes coordinator, to every warlock chat: "all these chats should go to fable high when we can, stop make a plçan for next steps to polish the characters and have opus make th ebuild based on the plan"

Owner, 2026-12-21, via the coordinator, for the plan: "our goal is to animate each warlock properlly and then merge it on on main" / "they must feel like their floating and the cloack moves like flags on the wing" / his correction right after: "wing i meant wind"

Owner, 2026-12-21, via the coordinator, his verdict on the five passes sent as `NEEDS VERDICT:` (before | after clips and stills in `snapshots/relay/mordrial-p5/`, one block per pass: size and chest line, dark lower cloak, the two seals, the breeze and ripple, flight / fall / lying): "i aprove the mordirla stuff"

Earlier words this plan still serves:
- 2026-12-17 (the look he asked for): "no you see i think he ended up 2 tall, yeah, we need to make all of him a bit smaller or a bit jsut thinner and we need to resome that weird lower bridtness part we did just keep him shorter but the top match that size  and tbh that chest thing looks horrible he should just have a line  like cadmus  and mordrials casting could be like 2 circles of power appearing above eahc of his shoulder, and we can focus on animating his moving cloakc to look good"
- 2026-12-17: "the goal is 2 make it look liek their flaoting in the sky the cloakc siwnign in the air bellow their feet get it?"
- 2026-12-18: "and you sending me stuff saying its done, but they dont even have motion? ur suposed to build everything into perfection and then show me the results" / "the cloakks the cloading show contsaly vibe with the wind"
- 2026-12-18: "aniamitosn are cool profesisonal stuff? not just dumb stretching? and dragging." / "i wan tthem to feel like flags you know" / "they fly dude"
- 2026-12-21: "you neeed to show me the end results of the current passes for me to give a verdict / epxlain problem, what the solution was then show me the image/video"

## Pass test (what "done" means; judged by the `look-judge` or a named command)

Drafted from the Brief; approved as Q1 (D12):
1. He floats: standing, casting and gliding his whole body rises and sinks slowly, seen even with the cloak covered; he never steps and never hangs still; lying after the fall he does not bob.
2. His cloak moves like a flag in the wind: waves run from the shoulders down to the free hem, it never rests, never stretches and never drags.
3. Both hold in all seven beats he plays (firstlock, cadmus, aelius, velindra, four, fifth, fall), and the look he approved on 2026-12-21 is unchanged.
4. Then the branch is ready to merge with the other warlocks: the switch gone, the tip a landing commit.
- Judged on playback, never single frames: the owner on the finished webms (`rpw` his whole 61.5 s part, `rpwz` close on the cloak), before left, now right; ahead of him the `--dump` numbers and the look-judge on 30 fps sheets.

## Scope

- In: `js/genesis/genesis-figures.js` (his look entry, his code in `drawWarlock`, the `GenFig.md*` switches), `genesis-saga.js` (his draw call, the chest point, the switch's readers), `genesis-ritual.js` (the switch's readers, phase 5), `.claude/cutscene/mainland.md` (his two sections), `.claude/MAP.md` rows.
- Out (stays as is): the Keep in Constraints; the other four warlocks and the Hound; every beat's timing and paths; Obrokxus, the orb, the MORDRIAL label; `tools/cshot.py` unless a shot needs a new flag (same commit); merging or rebasing a sibling branch.

## Current state (explored 2026-12-21)

- `h` = `hMd` = 0.117 G.H = 126.4 px at 1080 (saga 68). Only his look has `hover` and `hem` (figures 191, 194): `look.hem` means him.

## Open items

- None.

## Decisions (while asking; `(auto)` = taken while running)

- D1-D11 are folded: D1 the Path line; D2, D3, D7, D10 Constraints; D4, D5, D6, D11 phase 2; D8 phase 3; D9 phases 4 and 5. Owner, 2026-12-21, on the float clips ("1 = a, 2 = a, 3 = a, 4 = a"): D12 the Pass test as written; D13 float 9 px (`hover` 0.036, phase 2); D14 small hem lag (`trail` 0.5, phase 2); D15 `Questions: auto`. D16 (auto): flight swing = travel of the centred 1 s mean of `bxr`, centres fall 2-6.5 (how 43.4 was measured on 2026-12-21, rp5h; the raw max - min is another number); the tip gives 44.38, inside 5 %: held. D17 (auto, phase 1 fallback): no window gives 23.0 lying, so the hold is the tip's own raw 53.91 over fall 8.08-8.6 (the old round, started at the fall, met the breeze at another moment: 28.97 today; same code). D18 (auto, phase 3): the cost was over (33.7 ms a call), and the profile put it in mapping the same points again within one call, not in the stage ahead of the swing; so the one spec keeps mapped points for the length of a call (d83c4ab0) in place of caching `M0`. D19 (auto, phase 3): still over after it (4.82 against 0.5 ms), so recorded as the plan says and named in the phase 5 message; no second spec. D20 (owner, 2026-12-22, on the float clips before left | now right, via the coordinator): "Yes, finish it": the 9 px float and the flag as they are pass; the five judge FAILs of phase 3 are answered by him, phases 4 and 5 run as planned, and in phase 5 item 4 the float and the hem's lag go under Keep. D21 (auto, phase 4): the views `mf?2` differ from `mf?1` by a mean of 11 to 541 px a frame, and that is the capture, not the code: cshot runs `--eval` about 0.12 s into the beat, so with the switch null at load the cloak's springs started late in `mf?1`. Proof: the old code (5ab53a78) shot again the same way repeats `mfb1` at 0 px, and with `mdPolish = true` from load it equals the new code at 0 px in all five views (`mf?4` against `mf?2`, 302 frames). No line restored. D22 (auto, phase 5): local `main` (ff40e285, b701498a) was not merged in: it conflicts with this branch in the usage text of `tools/cshot.py` (`--fig`: `--eval` here, `half` pose there), and a conflict is the owner's to settle; the merge was undone, nothing of it is in the branch. Next free: D23.

## Constraints (every phase)

- Keep (the look he approved 2026-12-21; D2, D3): his size and the one chest line; the dark lower cloak; the two seals and their beams; the cloak's spring swing (1.5 s), gusts, 9 px ripple from shoulders to hem, straight sides; the glide with no steps; the flight (bob 0.03 h over 3 s, tilt 0.105 rad), the fall, the impact's 81 % overshoot, lying. The hem's swing in flight and lying (D16, D17) is held, never retuned. The chat's own still faults (lower cloak's edge, slit's notch, seals' size) are dropped: never built, never asked.
- The other warlocks, the Hound, Obrokxus, the orb and the label change by 0 px.
- Who runs what: the main session runs sheets and clips, in the background, as one chained command (`W` took 15.3 min: start it detached with a log, wait in the foreground); implementers run `--fig` and `--dump` only and read `data.json`. One `--eval` per run, parts joined by `;`.
- Look checks (D7): the `look-judge` runs in the chat, never headless, on 30 fps sheets, before on the left; motion is measured by `--dump`. A FAIL gets the phase's one fallback, then the judge once more; a second FAIL or a new fault goes to the owner as `NEEDS VERDICT:`.
- The owner sees finished webms only, once, in phase 5: no stills, no rough clips (owner, 2026-12-18).
- Sub-chat: read `.claude/project/sub-chat.md` and `cutscene.md` first in every window (a question ends the turn as `QUESTION:`, never `AskUserQuestion`; a picture message opens with `Kept:` and `Changed:`). What the owner is sent is first copied to `snapshots/relay/mordrial-finish/`. Opus builds; a design change goes back to the plan chat (owner, 2026-12-21).
- The branch never lands alone and merges or rebases no sibling (D10; owner, 2026-12-16: nothing lands until all five warlocks are done).

## Progress

| # | Phase | Kind | Needs | Rests on | Status |
|---|---|---|---|---|---|
| 1 | Before: numbers, sheets and clips at the tip | review | - | Brief | done |
| 2 | The float | code | 1 | Q2, Q3 | done ddcc435e |
| 3 | Motion look check and frame cost | review | 2 | Q1 | done d83c4ab0 (judges FAIL, owner passed it: D20) |
| 4 | One path in the figures file | code | 3 | Brief | done dacb5ce6 (edits in c8422a6c) |
| 5 | Finish: readers out, webms, ledger, landing commit | code, doc | 4 | Q1 | done 65f834db |

## Phases

### 1 · Before: numbers, sheets and clips at the tip
Kind: review; no code. It runs before any edit, so every later pair has its left side.
Deliverable, in order:
1. Main session: `W` as round `rpw0`.
2. Implementer: a box per view a-e and Z (`[min x - 110, min y - 230, max x + 110, max y + 45]`, e 170 for 110, clamped to the frame) and the hold numbers.
3. Main session, one chained command: the five views as rounds `mfa0` to `mfe0`, then `Z` as `rpwz0`.
Result: Carry forward "Measured", D16, D17.
Verification: implementer: the numbers above, written with the boxes into Carry forward "Measured". No look check: nothing is built.

### 2 · The float
Kind: code, one spec. Files: figures, saga. Needs 1.
Today (D4, D11): his body moves by `look.hover` 0.012 x h x sin(u), u = 2 pi G.t / 3.4 + ph (the code's `th` is the step phase): +-1.5 px, in every pose, lying too (figures 533). The hem does not trail it: `hemLift` (532) reads `wm.vy`, taken from the `y` argument (495) ahead of the hover, x `o.air`: 0 px on the ground.
Deliverable; one amplitude `A = look.hover x h x k` (px):
- `hover: 0.036` (look entry 191; Q2): 2 A = 9.10 px end to end, top speed 2 pi A / 3.4 = 8.41 px/s. The period, the flight bob (in flight the two add, up to +-(A + 3.8) px) and the tilt stay.
- Fade (D5): the draw call (saga 148-152) passes `float: 1 - clamp(Math.max(S.mdFall, S.mdSlump), 0, 1)`; `k = o.float ?? 1`: 0 from the buckle (fall 7.48 s) on, so lying he does not bob (today 3 px). The seals ride with him; their beams (saga 138) trail by at most 8.41 / 30 = 0.28 px: left.
- Trail (D6, Q3): the hem answers the body as the cloak's own spring would (period 1.5 s, zeta 0.3, figures 515-519). At 3.4 s: r = 1.5 / 3.4 = 0.441, gain 1 / sqrt((1 - r^2)^2 + (0.6 r)^2) = 1.18, lag atan(0.6 r / (1 - r^2)) = 18.2 deg = 0.17 s. Closed form, safe on a seek: `fy = A sin(u)` (px up); `tl = look.trail x A x (0.1205 sin(u) - 0.3684 cos(u))`, added to `hemLift`, so `Mw` (638) lifts each hem point by tl x its weight. `trail: 0.5` gives the lowest point (weight 2) the spring's full answer: 0.3876 x 2 A = 3.53 px end to end against the body; the back corner (weight 1.347) 2.38 px, 1.3 % of its 94 px side (`lb`, `lf` do not show it: rest takes the same lift).
- `wm.fy` and `wm.tl` join the dump fields (648-655). The chest point the lash aims at (saga 328) rides the float: minus `(GenFig.wkMem.md.fy || 0)`.
Verification, implementer (every run with the `--eval`):
- `--beat cadmus --t 5,8.4 --fps 30` with `E`: fy max - min = 2 A = 9.10 +- 0.05 px; tl max - min = trail x 0.3876 x 2 A = 1.76 +- 0.05; fy + 2 tl peaks 5 +- 1 frames after fy and spans 1.18 x 2 A = 10.73 +- 0.1. A miss: fix the code.
- `--beat fall --t 7.2,8.6 --fps 30` with `E`: fy and tl are 0 +- 0.05 from 7.5 s on.
- `--fig cadmus`, `aelius`, `velindra` as round `mff0` before the edit, then as `mff1 --pair mff0`: diff px 0.
- Main session: `W` as `rpw1`. Then an implementer: `rpw1` against `rpw0`, frame by frame: `bxr`, `fxr`, `wxf` within 0.5 px, `lb`, `lf` within 0.005 (the float moves only y), so flight and lying hold (D3). A frame over is a leak into x: fix the code, never retune the cloak.
- `reviewer-light`.

### 3 · Motion look check and frame cost
Kind: review; one code spec only if the cost is over. Needs 2.
Deliverable:
1. Frame cost (D8), implementer, in `tools/jscheck.py` (real clock; cshot's is frozen): 121 `GenFig.drawWarlock` calls for him (key `md`, h 126, `Gen.t` stepped 1/12 s over 10 s: walk to 3.6 s, stand, cast from 5.25 s), `performance.now()` summed, the median of 5 repeats, with `GenFig.mdPolish` null and true. On minus off at most 0.5 ms a call (the sums' difference / 121; 8 % of the owner's 6.06 ms frame at 165 Hz): both numbers to Carry forward. Over: one spec caches `M0`'s per-point stage ahead of the swing, timed again; still over: recorded, D (auto), named in the phase 5 message.
2. Main session, one chained command: the five views as `mfa1` to `mfe1` (phase 1's boxes), then per view `py -3 tools/cshot.py mainland mfa1 --sheet pair --row "a stand | mfa0:sheet.png mfa1:sheet.png 1"`, which writes `rmfa1/pair.png`. A sheet over 2000 px tall goes in parts `pair1`, `pair2`, ... of r = floor(2000 / th) rows, th = box height + 14: both crops get `=0,<j r th>,<sheet width>,<the lesser of (j + 1) r th and the sheet's height>`. If a cache was built the views are shot after it, and `W` as `rpw2 --against rpw1` shows 0 px on every frame.
Verification: `look-judge`, in the chat, one run per view, on all its pair pictures (before left; a cell is a fixed box of the screen: his rise and fall shows against its edge), given the Brief's words on floating and flags verbatim and phase 2's numbers. It judges Pass test 1 (a, one full float period: the whole body with hood and seals rises and sinks; b, c, half a period each: never still, the full rise being `fy` in `rpw1`, 9.10 +- 0.05 px over cadmus 1.3-4.7 and over fifth 0-3.5; d: the flight still reads as flight; e: lying, no bob), 2 (waves run from the shoulders to the hem in every row; the hem's lag reads as cloth following, not as stretch or drag) and 3 as far as five views show it (but for the height and the hem's lag nothing differs from the left side); "all seven beats" rests on phase 2's frame-by-frame numbers. 4 is not judged yet.
Fallback, once: a FAIL on 2 for stretch or drag at the hem: `trail` 0.5 to 0.25, D (auto); phase 2's cadmus dump again (tl spans 0.88; fy + 2 tl spans 9.79, peaks 3 +- 1 frames late), then `W` as `rpw1`, the five views and their pairs again. Any other FAIL would change an approved look or the float's size: `Status: blocked`, to the owner.

### 4 · One path in the figures file
Kind: code, two specs. File: figures. Needs 3: it deletes the old look, so it runs only after the look check passed (D9).
First the implementer shoots `--fig mordrial --pose stand,walk,cast`, both faces, with `--eval "GenFig.mdPolish=true"`, as round `mfg0`, and `--fig cadmus`, `aelius`, `velindra` as `mfh0`.
Spec A, the unpicked sketches: the four `GenFig.md*` nulls and `mdv` (7, 8, 10) go; each `F.mdv("<flag>", pick)` becomes its pick: size "a" (557, 588-589; `cpy` at 656 = 1.10 - 0.1745), chest "a" (378-379, 967-968; the chest fallback goes), circles "a" (482, 967, 1042-1044); low: the "e" repaint (1017-1025) runs always, the "d" branch (999 on) and the a-c branch (1026-1034) go, `lowMap` (376) stays.
Spec B, the old look: every `F.mdPolish` test (403, 481-482, 498-499, 526, 530, 559-560, 589, 604, 639) becomes true for `look.hem`, and the branch it guarded against goes (his step bob, the step-timed hem, the old lean); nothing another warlock draws with is touched. Line 9 becomes `window.GenFig.mdPolish = true;` and stays one more phase (saga and ritual read it). `mdWind` (6) stays: figure shots use it.
Verification: implementer: `mfg1` without `--eval`, `--pair mfg0`: diff px 0 on all six; `mfh1 --pair mfh0`: 0; grep `\bmd(Size|Low|Chest|Circles)\b|mdv\(` in `js/`: no hit (saga's `mdChestX`, `mdChestY` are another thing); `mdPolish` in figures: line 9 only. Main session: the five views without `--eval` as `mfa2` to `mfe2`, each `--against` its `mf?1`: 0 px. `reviewer` on the diff. A diff over 0 is a live line removed: restore it. No judge: identical by number.

### 5 · Finish: readers out, webms, ledger, landing commit
Kind: code (one spec) and doc. Files: saga, ritual (figures: line 9 only). Needs 4.
Deliverable (D9, D10), in order:
1. Spec: each reader of the switch becomes its true arm: saga 138 `const sp = mdSealsPrev;`, 286 `seals: mdG.seals`, 328 the `0.1745` arm only; ritual 251 `if (!gems.mdG.seals)`, 332 `!(i === 0 && gem.seals)`. A branch that then serves nobody goes; one another warlock uses stays. Figures line 9 goes; no comment names the switch. `reviewer-light`.
2. Main session, one chained command, no `--eval`: `W` as `rpw` with `--against rpw1`, then `Z` as `rpwz`.
3. `P` for `rpw0` | `rpw` and for `rpwz0` | `rpwz`.
4. Ledger `.claude/cutscene/mainland.md`: in `Mordrial's look [firstlock]` the older Keep lines that the 2026-12-21 approval replaced go and Keep says what he approved (Constraints, Keep); `Mordrial's fall [fall]` gets its Status and Keep rewritten to the approved flight, fall and lying (D16, 81 %, D17). The float and the hem's lag go under Status as built, waiting for his verdict; never under Keep before it.
5. MAP: the `genesis-figures.js` lines (403, 489) name the look's `hover` and `trail`, `o.float` and the `wkMem.md` dump fields. No row names a switch.
6. Last commit, the landing commit (playbook "Commit messages"): `git commit --allow-empty -m "Mordrial: floats, flag cloak, two seals, new flight and fall" -m "- ..."`: no round numbers or decision codes; the body says what the viewer sees.
7. The turn ends `NEEDS VERDICT:` with the two pair clips and each change as problem, solution, clip: the float (3 px read as standing still; now 9.10 px), the hem's lag, lying with no bob, the frame cost, every D (auto). On his OK: the float's Keep lines in the ledger, the landing commit again at the tip, then `DONE:` with `claude/warlock-mordrial-acd353` ready for the warlock-merge chat, nothing still running. Told to the coordinator, not asked: every warlock branch rewrites the same bob and hover lines of `genesis-figures.js` from base d7100545, so this one should merge first (his code is keyed on `look.hem`, no global switch). On a no: his words go to the plan chat; nothing is built here.
Verification: implementer: grep `mdPolish` in `js/`: no hit. `rpw` AGAINST lines: 0 px on all 1846 frames: over all seven beats the removals changed nothing drawn (a miss: restore the line). Pass test 4 by command: that grep and `git log -1`. 1-3 stand on phase 3's judge, the pictures being identical by number.

## Carry forward

- Names: figures, saga, ritual = `js/genesis/genesis-figures.js`, `genesis-saga.js`, `genesis-ritual.js`. Line numbers are the tip's on 2026-12-21: after an edit grep the name.
- His part, seconds from firstlock: firstlock 0-6.8, cadmus 6.8-16.8, aelius 16.8-25.4, velindra 25.4-36.4, four 36.4-42.4, fifth 42.4-52.9, fall 52.9-61.5. He casts cadmus 1.32-4.69, stands uncast cadmus 5-10, glides fifth 0-3.6; fall: flight (a hover in the air) to 6.71 s, impact 7.31, buckle 7.48, lying 8.08-8.6.
- No run needs `--eval` since phase 4. The base for a view `a` to `e` is now `mf?2`, never `mf?1` (D21); `W` starts before he appears, so `rpw1` stays its base. Output: `snapshots/cshot/mainland/r<round>/` (`sheet.png`, `frames/`, `data.json` = `[{t, at, value}]`, `clip.webm`); a run replaces its round's files. `--crop` cuts the sheet's cells and the clip, never `frames/`, which `--against` compares.
- `E` = `--dump "(m => m ? [Gen.t, m.x, m.y, m.bxr, m.fxr, m.wxf, m.lb, m.lf, m.fy, m.tl] : null)(GenFig.wkMem?.md)"` (null until he appears in firstlock: scripts skip those frames): foot line x, y (px; the float is not in y); back and front hem corner x in his frame; the ripple's offset at the front corner; back and front side length over rest; the float's offset and the hem's lift at weight 1 (null before phase 2).
- `W` = `py -3 tools/cshot.py mainland <round> --beat firstlock --t 0,61.5 --fps 30 --clip --cols 16 --cell 120` with `E`: his whole part, 1846 frames. Rounds `rpw0` (tip), `rpw1` (float), `rpw` (final).
- `Z` = `W`'s command with `--beat cadmus --t 1.3,8.2 --crop <box Z>` and no `E`: close on the cloak (the seals, the cast and its fade, the standing breeze, two float periods; box about 540 px, so `P` shows it 1.8x). Rounds `rpwz0`, `rpwz`.
- Views = `py -3 tools/cshot.py mainland <round> --beat <beat> --t <a,b> --fps 30 --crop <box> --cols <n> --cell <box width>`, n = the lesser of 8 and floor(1192 / box width), so a pair fits cshot's 2400 px `--sheet` limit unscaled (widest: c about 830 px, d at most 560, so n >= 1): a stand `cadmus 6.5,9.9`; b cast with the seals up `cadmus 2,3.7`; c glide `fifth 1.5,3.2`; d flight `fall 3,4.7`; e impact and lying `fall 7.2,8.6`. Rounds `mf<view><k>`: 0 the tip, 1 the float, 2 one path.
- `P` = `ffmpeg -y -i <before>/clip.webm -i <now>/clip.webm -filter_complex "[0:v]scale=960:-2[a];[1:v]scale=960:-2[b];[a][b]hstack" -c:v libvpx-vp9 -crf 24 -b:v 0 snapshots/relay/mordrial-finish/pair_<now>.webm` (make the folder first). ffmpeg is on PATH.
- Measured, phase 1: boxes a 970,274,1300,552; b 738,274,1004,552; c 778,292,1556,572; d 530,138,948,482; e 1226,214,1920,568 (clamped right); Z 736,274,1276,552. `--cols` a 3, b 4, c 1, d 2, e 1. `rpw0`: he appears at 3.07 s (92 null frames); flight 44.38 (D16), lying 53.91 (D17); `fxr` span cadmus 5-10 29.36; `wxf` peak to peak over any 1 s of flight 9.06-9.65; `lb` 0.976-1.026, `lf` 0.979-1.023 (13 % of frames outside 0.985-1.016, which was read at five times only); `y` span cadmus 5-10 0.09. Phase 2 (`rpw1`, ddcc435e): `fy` 9.10, `tl` 1.76 px end to end, both 0 from the buckle on; against `rpw0` at most `bxr` 0.24, `fxr` 0.24, `wxf` 0 px, `lb` 0.0015, `lf` 0.0011, x and y 0. Phase 3 (headless Chromium, `run.js`, median of 5, ms a call): before the cache off 8.45, on 42.1, on minus off 33.7; after (d83c4ab0) off 4.36, on 9.18, on minus off 4.82, over the 0.5 limit (D19). The new look after the cache is 0.73 above the old look before it. A headed Chromium with a GPU gave 4.9 / 22.3 before the cache; not timed after it, nor in Firefox. `rpw2` against `rpw1`: 0 px on all 1846 frames.

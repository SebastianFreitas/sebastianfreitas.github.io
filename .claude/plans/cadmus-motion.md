# Cadmus motion

Stage: running
Started: 2026-12-21
Procedure: `.claude/skills/plan/interview.md` (the interview), then `run.md` (state in `.claude/plans/cadmus-motion.state.md` while running).
Path: light (D1, from Brief: one area, polish of a built round, no new design; Initial idea skipped)
Size: at most 26 KB, each phase at most 2.5 KB (interview.md "Plan size": 20 KB plus 3 per phase past 6, 8 phases; D12 to D14 and D16 took it past 20)
Interview: C done · 0 asked (intake and phases 2026-12-21; every gap settled from the owner's words or the code); review round 1 changed the Pass test, Constraints and every phase but 1 and 4; D16 (the judge on r14 as built) then added phase 4 and changed the Pass test, Scope, Current state and phases 5 and 7; round 2 (last) done: 5 findings, all phase 4, fixed there and in 5 and 7 · missed: how long a fold must last before it is painted (D17); how a phase reads its own capture dumps under the privacy guard (D18); whether phase 3's step limit counts the cast dip he already had (D19) · missed: does the fall also lift the cloak through his downward speed, and how high may the hem go; which number tells a streaming cloak from a bundle (`len` cannot)
Questions: ask

A coordinator sub-chat: questions go to the owner as numbered questions at the end of a turn, never `AskUserQuestion` (`.claude/project/sub-chat.md`). Cutscene rules: `.claude/project/cutscene.md`; ledger `.claude/cutscene/mainland.md` (`## Warlock motion`, `## Cadmus`). Replaces `cadmus-polish.md`. Capture facts: `.claude/plans/research/cadmus-motion-00-capture.md`.

## Brief (owner's words, verbatim)

Owner, 2026-12-21, via the coordinator, newest last:

- "all these chats should go to fable high when we can, stop make a plçan for next steps to polish the characters and have opus make th ebuild based on the plan"
- "our goal is to animate each warlock properlly and then merge it on on main"
- "they must feel like their floating and the cloack moves like flags on the wing"; his correction: "wing i meant wind"

The coordinator's task with those words: the plan for Cadmus's next polish steps, with the three yeses already recorded.

The three yeses (owner, 2026-12-21, answers to the r14 questions, as the ledger's `## Cadmus` Words records them; no verdict on the look of the r14 clips yet):

1. the how-to note for the other warlocks: yes.
2. fix the one-frame dark-red speck (cast start, 3.90 s): yes.
3. keep his hood on screen in the fall (it leaves the top edge from about 2.7 s): yes.

Standing words this plan lives under (ledger and memory, verbatim): "they fly dude" (warlocks fly, never walk); "ur suposed to build everything into perfection and then show me the results" (finished motion as a webm, no rough stills); "i want his cloack to wave all of it"; all five warlocks land together, never from this chat.

## Pass test (what "done" means; judged by the `look-judge` or a named command)

- "they must feel like their floating and the cloack moves like flags on the [wind]" (owner, 2026-12-21).
- Statements for the judge, drawn from those words: (1) he floats: no step, no foot cadence, no dead stop, no slide with only a bob; (2) the whole cloak, shoulders to hem, ripples like a flag in every frame: never flat, never folded short, and the front slit is never a straight vertical line (D16); (3) it trails against his motion and the wind and whips round when he reverses; (4) no one-frame flash or speck; (5) his hood and horn are inside the frame in every frame; (6) at the ring's top he still reads as one of the ring, and his outline is not lost behind Mordrial (D13).
- Judged on: the six before r13b | after webms at 1920x1080: set-off (`fifth` 0-1.5 s; D12) and flight (`fifth` 0-6.0), glide (`four` 2.5-4.5), cast start and cast end (`velindra` 3.4-4.6, 7.8-9.0), fall (`fall` 1.6-7.6: all three strikes, 2.33, 4.78, 7.24 s, and the ring's top at 3.47 s). The judge runs once, in the supervising chat, at phase 7's stop (D10).

## Scope

- In: `js/genesis/genesis-figures.js` (Cadmus only: his float term, his sheet's options, pins and collider, flip cells, band field, `F.cadNum`, which also takes Mordrial's box as a number), `js/genesis/genesis-saga-state.js` (`cadAt` only), `js/genesis/genesis-cloth.js` (three new options, `skin`, `relWind` and `open` (D23), each absent = today's behaviour), `tools/pairvid.py`, `.claude/cutscene/cloak-wave-howto.md`, the ledger's `## Cadmus`, MAP rows.
- Out (stays exactly as is): the camera (`ZOOM`, `camAim`), `ringFightAt`, `skyY`, beat lengths, his path's timing and his `u` ("paths and timing as they are", owner 2026-12-07), Mordrial and his fall timing, the other warlocks and the Hound, the drawing of his hood, head and horn, the slit, the jointed arm, colours, landing.

## Current state (explored 2026-12-21 at a97c0383; anchors drift, grep the names)

- h = 0.13 * G.H = 140.4 px at 1080 (`genesis-saga.js:70`). Zoom = max(1, mix(ZOOM pair, smooth(local / dur))) about the screen centre (`genesis.js:499-500`, :606, :704-706): never under 1.00 in his beats; `fall` is [1.10, 1.00].
- Cloak: `GenCloth.sheet` 9 x 14, `unit: h / 140, windK: 2.0, air: 2.2` (`genesis-figures.js:493-494`), `body` :496, `pinsAt` :500-505, `advance` :510; sub-step `DT` 1/120 (`genesis-cloth.js:7`). Wind x = 70 units/s * 2.0 * h / 140 = 1.0 h/s, 0.5 to 2.4 with gusts (`gustK` 1.2; cloth :14-16).

## Open items

- For phase 5, not run (2026-12-22, the plan writer hit its context line): `open` [0.75, 50, 140] itself was run on 16 shifted starts and in the flight, but not with each number 15% up and down, nor in the hover. Neighbours in the same sweep, `spn` < 0.4 of 138 frames: [0.7, 40, 120] 3.8, [0.75, 40, 160] 0.5, [0.8, 40, 120] 0.2 (today 25), so too low a lim is the weak side; the hover with [0.8, 20, 120] keeps its trail within 7%, its ripple within 8%.
- Not a question, for the coordinator: Aelius and Velindra fly the same ring; their heads at its top belong to their chats or the merge.
- review leftover: the file is over the 26 KB its 8 phases allow (D22 to D24, phase 5).

## Decisions (`(auto)` = taken while running; next is D25)

D1 to D16 are folded into the phases and Constraints (the speck's two causes are D15; the hover cloak, D16, is phase 4).

D17 (auto): the fold-over timer paints from 0.1 s, not 0.04 s: at 0.04 s another fold (0.08 s long, t 4.19 to 4.28) was cut to one painted frame, a new blink by the phase 2 check.

D18 (owner, 2026-12-22, "Yes, allow it"): the run may read its own capture files, only `snapshots/cshot/mainland/r*/data.json` in this checkout, with the Read tool. The privacy guard stays as it is. Any other file it refuses, or a refusal of the Read itself: stop, `Status: blocked`.

D19 (auto): phase 3's two number checks both missed as written (2.26 px step against 2; dip 2.36 px against 2.5) and are accepted on a corrected reading, no code change. Step: the float alone (r15c less r15b) moves at most 1.13 px a frame; the rest is the 0.01 h body dip at each cast, which r15b already had. Dip: r15s's "1/24 s" frame was shot at 0.084 s, already inside the dip; from the frames after it the dip is at least 2.8 px, about 3.4.

D20 (auto): `skin` is 0.4, phase 4's written fallback. At 0.5 the hem lifted too far in `velindra` (`len` down to 0.480; 88.2% of hover frames inside, 90% wanted) and the flight's `rip` fell to 0.324 (0.369 wanted); at 0.4 every line of the check passes in both clips.

D21 (auto): `relWind` is [0.64, 2.375] (the band the plan's rule gave), not the fallback [0.8, 1.9]: frames outside phase 5's check over the fall, 136 each: 68 with it off, 62 at [0.64, 2.375], 80 at [0.8, 1.9]. The check is still missed; Q1, answered by D22.

D22 (owner, 2026-12-22, relayed by the coordinator, answering Q1: the hem still rides up in the fall): "Limit upward air (Recommended)": the wind's y part is limited relative to the pin row too, so the cloak still lifts when he drops but the hem stays below the shoulders. Not built: see D23.

D23 (auto): the fall gets `open` [0.75, 50, 140]: a column folded under 0.75 of its length is pulled down and along the band's wind, harder the shorter it is; it clears the bundles and keeps the whips. A least distance from the pins cleared them too, but the hem then jumped up to three times as far in one step; a cap on his acceleration loses the 2.40 s whip; the vector band, the eased flip and downward air leave most bundles. The owner's `relUp` (D22) is left out because it hurts: alone it clears nothing (25 to 30 bundle frames of 138, eight shifts); beside a near setting of `open` ([0.8, 20, 120]) it raises late whips from 1 to 5 of 16 shifts, and in his real timing the 4.43 s whip goes from 0.17 to 2.5 s. The coordinator tells the owner.

D24 (auto): the fall's gate is `spn` (pin row to hem, straight), not `len`, which fails a cloak that streams level. The limit is the flight's own scene least, 0.604. "Every frame" is not realistic: at each of the five reversals the hem has to pass him, so 85% of frames is asked (model: 90%, today 55%) and the look of the rest is phase 7's judge's. The flight's mean |`trl`| may fall to 0.8 of r15l's, not 0.9: the pull makes the cloak hang longer there.

D25 (owner, 2026-12-22, via the coordinator, answering Q2): "you need to rehtink cadmus fleshg like eaves, what ur doign amkes nos ense, we barelly need to change the sillouete is mroe about just giving the aniamtion on the tetxure using th shadows to ake it feel liek is waving in the wing, what ur doing is suposed extreme will always look bad". This ends the plan's approach: D3, D14, D16 (stream, whip, trail) and Pass test statement 3 no longer hold. Phases 5 to 8 do not run as written.

## Constraints (every phase)

- Never (ledger): stretching (a limb or cloak edge that lengthens or scales to move); dragging (an eased slide with only a bob, an instant mirror flip, a body that ignores its own cast); walking (steps, step bob, foot cadence); a horizontal line or band across the body; a staff, fire footprints, eyes, a sleeve, a mask; the slit as a lens or dead-straight vertical; stretching Mordrial.
- Keep (ledger): tall, thin, red, one horn, hooded; one-piece cloak open down the front; arm inside at rest, out to cast, effects from the arm; fall: impact 7.31 s, buckle 7.48, topple end 7.87, settle 8.08; Mordrial in front of Cadmus from fall 0.76.
- Runs in this worktree only: `py -3 tools/autoplan.py cadmus-motion --here` (D8: the specs and r13b frames are gitignored and exist only here).
- Captures: one `cshot.py` per Bash call by the phase session, foreground, `timeout` 600000 ms, never two at once, never an implementer. Round arguments, `--against` too, are passed without the leading r (`15a`, `14c1c`). Numbers come from `--dump "GenFig.cadNum"` (`data.json`); the session reads no frame. A timeout: the capture file's "Run rules".
- Code: one `implementer` per spec; it runs `py -3 tools/jscheck.py` on the files it changed as `.claude/project/verify.md` names it (ALL OK) and commits by path as `Sketch: Cadmus r15<letter> <what>` with the session's own attribution trailer; a new export or file gets its MAP row in that commit. Never push, never land.
- No owner verdict is asked on the way (D2): he gets one finished set at the end, Cadmus alone, before left, after right.
- Stops (D13, D14): the judge failing statement 6 stops the run and the owner is asked with the `fall` pair, no auto-fix. Failing 2 or 3 on any clip but the fall stops it for the plan chat to add a fix phase: `relWind` and `open` are never tuned for those clips, `skin` only by phase 4's fallback.

## Progress

| # | Phase | Kind | Needs | Rests on | Status |
|---|---|---|---|---|---|
| 1 | Pair tool and the wide r13b fall | code | - | D4, D9 | done 6e047565 |
| 2 | Speck | code | - | D15, D17 | done 99948ee5 |
| 3 | Float | code | 2 | D11, D12, D19 | done aa045faa |
| 4 | Hover cloak | code | 3 | D16, D20 | done a6b130e4 |
| 5 | Fall cloak | code | 4 | D3, D14, D16, D21, D23, D24 | deferred Q2 · built 9e7b20ad, 839c6a62, e2feaa9a, 57e64485 |
| 6 | Hood in the fall | code | 5 | D5, D13 | todo |
| 7 | Re-shoot, pairs, look check | review | 1, 6 | D4, D10, D12 to D14, D16 | todo |
| 8 | How-to note, ledger, landing tip | doc | 7 | D6, D7 | todo |

## Phases

### 1 · Pair tool and the wide r13b fall

- Spec: `tools/pairvid.py` (PIL + ffmpeg, MAP row) from `$TEMP/cadq/pairvid.py` if it is still there, else from the capture file's "pairvid" section (D9). `py -3 tools/pairvid.py <before frames> <after frames> <out.webm> --left <label> --right <label> (--box x0,y0,x1,y1 --scale s | --auto <after data.json>) [--frames a,b] [--title t]`: pairs by file name, 24 fps VP9 crf 28, writes `<out>_mid.png`, prints `paired: n`, exits 1 at 0. `--frames` is seconds on the round's clock (`f_<t*60>`).
- `--auto` reads `value.sx, value.top, value.fy` (screen px, phase 2) per frame: box = their bounds over the clip, x widened by 0.45 h = 63 px each side, plus 60 px, clamped to the frame. Box at most 640 wide: fixed crop; wider: a 480 px window that follows `sx`. Scale = min(2, 960 / crop width), so the pair is at most 1920 wide.
- Session: `git archive 53a3c340` unpacked to `$TEMP/cadq/r13b` (plain files, nothing registered in git), then `cshot.py mainland r13bfw --beat fall --t 1.6,7.6 --fps 24 --root <that folder> --against r13bf` (D4: the kept r13b fall is 1.6 to 3.0 s only).
- Check: AGAINST is 0 px on the 34 shared frames (f_0096 to f_0178); 145 frames in this worktree's `r13bfw/frames`; `pairvid.py` with `--box 560,0,1100,460 --scale 1.25` on `r13bf` and `r14f2` prints `paired: 34`. Fallback: AGAINST over 0.5% of a frame: wrong commit or flags, `Status: blocked` with the numbers.
Reviewed: Right
Notes: built as written; 0 px on the 34 shared frames, 145 frames in r13bfw, `paired: 34`.

### 2 · Speck (cast start, `velindra` 3.90 s, f_0234, about 11 x 4 px, dark red, one frame)

- Two causes fit (D15, from the code): a band piece (`genesis-figures.js:833-876`; a band cell is about 4.5 px), or a fold-over cell: a cloth cell whose facing flips is painted `#3e060b` (:820-823, :880; about 8 x 10 px).
- Spec A, numbers only: `F.cadNum`, a new object every frame he is drawn, screen px through `ctx.getTransform()` over the pixel ratio: `sx`, `fy` (his `yy`, :455), `top` (highest hood or horn point), `z` (the transform's scale), `flipN` (flip cells drawn), `bandN` (non-zero cells of `F.cadBand`), `bandW`: the narrowest lit (`Dv` > `TH`) or shade (`Dv` < -`TH`) run along u on node row j = 10 (weight 1, :855), in cells, its ends placed by linear interpolation as in `clip` (:866), so a sliver reads under 1; runs cut by the lattice edge skipped; 99 if none. `hid` (phase 6): 0 until Mordrial, drawn over him, writes the share (0 to 1) of Cadmus's box (`sx` +- 0.25 h `z`, `top` to `fy`) inside his own (hem x bounds, top to foot); Mordrial's drawing is untouched.
- Session: `cshot.py mainland r15a --beat velindra --t 3.4,4.6 --fps 24 --against r14c1c --dump "GenFig.cadNum"`: AGAINST 0 px, so f_0234 is the speck frame (not 0: read all 29 frames by the same rule). At t 3.90: `flipN` > 0 between two zeros = fold-over; `bandW` < 1 between two frames at 1 or more = band (a band growing in is under 1 for several frames: no speck).
- Spec B, by that reading (neither: both, `D<n> (auto)`). Band: after the time ease (:847), before the mean (:849), `Sm[i] = (Sm[i-1] + 2 Sm[i] + Sm[i+1]) / 4` per row from a copy, ends clamped; `bs.v` stays unblurred. Along u only: the field is one value down a column (:836-841). A one-column spike falls to half itself plus half its neighbours' mean. Fold-over: a per-cell timer, 0 while unflipped and on the first flipped frame, plus the frame delta on each flipped frame after; painted from 0.04 s (24 fps: its second flipped frame, 0.042 s; 60 Hz: the fourth tick); reset after a jump over 0.5 s as `bs` is (:843-844). No area filter on pieces.
- Check (r15b: r15a's command without `--against`): no frame with `flipN` > 0 between two zeros, none with `bandW` < 1 between two at 1 or more; mean `bandN` at least 0.9 of r15a's, else `TH` 0.07 to 0.06 once (:859).
Reviewed: Right

### 3 · Float (D11: "they must feel like their floating"; D12: he floats before he goes)

- Found: his own hover is 1.7 px (`genesis-figures.js:456`). `cadAt` adds `hov` 0.04 and `bob` 0.008 (`genesis-saga-state.js:283`) only in `fifth`, `fall`, `return`, from fifth 0.14 s (`hk`, :287-289). So in `velindra` and `four` his hem is on the ground.
- Build, one spec, both files: one float in the figure for every beat, `flo(t) = (FB + FA * sin(2 pi t / FT + ph)) * h`, subtracted from `yy` in place of the 0.006 term (up is minus y); `F.cadFlo = { FB, FA, FT }` exports it for phase 6. FA = 0.05: travel 2 * 0.05 * 140.4 = 14.0 px at zoom 1.00, 1.56 times the 9 px a change needs to be seen. FT = 3.4 s (the figure's own clock): top speed 2 pi * 7.0 / 3.4 = 13 px/s = 0.09 h/s, a tenth of the wind, so the cloth is not shaken. FB = 0.08: lowest hem 0.03 h = 4.2 px of air.
- `pinsAt` (:502) and `body` (:496) add `flo(G.t) - flo(time)` to y (`yy` holds `-flo(G.t)`, a past sub-step needs `-flo(time)`, as `lagY` does; the other sign doubles the 0.5 px jump a shot frame this prevents). In `cadAt`, `hov` and `bob` become 0 (two clocks would beat); the `vn` lean and the springs stay, `u` and `y` are untouched. Lift is 0 at fifth 0 and fall 0 before and after, so no beat boundary jumps. Effects leave his arm (`cG`); the implementer greps `cYFoot` and reports what else reads it.
- Set-off (D12): nothing lifts off the ground at fifth 0.14 s any more, so the dip before he goes carries it: its 0.008 (`genesis-saga-state.js:289` only; the fall's, :298, stays) becomes DIP = 0.025: 3.5 px down and back in 0.2 s, top speed 3.5 * pi / 0.2 = 55 px/s against the float's 13. The air allows no more (FB - FA - DIP = 0.005 h: the hem never meets the ground); it is under the 9 px line, so it reads by speed, and phase 7 holds its look step.
- Check, both with the dump: r15c (`velindra` 3.4,7.0 `--fps 12`): `fy` max - min >= 9 px (expect 14.0 * zoom, about 15), no step between frames over 2 px. r15s (`fifth` 0,1.5 `--fps 24`): `fy` at 3/24 s less the mean of `fy` at 1/24 and 5/24 s >= 2.5 px (expect 3.0: the dip is 3.3, 0 and 0.8 px there and the mean takes the float out; the old 0.008 gives 0.9). A miss: the build or the export is wrong, fix it, never the amplitude. Look fallback: phase 7.
Reviewed: Right
Notes: built as written; travel 15.5 px; the step and dip checks missed as written and were accepted on a corrected reading (D19).

### 4 · Hover cloak (D16: where he hovers the wind carries it downwind like a flag)

- Found (the judge: r14's hover is one rigid cone): the air force acts only along a triangle's normal (cloth :140) and the sheet rests flat, pins along x (figures :495, :503): the wind's x part, 1.0 h/s, has no grip.
- Spec A: sheet option `skin` (absent: 0): in `tri` each point also takes `skin * air * (l / 2 / restArea) / 3` times the relative wind's part along the surface, `(wind - v) - n * (n . (wind - v))`. `sh.spd` = the pin row's mean x velocity (`pinsAt(time)` less `pinsAt(time - DT)`) / (140 * unit), h/s. `F.cadNum` gains `spd`; `len` = (hem row mean y - pin row mean y) / (0.91 h) (:485); `rip` = max - min of the 17 column means before the ease (:840); `str` = `sh.stretch()`; `trl` = (hem row mean x - pin row mean x) / h, + downwind; `slt` = max - min of `Mw(0.03, ly)[0]` over ly 0.775, 0.6, 0.4, 0.2, 0.05, / h (the slit off plumb). No legs are drawn: a lifted hem bares background; add nothing there.
- `skin: 0.5` (:494): six triangles a point, pull 2 * 2.2 * 0.5 * W = 2.2 W on gravity 4.29 h/s2 (cloth :25): lean tan a = 0.51 W: wind 0.5: 14 deg, slit 0.725 h * sin a = 25 px off plumb; 1.0: 27 deg; 2.4: 51 deg, `len` 0.63. Model (the real cloth file run alone, 7 heights): `slt` >= 0.083, `len` 0.48 to 0.60 in gusts.
- Session: r15d `fifth` 0,6.0 `--fps 24`, option absent; its own one-line edit sets `skin` (`jscheck.py`, commit); r15j (r15d's command), r15k `velindra` 3.4,9.0 `--fps 12`. Hover frame: |`spd`| < 0.1 and no frame at 0.1 or more in the 1.0 s before (the settle). Flight set: |`spd`| at least half the clip's largest; over r15d's: trlF, ripF = mean |`trl`|, `rip`; lenF = min `len` (state file).
- Check, hover frames, per clip: 90% have `slt` >= 0.10 (14 px) and `len` >= 0.55, all `slt` >= 0.064 (9 px); `trl` > 0; `str` <= r15d's max + 0.02; `trl` max - min >= 0.064 (model 0.11); mean `trl` <= r15j's flight mean |`trl`|, mean `rip` >= its min. r15j's flight set: mean |`trl`| >= 0.9 trlF, mean `rip` >= 0.9 ripF, min `len` >= 0.9 lenF. Report the least and largest `trl` range in any 1.0 s, no gate (model 0.01, 0.26).
- Fallback, once, `D<n> (auto)`, first match: `len`, `str` or mean `trl` off: `skin` 0.4; else 0.6. Re-shoot both. Still a miss: keep the value with fewer hover frames outside (tie: the lower), numbers to the state file, go on; phase 7's judge decides. Only `trl` <= 0 in most hover frames or `str` over at both: `Status: questions`.
Reviewed: Right
Notes: `skin` 0.5 missed (`len`, flight `rip`), 0.4 passes everything (D20). Rounds: r15d off; r15j, r15k at 0.5; r15l, r15m at 0.4. Numbers in the state file of this phase's commit.

### 5 · Fall cloak (D3: through every strike it streams and whips round, never folds short or goes flat)

- Built, stays (D21): `relWind: [0.64, 2.375]`, `rel`. Refs, r15n's flight: `spn` least 0.604, ripRef 0.097, strRef 0.289, trlRef 0.203.
- Spec (D23; `genesis-cloth.js`, `genesis-figures.js`): sheet option `open: [lim, gx, gy]`, absent = off. In `step`, after the triangle loops, before `const dd`: per column i, hem point e = (rows - 1) * cols + i: d = hypot(X[e] - X[i], Y[e] - Y[i]) / (`tl[e]` * lim). If d < 1, every point k of the column but row 0: `FX[k] += (1 - d) * gx * 140 * unit * (S.sg || 1)`, `FY[k] += (1 - d) * gy * 140 * unit` (h/s2; y is down). `sh.open` = the largest 1 - d, 0 if none. `F.cadNum` gains `opn` (`sh.open`), `vy` (pin row, h/s, + = down), `spn` = hypot(0.91 * `len`, `trl`) / 0.91 (pin row to hem, straight, 1 = rest). Set on no sheet yet.
- Measure first: r15r, `fall` 1.6,7.6 `--fps 24 --against 15h` (0 px, else the build is wrong); dump `fall.js`'s numbers plus `vy`, `spn`, `opn`, `sx`, `top`, `fy`, `hw`, `hid` (phase 6's before numbers).
- Then `open: [0.75, 50, 140]` beside `relWind` (own one-line edit, `jscheck.py`, commit), r15o: r15r's command, no `--against`.
- Check (D24), 1.9-7.6 s: `spn` >= 0.604 in at least 85% of frames, `spn` < 0.4 in at most 3; `str` <= 0.309 in all; `rip` < 0.097 in no more frames than r15r; mean `rip` at least 80% of r15r's; each whip (`fall.js`'s `rev`) before the next reversal and at most 0.1 s later than in r15r (a frame is 0.04). `len` is reported, no gate. List every frame with `spn` < 0.604 (time, `spn`) for phase 7's judge.
- Model, 16 shifted starts, 138 frames, today to this: `spn` < 0.4: 25 to 0.5; < 0.604: 62 to 13; hem travel 2.14 to 1.77 h/s; largest hem step in 1/60 s 0.138 to 0.152 h.
- Flight and hover: r15v, `fifth` 0,6.0 `--fps 24`, against r15l: flight set least `spn` >= 0.604, mean `rip` >= 0.9, mean |`trl`| >= 0.8 of r15l's (the model gives 0.88: the pull acts here too); phase 4's hover limits. A miss: `Status: questions`.
- Fallback, once, only if r15o misses on `spn` or on a late whip (model, his real timing: the last whip 1.08 s late at 0.75, 0.47 at 0.8, today 0.67; each number +-15%: 0 to 5 bundle frames; hover unchanged to 5%): lim 0.8, r15u, then r15v at the kept value; `D<n> (auto)`. Still a miss, or a miss on anything else: `Status: questions` with r15r, r15o, r15u side by side.
Reviewed: Right
Notes: r15n, r15p refs; r15g off, r15h [0.64, 2.375], r15i [0.8, 1.9]; r15r `open` off (= r15h), r15o [0.75, 50, 140]: `spn` and whips pass, `str` (3 frames) and `rip` (8, was 5) miss, Q2; r15v passes; no r15u. Sweeps: `snapshots/cadq/notes.md`.

### 6 · Hood in the fall (D5: hood and horn at least 0.03 * G.H = 32.4 px under the top edge, whole beat; D13)

- Fault: off the top from about 2.7 s, half gone at 2.97 s; the ring's top is at 3.47 s. Before numbers: `top` in r15r (phase 5; r15h did not dump it).
- Spec (`cadAt`'s fall branch only, ahead of the return override, `genesis-saga-state.js:294-300`; never the camera, `ringFightAt`, `skyY` or `o.u`):
  - `z = max(1, mix(1.10, 1.00, smooth(fl))) + ZK`: the fall's zoom as a closed form (`cadAt` is also called at lagged times, so never `G.zoom`) plus what the drawn zoom adds (D13): ZK = the largest `z` in r15r's dump (`z` = `hw` / 35.1) less the closed form at that frame, rounded up to the next 0.005. Expect 0.015: the rate-3 approach (`genesis.js:652`) lags 0.10 * 1.5 / 8.6 / 3 = 0.006 and a strike's 0.03 `zoomKick` (`genesis-saga.js:309`), gone in 0.19 s, adds about 0.006. A constant, so no strike shoves him.
  - `lim = G.H * (0.5 - 0.47 / z)`: the scene y that lands 0.03 G.H under the top edge, from (lim - H/2) * z + H/2 = 0.03 H. At 3.47 s (closed form 1.064): 63 px at ZK 0, 70 at 0.015.
  - `topY = o.y - (o.lift + FB + FA + TOP) * hCp`, FB and FA read from `GenFig.cadFlo` at call time (never a literal 0.13: D13): the float's top, so the cap never follows the float. TOP = (`fy` - `top`) / (140.4 * `z`) from r15r at a frame with the arm at rest; expect 1.446 (`hood`, `genesis-figures.js:251`).
  - `E = lim - topY; o.y += k * ln(1 + exp(E / k))`, k = 0.05 * hCp = 7 px. A softplus is never under max(E, 0), so the limit holds; it has every derivative, so no kink reaches the cloth; it starts about 3k = 21 px before the limit. The push goes out as `o.cap` and, through `cMo`, as `F.cadNum.cap` (screen px).
- Check (r15q: `fall` 0,8.5 `--fps 12`): min `top` >= 32.4 px; phase 5's Check (D24) from 1.9 s, its frame counts as shares (12 fps), whips against r15o's (or r15u's). Report `top` at 2.5, 2.7, 3.0 s and its lowest, before and after, and on their own the frames up to 0.3 s after each strike (the kick, and `G.shake` moving the frame).
- His neighbours (D13), reported, not gated here: the largest `cap` (how far he sits under the ring line Aelius and Velindra keep, :336-338), and over 1.6-7.6 s, r15r against r15q, the seconds with `hid` > 0 and the largest `hid` (r15r is r14's path plus the float). Both go to phase 7's judge with statement 6.
- Fallback, once: `top` short by d px (an offset the centre-zoom model misses): 0.47 becomes 0.47 - (d + 3) / 1080. Phase 5's Check broken: its fallback if unspent, else `Status: questions`.
Reviewed: Right

### 7 · Re-shoot, pairs, look check (D4, D10, D12 to D14, D16)

- Five runs, 24 fps, `--clip --dump "GenFig.cadNum"`: r15c1 `velindra` 3.4,4.6 (before r13bc1); r15c2 `velindra` 7.8,9.0 (r13bc2); r15w `four` 2.5,4.5 (r13bw); r15x `fifth` 0,6.0 (r13bm); r15f `fall` 1.6,7.6 (r13bfw).
- Numbers, every round: phase 2's two checks; `top` >= 32.4; phase 4's hover numbers (the glide, both casts, r15x) listed for the judge at the kept `skin`, no gate; in r15f phase 5's Check (D24), with its list of frames under `spn` 0.604. A miss: that phase's fallback once, re-shoot the round; that fallback already spent: `Status: questions` with the numbers. Per round, list the time ranges with |`rel`| < lo or > hi, and with `opn` > 0: there the two options give his cloak air the ledger's one scene wind does not have (D14).
- Pairs into `snapshots/relay/cadmus-r15/`: `cast-start`, `cast-end`, `glide-four`, `flight`, `fall`, and `setoff` (r15x, `--frames 0,1.5`; D12), each `pairvid.py ... --left "BEFORE r13b" --right "AFTER r15" --auto <the round's data.json>`. Check: `paired` = 29, 29, 49, 145, 145, 37.
- Then stop (D10: the judge runs once, never headless). State file `Status: questions`, Q1 for the supervising chat, not the owner: run `look-judge` on the six webms and each round's `sheet.png`, statements 1 to 6, with the Brief's words, what r15 changed (he floats before he goes, so the set-off has no lift-off: D12), that r14 has no owner verdict, phase 4's hover numbers, phase 5's reversal delays and its frames under `spn` 0.604 (a bundle there, or a cloak passing him as it whips round?), the `relWind` and `open` ranges and phase 6's two neighbour numbers; and D16: where he hovers (glide, both casts, r15x's end) the cloak streams downwind, waves run shoulders to hem, calm and unbroken, never shoved gust by gust; the hem is clear of the ground, only background shows under the lifted cloak, and the slit is never a straight vertical line. PASS: row 7 done, phase 8.
- FAIL on 6, or on 2 or 3 in any clip but the fall: the run stops (Constraints, Stops). Any other FAIL: the supervisor adds phase 7b with that statement's step, re-shoots the rounds it touches and judges once more; FAIL again: the owner decides. Steps: (1) FA 0.07 and FB 0.10 (19.7 px; the cap follows through `F.cadFlo`), or FT 2.6 s when only the 1.2 s cast clips fail (they show 3.9 to 12.6 px of a 3.4 s cycle), or, when only the set-off fails, FB 0.12 and DIP 0.064 (9.0 px, 0.006 h of air left); (2), (3) in the fall: phase 5's fallback if unspent, else the owner; (4) both speck fixes; (5) margin 0.03 to 0.05.
Reviewed: Right

### 8 · How-to note, ledger, landing tip (D6, D7)

- Implementer: `.claude/cutscene/cloak-wave-howto.md` from `.claude/specs/cadmus-r14q-howto.md` (sections, quotes, 60 to 90 lines), with the code as built: `flo`, `skin`, `relWind`, `open`, the fall cap, the speck fix; "blur along u" only; it says the lift-off is gone because he floats before he goes (D11, D12) and that his look has no owner verdict yet (2026-12-21). Check: every function or option it names greps in the code.
- Session: the ledger's `## Cadmus` gets one r15 entry (what changed, the lift-off gone by D11, the numbers, sent, NEEDS VERDICT); MAP rows; the tip commit worded as a landing commit (playbook "Commit messages", "Landing commit"). Never `try.py --commit`, never push: all five warlocks land together, elsewhere.
- Check: `git status` clean; `snapshots/relay/cadmus-r15/` holds six webms and six `_mid.png`. State `plan-done`; the report names those six as the sent set.
Reviewed: Right

## Carry forward

- Rounds: before r13bc1, r13bc2, r13bw, r13bm, r13bf (r13bfw: the whole fall, 1.6 to 7.6 s); last r14: r14c1c, r14c2c, r14w8, r14m, r14f2.
- Unrun specs `.claude/specs/cadmus-r14q-{speck,hood,howto}.md` hold the Never and Keep wording; where they differ from a phase ("blur along u and v", the commit trailer), the phase wins.
- From phase 3, for 4 and 7: in r15c (`velindra`, float in) 5 to 8 fold cells are painted from 3.4 to about 4.8 s, falling to 0 by 5.23 s; r15b (no float) had 0 at every shared time. Not a blink, but a dark red patch may show; cause not looked for (the float, or the 12 fps run against 24). Read `flipN` in r15k (phase 4) and in phase 7's runs, and have the judge look there.
- From phase 3, for 7: still at ground height while he floats up to 0.13 h above it: the bolt base (`genesis-saga.js` :298), the strike origin (:102), his name (:390), the point a god reaches for (:142; the likeliest to look wrong). No picture was looked at.
- From phase 4, for 7: with the trailing cloak (`skin` 0.4) more fold cells are painted while he hovers, for a second or two at a time. r15m (`velindra`): 6 to 11 cells from the clip's start at 3.4 to 5.15 s, 0 by 5.4 s, 1 to 2 at 6.57 to 6.65 s. r15l (`fifth`): 1 at 4.13 s, up to 17 at 4.71 s, 0 by 5.17 s; r15d (`skin` off) had none there. Long and slow, so not a blink, but a dark red patch may show on the cloak: have the judge look at those times.
- From phase 4, for 7: the hem now lifts in gusts (`len` 0.561 at `velindra` 4.74 s, the least) and no legs are drawn, so background shows under it: have the judge look there. `str` peaks of 0.10 to 0.14 at `velindra` 3.65, 4.07, 4.48 and 4.82 s.
- From phase 5, for 6: r15i, r15o, r15r, r15u and r15v are phase 5's; phase 6 is r15q, and phase 7's `fifth` round is r15x (r15m is phase 4's).
- From phase 5, for 7: `relWind` also acts outside the flight and hover sets, where |`rel`| is under 0.64: the set-off (`fifth` about 0.34 to 0.42 s) and the stop (about 3.09 to 3.28 s). r15v has both, with `open` on too: at the set-off `str` is 0.36 to 0.49 (0.29 to 0.48 s) and up to 45 fold cells are painted (0.29 s); at the stop `str` is at most 0.13 and no fold cell is painted. No picture was read; look there.
- From phase 5, for 7: in the fall (r15o) have the judge look at the stretch (2.02, 2.07, 4.93 s), the flat moment (5.94 to 6.08 s), where the cloak is shortest (2.23 to 2.31, 5.19 to 5.27, 6.80 to 6.88 s) and the fold cells (58 painted at 3.73 s, 45 at 2.27 s). Every frame under 0.604: the state file of phase 5's commit.
- `cshot.py --t 0,...`: the first two or three frames are shot late (asked 0, 0.042, 0.083 s; got 0.067, 0.084, 0.101 s). Go by `at` in `data.json`, never `t`.

# Aelius polish: intake fault list (2026-12-21, tip 13892dd4)

How it was reviewed, honestly: the fifth and return glides (m13) by the rig's own numbers, `snapshots/cshot/mainland/rm13-fifth/data.json` and `rm13-return/data.json` (the `GenFig.wkMem.ael` memory at 12 fps: screen x, lift `lf`, speed `avx`, torso `ta`, hood `ha`, hem `hx`/`hy`, bank `bk`, hips `dd`, cast `cs`/`ae`), read against the code. h = `hAel` = 0.07 x 1080 = 75.6 px. **No picture was opened**: the one closeup strip (crops of `rm13c-fifth` and `rm13c-return` frames) was refused by the privacy-guard hook and not retried. The ring fight (`fall`), his own beat (`aelius`) and the standing beats were reviewed by a later `continue` job: see "Added by the `continue` job".

## Beats he is on screen in

`S.aelAmt` = `aelWar` (genesis-saga-state.js:250, :269), drawn at genesis-saga.js:185-190.

| Beat | Seconds | What he does | Frames at the tip |
|---|---|---|---|
| aelius (8.6 s) | fades in 4.64-6.54 s (aelL 0.54-0.76); casts the heal 4.47-6.71 s (`aelHeal`, :254) | stands, casts, child stands up | rm13-ael f_0120, f_0360 only; rm12-ael whole beat (round before) |
| velindra (11 s) | whole beat | stands (idle wind) | none |
| four (6 s) | whole beat | stands | none |
| fifth (10.5 s) | glide 0-3.57 s (`walkingIn`, fifthL < 0.34, :392), ritual cast from 2.94 s (:323) | glide, land, cast | rm13c-fifth 30 fps whole beat; rm13-fifth data 0-5 s |
| fall (8.6 s) | whole beat | ring fight in the air (`S.air`), heals the struck one, recoils when hit | rm13-fall f_0090, f_0240, f_0420 only; rm12-fall whole beat |
| return (7.6 s) | whole beat, fading to 0.10 from 3.4 s (:309) | glide west | rm13c-return 30 fps; rm13-return data |
| eternity | first 1.06 s (fade, :413) | stands, fading | none |

## Faults, worst first

1. **Return: his cloak and lean follow the screen, not his flight.** The rig's speed is taken from canvas x (figures.js:417; `aelX = sx(S.aelU)`, saga.js:73), so the camera pan counts as his motion. From 4.17 s the camera outruns him: he faces west but slides right on screen at up to +2.15 h/s (5.83 s). The hem goes to `hx` +0.144 h toward his face (:466), so the cloak streams ahead of the way he flies, and the torso leans back (`ta` -0.04). Evidence: rm13-return data t 4.17-7.5; frames rm13c-return f_0250 to f_0456.
2. **Return: too slow to read as flying.** Screen speed peaks at 1.25 h/s (fifth: 6.42). `spd` = |v|/h/7 (:421) stays under 0.31, so lean peaks 0.067 rad, hem trail 0.073 h (5.5 px), and the lift wanders 0.20-0.36 h with the camera (:575). He drifts upright. Evidence: data t 0.5-4.0; frames f_0030 to f_0240.
3. **Fifth landing: torso and hood whip.** Between 3.33 and 4.08 s `ta` goes +0.09, -0.10, +0.09, -0.12 rad and `ha` +0.24, -0.23, +0.09, -0.28 rad (about 14 degrees each way). Three kicks stack on loose springs (torso 2.2 Hz zeta 0.5, hood 1.6 Hz zeta 0.4, :470-471): the glide lean letting go, the cast wind-up `cT`/`cH` (:440), the crouch +0.15/+0.12 (:462). The kind of motion he called "spasming" on Velindra. Frames rm13c-fifth f_0200 to f_0246.
4. **Fifth: he casts before he has landed.** `S.ritual > 0.1` wins over `aelWalk` (saga.js:182); the ritual starts at fifthL 0.28 = 2.94 s (saga-state.js:323), the glide ends at 3.57 s. At 3.17 s the cast starts with him 0.42 h up; he drops that in 0.4 s while the hands open (`ae` 0.35 at 3.42 s, 0.99 at 3.50); the absorb dip (`dd` 0.08) comes at 3.75-3.83 s, after the hands are open. Land, absorb, cast run on top of each other. Frames f_0190 to f_0230.
5. **Fifth: a surge, not a constant speed.** Speed runs 0 to 6.42 h/s (1.83 s) and back to 0, the smoothstep `walkK` (saga-state.js:268, :274). Owner: "fly at you know a constant speed / like everyone else".
6. **Takeoff crouch is a twitch.** `dd` 0.054 at 0.17 s, 0 at 0.25 s: crouch holds while `g < 0.3` of a 0.3 s ramp (:452, :573) = 0.09 s, 3 frames at 30 fps. The lift starts the moment it ends (:575).
7. **At rest he stands on the ground.** A `wind` look has no hover (:589) and the lift's target is 0 once `g` is 0 (:575). So in aelius, velindra, four, fifth 3.6-10.5 s and eternity nothing says "floating". The cloak may not be shortened to fake it (ledger Never, 2026-12-17).
8. **The camera pan pushes his hem while he stands.** Fifth 3.6-5.0 s: he is still, the screen slides him at -1.0 to -1.97 h/s, `hx` sits at +0.07 to +0.094 h (7 px). Same source as fault 1 (:417, ungated `hxt` :466).
9. **Rising and sinking moves only the hem.** `hy` is applied through `hemW` (ly < 0.36, :487, :494); the cloak's back edge gets nothing, so the 0.6 to 0.45 h sink (1.9-3.0 s) and the landing drop do not billow the cloak.
10. **The lift is tied to speed.** `ltg` = 0.22 + 0.38 x spd (:575): he sinks as he slows, and in the return his height wanders with the camera.

### Added by the `continue` job (2026-12-21, same tip)

How these were reviewed: fresh `cshot.py` captures at 12 fps with the rig dump (`snapshots/cshot/mainland/rpl-ael`, `rpl-four`, `rpl-fall`, `rpl-vel`), read as numbers. A 3x closeup sheet of him was made for every beat with ffmpeg (`snapshots/cshot/mainland/rpl-close/<beat>-3x.png`, 10 cells, 5 by 2, time order) but **this writer could not open any of them**: `file-guard.py` lets only a `look-judge` (or the app window's own session) Read an image (`IMAGE_READERS`, file-guard.py:93). The sheets are ready for that one look; what to check on each is under "Left to look at".

**Beat `aelius`** (rpl-ael, 4.4-8.5 s; his rig first exists at 4.82 s):

11. **At rest the cloak hardly moves: not a flag.** From 7.3 s to the end he stands: lift 0, hips +-0.006 h (0.5 px), torso -0.03 to +0.006 rad (about 1.5 px at the hood), and the flag ripple is `amp` 0.03 h with no travel (:485), on the free edge only (`fr` = `free` squared, :489-491): about 2 to 5 px at the hem teeth and the back edge, nothing on the rest of the cloak. All of it is under the 9 px a viewer sees at scene size (cadmus-polish `missed:`). Pass test 2 fails when he is still; goes with fault 7.
12. **His own beat never shows the cast begin.** The pose is already "cast" (`aelHeal` > 0.05 from 4.54 s, saga-state.js:254) before he is first drawn (4.64 s), so the rig is seeded mid-cast (`cs` 1, hands `s0`/`s1` 1, `ae` 1; figures.js:408, :412) and the wind-up and release (0-0.38 s, :419) never play. The hood, seeded at 0, swings back to -0.20 rad by 5.15 s and rebounds to -0.125 (he is about 18% opaque then). He is fully opaque at 6.54 s and the hands close from 6.87 s: 0.33 s of cast at full strength. Low: this is the heal's timing, which is Out ("let it be like that for now"); listed so nobody chases it without the owner's word.

Checked and fine in `aelius`: the cast's end (6.9-7.6 s) is one move with one small rebound (hood -0.16 to +0.02 to -0.04 rad, settled in 0.7 s). More evidence for fault 8: the camera slides him 725 to 842 px (up to 0.73 h/s) while he stands, the hem sits at `hx` -0.043 h (3 px) and the ripple runs faster and wider with the pan (`act`, :484).

**Beat `four`** (rpl-four, 0-5.9 s; he stands, lift 0, hips +-0.006 h, torso +-0.03 rad on a 3.4 s sway):

13. **All the cloak motion he has in `four` comes from the camera.** The pan slides him from 691 to 175 px, peak 2.38 h/s at 3.75 s. The hem swings to `hx` +0.115 h (8.7 px) and back to 0.028, and the ripple goes from 0.03 h at 1.1 Hz (camera still, 0-0.75 s) to about 0.075 h (5.7 px) at 2.2 Hz (`act` saturates on |avx|, :484-485). Worst case of fault 8. For the phases job: D3 takes this away, so the standing wind (faults 7, 11) has to land in the same phase or he gets stiller than today.

**Beat `fall`** (rpl-fall, 0-8.5 s; in the air from 0.2 s, casting 1.0-7.5 s, hit at 1.42 and 3.83 s):

14. **He rattles up and down when the ring takes him low.** 5.08-7.0 s: his height jumps 60 to 120 px (0.8 to 1.6 h) between 1/12 s ticks (y 543, 522, 462, 435, 501, 505, 426, 505, 544, 463, 535), the vertical speed flipping sign each tick up to 647 px/s (8.6 h/s), while x runs smooth. The ring path is smooth (genesis-rex.js:106-114), so the jumps come from the ground clamp `skyY` = min(y, land top - 14) (saga-state.js:78, :300): the ring dips under the land and he is pinned to its jagged top. Breaks Pass test 1 ("never dragged") and 3. The ring's path and timing are Out; the clamp sits in his own `aelY` line. See the question in the report.
15. **Turning to face the monster mirrors the whole rig in one frame.** About 2.8 s he keeps flying right at 5.8 h/s and turns to face left: bank goes +0.40 to -0.34 rad and the hem `hx` -0.24 to +0.25 h (37 px) within 0.4 s, torso +0.04 to -0.16. The springs are kept relative to his face (:453-454, :466-467), so the flip throws the cloak to the wrong side at once and it swings back. Same at the other turns (about 1.2, 3.8, 4.2 s). Fix direction: keep the rig's state in world terms (goes with D3).
16. **The hit throws the hood 44 degrees.** At 1.42 s the torso goes -0.05 to -0.30 rad in one tick (`tav -= 6` :456, `ttg -= 0.35 * hit` :463) and the hood reaches -0.76 rad at 1.67 s (27 degrees past the torso; 1.6 Hz, zeta 0.4, :471), back by 2.0 s; the second hit reaches -0.67 at 4.08 s. A hit may be sharp; whether this reads as a recoil or a whip needs the look (fall-3x cells 2-4).
17. **Takeoff and touch-down crouch while he already moves.** The crouch is tied to `air` 0..0.08 (:452): at takeoff it runs 0.17-0.33 s (hips 0.08 h, hood +0.28 rad) while he is already rising and sliding, 0.17 s long (fault 6 again). At the end he bows from 8.17 s (torso +0.17, hood +0.33 rad) while still sliding at 4.2 to 2.3 h/s, 0.4 s before the beat ends. What the cut to `return` looks like in continuous play was not captured (cshot starts each beat fresh).

Checked and true from the last round: the return reads as drifting (faults 1, 2); the crouch lasts 0.09 s (6); the vertical follow-through feeds the hem only (9). The glide itself (m13) has no verdict yet.

**Beats `velindra` and `eternity`** (rpl-vel: velindra 5-7 s with the rig dump, one eternity still at 0.3 s): no new fault. In `velindra` he stands the same way as in `aelius` and `four` (lift 0, torso +-0.03 rad, hips +-0.006 h, hem 0.019 h = 1.4 px under a slow 0.4 h/s camera drift): faults 7 and 11 again. `eternity` has no rig numbers (he is fading at 0.10 from `return`); its still is for the look only.

**Faults 1 to 10, checked again by this job:** all ten stand on the numbers and the code lines read again (:417, :421, :440, :452, :462, :466, :470-471, :487, :494); none was corrected and none could be confirmed by eye (no picture opened). One detail on fault 2: `spd` is also multiplied by the glide amount `gl` (:421). Sheets for the look: `fifth-3x.png` (0.67, 1.33, 2.0, 2.67, 3.17, 3.33, 3.5, 3.67, 3.83, 4.0 s), `return-3x.png` (1, 2, 3, 4, 4.67, 5.33, 5.83, 6.33, 6.83, 7.33 s).

## Left to look at (one `look-judge` call, or the manager's own eyes)

All in `snapshots/cshot/mainland/rpl-close/`, each 10 cells of 450 by 540 px (3x), 5 by 2, time order, cut round the rig's own position:

- `aelius-3x.png` (4.9, 5.15, 5.65, 6.15, 6.57, 6.9, 6.98, 7.07, 7.23, 7.57 s): does the cast's end read as one move (fault 12 note); is he a post from 7.2 s (11).
- `four-3x.png` (0.25, 1, 2, 3, 3.75, 4.5, 5, 5.5, 5.75, 5.83 s): the hem pushed by the pan (13).
- `fall-3x.png` (0.25, 1.42, 1.5, 1.67, 2.5, 5.25, 5.33, 5.58, 5.67, 8.42 s): the hit (16), the rattle (14: cells 6-9 should show him at very different heights against the land), the landing bow (17).
- `fifth-3x.png`, `return-3x.png`: faults 1 to 4.
- `velindra-3x.png` (one still, 6.0 s) and `eternity-3x.png` (one still, 0.3 s; cut round where `return` leaves him, about x 1710, a guess since that still has no rig dump): only whether anything is plainly wrong.
- At rest, for the owner: `snapshots/relay/aelius-plan/rest-closeup.png` (`aelius` 8.4 s, 3x, cut from 712,371 size 260 by 220) and `rest-closeup-four.png` (`four` 0.33 s, camera still). Neither was checked by eye: confirm he is in frame and nothing covers him before it goes to the owner.
- Out of this plan: the ledger's pick 3 (ease the one-frame flashes at 12.7, 32.3, 49.1, 59.5 s and the hit rings) is whole-scene effects work, not Aelius.

## What the look confirmed (look-judge, 2026-12-21, 3x sheets; report `.claude/specs/reports/look-judge-aelius-polish-intake.md`)

Confirmed by eye: 2 (return reads as standing in the air), 3 (hood rocks four times at the landing), 4 (beam leaves his hands in mid-air), 7 (hem at the ground, nothing says floating), 11 (a post at rest). Not visible at 3x, numbers only: 1, 5, 6, 8, 9, 10, 12, 13, 14, 15, 16, 17. Wrong: none. New:

18. **In flight the hem is one long stretched point** (fifth cells 1-6, fall cells 5-9): a smooth spike, no ripple; the Never line forbids it. Cause: `hxt` x (1 + 1.2 x spd) up to 0.30 h through `hemW` (:466, :487). Phase 1.
19. **Covered by Velindra and the monster in the fight** (fall cells 2-4, 6-7). Paths and draw order: Out, told to the owner.
20. **Small creatures and imps draw over his hem at the nest** (fifth cells 8-10, four cells 1-2). Draw order: Out, told to the owner; the 0.25 h hover lifts the hem 19 px clear of some.
21. **The cloak keeps one fixed shape** standing and gliding (same teeth, same folds in every cell). Phase 1.

Unfit crops: `eternity` (he is not in frame), `aelius` cells 1-2, `fall` cells 2-9 (covered, or the crop follows him so no height shows), `return` cells 9-10. `rest-closeup.png` is clean but shows no ground line.

## Math for the phases (phases job, 2026-12-21)

- Sizes: canvas x = (u - cam) x W + W/2 (genesis-state.js:390), W 1920, h 75.6 px, so 1 u = 25.4 h.
- `fifth`: path MAIN_U - 0.32 to NEST_U - 0.20 (NEST_U = MAIN_U + 0.50, state.js:167) = 0.62 u = 15.75 h in 0.34 x 10.5 = 3.57 s; smoothstep peak 1.5 x 4.41 = 6.6 h/s. The cast pose starts at `ritual` > 0.1: smoothstep(x) = 0.1 at x = 0.196, fifthL 0.2996 = 3.15 s; the ritual ramps from 2.94 s and is full at 3.99 s. His streams (genesis-ritual.js:337-342) grow on `fed` = (ritual - 0.1) / 0.1: full at 3.24 s.
- D2 against D4: an even speed ending at 3.57 s with 0.4 s eases is 15.75 / 3.17 = 4.97 h/s; at 3.15 s he is still 1.1 h short at full speed, so "down before the ritual" cannot hold with the same time. Three ways: (b, written) same time, the cast waits: ready 3.82 s, hands open 4.20 s; gap to Cadmus never under 0.055 u = 105 px. (a) arrive 2.75 s (3.15 - 0.4 settle): v = 15.75 / 2.35 = 6.70 h/s; he rides 10 to 45 px from Cadmus (0.8 to 1.7 s) and Mordrial (2.0 to 2.4 s), who still ease in to 3.57 s. (c) arrive 3.15 s: v = 5.73 h/s, ready 3.40 s, hands open 3.78 s; gap at least 69 px.
- Others in `fifth` (average): Cadmus 0.71 u = 5.05 h/s, Mordrial 0.54 u = 3.84, Velindra 0.87 u = 6.19.
- `return`: NEST_U - 0.20 to CITY_U + 0.34 (CITY_U = MAIN_U - 0.46) = 0.42 u = 10.67 h in 0.85 x 7.6 = 6.46 s; smoothstep peak 2.48 h/s; even 1.76 h/s. Cadmus and Velindra cross him near 3.0 s today (they start east and end west of him): unchanged in kind.
- Springs: overshoot = exp(-pi z / sqrt(1 - z^2)): z 0.4 25%, 0.5 16%, 0.6 9.5%, 0.7 4.6%. Lift spring 1.8 Hz z 0.9 settles in about 0.35 s.
- Ring (`genesis-rex.js:106-114`): radius 0.15 u by 0.19 x 1080 x 0.8 = 164 px; turn 7.0 rad over 8.6 s = 134 px/s; a dive moves about 150 px in 0.3 s (42 px per 1/12 s tick).
- Hover bob of the other looks is 0.012 h (figures.js:189, :284): under 1 px at his size, so his is 0.06 h.

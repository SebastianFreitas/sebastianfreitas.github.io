Status: questions
# Plan state: cadmus-polish

## Plan
`cadmus-polish`, `.claude/plans/cadmus-polish.md`; branch `claude/mainland-cadmus-93acea`, worktree `C:/Users/Traff/Desktop/sebas/Portfolio/.claude/worktrees/jovial-hamilton-029c60`.

## Architecture now
- `js/genesis/genesis-figures.js`, `cadmus` look: cp2g plus cp2h (c116ac6d, D40): rim helper and every `#5c0810` rim (arm, palm, talons) removed; three filled `#e2c79c` bone talons round the staff (D40 (2) points, g -0.016/-0.001/0.014), drawn last over the staff shade strip, palm and forearm void; the `#5c0810` left fold deleted, the `#801019` tooth fold kept; the opening's forward edge now [0.030,1.05], [0.040,0.97], [0.045,0.90], [0.065,0.75] (arm root), [0.098,0.50], [0.082,0.145], then cp2g's hem points; far side [0.004,0.5], [0.014,0.75] unchanged, closing edge runs [0.014,0.75] to [0.030,1.05] under the chin. Arm path and widths as cp2g (half-widths 0.035/0.024/0.016, elbow above the claw, cast 35 deg).

## Completed phase
2 (D40 on top of 5740b030), round `cp2h`: built (c116ac6d); look check not run (headless). Spec `.claude/specs/cadmus-polish-2h.md`.
- `--thin 4`: stand 7/14, walk 7/14, cast 6/14 (cp2g 4/13, 4/13, 5/15; park7 sketch counts unknown). The 3 new per pose are the bone talons, ~9.3 px2 each, by design (D40); non-talon fails stand/walk 4 (same as cp2g), cast 3 (down from 5, the rim's two gone). No other new piece.
- Diff px vs fp1b: stand 326693, walk 330002, cast 333071, face -1 322769, beside-Mordrial x3 45090; mordrial, aelius, velindra `diff px: 0`. Pairs 2324 px tall, right-half figure 0.896 of height.
- Not checked by eye (implementer can't open PNGs): talons visible at h 150, no rim, one fold.
- Review: none yet (one file); the reviewer runs at landing.
- Pictures in `snapshots/cshot/mainland/rcp2h/`: `pair_fig_cadmus_{stand,walk,cast}.png` (h 1400, fp1b left), `pair_fig_cadmus_L_stand.png` (face left), `fig_cadmus_stand.png` at h 150 (Cadmus alone, for the owner), `fig_cadmus_beside_x3_stand.png` / its pair (judge only, shows Mordrial). Nobody has seen them.

## Next phase
The owner's answer to Q5: a sprite-only round with his picks, or done (then the reviewer on `git diff main...HEAD` and the landing offer).

## Decisions (run)
- Look check 1 (look-judge, 2026-12-15): FAIL. Reason: "facing right the tear is a thin dark-red wedge along the light/mid plane line; it reads as a shaded pleat, as the old centre tear did." S1 and S3 yes on 5/5 views; teeth clearly uneven; not a column or coffin; no lean. Report `.claude/specs/reports/look-judge-cadmus-polish-1.md`.
- D26 (auto): fallback (2), delete the tear. Built a8622f85. The fail was the tear, not the teeth (which the judge called clearly uneven), so fallback (1) would change what passed; (2) is the fallback aimed at the tear.

- Look check 1 again (look-judge, cp1b, 2026-12-15): PASS. S1 and S3 yes on 5/5 views; not a column or coffin; no lean; teeth uneven; no tear leftover. Seen, not judged: the robe reads plainer and a little less tattered than fp1b (fewer teeth, fewer fold shapes); raise it at the owner review against his tattered-wraith reference. Report `.claude/specs/reports/look-judge-cadmus-polish-1b.md`.

- Look check 2 (look-judge, cp2, 2026-12-15): FAIL. Reasons: "at 1x beside Mordrial the dark mitt on the dark ground and black cuff is barely visible" (fallback 1), and "in cast the sleeve juts out level and widens toward the hand, a shelf, where fp1b's cast arm was clearly raised" (fallback 3). S1 yes 5/5; face-left sleeve reads as cloth. Minor, not a fail: standing, the sleeve hangs like a pennant more than an arm. Report `.claude/specs/reports/look-judge-cadmus-polish-2.md`.
- D27 (auto): fallbacks (1) and (3) together in one round. The judge named both fails; each fallback targets one, they touch different points (mitt offsets vs the cast root), so one round instead of two. If the mitt still sinks after (1), the cause is its dark colour on the dark ground, not its size: say so in the check.

- Look check 2 again (look-judge, cp2b, 2026-12-15): FAIL on (c) and (a). Reasons: "in cast the sleeve is still a level wedge that juts out and widens toward the hand; the top edge's rise to 15 deg is cancelled by the falling underside, while fp1b's arm clearly climbs" and "at 1x beside Mordrial the mitt is a dark nub you find only by looking for it, same as cp2; its very dark red matches the robe's shadow and the ground, so size did not help". S1 yes 5/5; stand, walk and face-left sleeves read as cloth. Report `.claude/specs/reports/look-judge-cadmus-polish-2b.md`.

- Owner, 2026-12-15, via the coordinator, verbatim: "C1, H2, keep." He picked from `snapshots/cshot/mainland/park2/cast_options.png` and `hand_options.png`.
- D28 (owner): cast sleeve C1. It is raised and narrows to the hand: root `M(0.100,0.760)` → cuff top, cuff bottom → `M(0.120,0.680)`. The top climbs about 35 deg and the underside about 42 deg, tapering 0.08 at the root to 0.07 at the cuff (the sketch round's geometry; build it as sketched).
- D29 (owner): hand H2. The mitt stays `#5c0810` (1.25x, be156081) with a pale `#e2c79c` rim (the horn's bone colour) stroked round it. The sketch's rim at `lineWidth` max(1.5, 0.004h) failed `--thin 4` (4/12). Build it thick enough to pass (about 2 px at h 140, e.g. max(2, 0.005h)) and keep it visible at 1x beside Mordrial.
- D30 (owner): keep the plainer phase-1 hem; no teeth come back.
- D31 (auto): the rim built at max(2.5, 0.006h) after max(2, 0.005h) failed `--thin 4`; still fails as a ring by nature. Not exempted on my own: D29 asks for a pass, so it goes to the owner (Blocker).

- Look check 2 on cp2c (look-judge in the app session, 2026-12-15): FAIL on the hand only. Cast arm raised, not a ledge: yes; face-left sleeve cloth: yes; statement 1 yes 5/5. Reasons: "the bone rim turns the mitt into an outlined hexagon tile, a box or badge, in every view; at 1x it reads as a ring and the black void wedge reads more like the hand; the mitt is too big and sits in front of the staff rather than gripping round it." Report `.claude/specs/reports/look-judge-cadmus-polish-2c.md`. D28 (C1) is settled; D29 (H2 rim) is out.
- Owner, 2026-12-15, verbatim: "why do you show me mordrial with cadmus? always confuses me". Pictures for the owner show Cadmus alone; the beside-Mordrial shot is for the judge only.

- Owner, 2026-12-15, via the coordinator, verbatim: "K3." He picked from `snapshots/cshot/mainland/park3/hand_options.png`.
- D31 (owner): hand K3, which replaces D29 (no bone rim, no 1.25x mitt). A small fist in `#a3101c`, 7 points P(lat, fwd) from the mitt anchor: (-.034,-.024) (-.034,.022) (-.014,.032) (.024,.030) (.036,.010) (.034,-.022) (.006,-.030), about 0.070 x 0.062 of h. The staff's shaft shade strip (`#2a2320`, lat 0 to .016, fwd 0 to .030) is drawn over the fist's top far half, so the staff runs through it. No bone pieces. Sketch round `snapshots/cshot/mainland/rpk3k3/` (thin 3/11, 3/11, 2/11). Build it as sketched.

- Look check 2 on cp2d (look-judge in the app session, 2026-12-15): PASS. Statements 1, 2 and 3 yes on 6/6 views; hand seen at 1x; the fist grips the staff; cast arm raised; face-left sleeve is cloth. Minor, not a fail: up close the fist is a plain lump with no knuckles. Report `.claude/specs/reports/look-judge-cadmus-polish-2d.md`.

- Look check 3 (look-judge in the app session, cp3, 2026-12-15): FAIL. Statements 1 and 3 yes 8/8; statement 2 yes 6/8. Reasons: "in `rcp3v/frames/f_0354.png` (velindra beat, casting, reaching to Velindra) the reaching arm is a long thin red bar of even width: a strap or plank"; "in `pair_f_0216` (beat four) the red fist and sleeve blend into the red robe and the thin staff; the hand is not seen from far". Also: `pair_fig_cadmus_alone_h150_stand.png` shows the new look only as a corner thumbnail. Report `.claude/specs/reports/look-judge-cadmus-polish-3.md`. Supervisor's note: in beat four he is tiny and fp1b showed no hand there either; the reach is the real fault.

- Owner, 2026-12-15, via the coordinator, on `park4/scene_options.png`, verbatim. Reach: "all thes elook dump i mena with his kind of clothes would we just have an arm that either has some toher clothes or with no clothes? cadmus and all warlock are wearing basically a single tapestry a cloack with no sleeves, thats what is wrong still". Beat-four hand: "lets think a bit". So the cloak has NO sleeves: the arm comes from under the cloak, bare or in other clothes. This contradicts Pass test statement 2 ("a sleeve of his own cloth") and reopens D11/D28 (sleeve). It is a plan change: the sketch round `park5` shows arm options, and his pick rewrites statement 2 and the arm D's before any build.

- Owner, 2026-12-15, to every warlock chat, verbatim: "everywarlock is wearing a cloack, thats what we drawing a creature with a hoioded cloack, i say this so it hopefully stops this weird shit witht he arms and how no cloacks have like idk hwo to call it a place where they would close or not you could see belly and what not because of how wearing one of these cloack is,". So the cloak has a front opening (closed or parted) where the body shows, and the arm comes through it. The `park5` options lacked the opening, so `park6` re-renders them with it before he picks.

- Owner, 2026-12-15, via the coordinator: "V2 open full length" on `park6/cloak_opening.png`. He did not answer about the void arm, so D34 (auto) takes it. Plan: D32, D33, D34; statement 2 rewritten; rows 2 and 3 back to todo.

- D35 (auto): keep the new `--thin 4` piece, the 3.7-4.1 px2 robe tooth tip at the hem left by the D33 opening. Reason: the phase allows a piece from the opening, and removing it would mean moving the owner-picked D33 points.

- Phase 2e (b70b19a9) was not judged: the owner's notes D36 (arm a little right) and D37 (folds too simple) came in first, so round cp2f carries both and is judged instead.

- Look check cp2f (look-judge in the app session, 2026-12-15): FAIL. S1 and S3 yes; S2 yes only in cast. Reasons: "at 1x the black forearm and claw vanish against the dark ground and staff"; "in walk and stand the arm is a thin even black V with the elbow below the hand: a scribble"; "the hem wedges and the void column read as stripes; the void ends in a flat square block at the hem, like a plank". Folds as cloth: no. Creature in a hooded cloak: only at large size. Also `rcp2f/pair_fig_cadmus_stand.png` is broken (the new look is a thumbnail). Report `.claude/specs/reports/look-judge-cadmus-polish-2f.md`. The supervisor saw walk and h 150 and agrees. D38 (auto) fixes it in round cp2g. Not shown to the owner yet.

- D39 (auto, cp2g): D38's "about 0.035 h at the shoulder" read as the half-width (the code's 0.032 was already a half-width, so 0.035 full would thin the arm, against "thicker"); half-widths 0.035/0.024/0.016. The rim's thin pieces in `--thin 4` are accepted: D38 asks for a thin edge.

- D46 (owner, 2026-12-15, via the coordinator, verbatim, on the long casting arm): "why are we doing weird shit with his arms, just do effects from the staff lol". Cadmus's arm and staff never move to cast: he keeps the held (or walk) pose in every beat, the gem flares with the cast amount (`o.cast`), the beams start at the gem. Only Cadmus; the other three keep their cast pose. 
- D47 (owner, 2026-12-16, via the coordinator, verbatim): "mordrial should be a simpler design,  and try to do oen sdie white the other red left rgiht , rest do the recomendec continue". Answers Q16 and Q15 as recommended: the staff casting stays; in the fall beat he turns to face what he strikes (it is Obrokxus's eye; the question said "the Hound" by mistake); the four warlocks land together, so this branch waits for the other three. Mordrial is his own chat's.
- D48 (run, 2026-12-16): facing the eye flipped him 10 times, because the eye changes sides whenever Obrokxus looks at another foe. `cadmusFace` in `genesis-saga.js`: while striking he turns once the eye is behind him, never within 0.5 s of the last turn; between strikes only after it stayed well behind him for 0.2 s. Computed at 1920x1080: 4 turns (2.22, 4.65, 5.25, 6.95 s); wide and phone landscape 6, never closer than 0.5 s. The beam still leaves behind him for about 0.27 s of 1.67 s of casting. Paths and timing of the fight unchanged (owner 2026-12-07). Shot: `snapshots/cshot/mainland/rstaff3/` (`fight_before_after.webm`, `cadmus_turns_before_after.png`); looked at around every turn, verdict asked 2026-12-16. Cost seen at 7.10 s: Obrokxus flicks his head right and the beam crosses Cadmus's chest for a moment.
- D49 (owner, 2026-12-16, via the coordinator, verbatim): "cadmus is alreayd done we are working on the aniamitons and shit idk why, stop that, its ready for the merge", then "Yes, drop them" on the two fight-turn commits. The code of c42b9c27 (D47 facing) and b886ffc7 (D48) is reverted in ed2a77cd and b09ffcfb; the staff casting (2e586926) stays. No animation work until the four warlocks' sketches are on `main`. Review of the branch tip is still due before landing.

## Requirements / gotchas
- The implementer cannot open PNGs (read guard), so no implementer defect look; the look-judge is the only picture reader.
- Phase 2 thin baseline is phase 1's after counts: 3/11 per pose.

- Look check cp2g (look-judge in the app session, 2026-12-15): FAIL. S1 and S3 yes 6/6; S2 yes at h 1400, no at 1x; Q2 (a) no, (b) yes, (c) no, (d) yes. Reasons: "at 1x the hand is lost: a black arm on the dark ground beside the dark staff head"; "the red rim traces every claw finger and the top of the forearm, so it looks like an outline"; "the left hem fold is a dark patch standing on its own ... the front opening is a long, even black stripe that starts well below the hood". Report `.claude/specs/reports/look-judge-cadmus-polish-2g.md`. Parked for the owner with one fix sketch (`park7`: no rim, bone claw, lining strip on the opening, one fold from a tooth), spec `.claude/specs/cadmus-polish-park7-sketch.md`.

- Owner, 2026-12-15, via the coordinator, verbatim: "Fix as sketched" on `park7/cadmus_fix.png` (supervisor's option 1: bone claw, no red edge, no hem patch, lining dropped). D40 (owner).

- Look check cp2h (look-judge in the app session, 2026-12-15): PASS. S1-S3 yes 6/6; Q2 (a)-(d) yes; no outline; matches the park7 sketch's right column. Notes, not fails: at 1x the talons only just read; a thin dark-red splinter inside the opening at the hem; the elbow is a blunt angular knot; `rcp2h/fig_cadmus_stand.png` is h 1400, not h 150 (the supervisor shot h 150 alone as `rrcp2hs/`). Report `.claude/specs/reports/look-judge-cadmus-polish-2h.md`. Shown to the owner; phase 3 waits for his OK.

- Owner, 2026-12-15, via the coordinator, verbatim: "Yes, close phase 2". Phase 2 done (c116ac6d).

- Owner, 2026-12-15, via the coordinator, verbatim, on the reach sketch: "Reach to velindra? Bro forget the arm stuff the goal of Cadmus chat ATM is making just the main sprite look good. Show me what we have now..tell me if you wanna change anything and we will see if we done or not". The reach (D22, park8) is dropped from this plan; phase 3's scene and reach work is out of scope. The chat's goal is the main sprite only.

- Owner, 2026-12-15, via the coordinator, verbatim, on `review/cadmus_now_poses.png`: "Ok let's start by fixing like the opening should reflect the arm. The arm is 2 centered get it? But let's not lose the current version in case we fuck up". Read as: the arm is too centred; the cloak should part where the arm comes out. Sketch round `park9`, spec `.claude/specs/cadmus-polish-park9-sketch.md`.
- **Save point (owner asked to keep it): the approved sprite is `js/genesis/genesis-figures.js` at c116ac6d** (pictures `snapshots/cshot/mainland/review/cadmus_now_poses.png`, `rrcp2hs/cadmus_h150_1x_x3.png`). Restore by having an implementer copy `git show c116ac6d:js/genesis/genesis-figures.js` over the file, if nothing else changed in it since.

- Owner, 2026-12-15, via the coordinator, verbatim, on park9: "Maybe a bit higher?". Sketch park9b: arm root and the opening's wide part up 0.05 h (stand `M(0.100,0.80)`, cast `M(0.103,0.73)`), spec `.claude/specs/cadmus-polish-park9b-sketch.md`, sketch code reverted.

- Owner, 2026-12-15, verbatim "Yeah" on park9b: D41. Built round cp2i, 98da2ae0 (spec `.claude/specs/cadmus-polish-2i.md`): figures byte-identical to the approved sketch `rpk9bf/`, `rpk9bfs/`; thin 7/14, 7/14, 6/14 (= cp2h); mordrial, aelius, velindra identical. Shots `rcp2i/`, `rcp2is/`, `rcp2io/`. Save point before it: c116ac6d.

- Owner, 2026-12-15, via the coordinator: "Hood edge". Sketch park10 (spec `.claude/specs/cadmus-polish-park10-sketch.md`): the first try (`park10/cadmus_hood.png`, a thin dark rim) read as a seam, not shown. Redo `park10/cadmus_hood_b.png`: body below the rim darkened one step by an rgba(0,0,0,0.32) polygon, rim with 3 hanging points (-.12,.775) (-.01,.80) (.09,.835) from (-.1665,.79) to (.152,.88), `#3e060b` wedge 0.035 under the points, 0.008 shoulder step; thin 7/14, 9/16, 6/14. Sketch code reverted.

- Owner, 2026-12-15, via the coordinator, verbatim, on `park10/cadmus_hood_b.png`: "Hm no. What you did was add like a separation horizontal at arms level remove that we don't want that. We could make the curves more complex. But I want the cloack to feel like a single piece". Hood edge rejected (never built). Rule from now: the cloak is one piece, no horizontal line, band or value break across the body. Next sketch park11: richer curves, one piece (spec `.claude/specs/cadmus-polish-park11-sketch.md`).

- Owner, 2026-12-15, via the coordinator, verbatim, on park11: "Yes that's better. And we could fix the legs as well. The cloack would be longer than his legs..understand?" D42 built as round cp2j, c4b3c1d4: byte-identical to the sketch; mordrial, aelius, velindra identical. Legs: sketch park12 (the void ends in two uneven points at 0.16-0.20 h, the cloak's dark inside shows below it to the hem), spec `.claude/specs/cadmus-polish-park12-sketch.md`.

- Owner, 2026-12-15, via the coordinator, verbatim, on park12b: "Just do the recommended". D43 built as round cp2k, cbd13d5b (spec `.claude/specs/cadmus-polish-2k.md`): byte-identical to the sketch (`rpk12bf/`, `rpk12bl/`, `rpk12bs/`); mordrial, aelius, velindra identical to `rcp2h/`; thin 7/16, 7/16, 6/16. Shots `rcp2kf/`, `rcp2kl/`, `rcp2ks/`.
- Do not offer glowing eyes: his second hood reference (2026-12-11) has none, verbatim "maybe he doesnt show his eyes like thsi image".

- Owner, 2026-12-15, via the coordinator, verbatim, on park13 (cp2k): "Cadmus good. Maybe Cadmus is done. We could try making the hood better. The head part maybe". Sketch park14 (third try, shots `rpk14cf/`, `rpk14cl/`, `rpk14cs/`): the hood leans forward with a brim over the face, the face is one taller dark that runs straight into the cloak opening (no pinch at the chest), a lit turned-back edge on the near side tapering out at the chest, the dark inside (`#3e060b`) on the far side, a fold down the back. Horn unchanged, no eyes. Not shot: walk, thin counts. Source at HEAD.

- Owner, 2026-12-15, via the coordinator, verbatim, on park14: "Ah Cadmus was better before this head improvement, go back". D44: hood sketch dropped, nothing to undo (js/ unchanged since cbd13d5b). Third hood try refused: no more hood or head sketches unless he says what he wants.

- D45 (owner, 2026-12-15, via the coordinator): Cadmus is done as he stands (cp2k). "Yes (chat's pick)" to Q14. Now the final review and the real-scene check, then his OK to land.

- Landing checks: `reviewer` PASS (one stale comment fixed, dc49722e). Scene round `rcpland/`, seven beats, no console error: Cadmus reads in four, aelius and fall; in velindra (5.9) and fifth (5.25) the cast still stretches his arm into a long black stick (the reach, dropped by the owner). End of his own beat (cadmus 9.2, `rcpland2/`): the built Cadmus, whole, facing left, pact lines still fading over him.

## Questions

## Blocker
none

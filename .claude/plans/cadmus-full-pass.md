# Cadmus full pass

Stage: stopped (owner, 2026-12-15, after phase 2: see the state file's Blocker; polish continues in `cadmus-polish.md`)
Started: 2026-12-14
Procedure: `.claude/skills/plan/interview.md` (the interview), then `run.md` (state in `.claude/plans/cadmus-full-pass.state.md` while running).
Path: full
Size: at most 20 KB, each phase at most 2.5 KB (interview.md "Plan size")
Interview: C done · 9 asked · missed: D12's 5 px uneven sides and a straight-sided tear passed the ready gate unseen at scene size; no shoulder break was asked (D17)
Questions: ask

The run is on Opus medium (owner, Brief).

## Brief (owner's words, verbatim)

2026-12-14, the verdict on Cadmus r35 (the hood traced from his hood photo), via the coordinator:

"nice, now cadmus needs a full pass becuase his details are 2 small 2 hard to see from far away, we need to keep him on the artstyle of only hardcolors, simple lines simple shapes, amd we meed tp remvoe these layers neck and arm down, theres some sepearation looks weird, theres a lot of issues to fix, so maybe start a new , by pruerrelly revieing cadmus and making a giant plan after the plan is done we can run it on opus mdedium"

Then, on where it runs (via the coordinator, 2026-12-14): the review and big plan run in this same Cadmus chat, on this branch; once the plan is done the owner switches the chat to Opus medium to run it.

## Pass test (what "done" means; judged by the `look-judge` or a named command)

The owner's yes, 2026-12-14: "Yes, as written" (D9).

1. "From far (scene size, beside Mordrial) I still tell what he is: a tall thin hooded man in red, a dark slit for a face, one horn, an arm on a staff."
2. "He is one cloth from the hood to the ground: no stacked layers, no zigzag bands or seams at the neck or the arm."
3. "Only hard colours and big simple shapes: nothing on him is too small to see from far." Number: no shape under 4 px wide at h 140 except torn tips and the horn's point. Pointed ends pass. Two things the owner kept are exempt (from D4, D6, D7): the hood's far rim beside the slit (3 px wide for 13 px, y 1.23-1.32) and the horn's two tones (21 and 23 px2; the `--thin` measure reads them 16 and 20).
- Judged on: (1) scene size beside Mordrial, 1x and a 3x nearest blow-up (h 150); (2) large alone (h 1400), before left, after right; (3) one in-scene frame of beat `four`. Verdict by `look-judge` on (1) and (2), then the owner.

## Scope

- In: the `cadmus` entry of `GenFig.WARLOCK_LOOKS` (robe, marks, `xs`); the arm and hand code in `drawWarlock`; one line of `warlockMarks` (the hem weight) and the `xsL` line (the light when he faces left); a figure mode and the 4 px measure in `tools/cshot.py`; the ledger and MAP.
- Out (stays exactly as is): the other warlocks and the Hound; his scene size, place, poses, motion, footprints, captions; the reds; the r35 `hood` line, the slit's place and the horn's place; the ledger's Never list for the head; the staff.

## Current state (explored 2026-12-14; anchors drift, grep the names)

Digests in `research/`: `cadmus-full-pass-00-intake.md`; `-01-geometry.md` (points, traps, tools; script-checked); `-02-faults.md` (the r35 faults F1 to F20 the Initial idea cites).

**Code.** `js/genesis/genesis-figures.js`: entry `cadmus: {` :236-286 (`hood` :244); `warlockMarks` :345-351; `drawWarlock` :372 (the arm :743-779, Cadmus only; the rest: the digest's "Anchors").

**Scene.** `genesis-saga.js:67` `hC = 0.13 * G.H` = 140 px at 1080p, times the beat zoom 1.02 to 1.10; drawn at :154 (stand, walk, cast). Backdrop #0e1215.

**Run.** From hud-colors `missed:`: the look-judge does not run headless; this plan runs in the chat, so it does.

## Open items

none

## Decisions (while asking; folded into the phases in Part C; `(auto)` = taken while running)

None open: D1 to D14 are folded.

- D15 (auto, phase 1): figure canvas 1.2 h (figure at 0.5 w), beside canvas 2.0 h (Mordrial 0.55 h, Cadmus 1.30 h); the digest's sizes touched the edge. Fixed for every round.
- D16 (auto, phase 1): walk and cast are shot at Gen.t 0.2: the sway comes from x, so it is constant once the walk eases in.
- D17 (owner, 2026-12-15, after look check 2 failed (a) sides and (c) tear): "Stronger redesign": one hem corner clearly lower than the other, about 80 to 120 px at h 1400; one shoulder dropped (the shoulder break); the tear redrawn with two or three ragged teeth, not straight sides. Replaces D12's 5 px and the A5 fallback; in phase 2.

## Initial idea (full path, Part B; prose, beginning to end, as the owner experiences it)

Sizes in px are at scene size (h 140, 1 px = 0.0071 h).

### 1. Same man, same place
In every beat he stands, walks and casts as now: same size, same place, same hem sway, the arm following the staff (D3, Scope). The hood's outline above the shoulders, the slit and the horn sit where r35 put them (D4, D6); the staff is untouched (D8); the four reds are the same (D2). He goes from about 58 shapes (34 marks, robe, hood, 22 arm polygons) to about 12 (F18).

### 2. One cloth, one outline
The hood's torn lower edge with its shadow, and the shoulder cape with its zigzag, are gone (D5: A, B). Below the hood each side breaks at a shoulder and falls almost plumb, and the two do not mirror (D12, D17; r13 Never "coffin, too symmetrical"): the near shoulder dropped, the far one squared on the staff side, 19 px apart in height; the far hem corner hiked 10 px above the near one. Above the shoulders the outline is r35's (F6, F9, D4). The waist pinch goes.

### 3. Three planes and one tear, crown to ground
Light from the left (art-style); when he faces left the near and far colours swap, so it stays on the screen's left (D14). Three long planes fan from the crown and fall straight to the hem, with no break at the shoulders: the near side #a3101c, the front #801019, the far side #5c0810; 20, 13 and 21 px wide at the shoulders, 14, 22 and 20 near the ground (D5, D6, D17). The front and far planes meet on the line from the slit's lower point (0.024, 1.058). A tear in #5c0810 runs up the front plane from the hem's deepest notch to a point 64 px below the slit, its sides ragged with two or three teeth (D14, D17; ledger Keep 2026-12-10). The eight creases go (D5: E).

### 4. Hood and slit
The ten small patches become the tops of the three planes (D6). The far half is #5c0810, not #36040a, so the hood's right outline and the slit's right edge show (F2, D2). The slit keeps its place and size, 10 by 40 px; only its square notches under 4 px are cut straight (D9).

### 5. Horn
The pale piece #e2c79c and the shade piece #a8825a stay point for point, and the void patch at the root; the two bands and the two dark slivers go (D7; marks 27-33).

### 6. Sleeve and hand
The strip down his side and the torn strips under the arm are gone (D5: C, D). One sleeve in one flat #801019 leaves the far side of the cloth at the old elbow (0.135, 0.765), inside the cloth, and widens from 6 to 10 px on its way to the staff (D5; widths :760; mid red so "an arm on a staff" shows from far, Pass test). Its cuff reaches the shaft's near edge, so no black shows between sleeve and staff (F16). The hand is one void-black mitt over the shaft, 10 px across and 7 along, no fingers, no highlight (D8; :773-778).

### 7. Hem
Five torn tips, not eleven: 8 to 14 px wide at the base, 8 to 30 px long, no two neighbours the same length, the longest on the left as now; the tips keep their sway weight (59 px of ground at a base of 8 px or more, from D9's 4 px; ledger "never a sawtooth").

### 8. How he sees it
The run goes through all of it in one go (ledger, r35 verdict: one big plan, no more single-part rounds). Each step saves a pair, before left, after right; the `look-judge` judges it and he is sent the pair as it lands, with no question. The run stops for him only when a step fails its look check twice, the second time after its one fallback. At the end he gets the pairs at scene size beside Mordrial and large, one frame from each of his seven beats, and a try command, for one verdict (memory before-after-pairs, video-or-try).

## Walk-through (one line: the pieces were shown together)

Pieces 1 to 8 shown together 2026-12-14; answer "That is it" (D10); no piece changed.

## Constraints (every phase)

- **What changes.** Only the `cadmus` entry and Cadmus's arm code in `js/genesis/genesis-figures.js`, one line of `warlockMarks` and the `xsL` line (phase 2) and `tools/cshot.py`. Mordrial, Aelius and Velindra render 0 differing pixels against fp0. His size (`hC` = 0.13 H), place, poses and motion stay: the shapes grow, he does not (D3).
- **Colours.** Flat fills in #a3101c, #801019, #5c0810, #36040a, void black and the horn's #e2c79c and #a8825a; no new colour. #36040a (1.06:1 on the backdrop) never lies on the hood's or the sides' outline; it may end in a hem notch (D2). Facing left the light stays on the screen's left (D14; phase 2).
- **Stays point for point.** The `hood` line (50 points), the slit's box and place, the horn's place and two tone pieces (D4); the staff (D8).
- **Numbers.** 1 = h, x right, y up from the feet; px are at scene size, h 140. Point lists: `.claude/plans/research/cadmus-full-pass-01-geometry.md` ("the digest"): copy them, never re-derive.
- **Capture.** Only `tools/cshot.py` (`.claude/project/cutscene.md`); pictures in `snapshots/cshot/mainland/r<round>/`, rounds fp0 (r35, the before) to fp4. A pair is fp0 left, the new round right. An in-scene frame takes about 10 min: the phase session runs it in the background, never an implementer, never a wait loop.
- **The shot set** (built in phase 1; `C` = `py -3 tools/cshot.py mainland <round>`; picture names in the digest's "Tools and capture"): scene pair `C --fig cadmus --h 150 --beside mordrial --x3`; large `C --fig cadmus --h 1400 --pose stand,walk,cast`; face left `C --fig cadmus --h 1400 --face -1`; the other three `C --fig <name> --h 1400`; the measure `C --fig cadmus --thin 4 --pose stand,walk,cast`. From phase 2 on the pictures add `--pair fp0`.
- **Checks.** The implementer runs commands and reports numbers (`.claude/project/verify.md`). The phase session opens no picture: the `look-judge` gets the pair paths, the Pass test and the statement numbers the phase names. Pairs go to the owner as they land, with no question. A look check that FAILs gets one fallback: the one its phase names, else an implementer moves only the points the judge names, inside these Constraints. It is judged again; a second FAIL blocks the phase, and the owner gets the pictures and the judge's words.
- **Rules.** A drawing spec names what binds from `.claude/rules/art-style.md` and carries its points and numbers itself. A MAP row a change makes wrong is fixed in the same commit.

## Progress

| # | Phase | Kind | Needs | Rests on | Status |
|---|---|---|---|---|---|
| 1 | Tools and the before shots | code | - | Brief | done 8f62e6c0 |
| 2 | Look proof: one cloth, three planes | code | 1 | Brief | todo |
| 3 | To the number, in three poses | code | 1, 2 | Brief | todo |
| 4 | Sleeve and mitt | code | 1, 2, 3 | Brief | todo |
| 5 | In the scene, the final pairs, the record | review | 1, 2, 3, 4 | Brief | todo |

Needs: earlier phases whose output it builds on. Rests on: decisions still in the list, or Brief. Status: todo, done <sha>, deferred Q<k>.

## Phases

### Phase 1 · Tools and the before shots

Kind: code (tooling). Piece 8. Needs: -. Reviewed: Right (D11)

Done 8f62e6c0 (41c2f29e figure mode, 8f62e6c0 canvas fix; D15, D16): `tools/cshot.py` figure mode (`--fig`, `--h`, `--beside mordrial`, `--x3`, `--face -1`, `--pose`, `--pair <round>`, `--thin 4`), pictures `fig_*.png` outside `frames/`; round fp0 (r35, the before) shot, its scene frame by `py -3 tools/cshot.py mainland fp0 --beat four --at 3.6`. Shot set and counts: Carry forward.

### Phase 2 · Look proof: one cloth, three planes

Kind: code. Pieces 2, 3, 4, 5, 7 (6 as a stand-in). Needs 1. Designs from the `cadmus: {` entry in `js/genesis/genesis-figures.js` and the digest's "Redesign (D17)".
Reviewed: Right (D11, D12, D14); redesign D17.

**Built** (19a9e95a, 9b30c75f; rounds fp1, fp1b): the 15-point `robe` wound the hood's way, 7 stacked marks (0 front+far #801019, 1 far pair [#5c0810, #a3101c], 2 tear #5c0810, 3 slit, 4-6 horn), `xs: 0.30`, `xsFace: true`, `warlockMarks` passing `p[2]`, a flat #801019 stand-in forearm. Look checks 1 and 2: S1-S3 and light-left pass; (a) sides and (c) tear FAIL (D17).

**Delivers: the redesign** (one spec; units h, y up; points copied from the digest; only the `cadmus` entry changes):
- Near shoulder dropped: `robe` gains (-0.205, 0.860) right after (-0.155, 0.905): 16 points.
- Far shoulder squared: (0.152, 0.918) becomes (0.180, 0.995) in `robe`, mark 0 and mark 1.
- Far hem hiked, in `robe`, mark 0 and mark 1: A4 (0.112, 0.010, 1) -> (0.112, 0.015, 1); N4 (0.1516, 0.110) -> (0.150, 0.170); A5 (0.250, 0, 1) -> (0.215, 0.095, 1). Far corner 0.073 h (102 px large) above the near corner (-0.194, 0.022, 1).
- Tear, mark 2, #5c0810: the digest's 16 points, three teeth left, two right, staggered; its notch points and weights stay.
- Nothing else moves: the hood, slit, horn, A1-A3, N1-N3, the plane lines, `xs`, the arm: still one cloth in three stacked planes, lit left both facings.

**Must not touch.** The `hood` line; the staff; the other entries; `genesis-saga.js`.

**Checks.**
- Implementer: verify.md; the shot set as round fp1c with `--pair fp0`; the other three `diff px: 0`; `--thin 4` in three poses, failing only the horns and the stand-in arm and hand; `--face -1`: #a3101c box left of #5c0810; at h 1400 stand the near and far hem corners' y, 80 to 120 px apart.
- Phase session, background: `py -3 tools/cshot.py mainland fp1c --beat four --at 3.6 --pair fp0`.
- Look check 3, in the app session (the look-judge is not registered headless): statements 1-3 on the fp1c scene, large stand, face-left and `f_0216` pairs; the arm is a stand-in. Asked too: (a) sides uneven, not a mirrored tent? (b) light on the left in both facings? (c) the tear torn cloth with ragged teeth, not a seam, pleat or second slit? (d) a shoulder break that reads as a thin man, not a red cone?
- Fallback: the general one of Constraints; a second FAIL goes to the owner.

### Phase 3 · To the number, in three poses

Kind: code (small). Pieces 3, 4, 7. Needs 1, 2. Designs from the `cadmus: {` entry and the digest's "The entry".
Reviewed: Right (D11)

**Delivers** (one spec, or none):
- `--thin 4` in stand, walk and cast. Target: the only failing pieces are the horn's two tones (#e2c79c, #a8825a; the Pass test exempts them) and pieces of the stand-in arm and old hand, listed apart (phase 4 replaces them).
- Any other failing piece is fixed in the entry by rule. A sliver of base red between a mark and the swaying hem: a tip's point or weight differs between `robe` and the mark; make them equal. A mark point on a robe edge takes the edge's share of the tip's weight (digest Traps). A mark piece under 4 px: move its own points until it holds a 4 px square. Never by deleting a plane, the tear, the slit or the horn, never by moving the `hood` line.
- Nothing failing: no code change; the phase is its shots and its judge.

**Must not touch.** Anything outside the `cadmus` entry.

**Checks.**
- Implementer: the shot set as round fp2; the count and list for each pose; the other three `diff px: 0`; verify.md.
- `look-judge`: statements 2 and 3 on the fp2 scene pair and the large pairs in stand and walk. Statement 1 is not judged here; told: the arm is still a stand-in (phase 4). Asked too: do the three planes run unbroken from crown to hem, and does the hem read as five torn tips, not a comb?
- Fallback: the general one of Constraints.

### Phase 4 · Sleeve and mitt

Kind: code. Piece 6. Needs 1, 2, 3. Designs from the arm code in `drawWarlock` (`js/genesis/genesis-figures.js`, grep `arm`; `P(lat, fwd)`, `seg(`) and the digest's "Sleeve and mitt".
Reviewed: Right (D11)

**Delivers** (one spec). The strip down his side and the torn strips under the arm go: the arm is one plain sleeve (D5: C, D); only the hand on the staff is redrawn, simple (D8).
- Points and draw order from the digest, copied: the mitt first, void black, 10 px across the shaft and 7 along it, no fingers, no highlight; then the sleeve, one flat #801019, four points, from the old elbow `El` (7.6 px inside the cloth since D17) widening from 6 to 10 px to the shaft's near edge, so its cuff covers the mitt's near side.
- Removed: `Sh`, `up`, the four strips, both overlays, the fingers, the highlights, phase 2's stand-in. He is now 11 shapes: robe, hood, 7 marks, sleeve, mitt.

**Must not touch.** How the staff is drawn; `arm: { t: 0.77 }`; the cast motion in `genesis-saga.js`; the entry's robe, hood and marks.

**Checks.**
- Implementer: verify.md; the shot set as round fp3; `--thin 4` in each pose: exactly two failing, the horn's tones; the other three `diff px: 0`.
- `look-judge`: statements 1, 2 and 3 on the fp3 scene pair and the large pairs in stand, walk and cast. Asked too: is "an arm on a staff" plain from far, and does any black show between sleeve and shaft besides the mitt?
- Fallback: black between cuff and shaft: the cuff's lat goes from -0.014 to -0.010.

### Phase 5 · In the scene, the final pairs, the record

Kind: review and doc (no code). Pieces 1, 8. Needs 1, 2, 3, 4.
Reviewed: Right (D11)

**Delivers.**
- Round fp4, the seven beats he is in (firstlock, cadmus, aelius, velindra, four, fifth, fall), in the one command of the digest's "In the scene" (`--beat four --at 3.6`, the six others as `--also <beat>:<m>`, `--pair fp0`); the phase session runs it in the background (about 70 min). An implementer reads each `<m>`, half the beat's length in seconds, from `Gen.BEATS` (`js/genesis/genesis-state.js`) and reports the line. Never seven runs: each clears the round's `frames/`.
- The implementer shoots the shot set as round fp4 and updates the ledger `.claude/cutscene/mainland.md` in its own format: what Cadmus is now (one cloth, three planes and a tear, five torn tips, a sleeve and a mitt, 11 shapes), the 4 px measure and its two exempt pieces.
- For the owner: the pairs, the seven frames, the Try command of `.claude/modes/worktree.md`. Landing waits for his verdict.

**Must not touch.** Anything under `js/` (unless the fallback runs).

**Checks.**
- Implementer: `--thin 4` in each pose: two failing, the horn's tones; the other three `diff px: 0`.
- `look-judge`, all three statements: on the scene pair, the large pairs and the face-left pair (the Pass test's views 1 and 2) and on the `four` pair (view 3). On the other six frames it says only: is he in frame, whole, lit from the screen's left, and the same man as in the pairs? A beat where he is not in frame is shot once more at a quarter of it in its own round (`mainland fp4q --beat <beat> --at <quarter>`): fp4 keeps its frames.
- Fallback: the general one of Constraints; only the failed views are shot and judged again.

## Carry forward

- Phase 1 (8f62e6c0). Shot set as built, `C` = `py -3 tools/cshot.py mainland <round>`, pictures in `snapshots/cshot/mainland/r<round>/`: `C --fig cadmus --h 150 --beside mordrial --x3` -> `fig_cadmus_beside_x3_stand.png`; `C --fig cadmus --h 1400 --pose stand,walk,cast` -> `fig_cadmus_stand/walk/cast.png`; `C --fig cadmus --h 1400 --face -1` -> `fig_cadmus_L_stand.png`; `C --fig mordrial|aelius|velindra --h 1400` -> `fig_<name>_stand.png`; `C --fig cadmus --thin 4 --pose stand,walk,cast` prints only. `--pair fp0` adds `pair_<name>.png` and `diff px: <n>`. Scene before: `rfp0/frames/f_0216.png` (beat four at 3.6).
- r35 (fp0) `--thin 4` failing of seen: stand 35/53, walk 34/52, cast 37/55; horn tones #e2c79c and #a8825a both listed (failing, exempt).
- The fp0 beside x3 picture has a 3 px bottom margin; left as is.

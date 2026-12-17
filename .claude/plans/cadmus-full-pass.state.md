Status: blocked
# Plan state: cadmus-full-pass

## Plan
cadmus-full-pass, `.claude/plans/cadmus-full-pass.md`; branch `claude/mainland-cadmus-93acea`, worktree `C:/Users/Traff/Desktop/sebas/Portfolio/.claude/worktrees/jovial-hamilton-029c60`.

## Architecture now
- `tools/cshot.py`: figure mode (`--fig <warlock>`, `--h --face -1 --beside mordrial --x3 --pose --pair <round> --thin 4`), writes `fig_*.png` / `pair_fig_*.png` into `snapshots/cshot/mainland/r<round>/`. Canvas 1.2 h, beside 2.0 h (D15). Scene `--pair <round>` writes `pair_<frame>.png`.
- `js/genesis/genesis-figures.js` (19a9e95a): `cadmus` entry has a 15-point `robe` wound the hood's way, 7 marks (0 front+far #801019, 1 far pair [#5c0810, #a3101c], 2 tear #5c0810 (9b30c75f), 3 void slit, 4-6 the horn tones and void patch), `xs: 0.30`, `xsFace: true`; `xsL` flips with `f` when `look.xsFace`; `warlockMarks` passes `p[2]` for colour-string polygons; arm = flat #801019 forearm `fo` + old hand (stand-in, only Cadmus has an arm). His `shade` was already #5c0810, so no `baseL`.

## Completed phase
2 (redesign D17) · round fp1c, commit 89992491: `robe` 16 points (near shoulder (-0.205, 0.860) after (-0.155, 0.905)); far shoulder (0.180, 0.995), A4 (0.112, 0.015, 1), N4 (0.150, 0.170), A5 (0.215, 0.095, 1) in `robe`, marks 0 and 1 (neither mark held (-0.155, 0.905), so no near point added, as the digest says); mark 2 the digest's 16 ragged points, #5c0810. Spec `.claude/specs/cadmus-fp2c.md`. BUILT AND MEASURED, LOOK CHECK 3 NOT RUN (see Blocker).
- `--pair fp0`: mordrial, aelius, velindra `diff px: 0`. Cadmus: beside x3 87880, stand 629620, walk 643263, cast 634422, face -1 675319.
- `--thin 4` failing/seen: stand 3/11, walk 3/11 (horns #e2c79c, #a8825a + stand-in hand #a3101c); cast 3/11 (horns + void #080a0c). The fp1b far-hem #5c0810 sliver is gone.
- Face check holds: stand #a3101c x553-857 vs #5c0810 x878-1151; L (`--face -1 --thin 4`) #a3101c x528-801 vs #5c0810 x822-1126.
- Hem corners: 0.073 h = 102 px apart by construction at h 1400 (inside 80-120); a numpy scan could not separate the corners from staff and feet, so not measured in px.
- Scene `py -3 tools/cshot.py mainland fp1c --beat four --at 3.6 --pair fp0`: diff px 8354, 306 s.
- Pictures read: none. For the judge and the owner, in `snapshots/cshot/mainland/rfp1c/`: `pair_fig_cadmus_beside_x3_stand.png` (view 1), `pair_fig_cadmus_stand.png` (view 2), `pair_fig_cadmus_L_stand.png` (face left), `pair_f_0216.png` (in scene); also `pair_fig_cadmus_walk.png`, `pair_fig_cadmus_cast.png`.
- Earlier: 19a9e95a round fp1 (look check 1 FAIL), 9b30c75f round fp1b (look check 2 FAIL (a), (c)); owner chose "Stronger redesign" (D17).

## Next phase
2 · look check 3, in the app session (look-judge not registered headless): statements 1-3 on the rfp1c pairs above (arm is a stand-in), plus (a) sides uneven, not a mirrored tent? (b) light on the left in both facings? (c) tear torn cloth with ragged teeth, not a seam, pleat or second slit? (d) a shoulder break that reads as a thin man, not a red cone? PASS: mark phase 2 done, run phase 3. FAIL: goes to the owner (fallback already spent).

## Requirements / gotchas
- The `look-judge` agent type is NOT registered in the headless autoplan session (Agent tool: "Agent type 'look-judge' not found"), though `.claude/agents/look-judge.md` exists. A `reviewer` stand-in cannot read PNGs: the Read hook refuses every PNG under `snapshots/` for it. So no headless session can run a look check until that is fixed.
- The implementer cannot Read PNGs (hook).
- Walk/cast are at Gen.t 0.2 (D16); thin counts shift with figure x, so compare only within the new canvas.
- A scene run clears its round's `frames/`: one scene command per round. A scene shot takes ~322 s; give it a timeout over 6 min.

## Questions
none

## Blocker
STOPPED by the owner, 2026-12-15, after look check 3. He wants the fp1b look (fallback, 9b30c75f: tear #5c0810, A5 0.250), not D17's fp1c: "you fucked up go back i want the version of my screen shot and then it just needs some minor fixes". D17's code (89992491) is reverted; genesis-figures.js equals 9b30c75f. Pictures of the kept look: `snapshots/cshot/mainland/rfp1b/`. Phases 3-5 of this plan do not run. Polish of the fp1b look goes to a NEW plan written on Fable: still too symmetrical, the arm looks weird (stand-in arm and hand), plus whatever the designer sees. The judge reports p2, p2b, p2c in `.claude/specs/reports/` are input to it.

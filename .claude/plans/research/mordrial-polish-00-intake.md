# mordrial-polish intake: working and measurements (2026-12-17)

Facts for the plan's Current state; anchors drift, grep the names.

## Heights from the look data

Parsed the outline (`robe` + `hood`) of each look in `js/genesis/genesis-figures.js` (a throwaway script outside the repo; regex over the `[x, y` pairs on lines 192/194, 261/262, 296/299, 340/341). Units: the figure's own h; px at G.H = 1080 (the 1920x1080 shot), times the saga h (`genesis-saga.js:67-72`). No warlock style sets `gnarl`, so sx = sy = 1 (figures.js:459) for all.

| warlock | h (G.H) | x range (h) | width | y range (h) | tall | tall px | top px over foot line |
|---|---|---|---|---|---|---|---|
| Mordrial | 0.117 | -0.236..0.256 | 0.492 | 0.075..1.514 | 1.439 | 182 | 191 |
| Cadmus | 0.13 | -0.252..0.170 | 0.422 | -0.043..1.446 | 1.489 | 209 | 203 |
| Velindra | 0.095 | -0.312..0.200 | 0.512 | 0.119..1.425 | 1.306 | 134 | 146 |
| Aelius | 0.07 | -0.395..0.060 | 0.455 | 0.000..1.000 | 1.000 | 76 | 76 |
| Hound | 0.10 | drawn by `drawHound`, not parsed | | | | | |

Caveats: the breeze warp `M` (figures.js:482-501) moves points below ly 1.10 (wider, leaning back; the hem pulled to about ly 0.10-0.13 by `H`), Velindra's `Mf` moves hers, marks outside the outline are not counted, and the foot line differs per figure and beat (not measured: a `cshot.py --dump` of `S.mdY`, `S.cY`, `S.vY`, `S.aelY`, `S.hY` at `fifth` 9.6 gives it).

Mordrial without the hanging part (cut at the slit foot `hem.F` 0.424): ly 0.424..1.514 = 1.09 h = 138 px, the top unchanged; dropped back by 0.349 h to the foot line, his peak sits 1.165 h = 147 px over it (Cadmus 203, Velindra 146).

The ledger's "0.596 h" shoulders (mainland.md Keep, r50) is not what the code draws: the outline's widest row is lx -0.236..0.256 at ly 1.136 = 0.492 h (62 px). 0.596 may be from r50's sketch units; the plan should use 0.492 h.

## What sits where on him (figure units, ly up)

- Hood peak 1.514; face void 1.193-1.417 (226); dark band under the hood 1.114-1.245 (218-220); shoulders 1.136-1.245.
- Slit (`void`, 228): 0.469-1.187; width 0.03 h at ly 1.049, 0.05 at 0.849, 0.03 at 0.649.
- Two long folds (#9b9285 / #801019): ly 0.269-0.899 (222-224).
- Slit foot F = 0.424 (190): below it the white and red front planes (198-216) run on to the five hem points (ly 0.075-0.263), so white meets red with no black between them. `hem.w(y)` = 0 above 0.424, rising to 2 at the lowest tip: the sway weight.
- Casting (`parts.cast`, 236-243): black diamond lx -0.04..0.116, ly 0.669-1.17; a four-point star (two halves, white #ece2d4 / red #a3101c) centred (0.040, 0.994), arms 0.048 across, 0.103 up and down; `wm.cast` fades it 0.3 s (442).

## The judged frame

`snapshots/cshot/mainland/rr3/frames/f_0576.png` in the merge worktree (`gp-shared-layer-206373`) is the only frame of rr3; cshot names frames `f_<round(t x 60)>`, so t = 9.6 s on the round's `--beat`. rr3 has no data.json and no prefix, so the beat is not written down; hound-polish (`.claude/plans/hound-polish.md:110`) shoots the all-five frame as `--beat fifth --at 9.6` = f_0576. In `fifth`, `ritual` = smooth((fifthL - 0.28) / 0.10) (saga-state:320) and Mordrial's pose is `cast` while ritual > 0.1 (saga:127), so at 9.6 s he most likely shows the cast diamond and star. Not confirmed: a plan-writer may not open pictures (file-guard refuses images to subagents other than the look-judge), so neither this frame nor the owner's picture was looked at.

## Reading the Brief against the code

- "he ended up 2 tall": r5d's 0.349 h lift (44 px) is the height he gained on 2026-12-17; his peak (191 px) is under Cadmus's (203) in raw numbers, so "too tall" is about the hanging part and his bulk among the five, or the foot lines in that frame (not measured).
- "that weird lower bridtness part" + "keep him shorter but the top match that size": most likely the cloak below the slit foot (ly 0.075-0.424), where the bright white and red front planes run on below his feet; the ledger (mainland.md:408) reads it the same way ("the lift and 'darker below the feet'"). Not checked against the dashed box.
- "that chest thing": the cast diamond and star if f_0576 is mid-ritual; else the slit or the dark band under the hood.
- "a line like cadmus": Cadmus has no chest mark (cadmus-method.md:16: tall planes hood to hem, nothing at chest height); which line he means (a plane edge, a thin slit) is not pinned.

## Motion today (what "animating his moving cloak" starts from)

All in drawWarlock: hem drift hs = 0.008 h sin(2 pi G.t / 2.75 + ph) (454) times each hem point's weight (`hem`, 559); hover 0.012 h sin(2 pi G.t / 3.4) (458); flight only: bob 0.03 hMd sin(2 pi G.t / 3) (saga 135), tilt -0.105 rad x mdFl (138), hemLift clamp(vy / 6h) x 0.05 h (457). The breeze shape itself depends on wind only, not on time: it does not flutter.

## Shots

Closeups, fall frames and pairs: `.claude/handoff.md:35` (cshot usage `tools/cshot.py:2-38`: `--fig`, `--pair`, `--against`, `--clip`, `--grid`). Current look: `snapshots/cshot/mainland/rm8/` (fall 1/3/5), `rm7s/` (stands), `snapshots/relay/mordrial-m7/`.

## Research index (01-06)

Wave 1 (01-03) is thin: many numbers are the researcher's own rules (J, OURS, "memory"). Wave 2 (04-06) is sourced and replaces those where it could; read the wave-2 file first.
- `01-cloak-motion`: four motion directions (one-spring slab, 2-3 panel chain, held poses, hem wave); pick: the chain, a hem wave only in flight.
- `02-casting-circles`: circle anatomy, directions A-D (twin seals, broken wheels, one sigil, wheels behind the shoulders), pair rules, legibility without glow.
- `03-proportions-value`: cut the hang vs scale vs thin; value on the cloak (dark low); the chest line options 3A-3C. Its 0.596 h shoulder figure is the ledger's, not the code's 0.492 h.
- `04-cloak-motion-deep`: flag papers, Alan Wake, Spine/Live2D, Slow Rush: period 1.2-1.8 s, damping 0.3, quarter-period hem lag, 20 % inertia, flutter 0.5 U/L Hz; recipe per situation (idle, turn, flight, fall, lying, cast).
- `05-casting-circles-deep`: Clip Studio timings (stepped 8 fps spins), wagon-wheel limit, Riot life curve; new directions (dials, outline hoops, made plates, mid-value hold with a top-value flash); red #a3101c on the night about 2.4:1, needs a light core.
- `06-proportions-value-deep`: Valve/Dota "dark at the feet", primary trait kept (shoulders), trim the hang not the width; front-line options; judge height in the five-figure frame.

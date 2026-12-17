# hound-polish 04: the Hound's motion as numbers (phase 3; D35)

Checked on paper by `W/gait9.py` (picture `W/gait9.png`, both gitignored): rest pose exact, no limb clamped, elbows under the cloak's front edge, knees under its back, planted feet slip 0.22 px a frame on average (2.5 at worst, at his 10.9 px a frame peak). Never retuned in the run: a number that looks wrong is the owner's to say on the clip.

Units: u forward, v up, 1 = his height h (108 px). p = phase in turns. g = 0 slow crawl .. 1 low bound. m = 0 standing still (draft 8 exactly) .. 1 moving. `sm(x) = x*x*(3 - 2x)`; `G(a, b) = mix(a, b, g)`.

## Feet
- T = G(0.50, 2.4) (h carried in one turn); S = G(0.101, 0.19) (half sweep); du = 2 S / T (the part of the turn a foot is down). du always comes from S and T: that is what keeps a planted foot still on the ground.

| foot | q0 | standing (u, v) | running u |
|---|---|---|---|
| near hand | 0 | 0.585, 0.055 | 0.50 |
| far hand | 0.14 | 0.34, 0.055 | 0.36 |
| near foot | 0.533 | -0.36, 0.05 | -0.25 |
| far foot | 0.631 | -0.16, 0.05 | -0.20 |

- q = frac(p - q0). q < du: x = S - 2 S q / du, y = 0. Else w = (q - du) / (1 - du): x = -S + 2 S sm(w), y = lift * sin(pi w); lift = G(0.045, 0.13) for hands, G(0.045, 0.08) for feet.
- Foot point = (mix(st.u, mix(st.u, run, g) + x, m), st.v + y m). The whole paw or hand moves by (foot point - standing point); its tips given at a fixed v rise by y m too.

## Body, B
- bob = m (G(0.015, 0.045) cos(4 pi (p - 0.41)) - 0.03 g); pit = m G(0.034, 0.05) cos(2 pi (p - 0.90)).
- B(u, v) = (u, v + bob + pit u / 0.25). Every point that is not a paw or hand goes through B: body, ribs, cloak, folds, lining, trim, face, eye, clasp, knot, tail, hips, shoulders.

## Limbs (root, joint, end at rest)

| limb | root | joint | end | joint lies |
|---|---|---|---|---|
| near arm | 0.265, 0.60 | 0.225, 0.335 | 0.55, 0.10 | right of root to end |
| far arm | 0.23, 0.54 | 0.10, 0.35 | 0.31, 0.10 | right |
| near leg | -0.23, 0.60 | -0.11, 0.37 | -0.42, 0.25 | left |
| far leg | -0.21, 0.60 | -0.02, 0.385 | -0.26, 0.235 | left |

Segment lengths = the rest distances. Root = B(root); end = foot point + (rest end - standing point); joint by the two-segment solve on the side named (left and right are seen walking from root to end with v up), the end held within reach. Bands, knuckles and folds on a limb keep their place along their segment. A limb point that lies on neither segment (the middle of the upper arm, the elbow wedge, the thigh's offsets, the hock tuft) is fixed to one segment, the upper one if it is nearer the root or halfway, the lower one if it is nearer the middle joint: it keeps its distance along and across that segment.

## Cloth lag
After B, with the point's rest (u, v): k = clamp((0.62 - v) / 0.40) * clamp((-0.05 - u) / 0.25), both 0..1; move by m k (-0.10 g + 0.02 sin(2 pi (p - 0.2)), 0.07 g + 0.05 g cos(4 pi (p - 0.53))). Cloak, folds, trim and lining only.

## Breath (always on, any m; t = seconds)
Body (what B moves) v + 0.006 sin(1.7 t); cloak hem (k > 0) u + 0.006 k sin(1.1 t + 6 u); tail v + 0.03 sin(0.9 t) at the tip, falling to 0 at its root. No breath on planted hands and feet. At t = 0 the hem term must be 0 too: use 0.006 k (sin(1.1 t + 6 u) - sin(6 u)).

## The walk home (state, pure functions of the beat clock)
- DT = |(DUEL_U - 0.05) - (CITY_U - 0.28)| * G.W / (0.10 * G.H) (17.6 at 1920 x 1080); x = homeH * DT; e(x) = min(x, DT - x).
- g(x) = sm(clamp(e / 2.5)), m(x) = sm(clamp(e / 0.6)); turns(x) = the integral from 0 to x of dx / T(g(x)), 64 steps (midpoint).
- Whole walk: 9.78 turns, peak 2.59 turns a second.

# The build's details (phase 3 names these sections)

## Draft 9 and its pictures (spec 1)
- `W/draft9.js` = `draft8.js` (global `DogDraft9`) plus the motion above: `side(ctx, x, y, h, f, { p, g, m, t })`, all 0 when absent; the unused `rim` helper goes.
- `W/sheetD9.js`: the stance, then the 8 phases p = 0 .. 7/8 at g 0.4 and the 8 at g 1, m 1, large (h about 5 x 54 px), labelled.
- `W/sheet9.py <root> <round> <5x png>` from `sheet.py`: BEFORE r6 left, AFTER right, every pair from the same-named frames of r6 and the round, the same box both sides: `f_0576` 840,390,1130,580 at 3x; `f_return_0120` 1190,420,1510,570 at 3x; `f_fall_0180` and `f_fall_0150` with `sheet.py`'s two fall crops. AFTER only: `f_return_0204` 452,444,772,594 at 3x. The 5x picture last. `--widen` kept.
- Check: draft 8 and draft 9 with `{}` on two canvases in one `jscheck` run: 0 pixels differ.

## Port and scene edits (spec 2)
- `W/port9.py` from `port6.py` (blocks found by first line; `DogDraft.mk(` to `houndKit(`, `C.` to `HOUND.`): writes the palette and one `houndSide`; removes `houndCrouch`, `houndLope`, `HOUND_UP`, the kit's `digit` and `tufts`, and palette keys without a use.
- `F.drawHound`: the `run` and `jaw` lines go; one `houndSide(ctx, x, y, h, f, { p: o.turn || 0, g: o.gait || 0, m: o.go || 0, t: G.t })`. No reduced-motion branch: the function has none today, add none.
- `genesis-saga.js`, his call: `a`, `face`, `turn: S.hTurn, gait: S.hGait, go: S.hGo`.
- `genesis-saga-state.js`: `hU = mix(nestU + 0.033, DUEL_U - 0.05, fallIn)` and `hY = mix(gy(-0.04, nestU + 0.033), gy(-0.06, DUEL_U - 0.05), fallIn)`, so his feet are on the ground where he stands (a fallback of 0.040 changes both). `hGo`, `hGait`, `hTurn` start at 0; in the `fall` block they are `air`, 0.6, `fall * 10` (in the air the feet need not plant; `air` is 0 at both ends); in the `return` block m(x), g(x), turns(x) of "The walk home". They replace `hRun` (its line and its place in the return object).
- `genesis-ritual.js` `target`: with b = `S.hBorn || 0`, x = `G.sx(mix(S.nestU, S.hU, b)) + b * S.hFace * 0.033 * G.H` (his chest, not his foot point). y keeps its formula, but `GenMain.surfY` goes on reading the nest, `G.sx(S.nestU)`.
- Check: ALL OK; no `hRun`, `houndCrouch`, `houndLope`, `HOUND_UP` or `DogDraft` left in `js/genesis/`.

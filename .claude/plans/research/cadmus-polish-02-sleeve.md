# Cadmus polish: sleeve, cuff and mitt working (ready gate round 1, 2026-12-15)

Worked from digest 01 (staff, grip, `P`) and `genesis-figures.js:656-672, :712-718`. Model: grip = foot + 0.77 x (tip - foot); u = staff unit vector; `P(lat, fwd)` = grip + lat x (uy, -ux) + fwd x u (facing right, y up). px at h 140. Pieces rasterised at h 1400 and tested as `cshot.py --thin 4` does (a 40 x 40 px square must fit).

## Points

- Cuff top `P(-0.040, 0.036)`: stand (0.248, 0.839), cast (0.334, 0.925). Cuff bottom `P(-0.040, -0.038)`: stand (0.244, 0.765), cast (0.310, 0.855). Torn point `P(-0.060, -0.080)`: stand (0.222, 0.724), cast (0.277, 0.822).
- Front edge of the new robe: 0.152 + (0.918 - ly) x 0.0202 below ly 0.918. Root (0.100, 0.930) is 7.0 px inside, elbow (0.118, 0.868) 4.9 px.

## Standing and walking (root 0.930, elbow 0.868)

| pose | top edge | underside | depth at elbow / torn point | leaves the outline at ly |
|---|---|---|---|---|
| stand | 31.5 deg down, 24.4 px | 54.2 deg down | 6.1 / 15.6 px | 0.898 to 0.818 |
| walk, staff +3 deg | 25.7 deg down, 29.9 px | 45.4 | 6.7 / 16.2 | 0.905 to 0.832 |
| walk, staff -3 deg | 41.3 deg down, 19.5 px | 65.7 | 4.9 / 14.1 | 0.884 to 0.787 |

## Cast (D15)

- With the standing root: top edge (0.100, 0.930) to (0.334, 0.925), 1.3 deg down, 32.8 px, 25.7 px of it outside the body at ly 0.93: the shoulder ledge.
- One root cannot serve both poses: the cuff top moves by (0.086, 0.086) between them, so a root low enough for 10 deg in cast (ly 0.883) leaves 17 deg standing (was 32). So only the cast points move (`pose === "cast"` is a hard switch at :657, the staff jumps there too).
- A root above the cuff (ly 0.974 for 12 deg down) leaves the outline 8 px under the hood corner: a dropped shoulder. So the edge rises from the chest.
- Cast root (0.100, 0.878): atan((0.9246 - 0.878) / 0.2342) = 11.3 deg up, 33.4 px. Cast elbow (0.118, 0.852): underside to (0.277, 0.822) falls atan(0.0304 / 0.1593) = 10.8 deg, 22.7 px. Depth 4.1 px at the elbow, 12.6 px at the torn point; 6.1 px thick where it leaves the outline (ly 0.888 to 0.845). Convex.
- Limits: both edges 10 deg or more off level (build gate, finding 3). Top 12 deg with the underside 10 would leave 4.0 px at the elbow; these values keep 1 deg of margin on each.
- Tuning fallback, cast root (0.100, 0.862): 15.0 deg up; 2.0 px at the elbow, 4.4 px thick at the outline; still convex.
- `o.reach` (:660) turns the cast staff toward a target: not modelled; the scene frame of look check 3 shows it.

## Cuff opening and mitt (D12)

- As first planned (opening to lat -0.058, mitt void): with the mitt `#5c0810` the void left over is 3.6 x 11 px and holds only a 2.6 px square: fails `--thin 4`.
- New opening `P(-0.036, 0.034)`, `P(-0.036, -0.038)`, `P(-0.070, -0.036)`, `P(-0.082, -0.008)`, `P(-0.062, 0.014)`: visible crescent 43 to 44 px2, box about 7 x 10 px, largest square 4.8 (stand), 4.8 / 4.6 (walk), 4.6 px (cast); none of it leaves the sleeve in any pose, the cast fallback root included.
- Thin fallback (third and fourth points to (-0.074, -0.038), (-0.084, -0.010)): 46 px2, squares 5.0 / 5.0 / 5.0 / 4.6 to 4.8 px.
- Mitt: 10.4 px across the staff, 7.8 px along it; its own `#5c0810` piece, 69 px2, box 10.7 x 8.0 px standing (11.5 x 9.2 in cast), largest square 6.0 to 7.0 px. `#5c0810` on the `#0e1215` canvas differs by 78 red levels (void differed by 6).
- Tuning fallback (every fwd and positive lat x 1.25): 11.6 x 9.8 px, 97 px2; the near edge stays, so the crescent is unchanged. Scaling every point would cover 1.2 px of the crescent and fail it.
- Plank fallback (torn point (-0.066, -0.100), standing elbow (0.112, 0.880)): standing depth 5.1 / 18.5 px; cast underside 17.8 deg down; convex in every pose, all fallbacks together included.

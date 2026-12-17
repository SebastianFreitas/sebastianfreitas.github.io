# hound-polish: proportions, r5 beside new (2026-12-15, Parts B and C)

Units: `h` = the figure height (108 px at 1080, `genesis-saga.js:71`); `u`
across (positive = the way he faces in the lope, the near side in the
crouch), `v` up from the foot line; 0.01 h is about 1 px. r5 numbers are
from `js/genesis/genesis-titans.js` at the line given. "Kept" = copy r5's
points. A new number names the rule it comes from. The owner's answers
of 2026-12-15 are in: knees level with the hood top, three humps in a
row; the tail a thin whip. Work folder W = `snapshots/cshot/hound/work/`.

## Palette (`HOUND` :204-210)

Greys times 2/3 per channel, rounded (the owner's "about a third darker"):

| token | r5 | new | working |
|---|---|---|---|
| hoodL | #8f7a7d | #5f5153 | 143,122,125 -> 95,81,83 |
| hoodS | #5e494c | #3f3133 | 94,73,76 -> 63,49,51 |
| hoodD | #35262a | #23191c | 53,38,42 -> 35,25,28 |
| clM | #766264 | #4f4143 | 118,98,100 -> 79,65,67 |
| clF | #493639 | #312426 | 73,54,57 -> 49,36,38 |
| lin | #231619 | #170f11 | 35,22,25 -> 23,15,17 |
| linD | #170e10 | #0f090b | 23,14,16 -> 15,9,11 |

- Check: brightest channel of every grey (95) is under the band's (176,
  `band #b0141c`) and the eye's (255, `eye #ff2a2a`), so eyes and bands
  are his brightest marks.
- `claw #b9a58d` and `clawS #75675b` are deleted with every use (toe and
  finger talons :326 :339 :361 :376 :453 :480, lope fangs :546-549).
- Reds, `face`, `eye`, `band`, `bandS`, `body`: kept.
- Fallback tone `nearH #601821` (96,24,33 = `nearL` 64,16,22 times 1.5;
  it sits between Obrokxus's lit 46,10,14 and iris 150,18,24, `OBR` :118).
  Not in the first sketch. Used only when the look-judge cannot say Pass
  test line 3 on the 3x crop: then shins, feet, toes and tail take
  `nearH` as lit on the near side and `nearL` on the far side.

## Light and flat parts (both poses)

- **Light from screen left on both facings** (`art-style.md` "Light from
  the left"; the other warlocks' `litShade` darkens their right side,
  `genesis-figures.js:224`). r5 multiplies the shift by `f`, so in `return`
  (`hFace` -1, `genesis-saga-state.js:359`) he is lit from the right, and in
  `fall` it flips. `Paint.offsetShade(g, trace, dx, dy, a, b)` leaves `b` on
  the edges the shift moves away from. So, `f` dropped, sizes kept:
  `shade` (`houndKit` :233, `W/kit.js`): dx = `-(off ?? 0.035) * h`, the dark
  strip on the right edge; `rim` (:299, :426, `W/draft6.js`): dx = `k * 0.7`,
  dy = `k`, the lit sliver on the left and top edges. (The art review wrote
  `-k * 0.7` for `rim`: that puts the lit sliver on the right.)
- **Tail and every digit: one flat fill, no `rim`, no `shade`, no strips on
  top.** A digit takes its own limb's lit tone (near `nearL`, far `farL`);
  the tail is `nearL` in both poses and counts as near side in the tone
  fallback. Working: r5's `rim` on the tail (off 0.026) is a sliver 2.0 px
  across and 2.8 px down; the new tail is 5.4 px at the root and 2.2 px at
  three quarters, so the sliver would be an outline, then all of it.
- Shins, forearms, foot pads, palms and cloth keep `shade` or `rim` as r5.

## Crouch (front view, `houndCrouch` :292)

| part | r5 (line) | new | rule |
|---|---|---|---|
| hood crown | v 0.94 (:393) | v 0.94 | kept |
| ear tents | two, to v 1.03 (:393-398) | none | the wolf ears are a named fault; no face |
| hood width | 0.26 at the cheeks, 0.36 at the flare (:393-395) | kept | |
| lappets | two, to v 0.565 and 0.50 (:394) | one cloth point on the centre line (u 0.01) hanging to v 0.45 | the lope's drooping cloth muzzle seen from the front |
| void | u -0.072..0.102, v 0.57..0.90 = 0.17 wide, 0.33 tall (:402) | same box, all `face` black | snout, mouth, nose, fangs (:410-420) deleted; brow point (:405) kept |
| eyes | two slanted blades, each 0.048 long, 0.026 thick (5 by 2 px), inner gap 0.03, at v 0.785 = 0.115 under the void's top (:407-409) | kept | "two small red eyes"; the lower two thirds of the void stay empty |
| mantle | 0.74 wide (u -0.365..0.372), top v 0.845 (:382-387) | 0.50 wide (u -0.25..0.25), top v 0.80 | torso 0.39 (:329) plus 0.055 of cloth each side |
| skirts | 1.08 wide over both thighs and knees (u -0.525..0.552, :342-347) | a strip 0.16 wide along each thigh from the hip to 0.10 short of the knee, tatters hanging 0.12 | no grey mound: the outermost shape is the dark knee |
| back panel hem | 0.78 wide (u -0.385..0.39, :311-313) | 0.52 wide (u -0.26..0.26), nowhere wider above the hem; no tatter of any layer hangs in the gap | inside the ankles, so sky shows between each shin and the panel: gap at least 0.06 (6.5 px) from v 0.15 to 0.60 (Check 2: 0.064 at the tightest). Fallback: narrow the hem 0.01 a side until it holds; the shin never moves |
| knee | joint at v 0.51 / 0.50, u 0.465 / -0.445 (:332 :319) | joint (0.45, 0.89) and (-0.45, 0.89), top v 0.94 | level with the hood crown: three humps in a row, knee, hood, knee (owner 2026-12-15); the thigh runs from r5's hip point to the new knee at r5's widths |
| ankle | (0.34, 0.165), (-0.325, 0.165) | (0.36, 0.14), (-0.36, 0.14) | |
| shin length | 0.367 near, 0.356 far | 0.76 | knee to ankle; 2.07 times r5, the toes' "about twice" |
| shin width | 0.112 -> 0.074 near, 0.105 -> 0.07 far | kept | longer at the same width |
| near forearm | elbow (0.25, 0.50) to wrist (0.075, 0.15), 0.39 long, 0.096 -> 0.06 wide (:365-366) | elbow (0.26, 0.66) to wrist (0.04, 0.10), 0.60 long, widths kept | same forearm as the crawl; five bands kept (:368-372) |
| far forearm | elbow (-0.285, 0.555) to wrist (-0.11, 0.39), 0.24 drawn (:352-353) | elbow (-0.27, 0.66) to wrist (-0.11, 0.39), 0.31 drawn (it points at the viewer) | three bands kept (:355-357) |
| foot pad | 0.24 wide (u 0.262..0.505, :334) | 0.12 wide wedge under the ankle | the foot is its toes |
| toes | 3 per foot; chain 0.052 / 0.064 / 0.113 plus a 0.05 bone talon (:336-339); root 0.07 wide | 3 per foot; each ONE shape, 0.22 root to point, 0.05 wide at the root, 0.027 at the last knuckle, 0 at the point; two knuckles, each standing 0.03 above the root-to-tip line | 2 times r5's lope toe 0.112 (:436-438); widths from :438 |
| toe splay | tips 0.26 apart (:336-338) | outer tip at ankle u + 0.20, inner at ankle u - 0.16, middle straight at the viewer (tip at ankle u) drawn 0.12 long; roots at ankle u -0.02, 0, +0.02; tips on v 0..0.02; near foot spans u 0.20..0.56 | the digit-gap check below |
| planted hand | 4 fingers, chain about 0.095 plus 0.055 talon, tips at wrist u -0.15..+0.135 (:374-377) | 4 fingers built like the toes, 0.22 long but foreshortened like the middle toe (drawn 0.15, 0.10, 0.07, 0.10): r5's four roots at v 0.08, tips on v 0.01 at wrist u -0.21, -0.093, +0.023, +0.14 | follows the feet; tips at u -0.17..0.18, so 0.02 clear of the near foot's inner toe (0.20) and 0.03 of the far one's (-0.20) |
| dangling hand | 4 fingers 0.11 / 0.15 / 0.15 / 0.11 plus 0.05 talon (:359-361), palm 0.07 | 4 fingers 0.21 / 0.28 / 0.28 / 0.21, each one shape ending in its point | they hang until the points are 0.04 off the ground (wrist v 0.39 - palm 0.07 - 0.04) |
| chest ruff | :389-390 | kept | not named |
| tail | along the ground from (-0.12, 0.37) to (-0.74, 0.12), 0.095 -> 0.118 wide, brush (:303-308) | a thin whip (owner 2026-12-15): root as r5, 0.05 wide at the root, 0.02 at three quarters, 0 at the tip, no brush, one arc up to a tip at (-0.62, 0.55); nowhere under v 0.25 | about half r5's thickness; off the ground band so it reads against the sky |

Digit-gap check, both poses (printed from the points): at mid-length every
toe and finger is at least 0.02 (2 px) clear of its neighbour, edge to edge
(Check 3: all hold). Fallback: move an inner digit's tip, or shorten it by
up to 0.04; the outer tips never move (hand and foot would touch).

## Head options (phase 2 step 6, only when the judge asks for them)

The owner agreed the faceless hood (research 02 piece 1), so A is what is
built; B and C are sketches, never ported before he picks. `W/heads.js` = a
copy of `draft6.js` whose crouch takes `o.head`; `W/heads.png` (1440 x 900,
`sheetC6.js`'s backdrop) shows A, B, C from left to right, the whole crouch
360 px tall (about 460 px wide each) and the same three at 108 px under
them, with the letters. Points are the hood's own (before `br`):
- **A**: as built.
- **B, low cloth ears** (the hood pushed up from inside, no tents): r5's two
  tent places (:393), each one ROUNDED point: base (-0.075, 0.955) and
  (-0.118, 0.90), control point (-0.125, 1.00); the other side (0.10, 0.955),
  (0.142, 0.90), (0.16, 1.00). The curve tops out at v 0.984 = 0.04 above the
  crown 0.94, under half of r5's 0.09. No dark inner ear.
- **C, cloth snout** (the crawl's muzzle from the front): the hood's cloth
  over the lower void, 0.10 wide at v 0.74 (0.02 under the eyes' lower edge,
  0.785 - 0.024), 0.05 wide (the crawl's muzzle tip) at v 0.52, running into
  the cloth point at v 0.45; `shade(hoodL, hoodS, 0.02)`. The void is 0.17
  wide there, so about 0.035 of black stays on each side.
- Not offered: the hood sunk below the knees (the art review's b): the
  owner chose knees level with the hood.

## Crawl (side view, `houndLope` :422)

| part | r5 (line) | new | rule |
|---|---|---|---|
| hip H, shoulder S | H (-0.24, 0.46), S (0.24, 0.50) (:430) | H (-0.24, 0.60), S (0.24, 0.40) | rump high, front low; the back slopes 23 degrees down to the front |
| hind leg | thigh 0.22, shank 0.21, foot 0.13, hock joint, knee below the hip (:443-445); widths 0.17 -> 0.125 -> 0.076 -> 0.056 | thigh 0.32 up and forward to a knee at H + (0.20, 0.25) = (-0.04, 0.85) at mid-stance, shin 0.76 down and back to the ankle (-0.30, 0.13) (check: 0.32 and 0.766 from these points), foot 0.13 to the toe root (-0.19, 0.06); widths 0.125 -> 0.10 -> 0.076 -> 0.056 | the crouch's own leg from the side; the knee stands about 0.2 above the back |
| front leg | upper 0.21, forearm 0.23, hand 0.085 (:465-467); widths 0.12 -> 0.085, 0.09 -> 0.058 | upper 0.215 up and back to an elbow at (0.16, 0.60), forearm 0.60 down and forward to the wrist; the elbow is at (0.16, 0.60) when the wrist is at (0.52, 0.12), which is 0.396 from S and so the closest the hand can come (the two segments fold to 0.385): the hand works ahead of that point (gait row); widths kept | the elbow stands 0.10 above the back at the shoulder (cloak top v 0.50) |
| paws | `toes()`: 3 toes, 0.066 plus a 0.046 talon, fan -0.55 / -0.05 / +0.45 rad (:434-438) | 3 toes on a foot, 4 fingers on a hand, each one shape 0.22 long, 0.05 -> 0.027 -> 0, lying forward: toes at -0.25 / +0.30 / +0.85 rad with roots 0.02 apart up the foot's end, fingers at -0.25 / +0.10 / +0.45 / +0.85 with roots 0.025 apart up the palm's end; the lowest root at v 0.06 when the limb is planted; the hand's palm 0.085 long (r5's) from the wrist to it (0.06 ahead, 0.06 down) | the crouch's digits; lowest tip at v 0.006 (a fan from -0.6 put it 0.064 under the ground and left the fingers 0.009 apart) |
| gait | four legs by angle formulas; pairs at phase 0 / 0.5 and pi / pi + 0.5 (:484-508): a gallop | each wrist and ankle: `u = centre + half-stride * cos(q)`, `v = centre + lift * max(0, -sin(q))` (stride row): flat on the ground while it moves back, an arc in the air while it moves forward, never under the centre's v. `q` = p far hand, p + pi near hand, p - 0.3 near foot, p + pi - 0.3 far foot. Elbow and knee by one local function in the lope, `reach(root, end, L1, L2)`: the distance root to end clamped to `abs(L1 - L2) + 0.01 .. L1 + L2 - 0.01`, the joint on the LEFT of root -> end, offset along (-dy, dx) in (u, v): the elbow above its line, the knee AHEAD of the hip (the other solution, (-0.37, 0.89), bends the leg backwards like a bird's) | a crawl moves opposite hand and foot together |
| stride | none named | half-stride 0.10 for hands and feet. Wrist centre (0.66, 0.12), lift 0.10: rear end (0.56, 0.12) is 0.425 from S (over 0.385), front end (0.76, 0.12) is 0.59 (under 0.815); elbow v 0.61 at the rear, 0.57 at the front (above the cloak top 0.50). Ankle centre (-0.30, 0.13), lift 0.03 (the foot drags: lifted any higher under the hip it comes inside 0.44, the folded leg); knee v 0.88 at the front end, 0.85 at the centre, 0.75 at the rear end | a half-stride of 0.16 drops the knee to v 0.67, level with the back, and the owner's crawl has the knees above it. Check on the 8-phase draft: with the bounce and pitch of the next row in, at every phase the clamp moves no wrist or ankle more than 0.02, every knee is at v 0.74 or more and ahead of its hip, every elbow at 0.54 or more, no point of him under v 0 (Check 1: 0.016, 0.744, 0.545, 0.006). Fallback: lower that limb's lift by 0.02, then the half-stride of all four by 0.02, until it holds |
| bounce, pitch | `by` 0.025, `pit` 0.05 (:428) | `by` 0.012, `pit` 0.015 | a low crawl does not rock; judged on the clip, not the still |
| head | at S + (0.19, 0.035); hood 0.38 long, 0.18 deep, ear to 0.265 above; black muzzle to 0.285 ahead; jaw, red mouth, four fangs (:536-557) | starts at S + (0.06, 0.10), = (0.30, 0.50), runs forward and down 0.40 to a bend at (0.66, 0.32), then hangs 0.12 straight down to a limp tip at (0.66, 0.20): 0.52 along the cloth; the tip's place wins; 0.18 deep at the nape, 0.05 at the tip; no ear, jaw, mouth or fangs | the run to the bend is r5's hood plus snout (0.415); carried below the shoulder |
| void and eye | muzzle shape (:545); eye blade 0.067 by 0.026 (:559) | a black slot under the hood's lower edge, 0.20 long, 0.06 tall; the same blade inside it, 0.10 back from the slot's front end | one eye |
| cloak | back and flanks, 0.22 to 0.245 deep; hem of 5 points, 4 tatters flying back 0.33-0.38 (:512-519) | same cover and depth; the lower edge ONE sagging line with at most 2 tears of different size; one tail of cloth 0.30 long hanging down behind the rump | r4 was stiff slabs with clean ends, r5 a row of barbs: at most 4 points on the whole cloak, never two the same size side by side |
| mantle | 0.40 long; 3 hackle points on top, 4 forked strips swept back (:527-531) | a short cape 0.28 long over the shoulders; plain top; lower edge torn in 2 uneven steps; the elbows rise through it | no hackles, no forks |
| hind skirt | a block 0.335 long, 0.25 wide on the thigh (:457-461) | the cloak's side lying on the thigh: 0.20 wide at the hip, tapering to 0.06 two thirds of the way to the knee, one torn diagonal edge | |
| tail | from (-0.25, 0.45) to (-0.74, 0.25), 0.09 -> 0.105 wide, brush to u -0.99, carried low (:488-493) | a thin whip (owner 2026-12-15): from the rump (-0.26, 0.62), 0.05 wide at the root, 0.02 at three quarters, 0 at the tip, 0.75 long, no brush, down and back in one arc with the tip curling up; nowhere under v 0.30 | off the ground: the grey ridge is behind it there, not sky (Check 4) |
| belly line | v 0.385..0.44 (:498 :503) | v 0.28 at the front to 0.49 at the hip | at least 0.25 of open ground under him between the hands and the feet |

## Gait rate (phase 3)

The caller passes `run = G.t * 9` (`genesis-saga.js:122`), 9 / 2 pi = 1.43
turns a second; one turn carries him 4 x 0.10 h = 43 px. Measure his speed
`v` in px a second in `return`, on round 51's frames at 1.5 and 2.0 s (he
fades later in the beat; at 2.0 s he is still whole, eye 221). `W/hx.py` looks only at rows 420..570,
columns 990..1710 (the return crop and 200 px a side) and prints per frame:
- `eye`: count and mean column of the pixels with R over 180, G and B under
  60 (on r5's 2.0 s frame that is his blade alone, 12 px in the crop);
- `cloak`: count and mean column of the pixels within 6 a channel of
  (69,57,59), the new `clM` as the scene draws it (Check 4: the scene
  darkens him, so palette values never match a frame).
Measured = `eye` at least 8 and `cloak` at least 30 in both frames, and the
distance eye to cloak the same in both within 10 px. Then `v` = the eye's
move in px / 0.5. Rule: `k` = (v / 43) / 1.43, clamped to 0.5..1.0 (never
faster than r5's gallop), used only inside the lope as `p = run * 2 pi * k`;
the caller is not touched. Not measured: `k` = 1, and the report says so.
With `k` in, one turn is `run` 0 to 1/k, so the 8 phases are `run = i / (8 k)`,
i 0 to 7: p = 2 pi k * i / (8 k) = 2 pi * i / 8 (for k 0.5, 0.7 and 1 the same
0, 1/8 .. 7/8 of a turn; `run = i / 8` at k 0.5 stops at 7/16).

Clip crop: the eye's column at 0.5 and 3.5 s on the line through the two
frames (he moves left); x0 = the smaller less 200, x1 = the larger plus 200,
held inside 0..1920 (the tail ends about 150 px behind the eye; the
walk eases in and out, so the line overshoots, never cuts). Not measured:
x0,x1 = 890,1810.

## Sheet

- One script, `W/sheet.py <root> <round> <t2> <crouch 5x png> <crawl 5x png>`
  (from `W/sheet_r5.py`): left `snapshots/cshot/hound/r5/frames`, right
  `.../r<round>/frames`, labels `BEFORE r5` and `AFTER r<round>`; writes
  `snapshots/cshot/hound/r<round>/hound-r<round>-sheet.png`.
- Crops, the same box on both sides: fifth 840,390,1060,580 at 3x; return
  1190,420,1510,570 at 3x (r5's 1240..1460 plus 50 px a side: the new
  crawl runs from the tail at u -0.90 to the finger tips at u 1.06, 0.35 h
  = 38 px further forward than r5's 0.715); fall 640,160,1100,580 at 1.5x
  and 860,400,1100,560 at 3x, for `fall` 3.0 and for `fall` t2.
  Check: the look-judge is asked whether any part of him is cut by a crop
  edge; fallback: widen that crop 40 px a side on both sides and rebuild
  the sheet (no new capture).
- Second fall frame, t2 -> phase decides (phase 2, on r5's code, before
  the port). Measure: `py -3 tools/cshot.py hound 50 --beat fall --at
  1.0,1.5,2.0,2.5,3.5,4.0,4.5,5.0`, then `W/fallpick.py` prints for each
  frame `hood` = the count of pixels with R 105..135, R - G 13..24, B - G
  0..6 (r5's `hoodL` as the scene draws it, 117,100,102 in `fall`; the
  palette value 143,122,125 is in no frame) and `eye` = the count of pixels
  with R over 180, G and B under 60 inside the 120 px square centred on the
  middle hood pixel. Only the largest patch of hood pixels (each within
  40 px of the next) counts, so a stray match elsewhere moves nothing.
  Rule: a frame is clear when `eye` is 8 or more (the blade is 7 by 3 px)
  and `hood` is at least 0.8 of the largest `hood`; t2 = the clear time
  nearest 3.0 (a tie: the earlier), t2b = the next nearest. No clear frame:
  t2 = the one with the most `eye`, no t2b. Every `eye` 0: t2 = none, the
  stills are shot without a second `fall` time, the sheet shows `fall` 3.0
  only and says so.
  The new head hangs lower and further forward than r5's, so t2 is checked
  again on the new drawing: the first stills round (6) shoots t2 AND t2b in
  one go (cshot wipes a round's frames, so one frame cannot be re-shot),
  and `fallpick.py --check 6` counts `eye` in both, in the 160 px square
  round the same time's r50 hood pixel: 8 or more passes. t2 passes: keep
  it. Else t2b passes: it becomes t2. Neither: t2 = the one with more
  `eye`, and the sheet's first line says his head is part covered. Later
  rounds shoot the settled t2 only.
  The r5 side of that pair is `r50/frames/f_<t2 * 60, four digits>.png`;
  the new side is `r<round>/frames/f_fall_<the same>.png`, shot with
  `--also fall:<t2>`.

## Checks (2026-12-15, round-1 build review; py -3, 1 u = 108 px)

1. **Crawl cycle**, 720 steps, bounce and pitch in, flat-stance path, joint
   left of root -> end. Mid-stance: knee (-0.03, 0.84) (other side -0.39,
   0.89), elbow (0.31, 0.61) (other side 0.08, 0.26). Knee v 0.744..0.905,
   elbow v 0.545..0.640, largest clamp shift 0.016 (far foot), wrist v
   never under 0.12, ankle never under 0.13. A true ellipse took the wrist
   to v 0.02: the hand 0.10 in the ground.
2. **Shin gap**: inner edge = centre line less half the width (0.074 at
   the ankle, 0.112 at the knee): u 0.324 at v 0.15, 0.338 at 0.30, 0.357
   at 0.50, 0.366 at 0.60; far side 0.326 or more. Less the panel's 0.26:
   0.064 at the tightest = 6.9 px (hem 0.56 gave 0.044 = 4.8 px).
3. **Digits**, edge to edge at mid-length: planted hand 0.043, 0.049,
   0.020; crouch foot 0.056, 0.021; crawl toes 0.042, 0.035; crawl fingers
   0.029, 0.026, 0.024. Crawl tips at v 0.006..0.30. The earlier check (a
   gap of a root width, 0.05) could not be met by any of these fans.
   Head: (0.30, 0.50) to (0.66, 0.32) is 0.402, plus 0.12 = 0.522; the
   straight line to the tip alone is 0.469, so 0.42 never reached it.
4. **What is behind him** (r5 frames, his own pixels left out). The scene
   darkens him: palette x 0.82 in `fifth` and `fall`, x 0.874 in `return`
   (eye 255 reads 210 and 221). Behind shins, far toes and tail in `fifth`:
   the sky (14,17,21), so the gap does show sky. In `return`: ground
   (39,26,31) behind hands, feet and shins; sky and ridge (36,36,40) behind
   knees and tail; red trunks under about a tenth of any limb. Colour
   distance (Lab) of a limb from what is behind it:

   | tone | crouch | crawl | on a lit trunk / dark trunk |
   |---|---|---|---|
   | `nearL` (first sketch) | 14-23 | 16-24 | 24 / 10 |
   | `farL` (first sketch, far side) | 10-12 | 8-13 | 37 / 5 |
   | `nearH` (fallback) | 22-33 | 26-35 | 14 / 22 |
   | `body` (the art review's pick) | 6-13 | 7-12 | 43 / 11 |

   So the fallback is right as written (near side `nearH`, far side
   `nearL`: both sides gain, the far one doubles); going darker is worse on sky and ground.
   It stays a fallback, not the start: the owner agreed r5's reds first
   (research 02, piece 6). The weak part to watch is the far leg.

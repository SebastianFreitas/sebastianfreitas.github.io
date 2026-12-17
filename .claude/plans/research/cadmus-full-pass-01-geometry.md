# cadmus-full-pass: worked geometry and phase design (2026-12-14; ready gate 2026-12-15)

Units: 1 = h, x right, y up from the feet; px at h 140. Rasterised at
h 1400 with a throwaway script (numpy, scipy.ndimage), in stand and with
the hem swayed by plus and minus 0.035 h: every colour piece holds a
4 px square, the only thin leftovers are pointed ends (tips, the tear's
point), no mark leaves the cloth.

The 2026-12-15 changes (D12, D14, the two ready-gate reviews) are in
"The entry", "Face left" and "Tools and capture"; the 2026-12-14 hem,
plane feet and tear points are replaced, not kept.

## Traps found in the code (`js/genesis/genesis-figures.js`)

- **Winding.** `robe` and `hood` are filled as one path, nonzero
  (`paint.js:42`, `:458`). Today they run opposite ways (areas -0.310 and
  +0.100), so their overlap is a hole in the base that marks 12-13 hide.
  The new `robe` must run the hood's way (crown, left side down, hem,
  right side up) or the hood's lower part is a hole.
- **Hem sway on marks.** `:351` calls `M(p[0], p[1])` for a colour-string
  polygon, so its third value (hem weight) is dropped; `:345-346` pass
  `p[2]`. Change `:351` to `M(p[0], p[1], p[2])`. Check: Mordrial, Aelius,
  Velindra render 0 differing pixels.
- **Hem weight on an edge point.** `Mh` (`:676`) moves a point by
  `Math.sign(q[0] - x) * hs * w` in x and `-hemLift * w` in y. A mark
  point on a robe edge, a share t of the way from the notch to the tip,
  stays on the swaying edge only with weight t and only when it lies on
  the tip's side of his centre line. A negative weight (build review 4's
  first fix) turns the lift the wrong way, so the hem is laid out to
  need none.
- **Light split.** `xsL` is used only at `:460, :461, :470, :677`; it is
  not mirrored by facing, while `M` is (`:417`: `x + f * lx * sx * h`).
  `xs: 0.30` puts the split right of all of him (his far side reaches
  0.230, 0.265 with the sway): the whole base is the lit colour.
- **Seams between marks.** Two marks that share an edge let the base
  show as a bright hairline. So the planes are stacked, not butted: base
  lit, then one mark front+far in #801019, then far in #5c0810 on top.
- **Shaft.** Hard shaft `:734`: half width W 0.016 at the base, 0.8 W at
  the tip; at arm `t` 0.77 it is 0.0135. The arm's `P(lat, fwd)` `:749`.
  Today's forearm `fo = seg(El, Wc, 0.022, 0.036)` is already 6 to 10 px.
  The staff is drawn after the marks (`:697` after `:677`), so the wider
  far side passes behind the shaft.

## The entry (hood line `:244` stays untouched, 50 points)

**Uneven sides (D12: "Straight sides, but uneven"; art review 2).** Near
side, left, as before: (-0.155, 0.905) to (-0.194, 0.022, 1), lean 0.039
over 0.883 = 0.044. Far side, right: (0.152, 0.918) to A5 (0.230, 0, 1),
lean 0.078 over 0.918 = 0.085, twice the near side's. At the ground he is
0.194 h = 27.2 px left of centre and 0.230 h = 32.2 px right: 5 px apart,
over the Pass test's 4 px, so it shows from far. Half widths left and
right: shoulders 21.7 and 21.4 px, y 0.60 23.6 and 25.1, y 0.20 26.1 and
29.8. Check: the phase 2 judge is asked "uneven, not a mirrored wedge?".
Fallback: A5 to (0.250, 0, 1) everywhere it appears (`robe`, mark 0 and
mark 1), no other point moves (8 px apart; A5's base 13.8 px; its sway
reaches 0.285, still left of `xs` 0.30). Moved in `robe` alone, a wedge
of base #a3101c up to 2.8 px wide at the ground is left along the far
edge (build review 2, finding 2).

**Hem** (A = tip, weight 1; N = notch, weight 0), 0.424 h = 59.4 px wide:
A1 (-0.186, -0.043, 1); N1 (-0.097, 0.130); A2 (-0.058, 0.014, 1); N2 (0,
0.200); A3 (0.036, -0.010, 1); N3 (0.073, 0.075); A4 (0.112, 0.010, 1);
N4 (0.1516, 0.110); A5 (0.230, 0, 1). Bases (notch to notch) 13.6, 13.6,
10.2, 11.0, 11.0 px = 59.4. Lengths (tip to its lower notch) 24.2, 16.2,
11.9, 9.1, 15.4 px. N2 is the deepest notch. Every tip keeps to its own
base at both ends of the sway (0.035 h): A2 -0.093 to -0.023, A3 0.001
to 0.071, A4 0.077 to 0.147.

**Plane lines end in notches** (they do not sway, and every tip is one
colour): near/front (-0.062, 0.905) to N1; front/far (0.031, 0.905) to N3.
Widths near, front, far in px: shoulders 13.0, 13.0, 17.1; y 0.60 13.0,
17.1, 18.6; y 0.20 12.9, 22.5, 20.5; ground 13.6, 23.8, 22.0. Above the
shoulders as before: y 1.20: 10.2, 5.8, 5.3; y 1.40: 6.7, 4.5, 3.6.

- `xs: 0.30`, `xsFace: true` (see "Face left").
- `robe` (15): (-0.120, 1.060), (-0.155, 0.905), (-0.194, 0.022, 1), A1,
  N1, A2, N2, A3, N3, A4, N4, A5, (0.152, 0.918), (0.136, 1.020), (0.100,
  1.060).
- HR = hood points 34 to 49 as they stand: (0.136, 1.020) up to (0.027,
  1.446).
- mark 0 `#801019` front+far: (0.0134, 1.446), (-0.040, 1.200), (-0.062,
  0.905), N1, A2, N2, A3, N3, A4, N4, A5, (0.152, 0.918), then HR.
- mark 1 far, fill the pair `["#5c0810", "#a3101c"]`: (0.027, 1.446),
  (0.045, 1.340), (0.046, 1.300), (0.030, 1.200), (0.0271, 1.0584), (0.031,
  0.905), N3, A4, N4, A5, (0.152, 0.918), then HR. Points 2 to 5 lie
  inside the slit (checked: 0 of 120 samples outside).
- mark 2 `#36040a`, the tear, inside the front plane (D14; art review 3):
  (-0.020, 0.600), (-0.0286, 0.200), (-0.0156, 0.150, 0.269), N2, (0.0086,
  0.150, 0.238), (0.0286, 0.200). 8 px wide at the notch (4 px each side
  of N2). Its point is 9.3 px from the front/far line (0.0464 at y 0.60)
  and 7.8 px from the near/front line (-0.0758); at y 0.20 the front red
  beside it is 9.1 px on the left and 5.3 px on the right; 64 px below
  the slit (1.058 - 0.600 = 0.458 h). The two points at y 0.150 lie on
  the edges N2 to A2 (0.05 / 0.186 = 0.269 of the way) and N2 to A3 (0.05
  / 0.210 = 0.238), each on its tip's side of centre, so they carry those
  weights (build review 4). Check: swayed, the tear leaves the cloth by 0
  px2; without the weights by 7 to 8 px2. Fallback when the judge reads
  it as a seam or a second slit: the same points filled #5c0810 (D14), a
  tone under the front and never against the backdrop but in the notch.
- mark 3 `void` slit (10, notches cut straight, same box): (0.0507,
  1.3459), (0.0372, 1.3398), (0.0075, 1.2568), (-0.0006, 1.1745), (0.0163,
  1.0725), (0.0271, 1.0584), (0.0345, 1.0928), (0.0372, 1.1785), (0.0683,
  1.2163), (0.0710, 1.3317).
- marks 4, 5, 6: today's marks 27 (#e2c79c), 28 (#a8825a), 33 (void
  patch), point for point. Marks 0-25 and 29-32 of today go.

Shapes: robe, hood, 7 marks, sleeve, mitt = 11.

## Face left (D14; art review 1)

Cadmus faces -1 in the scene (`genesis-saga-state.js:379`: in his own
beat from `cadL` 0.40, in the return, and where `sgn(ou - cU)` is -1).
`M` mirrors his marks, the split does not, so with fixed colours the wide
dark plane would sit on the screen's left: light from the right. Fix:
facing left the two outer fills swap, base #5c0810 and mark 1 #a3101c;
marks 0 and 2 to 6 stay.

- `:460` becomes `const xsL = x + (look && look.xs != null ? (look.xsFace
  ? f : 1) * look.xs : -0.07) * h;`. Facing right the split is at +0.30 h,
  right of all of him: every `litShade` pair shows its first colour.
  Facing left it is at -0.30 h, left of all of him (the mirrored far side
  reaches -0.265): every pair shows its second.
- Mark 1 is a pair (`:346` draws a pair through `litShade` and passes the
  hem weight): #5c0810 facing right, #a3101c facing left.
- The base is `litShade(ctx, traceCloak, xsL, style.lit, style.shade)`
  (`:470`). Facing left it shows `style.shade`, which must be #5c0810. →
  phase decides: read Cadmus's `shade`; when it is another red, the entry
  gets `baseL: "#5c0810"` and `:470` uses it in place of `style.shade`
  for a look that has it.
- No other entry has `xsFace`, so the others render 0 differing pixels.
- Check: `--fig cadmus --thin 4 --face -1` lists the #a3101c piece's box
  left of the #5c0810 piece's box, as facing right does; the judge gets
  the face-left picture. The horn's two tones stay fixed strings, as
  today.

## Sleeve and mitt (`:743-779`)

Drawn mitt first, then sleeve, so the cuff covers the mitt's near side.
- Mitt, void black: P(-0.038, -0.0245), P(0.036, -0.0245), P(0.036,
  0.0245), P(-0.038, 0.0245): 10 px across, 7 along.
- Sleeve, flat #801019, 4 points: the elbow's two edge points as
  `seg(El, Wc, 0.022, 0.036)` gives them (`.s[0]`, `.o[1]`), `El =
  M(0.135, 0.765)`; the cuff's two points on the shaft's near edge
  P(-0.014, 0.036) and P(-0.014, -0.036). No crossing edges. Fallback if
  black shows between sleeve and shaft: lat -0.010.
- The elbow is 4.2 px inside the cloth: the far side at y 0.765 is at
  0.152 + 0.078 * 0.153 / 0.918 = 0.165, less 0.135 = 0.030 h.
- Gone: `Sh`, `up`, the four strips, both overlays, fingers, highlights.

## The 4 px measure

Render Cadmus at h 1400 (10 times scene size). A pixel belongs to a
colour of the list (4 reds, void #080a0c, #e2c79c, #a8825a) only within 2
per channel; blends, staff and backdrop are ignored. Per colour, each
connected piece of 50 px or more must contain a 40 by 40 square. Output:
every piece seen, one line each (colour, area in scene px2, box), the
failing ones marked, then the failing count. Passing pieces are listed
too: the face-left check reads the boxes of the two big planes, which
pass (build review 2, finding 1).
Own estimate: r35 has 36 failing of 52 seen pieces, marks only. The tool
also sees the arm (four strips in the listed reds, void fingers), so its
r35 count will differ: that is no fault (build review 5). The new entry
has 2, the horn's two tones (16 and 20 px2), which the Pass test exempts.
numpy and scipy.ndimage are installed.

## Tools and capture

`cutscene.md` Capture: one tool, a missing shot is a flag on it. So
`tools/cshot.py` gets a figure mode. Phase 1 builds it from this section
and needs no scratch folder (build review 2).

**What the two retired scratch scripts did** (`one.py`, `pairscene.py`):
- The page: `nav-flows.test.py`'s `start_server()` serving `404.html`,
  then script tags for `js/lib/util.js`, `js/lib/paint.js`,
  `genesis-titanfight.js`, `genesis-state.js`, `genesis-paint.js`,
  `genesis-figures.js`.
- The canvas: 0.78 h wide by 1.66 h, feet at height minus 0.06 h, the
  figure at x 0.45 w. The pair: 1.7 h wide, Mordrial at x 0.40 h, Cadmus
  at 1.15 h. Fill #0e1215, the scene's backdrop (the scripts used
  #0d1114; fp0 is shot fresh, so nothing compares across the two).
- The call: `GenFig.drawWarlock(g, x, y, h, Object.assign({},
  Gen.ORB_STYLE.cadmus), {face: 1, key, ph: 0})` with `Gen.t = 0`.
  Mordrial's style is not an `ORB_STYLE` entry: it is built in
  `genesis-saga.js:137` (`mdStyle`); copy that.
- The 3x: a PIL NEAREST resize pasted beside the 1x with a 12 px gap.

**Figure mode** (entered by `--fig`, ahead of the `--beat` check at
`cshot.py:56`; `<scene> <round>` stay first, `:43`):
`py -3 tools/cshot.py mainland <round> --fig <name> [--h 1400] [--face
-1] [--beside mordrial] [--x3] [--pose stand,walk,cast] [--pair <round>]
[--thin 4]`. It writes `snapshots/cshot/mainland/r<round>/fig_<name>
[_beside][_x3][_L]_<pose>.png` (`_L` for `--face -1`; pose `stand` with
no `--pose`); `--pair` adds `pair_<the same name>` (that round's picture
left, the new one right) and prints `diff px: <n>` for each; `--thin`
prints only. Nothing goes into `frames/` or takes the names `sheet.png`,
`closeup.png`, `data.json`, `clip.webm`: a scene run clears exactly
those (`:139-141`), so figure pictures and scene frames share a round.
In scene mode `--pair <round>` is `--against <round>` (`:18-19`,
`:135-177`) plus a `pair_<frame name>` for each compared frame.

**In the scene** (two frames took 1254 s, about 10 min each: the phase
session runs it in the background, never an implementer).
- A scene run clears its round's `frames/` first (`:140`), so a round is
  one command; a second run, or runs side by side, lose frames (build
  review 1).
- Before, phase 1: `py -3 tools/cshot.py mainland fp0 --beat four --at
  3.6` writes `rfp0/frames/f_0216.png` (3.6 * 60 = 216, `:10`).
- After, phase 5, all seven beats in one run of about 70 min (7 * 10):
  `py -3 tools/cshot.py mainland fp4 --beat four --at 3.6 --also
  firstlock:<m> --also cadmus:<m> --also aelius:<m> --also velindra:<m>
  --also fifth:<m> --also fall:<m> --pair fp0`. `<m>` is half that beat's
  length from `Gen.BEATS` (`genesis-state.js:83-94`), in seconds from the
  beat's own start (`:12-13`). `four` is the `--beat` both times, so its
  frame is `f_0216.png` in both rounds and pairs; the six others are
  `f_<beat>_<m*60>.png`, new in fp4, reported as not compared.
- A beat where he is out of frame: once more at a quarter of the beat, in
  its own round, `mainland fp4q --beat <beat> --at <quarter>` (more than
  one such beat: the rest as `--also`), so fp4 keeps its frames.

## Run procedure against piece 8 (`run.md` :45-67, :179-182)

The supervisor sends each phase's pictures and verdict and launches the
next at once, no question. A look check that fails after its one
fallback sets `Status: blocked` and stops for the owner. So piece 8
reads: no stop unless a step fails its look check twice; he is sent each
step's pair as it lands.

## Anchors (moved from the plan's Current state at the ready gate, 2026-12-15; they drift, grep the names)

In `drawWarlock` (`js/genesis/genesis-figures.js` :372): robe and hood one
nonzero path :453-458, the `xs` split :460, marks :677, staff :697-698,
shaft :734, the arm :743-779 (Cadmus only).

## Redesign (D17, 2026-12-15; replaces "Uneven sides", the A5 fallback and the tear above)

Hand-worked against the code at 9b30c75f, not rasterised: phase 2's
shots and `--thin 4` are the check. px at h 140 unless "large" (h 1400,
10x). Hood, slit, horn, N1, A1, A2, N2, A3, N3, the plane lines and the
two notch-weighted tear points stay.

**Moves.** Robe 15 -> 16 points:
- near shoulder dropped: new point (-0.205, 0.860) after (-0.155,
  0.905) (the hood's own last point). Hood lean above it 0.125, shoulder
  slope 0.050 out over 0.045 down (about 42 deg), then the side falls
  almost plumb to (-0.194, 0.022, 1), leaning in 0.011: two clear breaks.
- far shoulder squared: (0.152, 0.918) becomes (0.180, 0.995): 0.044 out
  of the hood's (0.136, 1.020), 0.025 down (about 30 deg); the far side
  below it leans 0.035 over 0.900. Shoulders 0.135 h apart in height (19
  px, 189 large), near one low: he hangs off the staff on the far side.
- far hem hiked: A4 (0.112, 0.010, 1) -> (0.112, 0.015, 1); N4 (0.1516,
  0.110) -> (0.150, 0.170); A5 (0.250, 0, 1) -> (0.215, 0.095, 1). Far
  corner A5 0.073 h above the near corner (-0.194, 0.022): 102 px large
  (target 80 to 120); A1 to A5 0.138 h. A5 at y 0.095 also keeps the
  figure canvas: feet sit 0.06 h above its bottom, so the near corner
  cannot go lower instead.
- Hem after: A4 length 8.4 px (to N3), base 10.8; A5 length 10.5 (to
  N4), base 9.1; A3 stays 11.9: no neighbours equal, bases 8 to 14.
  Sway 0.035: A4 0.077 to 0.147 inside N3 0.073 to N4 0.150; A5 0.180 to
  0.250, inside `xs` 0.30 both facings (near side mirrored 0.205).
- Marks 0 and 1 take the same A4, N4, A5 and (0.180, 0.995) in place of
  (0.152, 0.918); nothing else in them moves.

**Plane widths after** (near, front, far): shoulders y 0.86: 20, 13, 21
px; y 0.20: 14, 22.5, 20. The elbow (0.135, 0.765) is 7.6 px inside the
far side (was 4.2): the sleeve of phase 4 is still inside the cloth.

**Tear** (mark 2, #5c0810, 16 points, three teeth left, two right,
staggered, never mirrored; teeth 0.016 to 0.024 h deep, 2 to 3 px, 20 to
34 px large):
(-0.020, 0.600), (-0.036, 0.500), (-0.020, 0.462), (-0.044, 0.355),
(-0.026, 0.318), (-0.046, 0.240), (-0.0286, 0.200), (-0.0156, 0.150,
0.269), (0, 0.200), (0.0086, 0.150, 0.238), (0.0286, 0.200), (0.032,
0.265), (0.010, 0.300), (0.026, 0.395), (0.008, 0.440), (0.014, 0.520).
- Simple polygon: left x below right x at every y checked (0.24, 0.27,
  0.30, 0.318, 0.44, 0.462, 0.50).
- Narrowest: 4.2 px at y 0.462 (pointed top exempt). Front red beside
  it at least 4.1 px: right of (0.032, 0.265) to the front/far line
  (0.0634) 4.5 px, right of (0.026, 0.395) 4.2 px; left at least 6 px.

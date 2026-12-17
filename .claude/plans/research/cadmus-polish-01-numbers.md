# Cadmus polish: the numbers, with their working (intake, 2026-12-15)

Source: `js/genesis/genesis-figures.js` at 46176239 (= 9b30c75f, round fp1b). Unit: 1 = `h` (140 px in the scene, 1400 in a large figure shot); `M(lx, ly)` (:386) puts x at the figure's ground centre, lx toward the staff (front), ly up; `sx = sy = 1` for Cadmus. A third value on a point is its hem weight (moves with the hem sway `hs` and `hemLift`, :423, :645). px below are at h 140.

## Outline (`robe`, :238, 15 points, in order)

| # | point | what |
|---|---|---|
| 0 | (-0.120, 1.060) | back top, hidden under the hood |
| 1 | (-0.155, 0.905) | back shoulder = `hood` point 17: DOES NOT MOVE |
| 2 | (-0.194, 0.022, 1) | back hem corner |
| 3 | (-0.186, -0.043, 1) | back heel tip, the lowest point |
| 4 | (-0.097, 0.130) | notch A |
| 5 | (-0.058, 0.014, 1) | tip 2 |
| 6 | (0, 0.200) | notch B, the deepest, on x 0 |
| 7 | (0.036, -0.010, 1) | tip 3 |
| 8 | (0.073, 0.075) | notch C |
| 9 | (0.112, 0.010, 1) | tip 4 |
| 10 | (0.1516, 0.110) | notch D |
| 11 | (0.250, 0, 1) | front hem tip (the staff's foot is at 0.24) |
| 12 | (0.152, 0.918) | front shoulder, robe only |
| 13 | (0.136, 1.020) | front top = `hood` point 34: DOES NOT MOVE |
| 14 | (0.100, 1.060) | front top, hidden under the hood |

`hood` (:240, 50 points): crown (0.0134, 1.446) to (0.027, 1.446), so peak x = 0.020; back side down to (-0.155, 0.905); a torn hem across the chest (ly 0.85 to 1.02) that lies inside the robe and shows no edge (robe and hood are one fill, :427, :439); front side back up. Head width -0.103 to 0.093.

## Marks (`marks`, :241-251, drawn over robe and hood, :646)

- 0 (:242) `#801019`, 28 points: the mid and front planes. Inner edge (the light/mid boundary) = points 0-3: (0.0134, 1.446), (-0.040, 1.200), (-0.062, 0.905), (-0.097, 0.130). Points 4-11 copy robe 5-12; points 12-27 copy the hood's front edge (hood 34-49).
- 1 (:244) pair [`#5c0810`, `#a3101c`], 27 points: the front plane. Inner edge (mid/dark boundary) = points 0-6: (0.027, 1.446), (0.045, 1.340), (0.046, 1.300), (0.030, 1.200), (0.0271, 1.0584), (0.031, 0.905), (0.073, 0.075). Points 7-10 copy robe 9-12; points 11-26 copy the hood's front edge.
- 2 (:246) `#5c0810`, the tear: (-0.020, 0.600), (-0.0286, 0.200), (-0.0156, 0.150, 0.269), (0, 0.200), (0.0086, 0.150, 0.238), (0.0286, 0.200).
- 3 (:247) void: the face slit. 4 (:248) `#e2c79c` and 5 (:249) `#a8825a`: the horn. 6 (:250) void: the patch over the horn's root.
- Out of scope, never moved: `hood`; marks 3-6; in marks 0 and 1 every point with ly above 0.905 (they colour the hood); robe 1 and 13.
- Colours: base `lit #a3101c`, `shade #5c0810` (`genesis-state.js:247`); `xs: 0.30, xsFace: true` puts the split (`xsL`, :429) past the front tip (0.25), so facing right the base is all lit and mark 1 all `#5c0810`; facing left it flips (base all shade, mark 1 all `#a3101c`). `litShade` is `js/lib/paint.js:42`.

## F1 · the tent

- Peak x 0.020; hem from -0.194 to 0.250, middle 0.028: 0.008 h apart = 1.1 px. Shoulders -0.155 to 0.152, middle -0.0015.
- Crown to back heel: atan(0.214 / 1.424) = 8.6 deg. Crown to front tip: atan(0.230 / 1.446) = 9.0 deg. Mirrored within 0.5 deg.
- Side edges alone: back, robe 1 to 2: atan(0.039 / 0.883) = 2.5 deg from vertical; front, robe 12 to 11: atan(0.098 / 0.918) = 6.1 deg. Today the FRONT flares more than the back.
- A vertical front edge (x 0.152 to the ground): hem -0.194 to 0.152 = 0.346 wide (48 px, was 0.444 = 62 px); the peak sits (0.020 + 0.194) / 0.346 = 62 % of the way from the back, so in the front 38 %. An exact front third needs the front hem at 0.127: 0.025 inside the front shoulder (0.152) and inside the fixed hood corner (0.136), so the edge would lean inward 1.6 deg. The staff's foot (0.24, out of scope) then stands 0.088 h = 12 px clear of the hem; today the hem tip covers it.

## F2 · the three planes (facing right: light at the back, mid, dark at the front)

Edges at height ly: back B = -0.155 - (0.905 - ly) x 0.0442; light/mid L = -0.062 - (0.905 - ly) x 0.0452; mid/dark D = 0.031 + (0.905 - ly) x 0.0506; front Fr = 0.152 + (0.918 - ly) x 0.1068.

| ly | light (L - B) | mid (D - L) | dark (Fr - D) |
|---|---|---|---|
| 0.905 shoulder | 0.093 = 13.0 px | 0.093 = 13.0 px | 0.122 = 17.1 px |
| 0.80 chest | 0.093 = 13.0 | 0.103 = 14.4 | 0.128 = 18.0 |
| 0.50 | 0.093 = 13.0 | 0.132 = 18.4 | 0.145 = 20.3 |
| 0.20 hem | 0.092 = 12.9 | 0.161 = 22.5 | 0.162 = 22.7 |

The light plane is a constant 13 px stripe parallel to the back edge; mid and dark both widen downward at the same rate. F2 asks the opposite of all three trends. The light/mid boundary already bends at (-0.062, 0.905): 4.3 deg above, 2.6 deg below, a 1.7 deg bend nobody sees.

## F3 · the hem

| tooth | from, to (x) | width | tip | depth under its notches |
|---|---|---|---|---|
| 1 heel | -0.194, -0.097 | 0.097 = 13.6 px | (-0.186, -0.043) | 0.173 under A |
| 2 | -0.097, 0 | 0.097 = 13.6 | (-0.058, 0.014) | 0.116 / 0.186 |
| 3 | 0, 0.073 | 0.073 = 10.2 | (0.036, -0.010) | 0.210 / 0.085 |
| 4 | 0.073, 0.152 | 0.079 = 11.0 | (0.112, 0.010) | 0.065 / 0.100 |
| 5 front | 0.152, 0.250 | 0.098 = 13.8 | (0.250, 0) | 0.110 under D |

Widths 10 to 14 px (ratio 1.35). Notch heights 0.130, 0.200, 0.075, 0.110: the deepest (B) is on x 0, 0.020 from the peak and 0.028 from the hem's middle (3 to 4 px). The heel is already the longest tip (0.043 under the ground; the next is 0.010). The front tip is at ly 0; F3's 2 to 3 % lifts it to 0.02 to 0.03 (2.8 to 4.2 px).

## F4 · the tear (mark 2)

Top (-0.020, 0.600), base from -0.0286 to 0.0286 at ly 0.200, astride notch B, with two hanging points on the outline at ly 0.150. Length 0.400 h = 56 px (0.450 = 63 px to the hanging points). Width at the base 0.057 h = 8.0 px; at ly 0.40 it runs -0.024 to 0.004 = 4.0 px, so its whole upper half is under 4 px. It sits in the middle of the mid plane (at ly 0.40 the mid plane runs -0.085 to 0.057, centre -0.014; the tear's centre is -0.010). Both edges are straight. "Below the knee": no code anchor; a knee at 0.27 of his 1.446 height is ly 0.39 (body proportion, the writer's assumption), which leaves a tear of at most 0.19 h = 27 px.

## F5 to F7 · arm and hand (:712-738, only Cadmus has `arm`)

- Staff (:666-671): foot (0.24, 0), tip (0.30, 1.04); hard shaft 0.032 h = 4.5 px wide (`W = 0.016`, :703). Grip at `arm.t = 0.77` (:253): (0.286, 0.801). Cast (:658-659): foot (0.16, 0.30), tip (0.42, 1.05), grip (0.360, 0.878). Walk: the staff sways up to 3 deg about its foot (:668), so the grip moves up to 0.042 h = 5.9 px sideways; standing, up to 0.7 deg.
- `P(lat, fwd)` (:718): lat across the staff (negative toward the body), fwd along it, from the grip.
- `Sh = M(0.100, 1.075)`, `El = M(0.135, 0.765)`, `Wc = P(-0.036, 0)` (:719). `Sh` is unused today: it is 0.020 inside the hood's front edge and 0.017 above the slit's chin (1.058), at 0.74 of his height.
- The stand-in forearm `fo = seg(El, Wc, 0.022, 0.036)` (:728, :730), one flat `#801019`: 6.2 px wide at the elbow, 10.1 px at the wrist. Root `El` at ly 0.765 = 0.53 of his height (shoulders 0.63, chin 0.73), 0.033 h = 4.7 px inside the front edge (0.168 there).
  - stand: wrist (0.250, 0.803); length hypot(0.115, 0.038) = 0.121 h = 17 px, 18 deg above level; 11.5 px of it outside the body.
  - cast: wrist (0.326, 0.889); length hypot(0.191, 0.124) = 0.228 h = 32 px, 33 deg above level. Same root in every pose: in cast the hand is 0.124 above the root (0.038 standing), which is why it "starts lower".
  - walk: as stand, length 11 to 23 px with the sway.
- Hand (:732-737): void back, lat -0.038 to 0.004, fwd -0.022 to 0.018 = 5.9 x 5.6 px; three fingers at fwd -0.016, -0.001, 0.014, each 0.036 long (5.0 px, 2.8 px past the shaft's far edge) and 0.010 thick = 1.4 px, 0.7 px apart; two `#2e2224` highlights 0.35 px thick. Whole hand box 0.074 x 0.052 h = 10.4 x 7.2 px, the same in every pose.

## The old plan's sleeve and mitt (`cadmus-full-pass.md` piece 6, phase 4; never built)

One flat `#801019` sleeve, four points, from `El` widening 6 to 10 px to the shaft's near edge (cuff lat -0.014, fallback -0.010), covering the mitt's near side; a void mitt 10 px across the shaft and 7 along it, no fingers, no highlight, drawn first. What still fits fp1b: `El`, the 6 and 10 px widths (the stand-in already has them), the mitt's 10 x 7 px (the same box as today's hand), the cuff lats. What F5 changes: the root moves up to a shoulder point under the hood (`Sh` is there), the sleeve is narrow at the elbow and widest at the cuff with a torn point, two reds and a dark cuff opening. On fp1b `El` is 4.7 px inside the cloth (the old plan's "7.6 px" was D17's body).

## Ledger (`.claude/cutscene/mainland.md`; Cadmus has no section of his own)

- Kept: tall, thin, red, one horn, hooded (:273); the r26 whole figure, "I like cadmus" (:339); r27 taller and thinner (:341); the r35 traced hood, "nice" (:358). The Keep lines at :92-93 (r17, r3) were replaced by the 12-11 "Whole new Cadmus" answer (:337).
- Never: a mask (:336); r23's head (:98); a bare green head (:248); draft Z, a cloak in one back sweep to a ground point over a plain column, "why do we want cadmus to look like mordiral" (:272); r13, "looks like a coffin, 2 simetrtical" (:49, :251); the designer's own dropped drafts: leaning forward (worm), stooped (worm, seahorse), a symmetric narrow mantle, back spikes (:252-255).
- Once approved and later dropped: r27's two-segment arm from the shoulder, "the arm is good nvm" (:341), then "remvoe these layers neck and arm down" (:358).

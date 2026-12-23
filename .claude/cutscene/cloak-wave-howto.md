# How to draw a waving warlock cloak (from Cadmus r16k)

## What it is for
- The owner approved Cadmus's motion on 2026-12-22 (r16k). He wants it on every warlock and the Hound.
- His words (2026-12-18): "i want his cloack to wave all of it". And: "they fly dude".
- Copy the style, not the shape. Each warlock keeps its own silhouette and colours.
- How his shape itself was drawn: `.claude/project/cadmus-method.md` (2026-12-15; its arm, staff and opening are older than this note).

## Share the method, keep your own shape
- The owner picked this as the way all five cloaks are coded (2026-12-22, "Yes, use Cadmus's"). His words: "they need to be coded the same way, look the same style"; "i jsut dont want simulated"; his worry: "gonna make them all look 2much liek him".
- The cloak is not simulated: no particles, no cloth points carried from frame to frame. Its wave is a formula of time and distance flown, so any moment can be opened directly.
- Shared by all five: an outline that nearly holds still (`wnd`), flat hard-edged shade folds clipped to the cloak (`folds`), one wave for folds, slit and light edge (`th`), a clock on time plus distance flown (`ph`, `pf`, `gone`), no steps.
- Your own, never copied from him: outline, hood, colours, how the cloak opens, arm or staff, and the fold table `DARK` (how many, where, how wide). Put folds where your shape already has its dark planes.
- To keep the five apart, vary per warlock: fold count and places, wave speed (1.3 a second here), length (0.8 h), sway (`amp`), and the start offset `o.ph`, so no two cloaks beat together.
- Do not set `look.arm` to get the folds: `cadX` also switches on his arm, slit and turn. Give your look its own field (suggestion, not built: `look.folds`, holding your table and those numbers) and leave his path as it is.
- The code is on branch `claude/warlock-cadmus-1991cb`, not on `main`. In `js/genesis/genesis-figures.js` grep `const cadX`, `wnd =`, `folds =`, `midWave =`, `slitWave =`; in `genesis-saga-state.js` grep `cadAt`, `cMo`.
- Mordrial's approved cloak works differently today: the whole cloak bends in the wave and swings on two springs. Read his Keep before changing it.

## The idea (outline nearly still, the wind is in the shade)
- His words (2026-12-22): "we barelly need to change the sillouete is mroe about just giving the aniamtion on the tetxure using th shadows".
- Outline: `wnd` moves points sideways only. Zero at the shoulders, up to 0.022 h at the hem. Its clock is 0.42 cycles a second.
- Shade: flat shapes inside the outline, on a quicker wave (1.3 a second at rest). Hard edges, no gradients.
- All of it lives in `F.drawWarlock` (`js/genesis/genesis-figures.js`), behind `cadX` (`look.arm`). Another look gets none of it by itself.
- His shape and colours are data in `F.WARLOCK_LOOKS` (`robe`, `hood`, `marks`, `arm`). Units are h: x toward the face, y up from the hem line.

## The folds, step by step, with the numbers that matter
1. Densify the robe and marks with `dens` (a point every 0.02 h), so long edges can bend.
2. Make the outline wave `wnd`: 0.022 x depth^1.2 x a cosine, wavelength 0.34 h, depth counted from y 0.86 down. `Mw` applies it.
3. Run the clock on time plus 0.14 per h flown. `o.lag` gives the path back to `o.lagEnd` (12 s at most), capped at 3 h/s. It does not jump within fifth, fall and return.
4. `folds()` clips to cloak and hood, then fills three broad folds (`DARK`): two on the wide side of the slit, one on the narrow side.
5. Each wide fold starts as a thin crease at the shoulder (`open`), with no pointed tip, and runs through the hem.
6. Its centre sways by `amp`: 0.028 h high up, 0.055 h low down. Wave length on the folds is 0.8 h.
7. All folds share one wave. Each lags its left neighbour by 0.45 rad, so their edges run side by side.
8. Width swells 0.4 to 1.8 of rest, a quarter turn behind the sway. A dark patch seems to slide down.
9. Rest widths of the wide folds: 0.042 and 0.058 h. The first fold's outer edge runs past the hem, leaving no bright sliver.
10. Narrow side: size the fold as fractions of the strip between slit and outline, not in fixed h.
11. The folds stay in their places. Only the wave moves along them.

## The hood (approved 2026-12-23)
- His words: "ur shaping their head weird, while i just wanted some cloth animaitons and the hood shapes the line agaisnt the black of the face thats what matters".
- The hood's outline (peak, back, front against the sky) and the horn never move. Two rounds that moved them were turned down.
- What waves is the line between the cloth and the black of the face, on the outline's own wave and clock (`face`, called by `wnd` above y 1).
- The opening's back edge (`BK`) travels up to 0.021 h (`BKA`), its front edge (`FR`) 0.004 to 0.01 h (`FRA`). Both come to rest at the chin; at the top they move 0.004 h.
- Draw the back edge and its travel on soft curves (`soft`). Straight pieces between a few points show a sharp knee when the opening is widest.
- The black over the horn's root is cut at the moving edge (`patch`), so no black spills onto the cloth.
- One shade fold runs from under the peak into the first cloak fold (`HOOD`). Facing left it lies on his dark side and shows little.
- Check in both facings that the opening never closes.

## The slit and the light edge
- The slit is a black wedge between `sR` (staff side) and `sL`, down the front. `slitK` opens it with the forearm.
- It waves with `wnd`, bows by `bow` (`bowA` 0.022 to 0.038 h, more when open) and ripples by `slitWave` (0.012 h). It is never dead straight.
- The light/mid edge is the left side of the first mark. `midWave` moves it on the first fold's wave, from under the hood.

## Two facings
- Facing right: the narrow side is two broad shapes (shade out to the outline, mid red in to the slit), arm in or out.
- Arm in, the two shapes start at the shoulder. Arm out, the raised arm covers their start.
- Facing left: the drawing is mirrored. That panel is now the lit one, so its fold is less dark and slimmer (`slim`). No two-shape split.
- `look.xsFace` swaps which colour of each pair shows, so the light stays on the left.
- The turn (`o.turnT`, `fdr`): the drawing mirrors 0.125 s after the facing changes, still in one frame.
- His facing changes in the fall only while the arm is in (`cLock` in `genesis-saga.js`).

## The arm
- A jointed arm (`armJ`): upper arm 0.10 h, forearm 0.16 h, fist. It moves by angle only, so nothing gets longer.
- Cast on: wind-up 0.12 s, thrust 0.08 s, 6 degrees of overshoot, settle, recoil kick, small body dip and jolt.
- Cast off: the elbow leads, the hand trails 0.05 s, talons fold first, inside in 0.35 s.
- It shows only past the slit's edge (`slitEdge` clip). Its root rides the wave (`Marm`). The hand flare waits until the arm is out.

## Flying
- No steps and no step bob. The float is `F.cadFlo`: base 0.08 h, swing 0.032 h, period 5.6 s.
- `cadAt` (`genesis-saga-state.js`) gives `lift`: a dip then a rise at take-off, and a damped 0.3 s `spring` at each stop.
- There is no body lean in the code for him today.
- In the fall a soft floor (`cap`) keeps hood and horn on screen. Re-do its figure height (1.446 h here) for your own hood.

## What failed and why
- Offset field (r13b): read as static, and stretched.
- Cloth simulation, streaming and whipping (r14, r15): rejected, "will always look bad". Its file, `genesis-cloth.js`, was deleted on 2026-12-22 (owner: "Delete it"): do not bring it back.
- Folds travelling shoulder to hem: stripes across the body.
- Thin folds out of phase: a net.
- A third thin fold on the wide side: stripes.
- Fold tops cut square: stubs.
- Pointed fold tips: a judge named them; folds now start as thin creases.
- Thin streaks on the narrow side: failed by a judge; two broad shapes replaced them.
- Flare drawn while the arm is in: pale specks on the cloak.
- Walking steps: "again ur making them walk or some shit".
- Instant mirror flip: on the never list. His turn still mirrors in one frame (above), so do not copy that part.
- A limb that lengthens: stretching, on the never list.

## The Hound
- He is drawn by `F.drawHound` (`genesis-titans.js`), so none of this code reaches him. His approval is for a still.
- Carries over: still outline, flat shade folds on one wave, a bending front opening, flight without steps.
- Keep his own: draft 34 (hood, teeth, torn cloak nearly to the ground, its folds), one side pose, hard colours.
- A judgement, not tested: below full strength he is painted as one layer, so put the folds inside that layer.

## Checklist for a new warlock
- Read your ledger's Keep and Never. Keep your outline and colours.
- Start with the folds and the slit. Check both facings, arm in and arm out, and every beat.
- Measured: slit spread and hood top (`F.cadNum`, filled when `cshot.py --dump` asks). His hood top went from -29.2 to 40.6 px.
- By eye: whether it reads as wind, fold count, widths and tones. Every number above was tuned to his shape.
- Show him a finished webm, before on the left and after on the right. Never rough stills of the motion. A new shape still gets `cutscene.md`'s rough pass.

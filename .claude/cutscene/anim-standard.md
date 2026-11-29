# Cutscene animation standard (Rex trial: direction approved, not yet built)

Status: 2026-11-27, round 1 of `rex-anim-style`. The owner approved the direction on the rs3 mock (verdict at the end of this file); it binds the Rex trial only. It becomes the standard for the other cutscenes only on his word after the Rex build. Owner's words (2026-11-27): "they dont need to be smooth 120 fps bs they need to ahve style you know mixed with otu only ahrd colors", "we need the same style of aniamiton troughotu the whole cutscenes", "start by trying this on rex cutscene only as the test".

Working name: **held poses, hard cuts**. Limited animation in the manner of cut-out and anime key animation: few drawings, strong poses, snaps between them, everything on one beat grid, flat colour only.

## What the Rex scene does today (review, 2026-11-27)

Shot at 2 fps, all five beats: `snapshots/cshot/rex/rs1<beat>/sheet.png`. Code facts: notes folder `rex-anim-code-inventory.md` (file:line refs).

Whole scene:
- Bodies already tick at 12 fps (`Math.floor(t*12)/12`, written about 20 times in `genesis-rexout.js`), but nothing else does: the camera and zoom glide through a lag filter at screen rate, shake is random at 60 Hz, leg clocks are continuous, chips tick at 10 Hz. Three rhythms on screen at once is why it reads as half-smooth, not as a style.
- Every pose change is an even blend between two joint tables (`lerpJ` on `smooth`), sampled on the grid. Even in-betweens are the Flash-tween look: no anticipation pose, no overshoot, no settle; a move has the same weight start to end.
- Hits are soft. One hit-stop exists (the bite, 0.08 s). The barge, the grab, the landing, the yank and the ball have shake only.
- Colour is flat in the stills, but changes of colour are fades: land orange to slate is a 2 s `mixHex` cross-blend through brown and grey (`land` 3.0-5.0), Rex green to molten orange blends in `drop` 1.0-2.0, a `globalAlpha` cross-fade joins the stone dive to the change body, one `rgba` glow disc at the grab.
- Staging: long stretches at one framing with a small subject (Obrokxus is about a tenth of the frame for 7 s of `burst`).

Per beat:
- `burst` (11.5 s). 0-1 s calm womb, good. 1.5-3 s the push-in fills the frame with flat red and a tiny purple body: the cut is not readable as a place. 4.5-7.4 s the change reads well in closeup stills. 7.4-11 s (his "try the body") is six near-identical frames: same framing, same size, low contrast of pose; the test strike has no wind-up pose that differs in silhouette.
- `shed` (7.1 s). The barge and plate break are the strongest frames of the scene (orange blocks against green). The grab has no impact frame and Obrokxus is lost against the arm. 2.0-4.0 s Rex holds one pose for 2 s with no moving hold (vines hang dead). The veins (4.0-5.5) grow well. Recoil at 5.5 is one tick of pose change, no anticipation.
- `duel` (9.25 s). The long-arm reach is a clear idea, but 1.5-2.5 s is one frozen pose with a bar across the frame. The walk 3.5-7.5 is eight frames of nearly the same silhouette sliding east: steps do not read (no contact/down/pass contrast at this size), which is the owner's "walk too slow / stiff far arm". Obrokxus is invisible from 3.5 on (red on red). The curl at 8.5 arrives without a break in rhythm before it.
- `drop` (6 s). Seam pulse and heat are stepped (good). Green to orange passes through a muddy mid tone at 1.5. The pour 2.5-3.5 jumps from a figure to a ramp in two frames (the open "joins pop" fault). 4.0-6.0 is a slow even slide.
- `land` (7 s). Strata bands slide in evenly, then a 2 s colour cross-fade. No event marks the cooling.

## The standard

1. **One grid.** Everything on screen changes only on a 12 per second tick (24 for the two ticks of a hit): bodies, camera, zoom, shake, chips, colour. Nothing glides between ticks. One helper owns the tick; no inline `floor(t*12)`.
2. **Poses, not blends.** An action is written as key poses with a spacing chart, not an eased blend: anticipation (2-4 ticks, against the move) → strike (1-2 ticks, at most one breakdown) → overshoot (1 tick past the pose) → settle (2 ticks) → hold. Slow moves use fewer, longer-held drawings (threes and fours), never more in-betweens.
3. **Moving holds.** A held body is never dead: what hangs (vines, tail, legs, antennae, chips) lags one or two ticks behind and keeps settling after the body stops. Only the hanging parts move.
4. **Rigid pieces.** Translate and rotate only; no stretch, squash or skew (the standing 2026-11-21 rule). Speed is shown by one or two flat afterimage copies of the piece in its shade colour, one tick old, hard-edged, gone the next tick.
5. **Impact frames.** Each real hit gets: one tick where the frame drops to two or three flat colours (the hitter and the hit thing as plain silhouettes on one accent field), a hit-stop of two ticks, then shake from an authored list on the grid (for example 14, -9, 5, -2 px), never random.
6. **Camera cuts.** The camera is locked, cuts, or makes a short stepped push (3-5 ticks). No drift, no lag filter. When the subject is under about a third of the frame height for more than a second, cut closer.
7. **Hard colour only.** Palette swatches only; no alpha, no per-frame colour blend. A colour change is a hard-edged front that crosses the shape, or at most four named swatches each held two ticks or more. Lit and shade stay two flat shapes.
8. **Rhythm.** No hold over 8 ticks without a moving hold; no even slide over 12 ticks (break it into pushes with holds between).

What it does not touch: designs, palettes, the order of events and everything on a beat's `Keep` list. It changes when and how things move between the approved poses. Applying it to an approved beat is still a question first (ledger rule).

## Test on Rex

Proposed test stretch: Rex's barge, change in the air, grab and landing (`burst` 10.75 s to `shed` 3.25 s), the stretch with the most hits. Step 1 is a mock clip cut from real scene frames (retimed holds and snaps, an impact frame at the grab, stepped shake), beside the scene as it is, with no code changed. Only on the owner's yes does a build put the standard into the scene code for that stretch.

Mock, 2026-11-27 (`snapshots/cshot/rex/rs3/`, from the 97 frames of `rs2`, `burst` 10.75 to 14.75 s): 86 frames at 24 fps against 97. What it shows: the barge held two ticks under the authored shake and a snap past the 0.2 s cross-fade; the change in two pulses with fewer drawings and longer holds; a 3-tick hold before the grab; a two-frame impact flash at the grab and at the landing (moss field, black Rex, red Obrokxus, then black field with flat figures), each followed by a 2-tick hit-stop and the 14, -9, 5, -2 shake; the glow disc painted out. What a mock cut from finished frames cannot show: moving holds (chips freeze with the body), afterimages, overshoot poses, a locked camera (the glide is baked into the frames, only stepped to the grid). The snap past the cross-fade touches beat 2b's Keep ("0.2 s cross-fade from stone dive into change body"): a question for the owner before any build.

Verdict, 2026-11-27 (his picks of the four questions asked with the mock): "1a Yes, build it. 2a Keep impact frames as shown. 3a Replace the barge fade with the snap. 4a All beats in order, approved beats included." So: build the standard into the scene code for the test stretch; impact frames stay as the mock shows them; the snap replaces the cross-fade (ledger beat 2b updated); after the test stretch the beats follow in scene order, approved ones included, timing only.

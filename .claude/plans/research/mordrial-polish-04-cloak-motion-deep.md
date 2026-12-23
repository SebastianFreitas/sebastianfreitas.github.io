# Mordrial polish 04: cloak motion, deeper pass

Tags: S = a fetched source says it. D = derived by us from a source's formula (math shown). J = still a judgement from file 01. Pictures could not be opened, so nothing here is checked against his drawn cloak. Ledger lines were not needed.

Honest summary: game-specific written sources are rare. I found no developer text on cloth for Journey, Sky, Hyper Light Drifter, Ori, Hollow Knight, Gris or Dead Cells. The hard numbers come from flag physics papers, the Alan Wake cloth write-up, Jakobsen, Spine and Live2D docs, and two indie cape write-ups. That is enough to turn several J rules into S or D.

## Sources (link, what we take)

- [Flag paper, arXiv 2602.06237](https://arxiv.org/html/2602.06237v1) (read 100k of 104k chars): length-based Strouhal number f L / U is 0.40 to 0.55 over 48 paper flags (mass ratio 1.4 to 2.8), 0.53 for the sample flag; tip amplitude about 0.3 of flag length; wave length about 1.87 flag lengths; lower aspect ratio gives lower frequency. We take: flutter hertz about 0.5 U / L; hem swing about 30 percent of length at full flutter; less than two waves along the cloth.
- [Flags over wide ranges of mass and stiffness, arXiv 2106.14988](https://ar5iv.arxiv.org/html/2106.14988): light flags: frequency nearly independent of mass; heavy flags: frequency falls, amplitude grows toward the flag length, mode number about 1 or less; stiffer or slower flow gives fewer waves. We take: a heavy mantle in weak wind is one slow big bend, not ripples.
- [Alan Wake cloth, Game Developer](https://www.gamedeveloper.com/programming/the-secrets-of-cloth-simulation-in-i-alan-wake-i-): fixed step only; damping as a velocity factor (high gives light cloth that settles, low gives heavy cloth that keeps swinging); free-edge vertices get lower damping, stronger wind and more travel; simulate in the body's local space and add only 10 to 30 percent of world motion; bottom vertices may stray farther from rest than shoulder ones; wind is a plain constant push, no gust model; no numbers for damping or iterations. We take the edge rule, the 10 to 30 percent rule and the travel cap.
- [Jakobsen, Advanced Character Physics, reprint](https://gamedeveloper.com/programming/advanced-character-physics): Verlet step x += (x - old) + a dt^2; factor 2 replaced by 1.99 gives light drag; cloth needs about one relaxation pass per frame, Hitman used 1 to 10 by object. The PDF copies ([CMU slides](https://www.cs.cmu.edu/afs/cs/academic/class/15462-s13/www/lec_slides/Jakobsen.pdf)) came back as compressed bytes; I used the reprint only.
- [Slow Rush, simulating cloth capes](https://slowrush-com.pages.dev/news/simulating-cloth-capes): 2D Verlet cape in a flat-shaded game: 3 pinned top dots that follow the player, 2 to 3 constraint passes, angular momentum damped, cape pushed against the player's motion to stop snapping; to stop the cape collapsing to a line while running, the attachment points move down in the run animation. We take: the anchor moves with the body's own motion, so the cloth keeps volume.
- [Corrupted Castle devlog](https://trweening.itch.io/corrupted-castle/devlog/971940/devlog-2-cloaks-and-capes) (re-read): 10 joints per ribbon, 3 ribbons per cape piece (left, middle, right, so bend, straighten and squash are separate), 3 pieces; in-engine sim rejected because it would stand out against the stepped style. It does not say how the stepped look was reached.
- [Spine physics constraints](https://esotericsoftware.com/spine-physics-constraints) (re-read): FPS 30 to 60; inertia 0 to 100 percent; damping hits fast motion more than slow; strength, mass, wind, gravity, mix. The page gives no default values or capes recipe. Not more than 01 had.
- [Live2D physics manual](https://docs.live2d.com/en/cubism-editor-manual/physics-operation/): FPS options 15/30/60/120, 60 when unknown; "ease of swinging" 0.7 to 0.99; reaction time and speed of convergence both 1 = standard. A sample model file ([Haru physics3.json](https://cdn.jsdelivr.net/npm/@white-matrix/live2d-lib@0.0.1/resources/haru/haru.physics3.json)) has lower chain points at mobility 0.95, delay 0.8 to 0.9, acceleration 1.3 to 1.5: each link lower on the chain reacts slower and is pushed harder. One model, not advice.
- [Pixelblog 33, wind effects (Slynyrd)](https://www.slynyrd.com/blog/2021/7/16/pixelblog-33-wind-effects): wave points evenly spaced (12 px), moving 2 px a frame on a 6-frame loop; waves small near the anchor, larger outward; flat colour for small sprites since heavy shading adds noise. Written for foliage and hair, not capes.
- [Pixeljoint cape thread](https://pixeljoint.com/forum/printer_friendly_posts.asp?TID=24698): when the wind dies, the top of the cloak falls back to the body first and the tail follows; the tail is last to settle. One forum post, craft only.
- [Animation Apprentice, successive breaking](https://animationapprentice.blogspot.com/2019/04/what-is-successive-breaking-of-joints.html): the idea (Art Babbitt, taught at Richard Williams' studio) is a wave through the joints in order, like a tail; also an object that stops does not stop all at once. No frame counts, no cape text. The Survival Kit text itself I could not open.
- [Clip Studio, cape in the wind](https://tips.clip-studio.com/en-us/articles/2160): only says 10 drawings with the figure fixed; the steps are in a video I could not see.
- [Journey sound design, Game Developer](https://gamedeveloper.com/audio/the-sound-design-of-i-journey-i-): scarf behaviour is fed by three separate inputs: player velocity, wind speed, scarf length. Sound only, but it shows the design: wind and speed are two inputs, not one.
- [Heos Cloth, 80.lv](https://80.lv/articles/make-your-aseprite-drawings-behave-like-cloth): an Aseprite cloth baker with a Cape preset and controls for stiffness, wind and anchor motion. No values given. A possible way to produce reference frames, not a source of numbers.

Not fetched or not found: Saint11 (the [tutorial index](https://saint11.art/blog/pixel-art-tutorials/) lists "Fabric" and "Wind" only as picture files with no text, and I may not open images, so what they teach is unknown: someone should look). David Rosen's GDC 2014 talk (the [GDC Vault page](https://gdcvault.com/play/1020049/Animation-Bootcamp-An-Indie-Approach) was not read; the Unity forum thread returned 403; search hits say only that he leans on spring interpolation over a few keyed poses). Rain World's GDC 2016 talk (found by search, not read). Journey and Sky cloth (no developer source at all; a forum claim that the scarf is a simple trail is unverified). Hyper Light Drifter, Ori, Hollow Knight, Gris, Dead Cells (nothing on cloth; Dead Cells' pipeline pieces are about 3D-to-pixel in general). Live2D's definitions of its pendulum terms, and the Jakobsen PDF text. A JHU hanging-banner paper returned 403. Toon Boom and Alan Becker were not re-fetched. Gust statistics: found definitions only (3 s gust over a mean wind), no ratio I could confirm.

## Replacing the J rules

- Flutter frequency "1.5 + 4 x speed fraction" Hz (J): now D. f is about 0.5 U / L (flag paper). A real wool-weight cloak has mass ratio near 2.4, the same as that paper's flags (air 1.2 kg/m3 x 1 m / 0.5 kg/m2), so the number carries over. With L about 1 m: breeze 3 m/s gives 1.5 Hz; fast flight 10 m/s gives 5 Hz. This matches the old rule, so keep it; scale L to his cloak (shorter on screen means faster).
- Flight hem travel "20 to 30 percent of length" (J): confirmed by the flag paper (tip amplitude about 0.3 L, near constant across shapes).
- Idle hem travel "8 to 15 percent" (J): stays J. No source for a hanging cloth in a weak breeze. Physics says below a critical speed the cloth does not flutter at all, it leans steadily and wobbles slightly, so the idle motion should be lean plus slow sway, not flutter.
- Damping ratio 0.25 to 0.4 (J): now D, by math: overshoot per swing is exp(-pi z / sqrt(1 - z^2)). z = 0.3 gives 0.37, 0.14, 0.05 over three swings (2 to 3 visible); z = 0.4 gives 0.25; z = 0.15 gives 0.62 (jelly); z = 0.7 gives 0.05 (dead). Range stands.
- Natural swing period (new, D): a flat panel hinged at its top edge swings like a pendulum of length 2L/3: T = 2 pi sqrt(2L / 3g). A 0.5 m cloak: 1.2 s; 1.2 m: 1.8 s. Use about 1.2 to 1.8 s as the spring's own period (not 0.6 s). The old idle "3 to 5 s" lean cycles are the wind's wander, not the spring's period; keep them as the input.
- Lag "0.10 to 0.25 s shoulder to hem" (J): with a 1.2 to 1.8 s period, a quarter period is 0.3 to 0.45 s, so a hem following a swinging shoulder lags at most that. The J lag is plausible for light motion; for the turn swing-through, 0.3 to 0.45 s is the physical bound. Chain lag per link: Live2D's sample steps delay 1.0 to 0.9 to 0.8 per link (S, one model).
- Heavy vs light (S principle): confirmed in the heavy-flag paper: heavy cloth gives low frequency and big amplitude, light gives fast ripples with tiny amplitude. His mantle is the first kind.
- Hem more mobile than shoulder (J): now S (Alan Wake: edge and bottom vertices get lower damping, more wind and more allowed travel).
- "Keep shoulder end almost still" and body-driven follow (J): refined by Alan Wake: pass on 10 to 30 percent of the body's world motion into the cloth (this is the Spine "inertia" knob). Start at 20 percent.
- Spine "step 30 to 60 Hz": same in Live2D (60 recommended). Alan Wake adds: a shorter step also makes cloth stiffer, so tune after fixing the step.
- Verlet drag (new S): velocity factor 0.995 per step (Jakobsen's 1.99 of 2) is a small, steady drag; at 60 Hz that is 0.74 per second.
- Gust shape "rise 0.6 to 1.0 s, fall 2 to 3 s, gap 4 to 9 s" (J): no source found; stays J. Alan Wake has no gust model at all (constant wind), so gusts are our own craft.
- Corrupted Castle (01 misquote): the author said sim "stands out too much" against stepped animation, not "too smooth"; the rig used 10 joints by 3 ribbons by 3 pieces, not just 10.

## New precedents

- Flag paper: a trailing cloth has about 1.9 lengths per wave, so one or two bends is the natural full-flutter shape; heavy cloth near one bend. This backs the "chain of 2 to 3 panels" pick and warns against 4+ visible waves.
- Alan Wake: the whole recipe in a shipped game: local-space cloth, partial world motion, edge vertices livelier, limit on straying, fixed step. Closest "how a studio tuned parameters" source.
- Slow Rush: a flat-shaded 2D Verlet cape with 3 pinned dots and 2 to 3 passes; shows the cloak can be a few points and still read, and that the anchor itself should move with the body's animation.
- Corrupted Castle: three parallel ribbons per piece; left, middle, right can move apart, which is how to get a straight-sided panel that fans or tilts without bending its edges (rotate the whole ribbon, move the hem ends).
- Journey audio: wind, velocity and length are separate inputs. Our design (wind plus speed) matches.
- Pixeljoint tip: on a lull the top returns first, the tail last. Use it for the settle order.
- Pixelblog 33: motion starts small at the anchor and grows outward, flat colour for small sprites.

## Recipe per situation (value, source tag)

Common: fixed step 60 Hz, render at the display rate with interpolation, clamp dt (S: Spine, Live2D, Alan Wake). Spring period 1.2 to 1.8 s, damping ratio 0.3 (D). Chain of 3 points with lag falling 1.0, 0.9, 0.8 per link (S, one model). Hem travel cap bigger than shoulder (S). Inertia from body motion 20 percent (S range 10 to 30).

- Idle hover. Wind 0.35, wander from two or three incommensurate periods (J), sway at the spring's own period only when kicked. No flutter: breeze below the flutter threshold (D). Hem travel 8 to 15 percent (J). Add the body's bob through the anchor (Slow Rush) at about 1 px (J).
- Drift or turn. Anchor follows the body; the shoulder end leads, the hem lags and swings through the vertical a quarter period later, 0.3 to 0.45 s (D). Then two or three decaying swings (z = 0.3: 0.37, 0.14, 0.05, D). Settle order: top first, hem last (Pixeljoint, S craft). Never flip instantly.
- Flight. Cloak trails: lean saturates 60 to 75 degrees (J), flutter 0.5 U / L Hz, about 1.5 to 5 Hz (D), hem travel 20 to 30 percent (S), one or two bends (S). Hem more mobile than top (S). Keep both corners explicit points.
- Fall. Wind off; relative air pushes the cloth up and over him, then it hangs (J). Use the spring at its natural 1.2 to 1.8 s: hem lags the body by up to a quarter period (D), then overshoots 37 percent of the displacement once (D). Authored key shapes for impact timeline (01) stand.
- Lying. Wind 0, gravity rest shape; a settle over about 0.4 s with top first and hem last (S craft), then still. Only a rare 1 px lift (J).
- Casting. Slow swell: wind 0.5 to 0.7 over about 0.5 s (J); the heavy-flag result says a heavy mantle responds with one big slow bend and bigger amplitude, not ripples (S); hem corners spread 5 to 8 percent (J); settle with z = 0.3 over about 1 s (D). The circles carry the effect; fast flutter would read as panic (J).

## Still by eye (no source settles it)

- Idle hem travel in pixels at his on-screen size, and the minimum visible step (about 2 px per 01, J).
- Gust rise, fall and spacing.
- Wind values for fall and cast, and the 0.3 to 0.5 s blend.
- Whether the shade split on flat planes reads as swing (look-judge on stills).
- How a stepped or held look sits against the smooth hem (Corrupted Castle chose stepped; our other scene motion decides). Test a 15 to 20 Hz stepped hem against a smooth one on a clip.
- Number of links (2 or 3) and the exact lag per link; the Live2D 1.0, 0.9, 0.8 pattern is one model's choice.
- Hero-game feel (Journey, Hollow Knight, Hyper Light Drifter, Gris): watch footage and count frames; no text will give it. Saint11's Fabric and Wind pictures are worth one human look.

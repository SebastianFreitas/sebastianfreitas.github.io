# Mordrial polish 02: casting circles (research)

Brief: two circles of power, one above each shoulder, replace the cloak-opens-on-black star. Figure facts used: big square shoulders 0.596 h wide (ledger), white cloak on screen left, red on right, empty black face, no arms, hood peak in the middle, house reds lit #a3101c / shade #5c0810, whites #ece2d4 / #c4b7a8 / #9b9285. `art-style.md` allows soft glow only for things that emit light, wants hard-edged flat shapes, a value contrast (light on dark) for anything that must be found, and has a precedent for light drawn as stepped rings instead of a glow (Sector Zero lantern pools). I could not open `fig_stand_wind0.png` (read hook blocks PNG), so nothing below was checked against his current picture.

Search was shallow: most big-franchise pages are fan wikis. Where a precedent is from my own knowledge, not a fetched page, it is marked (memory). Nothing was copied.

## Sources

- [Clip Studio, magical summon effect](https://tips.clip-studio.com/en-us/articles/4621): the best concrete build and timing. Rings on separate layers sharing one rotation centre; 90-degree symmetry loops in 16 frames, 60-degree in 12, 180-degree in 32; outer ring turns one way a full turn in 72 frames, inner the other way, half turn in 72; inner ring appears first, outer later; scaled up from small as it appears; 24 fps scene. We take the layering, the loop rule and the counter-rotation. We skip its Add-blend glow.
- [Clip Studio, how to create magic circles](https://tips.clip-studio.com/en-us/articles/15785): the anatomy: ring (with a text band), a polygon inside, a star inside that, all centred; other designs are recombinations. We take the three-layer anatomy as the upper limit.
- [Framestore / Luma / Sarofsky notes via AWN, ausfilm, creativepool](https://www.ausfilm.com.au/?p=12586) (and [creativepool title page](https://creativepool.com/steven-anderson/projects/doctor-strange-main-title/who-liked)): Doctor Strange mandalas are layered: large rotating elements first, kaleidoscoped geometry on top, built up then broken apart. We take "build up, then break apart" as the appear and vanish shape. [Digital Trends](https://digitaltrends.com/movies/doctor-strange-in-the-multiverse-of-madness-visual-effects-interview-vfx): the sequel's makers wanted spells to look less mandala-and-sparks, a warning that the look is a known cliche.
- [Mobalytics, Hades II casts](https://mobalytics.gg/hades-2/guides/casts) and [wiki](https://hades.fandom.com/wiki/Gameplay_mechanics/Hades_II): a circle conjured at the caster lasts 4 s, charging it makes it explode when it ends. We take: a circle can be the spell's timer and the end of it is the release.
- [Elden Ring wiki, Glintstone Sorcery](https://eldenring.wiki.gg/wiki/Glintstone_Sorcery) and [Glintblade Trio](https://eip.gg/elden-ring/db/glintblade-trio/): a sigil made overhead, a short delay, then blades leave it. We take: the sigil is a launcher beside or above the caster, the delay is the anticipation.
- [Riot, Clarity in League](https://www.leagueoflegends.com/en-au/news/dev/clarity-in-league/): silhouette is the main read; the important effect gets the most attention; wind-up before landing; size must match impact. We take the few-shapes, one-read rule.
- [Zenn, Wuthering Waves effect breakdown](https://zenn.dev/kurie/articles/62049e2d3808b4) (Japanese): a polygon magic circle, then a large cross-shaped light that shrinks to reveal a pattern, then impact cards. We take: the pattern can be revealed by a shape shrinking away, not only drawn on.
- [Kenney, particle sprites](https://kenney.nl/learn/drawing-particle-effect-sprites): its method (glow, blur) is what we do NOT do; useful only as the contrast.
- Path of Exile forum threads on [visual clarity](https://www.pathofexile.com/forum/view-thread/3598854): players ask for effect opacity sliders because big bright effects hide the action. We take the pitfall (circles must not bury the cloak).
- Gaps: no usable page on FMA circle animation, Fate circle design, Genshin circles, Final Fantasy summons, Diablo or Noita spell art. For those I use memory only, flagged.

## What circles are built from (pattern across sources)

Ring or two rings (one often a text or tick band); a polygon or star inscribed so its corners touch the ring; a small centre mark; sometimes spokes. Rotating parts share one centre; neighbours turn opposite ways. Appear: stroke drawn round (FMA, memory), scaled up with overshoot, or parts assembling (Doctor Strange). Hold: slow spin, counter-spin, pulse. Release: beam or flare (Elden Ring Glintblade, verified), or contraction then burst (Hades II explode, verified). Vanish: shrink, unwind, shatter, or fade.

## Directions

All circles are drawn face-on, flat discs standing upright above the shoulders (not lying on a floor), so no perspective ellipse to draw.

**A. Twin seals (ring, inscribed polygon, centre dot).** Precedent: the Clip Studio anatomy (ring, polygon, star), simplified. Each circle: one thick ring, one inscribed triangle or square, a dot. Left circle white (#ece2d4 stroke, #9b9285 shade ring offset down-right), right circle red (#a3101c, #5c0810 shade). Mirror image shapes: white a triangle point-up, red the same pointing down, so together they read as the old half-white half-red star split between two shoulders. Casting: ring draws on as an arc stroke 0.3 s, polygon snaps in 2 steps, they counter-rotate (left clockwise, right anticlockwise, mirrored). Release: both polygons spin up, then each ring contracts to its dot and a hard-edged flat disc flares and fades. Vanish: ring unwinds (draw-on in reverse). Above the shoulders: two clean badges, like hung shields, tilted a little outward.

**B. Segmented halos (arcs that assemble and fly off).** Precedent: Doctor Strange build-up and break-apart (verified), also the Wuthering Waves reveal. Each circle is 4 to 6 thick arc segments with gaps, in two concentric tracks turning opposite ways. Casting: segments slide in from outside the circle, snap to a ring with a small overshoot; no polygon, no centre mark. Hold: two tracks at different speeds, so the gaps drift. Release: segments fly outward then in toward the target (or the screen centre), as a volley. Vanish: segments detach and shrink, each as its own flat shape. Above the shoulders: two broken wheels, looser and more dangerous than A. Cheapest to read at small size because arcs are bold; cost is more moving shapes (12 or so total).

**C. One sigil each (a single bold glyph in a ring).** Precedent: Elden Ring Magic Glintblade / Glintblade Trio: one sigil overhead, a delay, then the projectile (verified via wiki text). Each circle: a thin ring plus one chunky invented glyph (a split diamond, a crossed bar), not spinning, scaling in with overshoot (0 to 1.15 to 1.0 over 0.25 s) and pulsing in held steps. Release: a short flat bolt leaves each sigil while the sigil flashes to a solid colour for 2 frames. Vanish: shrinks to a point. Above the shoulders: two stamps. Lowest effort, strongest silhouette, least "magic circle" feel; the glyph is the one invented design, so the owner should see it.

**D. Wheels behind the shoulders (half hidden).** Precedent: upright circles behind a caster seen in anime (memory, not verified). Each circle centred just above and slightly behind the shoulder, partly hidden by the hood and cloak, so the pair frames his head like a split halo. Larger (0.4 h) and spinning slowly; white and red. Appear by sliding up out of the shoulder in 0.35 s. Release: both wheels tilt toward each other and snap level. Gives depth and ties the circles to the cloak and its breeze, but the owner said "above each shoulder", and hiding part of the circle costs readability; keep as the fallback.

## Numbers

Sizes (my proposals, to be judged on stills, relative to figure height h, shoulder width 0.596 h):
- Circle diameter 0.28 to 0.36 h (about one shoulder width or a little less); D up to 0.4 h. Centre about 0.2 to 0.3 h above the shoulder line, over each shoulder's centre (about 0.3 h from the figure axis). Keep a clear gap to the hood peak of at least 0.05 h.
- Main stroke 0.012 to 0.02 h and never under 2 device pixels; inner stroke 0.008 h. At most 3 layers per circle (ring, one shape, one centre mark) and at most 8 ticks or spokes. Any detail smaller than about 0.02 h disappears at game scale.

Durations (anchor: Clip Studio uses 24 fps with a ring turn of 72 frames = 3 s per turn; Hades II keeps a circle 4 s; the rest are my proposals for a cutscene cast, to be fitted to the cast's present length in the ledger/code, which I did not read):
- Appear 0.25 to 0.4 s (draw-on or scale-in with 10 to 15 percent overshoot); inner part first, outer 0.1 s later (Clip Studio staggers them).
- Hold 1.0 to 2.0 s, with a pulse about 1 per second (scale +-4 percent, or a stepped brightness change).
- Anticipation before release: 0.15 to 0.25 s (spin up, contract by 10 percent); Riot and Elden Ring both show a wind-up or delay.
- Release 0.1 to 0.2 s (flash two to four frames; the bolt or volley travels in 0.2 to 0.4 s).
- Vanish 0.2 to 0.35 s.

Rotation:
- Outer 120 deg/s, inner 60 deg/s opposite (Clip Studio: 360 deg in 72 frames at 24 fps, 180 deg in 72). For legibility keep one visible turn per 3 to 6 s: 60 to 120 deg/s. Faster than about 180 deg/s smears into a disc at small size.
- Wagon-wheel rule (derived from the Clip Studio loop rule): with N-fold symmetry the pattern repeats every 360/N deg, so a step per frame must stay below half of that, 360/(2N). A 4-fold polygon: under 45 deg per frame; if the circles are drawn in held steps at 8 to 12 fps, 3-fold: under 60 deg per step.
- The left and right circles use mirrored speeds, one clockwise one anticlockwise, same period (a pair reading as one machine).

## Pairs (what makes two read as a pair)

- Mirror the geometry about his axis and counter-rotate; the same size and height to the pixel, but give them a sliver of difference in phase (about 0.1 s offset or 15 deg) so they are not a stamp copy.
- Colour follows the cloak: white over the white shoulder, red over the red. This keeps the cloak colour split, which the owner already approved, and it stays true whichever way he faces (ledger: white left, red right whichever way he faces), so the circles never swap sides when he turns.
- Release together or in a short stagger (0.08 s), never one at a time unless the beat wants a two-step spell.

## Keeping them legible in hard flat colour (no glow)

- Value first: the circle must be the brightest, most saturated thing near it (art-style "mark" rule). White strokes on black read easily. #a3101c on black is dark, so the red circle needs either a lighter rim stroke (a pale pink-cream core line inside the red) or a brighter red token chosen by the owner; do not just thicken it.
- Replace glow with: a darker flat backing disc one step bigger; a stepped outer ring (two or three flat bands of falling alpha or shade, as in the Sector Zero lantern rings); a shade-colour offset copy of the ring down and right (matches "light from the left"); a flash as a solid shape for 2 frames, never a blur.
- Fewer elements, thick strokes, big gaps. Glyphs are shapes with area, not hairline text.
- Alpha is acceptable for the vanish only; do not let the circle stay semi-transparent over the cloak.

## Pitfalls

- Clutter on the cloak: circles must not hide the hood or the shoulder line, which is his silhouette and the owner's "cool shapes" (Dont make him real; circles are the new cool shape).
- Cliche: Doctor Strange mandalas are overfamiliar (the makers themselves moved off them in the sequel); a plain pair of identical cog-like circles will read generic. A and B are most at risk, so pick one invented detail.
- Colour clash: red circle against red cloak (red on red), and white circle against the white cloak, if the circle overlaps the shoulder. Keep the circle clear of the shoulder, on black.
- Wagon-wheel aliasing from the symmetry rule above.
- Flicker-fighting with the cloak breeze: the cloak now moves constantly (wind lean 0.35 + 0.65 wind). Circles that also wobble compete. Keep circles dead still in position, only spinning; or attach to the shoulder and let them ride his bob.
- Circles that follow his flip: when he faces the other way the sides stay white/red, so build them in the figure's frame, not world.
- Scale of effect vs. impact: a large dramatic circle for a small spell, or the reverse (Riot's point). Size the circle to what the spell does in the scene.
- Long hold: Hades II shows 4 s is long for a circle; in a cutscene that holds the beat. Keep the hold under 2 s unless the shot is waiting on him.
- Unverified: everything about FMA, Fate, Genshin, FF, Diablo, PoE art and Noita here is memory or forum talk. If the owner points at one of those, fetch a still.
- I did not read the cast's present code or timings; fit the durations to them.

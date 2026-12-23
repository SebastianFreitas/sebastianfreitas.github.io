# Mordrial polish 05: casting circles, second pass (deeper sources)

Brief: two circles of power above his shoulders. This pass re-fetched pages to check 02's claims. Honest summary: the web is thin for this topic. Franchise art breakdowns barely exist online; most hits were fan wikis. Many fetches failed (listed under "Not fetched"). Where a line is my own derivation, it says "mine". Nothing copied. I could not open any picture.

## Sources (link, what we take)

- [Clip Studio, magical summon effect](https://tips.clip-studio.com/en-us/articles/4621) (fetched, read in full). Ring art is drawn on an 8 fps timeline; the scene is 24 fps. Outer ring turns 360 deg clockwise, looped in 24 frames then stretched to 72. Inner ring turns 180 deg the other way in 72 (it has 90 deg symmetry). Inner ring appears first, outer keyframe shifted a little later, each scaled up from small. Loop rule at equal speed: 90 deg symmetry 16 frames, 60 deg 12, 180 deg 32. Take: stagger, counter-turn, scale-in.
- [Clip Studio, spinning circle with fire](https://tips.clip-studio.com/en-us/articles/2565) (fetched). 8 fps, 24 frames, 3 s loop. Tick ring turns 0 to 90 deg, a hand turns -360 deg, keyframes set to Hold (stepped). Take: a stepped 8 fps spin is a normal, finished way to do it, and it fits our held-step rule. Even keyframes give about 30 deg/s for the ticks, 120 deg/s for the hand (my arithmetic).
- [Clip Studio, how to create magic circles](https://tips.clip-studio.com/en-us/articles/15785) (fetched). Anatomy: ring with a text band, pentagon inside, star inside that, all centred. It gives no line weight. Take: three elements is a normal ceiling.
- [Riot VFX style guide, summarised by VFX Apprentice](https://www.vfxapprentice.com/blog/10-league-of-legends-vfx-design-tips) (fetched; the Riot original redirected away, the PDF I did not open). Avoid pure 0 and 100 percent values; keep the body of an effect in mid values and save the top value for the first flash; primary parts get clear silhouette and high opacity, secondary parts lower value and simpler shape; do not stack many alpha shapes; three-stage life: anticipation, pop (fully active within about the first quarter of the life), then dissipation; no hold stage; particles should not linger.
- [Riot, Clarity in League](https://www.leagueoflegends.com/en-au/news/dev/clarity-in-league/) (fetched). Size of the visual must match how dodgeable the spell is (it criticises a big ground circle that implied more than it did); bright saturated colour for high-impact spells; keep noise low. Correction to 02 below.
- [VFX Apprentice, GDC 2017 artistic principles](https://www.vfxapprentice.com/blog/five-artistic-principles-gaming-vfx) (fetched; the talk is Keyser of Riot and Chamberlain of Blizzard, [GDC Vault](https://gdcvault.com/play/1024439/Visual-Effects-Bootcamp-Artistic-Principles) not opened). Value is the strongest tool for steering the eye; shape carries meaning; particles should vanish as soon as their message is delivered.
- [Riot, Valorant shaders and clarity](https://www.riotgames.com/en/news/valorant-shaders-and-gameplay-clarity) (fetched). One relevant line: an ultimate uses a thin opaque wireframe-like outline instead of big translucent cylinders; vision-blocking smoke has a hard geometric edge. Take: outline-only forms read better than see-through volumes.
- [Anime Corner, Frieren interview (Call and Fukushi)](https://animecorner.me/interview-evan-call-yuichiro-fukushi-on-frieren-beyond-journeys-end/) (fetched). Staff say the technology side of the world was made more geometric and anime-style effects were used to make magic look artificial rather than natural. That is the only Frieren fact I could confirm. Take: a circle can be a clean made thing, not a mystic glow.
- [realtimevfx, Magic Circle WIP](https://realtimevfx.com/t/magic-circle-wip/12940) (fetched). Circle textures from Substance Designer; runes in one channel with a random offset each spawn; a star appears by alpha erosion driven by a drawn gradient; timing done in a sequencer; no frame counts given; no readability talk. Take: reveal by gradient sweep; vary the glyph per cast.
- [Unity draw-on devlog](https://game-dev-goose.itch.io/magic-circle-generator/devlog/539769/how-to-use-drawing-animations-in-unity) (fetched). Draw-on is one 0-to-1 threshold over a stroke-order map. No duration. Take: draw-on equals one number; in our 2D canvas it is an arc sweep.
- [W3C WCAG 2.2 non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (fetched). Parts of a graphic needed to understand it should reach 3:1 against neighbouring colour. Take: a measurable floor for circle strokes (see numbers).
- [Wikipedia, wagon-wheel effect](https://en.wikipedia.org/wiki/Wagon-wheel_effect) (fetched). Apparent spin is the true spin minus the nearest multiple of frame rate over spoke count; zero means it looks stopped, just under means it runs backward.
- [Sakugabooru, Little Witch Academia ep 13](https://blog.sakugabooru.com/2017/04/06/little-witch-academia-tv-episode-13/) (fetched). Credits an effects animator for the show's spell effects; nothing on circles. Low value.
- [Sakugabooru Frieren notes 01-04](https://blog.sakugabooru.com/2023/10/05/crafting-a-tangible-aging-world-frieren-beyond-journeys-end-production-notes-01-04/) and [05-10](https://blog.sakugabooru.com/2023/11/16/resourcefulness-reigns-supreme-frieren-beyond-journeys-end-production-notes-05-10/) (fetched). Nothing on circles. One note: an aging seal spell was given a worn texture by animators (a seal can look old, not just bright).
- Search snippets only, not fetched in full: Fextralife and Game8 Elden Ring pages (Glintblade Phalanx makes blades in an arch over the caster's head, can be cast moving; Magic Glintblade forms a sigil then a blade after a delay that players learn to dodge early); Hades wiki and guides (Cast ring lasts 4 s, explodes if charged).

## Verified or corrected (02's memory or thin claims)

- Clip Studio numbers: confirmed (72-frame turns, 90/60/180 loops, inner first). Added: the ring art itself is on an 8 fps, held timeline, so stepped spin is correct practice, not a compromise.
- Wagon-wheel rule 360/(2N): confirmed in effect. Reversal starts when the per-step turn passes half the spoke spacing. At 8 fps a 4-fold shape stays safe below about 45 deg per step, so 360 deg/s; 3-fold below 60 deg per step. Any speed we plan (60 to 120 deg/s) is far under it.
- Riot "wind-up before landing": corrected. The Clarity page's wind-up is mostly an audio cue; the visual rule it states is size matching dodgeability. The anticipation shape comes from the style guide's three-stage life curve instead.
- 02's "white strokes on black": still fine, but the Riot guide warns off pure white and pure black. Our #ece2d4 is not pure white, so it passes; keep any circle highlight at that or lower, never #ffffff.
- Hades II 4 s and explode: only wiki and guide snippets; the Mobalytics page gave 403 on re-fetch. Treat as secondary.
- Elden Ring: sigil, then delay, then blade is supported by Game8 text. Not seen: sigil placement over a shoulder. Phalanx is over the head, not the shoulder.
- Doctor Strange "build up then break apart": not re-verified; the AWN page gave 403. Framestore's own wording (from a search result) says rune shields and gateways each looked a little different but behaved alike, and the look was inspired by Ditko's comic art. Only that much is solid.
- FMA stroke-drawn circles, Fate gates behind the shoulders, Genshin, Black Clover, Madoka, Witch Hat Atelier: still memory. Searches returned only fan or review text (Witch Hat: magic is drawn sigils, nothing on animation; Madoka: barrier symbolism only; Gate of Babylon: golden portals releasing weapons, no placement). A TV Tropes page on geometric magic gave 403.

## New precedents and directions (each: above his shoulders)

1. **Dial pair (Clip Studio 2565).** Each circle is a tick ring plus one sweeping hand, stepped at 8 fps; ticks turn a quarter turn in 3 s while the hand turns the other way a full turn. Above the shoulders: two clock-like dials, white and red, hands sweeping in opposite directions; the release is the hands meeting a mark. Very legible, very few shapes, looks designed, not mystic.
2. **Outline-only hoops (Valorant wireframe).** No fill: a thin opaque outline of ring and inscribed shape so the black shows through, like a hole cut in the night (art-style "holes, not lines"). Above the shoulders: two hoops through which the cloak edge stays visible; cannot bury the cloak.
3. **Frieren made-thing look.** A hex or square plate circle, perfectly regular, with a crisp inner shape, no runes: reads as made, "artificial", the opposite of Doctor Strange mist. Above the shoulders: two plates tilted a few degrees, like hung signs. Fit to an old, tailored, clean figure.
4. **Mid-value body, top-value flash (Riot guide).** Hold the circles in mid tones (#c4b7a8 white side; the lit red) and let only the release go to #ece2d4 for two or three frames. The spike then means "cast" and the held state does not glare. Above the shoulders: dull seals that flare once.
5. **Gradient-sweep reveal (realtimevfx star).** Reveal the ring by a sweep that uncovers it in 6 to 8 held steps rather than a smooth draw, a wedge edge turning like a radar line. Above the shoulders: each ring appears clockwise on the white side, anticlockwise on the red.
6. **One changing glyph (realtimevfx).** Pick the inner glyph per cast from 3 to 4 invented marks (a different one per scene), so the circle is not a stamp. Mine: the owner already likes invented shapes, so show one variant per option picture.
7. **Aged seal (Frieren decay note).** A circle with a break or missing segment that never closes, hinting he is old and the spell strained. Above the shoulders: two almost-closed rings, the gap pointing at the target.
8. **Arch (Elden Ring Phalanx).** Not two separate circles but a shared arc over both shoulders and his head, with a ring at each end. Risk: it crosses the hood peak, which 02 says to keep clear.

## Numbers with sources

- Rotation, stepped: ticks 90 deg in 3 s (30 deg/s), hand 360 deg in 3 s (120 deg/s), 8 fps, 24 frames (Clip Studio 2565). Continuous: outer 120 deg/s, inner 60 deg/s opposite, 72 frames at 24 fps (Clip Studio 4621).
- Loop length: 16 frames for 90 deg symmetry, 12 for 60, 32 for 180 (Clip Studio 4621). Optional; it only shrinks the file.
- Stagger: inner ring first, outer a little later (not quantified in the source; 02's 0.1 s is mine).
- Life shape: anticipation brief, peak inside about the first 25 percent of the life, then fade, no hold stage (Riot guide via VFX Apprentice). Adapting to a cutscene hold is my call: a hold of 1 to 2 s is the exception that needs a reason.
- Sizes: no source gave size against a figure. Existing 02 sizes (0.28 to 0.36 h) stay as proposals only. One benchmark: an asset-store circle sprite is listed at 192 x 192 px with 32 patterns, a listing not a rule.
- Contrast floor 3:1 (WCAG non-text). My calculation, assuming a backdrop near #0d1114: #ece2d4 on it is about 14:1; the lit red #a3101c is about 2.4:1, below the floor; the shade red #5c0810 is about 1.1:1, unreadable alone. A red near #c8222f reaches about 3.3:1 (rough, check with the project's contrast helper). If the backdrop in the shot is lighter, redo it.
- Stroke weight against size: I found no source (the Material icon pages gave no body text). Only rule I can defend: stroke at least 2 device px, gaps at least the stroke width, at most 3 layers; the rest of 02's numbers are mine.
- Hades II Cast: 4 s lifetime, explodes if charged (wiki and guide snippets).

## Legibility rules with sources

- Steer with value, not glow: value is the main tool to direct the eye (VFX Apprentice, GDC 2017 notes). So the lit stroke is the brightest thing near the circle, as art-style "marks" already says.
- Floor of 3:1 for strokes that carry meaning (WCAG). Red needs a lighter core line or a brighter token; a shade copy beside a dark stroke does not count as contrast.
- Outline instead of a volume (Valorant). Replace glow by thin opaque lines, a flat backing disc, a stepped ring (house precedent: Sector Zero), and a two-frame solid flash.
- Fewer stacked shapes (Riot guide): max 3 layers per circle, one of them primary, the rest lower value.
- Mid values for the hold, top value only for the flash (Riot guide).
- Shape size matches meaning (Riot Clarity): a big circle promises a big spell; size the circle to what the scene's spell does.
- Remove it when done: effects should vanish as soon as their message is delivered (VFX Apprentice).
- Aliasing: keep per-step turn under half the symmetry spacing (Wikipedia wagon-wheel).

## Not fetched or not found

- 403 or 402: TV Tropes (geometric magic), Mobalytics Hades II casts, AWN Doctor Strange article, Know Your Meme Gate of Babylon, TypeMoon wiki, Material icon pages (blank body), Notion GDC notes (blank).
- No source found for: Frieren circle animation, Black Clover, Madoka runes, Fate gate placement, Hades or Hades II effect craft (the 80.lv piece is a stub), Blizzard talks beyond the GDC listing, realtimevfx timings in frames, any stroke-weight-against-size rule, or any two-circle pair precedent. For those the 02 text stays marked memory.
- Not opened on purpose: the Riot style guide PDF, GDC Vault videos.
- Worth a human search: the Riot style guide PDF and Keyser's videos, ufotable Fate production books, Animage or Mantan interviews for Frieren effects staff.

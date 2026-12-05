---
paths:
  - "tools/gp/voidscape.body.html"
  - "css/game-pages-voidscape.css"
  - "js/pages/voidscape-bench.js"
  - "js/pages/voidscape-mapgen.js"
---

# VoidScape record

Shared rules: `.claude/rules/game-pages.md`. Per-page CSS classes are `vs-*`. Opener `--gp-pos` 40% 45% (`games.json` `artPos`).

## Figures
- FIG. 01 "The core loop": the hub figure `.gp-dia-hub` (hub centre, a run each side, four hairline lanes, stacks below 1200 px). Step numerals 0-4 are red, the only red there (owner's choice, 2026-11-23). Other pages copy this markup and numeral style.
- FIG. 02 "The board" (`vs-board`): three mission monitors, each with a count legend cut into its top line, the modifier list and PAYS meters, one arrow under them. Red: the head numerals are modifier counts (1, 3, 5), not steps. The arrow is a full-width hairline ending in the small triangle head of FIG. 01's hub lanes, not a `.go`: the one diagram arrow outside the `.go` rule besides those lanes, passed with the picture.
- FIG. 03 (`vs-dmg`): one damage bar, gun segments ended by the item-level tick, an open run of boon blocks, kept and lost brackets. Red: `.vs-tick`, 3 px, from the ITEM LEVEL label down through the gun bar's end.
- FIG. 04 (`vs-offer`): the offer card, as tall as its three lanes from 1200 px so each leaves its right edge; ACCEPT, DENY, REROLL lanes to three outcomes. Red: one 9 px square before the card's `BOON OFFER` label (`.vs-cl::before`). The `.go` arrows in FIG. 03 and 04 are cream.
- FIG. 02-04 are pictures of their point, not hub rows (owner's find-faults brief, 2026-12-04; verdict the same day: "All pass"). A per-page body that lays itself out resets the shared `.gp-dia-body` grid `gap` itself.

## Kept off the page (owner, 2026-12-04)
- FIG. 04 names no reroll price ("Stay silent"; the game shows one and never takes it).
- FIG. 01 gives the special run no number ("No number").

## Stages
- Two, the owner's call, which wins over the one-stage rule. Owner, 2026-11-15 (TRACK EVENT 26): "voidscape is suposed to have a weapon crafting thingy a map generator thingy and be able to shoot to feels the bullets and the mechanics".
- Bench `#vs-bench-stage` (`vs-bench`, `voidscape-bench.js`): two finger-sized bands on a portrait phone stage.
- Map `#vs-map-stage` (`vs-map`, `voidscape-mapgen.js`): 16:10 with a 2x3 key strip on phones.
- Script order on the page: `play.js`, forge files, the two toy files, `game-page.js` last (`games.json`).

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
- FIG. 01 "The core loop": the hub figure `.gp-dia-hub` (hub centre, a run each side, four hairline lanes, stacks below 1200 px). Step numerals 0-4 are red, the only red there (owner's choice, 2026-11-23). Other pages copy this markup and numeral style. Under 1050 px the hub's start node gets a 24 px top margin (per-page rule in `css/game-pages-voidscape.css`) so its 0 sits in its own band below lane 2's label; nav-flows `gp-dia-labels` checks that every step numeral keeps 4 px from other text.
- FIG. 02 "The board" (`vs-board`): three mission monitors, each with a count legend cut into its top line, the modifier list and PAYS meters, one arrow under them. Red: the three counts (1, 3, 5), one kind (owner 2026-12-05). The arrow is a full-width hairline ending in the small triangle head of FIG. 01's hub lanes, not a `.go`: the one diagram arrow outside the `.go` rule besides those lanes, passed with the picture.
- FIG. 03 (`vs-dmg`): one damage bar, gun segments ended by the item-level tick, an open run of boon blocks, kept and lost brackets. The lost label balances its wrap (`text-wrap: balance`). Red: `.vs-tick`, 3 px, from the ITEM LEVEL label down through the gun bar's end.
- FIG. 04 (`vs-offer`): the offer card, as tall as its three lanes from 1200 px so each leaves its right edge; ACCEPT, DENY, REROLL lanes to three outcomes. Red: one 9 px square before the card's `BOON OFFER` label (`.vs-cl::before`). The `.go` arrows in FIG. 03 and 04 are cream.
- FIG. 02-04 are pictures of their point, not hub rows (owner's find-faults brief, 2026-12-04; verdict the same day: "All pass"). A per-page body that lays itself out resets the shared `.gp-dia-body` grid `gap` itself.
- FIG. 02-04 use `gp-dia-body` only as a shell around `vs-board`, `vs-dmg`, `vs-offer`. `.vs-board` is `aria-hidden` (the figure's sr-only sentence is the reading), so its parts carry no `aria-hidden` of their own.
- The 8 `.vs-f*` meter rules stay (no inline style). Literals that stay literal: 4, 6, 10, 12, 14, 20 px, the rem widths and FIG. 01's `26px 11px 11px` / `9px` (they mirror the shared sheet's lane literals; snapping would move an approved drawing); only exact 8 / 16 / 24 px spacing is on `--gp-1..3`. `.vs-n` 36/28 px and the 1.5rem / 2rem heads are display sizes.
- FIG. 02 under 1050 px: `.vs-mods li` wraps (the longest line is about 265 px; at viewport 1024 the card inner is 252 px).

## Kept off the page (owner, 2026-12-04)
- No built / next / status section (owner, 2026-12-05: "having a built and next is just gonna make my page look worse"); the last clip ("One full run, uncut") closes Feel.
- FIG. 04 names no reroll price ("Stay silent"; the game shows one and never takes it).
- FIG. 01 gives the special run no number ("No number").

## Stages
- Two at first (bench, map), the owner's call, which wins over the one-stage rule. Owner, 2026-11-15 (TRACK EVENT 26): "voidscape is suposed to have a weapon crafting thingy a map generator thingy and be able to shoot to feels the bullets and the mechanics".
- Three, the owner's call 2026-12-08 (mission console restored): console `#vs-console-stage` (`vs-console`, `voidscape-console.js`, `PlayVoidscapeConsole.report()`) after the missions clip in "The board": SEARCH rolls three missions, EMPOWER adds a modifier up to 9, a click picks a path. Its box height is set from the script (grows with the lines); phones stack the monitors at 1.3x with 44 px button rows. Its own keydown handler presses SEARCH (play.js `REPORTS` has no entry for it).
- Bench `#vs-bench-stage` (`vs-bench`, `voidscape-bench.js`): two finger-sized bands on a portrait phone stage.
- Map `#vs-map-stage` (`vs-map`, `voidscape-mapgen.js`): 16:10 with a 2x3 key strip on phones.
- Bench on a phone: the top band is inset 10 px each side (`PAD`, like the bottom band's 25 px), and the picker hit grows `max(8, (44 - pick height) / 2)` px up and down (computed in `layout`) so it stays 44 px tall.
- Map status words are `GENERATING` and `READY`, in a `10ch` slot (`.gp-stage-status` min-width) so the head is one line at 390 in both states and the stage never jumps.
- Script order on the page: `play.js`, forge files, the two toy files, `game-page.js` last (`games.json`).

---
paths:
  - "tools/gp/conclusus.body.html"
  - "css/game-pages-conclusus.css"
  - "js/pages/conclusus.js"
---

# Conclusus record

Shared rules: `.claude/rules/game-pages.md`. Per-page CSS classes are `cc-*`. Opener `--gp-pos` 70% 50% (`games.json` `artPos`, all widths; the subject sits in the opaque right of the picture box).

Owner, 2026-12-01: "i kinda wish they all looked as good as that one" (VoidScape's red numerals). So here:
- every `gp-dia-flow` step number is a red head numeral cut into the card's top line, as the hub's;
- one category of red per figure (owner 2026-12-05): FIG. 06 red is the first-appearance cells (`.cc-first`, all of them); FIG. 02 red is its numerals (arc 1 to 4 and the key's, all of them);
- FIG. 07's arrow from the base into its stack is red and its fan line stays hairline (the red fan was "2 much red").

## Figures
- FIG. 01 "The brief" (`div.gp-dia-body.cc-parts`): a no-rail mechanics figure of key, lit platforms, pins, shadow, silhouettes (owner approved 2026-12-01). Its five cards are parts of a level, not steps: no arrows between them and a 1rem card gap; the `div` in the selector ties the five-step `:has()` rule, which the later sheet wins.
- FIG. 02 jump timings (`cc-jump`): one jump, four timings; all numerals red. Under 600 px the svg is drawn 144% wide and clipped to the jump, numerals re-placed.
- FIG. 03 pins: one pin, three beats.
- FIG. 04 the shadow stage: one shadow at a time, from level 7.
- FIG. 05 (`div.gp-dia-body.gp-dia-hub.cc-beat`): two states that alternate are a two-node hub loop in FIG. 01's hub markup: Green, one lane each way ("After 1.2 s"), Silver. Below 1200 px the lanes sit side by side (10 px column gap and 1rem pair gap on phones), arrow 1 landing on Silver, arrow 2 on Green.
- FIG. 06 thirty levels: a row lights the levels a mechanic is in; the red cell is the level it first appears. Under 600 px each row is a name line over a full-width 30-cell bar, ticks 1, 10, 20, 30.
- FIG. 07 "Built on HeavyLight": base-and-stack choice, only the arrow red.

## Stage
- One, in "The shadow" (`data-toy="conclusus"`, `conclusus.js`): click anywhere teleports the man into a green copy on the nearest ledge. Spec `tick` is 2^31-1 (no at-rest paints); a no-change move returns `false`. The press goes to the nearest ledge, so on a phone the target is the whole 16:9 box at scale 1.
- Status span `aria-live="polite"`; canvas `aria-label` is its read sentence. Hook `PlayConclusus.report()`; `toyshot.py` beats idle, hover, tp, after. A `pointercancel` (a scroll took the touch) drops the ghost via `release`.

Copy target: about half the old word count (1285 to 642).

Opener: from 900 px the picture is 66% wide with `object-position` from `--gp-pos` (`artPos` 70% 50%, no override) and the plate min-height is `min(52vh, 520px)`. The starfield panel under the opener is the intended Play embed (`shadow.jpg` poster), not a leftover.

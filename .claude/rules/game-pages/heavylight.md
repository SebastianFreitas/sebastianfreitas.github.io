---
paths:
  - "tools/gp/heavylight.body.html"
  - "css/game-pages-heavylight.css"
---

# HeavyLight record

Shared rules: `.claude/rules/game-pages.md`. Per-page CSS classes are `hl-*`. Opener `--gp-pos` 50% 100% (`games.json` `artPos`). The page loads `site/embed.js` and `site/lazy-video.js`, no page JS.

## Figures
- FIG. 01 `hl-beam` ("The rule"): light has weight, a beam moves whatever stands in it. Its red is the shared `.gp-dia-n` numerals (`css/game-pages-heavylight.css`).
- FIG. 02 `hl-lamps` ("Lamps"): a two-row time chart, two kinds of lamp on two clocks. Its one red mark is the E press (`.hl-bar-sw::before`). The lamps clip sits under Lamps (owner, round 5, `hl-r6-handoff.md`: "Stays under Lamps"). Verdict on the figures, same round: "Right as they are".
- FIG. 03 `hl-pick` ("The clues"): a base-and-stack choice (`gp-dia-flow` + `gp-dia-stack`, header `li.hl-pick`), one red arrow from the base into the stack, as Conclusus FIG. 07. The `:has(.hl-pick)` rules carry the page-only look.
- Figures are numbered FIG. 01-03 in page order (an earlier round numbered the time chart first; the round-5 revert restored this list).

## Opener picture
- From 900 px up the picture is drawn at its own size (`object-fit: none`) and anchored by its edges, because its subject sits in the fades. It masks out its own left edge when that edge falls inside the picture box: third mask layer `--gp-edge` (520/650 px; the pixel anchors stay).
- The man in red cannot clear the lead from 900 to 1099 px, so `--gp-edge` narrows to 362/404 px there and hides him whole. This is the page's one literal width pair.

## No stage, never one
- HeavyLight has no stage and loads no `play.js` (removed 2026-12-04). Its canvas room with an invented rider was "trying to copy the games artstyle but failing at it" (owner, 2026-12-04: "you need to remove all thos edumb images we have on heavylight, that wer emade by you, they arent form the agme they look very stupid"). Never bring a toy back unless the owner asks.
- The own-style line-work pictograms stay (owner, same day: "i wanted to remvoe the fake game images, that wer enot taken from the game, not the ones in our ownn ardstyle").
- No forced step numbers on FIG. 03's alternatives (Leave, Fight, Contract); its label sits at least 2.5rem from the frame top.

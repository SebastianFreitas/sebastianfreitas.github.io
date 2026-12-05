---
paths:
  - "tools/gp/heavylight.body.html"
  - "css/game-pages-heavylight.css"
---

# HeavyLight record

Shared rules: `.claude/rules/game-pages.md`. Per-page CSS classes are `hl-*`. Opener `--gp-pos` 50% 100% (`games.json` `artPos`). The page loads `site/embed.js` and `site/lazy-video.js`, no page JS.

## Figures
- FIG. 01 `hl-beam` ("The rule"): light has weight, a beam moves whatever stands in it. The three panels are alternatives, so no step numerals: its red is one kind, a 9 px square before each panel title (`.hl-panel b::before`; the pictograms stay red-free, the rider head is cream). Under 900 px each panel is a row (picture left, text right), not a column.
- FIG. 02 `hl-lamps` ("Lamps"): a two-row time chart, two kinds of lamp on two clocks. Its one red mark is the E press numeral (`.hl-e`); its tick (`.hl-bar-sw::before`) is `--gp-label` grey. The last label of each bar ("off") is right-aligned to the bar's end. The lamps clip sits under Lamps (owner, round 5, `hl-r6-handoff.md`: "Stays under Lamps"). Verdict on the figures, same round: "Right as they are".
- FIG. 03 `hl-pick` ("The clues"): a base-and-stack choice (`gp-dia-flow` + `gp-dia-stack`, header `li.hl-pick`), one red arrow from the base into the stack, as Conclusus FIG. 07. The base card's content is centred (the pictogram's shared top margin is zeroed). The page-only look hangs on one modifier class on the figure, `figure.gp-dia.hl-choice`; no `:has()`.
- Figures are numbered FIG. 01-03 in page order (an earlier round numbered the time chart first; the round-5 revert restored this list).

## Opener picture
- From 900 px up the picture is drawn at its own size (`object-fit: none`) and anchored by its edges, because its subject sits in the fades. It masks out its own left edge when that edge falls inside the picture box: third mask layer `--gp-edge` (520/650 px; the pixel anchors stay).
- The man in red cannot clear the lead from 900 to 1099 px, so `--gp-edge` narrows to 362/404 px there and hides him whole. The band is a container query on the opener (`.gp-head` is a container in this sheet): `@container (width < 990px)`, which holds below a 1100 px viewport (the opener's content box is 989 px at 1099, 990 at 1100), so it flips between those two widths as the old media query did.
- Literals kept on purpose: display numerals in rem (2.25rem, 1.875rem); `.hl-itch` tracking 0.16em mirrors `.embed-play`; `--hl-card` 15rem (no shared card-width token).
- Share card: `media/heavylight/og.jpg`, 1200x630, the top of the page at 1200 wide. Re-shoot when the opener changes: `py -3 tools/snap.py capture gpr-og --only page-heavylight-desktop --desktop-width 1200`, then `ffmpeg -y -i snapshots/gpr-og/page-heavylight-desktop.png -vf crop=1200:630:0:0 -q:v 3 media/heavylight/og.jpg`.

## No stage, never one
- HeavyLight has no stage and loads no `play.js` (removed 2026-12-04). Its canvas room with an invented rider was "trying to copy the games artstyle but failing at it" (owner, 2026-12-04: "you need to remove all thos edumb images we have on heavylight, that wer emade by you, they arent form the agme they look very stupid"). Never bring a toy back unless the owner asks.
- The own-style line-work pictograms stay (owner, same day: "i wanted to remvoe the fake game images, that wer enot taken from the game, not the ones in our ownn ardstyle").
- No forced step numbers on FIG. 03's alternatives (Leave, Fight, Contract); its label sits at least 2.5rem from the frame top.

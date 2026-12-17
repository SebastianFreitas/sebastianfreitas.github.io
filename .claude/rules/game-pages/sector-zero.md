---
paths:
  - "tools/gp/sector-zero.body.html"
  - "css/game-pages-sector-zero.css"
---

# Sector Zero record

Shared rules: `.claude/rules/game-pages.md`. Per-page CSS classes are `sz-*`. Opener `--gp-pos` 34% 0% (`games.json` `artPos`). The page loads `site/lazy-video.js` only: no stage, no toy JS (the old Sector Zero toy and `sector-zero*.js` are gone).

## Figures (numbered in page order)
- FIG. 01 "Taking the room back": the Edit loop (`gp-dia`), one under rail (`gp-dia-under`, `gp-dia-from-4`, `gp-dia-to-1`) and an outcome stack after the `ol` (`ul.gp-dia-stack`, owner's design, 2026-11-21), the stack's cards small pictogram + 2 to 6 words. The back rail may start at the stack (`gp-dia-from-4`). Register's span runs to 12 words because the owner's wording needs it.
- FIG. 02 "How Brian ends up in the room" (`sz-setting`): the setting in three beats (Obscura Dynamics, RealityTXT, four recruits; the "Sector Zero stops answering" beat was cut, owner 12-17), the 7 px red square before each label is its one red.
- FIG. 03 "One tape through a storm" (`sz-storm2`, `sz-st-*`): one wide scene (`svg.sz-st-scene`) of the game's cassette (`#sz-tape` in `svg.sz-st-defs`) drawn five times along its float path through the room in the storm; the path loops back so tape 5 (side B) sits on its starting spot over tape 1. Copy 4 is the dashed, light grey one (#c4c4c4) in the black band at the right (`.sz-st-dash`). Under 900 the scene hides and the strip becomes stacked rows, each `li` a room crop (`svg.sz-st-row`) with its tape and words.
- FIG. 04 "The room, drawn from the game's level" (`.sz-room-plan`): flat top-down plan from the level's actors, no tags or dimensions; objects filled `--sz-fill` (#1f1e19) with cream edges (worktops `--sz-top` #3b3830); red zone numerals 1, 2, 3 with START / REACH / DEEP on each zone's floor (`.sz-n text`), the figure's one red; metre (0-1-2 M) and feet (0-3-6 FT) scale bars on the zone 1 bottom wall (`.sz-b`). No key list. Drawn twice on purpose: `svg.sz-land` (desktop) and `svg.sz-port` (phone, under 900, the shapes in a rotated group); both carry every shape, because shapes in a `<defs>` drawn through `<use>` lost every class rule and rendered black (phase 6, 2026-12-05). An edit to one shape is made in both.
- Figure bodies: the page classes `sz-room`, `sz-shell`, `sz-rec` sit on `div.gp-figure-body`, as on the other pages.
- FIG. 05 "A real shell": four commands any shell has and three that are the game, as `sz-shell-card` cards. Its one red mark is the square before the game card's head (`.sz-shell-game .sz-shell-head::before`).
- FIG. 06 "Each area hides tools that cut the typing" (`sz-friction`, `sz-fr-*`): three columns for areas 1/2/3, two tools each so the player has options (ID logger, macro key; tagger, edit torch; pocket terminal, pointer; tool names are ours; owner 12-17: no "Brian, standing") over a TYPING bar that shrinks to none. Its red: the area numerals `.sz-fr-n`, the room plan's zone look.
- FIG. 07 "Brian is an object": Brian's record as one full-width annotated file listing (`sz-rec-*`): a title bar (path left, "Save the file · Brian changes" stamp right), then seven numbered lines, each its own grid (line no. | key: value | leader | effect) so a line and its effect never misalign. ID, Name, Sex are dim and compact; Weight, Height, Age, Password are banded with a dim dotted cream leader and small cream chevron (`.sz-rec-go`) to the icon and effect (owner 12-17: "2 much red", so no red leaders). Its one red is a 5 px square before the stamp (`.sz-rec-bar > b::before`); under 600 px the effect drops under its line with a dotted cream down-right leader (`.sz-rec-fx::before/::after`).
- Each figure carries one category of red where reading starts. FIG. 01: the shared red step numerals `.gp-dia-n` (`css/game-pages.css`). FIG. 03: its numerals 1-5 (`.sz-st-scene .sz-st-num`; on rows under 900, `.sz-st-strip > li::before`, `--gp-num-sm`).

## Owner rules
- Owner, 2026-12-05: no built / next / status / roadmap content on this page (the old FIG. 06 "The plan" and "Where it stands" were removed). "The dark" is a lead paragraph only. Owner 2026-12-17: no "What it taught me" section on this page.
- Owner, 2026-12-01 (logged `9fde7082`): no forced numbers, use red to guide the eye.
- Owner 2026-12-17: dimensions removed, metric + feet scale, red zone numerals; no tags or labels on the room plan (TERMINAL tags and EXIT DOOR dropped: "forget taging stuff"), no key list.
- The phone switcher chips must not cover a figure's right edge (16 px was too tight).
- Copy facts stay as the game has them; the build is "Not public yet" (`games.json` meta).
- Share card `media/sector-zero/og.jpg`: 1200 x 630 crop of the top of the page at 1200 wide (`snap.py ... --desktop-width 1200`); gpbuild adds the `og:image` tags.

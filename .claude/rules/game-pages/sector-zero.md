---
paths:
  - "tools/gp/sector-zero.body.html"
  - "css/game-pages-sector-zero.css"
---

# Sector Zero record

Shared rules: `.claude/rules/game-pages.md`. Per-page CSS classes are `sz-*`. Opener `--gp-pos` 34% 0% (`games.json` `artPos`). The page loads `site/lazy-video.js` only: no stage, no toy JS (the old Sector Zero toy and `sector-zero*.js` are gone).

## Figures (numbered in page order)
- FIG. 01 "Taking the room back": the Edit loop (`gp-dia`), one under rail (`gp-dia-under`, `gp-dia-from-4`, `gp-dia-to-1`) and an outcome stack after the `ol` (`ul.gp-dia-stack`, owner's design, 2026-11-21), the stack's cards small pictogram + 2 to 6 words. The back rail may start at the stack (`gp-dia-from-4`). Register's span runs to 12 words because the owner's wording needs it.
- FIG. 02 "The storm": thunder rolls and every loose object answers.
- FIG. 03 "One room, on purpose": the room measured from the game's level, in metres; `.sz-room-plan` SVG, the numerals 1, 2, 3 are all red (`.sz-n text`), the figure's one category of red; on the phone the dimension labels (`.sz-k`) carry an 18-unit plate knockout. Owner, 2026-12-04: "the top down room can be lef thow i is" (kept). Drawn twice on purpose (`svg.sz-land`, and `svg.sz-port` under 600): shapes in a `<defs>` drawn through `<use>` lost every class rule and rendered black (phase 6, 2026-12-05), so both copies stay; an edit to one shape is made in both.
- Figure bodies: the page classes `sz-room`, `sz-shell`, `sz-rec` sit on `div.gp-figure-body`, as on the other pages. The room tags (`.sz-room-tag`, 11 px under 900) measured inside the plan at 390.
- FIG. 04 "A real shell": four commands any shell has and three that are the game, as `sz-shell-card` cards. Its one red mark is the square before the game card's head (`.sz-shell-game .sz-shell-head::before`).
- FIG. 05 "Brian is an object": Brian's record as a file (`sz-rec-*`); its red is one kind: every effect arrow (`.sz-rec-fx`), on the phone every `small::before` square.
- Each figure carries one category of red where reading starts. FIG. 01 and 02: the shared red step numerals `.gp-dia-n` (`css/game-pages.css`), not in the page sheet.

## Owner rules
- Owner, 2026-12-05: no built / next / status / roadmap content on this page (the old FIG. 06 "The plan" and "Where it stands" were removed). "The dark" is a lead paragraph only.
- Owner, 2026-12-01 (logged `9fde7082`): no forced numbers, use red to guide the eye.
- FIG. 03's top-down room (`.sz-room-plan`) stays as it is (owner, 2026-12-04: "the top down room can be lef thow i is").
- The phone switcher chips must not cover a figure's right edge (16 px was too tight).
- Copy facts stay as the game has them; the build is "Not public yet" (`games.json` meta).
- Share card `media/sector-zero/og.jpg`: 1200 x 630 crop of the top of the page at 1200 wide (`snap.py ... --desktop-width 1200`); gpbuild adds the `og:image` tags.

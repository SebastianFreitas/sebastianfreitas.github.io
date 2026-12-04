---
paths:
  - "projects/*.html"
  - "css/game-pages.css"
  - "css/play.css"
---

# Game pages: shared art style

The four game pages (`projects/*.html`) look like the homepage Games rows,
"my game boxes": black plate, mono label line, condensed title, cream lead,
grey detail, mono facts strip, picture fading into the plate. "A tiny bit of
red, breathing room", "professional". No copy rewrite; the toy is untouched.
All styling is `css/game-pages.css` (linked after `play.css`, `?v=311`), body
classes `page-game page-case`. Every rule starts with
G = `.page-game.page-case:not(.page-404) main.case`, to beat style.css's
(0,4,1) rules (`.case > p:first-of-type`, the 18vh padding-top, `nth-of-type`
widths, the under-900 px `margin-block`). Tokens are set on G.

## Components (class names are fixed)

- Opener `header.gp-head`, direct child of main right after `a.back`: plate
  `::before`, sheared clip-path, 1 px catch-light `::after`.
  - `img.gp-art` (alt="", the row's picture), right side 58%, masked into the plate.
    The box is much taller than the picture is wide (715 x 620 at 1920 for a
    1600 x 676 picture), so `cover` shows only the middle half: frame the
    subject per page with `style="--gp-pos:<x%> <y%>"` on the img (Conclusus
    `85% 50%`; start from the row's `--wk-pos` in `css/style.css`). Aim the
    subject at the fully opaque part, the right 45% of the picture box.
  - `div.gp-det`: `<i></i><span>OBJ_0003</span><s></s><span>Shipped, playable</span>`
  - `h1`, `p.gp-lead` (the old first paragraph, moved in unchanged).
  - `dl.gp-meta`: `<div><dt>Genre</dt><dd>..</dd></div>` x4: Genre, Engine, Language, Role.
- Sections stay flat children of main: `h2` (auto counter `01`, `02`, with a
  hair rule above), `p` (one measure), `h2 + p` (lead),
  `p.caption`.
- Media: `.clip`, `.embed` (`.embed-shell`, `.embed-play`: plate rect, cream label).
- End `nav.case-nav`: left `a.gp-up` = `<span class="go go-back">` + "Back to
  Work" (same href and data attributes as the top `.back`); right
  `a.next.gp-next` (keeps `rel="next"`, `data-banner`, `data-wear`) =
  `<small>Next game</small><b>HeavyLight</b><span class="go">`.
- Switcher `nav.gp-switch`: fixed at the right edge, vertically centred, lists all four games (`a.gp-sw-item` = `span.gp-sw-bn` (`data-banner="tab"`, `<i>` code, `<b>` title) + `.go`; the current game is `span.gp-sw-item.gp-sw-here[aria-current=page]`: no plate, no arrow, cream text with a cream rule, the others rest grey). Each of the other three is a damaged cream banner drawn by `js/site/banner.js` (`data-banner="tab"`, own `data-banner-seed`, a `data-title` torn outline, tilt baked into the mask by `data-banner-tilt`: SZ -3, VS +2, HL -1.5, CN +1 deg; no CSS rotate of the plate; text level at rest, turned by the same angle only on hover or focus, halved on phones) with ink text, staggered, shown only on hover or focus (owner 2026-12-01: no banner unless mouse over; at rest cream text, no plate); the `.go` sits outside it, cream at rest and red on hover or focus. From 1500 px banners show the title; under that 2.75rem code chips (2.25rem on phones) whose title shows on hover or focus. No panel and no label.
- Markup: a sibling right after `</main>`, static, same on all four pages in site order (SZ, VS, HL, CN), the current one a span; never inside `main` (toys read `main.children`).
- CSS is the "switcher" block at the end of `css/game-pages.css`, scoped `.page-game .gp-switch` (not under G); no red but the `.go` on hover, no idle animation.
- Slots (CSS only, markup in comment blocks in the css):
  - `figure.gp-figure` > `div.gp-figure-body` + `figcaption.gp-cap` (`<b>FIG. 01</b>`)
  - `figure.gp-stage` > `.gp-stage-head` (`.gp-stage-label` = `<i></i>` + one how-to line; `.gp-stage-status`), `.gp-stage-box` > `canvas`, then the caption. Copy the markup from the comment block above the stage rules in `css/game-pages.css`. Hidden under 900 px, unless the toy registers its own `minW` (none does now). `Play.stage(figureEl, name)` runs it (`js/pages/play.js`).
  - `dl.gp-facts` > `div` > `dt`, `dd`
  - `div.gp-nums` > `div` > `b`, `span`
- Section lead (`h2 + p`) and body share `--measure` (36rem, 576 px): one right edge.
  Only the opener's `p.gp-lead` is narrower (30rem), because it sits beside the picture.
- A `p` right after `header.gp-head` gets `--gp-4` above it from the sheet; no inline style.
- `p.caption` has `--gp-4` under it. Every `main > .clip` has a 1 px `--line` outline (inset).
- `.clip.gp-narrow`: 4:3 or taller media, capped at 50rem. No inline `max-width`.
- Under 900 px `dl.gp-meta` is a four-row table (label column 6.5rem, no dividers).
- Pages carry no `<style>` block. A rule only one page needs goes in the sheet's "per page" part,
  keyed `G[data-redlines="case-<page>"]`.

## Spacing scale

`--gp-1`..`--gp-6` = .5, 1, 1.5, 2.5, 4, 7rem. `--gp-pad` = `--gutter` under 1200 px, and 2.5rem (`--gp-4`) from 1200 px, where G's own `@media (min-width: 1200px)` pads the column the same 2.5rem. Measure `--measure:36rem`.
G padding-top = `calc(clamp(2rem,6vh,4rem) + 1.2rem)` at every width.

## Type roles

- label: `500 12px/1 var(--type-mono)`, .2em, uppercase, `--gp-label` (#8f8878)
- title: `--type-head` 700 uppercase cream; h1 `clamp(3.2rem,6vw,5.75rem)`/.9, h2 `clamp(2rem,3.2vw,2.75rem)`/1
- lead: `--type-read` 500 1.25rem/1.4 `--gp-lead` (#f1ecd8)
- body: 1.0625rem/1.65 `--gp-body` (#bdb59e)
- caption: mono 400 .72rem/1.6 `--gp-label`

## Red

Red in diagrams is only step numerals in VoidScape FIG. 01's style (`.gp-dia-n`, `var(--type-red)`; owner 2026-11-23). Owner, 2026-12-01: "if you look at one of the graphics on voidscape i believe we use a tiny bit of red, i kinda wish they all looked as good as that one", so any game-page diagram may use them to mark steps and branches. Only VoidScape FIG. 01 uses the `.gp-dia-hub` row (node, labelled lane, node, labelled lane, node): copy that markup for a chain. VoidScape FIG. 02-04 are per-page pictures with their own red: FIG. 02's red head numerals are modifier counts (1, 3, 5), not steps; FIG. 03's item-level tick (`.vs-tick`, a 3 px line from the ITEM LEVEL label down through the gun bar's end) is red; FIG. 04 has one red 9 px square before the card's `BOON OFFER` label (`.vs-cl::before`, the size of `.gp-det i`); the `.go` arrows in both are cream. Each figure carries one red detail, placed where reading starts, never where it ends (owner, 2026-12-04: "eveyr graph should have a tiny red detail to convey where they user shuld look first"). HeavyLight FIG. 03 is a base-and-stack choice (`gp-dia-flow` + `gp-dia-stack`, header `li.hl-pick`) with one red arrow from the base into the stack, as Conclusus FIG. 07; FIG. 02 is a two-row time chart (`hl-lamps`) whose one red mark is the E press. They stay the only red in a figure; pictograms stay red-free.

Conclusus (owner 2026-12-01, "i kinda wish they all looked as good as that one"): every `gp-dia-flow` step number is a red head numeral cut into the card's top line, as the hub's, FIG. 06's first-level cells are red, FIG. 02's jump timings are red numerals, and FIG. 07's arrow from the base into its stack is red, its fan line stays hairline (per-page CSS; the red fan was "2 much red").

Only `.gp-det i`, `.embed-play::after`, `.gp-stage-label i` (the stage's 9 px
square, like `.embed-play::after`), the `.go` arrows (in the end nav and
as every diagram arrow), always
`var(--type-red)` (the switcher's `.go` is cream and turns red on hover). Nowhere else. Inside a stage canvas, red appears only
where the game's own sprites carry it.

## Do and don't

- Do not wrap sections; toys read `main.children`.
- Never add a second `.back` (tests use `.back`); the end link is `a.gp-up`.
- Never rename an `h2` text a toy looks up, nor `.embed-shell`.
- No brush, ink or splats; no always-on cream paper; nothing animated at idle.
- One measure for body text; no ragged widths.
- The column box is unchanged: `js/pages/play.js` reads it.

## Converting a page

1. Body gets `page-game` beside `page-case`; link `css/game-pages.css?v=311` after `play.css`.
2. Build the opener from the row facts in `index.html` (`.obj-det`, `.props`):
   OBJ id, status, genre, engine, language, role, the row's picture as `gp-art`
   with its `--gp-pos` (check the subject is in frame at 1920 and at 390).
3. Move the first paragraph into `p.gp-lead` unchanged (links and spans kept); delete `.case-sub`.
4. Replace the end links with `nav.case-nav` (`a.gp-up`, `a.next.gp-next`).
5. Then add slots where the page has content for them.

## Shoot and verify

In Git Bash prefix ffshot with `MSYS_NO_PATHCONV=1`.

- `py -3 tools/toyshot.py <page>` for each of the four (exit 0).
- `py -3 tools/ffshot.py --path /projects/conclusus.html --size 1920x1080 --out <png>`; `--scroll` for mid and end (see `--help`); a 390-wide Playwright shot.
- `py -3 tools/nav-flows.test.py --list`, then the case-page flows.
- `py -3 tools/snap.py capture <name>` then `compare gp-base <name>`: every scene that is not `page-*` must be `same`.
- `ffshot.py` (Firefox) cannot go under 500 px wide: the 390 shot is always Playwright.

## Added by s1-build-c (fold into the sections above when this file is copied into `.claude/rules/`)

- **Opener picture, bottom fade:** `.gp-art` has two mask layers (in from the left, out at the
  bottom 8% to 30%), so the facts strip always sits on clean plate. Keep the subject above the
  bottom 30% of the picture box.
- **Opener under 900 px:** the picture is never behind the text. It is a full-bleed band across
  the top of the plate (`position: static; order: -1`, height `clamp(140px, 42vw, 280px)`, same
  mask), then the label line, title, lead and facts. The band is close to the picture's own
  2.37:1 shape, so almost the whole picture shows and `--gp-pos` barely moves it: a subject in
  the left 30% of the picture fades out on phones. The opener has no min-height there.
- **Opener picture at its own size:** a picture whose subject sits in the fades can be drawn at
  its own size (`object-fit: none`) and anchored by its edges, from 900 px up, in the per-page
  part (HeavyLight). It must then mask out its own left edge when that edge falls inside the
  picture box: third mask layer `--gp-edge`.
- **Subject that cannot clear the lead:** hide it whole by narrowing `--gp-edge` for that width
  range (HeavyLight: the man in red, 900 to 1099 px).
- **After converting an opener:** run the toy check at y 0 (`toyshot.py <page> --y 0`).
- **Play plate:** `.embed-play` is a flex row; the red square is `::after` with `order: -1`, in
  flow, so square and label are centred as one group for any game name. Do not position the
  square absolutely again.
- **End nav:** `.gp-next b` takes `color: inherit` on hover and focus (the link turns ink on the
  cream hover paper; a fixed cream title vanished). Any new text inside `.gp-up` or `.gp-next`
  with its own colour needs the same hover rule. The nav has `--gp-5` of room under it.
- **Red:** `.gp-det i`, `.embed-play::after`, `.go` (the switcher's only on hover), plus diagram step numerals (`.gp-dia-n`).

## Diagrams (`gp-dia`)

- VoidScape's FIG. 01 is a hub figure (`.gp-dia-hub`): the hub in the centre, a run each side, four lanes drawn as hairline connectors; it stacks below 1200 px. Its step numerals 0-4 are `var(--type-red)` (owner's choice, 2026-11-23), the only red in that figure; other figures may copy that numeral and label style.
- VoidScape FIG. 02-04 are pictures of their point, not hub rows (owner's find-faults brief, 2026-12-04; verdict the same day: "All pass"): `vs-board` (three mission monitors, each a count legend cut into its top line, the modifier list and PAYS meters, one arrow under them: a full-width hairline ending in the small triangle head of FIG. 01's hub lanes, not a `.go`, the one diagram arrow outside the `.go` rule besides those lanes, passed with the picture), `vs-dmg` (one damage bar: gun segments ended by the red item-level tick, an open run of boon blocks, kept / lost brackets) and `vs-offer` (the offer card, as tall as its three lanes from 1200 px so each leaves its right edge, with ACCEPT, DENY and REROLL lanes to three outcomes). Their CSS is the `VoidScape per page` block in `css/game-pages.css`, `vs-*` classes. A per-page body that lays itself out resets the shared `.gp-dia-body` grid `gap` itself. Two prices stay off the page (owner, 2026-12-04): FIG. 04 names no reroll price ("Stay silent"; the game shows one and never takes it) and FIG. 01 gives the special run no number ("No number").

- As many figures per page as help (owner, 2026-12-01: "the more diagrams the better imo, if it means less tetx easier to udnerstdn stuff it sjsut better"). Draw one wherever it explains something more plainly than text: a rule, a loop, a decision or a layout. Then cut the text it replaces. Never a bare strip of named mechanic boxes (the HeavyLight ladder was rejected, 2026-12-01). Each `figure.gp-dia` or `figure.gp-figure` is a flat child of `main`, right after the section lead it explains. Copy loop markup from `projects/voidscape.html` (FIG. 01). Conclusus FIG. 01 (The brief) is a no-rail mechanics figure: key, lit platforms, pins, shadow, silhouettes (owner approved 2026-12-01). Its five cards are parts of a level, not steps, so `figure.cc-parts` draws no arrows between them and sets a 1rem card gap (per-page CSS, on `figure.cc-parts div.gp-dia-body` to outrank the five-step `:has()` rule).
- No fake game image on a game page: nothing drawn to look like the game's own art (its tiles, sprites, rooms) that was not taken from the game. Owner, 2026-12-04, on HeavyLight's pixel-room stage: "you need to remove all thos edumb images we have on heavylight, that wer emade by you, they arent form the agme they look very stupid", "trying to copy the games artstyle but failing at it". The line-work pictograms in the site's own style stay, on HeavyLight as on the other three (owner, same day, after they were removed by mistake: "i wanted to remvoe the fake game images, that wer enot taken from the game, not the ones in our ownn ardstyle"). A picture is either real game media or plainly ours.
- Two states that alternate are a two-node hub loop, never steps 2 and 3 of a flow: Conclusus FIG. 05 (`figure.cc-beat`) is Green, one lane each way ("After 1.2 s"), Silver, in VoidScape FIG. 01's markup. Below 1200 px its two lanes sit side by side, so arrow 1 lands on Silver and arrow 2 on Green (stacked one over the other, the heads met in the middle).
- A step may branch into a small outcome stack (owner's design, 2026-11-21; Sector Zero FIG. 01, Edit): `ul.gp-dia-stack` after the `ol`, in the last column, of 3 to 5 cards (small pictogram + 2 to 6 words, optional `<em>` second line). The back rail may start at the stack (`gp-dia-from-4`). Phones: the stack sits under the steps, arrow down, no fan.
- A flow of 5 or more steps (Conclusus FIG. 01) gets a tighter gap and card padding from the sheet (`:has(li:nth-child(5))`), and a 1.125rem title from 900 to 1199 px, so a one-word title such as SILHOUETTES fits its card; no page CSS.
- 3 to 5 steps (6 at most). `<b>` is one or two words; `<span>` is short, about 8 words (12 when the owner's wording needs it, as Sector Zero's Register). The sheet numbers the steps, never type them.
- Rails (`gp-dia-rail`, placed by `gp-dia-from-N` and `gp-dia-to-N`) run back, from a later step to an earlier one: Sector Zero uses one under rail (`gp-dia-under`, `gp-dia-from-4`, `gp-dia-to-1`). A label is 2 to 4 plain words; never cryptic fragments.
- Pictograms: inline SVG, 48 x 48 viewBox, line-work only, inherit the cream 1.5 stroke; `.gp-dia-dim` for secondary lines, `.gp-dia-solid` for one small filled mark; no red, no text. All other diagram text is HTML.
- Caption: `figcaption.gp-cap`, starts `<b>FIG. 0N</b>`. No page CSS, no inline style.
- Phones (under 900 px): the steps stack, pictogram left, arrows down; rails become left and right brackets with the label turned along them, the arrow lying along the bracket's top arm into the earlier step.
- Arrows: every arrow in a diagram is the site's one arrow, `.go` (22x13, same clip-path), drawn by one shared rule in the sheet and turned only by transforms; cream like `.go-here`. A rail's hairline meets the arrow's shaft centred, tip on the step. Never a new arrow shape, size or colour.
- Rail arrows are built on whole pixels, never as a rotated clip-path (that painted soft, two-toned heads): a 5x12 box shaft plus a 13x10 border-triangle head, coloured through `--gp-arrow`.

## Stage toys (`gp-stage`)

- A toy is a small thing to play with, built on the game's one mechanic, not a playable level (owner, 2026-11-15), on an inline stage, a flat child of `main`, placed right after the section lead whose text it shows (the owner: "make them part of the text not just on the right side").
- How to play reads in one glance: the label starts "Play:" and names the one action in about 8 words or fewer; the status slot shows the run's numbers when the toy has a run, else stays empty (Conclusus); a cream marker points at the first target until the player's first success.
- CPU: nothing animates at idle. Full frame rate only while something moves; discrete beats (a colour flip, a two-frame idle) ride the 250 ms at-rest tick. Judge a click against what the stage last painted, so the tick never makes a click unfair.
- The toy keeps its page's `window.Play<Page>.report()` test hook; `tools/toyshot.py`, `tools/nav-flows.test.py` and `tools/snap.py` change in the same commit as any change to its beats.
- A stage handler (`move`, `press`) that returns `false` changed nothing: `Play.stage` skips the wake and the paint, and any other return paints one frame. `conclusus.js` returns `false` on a no-change move.
- Game-page toys and reading give no XP; `Play.award` stays a no-op. Owner, 2026-11-16, asked "Should game-page toys and reading give XP again?": "Bridge only". `cc-read-xp` passes while expecting no XP on game pages.
- One stage per page at most; the page keeps no page-strip toy once it has a stage.
- HeavyLight has no stage and loads no `play.js` (removed 2026-12-04; its canvas room with an invented rider was the owner's "trying to copy the games artstyle but failing at it"). `js/pages/heavylight.js` is in the archive pile. Never bring a toy back there unless the owner asks.
- VoidScape has two stages (bench, map), the owner's call, which wins over that rule. Owner, 2026-11-15 (TRACK EVENT 26): "voidscape is suposed to have a weapon crafting thingy a map generator thingy and be able to shoot to feels the bullets and the mechanics".

## Copy

- A section is a lead (`h2 + p`) plus at most one short paragraph.
- Lead with the design: the loop, the one rule, the player's decision. Numbers only where they are the design.
- A caption says what the clip shows, in one sentence.
- Target about half the pre-step-2 word count (Conclusus: 1285 to 642).
- Never rename an h2 a toy looks up.

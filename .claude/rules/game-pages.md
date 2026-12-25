---
paths:
  - "projects/*.html"
  - "css/game-pages.css"
  - "css/game-pages-*.css"
  - "tools/gp/*"
  - "tools/gpbuild.py"
  - "js/pages/play.js"
  - "js/pages/game-page.js"
---

# Game pages: the shared part

Per-page facts (figures, red details, kept-off copy, `--gp-pos`, stage) live in `.claude/rules/game-pages/<slug>.md`. Read the shared part and that record.

The four pages look like the homepage Games rows, "my game boxes": black plate, mono label line, condensed title, cream lead, grey detail, mono facts strip, picture fading into the plate. "A tiny bit of red, breathing room", "professional". Body classes `page-game page-case`. Every rule starts with G = `.page-game.page-case:not(.page-404) main.case` to beat style.css's (0,4,1) rules; tokens are set on G.

## Generator

- `projects/*.html` are generator output. Edit `tools/gp/games.json`, `tools/gp/page.html` or `tools/gp/<slug>.body.html`, then `py -3 tools/gpbuild.py`; commit sources and output together. Never edit a page by hand.
- Opener, end nav and switcher are built from `games.json`; their markup is in `tools/gp/page.html`, never copied by hand. The opener picture and its `--gp-pos` come from `games.json` (`artPos`).
- `?v=` numbers are never typed or bumped: `try.py --commit` runs `bump.py` on the landed tree. No `<style>` in a page; inline `style` only `--gp-pos` and the two embed backgrounds.
- Pages are flat: sections are direct children of `main` (toys read `main.children`), one `.back` (tests use it; the end link is `a.gp-up`), the switcher is a sibling right after `</main>`. Never rename an `h2` a toy looks up, nor `.embed-shell`. The column box is unchanged: `js/pages/play.js` reads it.

## Components (class names are fixed)

- Opener `header.gp-head`: plate `::before`, sheared clip-path, `img.gp-art` (right 58%, masked in from the left and out at the bottom 8% to 30%; keep the subject above the bottom 30% and in the opaque right 45%), `div.gp-det` (OBJ id, status), `h1`, `p.gp-lead`, `dl.gp-meta` (Genre, Engine, Language, Role). Under 900 px the picture is a full-bleed band at the top (`clamp(140px,42vw,280px)`), so a subject in the left 30% fades out; `dl.gp-meta` is a four-row table.
- Picture drawn at its own size (`object-fit: none`) or hidden by narrowing `--gp-edge`: per-page CSS, named in the page record.
- Sections: `h2` (auto counter `01`, `02`, hair rule above), `p` (one measure), `h2 + p` lead, `p.caption`. Lead and body share `--gp-measure`; only `p.gp-lead` is narrower (30rem, beside the picture). A section is a lead plus at most one short paragraph.
- Play row: `.gp-get .caption` (the line under the button) is 0.75rem at every width.
- Code figures (`.hl-code`, `.vs-code`, `.cc-code`): the shared sheet hangs a wrapped line 2ch right of its indent from `--i`, which `gpbuild.py` writes on each line span; page sheets set no `padding-left` or `text-indent` on those spans (a new class sets its `--gp-code-x`). The wrappers are `div.*-pre > div.gp-lines`; `<pre>` and `<code>` are never used on a game page (owner's screenshots 2026-12-23 and 12-24).
- Media: `.clip` (1 px `--line` outline; `.clip.gp-narrow` for 4:3 or taller, capped 50rem), `.embed` (`.embed-shell`, `.embed-play`: flex row, the red square is `::after` with `order: -1`, never absolute).
- End `nav.case-nav`: `a.gp-up` ("Back to Work") and `a.next.gp-next` (`rel="next"`). `.gp-next b` takes `color: inherit` on hover and focus; any new coloured text inside either needs the same rule. The hover paper covers only the words "Back to Work" and the title: the red `.go` arrow and the "Next game" `small` sit off it, with a dark gap between the label and the paper (owner 2026-12-10).
- Torn paper (owner's patch, 2026-12-24): the paper behind key words, the back link, the end links and the switcher comes from `js/site/torn.js`, 24 finished shapes dealt in page order. The top bar and footer links keep `js/site/banner.js` (`data-banner`), so both scripts stay on the page. Never redesign a shape, rewrite `torn.js`, or give a page its own banners. The ends are calmed in `mask()` (`calm`, `soft`: past 0.55 of the paper beside the words, as drawn and before `k` presses the ends in, an end's depth counts for 0.45), so no tongue, hook or slant sticks far out of a key word (owner 2026-12-24: "some are a bit extreme"); tune those two numbers, never the shapes. The key-word paper carries the top bar's pressed tab, inspired by it and not a copy (owner 2026-12-24, on a flat 22 px strip: "these dont look like the ones we have on the top abr buttons dude, it sjus tpure red"): 31 px tall at 17 and 20 px text (`--torn-y`; owner 2026-12-24: "a bit smaller? just a tiny bit", down from 34, then "Keep 31 px"; 36 px touches the neighbouring lines; 23 px in a `.caption`, whose lines are 21 px), `--torn-x` 0.66em of paper beside the word with the margins 0.14em under and 0.04em over it, the paper turned by the shape's own tilt (`paint()` caps it on long words) while the word stays level. Cream paper sits behind a link's words on hover or focus: wrap the words in `.torn` (`.back`, `a.gp-up`, `.gp-next b`, `.gp-sw-bn`). The `.go` arrow stays outside the paper on every link. Red paper sits behind key words: `<span class="key">` and nothing else in the sources (no data attributes, no per-page CSS). A `. , : ;` right after a key is printed on its paper: `gpbuild.py` moves the mark inside the span in the output, and it is never typed inside the span in a source (owner 2026-12-24, picking it over a gap after the paper). Every `p.gp-lead` and every classless body `<p>` carries one key word, the word that holds its point, three words at most (two keys only where the point is a pair); captions, figure labels and headings carry none (owner 2026-12-24: "we shouldnt have text without banners", then "Leave bare" for captions; Sector Zero's "Inserts" caption is the one kept exception). A new or reworded paragraph gets its key in the same change.
- Switcher `nav.gp-switch`, fixed at the right edge, all four games in site order, the current one `span.gp-sw-here[aria-current=page]`. The other three get torn cream paper from `js/site/torn.js` (`.gp-sw-bn.torn`), shown only on hover or focus (owner 2026-12-01: no banner unless mouse over). Block at the end of the sheet, scoped `.page-game .gp-switch`. No figure may sit under it on a phone.
- Slots: `figure.gp-figure`, `figure.gp-stage` (markup in the sheet's comment block).
- Per-page rules live in `css/game-pages-<slug>.css`, keyed `G[data-redlines="case-<slug>"]`; the shared sheet has none.

## Tokens and scale

- Spacing `--gp-1`..`--gp-6` = .5, 1, 1.5, 2.5, 4, 7rem. `--gp-pad` = `--gutter` under 1200 px, 2.5rem from 1200. G padding-top = `calc(clamp(2rem,6vh,4rem) + 1.2rem)`.
- Breakpoints 600, 900, 1200, 1500, written `(width < 900px)` / `(width >= 900px)`. Figures also use a container band at 1050 px (`@container (width < 1050px)`, the column is 1032 at a 1199 viewport) and HeavyLight one at 990.
- Type `--gp-fs-1..6` = 11, 12, 13, 15, 17, 20 px (in rem), but under 900 px `--gp-fs-1` is 12 px: 12 px is the floor on phones; tracking `--gp-tr-1..4` = 0.04, 0.1, 0.14, 0.2em. No other px size or tracking.
- Roles: label mono 500 `--gp-fs-2` .2em uppercase `--gp-label` (#8f8878); title `--type-head` 700 uppercase cream (h1 `clamp(3.2rem,6vw,5.75rem)`/.9, h2 `clamp(2rem,3.2vw,2.75rem)`/1); lead `--type-read` 500 1.25rem/1.4 `--gp-lead` (#f1ecd8); body 1.0625rem/1.65 `--gp-body` (#bdb59e); caption mono 400 `--gp-fs-2`/1.6 `--gp-label` (13 px `--gp-body` on HeavyLight).

## Red

Red is `var(--type-red)` and appears only in this list, one category of detail per figure (all items of that kind may be red, e.g. all step numerals), placed where reading starts, never where it ends (owner, 2026-12-04: "eveyr graph should have a tiny red detail to convey where they user shuld look first"; owner, 2026-12-05: "the whole only oen thing sis red i meant, one category of thigns, for exmapel all nnumebrds can be red thats cool, the goal is jsut to keep the viuals by adding a bit red on eveyr graph wich we did alreayd, and make it so that it helps the player slook into what matter sfirst yeah?"):
- `.gp-det i`, `.embed-play::after`, `.gp-stage-label i` (the 9 px squares); the `.go` arrows in the end nav, and the switcher's `.go` on hover or focus only.
- The torn paper behind key words in the text (`main.case .key`, shapes from `js/site/torn.js`; owner, 2026-12-24), and a link's paper while it is pressed.
- Diagram step numerals `.gp-dia-n` (VoidScape FIG. 02's style, owner 2026-11-23; owner 2026-12-01: "if you look at one of the graphics on voidscape i believe we use a tiny bit of red, i kinda wish they all looked as good as that one"). Never forced numbers on alternatives.
- One per-page kind of mark per figure (every item of that kind may be red), recorded in the page's file. Pictograms stay red-free. Inside a stage canvas, red only where the game's own sprites carry it.
- Every diagram arrow is the cream `.go`, or a hub lane's triangle head; never a new arrow shape, size or colour. Listed exception: a stack figure's first arrow (base into stack, `.gp-dia-stack::before`) is `var(--type-red)` as that figure's red category (Conclusus FIG. 12, HeavyLight FIG. 07); Sector Zero FIG. 07's push arrows (its file).

## Diagrams (`gp-dia`)

- Draw a figure wherever it explains more plainly than text, then cut the text it replaces (owner, 2026-12-01: "the more diagrams the better imo, if it means less tetx easier to udnerstdn stuff it sjsut better"). Never a bare strip of named mechanic boxes (the HeavyLight ladder was rejected, 2026-12-01). Each `figure.gp-dia` / `gp-figure` is a flat child of `main` right after the lead it explains; copy markup from `tools/gp/voidscape.body.html` (FIG. 02).
- Flow: 3 to 6 steps; 5 or more gets a tighter gap and a 1.125rem title from 900 to 1199 px from the sheet (`:has(li:nth-child(5))`). `<b>` one or two words, `<span>` about 8 words (12 when the owner's wording needs it). The sheet numbers the steps; never type them.
- Alternating states are a two-node hub loop (`gp-dia-hub`), never steps 2 and 3. A step may branch into `ul.gp-dia-stack` (3 to 5 cards, owner 2026-11-21). Rails (`gp-dia-rail`, `gp-dia-from-N`, `-to-N`) run back to an earlier step; label 2 to 4 plain words. Rail arrows are whole-pixel (5x12 shaft + 13x10 border triangle, `--gp-arrow`), never a rotated clip-path.
- Pictograms: inline SVG, 48 x 48, line-work, inherit the cream 1.5 stroke, `.gp-dia-dim`, one `.gp-dia-solid`; no text, `aria-hidden`.
- Caption `figcaption.gp-cap` starts `<b>FIG. 0N</b>`; each figure has an sr-only sentence; no page CSS or inline style for shared shapes.
- No fake game image: nothing drawn to look like the game's art that was not taken from it (owner, 2026-12-04: "you need to remove all thos edumb images we have on heavylight, that wer emade by you, they arent form the agme they look very stupid"; the own-style pictograms stay: "i wanted to remvoe the fake game images, that wer enot taken from the game, not the ones in our ownn ardstyle").
- Phones: steps stack, arrows down, rails become brackets.

## Stage toys (`gp-stage`)

- A toy is a small thing built on the game's one mechanic, not a playable level (owner, 2026-11-15), on an inline stage right after the lead it shows (owner: "make them part of the text not just on the right side"). One stage per page at most, except VoidScape's three (owner, 2026-11-15; the console added 2026-12-08); HeavyLight and Sector Zero have none.
- `js/pages/game-page.js` boots every `figure.gp-stage[data-toy]` with `Play.stage`. The stages show at 390 (no gate).
- Label starts "Play:" with the one action in about 8 words; the status slot shows run numbers or stays empty; a cream marker points at the first target until the first success.
- Touch: a mouse press acts on `pointerdown`; a touch shows the hover on `pointerdown` and acts on `pointerup` unless `pointercancel` came, so a scroll never fires it. A target under 44 px makes the stage's box taller, never the drawing smaller.
- Keyboard: each stage canvas has `tabindex="0"`; Enter or Space on the focused canvas presses the first point of the toy's `report().targets`, the same `press` path as a pointer.
- Nothing animates at idle; frames only while something moves, discrete beats on the 250 ms tick. A handler returning `false` changed nothing (no wake, no paint).
- Each toy keeps its `window.Play<Page>.report()` hook; `tools/toyshot.py`, `tools/nav-flows.test.py` and `tools/snap.py` change in the same commit as its beats.
- Toys and reading give no XP (owner, 2026-11-16, "Bridge only"); `cc-read-xp` expects none.

## Copy

Lead with the design: the loop, the one rule, the player's decision. Numbers only where they are the design. A caption says what the clip shows in one sentence.

## Verify

Commands and flags: `.claude/project/verify.md` (game pages) and `.claude/project/gp-spec.md`.

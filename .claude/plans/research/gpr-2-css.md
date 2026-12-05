# gpr-2: CSS research for the game-pages refactor

Scope: `css/game-pages.css` (906 lines, all read), `css/play.css` (40, all read), `css/style.css` (grep plus ranges 740-900; the topbar block 153-433 and the small-screens block 897-1000 were seen only in grep hits). I hit the context line, so style.css coverage is partial (see end). `css/beacon.css` (245 lines) is also loaded by all four pages and was NOT read.

## 0. Stylesheet load order (all four pages)

- Fonts via Google Fonts `<link>`, then `style.css?v=424`, `beacon.css?v=424`, `play.css?v=424`, `game-pages.css?v=424`.
- Exception: `heavylight.html` does NOT load `play.css` (lines 19-21 of the file; no toy). The other three do.
- No `<style>` block on any page (git grep count is 0). Viewport meta is the plain `width=device-width, initial-scale=1`.
- Page sizes: voidscape 247, heavylight 204, conclusus 258, sector-zero 488 lines.
- The rules file says `?v=311`; the pages say `?v=424`. The rules text is stale.

## 1. Section map of css/game-pages.css (906 lines)

"G" = `.page-game.page-case:not(.page-404) main.case` (a 53-character prefix repeated 546 times in the file; `data-redlines` appears 385 times).

| Lines | Block | Scope |
|---|---|---|
| 1-6 | header comment | n/a |
| 8-18 | G tokens (`--gp-1..6`, `--gp-label/body/lead/hair/plate`, `--measure`, `--gp-pad`), padding-top, counter-reset, 1200 px column pad | shared |
| 20-67 | Opener: `.gp-head`, `::before/::after` plate and catch-light, `.gp-art` (mask), `.gp-det`, `h1`, `.gp-lead`, `.gp-meta` dl; 899 px variant (art becomes top band, meta becomes a 4-row table) | shared, all four |
| 69-89 | Section type: `h2` (counter), `p`, `h2+p` lead, `p.caption` | shared |
| 91-116 | Media: `.clip`, `.embed`, `.embed-shell`, `.embed-play` (+`::after` red square), `.gp-download` | shared. `.gp-download` is used by voidscape only; `.gp-narrow` (line 95) by heavylight only. Both are shared-by-design slots. |
| 118-131 | HeavyLight `.gp-art` at its own pixel size (`object-fit:none; object-position:right -928px top -299px`, `--gp-edge`, 520/650 px and 362/404 px) | heavylight only |
| 132-151 | Conclusus FIG. 06 `.cc-tl` level grid | conclusus only |
| 152-187 | Conclusus FIG. 02 `.cc-jump`, `-key`, `-t` (numerals placed in % of an SVG) and its 899/559 px variants | conclusus only |
| 188-230 | Conclusus: `.gp-dia-flow > li::before` red head numerals, FIG. 07 stack arrow red, 900-1199 and 899 px variants, `.cc-tl` 899 px grid, `.cc-parts`, `.cc-beat` | conclusus only (the numeral rule is duplicated for sector-zero, see section 2) |
| 231-246 | HeavyLight FIG. 01 `.hl-beam`, `.hl-panel`, `.hl-svg` | heavylight only |
| 248-272 | HeavyLight `.gp-dia-n`, FIG. 02 `.hl-lamps`, `.hl-lamp`, `.hl-bar`, `.hl-blocks`, `.hl-labels`, `.hl-e`, `.hl-time` | heavylight only |
| 273-299 | HeavyLight FIG. 03 `:has(.hl-pick)` base-and-stack overrides (13 rules), `.hl-get`, `.hl-itch` | heavylight only |
| 301-330 | Sector Zero FIG. 01 `.gp-dia-widen` grid rows, `.sz-head`, `.sz-storm`, numeral rule, `.sz-plan`, `.sz-tag` | sector-zero only |
| 332-379 | Sector Zero FIG. 05 `.sz-rec*` worker record (48 lines, `nth-child` row placement 344-350 and 355-358) | sector-zero only |
| 381-397 | Sector Zero FIG. 04 `.sz-shell*` | sector-zero only |
| 399-449 | Sector Zero FIG. 03 `.sz-room*` (SVG plan, tags in %, 36 px and 26 px SVG text sizes under 600 px) | sector-zero only |
| 451-465 | End nav `.case-nav`, `.gp-next` | shared |
| 467-472 | `.gp-figure`, `.gp-figure-body`, `.gp-cap` | shared (used by heavylight 4, conclusus 4, sector-zero 6 lines) |
| 474-591 | Diagram engine `.gp-dia`, `.gp-dia-body`, `-flow`, `-ico`, `-rail` (+under/from/to), `-stack`, five-step `:has()`, 900-1199 and 899 px variants. Line 590 hides `.gp-stage` under 900. | shared |
| 593-638 | Hub diagram `.gp-dia-hub` (+ lanes, labels, ln, n) and 1199 px variant | shared engine, used by voidscape FIG. 01 and conclusus FIG. 05 (`cc-beat`) |
| 640-650 | VoidScape lane fixes (1199 px) | voidscape only |
| 651-696 | VoidScape FIG. 02 `.vs-board`, `.vs-mon*`, `.vs-f15..f70` (8 rules), `.vs-arrow` | voidscape only |
| 697-742 | VoidScape FIG. 03 `.vs-dmg`, `.vs-seg`, `.vs-blk`, `.vs-tick`, brackets | voidscape only |
| 743-780 | VoidScape FIG. 04 `.vs-offer`, `.vs-card`, `.vs-opt`, `.vs-lane`, `.vs-box` | voidscape only |
| 782-795 | `.gp-stage` (head, label, status, box 16:9, canvas) | shared; used by voidscape (6 lines) and conclusus (4) |
| 797-808 | `.gp-facts`, `.gp-nums` | DEAD: used by no page (git grep 0 in all four pages, and in js/tools) |
| 810-816 | body gradient, `footer.xp-foot` override, 1200 px | shared |
| 818-906 | Switcher `.gp-switch` (not under G; scoped `.page-game .gp-switch`), plus a HeavyLight phone variant (885-906) | shared; the HeavyLight phone variant is one page |

Per-page line totals (approx.): conclusus 132-230 = 99; heavylight 118-131 + 231-299 + 885-906 = ~105; sector-zero 301-449 = ~149; voidscape 640-780 = ~141. Total per-page about 494 of 906 lines (55%). Shared about 410 lines.

Dead or doubtful selectors:
- `.gp-facts` and `.gp-nums` (lines 797-808): unused. The `.gp-figure`/`.gp-cap` comment at 467 says "none used yet" but `.gp-figure` is now used by three pages.
- `.gp-dia-grid`: used (voidscape 2 lines). `.gp-dia-widen`: sector-zero only (not shared). `.gp-dia-under`: conclusus and sector-zero.
- `.gp-dia-from-3` and `.gp-dia-from-4` are used. `.gp-dia-to-1` is set (line 553) but there is no `-to-2..`; the `--b` default of 3 is the only other value. Not checked in the HTML.
- `.sz-room-plan .sz-port` hidden by default and shown under 600 px: a second SVG, a "hide, don't adapt" case.
- Not verified in the HTML (context cut): `.hl-e`, `.hl-time`, `.hl-bar-sw/bl`, `.vs-f39/f40/f51`, `.vs-f35` (the 8 meter-width rules; any unused ones are dead).

## 2. Repeats

### 2.1 Selector prefix (the largest single cost)
- G appears 546 times at 53 characters, about 29 KB of the file. With `@layer` or a scoping wrapper, or by dropping the `:not(.page-404)` guard (put `page-game` only on game pages and give the 404 page its own class), the prefix could be `.gp` or just `main.gp`. Note `:not(.page-404)` is there only because style.css has `.page-404 main.case` rules at 457-468; the game pages never carry `page-404`, so the guard is dead weight.
- The 385 `[data-redlines="case-<page>"]` prefixes are another ~20 characters each. Per-page rules could key on a body or main class (`.gp-vs`) instead, or on nesting. Nesting (`&`) is Baseline since 2023 and works in plain CSS with no build step, so this is a real option.

### 2.2 Figure frames
- `.gp-figure-body` (470), `.gp-dia-body` (488-492), `.vs-board/.vs-dmg/.vs-offer` (652, 698, 744) all repeat "plate background + 1px `--line` border + padding". The per-page figures re-set only the padding. Shared declaration: `background: var(--gp-plate); border: 1px solid var(--line); padding: var(--gp-4)`. One `.gp-box` token would cover 5 places.
- Per-figure padding: `var(--gp-4) var(--gp-3) var(--gp-3)` appears at 596, 652, 698, 768 and `var(--gp-3) var(--gp-2)` at 730, 744 (1199 px variants differ by hand).

### 2.3 Hairline cards (border: 1px solid var(--gp-hair))
23 occurrences of `solid var(--gp-hair)`, 33 uses of `var(--gp-hair)`. Same card on `.gp-dia-flow > li` (500), `.gp-dia-stack > li` (542), `.gp-dia-node` (598), `.sz-rec-fx > li` (354), `.sz-shell-card` (384), `.vs-screen` (657), `.vs-box` (762), `.hl-off` (263), `.vs-blk` (713). A `.gp-card` (hairline border + `--gp-1/2/3` padding) and `.gp-card--lit` (cream border: lines 190, 275, 318, 385, 599, 745) cover them. "Lit" (cream) border is written in 6 places, "dashed" in 3 (320, 714, 763).

### 2.4 Label rows (mono, uppercase, tracked)
- `font: 500 12px/1 var(--type-mono); letter-spacing: 0.2em; text-transform: uppercase; color: var(--gp-label)`: 20 occurrences of the font shorthand. Hits: 38, 77, 458, 664, 766, 802, 808, 313, 148 (0.1em), 264 (11px, 0.1em), 267, 746, 377, 424, 130.
- `font: 500 13px/1 var(--type-mono); letter-spacing: 0.14em; uppercase; cream or body`: lines 174, 279, 339, 523, 605, 660, 679, 702, 753 (9 copies). `letter-spacing: 0.14em` appears 14 times, `0.2em` 17 times.
- Sub-label `em`: `display:block; margin-top:6px; font-style:normal; font-size:12px; letter-spacing:0.1em; color: var(--gp-label)` at 282, 341, 607, 703, 755 (5 copies).
- Proposed: `.gp-label` (12px/0.2em/label), `.gp-label--lg` (13px/0.14em/body), `.gp-sub`.

### 2.5 Titles and body inside cards
- `font-family: var(--type-head); font-weight:700; font-size:1.5rem; line-height:1; letter-spacing:0.04em; text-transform:uppercase; color: var(--type-cream)`: 7 identical copies (242, 255, 278, 514, 600, 699, 764), plus h2/h1/`.gp-next b` variants.
- `font: 400 0.9375rem/1.45 var(--type-read); color: var(--gp-body)` (card text): 8 copies (243, 256, 515, 601, 700, 749, 765, 425), with 1.3 line-height variants at 360, 545.
- Proposed `.gp-card-t` and `.gp-card-x`.

### 2.6 Red marks
- Red 9 px square: `.gp-det i` (40), `.embed-play::after` (105), `.gp-stage-label > i` (789), `.vs-cl::before` (761). 7 px version: 371, 394. Same box, three sizes (9, 9, 7 px). One `.gp-mark` with `--mark: 9px`.
- Red head numeral (`font: 700 36px/1 var(--type-head); color: var(--type-red)`): 6 copies (159, 193, 249, 317, 616, 659). Numeral cut into a card top line (`position:absolute; top:-0.5px; left:calc(var(--gp-3) - 4px); padding:0 4px; background: plate; transform: translateY(-50%)`): 4 near-identical (192-193, 317, 618, 659-660), plus the sz-tag at 322 on the right side. A single `.gp-notch` covers all of them; the Conclusus and Sector Zero per-page copies (191-194 and 317) are the same rule.
- Red tick/line: 197, 266, 276, 705 (`background: var(--type-red)`).

### 2.7 Arrows
- The `.go` arrow clip-path `polygon(0 35%,56% 35%,56% 0,100% 50%,56% 100%,56% 65%,0 65%)` is written 4 times in this file (505, 538, 588) plus style.css 505. The border-triangle head is written 7 times: 530, 532, 612-614, 636-637, 681, 695, 367 (sz-rec), 360 area.
- Hub lane arrow (612-614, 636-637) and `.vs-arrow` (680-681, 692-695) are the same 1px line plus 10x11 head, in a horizontal and a vertical form each. `.vs-ln`/`.vs-run` (759-760) a third copy. One `.gp-line` (+ `--down`) would replace about 12 rules.
- Rail arrows (527-532, 588-589) and `.sz-rec-fx::before/::after` (363-367) are two more copies of "hairline plus box shaft plus border head".

### 2.8 Captions, counters
- Caption: `.gp-cap` (471) and `p.caption` (88) share mono 0.72rem/1.6 label colour (plus `.gp-stage-head` at 786: 0.72rem/1.6). One `--gp-fs-cap`.
- Counters: `gp` (h2), `gp-dia` (steps) and `cc-jump` (key) each use the same decimal pattern; the `::before` content rules differ in style but not in logic.

### 2.9 Near-duplicates with style.css
- `.clip` (style.css 785-793: width 100%, max-width 72rem, margin 1.5rem 0 0.5rem, border `--line`, background #000), then G re-sets margin (92-94) and adds outline. `.embed` re-set (92-93). `.embed-play` (style.css 840-869) is almost entirely re-declared in game-pages (98-112) - `::before` size, background, clip-path, mask are all reset to none.
- `.case-nav` (style.css 873-876: flex, space-between, gap, wrap, margin-top 3rem), G re-sets margin, padding, border-top, align-items (452-455).
- `footer.xp-foot` (style.css 1192-1194, with `zoom: var(--stage-s)` at 1200+) re-declared (813-816) with `zoom: 1`, new width, margin, padding.
- `.case p:nth-of-type(5n+3)` etc. (style.css 766-778) are cancelled in G by redefining every `p` max-width and margin (79-88).
- `.case`, `h2`, `.caption` (style.css 740-799): G overrides `margin`, `font`, `color` at (0,4,1) specificity.
- body background (812) overrides `body.page-case` (style.css 469) with `#0a0d10` repeated.

### 2.10 Repeated literals (counts in game-pages.css)
- `12px`: 49, `13px`: 15, `11px`: 12; total `px`: 436 occurrences. Font sizes in px: 11, 12, 13, 36, 28, 30, 16, 48 etc. Not on a scale.
- `rgba(228, 221, 198, ...)` (cream with alpha): 5 times with alphas 0.1, 0.15, 0.16, 0.3 (`--gp-hair`), 0.38. `#8f8878`: 2 (declared again on `.gp-switch` 823). `rgb(4 4 5)` (plate): 4, redeclared in `--gp-plate` and the body gradient (812). `#0a0d10`: 2. `#0b0b0b`: 1 (845).
- Gaps `gap: 12px` and `margin-top: 12px`, `6px`, `14px`, `9px`, `10px` are all off the 0.5/1/1.5/2.5/4/7rem scale.
- Transitions: 6, all `0.15s`/`0.2s ease`, only in the switcher.
- Hairline width `1px`: dozens, no token.
- Font shorthands: `var(--type-mono)` 46 times, `--type-head` 23, `--type-read` 15; no `--gp-fs-*` tokens.

## 3. Tokens

Defined in `style.css :root` (lines 24-96): `--petrol, --petrol-up, --sage, --sage-dim, --lamp(-rgb), --brick, --line (#2b3438), --ink(-rgb), --display, --body, --mono, --gutter (clamp(1.25rem,5vw,5rem)), --measure (62ch), --type-serif/-sc/-mono/-sans/-head/-read, --type-cream (#e4ddc6), --type-quiet, --type-red (#6e1a1a), --red-line, --type-red-text, --type-tag-bg, --type-tag-ink, --fs-body, --fs-label, --type-page/-section/-card, --ground, --stroke, --tear, --dirt-*`. Line 441 re-scopes `--petrol, --sage, --line (#272d31), --lamp` etc. on `.work, .experience, footer, .page-case main.case, .folder-veil`. So `--line` is `#272d31` on game pages but `#2b3438` on :root; `--sage`, `--lamp` are cream there.

Defined in game-pages.css, on G (8-11): `--gp-1..6` spacing, `--gp-label #8f8878, --gp-body #bdb59e, --gp-lead #f1ecd8, --gp-hair, --gp-plate`, `--measure: 36rem` (shadowing style.css `--measure: 62ch`, a name clash), `--gp-pad`. Component-local: `--gp-dia-gap/-port/-rail` (489), `--a/--b` (rails, 553-555), `--gp-arrow`, `--gp-edge`, `--gp-pos`, `--c`, `--sz-arrow`, `--tilt`, `--k`.

Problems:
- `--gp-*` tokens are scoped on `main.case` only, so the switcher (after `</main>`) and footer must redeclare (823). The tokens should sit on `.page-game` (or `:root` in a `game-tokens` block).
- Missing tokens: type scale (11/12/13/15px, 0.72/0.8125/0.9375/1.0625/1.25 rem), tracking (0.04/0.1/0.14/0.2em), card padding, `--gp-cream-a` alpha levels, hairline width, transition time, z-index (-2, -1, 1, 2), arrow size (22x13), switcher tilt, breakpoints (cannot be tokens in media queries; use a documented scale).
- Literals bypassing tokens: all font sizes in px (about 120 occurrences), `#8f8878` at 823, `#0b0b0b` at 845, `rgb(4 4 5)` at 812, `rgba(228,221,198,.1/.15/.16/.38)` at 29, 141, 143, 793, `#0a0d10` at 812, `#000` mask colour (7 times, fine), `max-width: 20rem` (235), `15rem`, `18rem`, `14.5rem` card widths.

## 4. Responsive state

### 4.1 Media queries in game-pages.css (all `@media`; no `@container`)
| Query | Count | What changes |
|---|---|---|
| `(min-width: 900px)` | 10 | Heavylight art at pixel size (120), `.hl-beam` 3 cols (244), `.hl-lamp` 3 cols (268), `.hl-pick` fan (283), SZ rows (303), `.sz-shell` 2:3 (395), `.cc-parts` gap (214), widen (494), 5-step `:has()` (560), VS damage grid (719) |
| `(max-width: 899px)` | 10 | Opener art band and meta table (57), Conclusus jump/flow/tl (176, 202), HL pick (291), SZ tag (327), SZ rec (372), SZ room (427), dia stack/stack arrows (547), stacked dia and rails (568; also hides `.gp-stage`, 590), VS damage (729) |
| `(min-width: 900px) and (max-width: 1199px)` | 4 | CN flow numeral (199), SZ numeral (323), dia body padding (556), 5-step title (564) |
| `(min-width: 900px) and (max-width: 1099px)` | 1 | HL art edge hides the man in red (129) |
| `(min-width: 1200px)` | 4 | column pad 2.5rem (16), cc-beat (218), VS offer (767), footer (814) |
| `(max-width: 1199px)` | 4 | cc-beat (221), hub stack (619), VS lane fixes (643), VS board (682) |
| `(max-width: 999px)` | 1 | VS board stack (686) |
| `(max-width: 600px)` | 2 | switcher (856), HL switcher phone row (886) |
| `(max-width: 599px)` | 2 | SZ room portrait plan (433), VS blocks (740) |
| `(max-width: 559px)` | 2 | CN jump times hidden (185), cc-beat (225) |
| `(min-width: 1500px)` | 3 | switcher banner width (860, 832, 879) |
| `(hover: hover)` | 2 | switcher transitions (866, 880) |
| `(prefers-reduced-motion: reduce)` | 1 | switcher (872) |

Distinct breakpoints used: 559, 560 (the edge for 559), 599/600, 899/900, 999/1000, 1099, 1199/1200, 1500. That is 9 numbers, with 600 vs 599 and 559 inconsistent. style.css adds 340, 520 (height), 640/641, 728, 889/890, 900/901, 1100, and 1200 (topbar). `play.css` has 899.

Mixed ranges: `max-width: 899` and `min-width: 900` are the right pair; style.css uses 640/641 and 900/901 and 1100 for the footer, which do not line up (the footer's 9rem bottom padding stops at 1100 while the column changes at 1200).

### 4.2 Hidden rather than adapted (under 900 px)
- `.play`, `.play-tiles`, `.play-ui`, `.play-hint` hidden with `!important` (play.css 40).
- `.gp-stage` (the toy stages in VoidScape and Conclusus) `display: none` at 590, under 900 px; phones get no toy at all.
- Conclusus `.cc-jump-t` timing labels hidden under 560 px (186).
- SZ room plan: landscape SVG hidden, a second portrait SVG shown under 600 px (439-440): a duplicate drawing.
- VS `.vs-blk > span` hidden under 600 px (741); HL switcher `.go` hidden (904).
- Hub feet `.vs-mon::before/::after` hidden under 1000 px (689).
- `.gp-switch` at rest: banners hidden, only two-letter chips, fixed to the right edge on every width except the HeavyLight phone special case.
- The `.gp-art` desktop mask stays on the phone band, but the picture is a full-bleed band (so the subject can fade).

### 4.3 Fixed sizes and overflow risks at 360-430 px
- `.cc-tl` grid (206): `7.5rem 1.25rem` + 30 columns + 2 x 2px at 899; at 360 px the body is about 360 - 2 x 20 (gutter) - 2 x 16 (padding) = ~288 px, minus 7.5 and 1.25 rem = 168 px for 30 cells, ~5.6 px each with 2 px gaps (the 2 px gap sum is 58 px, so cells are about 3.7 px). Readable only as a texture; label font 11px with a 7.5rem name column. High risk.
- `.cc-tl-axis span` `white-space: nowrap; overflow: visible`: can overflow.
- `.gp-dia-hub` lane `grid-template-columns: 26px 11px minmax(0,1fr)` fine; `.gp-dia-lbl` is `nowrap` on desktop (605) and `white-space: normal` under 1200 (634): fine.
- `.vs-mods li { white-space: nowrap }` until 999 px: fine at 1000-1199 where cards are about 1/3 width (e.g. 1000 px: 3 columns of ~240 px, 13px mono lines, risk of overflow at 1000-1100). Not verified.
- `.vs-board` at 999: padding-left 3.75rem; at 360 that leaves ~240 px for monitor cards: `.vs-row` 6.75rem + 2.75rem + gap 20 px = ~180 px, leaves ~60 px for the meter. Tight.
- `.vs-barg/.vs-barb` height 56 px, flex with `white-space: nowrap` labels (12px, 0.14em tracking) such as "ITS MODS" in a 2/3 flex part of ~250 px: fine; `.vs-blk` x4 with `gap: 0.6em` and spans hidden under 600: fine.
- `.hl-lamp .hl-bar-sw` uses `--c: 3fr 2fr` with `.hl-labels { white-space: nowrap }` (264): labels can overlap on 6 columns (`hl-bar-bl` at 360 px: 6 columns of ~45 px with 11px mono, 0.1em tracking labels). Likely overlap.
- `.gp-meta` under 900: label column 6.5rem is fine.
- `.embed-play::before` and `.gp-download .embed-play` are `15rem` (240 px) wide; fine at 360 (max 90% was removed at 102: `max-width: none`).
- `.hl-itch` `width: 15rem; max-width: 100%` fine.
- `.sz-rec` under 900: stack; ok. `.sz-room-key minmax(15rem,1fr)` auto-fill: single column under ~400 px, ok.
- `.sz-room-tag` positioned in % with `white-space: nowrap`, 10px text, `translate(-50%, ...)`: can leave the plan box at edges on 360 px.
- `.gp-art` under 900: `height: clamp(140px, 42vw, 280px)`, `width: calc(100% + 2*var(--gp-pad))`, with `--gp-pad: var(--gutter)` (20 px at 360), OK.
- `.gp-head` `min-height: min(62vh, 620px)`: on a landscape phone, 62vh is small, ok.
- Heavylight art at 900-1099 px uses fixed pixel positions (-928px, -299px, 520px/650px, 362/404 px) tied to the picture's natural size: breaks if the image is replaced or on high DPI scaling.
- Switcher: `position: fixed; right: 0` with min-width 2.75rem chips (2.25rem under 600) over page text on phones; the HeavyLight variant makes it a row at the top, the other three keep a fixed column over the content at 360 px (overlap risk with centred text; but body text is left-aligned within a column that has gutter 1.25rem, so the 2.25rem chip covers the right gutter and about 1 rem of text). Medium risk.
- Footer `padding-bottom: calc(4rem + 4.5rem)` at 813 (reserves room for the switcher); at 360 px that is 8.5rem of dead space.
- `.gp-stage figure { max-width: 72rem }` fine, `.gp-stage-head white-space: nowrap` with label + status could overflow at 360 (but hidden under 900 anyway).

### 4.4 At 2560 px
- Column: style.css `.case max-width: 72rem` (1152 px) with `margin-inline: auto` (14): a 1152 px column centred on a 2560 px window with the `.gp-head` opener at most 72rem wide; the plate edge cannot grow, so about 700 px of empty dark at each side, and the switcher (banners from 1500) sits at the far right edge, far from the column. Fonts: h1 clamps at 5.75rem (6vw hits the cap at 1533 px), h2 at 2.75rem (cap at 1375 px). Nothing scales up above about 1500 px. `.case::before` panel is `rgb(6 7 9 / 0.94)` with a 120 px mask fade at the right (style.css 752-764), which only makes sense when a toy draws beside the column.
- Heavylight art is anchored right and top at its own size; the plate is 72rem, so fine at any width, but the lamp/crate position is a fixed 928 px from the picture's left.
- No `@media (min-width: 1800px)` or larger at all. Largest breakpoint is 1500.

### 4.5 Modern CSS use
- `clamp()`: h1, h2, `.gp-nums b` (dead), `.gp-art` height, padding-top (twice), plus `--gutter` from style.css. Body text is fixed (1.0625rem, 1.25rem lead), labels in px.
- `vw`: 6vw, 3.2vw, 5vw, 42vw only inside `clamp()`. Okay.
- `aspect-ratio`: only `.gp-stage-box` (16/9) and `.embed` (style.css). `.gp-art` uses height clamp rather than the picture's 2.37:1.
- Logical properties: `margin-inline`, `padding-inline` (4 uses); everything else is physical (`left`, `right`, `margin-left`, etc.). Not needed for LTR-only, but one `direction: rtl` hack exists (150).
- `:has()` used 8+ times (lines 198, 205, 274-294, 561-566, 644-648, 888); `:is()` once. Needs Baseline 2023 browsers. `mask-composite` in `.gp-art` (34).
- No `@container`: the diagram figures change layout on viewport width (e.g. 900-1199 only) although they sit in a fixed-width column; container queries on `.gp-dia`/`.gp-figure-body` would make the layout depend on the figure's own width instead of the window, removing the "900-1199" special cases (CN 199, SZ 323, dia 556-565).

## 5. Accessibility and motion in CSS
- `prefers-reduced-motion`: only the switcher transitions (872), and the style.css rules. Nothing else in game-pages animates (no keyframes). Fine.
- `:focus-visible`: 20 occurrences. Switcher (854-855: outline removed from the link, 1px cream outline on `.gp-sw-bn` offset 2px), `.embed-play` (109-112, colour/background change only, no outline of its own; style.css has no outline for `.embed-play`; hover and focus both just recolour: weak focus indicator, since `.embed-play:focus-visible` has only a bg change), `.hl-itch` (299, colour/background only, no outline), `.gp-next:focus-visible` (465, inherits the style.css `.case-nav a:focus-visible` outline 1px cream at -1px offset: fine). Links inside `.case` use dotted underline (style.css 749), no outline change on focus except via browser default. No `outline: none` except `.gp-sw-item:focus-visible` (854) and `.play-ui button:focus-visible` (play.css 30).
- Contrast risks (text on `rgb(4 4 5)` plate): `--gp-label #8f8878` is about 5.3:1 (passes AA for normal text); `--gp-body #bdb59e` about 9:1; `--gp-lead #f1ecd8` about 16:1; `--gp-hair rgba(228,221,198,.3)` hairlines (non-text, 3:1 desired for UI boundaries: .3 alpha cream on black is about 2.6:1, a risk for card boundaries that carry meaning). Red `#6e1a1a` on the plate is about 1.5:1; red head numerals (36px bold) and red 9 px marks have low contrast (decorative, but numerals carry the order in diagrams: a risk, and the owner wants it). 11px and 10px mono text: 10px at 585 (rails under 900), 10px at 430, 183 (9 px!). `.gp-switch` chips 12px label colour on the page with no plate: depends on the background behind, since the switcher floats over text.
- `prefers-color-scheme`: none (single dark theme, no `color-scheme` meta or property: form controls and scrollbars default to light).
- `print`: no `@media print` anywhere in these files.
- `sr-only` from style.css 147 is used for `sz-shell`.
- Heading hierarchy relies on `main > h2`; the counters use CSS `content` (not read by all screen readers) as visible numbering: fine, but red numerals in diagrams (generated content) are not exposed to AT consistently.
- `hover`-only reveal: banners show only on hover/focus (switcher), with `@media (hover: hover)` for transitions; on touch the code chips are the only affordance, tap targets are 2.25 rem (36 px) tall: below the 44 px guideline on phones (HeavyLight variant uses 2.5rem = 40 px).

## 6. Specificity and structure
- `!important`: none in game-pages.css. play.css: 1 (line 22 `[data-off]`, and 40 for the under-900 hide). style.css: 14+ (e.g. 943-946 global reduced-motion, 1070 `width: 49% !important`, 1338-1340 banner mask). These sit on the homepage, outside game pages.
- Specificity: G is (0,4,1) by design ("to beat style.css (0,4,1) rules"); per page is (0,5,1) with the attribute selector; the `:has()` rules add the specificity of their argument (e.g. `.gp-dia-body:has(.hl-pick) .gp-dia-stack > li:not(.hl-pick)` is about (0,9,1)); `figure.cc-parts div.gp-dia-body` (210, 215) exists only to outrank the `:has()` gap rule (a specificity fix recorded in a comment). Deep selectors: up to 8 compound parts (e.g. 289, 648).
- No ID selectors in game-pages.css or play.css (`url(#sz-grid)` is an SVG paint, not a selector).
- No `@layer` in any of the four files. This is the principal way out of the (0,4,1) arms race: put the style.css content in `@layer base`, game-pages in a later layer, and layer order replaces the G prefix. Browser support is good since 2022. Caveat: unlayered rules beat layered ones, so style.css would have to be wrapped (`@import` with layer is not available without editing the HTML, but `@layer` blocks can be written directly into style.css, which is allowed). The `.page-case` rules in style.css would lose to any layer later than theirs, which is what we want.
- Order dependence: `play.css` before `game-pages.css`, as stated at the top of game-pages.css; `game-pages.css` must come after `style.css` (and `beacon.css`, not read). `play.css` has `[data-off]{display:none !important}` and `.play-ui` rules using `--mono`, `--sage`, `--lamp`, `--line` (old tokens), not `--type-*`. Heavylight omits `play.css`, so the shared sheet must not depend on it.
- The `.embed-play`, `.clip`, `.case-nav a` colours come from style.css, and game-pages relies on `--type-tag-bg/ink`, `--type-cream`, `--type-red`, `--type-head/read/mono`, `--line`, `--gutter`, `.go`, `.back`, `.sr-only`, `.folder-body`, `.topbar` (sticky on `.page-case`, style.css 434), and `main.case` padding-top (436).
- Selector-keyed JS dependency: `main.children` read by `js/pages/play.js`, so sections must remain flat children of `main` (this limits nesting wrappers in the HTML; CSS can still use `display: contents` or no wrapper).

## 7. Proposed target structure

### 7.1 Files (all plain CSS, loaded by `<link>`)
1. `css/game-pages.css` (shared, about 480 lines): tokens, opener, section type, media, end nav, figure frame, diagram engine, hub, stage, switcher, footer.
2. Per-page sheets loaded only by their page: `css/game-vs.css`, `game-hl.css`, `game-cc.css`, `game-sz.css` (about 90-130 lines each after dedupe) - one extra `<link>` per page. This replaces the 385 `[data-redlines]` prefixes (the per-page file needs only `.vs-*`, `.hl-*` etc. class selectors, which are already unique) and stops each page downloading the other three pages' rules. Alternative if one request is preferred: keep one file but key on classes (`.vs-board`, `.sz-rec` ...) without the attribute prefix, since the classes are unique already.
3. `play.css` stays separate (desktop toy layer), loaded by VS, CC, SZ only (as now).

### 7.2 Shared components that exist in fact (with the classes they cover)
- `gp-tokens`: `--gp-1..6`, colour, type scale, tracking, hairline, transition, z-index, arrow size, on `.page-game` (so switcher and footer need no redeclare).
- `gp-opener`: `.gp-head`, `.gp-art`, `.gp-det`, `.gp-lead`, `.gp-meta` (used by all four pages).
- `gp-prose`: `main > h2`, `p`, `h2+p`, `p.caption`.
- `gp-media`: `.clip`, `.gp-narrow`, `.embed*`, `.gp-download`.
- `gp-box` (new, merges 5 frames): `.gp-figure-body`, `.gp-dia-body`, `.vs-board`, `.vs-dmg`, `.vs-offer`.
- `gp-card` (new): `.gp-dia-flow > li`, `.gp-dia-stack > li`, `.gp-dia-node`, `.vs-screen`, `.vs-box`, `.sz-shell-card`, `.sz-rec-fx > li`; modifiers `--lit` (cream line), `--dash`.
- `gp-label` (+ `--lg`, `--sub`): about 30 rules.
- `gp-head3` (card title, 1.5rem head) and `gp-text` (card text).
- `gp-notch` (red numeral or tag cut into a card's top line): CN, SZ, HL, VS hub, VS board; and `gp-mark` (9 px red square) for `.gp-det i`, `.embed-play::after`, `.gp-stage-label i`, `.vs-cl::before`, `.sz-shell-head::before`.
- `gp-arrow` (cream clip-path arrow, rotated by modifier: `--down`, `--left`) and `gp-line` (hairline plus head, horizontal or vertical): `.gp-dia-flow li+li::after`, `.gp-dia-stack::before`, `.gp-dia-rail`, `.gp-dia-ln`, `.vs-arrow`, `.vs-ln`, `.sz-rec-fx::before/::after`.
- `gp-dia-flow` (engine incl. stack, rail, five-step `:has()`), `gp-dia-hub` (VS FIG. 01 and CN FIG. 05), `gp-stage` (VS, CC), `gp-switch`, `gp-endnav`, `gp-footer`.
- Dead, delete: `.gp-facts`, `.gp-nums`.

### 7.3 Truly page-only
- VoidScape: `.vs-mon*`, `.vs-f*` meters (8 rules; replace by `style="--w:15%"` on one `.vs-m::after{width:var(--w)}` if inline custom properties are allowed - the rules say no inline style for sizes, so keep the classes but collapse the 8 rules into one with `attr()` is not widely supported: leave), `.vs-dmg` grid areas, `.vs-offer` three-column layout and lanes.
- HeavyLight: `.gp-art` pixel anchoring, `.hl-beam`, `.hl-lamps`/`.hl-bar`, `.hl-pick` overrides (13 `:has()` rules; they could become a `.gp-dia-flow--pick` class on the figure, since `:has` there is a workaround for not having a modifier class in the HTML), `.hl-itch` (almost the same as `.embed-play::before` plate; make it `gp-btn`), the phone switcher variant.
- Conclusus: `.cc-tl`, `.cc-jump`, `.cc-parts`, `.cc-beat`.
- Sector Zero: `.sz-rec`, `.sz-shell`, `.sz-room`, `.sz-storm`, `.gp-dia-widen`, `.sz-plan`.
- A shared `gp-btn` would merge `.embed-play` plate (98-112), `.gp-download .embed-play`, `.hl-itch` (298-299): the same 15rem x 3rem hairline plate with a cream hover.

### 7.4 Estimated shrink
- Remove the G prefix (about 29 KB, no line change but the file shrinks by roughly 25-30% in bytes) and the `[data-redlines]` prefix (385 x about 20 chars = 7.7 KB).
- Lines: dead rules (12), fold 7 title copies, 8 text copies, 9 label copies, 5 numeral copies, 4 arrow copies and 5 frame copies into shared classes; merge the duplicated Conclusus/SZ numeral rules (about 10 lines); collapse the 8 `.vs-f*` rules; drop the duplicated media-query repeats by grouping. Estimated 906 to roughly 650-700 lines total (-25 to -30%), or about 480 shared + 4 x 100 per-page when split. Bytes: about 90 KB (est.) to about 55-60 KB.
- Not counted: the HTML-side changes needed to use modifier classes.

### 7.5 Breakpoint scale (one scale, `min-width`, mobile first)
- 600 px (phone to large phone: stacks that need only 2 columns, switcher row) - replaces 559, 560, 599, 600.
- 900 px (tablet to desktop: opener side-by-side, figures go horizontal; keep 900 as that is the established "toy" line)
- 1200 px (wide: the column pad, hub rows, offer card; matches style.css)
- 1600 px (large: lets the column grow, replaces the 1500 switcher break and covers 2560 px with a max-width of about 90rem and bigger type).
Drop 999, 1099 and 1199 by letting container queries (`@container (min-width: 48rem)` etc. on `.gp-box`) decide figure layout. Use `max-width` only where unavoidable, written as `(max-width: 899.98px)` or pair with the `min-width` style to avoid the 899/900 hand-off. Define `container-type: inline-size` on `.gp-box` only if the HTML does not need the box as a grid parent for flat-child reasons (it is not `main`, so safe). Container query units need Baseline 2023; fine for this site.

### 7.6 Other recommendations
- Wrap rules in `@layer` (reset/style, shared, page) so G and the `[data-redlines]` attribute are not needed for specificity.
- Move `--gp-*` to `.page-game`; rename `--measure` to `--gp-measure` to stop shadowing style.css `--measure`.
- Add a `:focus-visible` outline for `.embed-play` and `.hl-itch`; raise `--gp-hair` on meaningful card edges to about .4 alpha, and make switcher chips 44 px high on touch.
- Add `@media (min-width: 1600px)` fluid scale and a maximum column of about 80-90rem; add `color-scheme: dark` and a small `@media print`.
- Convert physical properties to logical (optional).

## Coverage gaps (hit the context line)
- `css/beacon.css` not read (it is loaded by all four pages; it may hold banner or shape rules that interact).
- style.css 153-433 (topbar) and 897-1000 (small screens) were not read in full; 1100-1344 only seen via grep. Not verified: `.back`, `.go` rules beyond grep; unused `.vs-f*`, `.hl-*` sub-selectors per page; the `max-width` of `.embed`.
- Pixel and contrast figures above are estimates by arithmetic, not measured in a browser. Overflow risks at 360 px are from reading the CSS, not screenshots.

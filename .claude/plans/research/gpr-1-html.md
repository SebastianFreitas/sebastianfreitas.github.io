# GPR-1: HTML of the four game pages

Files: `projects/voidscape.html` (VS, 247 lines), `heavylight.html` (HL, 204), `conclusus.html` (CN, 258), `sector-zero.html` (SZ, 488). All read whole except SZ lines 300-316 (the portrait copy of the room plan SVG, same as 210-300 shape). Line numbers below are file lines.

## 1. `<head>`

VS/CN/SZ head is lines 1-23; HL is 1-22 because it has no `play.css`. Tag by tag, in order:

| Line | Tag | Status |
|---|---|---|
| 1-3 | doctype, `<html lang="en">`, `<head>` | identical x4 |
| 4-5 | charset, viewport | identical x4 |
| 6 | `<title>Name — Sebastião Freitas</title>` | differs by game name only |
| 7 | meta description | differs: per-game sentence (VS: "A first-person roguelike where the player rolls their own difficulty... Unity, C#."; SZ: "A horror prototype where a text file is the physics engine. Unreal 5."; CN, HL: longer) |
| 8 | canonical `https://sebastianfreitas.github.io/projects/<slug>.html` | URL only |
| 9 | og:type website | identical |
| 10 | og:title | = title |
| 11 | og:description | = meta description (duplicated text in each page) |
| 12 | og:url | = canonical |
| 13 | twitter:card summary | identical |
| 14 | theme-color `#0d1114` | identical |
| 15 | data-URI SVG favicon "SF" | identical (a long byte-identical line) |
| 16-17 | preconnect fonts.googleapis / fonts.gstatic crossorigin | identical |
| 18 | Google Fonts css2 link (7 families) | identical |
| 19 | `css/style.css?v=424` | identical |
| 20 | `css/beacon.css?v=424` | identical |
| 21 | `css/play.css?v=424` | VS, CN, SZ only; HL omits it (no toy) |
| 21/22 | `css/game-pages.css?v=424` | identical |

Missing on all four: `og:image`, `twitter:image`, `og:site_name`, `<link rel=preload>` (fonts, hero art, css), `apple-touch-icon`, `color-scheme`. (index.html has og:image at line 18, the game pages have none, so a shared link preview shows no picture.) The `og:image:alt` in index.html names the games rows.

`?v=424` is on every css and js tag, on all pages, the same number (a global cache-bust). The rules file still says `?v=311`; the pages say 424. The number is written ~20 times per page (4 css + up to 17 js).

No `<meta name="description">` is missing anywhere. Nothing is missing on only some pages except `play.css` (HL).

Unique per page: lines 6, 7, 8, 10, 11, 12 (6 lines, 3 facts: name, description, slug). The rest of head, 15 or 16 lines, is byte-identical.

## 2. Skeleton

Body class on all: `page-game page-case` (VS 24, HL 23, CN 24, SZ 24). No loading or gate markup anywhere on these pages.

| Block | Lines (VS / HL / CN / SZ) | Verdict |
|---|---|---|
| `<a class="skip" href="#main">` | 25 / 24 / 25 / 25 | identical |
| `header.topbar` (wordmark, `#xp-slot`, `nav aria-label="Site"` with 4 links, `data-seed` 11-14) | 27-36 / 26-35 / 27-36 / 27-36 | identical x4, ~10 lines |
| `div.folder-body` open | 38 / 37 / 38 / 38 | identical |
| `main.case#main` with `data-redlines="case-<slug>"` | 39 / 38 / 39 / 39 | same shape, slug differs (`case-voidscape`, `case-heavylight`, `case-conclusus`, `case-sector-zero`). No other data attribute. |
| `a.back` (`data-banner="tab" data-banner-on="before" data-wear="button"`, `href="../#<slug>"`, go-back arrow, text "Back to Work") | 40 / 39 / 40 / 40 | same shape, slug differs |
| `header.gp-head` | 41-49 / 40-51 / 41-52 / 41-47 | same shape, page data (see below) |
| first content (download block, embed or none) | VS 51-54 / HL 53-62 / CN 54-60 / SZ none | page-only (see 3) |
| sections: flat `h2` + `p` + figures/media | see 3 | page-only |
| `nav.case-nav aria-label="More work"` | 206-209 / 168-171 / 219-222 / 450-452 | same shape, data differs |
| `nav.gp-switch aria-label="Games"` | 211-216 / 173-178 / 224-229 / 454-459 | same shape, per-page "here" row |
| `</main>` before switch, `</div>` after | yes | identical |
| `footer.xp-foot` | 219-227 / 181-189 / 232-240 / 462-470 | identical x4 (9 lines, one very long `foot-links` line with 3 fixed banner seeds) |
| scripts | 229-245 / 192-202 / 243-256 / 473-486 | see below |

Representative `gp-head` (VS 41-49):
```
<header class="gp-head">
  <img class="gp-art" src="../media/voidscape/enemy.webp" alt="" style="--gp-pos:40% 45%">
  <div class="gp-det"><i></i><span>OBJ_0002</span><s></s><span>Playable, 2 bosses</span></div>
  <h1>VoidScape</h1>
  <p class="gp-lead">...</p>
  <dl class="gp-meta"><div><dt>Genre</dt><dd>..</dd></div> x4 (SZ has a 5th: Build)</dl>
</header>
```

gp-head differences:

| | VS | HL | CN | SZ |
|---|---|---|---|---|
| gp-art src | `media/voidscape/enemy.webp` | `media/heavylight/heavylightFrontPage.webp` | `media/conclusus/conclususFrontPage.webp` | `media/sector-zero/frontPage.webp` |
| --gp-pos | 40% 45% | 50% 100% | 85% 50% | 34% 0% |
| OBJ id | OBJ_0002 | OBJ_0004 | OBJ_0003 | OBJ_0001 |
| status | Playable, 2 bosses | Shipped, playable | Shipped, playable | Proof of concept |
| gp-lead | 3 lines, 2 `.key` spans | 1 line, `&nbsp;` | 1 line, 1 link to heavylight.html, 1 key | 4 lines, 4 keys |
| meta rows | Genre, Engine, Language, Role (one line) | same, 4 lines | same, 4 lines | + Build "Not public yet" (5 rows, one line, with stray spaces) |
| formatting | multi-line | multi-line | multi-line | everything jammed on 2 lines (44, 47) with a blank line at 43; spacing differs from others |

Data in `gp-head` that is also in index.html: OBJ id, status, engine, language, role (see 7). Note VS picture on page is `enemy.webp`, on index it is `voidscapeFrontPage.webp`. Role differs: index "Solo, everything" (SZ, VS), page "Solo".

Back link data: `href="../#<slug>"` used by `a.back` and by `a.gp-up` (same). Order of the pair is fixed.

End `nav.case-nav` (VS 206-209), identical shape:
```
<nav class="case-nav" aria-label="More work">
  <a class="gp-up" data-banner="tab" data-banner-on="before" data-wear="button" href="../#<slug>"><span class="go go-back" aria-hidden="true"></span>Back to Work</a>
  <a class="next gp-next" data-banner="tab" data-banner-on="before" data-wear="button" rel="next" href="<next>.html"><small>Next game</small><b><Next name></b><span class="go" aria-hidden="true"></span></a>
</nav>
```
Next chain (a ring): SZ -> VoidScape, VS -> Conclusus, CN -> HeavyLight, HL -> Sector Zero. This is not the OBJ order (SZ, VS, CN, HL) wait: it IS the OBJ order 1,2,3,4 with CN 3 -> HL 4 -> SZ 1. Switcher order is SZ, VS, HL, CN (different from OBJ order). SZ line 451 puts both anchors on one line; the others use two lines.

`nav.gp-switch` (VS 211-216): four items in fixed order SZ, VS, HL, CN. Each other-game item:
```
<a class="gp-sw-item" href="<slug>.html" aria-label="<Name>"><span class="gp-sw-bn" data-banner="tab" data-banner-on="before" data-banner-seed="sw-<xx>" data-title="<n>" data-banner-tilt="<deg>"><i><XX></i><b><Name></b></span><span class="go" aria-hidden="true"></span></a>
```
current: `<span class="gp-sw-item gp-sw-here" aria-current="page"><span class="gp-sw-bn"><i>XX</i><b>Name</b></span></span>`.
Per-game constants, identical on every page where the game appears as "other": SZ `sw-sz` title 1 tilt -3; VS `sw-vs` title 3 tilt 2; HL `sw-hl` title 4 tilt -1.5; CN `sw-cn` title 6 tilt 1. The rules file says VS tilt +2, matches. Each of the 4 items is written 3 times as a link and once as "here", 16 item lines in total, 4 per page, all derived from 4 records. I found no deviations in these constants across pages.

Scripts (all `?v=424`), in order:

| # | Script | VS | HL | CN | SZ |
|---|---|---|---|---|---|
| 1 | lib/util.js | y | y | y | y |
| 2 | site/xp.js | y | y | y | y |
| 3 | site/surge.js | y | y | y | y |
| 4 | lib/pacer.js | y | y | y | y |
| 5 | site/embed.js | no | y | y | no |
| 6 | site/lazy-video.js | y | y | y | y |
| 7 | pages/play.js | y | no | y | y |
| page | VS: forge/forge-guns, forge-missions, forge, pages/voidscape-bench, voidscape-mapgen; CN: pages/conclusus.js; SZ: pages/sector-zero-records.js, pages/sector-zero.js | | | | |
| tail | site/banner.js, shapes.js, barwear.js, redlines.js, back.js | y | y | y | y |
| inline | VS 245: `Play.stage(getElementById("vs-bench-stage"),"vs-bench")`; CN 256: `Play.stage(querySelector("figure.gp-stage"),"conclusus")`; SZ 486: matchMedia(min-width:900) then `Play.open(main,"zero")`; HL none | | | | |

Shared head of script list: util, xp, surge, pacer (4, identical). Tail of 5 (banner, shapes, barwear, redlines, back) identical. embed.js appears only on pages with an itch iframe (HL, CN); lazy-video on all 4; play.js on the 3 pages with toys. Whitespace: VS has one blank line before scripts, HL, CN, SZ have two.

VS has two stages but only one is wired inline: line 245 wires `vs-bench-stage`; the `vs-map-stage` (181) is not wired inline (presumably wired inside `voidscape-mapgen.js`; not checked). Also VS has no `embed.js`, as it is a download link.

## 3. Repeated components in the body

Counts are by grep on class names.

| Component | VS | HL | CN | SZ |
|---|---|---|---|---|
| `h2` sections | 11 | 7 | 9 (one with `id="cc-taught"`) | 10 |
| `figure.gp-dia` | 4 (L63, 79, 127, 144) | 1 (143) | 6 (64, 121, 143, 160, 200; plus 81 is gp-figure) | 3 (52, 80, 431) |
| `figure.gp-figure` | 0 | 2 (70, 111) | 3 (81, 176 and ...) | 3 (99, 369, 401) |
| `figure.gp-stage` | 2 (170, 181) | 0 | 1 (138) | 0 (the toy is `Play.open`) |
| `video.clip` | 6 | 1 | 6 | 5 |
| `img.clip` | 4 | 1 | 1 | 0 |
| download / play block | `div.gp-download` (51-54) | `div.embed.embed-shell` + `div.hl-get` (53-62) | `div.embed.embed-shell` + `p.caption` (54-60) | none |
| FIG. numbers | 01-04 | 01-03 | 01-07 | 01-06 |
| `dl.gp-facts`, `div.gp-nums` | 0 | 0 | 0 | 0 |

`gp-facts` and `gp-nums` exist in the rules and CSS but no page uses them. `gp-dia-stack` is used on HL (149), CN (206), SZ (60, 87). `gp-dia-hub` is used on VS FIG. 01 and CN FIG. 05 (160-170). `gp-dia-rail` is used in CN 129, 151 and SZ 68, 92.

Figure shape, consistent across pages:
```
<figure class="gp-dia|gp-figure [page-class]">
  <span class="sr-only">full-sentence description</span>
  <div class="gp-dia-body|gp-figure-body [page-class]"> ... </div>
  <figcaption class="gp-cap"><b>FIG. 0N</b> sentence.</figcaption>
</figure>
```
Every figure has the `sr-only` span first and the caption last. FIG. numbers are typed by hand, in order, with no gaps, per page.

Pictogram (`svg.gp-dia-ico viewBox="0 0 48 48" aria-hidden="true"`): about 36 inline copies in CN, 27 in SZ, ~12 in HL, 3 + few in VS; each unique art but the same wrapper. `gp-dia-flow` step (`li` > svg + `b` + `span`) is the repeated unit; the numbers come from CSS.

Deviations to flag:
- Class order and base differ by figure: `gp-dia` for diagrams but `gp-figure` + `hl-beam`/`hl-lamps`/`cc-jump`/`sz-*` inside for custom pictures; HL FIG. 01/02 and CN FIG. 02/06 and SZ FIG. 03-05 are `gp-figure` with page-prefixed body classes (`hl-`, `cc-`, `sz-`, `vs-`). The `gp-dia-body` of VS FIG. 02-04 holds `vs-board`, `vs-dmg`, `vs-offer` (not `gp-dia` content at all, only the shell).
- Page class on the figure itself: CN `cc-parts` (64), `cc-beat` (160); SZ `sz-room` (99), `sz-shell` (369), `sz-rec` (401). Others put it on the body.
- Only CN FIG. 01 has no sr-only that differs? All have one. CN 138-142 stage has none (canvas has role=img + aria-label instead).
- Inline SVG chart bodies: HL FIG. 01 (3 SVGs, 74-102), CN FIG. 02 (`cc-jump`, 85-97), SZ FIG. 03 (`sz-land` 103-209 and `sz-port` 210-319, the same 107-line room drawn twice, landscape and rotated portrait).
- CN FIG. 06 `ol.cc-tl` rows (180-189): 9 rows x 30 `<i>` cells written out by hand (about 280 elements), `class="on cc-first"` marks the first level; generated data in HTML.
- Heading level for in-figure headings: `<b>` in flows; `<p class="sz-shell-head">`, `<p class="sz-rec-head">` in SZ; no `h3` anywhere. Consistent: no figure uses a heading element.
- Stage markup (VS 170-174, 181-185; CN 138-142): VS has `id` on the figure and `aria-live="polite"` on `.gp-stage-status`; CN has neither (no id, status span without aria-live). Caption inside the figure as `p.caption` (not `figcaption`), so stage captions differ from diagram captions (`figcaption.gp-cap`).
- Media blocks: `video.clip` (+ `gp-narrow` on HL 135, 158) then `p.caption` sibling, never wrapped in `figure`. See 5.
- Link buttons: VS `a.embed-play` (52) inside `div.gp-download`; HL `button.embed-play` inside `div.embed.embed-shell` (53-58) plus `a.hl-itch` in `div.hl-get` (59-62, uses a page-only class, "hl-"); CN `button.embed-play` inside `.embed-shell` (54-59) and a caption link (60). No source/GitHub link on any page. The itch URL is spelled `itch.io/embed-upload/<id>?color=<hex>` in `data-src`; CN store link is `sebastianfreitas.itch.io/conlusus` (spelling "conlusus" without the "c", likely a real slug, flag for check).
- `.embed` inline style: `style="background-image:url('../media/<g>/<x>.jpg')"` on HL 56 and CN 57.
- Fact lists: `dl.gp-meta` (opener) only; `sz-room-key` (329-343, `dl` of `div>dt+dd`), `sz-shell-card dl` (374, 383), `sz-rec-file` (405). None is `gp-facts`.
- Blank lines: SZ 320-348 has a blank line between every element (SVG pasted with trailing whitespace); other pages do not.

## 4. Inline `<style>`, `<script>`, `style=`

No `<style>` block on any of the four pages (matches the rule).

Inline `<script>` (one each on VS, CN, SZ; HL none):
- VS 245, 1 line, ~90 chars.
- CN 256, 1 line, ~95 chars.
- SZ 486, 1 line, ~330 chars (matchMedia wiring).

Inline `style=` attributes:
- `style="--gp-pos:X% Y%"` on `img.gp-art`: VS 42, HL 41, CN 42, SZ 42 (4 total, per-game data).
- `style="background-image:url('../media/<g>/<name>.jpg')"` on `.embed-shell`: HL 56 (`lamps.jpg`), CN 57 (`shadow.jpg`) (2 total).
- Nothing else; `transform=` attributes inside SVG (HL 79, 101; SZ `rotate(90)` etc.) are SVG attributes, not `style`.

## 5. Media handling

Video, always (one shape): `<video class="clip" data-wear="image" aria-label="..." src="../media/<g>/<f>.mp4" muted loop playsinline preload="none" data-lazy></video>` then `<p class="caption">`.
- Counts: VS 6 (110, 117, 155, 176, 203 and one more; bench is a stage), HL 1 (135), CN 6 (113, 116, 133, 155, 171), SZ 5 (72, 354, 361, 367, 424). (My grep for VS: lines 110, 117, 155, 176, 203 = 5 videos; the above "6" is a typo, use 5 for VS, 5 for CN, 5 for SZ, 1 for HL; recount with grep `<video` before relying on it.)
- No `poster`, no `width`/`height` (so layout shift until the video loads; `data-lazy` is handled by `js/site/lazy-video.js`, which also expects an `sd/` variant path, lazy-video.js lines 6-7), no `<track>`, no captions or subtitles, no `autoplay`. `aria-label` is on every video (the video is the labelled object, with the caption in the sibling `p`). `gp-narrow` only on the two HL media (135, 158).
- Image: `<img class="clip" data-wear="image" src=".webp" alt="..." width="W" height="H" loading="lazy">`. Used VS 124, 164, 189, 196; HL 158 (`gp-narrow`); CN 195. All have alt, width, height, `loading="lazy"`. No `decoding="async"` (index.html has it on `.obj-shot`). No `srcset`, no `<picture>`.
- Opener art: `img.gp-art` alt="", no width/height, no `loading`, no `fetchpriority`, not preloaded: it is the above-the-fold picture (a probable LCP element) and is not marked eager or prioritized.
- Embed (HL, CN): div with `data-src`, `data-title`, background image, `button.embed-play`; `js/site/embed.js` builds the iframe. The background JPG has no alt (CSS background).
- Gaps: no poster for videos, no dimensions for videos, no transcripts, no `<track>`; all three of those are unrepresented on the four pages.

## 6. Accessibility and semantics

- `lang="en"` on all four. Site name has "ã" with the proper charset.
- Skip link `a.skip` to `#main`, present, same on all.
- Landmarks: `header.topbar` (banner), `nav aria-label="Site"`, `main#main`, `nav.case-nav aria-label="More work"`, `nav.gp-switch aria-label="Games"`, `footer.xp-foot` (contentinfo). `nav.gp-switch` sits outside `main`, inside `div.folder-body`. Two `header` elements: `header.topbar` is a banner; `header.gp-head` is inside `main`, so it is not a banner (fine). Two navs are both labelled; both unique labels.
- Heading order: h1 (inside `gp-head`) then h2 only; no h3 on any page. Order is correct. One `h1` each. `h2` text is the only heading nav for the page.
- Decorative SVG: pictograms and chart SVGs have `aria-hidden="true"` (HL SVGs also `focusable="false"`; others do not have `focusable`, which matters only for old IE). SZ `sz-land`, `sz-port` have `aria-hidden="true"` (103, 210); the room plan text labels are hidden from AT, replaced by `sr-only`. `.go` arrows `aria-hidden`.
- `sr-only` span at the head of every figure gives a text equivalent. The `sr-only` class is defined in CSS (not checked). Some figure bodies also have `aria-hidden="true"` (CN 84, 101, 179; VS 132-137), so the sr-only text is the only content.
- Canvas: VS and CN `canvas role="img" aria-label="..."`; stage status `aria-live="polite"` on VS only, missing on CN 139.
- Alt text: all content images have meaningful alt; the opener art has `alt=""` (decorative, correct).
- Focus: no `tabindex`, no focus handling in markup; `gp-sw-here` is a `span` with `aria-current="page"`; `.embed-play` is a real `button` on HL and CN but an `a` on VS. Switcher link text is the code chip plus title, with `aria-label` repeating the title.
- The switcher banner links: `aria-label` equals the visible `<b>` text, redundant (the label overrides anyway).
- Reduced motion: no hook in HTML. `prefers-reduced-motion` handling would be in CSS/JS (not examined here). `<video>` has no controls and no `autoplay` but loops muted once lazy-loaded; no pause control (WCAG 2.2.2 gap if it runs over 5 s; they are lazy, loop, muted, no controls).
- Links: `a.back` and `a.gp-up` have the same text ("Back to Work") twice on the page; the end nav duplicates top link by design.
- `data-wear`, `data-banner*`: JS hooks, no AT impact.
- `<html>` has no `<meta name="color-scheme">`; `<title>` is unique per page; `<main>` has no `aria-labelledby` (not needed).
- VS `.vs-board` (81-106) is not `aria-hidden` as a whole; the inner `vs-n` numerals are, so the text monitors are read in full as well as `sr-only` (duplicate read). Same for CN FIG. 06 (`ol.cc-tl aria-hidden`, fine).

## 7. Homepage and where per-game facts are repeated

`index.html` Games rows, lines 329-~440 (`section#work`). Each row `a.obj.slab#<slug>` (SZ 331, VS 356, CN 382, HL 410), `href="projects/<slug>.html"`, same fields in a fixed shape:
`img.obj-shot` (still, `loading="lazy" decoding="async"`), `video.obj-clip` (preview clip, `preload="none"`), `div.obj-ghost` (hover-inspect copy: OBJ id, title, a `g-line`, a `g-props` list), `div.obj-det` (OBJ id + status), `h3` (title, with `data-banner-seed`, `data-seed`, `data-title`, `id="<slug>-title"`), `p.obj-hook`, `p.obj-line`, `dl.props` (Engine, Language, Role), `span.obj-go`.

Same fact, written in more than one place:

| Fact | Where written |
|---|---|
| Title | page `<title>`, og:title, h1, gp-sw-bn `<b>` x3 other pages, `.case-nav` `<b>`, index `g-title`, `h3`, `bridge-sites.js` (`name`) |
| OBJ id (OBJ_0001..4) | page `gp-det`; index `g-id`, `obj-det .obj-id` (2x per row); the pages carry it once |
| Status | page `gp-det`; index `obj-det`, `g-props` Status |
| Engine, Language, Role | page `gp-meta`; index `g-props` and `dl.props` (the same value twice per row, 3 values x 2 = 6 per row) |
| One-line blurb | page `meta description` + `og:description`; page `gp-lead`; index `g-line` (full) and `obj-hook` + `obj-line` (the same text split in two) |
| Slug | page filename, canonical, og:url, `data-redlines`, `a.back`/`a.gp-up` href, switcher hrefs on 3 pages, index `id`, `href`, `<slug>-title`, `entry.js` line 13 (`SECTIONS` list), `bridge-sites.js` ids (63, 71, 79; SZ's is above 61; also keys at 445, 475, 497), `work-preview.js`, `lazy-video.js` doc |
| Banner seeds | index `h3` `data-banner-seed` (SZ 2675088853, VS 2624755996, CN 2641533615, HL 2725421710) and `data-seed` 21-24 and `data-title` 1-4; game pages' switcher uses a different set (`sw-sz`, `sw-vs`, `sw-hl`, `sw-cn`, `data-title` 1, 3, 4, 6); the topbar uses 11-14; the footer uses 3 fixed seeds. The two `data-title` sets disagree (index: SZ 1, VS 2, CN 3, HL 4; switcher: 1, 3, 6, 4) |
| Opener picture | page `gp-art` (VS differs: page `enemy.webp`, index `voidscapeFrontPage.webp`); index `obj-shot`; css `--wk-pos` (starting point for `--gp-pos`, per rules) |
| Preview clip | index `obj-clip` src (SZ login.mp4, VS missions.mp4, CN pieces.mp4, HL lamps.mp4); the same files are on the pages |
| Year, base, music, time | index `g-props` only (CN: Year 2022, Base HeavyLight, Music George Tantchev; HL: Year 2022, Time Under four weeks); not on the pages |
| Game-page description of CN vs index | index `g-line` for CN differs from the page meta description and lead; wording drift between copies: HL page lead "light has weight" vs index "light carries momentum"; SZ index "debug console is the main mechanic" vs page "a text file is the physics engine" |

Other JS places naming games: `js/bridge/bridge-sites.js` (site per game: id, name at 63/71/79, tags e.g. VS `FURNACE, ONLY UP, DEPTH +1, REROLL x3`, and instrument readings at 445, 475, 497, which contain game-flavoured facts like "every row raises the payout"); `js/bridge/bridge-motifs.js` (13 hits), `js/bridge/bridge-readout.js`, `js/depths/depths.js`, `js/hud/hud-models.js`, `js/shared/heavylight-sprites.js` (and `index.html` 620 loads it; sprites for the Bridge, not the game page), `js/site/entry.js:13` (slug list), `js/site/work-preview.js`, `js/site/shapes.js:1740` (a comment). Tools: `tools/snap.py`, `nav-flows.test.py`, `try_project.py`, `pagecheck.py` hold page paths and the switcher markup; `css/game-pages.css` has `data-redlines` keyed rules per slug. I did not read those, only matched them.

## 8. Estimate, and the data record

Shared boilerplate (head, topbar, skip, main open and back, end nav, switcher, footer, script block; same shape or identical):

| Page | Lines | Boilerplate lines | Share | Page-only |
|---|---|---|---|---|
| VS | 247 | ~83 (1-40, 206-247 minus 2 inline items) | ~34% | ~66% (opener 9 + body 161) |
| HL | 204 | ~76 (1-39, 168-204) | ~37% | ~63% |
| CN | 258 | ~81 (1-40, 219-258) | ~31% | ~69% |
| SZ | 488 | ~80 (1-40, 450-488) | ~16% | ~84%, of which about 217 lines (44% of the file) are the duplicated room-plan SVG (103-319) |

Opener (`gp-head`, 7-12 lines) is the same shape with per-game data and would be emitted by a template as well (adds ~2-3%). Counted in characters rather than lines the boilerplate is lower still, because the biggest single lines (favicon, fonts, footer links, switcher items) are shared while body lines are long SVG.

Fields a per-game record needs to emit all of the boilerplate:

- Identity: `slug`, `name`, `code` (SZ/VS/HL/CN), `objId`, `status`, `order` (next chain) and `switchOrder`, `nextSlug`.
- Head: `description` (also feeds og:description), optional `ogImage` (currently absent on all), `stylesheets` flags (`playCss`), `cacheBust` (global, one value).
- Opener: `heroImage`, `heroPos` (`--gp-pos`), `lead` (HTML, keeps `.key` spans and links), `meta` list of `{label, value}` (Genre, Engine, Language, Role, optional Build).
- Play block: `kind` (`none | embed | download`), `embed {src, title, backdrop}`, `download {label, href, caption}`, `itchUrl`, caption HTML.
- Switcher (global, not per page): per game `{slug, name, code, bannerSeed, titleIndex, tilt}`; the page passes only the current slug.
- Banner seeds and per-slug redlines key: `redlinesKey` (`case-<slug>`).
- Scripts: list of page scripts, in order, between the shared head list (util, xp, surge, pacer) and the shared tail (banner, shapes, barwear, redlines, back); flag for `embed.js`, `play.js`; `inlineScript` (VS, CN, SZ).
- Index card (so index.html can be emitted from the same record): `previewImage`, `previewClip`, `hook`, `line`, `props` (Engine, Language, Role, plus extras Year, Base, Music, Time), `card seed`, `card dataTitle`, `flip` (is-flip alternates).
- Bridge: `bridge-sites.js` name and gate use the same slug/name; not worth moving yet.
- Page-only body (stays hand-written): sections, figures, media. A generator would take the body as an HTML fragment per game (or a Markdown/HTML file) and wrap it.

Quick wins that touch HTML only: move the SZ room plan into one SVG using `<use>` or CSS rotation (halves 107 lines), generate CN FIG. 06 cells (about 280 `<i>` elements), unify blank-line and whitespace style (SZ 44, 47, 320-348, 451), give VS and CN stages the same wiring (`id`, `aria-live`), decide a pattern for the `Play.stage` and `Play.open` inline scripts (a `data-` attribute that `play.js` reads would remove three inline scripts), and add `og:image`.

Caveats: counts of figures and videos for CN and HL were taken from reading, not from grep counts; verify the VS/CN figure totals before planning around them. I did not open `css/`, `media/`, `tools/`, or the toy JS files beyond the grep hits listed.

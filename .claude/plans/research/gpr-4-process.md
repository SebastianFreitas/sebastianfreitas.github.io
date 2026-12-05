# gpr-4: process, rules and tools for the game-pages refactor

Researched 2026-12-04 from `main` = 9ae036c6. Read-only; nothing else changed.

## 1. State of the four sub-chat branches

All four sub-chat branches are already in `main` (each HEAD is an ancestor of main). None has unlanded commits, none has uncommitted files.

| Worktree | HEAD | Unlanded (`main..HEAD`) | `git status` | `.claude/handoff.md` | Specs on disk |
|---|---|---|---|---|---|
| gp-voidscape-700538 | 97746fd4 (main's 2nd newest) | none | clean | none | `.claude/specs/vs-fig-1..4.md` |
| gp-heavylight-5bf6a7 | 9ae036c6 (= main) | none | clean | none | 10: `hl-fix-fig2-gap`, `hl-fix-figs`, `hl-fix-switch`, `hl-fix-toy`, `hl-landing(-verify)`, `hl-postmerge-verify`, `hl-r2-no-drawings`, `hl-r3-toy-off-page`, `hl-r3-toy-off-tools` |
| gp-conclusus-946e77 | 284ca71e ("Sketch: Conclusus figures fault round") | none | clean | none | none, no `specs/` dir |
| gp-sector-zero-c85595 | 5b302d82 | none | clean | yes, 24 lines | none |

- Sector Zero's handoff (`gp-sector-zero-c85595/.claude/handoff.md:1,13-15`) is stale. It says "approved, ready to land (waits for the owner's 'land')" and gives `try.py claude/gp-sector-zero-c85595 --commit`. But 5b302d82 is already in main's log. Nothing is left to land.
- The same handoff (`:19-21`) holds three open items for the coordinator:
  - On phones the fixed switcher's letters sit over the right 16 px of every figure.
  - At 1440 the toy's `p.play-hint` crosses the bottom right corner of a figure.
  - The rules file lacks the owner's "one tiny red detail per figure" rule.
  - The third item is now in the rules file (`game-pages.md:73`, quoted 2026-12-04). The first two are still open.
- Conclusus has no handoff and no specs. Its last work was the "figures fault round" (284ca71e). It is the least documented chat, so its per-page facts live only in the rules file and the sync log.
- HeavyLight's handoff has been cleared. Its last version is at `side-session-notes/.../hl-r6-handoff.md`. It was waiting on a post-merge re-check, which has landed (main HEAD = 9ae036c6, "fake pixel-room toy removed").
- The two older shared-layer attempts are NOT ancestors of main:
  - `gp-s3-shared-b40771` (HEAD 8365b152) and `gp-s3-voidscape-toys-4f2d65` (HEAD 8ca9e263) show 20+ "unlanded" commits.
  - Main's 2be4b764 ("Game pages redesigned ... inline stage toys on all four pages") is a squash of that work.
  - Their commits therefore look unlanded to git but are content-landed by the squash. Treat both as dead, to be archived.
  - They are not in flight.
  - `gp-s3-voidscape-toys-4f2d65/.claude/specs/vt1-4.md` and `reports/vt1,vt2,vt3` are the only leftovers. They describe the stage toys.
  - Do not merge either branch.
- The coordinator's sync log is the real cross-chat memory: `C:/Users/Traff/AppData/Local/Temp/coordinator-6e304f/game-pages-sync.md` (139 lines, 35 KB). Each chat logs BEFORE and AFTER lines there.

In flight that a refactor would collide with:
- No sub-chat has work in flight in any of the four worktrees.
- `.claude/plans/game-pages-refactor.md` is untracked in the coordinator's checkout. It is the plan for this refactor.
- Collision history shows where it will hurt:
  - `.claude/rules/game-pages.md` conflicted on every merge of `main` into a page branch.
    - Conclusus merged `main` twice with conflicts in `game-pages.md` and `css/game-pages.css`.
    - HeavyLight's merge 8440ac22 conflicted in `game-pages.md` (two hunks: the Red line and the Diagrams bullets).
  - `css/game-pages.css`: per-page CSS sits mid-file, lines 118-450. That is about 330 lines of `case-*` rules for the four pages, and shared blocks follow. Counts of lines naming each page: voidscape 123, sector-zero 108, heavylight 70, conclusus 63.
  - Per-page CSS is the part that moves into per-page files.
  - Shared rules are 20-117, 451-906.

## 2. `.claude/rules/game-pages.md` (173 lines)

Section map:
- `:1-6` front matter (paths `projects/*.html`, `css/game-pages.css`, `css/play.css`).
- `:8-19` intro and G selector.
- `:20-56` Components (opener, sections, media, end nav, switcher, slots, measures).
- `:58-61` Spacing scale.
- `:63-69` Type roles.
- `:71-81` Red (the largest per-page record).
- `:83-90` Do and don't.
- `:92-100` Converting a page.
- `:102-110` Shoot and verify.
- `:112-135` "Added by s1-build-c (fold into the sections above ...)": an unfolded appendix.
- `:137-153` Diagrams (`gp-dia`).
- `:155-165` Stage toys.
- `:167-173` Copy.

Shared by all four pages:
- Components, spacing, type roles, do and don't, converting, stage-toy behaviour (`:157-163`), copy rules (`:167-173`).
- Diagram rules in `:142-153`: the one `.go` arrow, whole-pixel rail arrows, pictogram rules, 3 to 5 steps, caption format, phone behaviour.
- Red inventory in `:77-81`.
- Owner standing rules (see 5).

Per-page records (belong in a per-page file):
- Red `:73`:
  - VoidScape FIG. 01-04: hub numerals, FIG. 02 count numerals, FIG. 03 `.vs-tick`, FIG. 04 `.vs-cl::before`.
  - HeavyLight FIG. 02 and FIG. 03 (the `:73` text says FIG. 03 is the base-and-stack choice and FIG. 02 the time chart. The page has since renumbered; see below).
- Red `:75` is Conclusus-only: `gp-dia-flow` numerals, hub, FIG. 06 cells, FIG. 02 jump timings, FIG. 07 arrow.
- Diagrams `:139-140`: VoidScape FIG. 01-04 detail (`vs-board`, `vs-dmg`, `vs-offer`, the two prices kept off the page).
- Diagrams `:142` second half: Conclusus FIG. 01 `cc-parts`.
- Diagrams `:144`: Conclusus FIG. 05 `cc-beat`.
- Diagrams `:145`: Sector Zero FIG. 01 Edit stack.
- Diagrams `:148`: Sector Zero under rail.
- Opener `:24-29`: Conclusus `--gp-pos 85% 50%`.
- Opener `:113-128`: HeavyLight object-fit and `--gp-edge`.
- Stage `:164-165`: HeavyLight has no stage, VoidScape has two.
- Copy `:172`: Conclusus 1285 to 642.
- Missing today: a Sector Zero record. No Sector Zero FIG. 02-05 detail, including the new FIG. 04 shell cards or its one red mark. Its red is only in the sync log.

Stated more than once or contradicting:
- Red inventory repeated three times, in three versions. They disagree on whether diagram numerals count: `:77-81` lists only `.gp-det i`, `.embed-play::after`, `.gp-stage-label i`, `.go` and says "Nowhere else", while `:73` and `:135` add `.gp-dia-n`, `.vs-tick`, `.vs-cl::before`, the E-press mark. The "Nowhere else" sentence is false as written.
  - `:73` (the Red section's main paragraph),
  - `:77-81`,
  - `:135`.
- `.go` colour: `:77-79` says the `.go` arrows "in the end nav and as every diagram arrow" are always `var(--type-red)`. `:152` says diagram arrows are cream. `:73` says "the `.go` arrows in both are cream". `:41` says the switcher's `.go` is cream and turns red on hover. So the `.go` red/cream contradiction is real: end-nav `.go` is red (`:77`), diagram `.go` is cream (`:152`, `:73`), and the line at `:77-79` wrongly says every diagram arrow is red.
- FIG. 02 arrow exception: `:140` says the arrow is the hub-lane head, "not a `.go`", "the one diagram arrow outside the `.go` rule". That contradicts `:152` "Never a new arrow shape".
- Step counts: `:147` "3 to 5 steps (6 at most)" versus `:146` ("A flow of 5 or more steps").
- Stage toys: `:164` HeavyLight has no stage vs `:41-46` and `:162` ("Conclusus and HeavyLight toys"). The Stage toys section never says that three pages have one; VoidScape has two.
- Stale facts:
  - `?v=311` at `:17,94` (the actual is `?v=424`; `bump.py` rewrites every `?v=` anyway, so the rules should never quote a number).
  - HeavyLight "FIG. 03" at `:73` after the figures renumbered (the sync log: time chart FIG. 01, ending choice FIG. 02 in round 4; the round-5 revert restored the earlier list).
  - `:46`'s "none does now" for `minW`.
  - "Added by s1-build-c (fold ... when this file is copied)" at `:112` is a note to nobody; the fold never happened.
- "Reading from the toy's `main.children`" and "column box unchanged" repeat at `:34, 85, 90, 42` (four places).
- "Hub styling copy" at `:73` and `:139` and `:142` three times.
- Verify commands at `:102-110` repeat `.claude/project/verify.md` and are weaker than the tools now are (no `pagecheck`, no phone-width scenes).

Rules that describe markup a shared component should own (the refactor target):
- `:22-31` opener (`header.gp-head`, `div.gp-det`, `dl.gp-meta`): fixed class names, repeated by hand per page.
- `:37-40` end `nav.case-nav` (`a.gp-up`, `a.next.gp-next`).
- `:41-43` switcher: the longest paragraph in the file, four copies of the same markup, the "same on all four pages in site order" requirement, the per-page tilt table (SZ -3, VS +2, HL -1.5, CN +1).
- `:44-48` slots (`gp-figure`, `gp-stage`, `gp-facts`, `gp-nums`): markup is in CSS comments.
- `:77-78, 130-134` `.embed-play` and `.gp-next b` hover.
- `:139-153` diagram markup (`ol.gp-dia-flow`, `gp-dia-hub`, `gp-dia-stack`, rails, pictograms, caption): the markup is described only in prose; "Copy loop markup from `projects/voidscape.html` (FIG. 01)" is how it is shared today.
- The figure caption `<b>FIG. 0N</b>`, the sr-only sentence, and `aria-hidden` on decorative parts are required by specs but are not in the rules file (see 3).

## 3. What repeats across the sub-chats

Spec boilerplate (compare `vs-fig-2/3/4.md` and the `hl-*` specs):
- First line: "Work only in `<worktree>`. Sketch round: do not commit, no reviewer."
- Sections: Goal / Where / Read first / Constraints / Acceptance. `.claude/playbook.md:254-277` says under 40 lines; the specs run 38-40 lines but cram multiple paragraphs per line.
- "Read first `.claude/rules/game-pages.md` (Diagrams, Red, Type roles, Do and don't)": the same four section names every time.
- Constraint block copied per figure: red numeral = hub numeral style (`--type-head 700, 36 px, var(--type-red)`), mono 13 px labels, "sr-only: ...", "no inline style", "do not edit existing sheet rules", "under 900 px: stack".
- Acceptance block copied per figure: shoot at `1920,1440,1200,1100,768,390`, "no overflow, no text under 12 px", "look at w1920 / w1100 / w390 yourself", "`toyshot.py <page>` exits 0", "`git status --short` lists only the two files", "report the numbers, what you settled, the shot folder".
- The "other implementers edit the same two files at the same time, re-read before each Edit, never Write a whole existing file" caveat (HeavyLight fix specs).
- The "scratch goes outside the repo in N/..." line.
- Handoff boilerplate: sub-chat.md pointer, "never land", `NEEDS VERDICT:` first-line, coordinator id, sync log path, task file, "foreign edits: none".

Same faults found and fixed separately per page (from the sync log, handoffs and `hl-rev-faults.md`):
- Red-mark count and placement:
  - Sector Zero: "no forced numbers, use red to guide the eye" (2026-12-01, logged `9fde7082`).
  - Conclusus: "2 much red" on the red fan.
  - VoidScape: red moved from the end to "where reading starts".
  - HeavyLight: fix 03 numerals dropped.
  - Each page learned "one red per figure, at the look-first spot" separately, 2026-12-01 to 12-04.
- Forced step numbers on alternatives: HeavyLight FIG. 03 (Leave/Fight/Contract numbered 2-4), Sector Zero FIG. 02 and 04 numerals, VoidScape FIG. 03 ("forced step numbers"). Same fault, three fixes.
- A figure's outer arrow starting in open air: HeavyLight (fault 4 at 1920), VoidScape FIG. 01 lane fixes, Conclusus rail arrows ("whole pixels").
- Label too tight to the frame top: HeavyLight FIG. 03 (24 px, fix 40 px min).
- A section with no lead (HeavyLight Lamps), FIG. layout copied between two figures (HeavyLight 02/03).
- Phone: switcher chips covering the right edge of every figure: HeavyLight fault 2 (`hl-rev-faults.md:10`), Sector Zero handoff (`:20`, 16 px). Unfixed in shared code.
- Phone: toy hidden under 900 px (HeavyLight fault 1; `vs-idle` expects "hidden at 390").
- Toy hint line crossing a figure at 1440 (Sector Zero handoff).
- Copy not backed by the game code: HeavyLight (lift, trap, spikes), VoidScape (FIG. 02-04 wording, then "two prices stay off the page"), Conclusus "Lit platforms" rename, Sector Zero "Not public yet".
- Fake or imitated game art: HeavyLight pixel room; the rule now says "real game media or plainly ours". Check whether other pages have the same.
- Sub-12 px text and overflow in figures: `vs-fig-2` acceptance "no text under 12 px"; the same check is in `shoot.py`.
- Caption style, alignment of figure labels, hub numeral cut into the top line: copied from VoidScape FIG. 01 into Conclusus, HeavyLight, Sector Zero by hand.
- Merge conflicts in `game-pages.md` and `css/game-pages.css` on every landing (see 1).

Shoot scripts rewritten per chat (all Playwright, all start their own `http.server`):
- Notes folder: `hl-rev-shoot.py`, `hl-rev-shoot2.py`, `hl-rev-shoot3.py`, `m.py`, `shoot.py`, `shot1920.py`, `shot390.py`. Each hard-codes a repo path, a page and 1920/390. `shot1920.py` and `shot390.py` are 18-line twins.
- `Temp/vsshots/r1/shoot.py` (VoidScape): 51 lines, widths `1920,1440,1280,1200,1100,768,390` by argument, shoots every `main figure.gp-dia`, measures overflow, `.gp-dia-lbl` outside body, fonts under 12 px, `scrollWidth`, console errors. This is the most complete and already a prototype of the shared tool.
- `Temp/gpsz/` (Sector Zero's `chk.py`, `f1chk.py`, `fig*-1440/390.png`), `Temp/hlshot.py`, `Temp/vsshots/r1/sheets.py`: same again.
- The `hl-rev-shoot.py` `MEAS`-style overflow check, the walk-the-page scroll loop to fire lazy media, the `pg.on("console")` error list and the `box` printout appear in at least five of those files.
- Static `http.server` on a fixed port (8791, 8793, 8801) per script: collisions when two chats run at once. `nav-flows.test.py`'s `start_server` picks a free port; most of these do not use it.

Same verify commands every time:
- `py -3 tools/toyshot.py <page>` (every VoidScape spec).
- `py -3 tools/pagecheck.py projects/<page>.html [--phone]` (every HeavyLight spec).
- Flows `game-page-loads game-page-roundtrip links shell` plus `vs-*`/`cc-*` (landing rounds).
- `snap.py capture ... --only page` and `compare before after` on the page scenes. The full capture hangs on `bridge-void-*` and `genesis-*` here (HeavyLight handoff `:31`; Sector Zero `:19`, "53 of 81 failed twice"; also on main's code). Both chats arrived at `--only page` separately.
- `ffshot.py --path /projects/<p>.html --size 1920x1080` for the installed Firefox.
- The reviewer-light run on `git diff main...HEAD` for landing.

## 4. Verify tool set for a game page

Run from the checkout root. `PHONE` = 390x844 and `DESKTOP` = 1440x900 (`nav-flows.test.py:43-44`).

| Tool | Command for a game page | Checks | Time | Widths |
|---|---|---|---|---|
| `tools/pagecheck.py` | `py -3 tools/pagecheck.py projects/<p>.html` and `... --phone` (`--reduced-motion` is an option) | prints weight, perf (LCP, CLS, long tasks), `scroll` (sideways), `hidden`, `clipped`, `bare` (text with no container), `tilted`; exit 1 on any of scroll/hidden/clipped/bare above 0; no shots | seconds each | desktop 1440x900; phone is 375x667 (`pagecheck.py:116`), not 390 |
| `tools/toyshot.py` | `py -3 tools/toyshot.py <p> [--y PX\|FRAC] [--t MS] [--beat idle\|hover\|tp\|after]` (beat is Conclusus only) | a toy's canvas inked, no console or page error; writes `snapshots/toys/<p>-<y>.png`; HeavyLight prints "no stage", exit 0 | seconds | 1440x900 only (`toyshot.py:139`, `snap.new_ctx(browser, nav.DESKTOP, ...)`); never a phone |
| `tools/snap.py` | `py -3 tools/snap.py capture <run> --only page-<p>` (scenes `page-<p>-desktop`, `-phone`, and `-toy` for three pages), then `compare <before> <after>`; flags `--phone-width <px>`, `--reduced-motion`, `--root <dir>` | full-page PNG, clock stopped, same pixels or a diff PNG; a `page-*` scene fails on any console error (`verify.md:18-19`) | 1-6 s per scene with `--only`; the full set is 3.5 min but hangs on `bridge-void-*` and `genesis-*` | desktop 1440x900 and phone 390x844 (`scenes()` `snap.py:714-718`); `--phone-width` overrides the phone width for the whole run |
| `tools/nav-flows.test.py` | `py -3 tools/nav-flows.test.py game-page-loads game-page-roundtrip links shell` (+ `cc-*`, `vs-*`) | page loads as itself, own title, Back to Work, round trip, every internal link and asset answers 200 and `#anchors` exist (`links`), toy flows | seconds per flow; own server on a free port | per flow, usually 1440x900; `vs-idle` also 390 |
| `tools/ffshot.py` | `MSYS_NO_PATHCONV=1 py -3 tools/ffshot.py --path /projects/<p>.html --size 1920x1080 --scroll SEL --out PNG` | installed Firefox shot and window errors (Selenium; no console log, probe only) | ~10 s | any `--size` over 500 wide; never 390 |
| `tools/jscheck.py` | not for pages; `py -3 tools/jscheck.py js/pages/<x>.js --eval ...` | syntax and runtime in a headless page | seconds | 1440x900 canvas |
| `tools/bump.py` | `py -3 tools/bump.py` | not a check: rewrites every `?v=` to highest+1; `try.py` runs it (`try_project.before_commit`) | instant | n/a |
| `tools/try.py` | `py -3 tools/try.py <branch> [--path /url] [--port N] [--no-open]`, `--commit`, `--dry-run` | try or land a branch; it does no verification | n/a | n/a |

Phone-width scene per page: yes for all four, `page-sector-zero-phone`, `page-voidscape-phone`, `page-conclusus-phone`, `page-heavylight-phone`, full-page at 390x844 (`snap.py:714-716`). A phone TOY scene does not exist: `page-*-toy` is desktop only, and only for sector-zero, voidscape, conclusus (`:717`: heavylight excluded). `pagecheck --phone` is 375 wide.

Not covered today:
- Tablet widths, 768 and 1100, are not in any repo tool. Only a chat's own `shoot.py` (`1920,1440,1280,1200,1100,768,390`) reaches them; `snap.py` has no 768/1024 scene (`--phone-width 768` is possible but is a flag, not a scene).
- Wide desktop (1920 and 2560): `ffshot.py --size 1920x1080` by hand; snap and pagecheck stop at 1440. The opener art fade, the `--gp-pos` frame and the 1500 px switcher break are only looked at in these (`game-pages.md:22-29, 41`).
- Per-figure shots: no repo tool shoots figure by figure. Chats write their own.
- Figure-level assertions (overflow past `.gp-dia-body`, text under 12 px, arrow touches its card, red mark count per figure, `figcaption` starts with `FIG. 0N`, a `sr-only` sentence exists, no inline `style`, no `<style>`) are only in ad-hoc scripts (`vsshots/r1/shoot.py`) or by eye.
- Keyboard and focus: nothing tests tab order, focus-visible, the switcher's focus banner, or the end nav focus (rules `:41` and `:132` depend on focus styles).
- Reduced motion: `pagecheck --reduced-motion` and `snap.py --reduced-motion` exist as flags only, in no landing recipe.
- HTML validity: none. No tag-balance or attribute check, and the page has no `<style>` rule enforcement.
- Duplicate ids: none. `links` checks that `#anchors` exist, not that ids are unique.
- Link check: yes, `links` flow covers internal links and assets (200). External links (itch.io) are not checked.
- Console errors: covered in `toyshot` (exit 1), `snap` (`page-*` fail), `ffshot` (probe), and the chat scripts; `pagecheck` does not print them.
- Phone overflow under the switcher: the known unfixed fault is not asserted anywhere. `pagecheck` `scroll` only counts the document sideways scroll, not a fixed element over content.
- Phone toy: HeavyLight's phone toy was hidden (fault 1); `vs-idle` asserts "hidden at 390 wide". Nothing asserts what a phone user sees instead.
- Contrast: no check. Text `--gp-label` (#8f8878) on black is only trusted.
- `snap.py` "other scenes must be `same`" (the rules `:109`) needs a before capture from main (`verify.md:14-17`). The full run hangs, so the practical form is `--only page`. The rules file still says "every scene that is not `page-*` must be `same`", which cannot be run here today.

## 5. Owner standing verdicts a refactor must not undo

From the rules file, handoffs and sync log (quoted briefly):
- Look and style:
  - "my game boxes", "A tiny bit of red, breathing room", "professional"; no copy rewrite, toy untouched (`game-pages.md:10-13`).
  - "if you look at one of the graphics on voidscape i believe we use a tiny bit of red, i kinda wish they all looked as good as that one" (2026-12-01, `:73`; again `:75` for Conclusus).
  - "eveyr graph should have a tiny red detail to convey where they user shuld look first" (2026-12-04, `:73`). One red detail per figure, where reading starts, never where it ends.
  - "2 much red" on the Conclusus FIG. 07 fan (2026-12-01); only the arrow is red (`:75`).
  - "no forced numbers, use red to guide the eye in each graphic" (Sector Zero, sync log; numerals only where they are real counts or steps).
  - Red numeral choice for the hub: owner 2026-11-23 (`:73, 139`).
  - No banner unless mouse over the switcher (owner 2026-12-01, `:41`).
- Diagrams:
  - "the more diagrams the better imo, if it means less tetx easier to udnerstdn stuff it sjsut better" (2026-12-01, `:142`); never a bare strip of mechanic boxes (HeavyLight ladder rejected).
  - Stack design (2026-11-21, `:145`); Conclusus FIG. 01 approved 2026-12-01 (`:142`).
  - VoidScape FIG. 02-04: "All pass" (2026-12-04, `:140`); two prices stay off the page (FIG. 04 reroll price, FIG. 01 special run number).
  - Sector Zero: "the top down room can be lef thow i is" (2026-12-04, handoff `:4`): do not touch the top-down room figure.
  - HeavyLight round 5: figures "Right as they are", lamps clip "Stays under Lamps" (`hl-r6-handoff.md:5`).
- Real vs fake art:
  - "you need to remove all thos edumb images ... they arent form the agme they look very stupid", "trying to copy the games artstyle but failing at it", then "i wanted to remvoe the fake game images ... not the ones in our ownn ardstyle" (2026-12-04, `:143`). Own-style pictograms stay on all four pages, and no invented game art.
- Toys:
  - Toys are small things, "not a playable level" (2026-11-15, `:157`); "make them part of the text not just on the right side".
  - Toys and reading give no XP: "Bridge only" (2026-11-16, `:162`).
  - HeavyLight has no stage; never bring a toy back unless asked (`:164`).
  - VoidScape has two stages: "voidscape is suposed to have a weapon crafting thingy a map generator thingy and be able to shoot..." (2026-11-15, `:165`).
- Process (from `coordinator.md`):
  - "Clear and start chats again is the main goal ... And I wanted a way to aggregate all work" (2026-11-25, `:5`).
  - "i dont like how it keep making new chats" (2026-11-27, `:10`): one task, one chat.
  - "i was hoping the chats themselve would find faults and make them better while following the same logic on the 4 pages" (2026-12-04, Sector Zero handoff `:4`): the shared system must keep letting chats find faults themselves.
  - Landing only on the owner's typed "land <name>"; landing happens per milestone, not per page (HeavyLight handoff `:24`); nothing lands until the owner OKs it.
- Structure invariants from the rules (`:85-90`): no second `.back`, no wrapped sections (toys read `main.children`), never rename an `h2` a toy looks up, pages carry no `<style>`, `play.js` reads the column box, the switcher sits after `</main>` and never inside it.

## 6. Recommendations

### One shared spec template
Put it at `.claude/specs/_gp-template.md` (or `.claude/project/gp-spec.md`, referenced from the sub-chat brief). It carries every line the specs now repeat, so a page spec is only the Goal and the Constraints:
- Header: worktree path line; "Sketch round: do not commit, no reviewer"; "other implementers edit the same files: re-read before each Edit, never Write a whole file"; scratch path outside the repo.
- Read first: "game-pages rules, shared part, and `<page>` record" (fixed).
- Acceptance (fixed, from the template): `py -3 tools/gpcheck.py <page> --fig N` clean at 390/768/1280/1920; look at the 390 and 1280 PNGs; `toyshot` if the page has a stage; `git status --short` lists only the named files. Report the numbers and the PNG folder.
- Variable part only: Goal, Where (files and the figure), Constraints (content facts, e.g. the numbers and wording from the game).
- A checklist of the faults found separately so far (see 3): one red detail where reading starts, no forced numbers on alternatives, outer arrows touch their card, label at least 2.5rem from the frame top, section has a lead, copy backed by the game code, no fake game art, caption starts `FIG. 0N`, sr-only sentence, no inline style, phone figure not under the switcher.

### One shoot/verify command: `tools/gpcheck.py`
A single, Playwright-based tool replacing the notes folder scripts. Interface:
- `py -3 tools/gpcheck.py <page|all> [--widths 390,768,1280,1920] [--fig N] [--out DIR] [--root DIR] [--ff]`
- Starts its own free-port server with `nav.start_server` (never a fixed port).
- For each width (default 390, 768, 1280, 1920; 1100 and 1200 with `--tablet`) it:
  - loads the page, walks the scroll to wake lazy media, waits for fonts;
  - shoots each `main figure` (`.gp-dia`, `.gp-figure`, `.gp-stage`), the opener, and the end nav, named `w<width>_<page>_fig<N>.png`, plus a full-page shot;
  - runs the measurements already in `vsshots/r1/shoot.py` plus new ones: sideways scroll, any element past its figure body, text under 12 px, console and page errors, failed requests (status 400+), duplicate ids, `main > *` children (toy contract), exactly one `.back`, no `<style>`, no inline `style` outside the allowed one (`--gp-pos`), red count per figure (elements whose computed colour or background is `--type-red`, expected 1 ± listed), `figcaption` starts with `FIG. 0N`, an `sr-only` element in each figure, the switcher not overlapping any figure at phone widths, and Tab order reaching the switcher and end nav with a visible focus.
  - at 390 also runs `reduced-motion` once and prints the count of running animations.
- Exit 1 on any hard failure; soft items print as `note:`.
- `--ff` adds `ffshot.py` at 1920x1080 and 1280x800 for the same page. Wide 2560 is a one-off scene.
- Output is one summary line per width and one table per figure, small enough for an implementer to paste in its report. Time target: under 60 s per page.
- Reuse: import from `snap.py` (clock stop, `new_ctx`) and `nav-flows.test.py` (server), as `toyshot.py` and `pagecheck.py` already do.
- Add scenes to `snap.py` only: `page-<p>-tablet` at 768 and `page-<p>-wide` at 1920, so the landing compare covers all four widths. Give `toyshot.py` a `--phone` option, or make `gpcheck` check the phone toy rule ("hidden", or the HeavyLight fallback).
- Keep unchanged: `pagecheck.py`, `toyshot.py`, `jscheck.py`, `bump.py`, `try.py`; they already have their own jobs.
- Fix the snap full-capture hang first (`bridge-void-*`, `genesis-*`), or the landing recipe stays `--only page` and `verify.md` should say so.

### Rules structure
- `.claude/rules/game-pages.md`: only the shared part, about 100 lines. Fold the `:112-135` appendix into its sections. State red once (one list: where red may appear). Fix the `.go` colour contradiction and the step-count wording. Drop `?v=311`. Move markup out of prose into the component files (below) so the rule says "use `gp-opener`" and not "write these 6 elements".
- `.claude/rules/game-pages/<page>.md` (or `game-pages-<page>.md`), 15-30 lines each, with `paths: projects/<page>.html`: its figure list and numbering, each figure's one red detail, copy facts and prices kept off the page, opener `--gp-pos`, whether it has a stage, per-page CSS prefix. Created from the sections listed in 2. The Sector Zero record is missing today. Per-page files cannot conflict with each other, so the four chats stop colliding in the rules file.
- A rule entry carries its owner quote and date, as now. Keep that.
- Components as the single place for markup: `css/game-pages.css` keeps the shared parts only. Move per-page rules (lines 118-450) to `css/game-pages-<page>.css`, linked only on that page, keeping the `G[data-redlines="case-<page>"]` prefix. Four chats then edit four files.
- Opener, end nav and switcher markup should come from one generator, not four hand copies: a build step or a small JS include is the shared component. Without a build step (the site is static; no node), the options are a `tools/gpbuild.py` that fills a template into the four HTML pages (output committed), or a `js/pages/gp-shell.js` that injects the switcher, end nav and opener from a data-attribute. The first is safer for the toys (they read `main.children` at load) and for no-JS reading. This is a choice for the owner and the coordinator, not settled here.

### Safest migration order for four chats
No two chats may touch the same shared file at the same time. The files that collide today are `css/game-pages.css`, `js/pages/play.js` and `.claude/rules/game-pages.md`.
1. One shared chat first, alone, in its own worktree: it does the rules split, the new `tools/gpcheck.py`, the template, the per-page CSS file split (pure move, no value changes, proven by `snap.py compare` on all `page-*` scenes: every scene `same`), and any shared component. Land it before the page chats start. No page chat starts until that has landed (the coordinator's rule "tasks that touch the same files never run together", `coordinator.md:28`).
2. `play.js`: touched only by pages with a stage (VoidScape two, Conclusus one; HeavyLight and Sector Zero none). Do not refactor `play.js` in the page chats. Whoever owns the shared chat makes any `Play.stage` change; page chats only change `js/pages/<page>.js`. The shared contract (`report()` hook names, stage markup from the sheet comment, `minW`) is frozen for the migration; `toyshot.py`, `nav-flows.test.py` and `snap.py` change together with it (`game-pages.md:160`).
3. Then migrate pages one at a time, in this order: HeavyLight (no stage, smallest, only one `gp-dia` pair), Sector Zero (no stage, largest record, record file is missing), Conclusus (one stage, no specs on disk, add the page record from the file), VoidScape (two stages, the most per-page CSS, 123 lines, last). Each chat lands before the next starts, or the coordinator allows two at once only if they touch only their own `css/game-pages-<page>.css`, `projects/<page>.html`, `.claude/rules/game-pages/<page>.md` and nothing else. The cap is 3 chats (`coordinator.md:28`).
4. Merge `main` into the page branch before landing; then no conflicts in shared files, because they are not edited. Merge-driver `merge-cachebust.py` already handles `?v=`.
5. Each landing check is one command: `gpcheck.py <page>` plus `snap.py compare` on `--only page` plus the four flows. After the last page, one more `gpcheck.py all` and `snap.py compare` on the four pages at 4 widths.
6. Housekeeping before the shared chat: archive `gp-s3-shared-b40771` and `gp-s3-voidscape-toys-4f2d65` (not ancestors; squashed), the stale Sector Zero handoff, and decide the two open phone faults in 1 (switcher over figures, toy hint line at 1440) as part of the shared chat, as the shared sheet is theirs.

Open questions for the owner and coordinator: the generator vs JS-include choice above; whether `snap.py` should grow tablet and wide scenes (changes every future `snap` baseline); whether HeavyLight's phone toy fault (hidden stage) still applies after the stage was removed (it does not; the stage is gone).

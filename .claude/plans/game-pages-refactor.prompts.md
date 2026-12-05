# game-pages-refactor: go prompts

Five prompts for the game-pages coordinator to send. Plan:
`.claude/plans/game-pages-refactor.md` (on branch
`claude/bold-bouman-965ecd` until it lands). Order: prompt 0 alone; when
its branch has landed on `main`, prompts 1 to 4 at the same time (each
page chat touches only its own files); then prompt 5 to the shared-layer
chat. Every chat follows `.claude/project/sub-chat.md`. A chat reads
only its own phase sections plus Pass test, Constraints, Current state
and Carry forward, and adds a Carry forward line when it ends.

## 0 · Shared layer (a new chat, phases 1 to 4)

```
go: build the shared layer of plan game-pages-refactor, phases 1 to 4 in order. A fresh worktree from main; if .claude/plans/game-pages-refactor.md is missing, run `git merge claude/bold-bouman-965ecd` first. Read in that plan: Pass test, Scope, Current state, Constraints, then one phase section at a time (grep "### Phase <n>"); never the whole research folder. Follow .claude/project/sub-chat.md.
Owner, 2026-12-04: "I don't like how I have 4 repeating things ... make it as professional as possible. Responsive. No repeated code. Everything." He chose: a Python generator; every toy in the text column works on a phone, Sector Zero's background toy is removed; one shared scale, he judges before/after sheets; the homepage reads the same game data, share cards and video posters, a keyboard and a11y pass; no new check tool.
What you build: (1) tools/gpbuild.py + tools/gp/ (games.json, page.html, four <slug>.body.html) that write projects/*.html and the Work rows of index.html, with --check; first build reproduces today's pages byte for byte, then the opener and end nav move into the template. Never run bump.py: landing does. (2) css/game-pages.css as tokens and shared components, four css/game-pages-<slug>.css, one nested prefix per sheet, breakpoints 600/900/1200/1500 (the switcher's 1500 stays), container queries on the figures, phone switcher off the figures, focus outline. (3) js/pages/play.js without the removed toy and dead code, js/pages/game-page.js boot from figure.gp-stage[data-toy], the three stages by touch at 390 px, Play.bracket, defer, the tool lines that change. (4) rules split into a shared file and four page records, .claude/project/gp-spec.md, verify.md, MAP rows.
Capture the "before" runs of all four pages before any page edit (Constraints "Sheets"). Each phase: prepare specs, implement, verify with the phase's commands, reviewer, commit. After phase 2 send the four pages' strips at 390, 768, 1440, 1920 and end NEEDS VERDICT:. After phase 4 end DONE: with the branch; landing is the owner's "land <name>". Never edit a page chat's later work: the four page phases (5 to 8) are not yours.
```

## 1 · HeavyLight (chat gp-heavylight, phase 5)

```
go: migrate the HeavyLight page onto the shared layer, phase 5 of plan game-pages-refactor. Checkout C:/Users/Traff/Desktop/sebas/Portfolio/.claude/worktrees/gp-heavylight-5bf6a7 on branch claude/gp-heavylight-5bf6a7, worktree mode; run `git merge main` first (the shared layer must be on main: tools/gpbuild.py exists, else stop with QUESTION:). Read in .claude/plans/game-pages-refactor.md: Pass test, Constraints, Current state, Carry forward, "### Phase 5"; then .claude/rules/game-pages.md, .claude/rules/game-pages/heavylight.md and .claude/project/gp-spec.md. Follow .claude/project/sub-chat.md.
Touch only tools/gp/heavylight.body.html, css/game-pages-heavylight.css, media/heavylight/og.jpg, .claude/rules/game-pages/heavylight.md and the page gpbuild.py regenerates; never projects/heavylight.html by hand, never a shared file (a fault in one: QUESTION: to the coordinator).
Change: FIG. 01 hl-beam, FIG. 02 hl-lamps and FIG. 03 hl-pick onto the shared figure shape (the 13 :has(.hl-pick) rules become one modifier class), each proven `same`; the opener's 900-1099 art rule as a container query; every px font size, tracking and card width onto the tokens; .hl-itch gets the focus outline; .hl-labels must not overlap at 390 (wrap, never shrink); alt, aria-label and an sr-only sentence on every figure and clip; the share card og.jpg. No stage, never one; figures stay "Right as they are", the lamps clip stays under Lamps.
Verify with the phase's commands, reviewer, commit, then send the before/after strips at 390, 768, 1440 and 1920 and end NEEDS VERDICT:. After his pass end DONE: with the branch.
```

## 2 · Sector Zero (chat gp-sector-zero, phase 6)

```
go: migrate the Sector Zero page onto the shared layer, phase 6 of plan game-pages-refactor. Checkout C:/Users/Traff/Desktop/sebas/Portfolio/.claude/worktrees/gp-sector-zero-c85595 on branch claude/gp-sector-zero-c85595, worktree mode; run `git merge main` first (the shared layer must be on main: tools/gpbuild.py exists, else stop with QUESTION:). Your old handoff is stale: ignore it. Read in .claude/plans/game-pages-refactor.md: Pass test, Constraints, Current state, Carry forward, "### Phase 6"; then .claude/rules/game-pages.md, .claude/rules/game-pages/sector-zero.md and .claude/project/gp-spec.md. Follow .claude/project/sub-chat.md.
Touch only tools/gp/sector-zero.body.html, css/game-pages-sector-zero.css, media/sector-zero/og.jpg, .claude/rules/game-pages/sector-zero.md and the page gpbuild.py regenerates; never projects/sector-zero.html by hand, never a shared file (a fault in one: QUESTION: to the coordinator).
Change: sweep what the removed background toy left (owner, 2026-12-04: "those can be fully remvoed form the websit,e"); a sentence of copy that describes it is quoted to the owner, never rewritten. The room plan is drawn twice (svg.sz-land and svg.sz-port, about 44% of the page): write the shapes once in <defs> and draw both with <use>, only if both snap scenes stay `same`, else leave it (owner: "the top down room can be lef thow i is"). sz-room, sz-shell and sz-rec onto the shared figure shape; px font sizes onto the tokens (the 10 px room tag becomes 11, SVG text sizes stay); the room tags stay inside the plan at 390; aria-label and an sr-only sentence on every figure and the 5 clips; the share card og.jpg.
Verify with the phase's commands, reviewer, commit, then send the before/after strips at 390, 768, 1440 and 1920 and end NEEDS VERDICT:. After his pass end DONE: with the branch.
```

## 3 · Conclusus (chat gp-conclusus, phase 7)

```
go: migrate the Conclusus page onto the shared layer, phase 7 of plan game-pages-refactor. Checkout C:/Users/Traff/Desktop/sebas/Portfolio/.claude/worktrees/gp-conclusus-946e77 on branch claude/gp-conclusus-946e77, worktree mode; run `git merge main` first (the shared layer must be on main: tools/gpbuild.py exists, else stop with QUESTION:). Read in .claude/plans/game-pages-refactor.md: Pass test, Constraints, Current state, Carry forward, "### Phase 7"; then .claude/rules/game-pages.md, .claude/rules/game-pages/conclusus.md and .claude/project/gp-spec.md. Follow .claude/project/sub-chat.md.
Touch only tools/gp/conclusus.body.html, css/game-pages-conclusus.css, js/pages/conclusus.js, media/conclusus/og.jpg, .claude/rules/game-pages/conclusus.md, the cc-* flows in tools/nav-flows.test.py and the page gpbuild.py regenerates; never projects/conclusus.html by hand, never another shared file (a fault in one: QUESTION: to the coordinator).
Change: FIG. 01 cc-parts and FIG. 05 cc-beat onto the shared figure shape, proven `same`; the teleport stage on a phone (the shared layer built it: ghost on touch down, teleport on lift, a scroll never fires it): tune only what the strips show wrong, the stage head must fit 350 px, the status span gets aria-live="polite"; px font sizes and tracking onto the tokens (the 9 px becomes 11); FIG. 06's timeline goes on the sheet as it is; alt, aria-label and an sr-only sentence on every figure, the 5 clips, the picture and the embed; open the itch.io store link once and report what it answers (do not edit it); the share card og.jpg. FIG. 07 keeps only its arrow red.
Verify with the phase's commands (toyshot.py conclusus, desktop and --phone, and the cc-* flows), reviewer, commit, then send the before/after strips at 390, 768, 1440 and 1920 plus one phone shot of the stage mid-touch, and end NEEDS VERDICT:. After his pass end DONE: with the branch.
```

## 4 · VoidScape (chat gp-voidscape, phase 8)

```
go: migrate the VoidScape page onto the shared layer, phase 8 of plan game-pages-refactor. Checkout C:/Users/Traff/Desktop/sebas/Portfolio/.claude/worktrees/gp-voidscape-700538 on branch claude/gp-voidscape-700538, worktree mode; run `git merge main` first (the shared layer must be on main: tools/gpbuild.py exists, else stop with QUESTION:). Read in .claude/plans/game-pages-refactor.md: Pass test, Constraints, Current state, Carry forward, "### Phase 8"; then .claude/rules/game-pages.md, .claude/rules/game-pages/voidscape.md and .claude/project/gp-spec.md. Follow .claude/project/sub-chat.md.
Touch only tools/gp/voidscape.body.html, css/game-pages-voidscape.css, js/pages/voidscape-bench.js, js/pages/voidscape-mapgen.js, media/voidscape/og.jpg, .claude/rules/game-pages/voidscape.md, the vs-* flows in tools/nav-flows.test.py and the page gpbuild.py regenerates; never projects/voidscape.html by hand, never js/forge/* or another shared file (a fault in one: QUESTION: to the coordinator).
Change: the two stages on a phone (the shared layer built them: the bench as two bands in a 350 x 583 box with every target at 44 px pitch, the map with a two-row key in 350 x 219): tune only what the strips show wrong, both stage heads must fit 350 px; .vs-board gets aria-hidden like FIG. 03; px font sizes, tracking, lane and card widths onto the tokens; .vs-mods li stays inside its card at 1024 and 1150 wide; alt, aria-label and an sr-only sentence on every figure, the 5 clips and 4 pictures; the share card og.jpg. FIG. 02-04 are "All pass": their drawing and their one red detail do not change, and the two prices stay off the page.
Verify with the phase's commands (toyshot.py voidscape, desktop and --phone, and the vs-* flows), reviewer, commit, then send the before/after strips at 390, 768, 1440 and 1920 plus one phone shot of each stage, and end NEEDS VERDICT:. After his pass end DONE: with the branch.
```

## 5 · Close (the shared-layer chat again, phase 9, after the four pages landed)

```
go: close plan game-pages-refactor, phase 9. Your own worktree and branch; run `git merge main` first (all four page branches must have landed, else stop with QUESTION:). Read in .claude/plans/game-pages-refactor.md: Pass test, Constraints, Current state, Carry forward, "### Phase 9". Follow .claude/project/sub-chat.md.
Sweep every selector in css/game-pages*.css that no page uses, the leftovers of the removed toy, the MAP rows; run every Pass test command and report each exit code and number; reviewer on git diff main...HEAD. Strips and NEEDS VERDICT: only if the sweep changed a pixel; else end DONE: with the branch.
```

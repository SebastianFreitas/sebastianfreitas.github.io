# Game-page spec template (project-only)

The page chats copy this into `.claude/specs/<k>.md`. Fill only Goal, Where and Constraints; the rest is fixed.

```
# <k>: <page> <what>

Worktree: `<abs worktree path>` (every read and write here; never another checkout). Do not commit. Other implementers may edit the same files: re-read before each Edit, never Write a whole page. Scratch files outside the repo.

## Read first
- `.claude/rules/game-pages.md` (shared part) and `.claude/rules/game-pages/<slug>.md` (the page record)
- `.claude/plans/game-pages-refactor.md`: the page's phase section and `## Constraints`

## Goal / Where / Constraints
<variable: the goal, the files (`tools/gp/<slug>.body.html`, `css/game-pages-<slug>.css`, the page's JS), content facts from the game>
Pages are generator output: edit `tools/gp/*`, never `projects/*.html`.

## Acceptance (fixed; report each with numbers)
- `py -3 tools/gpbuild.py --check` exit 0
- `py -3 tools/pagecheck.py projects/<slug>.html` and with `--phone`: all 0
- `py -3 tools/nav-flows.test.py game-page-loads game-page-roundtrip links`
- `py -3 tools/toyshot.py <slug>` and `--phone` when the page has a stage
- `py -3 tools/snap.py capture <run> --only page-<slug>`, `<run>-768 --only page-<slug>-phone --phone-width 768`, `<run>-1920 --only page-<slug>-desktop --desktop-width 1920`; compare to the before run
- `git status --short` lists only the named files
```

## Fault checklist (the reviewer and the implementer check every figure)

- One red detail per figure, placed where reading starts; no forced step numbers on alternatives.
- Outer arrows touch their card; every arrow is the cream `.go` or a hub head.
- The label sits at least 2.5rem from the frame top.
- Every section has a lead (`h2 + p`); copy is backed by the game's code or media.
- No fake game art: real game media or plainly our own line-work.
- Caption starts `<b>FIG. 0N</b>`; each figure has an sr-only sentence; each clip, picture and embed has its alt or `aria-label`.
- No inline `style` (but `--gp-pos` and the two embed backgrounds), no `<style>` block, no type size or tracking off the scale.
- No figure sits under the switcher at phone width; no sideways scroll at 390.
- One `.back`; sections stay flat children of `main`; switcher after `</main>`.

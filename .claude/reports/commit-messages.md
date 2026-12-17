# Commit messages: review and proposal (2026-12-17)

Status: proposal, nothing edited yet. Most files below are in
`.claude/workflow.lock` (shared, synced from the claude-workflow master),
so they wait for the owner's OK.

## What the rules say today

| Where | Rule |
|---|---|
| `rules/workflow.md` Run 5 | A sketch round commits as `Sketch: <what>`. |
| `playbook.md` Run 6 | "the message describing the work (a squash takes the branch tip's message)". |
| `modes/worktree.md` Commit | "the tip describes everything this landing adds over `main` ... Other commits: a few words on what changed". |
| `skills/plan/run.md` 4.2 | "a message that describes the phase". |
| `tools/try_commit.py` `squash_message()` | Copies the tip's whole message, then appends "Squashed from <branch>:" with every subject on the branch. Checks nothing. |
| hooks | `review-guard.py` reads `-m` only to spot `Sketch:`. Nothing checks length, wording or the landing tip. |

There is no length limit, no shape (subject plus body), and the one
landing rule ("the tip describes everything") is prose that nothing
enforces.

## Problems found (last 200 commits on main)

1. **A sketch tip became the landing message.** 594cd8af (33 files,
   +3342/-334: five warlocks, the Hound, cshot figure mode) shows on main
   as `Sketch: Velindra floats right of the Hound in open sky`. Cause:
   the branch ended on a sketch commit, `squash_message()` takes the tip
   as is, and no step writes a landing message. The same thing landed
   `Sketch: switcher drops its GAMES label` (7d66a3c6), c2b20702 and
   c26f44fa: 13 `Sketch:` subjects on main.
2. **Subjects are paragraphs.** Median subject 208 characters, 103 of
   200 over 200, longest 3,652 (0ca3bb5d's subject is one 1,217-character
   line). GitHub Desktop's history list shows one line, so the owner
   reads the first ~60 characters and the rest is cut. There is no blank
   line, so there is no body.
3. **The squash list buries the message.** 594cd8af's body is 503 bullet
   lines: every sketch round (`Cadmus r12: r11's horn rotated 15 degrees`),
   every ledger and plan note (`Plan cadmus-polish: drop stale 'none'
   under Questions`), a Revert, and an earlier landing's message twice.
4. **Process words, not what changed.** Round numbers (`round 7`, `r60`,
   `cp2k`), decision codes (`D17`, `D24`), `(owner 2026-12-01)`,
   `Checked: 0 console errors ... Reviewed (reviewer: ...)` in the
   subject. These say how it was made, not what the owner sees.
5. **Notes-only landings read like features.** `Root ledger: r60 verdict
   (open hand good, ...)` (1b0dd450), `Ledger: Root r45 verdict ...`,
   `Plan game-pages-refactor: phases 3-4 done`: 20 such entries on main
   with no visible change on the site.

The good model already exists: 40a68085 `HUD right wing: prow, stern,
uplink, shield and tank instruments, composed in groups and drawn in
fills` with a blank line and six plain bullets (its squash list is still
long).

## The new rule (goes in workflow.md, a few lines)

> **Messages.** Subject: `<Area>: <what changed, as the owner sees it>`,
> 72 characters at most, no round numbers, decision codes, dates or
> file names. Then a blank line and at most 8 short bullets in plain
> words (tools and workflow last). **Landing:** before handing over
> Commit, add a landing commit (`git commit --allow-empty`) whose message
> covers everything the branch adds over `main`; `try.py --commit`
> refuses a tip that is a sketch, ledger, plan note or revert, a subject
> over 72 characters, or a subject already on `main`.

## Before and after (5 real messages)

1. **594cd8af**
   - Before: `Sketch: Velindra floats right of the Hound in open sky` + 503 bullets.
   - After:
     ```
     Mainland warlocks: all five redrawn, the Hound added

     - Mordrial: white hooded cape cut in three swept points over a tall blood-red robe; his fall crumples.
     - Cadmus: tattered red hooded wraith, one horn, open cloak with a bare void arm and bone claw.
     - Aelius: small bowed figure in a green shroud, hands clasped, gold clasp.
     - Velindra: hooded widow, robe hem split into eight black spider points; floats right of the Hound.
     - Hound: dog warlock in a worn hooded cloak, one side pose, walks home on the ground.
     - Tools: cshot.py figure mode (--fig, --pose, --pair, --thin).

     Squashed from claude/warlock-merge-a2830b: 57 build commits listed here, 150 sketch rounds and 296 ledger and plan notes not listed (the branch's own log keeps them).
     ```
     (Bullets from the branch's subjects; the chat that built it should
     check them. Main is pushed, so these rewrites are examples, not
     amends.)
2. **fbdc3fa5**
   - Before: one 608-character subject starting `Loading gate: an "Enter site" button and shorter repeat visits. The gate text is centred ...`
   - After:
     ```
     Loading gate: "Enter site" button, short gate on repeat visits

     - "Enter site" centred below the gate text; paper banner and tilt only on hover.
     - Any skip drops only the 3 s read hold; the gate still waits for the load (8 s cap).
     - Seen in the last 7 days, reload, back/forward or same-site referrer: short gate.
     - New localStorage key SEEN.
     ```
3. **0ca3bb5d**
   - Before: 1,217-character subject `HUD ship damage repair units (owner 2026-12-01): the red fill on each part ...`
   - After:
     ```
     HUD ship diagram: true damage per part, 5 repair units fix it live

     - Red fill per part is the real damage percent; hits add up.
     - Five units (2 welders, 2 patchers, 1 scanner) fly from a dock to damaged parts.
     - At 85% a part goes critical: red outline, flicker, blinking readout.
     - Readouts in a 2x2 grid clear of the HUD labels; reduced motion holds still.
     ```
4. **8fd90637**
   - Before: `Bridge HUD finish pass, round 7 (leftovers): air bars pulled inside the right margin and ...` (430 characters)
   - After:
     ```
     Bridge HUD: margins and labels tidied

     - Air bars inside the right margin; floor ends stop on the bay edges.
     - Sound monitor's foot fades into the sonar's.
     - "1 unread", sonar rim unit and o2 label moved or brightened.
     ```
5. **1b0dd450**
   - Before: `Root ledger: r60 verdict (open hand good, land the beat; chains beat approved, r60 shapes on Keep)`
   - After: `Root cutscene notes: open hand and chains beats approved` (notes only, no site change; `.claude/`-only landings are allowed a notes tip).

## Exact edits per file

**Shared (`workflow.lock`, need the owner's OK and a later sync to the master):**

1. `tools/try_commit.py`
   - New `check_landing_message(base, ref)` called in `land()` before
     `squash_message()` (also in `--dry-run`). Refuses, landing nothing,
     when the tip's subject:
     - matches the project's `NOT_A_LANDING` regex (default
       `^(Sketch:|Revert "|Plan [\w-]+:|([\w ]+ )?[Ll]edger:|WIP)`),
       unless every changed path is under `.claude/` (notes-only landing);
     - is over 72 characters;
     - equals a subject already on `main`.
     The refusal prints: the reason, the branch's commit count, and
     "The chat that built this branch adds a landing commit: `git commit
     --allow-empty -m "<Area>: <what changed>" -m "- ..."`, then run this
     again."
   - `squash_message()`: body = tip body; the "Squashed from" list keeps
     only subjects that are not sketch, ledger, plan or revert notes and
     not the tip itself, and ends with one count line, e.g. `150 sketch
     rounds and 296 notes not listed`.
2. `.claude/rules/workflow.md`: Run step 6 becomes "**Commit** by path as
   your mode says; messages and the landing commit: playbook "Commit
   messages"; landing on `main` waits for the owner's OK." Plus the
   five-line rule above in that playbook section, a one-line pointer here.
   (Keeps workflow.md small; the playbook holds the long form.)
3. `.claude/playbook.md`: new section "Commit messages" (the rule above,
   the five prefixes `try.py` refuses, one good example, why: GitHub
   Desktop shows one line; owner 2026-12-17). Run 6's parenthesis points
   to it.
4. `.claude/modes/worktree.md`, `cloud.md`, `shared.md`: the Commit
   paragraph's "The squash takes the tip's message ..." sentence becomes
   "Before handing over Commit, add the landing commit (playbook "Commit
   messages"); `--commit` refuses a sketch or note tip." (shared mode:
   the commit itself follows the same subject rule).
5. `.claude/skills/plan/run.md` 4.2: "a message that describes the
   phase" + "(playbook "Commit messages"; the plan's last phase adds the
   landing commit)".
6. `.claude/hooks/hooks_test.py`: cases for the new check (sketch tip
   refused, ledger tip on a `.claude/`-only branch allowed, 73-character
   subject refused, duplicate of a main subject refused, filtered squash
   list and count line).

**Project-only:**

7. `tools/try_project.py`: `NOT_A_LANDING` only if the portfolio needs
   more prefixes than the default (it does not today).
8. `.claude/project/sub-chat.md`: one line in the end-of-work steps:
   "before the Commit command, the landing commit (playbook "Commit
   messages")"; `.claude/project/coordinator.md`: "land <name>" refused
   for a sketch tip means send the chat back for its landing commit.

Not proposed: a hook that checks every `git commit` (sketch rounds would
need exemptions and the length only matters on main), and rewriting
main's history (it is pushed).

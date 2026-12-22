# Portfolio playbook: the project half of `.claude/playbook.md`

## Spec details

- **Rules:** drawing work copies the rules that apply from
  `.claude/rules/art-style.md`; readings from `.claude/rules/instruments.md`.
- **Verification:** never `serve.py` (it blocks). Browser behaviour:
  `py -3 tools/nav-flows.test.py <flows>`, which runs its own server and
  exits. There is no `node`: a passing flow is the syntax check.

## Commands

Local tools run with `py -3`; the cloud container has only `python3`.

- **Run:** `py -3 serve.py`, then `http://127.0.0.1:8765/` (the desktop
  Preview uses `.claude/launch.json`). The test tools pick free ports.
- **Cutscene frames:** `py -3 tools/gframes.py <run> [beat ...]` writes
  `snapshots/frames/<run>/<beat>.png`; `--scene <id>` takes that scene's
  beats and writes `<scene>-<beat>.png`.
- **Cutscene round shots:** `py -3 tools/cshot.py <scene> <round> --beat <id>
  [--t a,b --fps 12 | --at t1,t2] [--also beat:t] [--crop/--closeup x0,y0,x1,y1]
  [--dump "<js>"] [--eval "<js>"] [--evalfile <path>] [--fast (review clips on the GPU)] [--clip] [--root <checkout>]
  [--t a,b --grid (moving pixels inside each 1/12 s tick)]
  [--against <round> (pixels differing from that round's frames)]` steps the page
  and writes `snapshots/cshot/<scene>/r<round>/` (`sheet.png`, `closeup.png`,
  `data.json`, `clip.webm`, `frames/`); `--help` lists all options.
  Times count from the start of `--beat` and may run into later beats;
  stepping costs about 10 s per cutscene second, so start from the
  nearest beat. Rules for a round: `.claude/project/cutscene.md`.
- **Cutscene end-state baseline:** `py -3 tools/gframes.py --full
  5.5,9,12.4,13.4 <dir>` shoots 2000x1009 PNGs into `snapshots/<dir>/` at
  those `secs("break")` times (shake off; the sea settles at 9.49, the
  matter beat runs 3.45 to 12.95, the clash from 12.95). `py -3 tools/gframes.py --compare <dirA>
  <dirB>` prints changed pixels per frame. Baseline: `snapshots/end-baseline`.
- **JS check:** `py -3 tools/jscheck.py <files> --eval "<js>" [--shot
  out.png]` loads files in a headless page.
- **Toy check:** `py -3 tools/toyshot.py <page> [--y 0.4] [--t ms]`
  (exits 1 on a blank toy or a console error; read the PNG it names).
- **Cache-bust:** `py -3 tools/bump.py` rewrites every `?v=`. Who may run
  it depends on the mode.

## Coordinator: why

- Intro: every checkout reaches the same `board.json`
- Intro: Owner, 2026-11-21: "you put subchats doing it, so that you can write handoff and what not clear and continue those chats without me". 2026-11-25: "Clear and start chats again is the main goal ... any session parented by a weak model just doing this only. And I wanted a way to aggregate all work. Instead of jumping from chat to chat and getting lost."
- Intro: The thinking happens in the sub-chats.
- One chat per task: Owner, 2026-11-27: "i dont like how it keep making new chats".
- The board is my memory: (owner 2026-12-01: one coordinator per area)
- The board is my memory: (it was a duplicate or a `WAITING:`)
- This window: (the board holds the state)
- This window: they message this window's id
- Start: (owner 2026-12-16: "stop with this contant shit")
- Start: the app reuses archived folders
- Wakes: comes later (only when every chat is idle) and usually repeats it
- Looks: (two Rex rounds were lost to my reading, 2026-11-22)
- Clearing: (its turn or a helper has not ended)

## Coordinator: clearing

- "only ... one this session started" (an older coordinator's chat): ask him. On his yes `archive_session` it, and only if that worked start one chat in its folder (`start_session`, `cwd` = its folder, `use_worktree: false`) with the same go prompt, then `board.py add` the new session id. Never two live chats on one branch.
- `archive_session`: the hook refuses the first call; reissue it alone with exactly the quoted input. Live work cannot be archived. Then `py -3 tools/board.py drop <name>`.

## Coordinator: landing

- Land only on the owner's typed "land <name>" in this window (a click or an earlier window's go-ahead does not count). It stands: git-guard accepts it for that branch even after he types other messages, until the branch has landed (a later round needs a new order). Steps: playbook "Landing from the coordinator". After each `LANDED:` `SendMessage` that sub-chat once that its branch landed (it does playbook "Landed"), then `py -3 tools/board.py set <name> --state landed`. A forwarded "land it" to a sub-chat never passes; a go prompt says review only.
- Cutscene work lands per approved beat (`.claude/project/cutscene.md`, owner 2026-11-27): a cutscene chat's "Beat <beat id> is approved: land it now?" goes to him as one line that names the board row, "Beat <beat id> of <name> is approved: type `land <name>` to land it" (a "yes" or "land beat 3" lands nothing); on "land <name>" it lands like any branch, and the chat is not done: it carries on with the next beat on the same branch, so skip the `--state landed` step above until the chat says its last beat landed.
- Review: review-guard passes a branch over 150 lines or three files when a `reviewer` or `reviewer-light` ran on its tip in any window (merges of `main` since are fine). If it refuses, the sub-chat runs the reviewer on its branch; I never review.

## Coordinator: usage

- At the start and end of each sitting read `get_usage` (ToolSearch "select:mcp__ccd_session_mgmt__get_usage"), then run `py -3 tools/usage-log.py --week <n> --fable <n> --five <n>` and `py -3 tools/board.py pace --week <n> --left "<the weekly resetsIn>"`. That is a reminder only, never a limit: while usage runs ahead of the week the board prints one `usage ahead of pace: ...` line under its first line; pass it on to him in one line once per sitting, and change nothing.

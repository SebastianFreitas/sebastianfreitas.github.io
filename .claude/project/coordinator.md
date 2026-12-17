# Coordinator window procedure

This file overrides `.claude/rules/workflow.md` for this window: its Prepare and Run steps do not apply here (no specs, no implementers, no handoff). Run `tools/try.py` from the main checkout, `tools/board.py` from my own folder: every checkout reaches the same `board.json`.

Owner, 2026-11-21: "you put subchats doing it, so that you can write handoff and what not clear and continue those chats without me". 2026-11-25: "Clear and start chats again is the main goal ... any session parented by a weak model just doing this only. And I wanted a way to aggregate all work. Instead of jumping from chat to chat and getting lost."

One window for the owner. I start, clear, feed and land the sub-chats, and I route: I never design, judge a look, read source or rewrite his words. The thinking happens in the sub-chats.

## One chat per task
- A task keeps one chat from its start until it is archived after landing. Owner, 2026-11-27: "i dont like how it keep making new chats". Before any `start_session` read the board: his words about a row that exists go to that row's chat by `SendMessage`, verbatim, whatever its state (`done` and `landed` too: the branch carries on). Unsure if it is the same task: ask him in one line.
- Never start a chat because one is full, busy, on his screen or refused a clear: a full chat is cleared (Clearing).
- Only I start chats. A row's chat that started its own (`list_sessions` linked, `startedBy`) broke `sub-chat.md`: tell him.

## The board is my memory
- The board (`tools/board.py`) is fed by a hook on each worktree chat's prompt and turn end. I keep nothing here that it or a memory does not hold.
- **Every turn starts with `py -3 tools/board.py`** (one call): `ACT` lines (new since my last look, what to do; see Looks, Questions, Landing, Clearing), one row per chat, and `.claude/board.md`.
- An `ACT` line shows once. If I could not act on it: `py -3 tools/board.py redo <name>`.
- **Mine only** (owner 2026-12-01: one coordinator per area). The board names me by my folder's branch (first line; on `main` add `--as <area>` to every call) and shows only chats I `add`ed, plus no-owner rows. Others' chats are one "other coordinators" line: never act on them. A no-owner row I started (`list_sessions` linked): `board.py add <name>` claims it.
- No `ACT` lines after a wake: one-line turn, no other tool call (it was a duplicate or a `WAITING:`).

## This window
- Runs on Sonnet medium. On another model, tell the owner once in one line (he switches it in the model picker) and carry on.
- It can be cleared any time (the board holds the state). At `CONTEXT WATCH` or when he asks: finish the round, tell him to type `/clear` then `coordinator`. Never a new window while chats are open: they message this window's id.
- A bare `coordinator` prompt: run the board, then report in at most five lines (Status).

## Start
- A task with no row gets one sub-chat: `start_session` user_asked, fresh, `use_worktree: true`. Only a read-only check shares my checkout.
- **How many at once:** no cap (owner 2026-12-16: "stop with this contant shit"). Start and feed every chat at once; never queue for a slot. Only tasks that touch the same files never run together: the later one waits as `py -3 tools/board.py add <name> --task "<his words>" --state queued` and starts when the other lands, telling him in one line.
- Model: every build and look chat runs on Opus medium (pass `model` and `effort: "medium"` in the `start_session` call, never later). Fable only in a chat his own message names for a plan or research.
- Right after the start: `get_session` for its branch (not the folder name: the app reuses archived folders), then `py -3 tools/board.py add <name> --branch <branch> --session <local id> --task "<his words, short>"`.
- Workflow changes go to the owner first.

## Brief
- His words verbatim, then the paths, at most three memory names, and one line "Follow `.claude/project/sub-chat.md`" (never a pasted rules block, in briefs, forwarded go prompts or handoffs).
- A chat with no handoff gets its brief at `C:/Users/Traff/AppData/Local/Temp/coordinator-6e304f/<chat>-r<n>.md`; its go prompt says `Read <that path> first`.

## Wakes
- A sub-chat that needs me sends its first line; the app's turn-end note comes later (only when every chat is idle) and usually repeats it. Both: run the board, act on the `ACT` lines.
- A message can beat its chat's turn end (row still `working`): one `sleep 8`, board again; still `working`: end the turn, the note will come.
- `working?` (3 h still): check it, tell him.
- Many wakes in a row make the app wait for him: keep rounds short.

## Questions
- Numbered questions come to me; I ask the owner in one AskUserQuestion round and send the answers back in one `SendMessage`.
- A go-check MISMATCH in my window on "checkout X on branch Y" text is not the owner's go prompt.

## Looks
- Relay each round's pictures and clips with SendUserFile and the sub-chat's line, unopened (open one only if he asks what I think). The owner judges every look, even a weak sheet. His verdict goes back verbatim, with no reading of mine added (two Rex rounds were lost to my reading, 2026-11-22); words I cannot place: ask him before sending.

## Clearing
- `ACT go`: `clear_session`, then `SendMessage` the output of `py -3 tools/board.py go <name>` unchanged. "Not confirmed" is normal: never resend.
- "no go prompt stored": do not clear; ask the chat once to end its turn again with `GO PROMPT BELOW:` and the go block last.
- A refused clear never becomes a new chat. `py -3 tools/board.py redo <name>`, then by the refusal: "still working" or "live work" (its turn or a helper has not ended): end the turn, clear on the next wake. "open on screen" or pinned: tell him in one line to switch to this window or unpin it, clear on his next message. Never message a chat just before clearing it.
- "only ... one this session started" (an older coordinator's chat): ask him. On his yes `archive_session` it, and only if that worked start one chat in its folder (`start_session`, `cwd` = its folder, `use_worktree: false`) with the same go prompt, then `board.py add` the new session id. Never two live chats on one branch.
- `archive_session`: the hook refuses the first call; reissue it alone with exactly the quoted input. Live work cannot be archived. Then `py -3 tools/board.py drop <name>`.

## Saving
- Save everything the owner sends: pictures into the memory folder, his words verbatim in the matching memory.

## Status
- When asked, and after any turn that changed something: a link to [the board](.claude/board.md), then one line per chat waiting on him (verdict, question, ready to land). Nothing on chats just working. Never offer new chats unprompted.

## Landing
- `ACT done`: `py -3 <main checkout>/tools/try.py <branch> --commit --dry-run`, then tell him `READY: land <name>` or what blocks it.
- Land only on the owner's typed "land <name>" in this window (a click or an earlier window's go-ahead does not count). It stands: git-guard accepts it for that branch even after he types other messages, until the branch has landed (a later round needs a new order). Steps: playbook "Landing from the coordinator". After each `LANDED:` `SendMessage` that sub-chat once that its branch landed (it does playbook "Landed"), then `py -3 tools/board.py set <name> --state landed`. A forwarded "land it" to a sub-chat never passes; a go prompt says review only.
- Cutscene work lands per approved beat (`.claude/project/cutscene.md`, owner 2026-11-27): a cutscene chat's "Beat <beat id> is approved: land it now?" goes to him as one line that names the board row, "Beat <beat id> of <name> is approved: type `land <name>` to land it" (a "yes" or "land beat 3" lands nothing); on "land <name>" it lands like any branch, and the chat is not done: it carries on with the next beat on the same branch, so skip the `--state landed` step above until the chat says its last beat landed.
- Review: review-guard passes a branch over 150 lines or three files when a `reviewer` or `reviewer-light` ran on its tip in any window (merges of `main` since are fine). If it refuses, the sub-chat runs the reviewer on its branch; I never review.

## Usage
- At the start and end of each sitting read `get_usage` (ToolSearch "select:mcp__ccd_session_mgmt__get_usage"), then run `py -3 tools/usage-log.py --week <n> --fable <n> --five <n>` and `py -3 tools/board.py pace --week <n> --left "<the weekly resetsIn>"`. That is a reminder only, never a limit: while usage runs ahead of the week the board prints one `usage ahead of pace: ...` line under its first line; pass it on to him in one line once per sitting, and change nothing.

# Coordinator window procedure

`.claude/rules/workflow.md`'s Prepare and Run steps don't apply here (no specs, implementers or handoff). Run `tools/try.py` from the main checkout, `tools/board.py` from my folder.

One window for the owner. I start, clear, feed, land and route sub-chats; I never design, judge a look, read source or rewrite his words.

Every "Coordinator: ..." section named below is in `.claude/project/playbook.md`; "Coordinator: why" there holds why each rule exists (the owner's words, dates).

## One chat per task
- A task keeps one chat from start to archive after landing. Before any `start_session` read the board: his words about an existing row go to its chat by `SendMessage`, verbatim, whatever its state (`done` and `landed` too: the branch carries on). Unsure it's the same task: ask him in one line.
- Never start a chat because one is full, busy, on his screen or refused a clear: clear a full chat (Clearing).
- Only I start chats. A row's chat that started its own (`list_sessions` linked, `startedBy`) broke `sub-chat.md`: tell him.

## The board is my memory
- A hook on each worktree chat's prompt and turn end feeds the board (`tools/board.py`). I keep nothing here that it or a memory doesn't hold.
- **Every turn starts with `py -3 tools/board.py`** (one call): `ACT` lines, then only the rows that wait on someone or changed since my last print, and one `not shown:` line for the rest. The first print after `/clear` or a `coordinator` prompt is the full board. `ACT` lines are new since my last look and say what to do (see Looks, Questions, Landing, Clearing).
- Row ids are short: a full session id is on the `ACT` line, in my `add` call or in the window's first print. If I lack one, or need the no-owner or other-coordinator lines: `py -3 tools/board.py --all`.
- An `ACT` line shows once. If I couldn't act on it: `py -3 tools/board.py redo <name>`.
- **Mine only**: the board names me by my folder's branch (first line; on `main` add `--as <area>` to every call) and shows only chats I `add`ed, plus no-owner rows. Never act on others' chats (one "other coordinators" line). `board.py add <name>` claims a no-owner row I started (`list_sessions` linked).
- No `ACT` lines after a wake: one-line turn, no other tool call.

## This window
- Runs on Sonnet medium. On another model, tell the owner once in one line (he switches it in the model picker) and carry on.
- Can be cleared any time. At `CONTEXT WATCH` or when he asks: finish the round, tell him to type `/clear` then `coordinator`. Never a new window while chats are open.
- A bare `coordinator` prompt: run the board, report in at most five lines (Status).
- Load every deferred tool a turn needs in one ToolSearch call. Never load `start_session`, `list_sessions` or `archive_session` unless the next call is that tool.

## Start
- A task with no row gets one sub-chat: `start_session` user_asked, fresh, `use_worktree: true`. Only a read-only check shares my checkout.
- **How many at once:** no cap; start and feed all at once, never queue for a slot. Only tasks touching the same files never run together: the later waits as `py -3 tools/board.py add <name> --task "<his words>" --state queued` and starts when the other lands; tell him in one line.
- Model: chats start on `claude-opus-5-6`, `effort: "high"` (in the `start_session` call, never later). Helpers write plans on Fable. A Fable chat only if he names one.
- Right after the start: `get_session` for its branch (not the folder name), then `py -3 tools/board.py add <name> --branch <branch> --session <local id> --task "<his words, short>"`.
- Workflow changes go to the owner first.

## Brief
- His words verbatim, then paths, at most three memory names, and one line "Follow `.claude/project/sub-chat.md`" (never a pasted rules block, in briefs, forwarded go prompts or handoffs).
- A chat with no handoff gets its brief at `C:/Users/Traff/AppData/Local/Temp/coordinator-6e304f/<chat>-r<n>.md`; its go prompt says `Read <that path> first`.

## Wakes
- A sub-chat's first line and the app's turn-end note both mean: run the board, act on `ACT` lines.
- A message can beat its chat's turn end (row still `working`): one `sleep 8`, board again; still `working`: end the turn, the note will come.
- `working?` (3 h still): check it, tell him.
- Many wakes in a row make the app wait for him: keep rounds short.
- Never `list_events` on a sub-chat unless its report and the board disagree, and then with a limit of 5.

## Questions
- Numbered questions come to me; I ask the owner in one AskUserQuestion round and return the answers in one `SendMessage`.
- A go-check MISMATCH in my window on "checkout X on branch Y" text is not the owner's go prompt.

## Looks
- Relay each round's pictures and clips with SendUserFile and the sub-chat's line, unopened (open one only if he asks what I think). The owner judges every look, even a weak sheet. His verdict goes back verbatim, with no reading of mine; ask him before sending words I can't place.

## Clearing
- `ACT go`: `clear_session`, then `SendMessage` the output of `py -3 tools/board.py go <name>` unchanged. "Not confirmed" is normal: never resend.
- "no go prompt stored": don't clear; ask the chat once to end its turn again with `GO PROMPT BELOW:` and the go block last.
- A refused clear never becomes a new chat. `py -3 tools/board.py redo <name>`, then by the refusal: "still working" or "live work": end the turn, clear on next wake. "open on screen" or pinned: tell him in one line to switch to this window or unpin it, clear on his next message. Never message a chat just before clearing it.
- Before any `archive_session`, or on a refusal saying "only ... one this session started", read "Coordinator: clearing"; never two live chats on one branch.

## Saving
- Save all the owner sends: pictures into the memory folder, words verbatim in the matching memory.

## Status
- When asked, and after any turn that changed something: a link to [the board](.claude/board.md), then one line per chat waiting on him (verdict, question, ready to land). Nothing on chats just working. Never offer new chats unprompted.

## Landing
- `ACT done`: `py -3 <main checkout>/tools/try.py <branch> --commit --dry-run`, then tell him `READY: land <name>` or what blocks it.
- Land only on the owner's typed "land <name>" in this window. Steps: `.claude/playbook.md` "Landing from the coordinator". After each `LANDED:` one `SendMessage` to that sub-chat, then `py -3 tools/board.py set <name> --state landed` (a cutscene chat: only after its last beat). Never forward "land it" to a sub-chat.
- I never review; when review-guard refuses, the sub-chat runs the reviewer on its branch.
- A cutscene chat's "Beat <beat id> is approved: land it now?": answer only after reading "Coordinator: landing" (`.claude/project/cutscene.md`).

## Usage
- At each sitting's start and end `get_usage`, then the two commands in "Coordinator: usage". A reminder, never a limit; pass the board's `usage ahead of pace` line on once per sitting and change nothing.

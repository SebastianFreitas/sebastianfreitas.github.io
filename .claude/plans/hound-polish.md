# hound-polish

Stage: done (the still, approved 2026-12-16; motion is a later task, after the five warlocks have landed)
Started: 2026-12-15
Procedure: `.claude/skills/plan/interview.md` (the interview), then `run.md` (state in `.claude/plans/hound-polish.state.md` while running).
Path: full
Size: at most 20 KB (10 KB on the light path), each phase at most 2.5 KB (interview.md "Plan size")
Interview: A done · 7 asked · B done · 10 asked · C done · 10 asked (phases question not asked, D26) · ready gate passed 2026-12-15 · missed: the back-leg shape was never shown as a picture before the rough (D31) · missed: can the look-judge run headless (phase 2 blocker)
Questions: ask

Planning runs in a chat the cutscene coordinator started (`.claude/project/sub-chat.md`): questions are never asked through `AskUserQuestion` here; the manager ends the turn with them numbered, its own pick first. Planned on Fable high, built later on Opus.

## Brief (owner's words, verbatim)

Owner, 2026-12-15, verdict on the r5 scene sheet (`hound-r5-sheet.png`), relayed verbatim by the coordinator:

> the dog needs mroe work and make him creepier the feet sucks nails or whateevr suck ass, a lot suck ass, so that session shoudl restart clear and what not intoa  fable high making a plan to make this better and then it builds it on opus

The coordinator's `/plan new` line (the coordinator's words, not the owner's):

> make the Hound (the dog warlock) better after the r5 verdict: creepier, new feet and claws on both poses, and the 7 faults named on the r5 sheet; plan on Fable high, build later on Opus.

The 7 faults named to the owner on the r5 sheet (the previous window's words; he answered with the verdict above):

1. The ragged lope cloak reads close to feathers or a wing at scene size.
2. The lope mantle's forked strips read close to a fur mane.
3. The lope hind skirt is a boxy block over the thigh.
4. The crouch snout is thin, closer to a baboon's than a hound's.
5. Legs and tail are lighter than r4 but still the weakest read in the scene (they merge with the red trunks and dark ground).
6. The grey is still the lightest shape (he was told it stays).
7. The fall frame (fall:3.0) hides the head behind Velindra's purple robe, in r4 as well.

Earlier owner words that still stand are in the ledger `.claude/cutscene/hound.md` (Words, Keep, Never): same colours as Obrokxus, "les shuman than the others", red eyes, the cloak covering more of the body like the other warlocks ("i like the direciton" on the r4 full cloak).

## Pass test (what "done" means; the owner 2026-12-15: "Yes, that is the test"; the crouch wording went with D33)

Seeing the scene at its real size, a viewer must be able to say:

1. "That is a dog-thing in a cloak": not a man in a hood (r4), not a grey wolf (r5), standing in `fifth` and on the move in `return`.
2. "He is the creepy one of the five": beside the four robed warlocks he is the figure that unsettles.
3. "I can see his feet and claws, and they belong to him": they read as feet with claws at scene size, not as rake tines or specks, and are not lost in the ground.

Judged by the `look-judge` on the scene frames `fifth` 9.6, `return` 2.0 and 3.4, `fall` 3.0 and 2.5, as 3x crops, r6 left, never on the drafts alone. The motion is the owner's, on the clips. His verdict is final.

## Scope

- In: `js/genesis/genesis-titans.js` (`HOUND`, `houndKit`, the two pose functions become one `houndSide`, the two pose calls inside `F.drawHound`); `genesis-saga-state.js` (his place in `fifth`, `hGo`, `hGait`, `hTurn` in, `hRun` out); `genesis-saga.js` (the options of his one `F.drawHound` call); `genesis-ritual.js` (`target`'s x); the ledger `.claude/cutscene/hound.md`; scratch in W, never committed.
- Out (stays exactly as is): `F.drawHound`'s signature, alpha and tilt; his size (0.10 of the frame height), path, speed, timing, draw order, facing and the label "THE HOUND"; `nestU`, the nest and the orbs; the other four warlocks, Obrokxus, every other beat; everything in `tools/`; `.claude/MAP.md` (no new file or export).

## Current state (2026-12-15; anchors drift, grep the names)

- `genesis-titans.js`: `HOUND`, `HOUND_UP`, `houndKit`, `houndCrouch`, `houndLope`, `F.drawHound` (:508) at the end of the file. HEAD draws draft 6 (r6).
- `genesis-saga.js` :71 `hH`, `hX`, `hYFoot`; :121 the one caller, passing `run`, `jaw`, `lope`.
- `genesis-saga-state.js`: `air` :33, `DUEL_U` :40, `nestU` :294, `hU` :303, the `fall` block :306, the `return` block :312, `hRun` :369, the return object :408.
- `genesis-ritual.js` `target` :12: the souls' end point; its y already goes from the nest to his chest by `S.hBorn`.

## Open items

None.

## Decisions (D1-D20 are folded into Scope, Constraints, the phases and research 01 and 02)

- D21 Owner 2026-12-15: "you keep asking me questrions but i have no images for reference" (Constraints, Pictures).
- D22 The run stops for his verdict on the rough by run.md's defer (phase 2 step 8; D21; recommended taken).
- D23, D25 superseded by D35.
- D24 A rough verdict that only tunes is built in phase 3; one that redraws a part goes back to the plan chat (same mark).
- D26 The phases question and the last "park or take recommended" question were not asked (D21; the first built look goes to him as a picture first). Recommended taken: the four phases stand; `Questions: ask`.
- D27 (from the round-1 build review and r5's frames; research 01 "Checks"): hem 0.52, planted-hand tips moved, crawl joints and path spelled out. The tone fallback stays `nearH`, tried second (it beats r5's reds and a darker `body` there).
- D28 (from the round-1 design and art reviews, `art-style.md`, research 02): light from screen left on both facings; tail and digits flat; the faceless head stays as agreed, the judge is asked whether it reads differently from the warlocks' hoods, and on a NO the owner picks from a picture sent with the rough.
- D29 (from the second build review; run.md "Answer"): a look the judge blocks is committed first, and his answer starts phase 3, never phase 2 again (Constraints, Blocked and restarts). The clip is shot after the last look check.
- D30 (auto, phase 1): the stride check's clamp shift was 0.021 (limit 0.02); the table's fallback taken, ankle lift 0.03 to 0.01; now 0.003.
- D31 Owner 2026-12-15 on the r6 rough sheet (relayed by the cutscene coordinator, verbatim): "the hound looks weird, not sure i like the backlegs, well keep working on it". By D24 this redraws a part (back legs) and is not a tune: back to the plan chat, not phase 3. "Weird" is unspecified: ask him what, with r6 beside sketches (D21). His verdict stands in for the unrun judge on r6 (D29).

- D32 Owner 2026-12-15 on the r7 option sketches (relayed by the cutscene coordinator): back legs "A wide squat", crawl head "2 side hood". The r7 pictures stand as the rough he said yes to: phase 3 builds them with the motion. This replaces the knees level with the hood and above the back, the 0.76 shin and the hanging cloth muzzle (pieces 2 and 4, research 01 tables "Crouch" and "Crawl" for legs, feet, arms and head, D25's half-stride): `W/draft7.js` and "The crawl's gait" below win over research 01.

- D33 Owner 2026-12-15, after D32 (relayed by the cutscene coordinator, verbatim): "we doing soemthing wrong ewith the dog why does he have a frotn pose and a side pose? ditch front pose no other character has that its just extra work for novhting. and a reminder for all warlcok chats, everywarlock is wearing a cloack, thats what we drawing a creature with a hoioded cloack, i say this so it hopefully stops this weird shit witht he arms and how no cloacks have like idk hwo to call it a place where they would close or not you could see belly and what not because of how wearing one of these cloack is,"
  So: the front crouch goes, one side-on drawing plays in `fifth`, `return` and `fall`; and he is a creature WEARING a hooded cloak. It overrides every crouch row, D32's crouch half, and "elbows through the cape".

- D34 Owner 2026-12-15 on the r8 rough (relayed by the cutscene coordinator, verbatim): "Is this the Hound to build and make move?": "Yes, build it"; "Move him a little to the right so the orb no longer covers his face?": "Move him right".
  So: phase 3 is built round `W/draft8.js` (one pose, all three beats; `houndCrouch` goes) and he stands further right in `fifth`, which puts `genesis-saga-state.js`, `genesis-saga.js` and `genesis-ritual.js` `target` in scope for that and for his step.
- D35 (auto, plan chat): his step follows the ground he covers, so a planted foot stays put: a slow crawl at both ends of `return`, a low bound in the middle (up to 2.4 h a turn), the cloak streaming; one fixed order of feet. The way home is 17.6 h in about 5 s and his timing is not ours to change, so a crawl all the way would slide. Not asked: he judges it on the clip, and the report says "the walk home is as fast as before, so in the middle he bounds". Numbers: research 04.
- D36 (auto, plan chat): "right" = 0.033 u (64 px), where the hood clears the left orb's halo by about 5 px; fallback 0.040.
- D37 (auto, run): the look-judge FAILs statement 3 on `return` (dark feet on dark ground, no claw reads; r6 showed claws) and two sheet crops miss him (return 3.4, fall 2.5 close; `--widen` did not reach them). Neither is a fix trigger of phase 3 step 4 (limbs, face, souls all PASS), and the paws are the r8 pose he approved: named for him on the clips, not fixed. Report: `.claude/specs/reports/hound-r10-judge.md`.

- D38 Owner 2026-12-15 on phase 3 (relayed by the cutscene coordinator, verbatim): "Why are we making animations dude. The dogs main sprite is not even close to good enough". So the r8 pose's yes was a yes to a rough, not to a finished sprite: no motion work until he approves a finished still. D35's walk is parked, not deleted.
- D39 Owner 2026-12-15 (same relay, verbatim): "The goal is to have the cloack style into the dog as well but might be different". Method: `.claude/project/cadmus-method.md` in the worktree `jovial-hamilton-029c60`.
- D40 (auto, plan chat): the still is redrawn as draft 12 (`W/draft12.js`, specs `hound-r11a` to `hound-r11d`): one cloak from the hood to a trailing torn hem in three flat ash values, near-black inside, a lean hound under it that uses the whole 1.0 h (he filled 0.79 h), bare dark red legs, two red bands, pale claws, one red eye. Replaces the drawing of D32 to D34; his place (D36) stays.
- D41 Owner 2026-12-15 on the r11 still (verbatim): "More passes on dog". r14 (draft 14): one back line, head low on a longer neck, two-plane legs, three toes with a claw each, claws pale ash (bone is the skeletons' colour).
- D42 Owner 2026-12-15 on the r14 still (verbatim): "Could be better". r16 (draft 17, specs `hound-r15a`, `r15b`, `r16a`): the cloak hangs nearly to the ground in tall folds, and a dark red hound's muzzle with two fangs comes out of the hood (black vanished on the night sky, r15, not sent) (changes D28's faceless head: name it to him). He stands at 0.050 u (port: `genesis-saga-state.js` 303, 304; check `genesis-ritual.js:13`).
- D43 Owner 2026-12-16 on the r16 still (relayed, sent for every chat waiting on him, verbatim): "rest do the recomendec continue". The recommended answer was "Yes": build draft 17 in as a still, muzzle included, show all three scenes, before any motion.
- D44 Owner 2026-12-16 on the r17 sheets (typed in the plan chat): "More passes first". No part named: the plan chat reviews the still itself and redraws, no motion.

## The idea now (D38 to D40 win over this list where they differ; D32 to D36; the first agreed prose is `.claude/plans/research/hound-polish-02-idea.md`, its crouch parts void)

1. One side pose in every beat: a lanky beast low on all fours WEARING one hooded cloak, clasped at the throat, the front edge swept back over ribs and belly, both arms from under the edge.
2. The hind legs in a wide low squat, long toes and claws in the leg's own dark red, no pale nails.
3. The side hood, a black face, one red eye; red bands on the arms; a thin whip of a tail off the ground.
4. Standing he only breathes. Going home he crawls, then bounds low with the cloak streaming, then crawls to a stop.
5. In `fifth` he stands 64 px further right, his face clear of the orb.

## Constraints (every phase)

- **Where.** Worktree `C:/Users/Traff/Desktop/sebas/Portfolio/.claude/worktrees/mainland-polish-e1e726`, branch `claude/mainland-dog-f6db86`; `cd` there first. Every spec's first line names that path and says to edit nothing outside it. No single Write over 300 lines. No command names a temp folder or AppData (the privacy guard refuses it).
- **W** = `snapshots/cshot/hound/work/` (gitignored: all scratch lives there, nothing in it is committed). Check at each phase start: W holds `kit.js draft8.js gait9.py mini.py port6.py sheet.py` and `snapshots/cshot/hound/r6/frames/` holds `f_0576.png f_fall_0150.png f_fall_0180.png f_return_0120.png`; one missing: `Status: blocked`. Never edit a draft up to `draft8.js`.
- **Rounds.** Used, never shot again (a capture wipes its round's folder): 5, 6, 7, 8, 50, 81 to 85, 90, 92. Free: 10 stills, 11 fallback stills, 12 and 13 clips, 14 phase 4.
- **Numbers.** The drawing = `W/draft8.js`, point for point. The motion = `.claude/plans/research/hound-polish-04-gait.md`. Nothing from research 01.
- **Rules into every spec** (with the ledger's Keep and Never): hard flat fills; light from screen left whichever way he faces, a hard-edged shade shape; no gradients, outlines, eye glow, drips or fur strokes; red eyes and red arm bands stay; one hooded cloak, worn, with its opening; no arm, elbow or knee through the cloth.
- **Draft, then port.** Draw in `W/draft9.js`; shoot: `py -3 tools/jscheck.py js/lib/paint.js W/kit.js W/draft8.js W/draft9.js --eval "$(py -3 W/mini.py W/sheetD9.js)" --shot W/d9.png` (W spelled out). Port only by `py -3 W/port9.py W/draft9.js js/genesis/genesis-titans.js`, then the `jscheck` run of `.claude/project/verify.md` prints ALL OK.
- **Who runs what.** The implementer drafts, ports, runs `jscheck`, never `cshot.py` (long shots orphan it). The phase session runs each `cshot.py` capture itself in the background, one at a time (no sleep or poll), and reads only its last lines; it never opens a picture. Looks go to the `look-judge` only, with the Brief's words, the Pass test's statements named, the sheet path and `r<N>/frames/f_0576.png` (the whole frame: he stands among the four).
- **Stills** of round N: `py -3 tools/cshot.py hound <N> --beat fifth --at 9.6 --also fall:3.0 --also fall:2.5 --also return:2.0 --also return:3.4 --also fifth:7.5 --also fifth:8.5`.
- **Pictures (D21).** Anything that reaches him with a question about a look comes with a picture, the current look beside a quick sketch of each option, full file paths in the message.
- **Blocked and restarts (D29).** Phase 3 blocked by the judge still does its clip, ledger and commit steps first. Blocker = `Pass test failed:`, the judge's reasons, then "Is this the Hound to finish? Yes / Yes with changes (say what) / No (say what)" with the full paths of the sheet and both clips; its row is `todo · partial <sha>`: his answer is the D it starts from again. Any other stop after a port: commit the port, row `todo · partial <sha>`, and the restart goes on from the state file. A FAIL on a look he already accepted is named in the report, never blocked again.
- **Sheet messages** open with `Kept:` (size, path, speed, timing, label, red eyes, red bands, the r8 pose he said yes to) and `Changed:` (one pose in every beat, his walk, 64 px further right in `fifth`). When his head is covered at `fall` 3.0, add that Velindra stands before him there as she did; moving him is a separate change he can ask for.
- **Commits.** By path, `Sketch: Hound r<N>, <what>`, the ledger in the same commit. Never `tools/try.py`, never `tools/bump.py`, never a landing: that waits for "land" typed in the coordinator's window.

## Progress

| # | Phase | Kind | Needs | Rests on | Status |
|---|---|---|---|---|---|
| 1 | Draft both poses in W | code | - | Brief | done (W only, see state) |
| 2 | ROUGH: port, scene sheet, judge, stop for the owner | code, look proof | 1 | D21, D22, D29 | done c9d0dab4 (his answers: D31 to D34) |
| 3 | One side pose, his walk, his place, sheet, clips | code, last look check | 2 | D29, D33, D34, D35, D36 | done c54d8788 (judge FAIL named, D37) |
| 3b | The finished still, rounds until his yes | sketch, owner verdict | 3 | D38, D39, D40 | done cf4a815a (r23, draft 34, his "DOG GOOD") |
| 4 | Review | review | 3b | Brief | done 51e0f37f (fade as one layer, unread motion values out) |

Needs: earlier phases whose output it builds on. Rests on: decisions still in the list, or Brief. Status: todo (`· partial <sha>`), done <sha>, deferred Q<k>.

## Phases

### Phases 1 and 2

Done (draft 6, D30; r6 ported, D31 to D34). Their text is in git at `47beb43a`.

### Phase 3 · One side pose, his walk, his place, sheet, clips (code, last look check)

Started again from his verdict (a D newer than D36): his words verbatim into the ledger; "yes" shoots nothing, row 3 `done <its partial sha>`, phase 4 next; a tune goes into spec 1; a part to redraw, or "no": blocked, Blocker = his words, for the plan chat.

1. **Spec 1, W only:** research 04 "Draft 9 and its pictures", with the whole motion copied in. Check: its 0-pixel check; `W/d9.png` exists.
2. **Spec 2:** research 04 "Port and scene edits". Check: its last line.
3. Session: the stills as round 10, then `py -3 W/sheet9.py . 10 W/d9.png`.
4. `look-judge` on the sheet, `f_0576.png`, `f_fifth_0450.png`, `f_fifth_0510.png`: Pass test 1 to 3. Also: is a limb detached, bent the wrong way or through the cloak in the 16 phases; in `fifth`, is his face clear of the orb's halo; at 8.5, do the souls head into his chest (they stop up to 20 px short: he is still forming; at 7.5 they end between the nest and him, which is right); is he cut by a crop edge (then `--widen`, no new shots). Tell it: the owner picked the wide squat, the side hood and the cloak's opening, so a FAIL on those is named, never blocked; skeletons walk in front of his feet in `fifth`, so statement 3 is judged on `return` and the 5x picture.
   - A broken limb, souls that miss him at 8.5 by more, or a covered face (0.033 to 0.040): one fix spec for all, port, round 11, sheet, judge again. Still FAIL: blocked, after steps 5 and 6.
   The last stills round (10 or 11) goes into Carry forward.
5. Session, one after the other: `py -3 tools/cshot.py hound 12 --beat return --t 0,6 --fps 24 --clip`; `py -3 tools/cshot.py hound 13 --beat fifth --t 6.4,10.4 --fps 24 --clip`. No agent judges a clip.
6. Ledger: the state line (`hRun` out, the three new values in), Status `open (r<last stills round> sheet and clips sent <date>)`; Keep only on his words. Commit `Sketch: Hound r<last stills round>, one side pose, his walk, further right in fifth`. The report: full paths of the sheet, `r12/clip.webm` and `r13/clip.webm`, and D35's sentence.

The run goes on to phase 4 without a stop.

### Phase 3b · The finished still (sketch rounds, run in the plan chat)

One still a round, the current look beside the new one, in the real scene and at game size, no motion. The sketch goes in as a temporary edit and is undone after the shot. On his yes: port the draft, then the plan chat writes the motion phase again for the new drawing (the old `houndSide` motion does not fit it).

### Phase 4 · Review (review)

One `reviewer` on `git diff main...HEAD -- js/genesis .claude/cutscene/hound.md` (the whole Hound in `genesis-titans.js`, the state, saga and ritual edits, the ledger), against phase 3's specs and research 04. Not a landing.

- Findings that change no drawn pixel (dead code, names, comments, a leftover colour token): one fix spec, the same change in `W/draft9.js` where it applies, ALL OK; then the session shoots the Stills line as round 14 with `--against <the last stills round, Carry forward>` added: every AGAINST line 0. Any other number: `git revert` the fix commit and list the finding under Look at.
- Findings that would change a pixel are not fixed here: listed under Look at with the line. No MAP row.
- Ends with the report: what was drawn, the sheet and clip paths, every `(auto)`, and that the branch waits for the owner's "land" in the coordinator's window.

## Carry forward

- `fall`'s second still is 2.5 (settled on round 6).
- Last stills round: 17.

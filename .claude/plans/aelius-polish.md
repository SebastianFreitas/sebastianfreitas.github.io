# Aelius polish

Stage: done
Started: 2026-12-21
Procedure: `.claude/skills/plan/interview.md` (the interview), then `run.md` (state in `.claude/plans/aelius-polish.state.md` while running).
Path: light (one area, a polish pass on motion that exists; looks change, so the ready gate runs the art-style check too)
Size: about 10 KB plus phases of at most 2.5 KB each (interview.md "Plan size")
Interview: A done, B skipped (light path), C done · 4 asked · phases OK'd by the owner 2026-12-21 · ready gate passed: round 1 (build 7, art style 5) applied, round 2 no findings · missed: may the take-off crouch run past 0.3 s (D11); which clock his way home runs on (D14); do the points of the height line move with the ring or stand on the land (D15); what his cloak does when the viewer jumps between beats (D16)
Questions: ask

Planned on Fable high; the run is on Opus (owner's standing rule, and the Brief). This chat is a coordinator sub-chat: questions go to the owner as numbered questions at the end of a turn, never `AskUserQuestion` (`.claude/project/sub-chat.md`). Worktree `.claude/worktrees/gracious-hugle-45fa42`, branch `claude/warlock-aelius-865109`.

## Brief (owner's words, verbatim)

2026-12-21, to every warlock chat, via the coordinator: "all these chats should go to fable high when we can, stop make a plçan for next steps to polish the characters and have opus make th ebuild based on the plan"

2026-12-21, via the coordinator: "our goal is to animate each warlock properlly and then merge it on on main"

2026-12-21, via the coordinator: "they must feel like their floating and the cloack moves like flags on the wing" (corrected the same day: "wing i meant wind")

Coordinator's note with it (not the owner's words): this chat's character is Aelius; write the plan for the next polish steps for this character; the build then runs on Opus from the plan. The plan's end is a branch ready to merge; the landing stays the owner's word.

## Pass test (what "done" means; judged by the `look-judge` or a named command)

From the Brief, verbatim: "they must feel like their floating and the cloack moves like flags on the [wind]". In every beat he is on screen:

1. He feels like he is floating: never a step, never dragged, never standing like a post.
2. His cloak moves like a flag in the wind, all of it, when he travels and when he is still; it trails behind the way he flies.
3. Nothing twitches or whips: every move has a start, a middle and a settle.
- Judged on: finished webm clips of `aelius`, `four`, `fifth`, `fall`, `return` (before left, after right), a 3x closeup of him beside each; `look-judge` in this chat (it does not run headless), then the owner.

## Scope

- In: Aelius's motion in every beat he plays (`aelWind`, the `look.wind` branch of `drawWarlock`, his own pose, path and stream lines in the saga and the ritual); a hover at rest; the ledger's Warlock motion section.
- Out (stays exactly as is): his drawn look (ledger Keep: side view, bowed hood, void face, ice-blue eyes, gold clasp, pale hands, three greens, full-length cloak, slanted hem, no spike); his size (`hAel` 0.07); the heal as in m10; the ring-fight paths and timing (one exception: his own height line over the land in `fall`, which the owner OK'd 2026-12-21 as "same circle, same timing, over a smooth line"; Phase 3); `S.ritual`; every other warlock; captions; draw order (he is covered by Velindra in `fall` and by the nest's small creatures in `fifth` and `four`: told to the owner, not built here); the ledger's pick 3 (whole-scene flashes).

## Current state (explored 2026-12-21, tip 13892dd4; anchors drift, grep the names)

- Fault list, evidence and the look's verdicts: `.claude/plans/research/aelius-polish-00-intake.md` (21 faults; "What the look confirmed" and "Math for the phases" at its end).
- Files, all under `js/genesis/`: `genesis-figures.js` (`aelSpring` :394, `aelWind` :404-512, `aelHands` :516, the glide and lift in `drawWarlock` :569-578, drawn height :589); `genesis-saga.js` (:73 `hAel`, `aelX`; :181-190 pose and draw); `genesis-saga-state.js` (:268, :274 `fifth` path on the shared `walkK` :226; :300 the `fall` height through `skyY` :78; :312, :315 `return` path on the shared `home` :308; :323 `ritual`; :392-395 `aelWalk`); `genesis-ritual.js` :337-342 (his three heal streams and the brighter beams); `genesis-state.js` :390 (`sx`).
- Sizes: `G.W` 1920, `G.H` 1080, h = 75.6 px. Beats: `fifth` 10.5 s, `fall` 8.6 s, `return` 7.6 s.
- Before captures at the tip: `snapshots/cshot/mainland/rpl-ael`, `rpl-four`, `rpl-fall`, `rpl-vel` (12 fps, rig dump `data.json`), `rm13c-fifth`, `rm13c-return` (30 fps), `rm13-fifth`, `rm13-return` (rig dump); clips `snapshots/relay/aelius-m13/*-sbs.webm`.

## Open items

None.

## Decisions (while asking; folded into the phases; `(auto)` = taken while running)

None left: D1 is in the header; D2, D4, D10 in Phase 2; D3, D8 in Phase 1; D6 in Phase 3; D5, D7 in Constraints; D9 in Phase 4.

- D11 (auto, Phase 2): the take-off crouch passes as built. `dd` is at least 0.05 for 0.2 s as planned, but from 0.135 to 0.34 s, so 0.04 s of it falls after the check's 0 to 0.3 s window; the plan wrote no fallback and the crouch itself is the planned 0.25 s.
- D12 (auto, Phase 2, 9f5f7d13): the spike fallback (trail 0.08, cap 0.18; every later `bt` check is against 0.18) plus the wave easing up at take-off (`wm.ac`) and the streams growing 0.35 s after his hands open (`wm.fe`), because the written fallback did not reach the take-off snap.
- D13 (owner, 2026-12-22): "Fix the tail (Recommended)": one more pass on the thin tail at take-off and arrival in `fifth` (spec `ael-p2d`): the hip drop bends only the front of the cloak, the cloth beside the back tip follows it, the wave calms faster than it quickens. Phase 3 waits for his yes on it.
- D14 (auto, Phase 3, 259c3826): his way home runs on `linear("return")`, not `ret`: `ret` is itself eased, so the planned formula on it still gave 0.38 to 2.6 h/s.
- D15 (auto, Phase 3, 259c3826): the points of his height line in `fall` stand still on the land (every 0.025 u, within 0.24 u of the ring centre) and only their weights move. The planned 9 points failed (one flip over 20 px) and so did the written fallback of 13 (one 55.6 px step), because points sliding with the ring hit and miss narrow peaks.
- D16 (auto, Phase 4, a27235bb): a jump between two beats (seek, arrow keys) resets his cloak and height when his path moves over 1.5 h in one frame, because the review found it whipped for 0.5 s. Normal play is unchanged (dumps equal to the last digit). A seek into mid-glide still starts him at the hover and lifts him: left as is.

## Initial idea

Initial idea skipped (light path).

## Walk-through (one line: the pieces were shown together)

- Light path, no pieces: the four phases were shown in one question, OK'd by the owner 2026-12-21.

## Constraints (every phase)

- Never (ledger and memory): steps or a walk; wings; fire under his feet; arms or anything more "real"; a shortened cloak or raised hem to fake floating; a long point behind the hem; stretching or dragging in place of cloth motion; a rough still shown as done. Keep (ledger): the heal as in m10; the others' flying styles.
- The low glide of m13 stays as the way he flies (D7, owner 2026-12-21); the phases only fix faults on it.
- Only his own lines: the shared `walkK`, `home`, `skyY`, `S.ritual`, the ring path and every other figure's lines are never edited. Implementers are pinned to this worktree's path.
- Numbers first: the implementer checks by the rig dump, `py -3 tools/cshot.py mainland <round> --beat <id> --t a,b --fps 12 --dump "JSON.stringify(GenFig.wkMem.ael)"` (as `rm13-fifth/data.json`); Phase 1 adds `f`, `wu`, `wp`, `bt` and `bm` to that memory (world speed = d`wu` x 1920 / 75.6, h/s; the last three: the hem rule and Phase 1). Speeds below are world speeds.
- **The hem rule (every phase; built in Phase 1; Never: a long point behind the hem).** The back corner tooth never reaches more than 0.22 h behind its drawn place, with trail, wave and wind push counted together. Why 0.22: the look saw no spike at a 0.144 trail + 1.4 x 0.075 wave = 0.25, and saw one at a 0.30 trail.
  - Trail: `hxt` (:466) = clamp(-0.12 x `vlh` / 2.5, -0.10, 0.10) + 0.08 x `hit` (the `(1 + 1.2 * spd)` goes); hem springs x and y at zeta 0.6 (:472-473, was 0.35), so a full swing overshoots 9.5%: 0.10 + 0.20 x 0.095 = 0.12.
  - Wave: `amp` (:485) = min(0.06 + 0.05 x `act`, (0.22 - |hx| - push) / 1.4), never under 0; push = (0.006 + 0.014 x `g`) x (1 + `air`) of :491 (`g` = the gust of :445); 1.4 = the two waves' joint peak. At cruise that is 0.07 to 0.08.
  - Wave speed, slow at rest and never racing: 0.6 + 1.6 x `act` Hz: 0.6 to 0.8 at rest (was 1.1), 2.2 in flight; the `(1 + 0.6 * spd)` goes (owner on Velindra, 2026-12-18: "still spasming 2 much", memory `velindra-vel32-verdict`). A running phase `wm.wp += wsp * dt` (seeded `wsp * t` on a reset) replaces `wsp * t` in :491-492; today each change of `act` jumps the whole phase. Check, every dump: `wp` grows at most 1.16 rad per 1/12 s (2 pi x 2.2 / 12).
  - Check, `fifth`, `fall` and `return` dumps: `bt` (that tooth's whole `dx` in h, before the torso and bank turns; minus = behind) never under -0.22; |hx| at most 0.13 outside the 0.6 s after a hit. Over: zeta 0.7 (D auto). The look still names a spike: trail 0.08 and cap 0.18 (D auto).
- A change under about 9 px at scene size goes unseen: every claimed change is shown on a 3x closeup.
- Each phase ends as D5 says: before clips are captured as their own step before any edit; then a finished webm per beat, before left and after right (`cshot.py --clip`, joined as `snapshots/relay/aelius-m13/fifth-sbs.webm` was), a 3x closeup beside it, in `snapshots/relay/aelius-polish/p<n>/`; the `look-judge` in this chat on the named statements, then the owner. A FAIL after the phase's fallback stops the run.
- Crop rule: one fixed box per beat from the dump (his x range plus 0.8 h each side, from 2.4 h above the ground line to 0.4 h below it), the same box before and after; never a crop that follows his height.
- Phases 1 to 3 commit as `Sketch: <what>` (no reviewer); the reviewer runs once in Phase 4.

## Progress

| # | Phase | Kind | Needs | Rests on | Status |
|---|---|---|---|---|---|
| 1 | Floats at rest, cloak a flag | code | - | Brief | done 9383dde4 |
| 2 | The `fifth` glide | code | 1 | D10 (folded), Brief | done 984ca904 |
| 3 | The return and the ring fight | code | 1, 2 | Brief | done 259c3826 |
| 4 | Whole pass, ledger, ready to merge | review | 1, 2, 3 | Brief | done a27235bb (look check and owner's words: supervisor) |

Needs: earlier phases whose output it builds on. Rests on: decisions still in the list, or Brief. Status: todo, done <sha>, deferred Q<k>.

## Phases

### Phase 1 · Floats at rest, cloak a flag (code)

Files: `genesis-figures.js` (`aelWind`, the `look.wind` branch), `genesis-saga.js:186` (one option). Two specs.

Spec A, world motion and hover:
- **Speed from his path (D3).** saga.js:186 passes `wu: S.aelU`; `aelWind` builds `wm.avx` from d(`wu`) x `G.W` / dt in place of canvas `x` (:417; without `wu`, as in `cshot.py --fig`, canvas `x` as today), since canvas x = (u - cam) x W + W/2 (state.js:390), so the camera never moves his cloak. Check, `four` dump: |avx| under 1 px/s and |hx| at most 0.02 h (today 0.115 from the pan).
- **A turn keeps the cloak where it was (fault 15).** Store `wm.f`; when `f` changes sign negate `ta, tav, ha, hav, hx, hxv, bk, bkv`. Check, `fall` dump: across a turn `f*hx` jumps at most 0.05 h and `f*bk` 0.08 rad (today 0.49 h and 0.74 rad in 0.4 s).
- **Hover (D8, owner 2026-12-21).** Lift target (:575) = rest + (glide - rest) x clamp((g - 0.3) / 0.7, 0, 1); rest = (0.25 + 0.06 x sin(2 pi t / 3.4 + ph)) x (1 - air): 0.25 h is 18.9 px, the bob 4.5 px each way (a 9 px swing) on the 3.4 s period of :589; glide stays today's formula here. On a reset (:570) seed `lf` with the rest value so he never rises from the ground at a cut. The cloak is not shortened. Check: `lf` 0.19 to 0.31 in `aelius` from 5 s, `velindra`, `four`; under 0.03 in `fall` while `lair` is 1.

Spec B, a flag on the whole cloak (build the hem rule of Constraints here):
- **All of it waves (faults 11, 21).** Wave weight `fr = free` (was `free * free`, :490). At rest `amp` 0.06 h (was 0.03): a swing of 2 x 0.06 x 75.6 = 9 px, just seen.
- **The back edge billows (fault 9).** :494 becomes `dy += hy * max(hemW, 0.5 * free)`.
- **The hem follows the bob late, so he is afloat, not pushed up.** `hyt` (:466) adds -0.04 x cos(2 pi t / 3.4 + ph) x (1 - `gl`) x (1 - `air`): the hem runs atan(0.04 / 0.06) = 34 degrees, 0.3 s, behind the body.
- Check, `aelius` 6.5 to 8.5 s: `bt` swings at least 0.12 h, `bm` (the same at the back-edge vertex with `free` nearest 0.5) at least 0.06 h (worked: 0.15, 0.08; today `bm` about 0.02). Under it, or the look calls it still: rest `amp` 0.08. The look calls it flutter or twitching: rest 0.5 Hz, then `amp` 0.05 (D auto).

Look check: statements 1 (and: afloat, or pushed up?) and 2 at rest, and 3, on `aelius` 4.8 to 8.5 s, `velindra`, `four`, `eternity` to 1.06 s (crop rule: the intake's `eternity` and early `aelius` crops missed him).

Reviewed: OK'd (owner, 2026-12-21).

### Phase 2 · The `fifth` glide (code)

Files: `genesis-saga-state.js` (:268, :274, :395), `genesis-saga.js:182`, `genesis-ritual.js:337-342`, `genesis-figures.js`. Two specs. t = fifthL x 10.5 s.

Spec A, path and cast:
- **Even speed (D2: "a constant speed").** His two path lines use his own `aelK` in place of `walkK`: the integral, over 15.75 h, of speed v x smoothstep(t / 0.4) x smoothstep((3.57 - t) / 0.4). Path (0.62 u x 1920 / 75.6 = 15.75 h) and end (3.57 s) stay; v = 15.75 / (3.57 - 0.4) = 4.97 h/s (today 0 to 6.6).
- **Arrive, settle, then cast (D4, D10: he joins about 1 s late).** New `S.aelReady` = not in `fifth`, or fifthL >= 0.364 (3.82 s = 3.57 + 0.25 absorb). saga.js:182 casts on `S.ritual > 0.1 && S.aelReady`. `drawWarlock` returns `ae` (his open-hand amount); in ritual.js `fed` (:338) is multiplied by `gems.aelG.ae`: growth and beam boost, never the alpha, so the streams grow from his palms as his hands open (4.02 to 4.20 s; today 3.24 s, in mid-air).
- **The glide flag ends as he brakes.** :395 for him: in `fifth`, fifthL < 0.302 (3.17 s), so he sinks to the hover through the brake.

Spec B, the rig:
- **Speed sense.** `spd` = v / (v + 0.9 h/s) x `gl` (Velindra's curve, `FLOW_V0` :547) in place of v / 7 (:421, :574): 0.85 here (lean 0.19 rad), 0.66 in the return.
- **Height (fault 10).** Glide target fixed at 0.50 h (today's at 4.97 h/s) plus the 0.035 swoop.
- **Take-off (fault 6).** The crouch lasts 0.25 s from the rising edge of `gt` (today 0.09 s); the lift waits for it.
- **Arrival absorb.** In place of :449 (never fires over a hover): after a glide, `hold` 0.25 s starts when his raw path speed drops under 0.1 h/s (3.55 s). It lowers only the hips (`dtg` 0.07), without the +0.15 torso and +0.12 hood of :462.
- **One settle (fault 3).** Zeta: torso 0.7, hood 0.7 (:470-471; overshoot 5%, today 16% and 25%); frequencies as they are.

Checks, `fifth` dump 0 to 5 s: speed 4.97 +-0.2 h/s from 0.5 to 3.1 s, 0 from 3.6 s; `lf` 0.50 +-0.06 from 0.9 to 3.1 s, 0.19 to 0.31 from 3.9 s, never under 0.15; `cs` 0 before 3.80 s, 1 from 3.85 s; `ae` at least 0.9 by 4.25 s; `dd` at least 0.05 for 0.2 s inside 0 to 0.3 s; from 3.2 to 3.82 s and from 4.2 to 5 s `ta` and `ha - ta` each turn back at most once by more than 0.03 rad (between: the cast's own bow; today four swings). A second turn: that spring's zeta 0.85 (D auto).

Look check: statements 1, 2, 3 on `fifth` 0 to 5 s, and no long point behind the hem.

Reviewed: OK'd (owner, 2026-12-21).

### Phase 3 · The return and the ring fight (code)

Files: `genesis-saga-state.js` (:300, :312, :315, :395); `genesis-figures.js` only for a fallback. One spec.

- **Return at an even speed (memory `warlocks-fly-never-walk`).** His two lines use his own progress in place of `home`, built as in Phase 2: end 0.85 x 7.6 = 6.46 s, the same; path 0.42 u = 10.67 h, the same; v = 10.67 / (6.46 - 0.4) = 1.76 h/s (today 0 to 2.48). His glide flag ends at 6.06 s. The fade is not touched. Checks, `return` dump: speed 1.76 +-0.1 h/s from 0.5 to 6.0 s; |ta| at least 0.11 rad from 1 to 6 s (today 0.067 at most); `hx` (plus = toward his face) never above 0.02 h, so the hem stays behind his flight (worked: -0.084; today +0.144 from 4.17 s); `lf` 0.50 +-0.06 from 0.9 to 6.0 s. Lean under 0.11: the 0.9 in the speed curve to 0.6 (D auto).
- **No rattle in the ring fight (D6, the manager's pick; faults 14).** In :300 only, `skyY(Ra.u, Ra.y)` becomes softmin(Ra.y, floor, 11 px), where softmin(a, b, k) = -k ln(e^(-a/k) + e^(-b/k)) and floor = the weighted soft minimum (k 8 px, Hann weights) of `mainSurfY(u, mainRise, scar)` at 9 points from `ou` - 0.16 to `ou` + 0.16 (the ring is 0.15 wide, rex.js:112), minus 14 px. So he floats over one smooth line at the highest land under the ring; his circle and timing stay, the others keep `skyY`. Checks, `fall` dump 5.0 to 7.0 s: no step over 50 px per 1/12 s tick (the ring's own dives reach about 42) and no two steps over 20 px in a row with opposite signs (today 60 to 120 px, flipping each tick). Still flipping: 13 points over +-0.24 (D auto).
- **The hit recoil (fault 16) stays as built** unless the look calls it a whip; then :463 hood `0.25 * hit` to 0.15 and :456 `tav -= 6` to 4 (D auto).

Look check: statements 1, 2, 3 on `return` 0 to 7 s and `fall` 0 to 8.5 s (the box of `fall` shows the land under him from 5 to 7 s), and no long point behind the hem; by the crop rule (the intake's `fall` and late `return` crops missed him).

Reviewed: OK'd (owner, 2026-12-21).

### Phase 4 · Whole pass, ledger, ready to merge (review)

- Shoot every beat he plays once more at the tip (`aelius`, `velindra`, `four`, `fifth`, `fall`, `return`, `eternity` to 1.06 s) against the before captures of tip 13892dd4, by the Constraints.
- `reviewer` once on `git diff main...HEAD`; fix what it finds; the implementer reruns every dump check of Phases 1 to 3 and reports the numbers.
- Last look check: all three statements, and no long point behind the hem, on all the beats; then the clips go to the owner, with the two things not built here (covered by Velindra in `fall`, by the small creatures at the nest).
- Ledger: `.claude/cutscene/mainland.md` "Warlock motion" gets what was built (hover 0.25 h, even 4.97 and 1.76 h/s, the cast after arrival, the flag on the whole cloak, the smooth line in the ring fight) and the owner's words on the clips, verbatim. MAP rows for `aelReady`, `ae`, `wu`.
- Ends (D9, owner 2026-12-21: he merges with the other four): the branch ready to merge with a landing commit at the tip, `Mainland: Aelius floats, flies at an even speed, cloak a flag` (playbook "Commit messages"). No landing step, no `try.py --commit`, no `bump.py`, no merge.

Reviewed: OK'd (owner, 2026-12-21).

## Carry forward

- Phase 1: the owner approved the rest pose and the waving cloak on 2026-12-22 (via the coordinator, picked "Good as it is"), with rest `amp` 0.08 (cb47df31, the "too still" fallback). The rest pose is approved: do not change it, and no later look check fails it for "too still" (the `look-judge` did, twice; his pick wins).
- The hem rule has 0.002 to 0.003 h to spare in `fall` and `fifth`: every later rig change re-checks `bt`.
- `genesis-saga.js` fails `jscheck.py` alone (`GenVoid is not defined`) on `main` too: not a finding.
- Phase 2: single dump steps of speed (3.8 to 5.75 h/s) and of `wp` per page second (up to 1.33) are the capture clock's 16 ms steps. Judge speed by its mean, or by d`wu` over the rig's own `t`, and `wp` per rig `t`.
- Phase 2: the arrival absorb fires only after the glide flag has ended (`gl` 0), so `return` has none until Phase 3 ends his flag at 6.06 s: check `ab` there. Do not drop the `gl` condition: `return` starts so slowly that it would fire at take-off.
- Phase 2: the owner approved the flight's tail on 2026-12-22 ("Tail looks good", via the coordinator, b7562565, D13). How his tail and hem move in `fifth` is approved: later phases do not change it.
- Phase 3: the owner approved the return and the ring fight on 2026-12-22 ("Approved. Continue approved both", via the coordinator, 88ebbd43), after two fixes: the thin point as he stops and the hop in the ring's dive. Later phases do not change them.
- Phase 3: `since("<beat>")` is eased and `linear("<beat>")` is not: any even speed uses `linear`. On screen he drifts back and forth in `return` because the camera pans; judge his speed by `wu`.

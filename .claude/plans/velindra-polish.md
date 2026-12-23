# velindra-polish

Stage: done
Started: 2026-12-21
Procedure: `.claude/skills/plan/interview.md`, then `run.md` (state: `.claude/plans/velindra-polish.state.md`).
Path: light (from Brief: one area, tuning what is built); Initial idea skipped
Size: at most 10 KB, each phase at most 2.5 KB
Interview: C done · 3 asked · missed: does the page's own pacer step evenly on the faked clock? · missed: does today's look pass every gate phase 3 sets? · missed: what if one exponent step is not enough? · missed: which cloak wind, when one exponent step missed two limits?
Questions: ask

Planned (Fable high) and built (Opus) in a cutscene coordinator's sub-chat (`.claude/project/sub-chat.md`): questions end the turn numbered, own pick first, never `AskUserQuestion`. Rules: `.claude/project/cutscene.md`. Ledger: `.claude/cutscene/mainland.md`.

## Brief (owner's words, verbatim)

Owner, 2026-12-21, to every warlock chat, via the coordinator:

> all these chats should go to fable high when we can, stop make a plçan for next steps to polish the characters and have opus make th ebuild based on the plan

Later the same day (the goal; the third line corrects the second):

> our goal is to animate each warlock properlly and then merge it on on main

> they must feel like their floating and the cloack moves like flags on the wing

> wing i meant wind

## Pass test (his own words, dated in the ledger)

Seeing each of her five beats (`velindra`, `four`, `fifth`, `fall`, `return`) at scene size, the owner can say:

1. "they must feel like their floating": she flies "at you know a constant speed" "like everyone else"; no steps ("they fly dude"); never "like she is being pushed and pushed and pushed" (vel33).
2. "the cloack moves like flags on the wind": not "dumb stretching? and dragging", not "just waving her texture" (her shadows move with it).
3. Not "SHE IS STILL spasming 2 much, like 2 mcuh movement on her body" (vel32).
4. Nothing under her hem "look[s] weird" (vel34 "the leg tentacles look weird a bit"): met by vel35's claws (D11).

Judged on: his verdict on the phase 4 pair clips, sent once. No look-judge on motion.

## Scope

- In: Velindra only. Her motion in `js/genesis/genesis-figures.js` (the `look.flow` / `vmv` branches of `drawWarlock`), `tools/cshot.py`, the ledger.
- Out (stays as is): her drawing (ledger Keep; `LOOKS.velindra` :294-298, `velClaws` :168); the cast bloom and beams; `genesis-saga-state.js`; the other four warlocks, Obrokxus, the camera, beat timing; landing.

## Current state (at 5eb7eec9; anchors drift, grep the names)

- Rounds: `snapshots/cshot/mainland/r<round>/`. Beat suffix s: `v` velindra, `4` four, `f` fifth, `fa` fall, `r` return.

## Open items

None.

## Decisions

D1 to D10 are folded in. Owner's picks, 12-21, via the coordinator:

- D11, the claws under her hem: "keep the four steel claws as they are". vel35 stays, no hem phase.
- D12, the four phases as listed to him: "right, build it".
- D13, a question the plan missed: "park that phase and ask" him (`Questions: ask`).
- D14 (auto), clip step: a frame is 2 draws = 33.33 ms, not 32. The page's pacer drops a 16 ms draw now and then, so `--clip` shows the page a 60.0 Hz clock; clips start on a draw and stop inside the beat.
- D15 (auto), phase 3's cloth check (c) (zero crossings 2-4): vel35 itself prints 0-1, so the gate is "not below B"; (a), (b), (d) to (f) keep their printed limits.
- D16, the cloak's wind (Q1, 12-22, on the side-by-side `snapshots/relay/velindra-cloak-wind.webm`): "a": `WFO` 8.8, exponent 2.06. It replaces phase 3's 6.7 / 1.66 and its tries; the limits stay.

## Constraints (every phase)

- Velindra only: every changed `genesis-figures.js` line sits in her `look.flow` / `vmv` branches; nothing on the ledger's `Keep` changes. Each spec names the ledger under Read first and copies her `Keep` and `Never` lines.
- The trips stay as built: no surges, no steps, no swim squeeze (D2). `genesis-saga-state.js` is not edited: her overlaps with Cadmus's robe in `return` and Mordrial in `fifth` wait for the five-warlock merge (D10).
- A change a phase claims measures 7 px or more at her 115 px (D6: 3-4 px was "too faint to see", 7-10 px read).
- Nothing goes to the owner before phase 4 (D4: "ur suposed to build everything into perfection and then show me the results"); pairs are before left, after right.
- Implementers run only `jscheck` and `cshot --fig velindra` numbers; scene clip shots run in the main session. Nobody opens a clip or frame: his verdict is the Pass (D5).
- Nothing under `snapshots/` is committed. Nothing lands (D7: all five warlocks together, on his word at the coordinator).

## Progress

| # | Phase | Kind | Needs | Rests on | Status |
|---|---|---|---|---|---|
| 1 | Capture tool and the before set | code | - | Brief | done 3519d88f |
| 2 | Float | code | 1 | Brief | done 60841c97 |
| 3 | Flag cloak | code | 1, 2 | Brief | done db2e34e6 |
| 4 | Final pairs, the gate, the record | review | 2, 3 | Brief | done e3f4f5c9, "Yes, keep it" |

## Phases

### 1 · Capture tool and the before set (code)

Delivers clips with no hitch, the numbers later phases gate on, and the "before" clips at vel35's look. One spec, `tools/cshot.py` only (grep `def shoot`, `duration`, `BODY_JS`, `--anim`; `tools/snap.py:61`).

- **Even frame step.** A 30 fps frame is 33.33 ms; the faked clock draws every 16 ms (`snap.FRAME`): 2.083 draws a frame, so one frame in 12 (0.4 s) gets an extra draw, the hitch in the ledger's vel34 line. With `--clip` each frame steps n x 16 ms, n = round(1000 / fps / 16) = 2 at 30 fps: times are a + k x 0.032 s, and every concat `duration` and `-r` use 0.032 s, so the clip stays real time.
- **STEP line.** Scene mode prints `STEP: <frames> frames, beat clock step min/max ms` from `real` (:478). Check: max - min <= 1 ms. Fallback: step each frame as n calls of `run_for(16)`, log where the beat clock moves 0 or 32 ms, fix it in the tool, never in the page.
- **Tool numbers.** `--anim body` adds the y range of the top and bottom extremes; `--anim cloth` adds max |u| per level, back and front (px at 115). Baseline B (implementer): `--fig velindra` with `--anim body`, `--anim cloth`, `--sweep` at vel35's look, into Carry forward.
- **Before set (main session, after the tool commit, before any `js/` edit):** per s, `py -3 tools/cshot.py mainland vel36b<s> --beat <id> --follow --clip --fps 30`.

Verification. Implementer: `py -3 -m py_compile tools/cshot.py`; the baseline commands exit 0; the diff is `tools/cshot.py` only. Main session: the five runs exit 0, each prints STEP max - min <= 1 ms and her screen h inside 100-155 px; `follow/` holds frames in `velindra` and `four` (first `--follow` there; empty: the main session has one implementer fix it in `tools/cshot.py` only and reruns all five; a cause in the page: `Status: blocked`).

Reviewed: "right, build it" (D12).

### 2 · Float (code)

Delivers Pass test 1: she visibly rises and falls, slowly, at rest, flying and casting (D8). One spec, `Mr0` in `genesis-figures.js` (read :451-532).

- **Size.** Today `dy = 0.014 * sin(w + 1.2)` (:509), w on 5.6 s (:453): 0.028 h = 3.2 px of travel at 115 px. Target 8.5 px, the middle of the 7-10 px that read: 8.5 / 2 / 115 = 0.037, so 0.014 becomes 0.037.
- **Pace.** The period stays 5.6 s: top speed 4.25 px x 2 pi / 5.6 s = 0.08 px per 60 Hz frame, against 0.28-1.62 in vel32's "spasming" rest row.
- **Hem a moment late.** `sin(w + 1.2 - 0.449 * d)`, d as at :504 (0 at the shoulders, 1 at the hem); 0.449 rad = 2 pi x 0.4 s / 5.6 s, the 0.4 s her leg tips trail the gust by (:459). Her height breathes at most 1.9 px. The claws follow as built (:617).
- Vertical only, nothing along her path (D2). No gate on the cast: a gate would pop.

Verification (implementer). `--anim body` rest row: top y range 7 to 10 px (else scale 0.037 by 8.5 / measured, once, `D<n> (auto)`); top speed p95 <= B + 0.10 px/frame; |accel| p95 and reversals <= B x 1.10. `--sweep`: no check that is OK in B turns FAIL. `jscheck` (`.claude/project/verify.md`): no console error. Still outside: `Status: questions`.

Reviewed: "right, build it" (D12).

### 3 · Flag cloak (code)

Delivers Pass test 2 and 3: bigger slow waves growing from the pinned shoulders out to the back edge and hem; hood and upper body as calm as vel35 (D9). One spec, the cloth sim in `genesis-figures.js` (read :465-499, :524).

- **Size.** Her tips swing at most 5.7 px today; target 8.5 px (7-10 px, the vel29 wind he kept). The cap fits: `LIM` 0.05 h (:476) x whip gain 1.8 (:524) = 0.09 h = 10.3 px; both stay.
- **More wind toward the free edge only.** The force is `WFO * ... * pow(m, 1.3)` (:491; m 0 at the pin, 1 at the hem). `WFO` 4.5 x 8.5 / 5.7 = 6.7 lifts the hem 1.49 times; the exponent rises so chest height (level 3, ly 0.69, m 0.33) keeps today's force: p = 1.3 + ln 1.49 / ln 3 = 1.66.
- **Pace.** The 1.4 s wave and the gusts stay: amplitude / period^2 is 8.5 / 1.4^2 = 4.3, against vel32's 15.3 / 0.45^2 = 76.
- **Not touched:** the hood spring (:388-391), the lean (:534), the no-crossing guard (:541-549), the fold wedges (:551-566: they follow the cloth, so her shadows move with it), the claws.

Verification (implementer). `--anim cloth`: hem level, back, max |u| 7 to 10 px (else scale `WFO` by 8.5 / measured, at most 3 tries, `D<n> (auto)`); then levels 0 to 3 <= B x 1.10 (else p + 0.2, once, and the `WFO` tries run again); still out after that: `Status: blocked` with the numbers, `LIM` never changed; checks (a) to (f) inside their printed limits. `--anim body` rest row: |accel| p95 <= B x 1.64 (1.49 x 1.10) and under vel32's 1.644; reversals <= B x 1.10; top y range still 7 to 10 px. `--sweep`, `jscheck` as phase 2. Still outside: `Status: questions`.

Reviewed: "right, build it" (D12).

### 4 · Final pairs, the gate, the record (review)

Delivers the one finished set for his verdict. No spec.

- **Gate.** `git diff 5eb7eec9 --stat -- js/` lists `genesis-figures.js` only. `reviewer-light` on `git diff 5eb7eec9 -- js/ tools/`: every changed `js/` line is in her `look.flow` / `vmv` branches; `LOOKS.velindra`, `velClaws` unchanged.
- **After set (main session):** the phase 1 commands with round `vel36<s>` plus `--pair-clip vel36b<s>`. Each exits 0, STEP max - min <= 1 ms, the same follow frame count as its before run (else `Status: blocked`). Copy each `pair_follow.webm` to `snapshots/relay/rvel36<s>_pair_follow.webm`.
- **Ledger.** One `Built (vel36 float and flag, <date>, <sha>)` line after her vel35 line: the changes, the numbers against B, the rounds. Commit `Ledger: ...`.
- **Message** (`sub-chat.md`, `cutscene.md`): `NEEDS VERDICT:`, `Kept:` (drawing, trips, cast bloom, claws), `Changed:` (she rises and falls about 8 px; the cloak's waves reach about 8 px at the hem), the five relay paths, the two overlaps left for the merge, no landing offer.

Verification. Main session: exit codes, STEP lines, frame counts, five relay files; the `reviewer-light` verdict. The Pass is his verdict; a rejection goes back to planning (`apply`).

Reviewed: "right, build it" (D12).

## Carry forward

- Cadmus cloak-motion how-to: none on 12-21 or 12-22, the coordinator is asking. A path that arrives goes under phase 3's spec Read first; phase 3 does not wait for it.
- B, vel35's look, px at 115 (`py -3 tools/cshot.py mainland <round> --fig velindra <flag>`):
  - `--anim body` rest: speed p95 top/bottom/back/front 0.28/0.35/0.28/0.45, |accel| p95 0.559, reversals 34.3/s, top y -165.3 to -162.1 (3.2 travel), bottom y -5.3 to -1.6. Swim: 0.56/0.75/0.62/4.63, 2.761, 34.2/s, top y -176.1 to -163.8. Cast: 0.45/2.14/2.03/3.47, 1.398, 45.8/s, top y -173.6 to -162.1.
  - `--anim cloth` (rest = walk): max |u| per level, back 0.0 0.4 0.8 1.2 1.6 2.0 2.3 2.7 4.1 5.7, front 0.0 0.4 0.7 1.1 1.5 1.8 2.2 2.5 3.9 5.4; (a) 22, (b) 21.75, (c) 1 1 0 0 1, (d) 0.049 h, (e) 0, (f) 0.27-0.30 ms.
  - `--sweep`: a1, a2, c1, d OK; b FAIL (0.171, limit 0.13), c2 FAIL (0.900, limit 0.75).
- B2, after phase 2 (float 0.037, no rescale), px at 115: `--anim body` rest: speed 0.28/0.35/0.28/0.45, |accel| 0.559, reversals 35.5/s, top y -168.1 to -159.6 (8.5 travel). Swim: 0.52/0.75/0.62/4.76, 3.000, 35.3. Cast: 0.45/2.15/2.03/3.35, 1.398, 47.0. `--sweep`: a1 0.480, a2 -0.353 (limit -0.36), c1, d OK; b 0.193 and c2 0.920 FAIL as in B. b measures how far a point rises, so the bigger float lifts it by its own 0.023 h; c2 moved 0.020. Phase 3's limits stay against B.

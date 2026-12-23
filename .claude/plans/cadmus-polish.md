# Cadmus polish

Stage: stopped (owner, 2026-12-21: the work went on as sub-chat rounds r5 to r14 after 2026-12-16; the next polish steps are the new plan `cadmus-motion.md`)
Started: 2026-12-15
Procedure: `.claude/skills/plan/interview.md` (the interview), then `run.md` (state in `.claude/plans/cadmus-polish.state.md` while running).
Path: light
Size: at most 14 KB (it carries point lists), each phase at most 2.5 KB (interview.md "Plan size")
Interview: C done · 1 asked · missed: may the D33 opening cut a hem tooth into a thin sliver? · missed: if the tear reads as a pleat, delete it or redraw it? · missed: may one look-check round apply two fallbacks when two fail? · missed: what colour or edge makes the hand read at 1x on the dark ground? · missed: how steep is a raised cast arm (fp1b climbs)? · missed: a void-black hand on a dark ground needs a pale accent, not an edge
Questions: ask

Planned on Fable high; the run is on Opus (owner's standing rule). This chat is a coordinator sub-chat: questions go to the owner as numbered questions at the end of a turn, never `AskUserQuestion` (`.claude/project/sub-chat.md`).

## Brief (owner's words, verbatim)

2026-12-15, stopping plan `cadmus-full-pass` after its D17 redesign (round fp1c), in the Cadmus chat:

"you fucked up go back i want the version of my screen shot and then it just needs some minor fixes"

2026-12-15, on what the minor fixes are, via the coordinator:

"it just needs some minor fixes ... its 2 simetrical, also the arms looks weird, and whatever fable think as well."

The coordinator's framing of the task: minor polish of Cadmus's fp1b look (not a redesign).

## Pass test (what "done" means; judged by the `look-judge` or a named command)

Agreed by the owner, 2026-12-15 (D24):

1. "He is not a mirrored tent any more: the hood sits over the front of the hem, the back is one long line, and the hem's teeth are uneven."
2. "The arm comes out through the open front of the cloak (no sleeve: \"a cloack with no sleeves\"), and I can see a hand on the staff from far. No plank, no scribble." (Rewritten 2026-12-15 from the owner's words, D32-D34; it was "The arm is a sleeve of his own cloth that comes from inside the robe, ...")
3. "He is still the Cadmus I picked (fp1b): same hood, slit, horn, reds and height, tall and thin. Nothing reads as a slab, a box or shoulder ledges."
- Judged on: (1) scene size beside Mordrial, 1x and a 3x blow-up; (2) large alone, stand, walk and cast, fp1b left and the new look right; (3) one in-scene frame of beat `four`. Verdict by `look-judge` on (1) and (2), then the owner.

## Scope

- In: Cadmus's body below the hood, his arm and hand, in `js/genesis/genesis-figures.js` (the `cadmus` entry, the arm code only he uses), in stand, walk and cast; a Cadmus section in the ledger.
- Out (stays exactly as is): his hood, slit, horn, staff, colours, height; the other warlocks; every beat's timing and motion.
- Scope check: one source file, two specs, no new export, no new look beyond the Brief's two faults.

## Current state (explored 2026-12-15; anchors drift, grep the names)

- Base: the fp1b look as it stands on this branch (46176239 = 9b30c75f) (D2). Old points and all working: `.claude/plans/research/cadmus-polish-01-numbers.md` (only when a phase number fails its check).
- `js/genesis/genesis-figures.js`: `cadmus` entry :236-255 (`robe` :238, `hood` :240, marks 0-6 :242-250, `staff`, `arm` :252-253); the robe and marks are plain polygons through `hem` and `Mh` (:423-425, :645), a third value is the hem weight; light split `xsL` :429; arm :712-738.

## Open items

- review leftover: `unattended.md:43` (shared, the master's) still sends headless look checks to `look-judge`; D16 overrides it.

## Decisions (while asking; `(auto)` = taken while running)

- D1, D5 spent; D2-D11 are in Current state, Constraints and the phases.
- Designer's, ready gate, 2026-12-15:
- D12: mitt `#5c0810`; void only as the cuff crescent.
- D13: the tear facing left accepted.
- D14: sleeve `#801019` in both facings.
- D15: the cast sleeve sloped.
- D16: a look check is a `Q<k>` for the supervisor.
- D17: phase 1 under 2,500 bytes.
- D18: phase 3 diffs from `46176239`.
- D19: Cadmus alone keeps an arm and hand.
- D20: after look check 3 the supervisor shows the owner, then Stage done; phase 3 never does.
- D21: `Q<k>` lists its fallbacks; a FAIL takes the first unused.
- D22: look check 3 has a frame of the reaching cast.
- D23: a thin cast crescent is closed, in cast only.
- D24 (owner, 2026-12-15, via the coordinator, "take your first pick on all seven"): Pass test as drafted, "a hand" kept, full body shift, staff foot clear of the hem, tear kept, three phases, a missed question parks its phase.
- D25 (auto, phase 1): points built as typed; the implementer's tip-to-notch teeth depths (24.2/15.7/11.3/21.3 px) and tear length to its lowest point (30.8 px) differ from the plan's by definition only; every limit holds (neighbour teeth 4.4 px or more apart), so nothing re-tuned.
- D32 (owner, 2026-12-15, via the coordinator): the warlocks are creatures in a sleeveless hooded cloak with a front opening where the body shows (his words in the state file). This overturns D11, D14, D28 and D31: no sleeve, no red fist.
- D33 (owner, "V2 open full length", from `snapshots/cshot/mainland/park6/cloak_opening.png`): the cloak is open from below the hood to the hem. A void wedge `rgba(8,10,12,1)` with robe points [0.045,0.90] [0.065,0.75] [0.078,0.50] [0.095,0.03] [0.015,0.03] [0.025,0.50] [0.030,0.75], 0.08 wide at the hem (round `rpk6v2`).
- D34 (auto, supervisor): the arm is a bare void arm out of the opening, with a bend at the elbow (not a straight rod), ending in fp1b's black claw round the staff, with the staff running through the grip. In cast it rises at about the C1 angle. Reason: the owner said "with no clothes" was an option, the void matches his wraith reference, and the straight rod in park6 is the "weird arm" he keeps rejecting.
- D36 (owner, 2026-12-15, via the coordinator, verbatim): "cadmus thre arm justs needs to go right a tiny bit or t looks weird". Read as: the arm's root and elbow move forward (right when he faces right) by about 0.012 h. The hand stays on the staff and the staff does not move.
- D37 (owner, verbatim): "and the vertical liens of his clothes are sitll 2 simple". The cloak's plane lines are long straight verticals; make the folds richer: one bold pass, then iterate (his standing rule: one best sketch, not options).
- D38 (auto, supervisor, after look check cp2f failed): the next round fixes the three named faults. (1) The open front ends in points that follow the hem teeth, not a flat square block, and narrows a little toward the hem so it reads as parted cloth, not a plank. (2) The arm is thicker (about 0.035 h at the shoulder, tapering), with the elbow back and level with or above the hand in stand and walk (no V hanging below the hand). (3) A thin `#5c0810` edge on the arm's outer side and round the claw, so they read at 1x. (4) The three hem fold wedges become two longer, slightly curved folds that start inside a tooth and fade into a kinked plane line, not free-standing stripes.
- D39 (auto, cp2g): D38's 0.035 h shoulder width is the half-width (the old 0.032 was a half-width); half-widths 0.035/0.024/0.016. The rim's thin pieces pass as a designed edge.
- D40 (owner, 2026-12-15, verbatim "Fix as sketched" on `snapshots/cshot/mainland/park7/cadmus_fix.png`, round cp2h on top of 5740b030): (1) no rim: remove the `#5c0810` edge from the arm and claw (D38 (3) and D39's rim are out). (2) Bone claw: three filled `#e2c79c` talons round the staff, each `[P(0,g-.008), P(.024,g-.006), P(.044,g+.004), P(.047,g+.016), P(.034,g+.009), P(.020,g+.004), P(0,g+.007)]` for g in -0.016, -0.001, 0.014; palm and forearm stay void black; no stroke. (3) Remove the free-standing left hem fold patch (`#5c0810`); the `#801019` fold at the hem tooth stays. (4) The opening starts right under the chin: points [0.030,1.05], [0.040,0.97], [0.045,0.90], [0.065,0.75], [0.098,0.50], [0.082,0.145], then cp2g's hem points. No lining strip (the sketch's `#a3101c` lining is dropped: it did not show and split into slivers). The talons are new `--thin 4` pieces by design (bone-coloured shards); the sketch's count without the lining is the baseline to beat.
- D41 (owner, 2026-12-15, verbatim "Yeah" on `snapshots/cshot/mainland/park9b/cadmus_opening_higher.png`, after "the opening should reflect the arm. The arm is 2 centered" and "Maybe a bit higher?"): arm root forward and up, stand/walk `M(0.100,0.80)`, cast `M(0.103,0.73)`; the opening follows the arm (narrow slit under the chin, widest at the arm, narrowing to the hem): front (0.030,1.05), (0.036,0.95), (0.040,ct), (0.128,ay+0.04), (0.134,ay-0.03), (0.062,ay-0.15), (0.056,0.45), (0.060,0.145), hem unchanged; back (0.004,0.45), (0.006,ay-0.04), (0.016,ct); ay 0.80 stand/walk, 0.73 cast; ct = min(ay+0.17, 0.93). Arm lengths unchanged; the hand slides up the staff. Save point before it: c116ac6d.
- D42 (owner, 2026-12-15, verbatim "Yes that's better" on `snapshots/cshot/mainland/park11/cadmus_curves.png`): richer curves, the cloak one piece (spec `.claude/specs/cadmus-polish-park11-sketch.md`): back line a gentle S (6 points), lit/mid plane line 10 points, mid/dark 7 points, one long `#801019` fold in the lit panel from (-0.178,0.80) to a hem tooth at (-0.17,0.047). Rule (owner, after the rejected hood edge): the cloak is one piece; no horizontal line, band or value break across the body.
- D43 (owner, 2026-12-15, via the coordinator, verbatim "Just do the recommended" on `snapshots/cshot/mainland/park12/cadmus_legs_b.png`, after "The cloack would be longer than his legs"): the legs end above the hem. Void (the opening polygon) lower points: (0.056,0.50), right leg tip (0.042,0.26), notch (0.027,0.37), left leg tip (0.012,0.31), (0.004,0.50); the void no longer reaches the hem. Behind it, drawn first, the cloak's far inside, one flat `#3e060b` polygon: (-0.009,0.085), (0.004,0.45), (0.056,0.45), (0.060,0.145), (0.048,0.18), (0.026,0.004, hem weight 1 through `Mh`). Everything else as D42.
- D44 (owner, 2026-12-15, via the coordinator, verbatim "Ah Cadmus was better before this head improvement, go back" on `park14/cadmus_hood.png`): the hood sketch is rejected, never built. The hood and head stay as cp2k (cbd13d5b).

## Walk-through (one line: the pieces were shown together)

- The fixes, the untouched parts and the three phases were shown together in the one question round, 2026-12-15 (D24).

## Constraints (every phase)

- **Units.** 1 = `h`; x from the ground centre toward the staff, y up; px at h 140.
- **Never moves:** `hood`; marks 3-6; in `robe` and marks 0-1 every point at or above ly 0.905; the staff (its foot stands free of the hem, D7), `xs`, the palette, his height, the facing flip.
- **No shoulders on the outline** (D3): no outline segment near horizontal above the hem; nothing leans or stoops.
- **Art rules:** flat fills, light from the left, hard-edged shapes; no gradients, outlines or glow, no second `litShade`; only `#a3101c`, `#801019`, `#5c0810`, void `rgba(8,10,12,1)` and the two horn tones. Cadmus alone keeps an arm and hand (r18, D19); `mainland.md:16` "No arms, hands" holds for the other three.
- **Shots** (`C` = `py -3 tools/cshot.py mainland <the phase's round>`; pairs put fp1b left; pictures in `snapshots/cshot/mainland/r<round>/`), run by the implementer on the finished change: `C --fig cadmus --h 150 --beside mordrial --x3 --pair fp1b`; `C --fig cadmus --h 1400 --pose stand,walk,cast --pair fp1b`; `C --fig cadmus --h 1400 --face -1 --pair fp1b`; `C --fig <mordrial|aelius|velindra> --h 1400 --pair fp1b`, each must print `diff px: 0`; `C --fig cadmus --thin 4 --pose stand,walk,cast` must print `failing: 0 of m` per pose (run it once before the edit: only new failures count).
- **Seen from far** (`missed:`, old plan: 5 px of change went unseen): every change a phase claims is 9 px or more on the h 150 pair.
- **Look checks** (D4, D16, D20, D21; over `unattended.md`): a headless phase session cannot run `look-judge`. After its commit the phase sets its row to `done <sha> · look check Q<k>`, writes `Q<k>` under the state file's `## Questions` and stops with `Status: questions`; it never sets `Stage: done` or deletes the state file. `Q<k>`: "Look check n, for the supervising app session, not the owner (no `AskUserQuestion`): run `look-judge` on <every shot path> against <the Verify's statements and questions, in full>. Fallbacks, in order: <the Tuning fallbacks, word for word, or none>. PASS (Recommended): clear Q<k>, Next phase n+1 (look check 3: launch nothing, phase 3 step 5). FAIL: write the judge's reason line and `D<m> (auto)` = the first unused fallback into the state file, row n back to `todo`, Next phase 'n: that fallback only, round `cp<n>b` (then c, d), then the look check again', relaunch; none left: launch nothing, park the phase for the owner through the coordinator."
- **Git:** implementers work only in this worktree; commit by path; nothing lands without the owner's OK.

## Progress

| # | Phase | Kind | Needs | Rests on | Status |
|---|---|---|---|---|---|
| 1 | Body: outline, planes, hem, tear | code | - | D6, D8, D9, D10, D13 | done a8622f85 · 81290e72 · look check 1 PASS (cp1b) |
| 2 | Sleeve and mitt | code | 1 | D11, D12, D14, D15, D23 | done c116ac6d · look check 2 PASS (cp2h) · owner OK 2026-12-15 |
| 3 | In the scene, final pairs, the record | review | 1, 2 | D4, D16, D18-D22 | todo · steps 1-3 done 6de0fd6c, redo after phase 2 · the reach is sketched for the owner first |
## Phases

### 1 · Body (code)

Reviewed: agreed, D24.

One spec: the `robe` and marks 0-2 of the `cadmus` entry.

**`robe`**, 13 points: `[-0.120,1.060]`, `[-0.155,0.905]`, `[-0.246,0.022,1]`, `[-0.252,-0.043,1]`, A `[-0.095,0.130]`, `[-0.060,0.018,1]`, B `[-0.009,0.085]`, `[0.026,0.004,1]`, C `[0.048,0.180]`, `[0.170,0.028,1]`, `[0.152,0.918]`, `[0.136,1.020]`, `[0.100,1.060]`.
- The flare moves from the front to the back (D6): back edge 5.9 deg off upright, the heel on its line, 9.2 px further out; front edge 1.2 deg, its tip 11.2 px in. Hem 0.422 = 59 px; the peak (x 0.020) sits over its front 36 %; the staff foot (0.24) stands 9.8 px clear.
- Four teeth (D10): 22.0, 12.0, 8.0, 17.1 px (limit: neighbours 3 px apart); notches at ly 0.130, 0.085, 0.180 (limit: 5 px apart), the deepest (C) 12.5 px in front of the hem's middle; heel 6.6 px below the next tip (limit 6); front tip 3.9 px up (limit 3 to 5).

**Mark 0:** points 0-2 stay; then `[-0.075,0.780]` (the one bend), then the robe's seven points from A to `[0.152,0.918]`, then its 16 hood points. **Mark 1:** points 0-5 stay; then the robe's five points from B to `[0.152,0.918]`, then its 16 hood points.
- Planes (D8), light / mid / dark px: ly 0.78 13.0 / 14.0 / 18.2; ly 0.20 18.9 / 12.5 / 23.8; tooth roots 22 / 12 / 25. The shoulder stays 13 / 13 / 17, not D8's 10 / 14 / 19: its two points at ly 0.905 also colour the cowl.

**Mark 2**, the tear (D9), `#5c0810`: `[-0.0895,0.310]`, `[-0.125,0.130]`, `[-0.1313,0.090,0.231]`, `[-0.095,0.130]`, `[-0.0825,0.090,0.357]`, `[-0.065,0.130]`, `[-0.055,0.230]`. It rises from notch A, its top on the light/mid line: 25.2 px long, base 8.4 px, 7.0 px at the one kink (front edge), 4 px or more for its lower 75 %; 7.4 px of mid stays beside it. Facing left only its front edge shows, as a dark nick: accepted (D13).

Every x stays under 0.30 (`xs`; 0.170 + 0.035 sway), so the light plane stays on screen left in both facings.

**Verify.** Implementer: recompute the numbers above from the typed points, each against its limit; the Constraints shots, round `cp1`. Fallback: the tear fails `--thin 4`: delete mark 2. Then look check 1: statements 1 and 3 (not the stand-in arm), plus: not a column or coffin? nothing leans or stoops? the tear torn cloth, not a pleat (facing right only)? Seen, not judged: the tear's nick on the face-left pair. Tuning fallbacks, in order: (1) teeth too even: C to ly 0.210, B to 0.060, in `robe` and marks 0-1; (2) tear named: delete mark 2.

Notes: built 81290e72 (+4/-5); thin 4 no new failures (3/3/3 of 11), others diff px 0, front tip 3.4 px up; look check Q1 waits on the supervisor.

### 2 · Sleeve and mitt (code)

**Superseded 2026-12-15 by D32-D34 (no sleeve; a void arm through the V2 open front).** Build from the state file's Next phase. The text below is the old sleeve phase, kept as the record: reuse only its checks and shots, never its sleeve, crescent or mitt geometry.

Reviewed: agreed, D24.

One spec: the block `if (look && look.arm)` (:712-738). The plank and the 1.4 px fingers become one sleeve of his cloth and one fist (D11). Keep `sl`, `ux` to `ny`, `t`, `sX`, `sY` and `P` (:715-718) and `arm: { t: 0.77 }`; delete `Sh`, `El`, `Wc`, `seg`, `fo` and every fill. `P(lat, fwd)`: from the grip, lat across the staff (negative toward the body), fwd up it. Three `fillPoly` calls in this order, one code for every pose but the two body points, lower when `pose === "cast"` (:657, D15):

1. **Sleeve**, `#801019`: root `M(0.100, 0.930)` (cast `M(0.100, 0.878)`), `P(-0.040, 0.036)`, `P(-0.040, -0.038)`, `P(-0.060, -0.080)` (torn point), elbow `M(0.118, 0.868)` (cast `M(0.118, 0.852)`). One colour in both facings (D14), not a [lit, shade] pair.
2. **Cuff opening**, void: `P(-0.036, 0.034)`, `P(-0.036, -0.038)`, `P(-0.070, -0.036)`, `P(-0.082, -0.008)`, `P(-0.062, 0.014)`.
3. **Mitt**, `#5c0810` (D12), no fingers, no highlight: `P(-0.038, -0.022)`, `P(-0.032, 0.026)`, `P(0.018, 0.028)`, `P(0.036, 0.012)`, `P(0.034, -0.020)`, `P(0.004, -0.028)`.

Targets (working: digest 02 = research `cadmus-polish-02-sleeve.md`): mitt 10.4 x 7.8 px (limit 10 x 7); drawn last, it leaves the void as a crescent between sleeve and fist, largest square 4.6 px in cast, the thinnest (limit 4); cast top edge up 11.3 deg, underside down 10.8 (limit: both 10 off level, D3). The staff turned by `o.reach`: look check 3 (D22).

**Verify.** Implementer: the Constraints shots, round `cp2`; recompute both cast angles; from the `--thin 4` list report the sleeve, the crescent and the mitt (its own `#5c0810` piece, 10 x 7 px or more). Fallback, the crescent fails: standing or walking, its third and fourth points to `P(-0.074, -0.038)`, `P(-0.084, -0.010)`; in cast (also after that): when `pose === "cast"` skip draw 2 and put the mitt's first two points at lat -0.042, over the sleeve end: it butts the cuff, no void sliver (D23). Then look check 2: statements 1, 2 and 3, plus: in cast an arm raised, not a shoulder ledge? on the face-left pair the sleeve cloth, not a strap? Tuning fallbacks, in order: (1) the hand not seen from far: every mitt fwd and positive lat times 1.25; (2) the sleeve still a plank: torn point `P(-0.066, -0.100)`, standing elbow `M(0.112, 0.880)`; (3) a ledge in cast: cast root `M(0.100, 0.862)`.

### 3 · In the scene, final pairs, the record (review)

Reviewed: agreed, D24.

No source change unless the reviewer finds a defect (then one implementer spec, and the shots again).

1. **Shots, round `cp3`:** an implementer runs the Constraints shots and reports the numbers. The phase session runs the two scene commands itself (about 320 s each, timeout 420000 ms; too long for an implementer): `C --beat four --at 3.6 --pair fp1b`, which writes `pair_f_0216.png`; then the reaching cast (D22), in its own round, no pair: `py -3 tools/cshot.py mainland cp3v --beat velindra --at 5.9` (`vHelp` = 1 there: he casts with `o.reach` toward Velindra).
2. **Review:** `reviewer-light` (under 150 changed lines, else `reviewer`) on `git diff 46176239..HEAD -- js/genesis/genesis-figures.js` (D18), with the Constraints lines "Never moves", "No shoulders" and "Art rules" as its checklist.
3. **Ledger:** add a `## Cadmus` section to `.claude/cutscene/mainland.md`, shaped like the section above it (Status, Words, Keep, Never): its four lines word for word from research `cadmus-polish-03-ledger.md`, the two phase commits filled in.
4. **Look check 3:** statements 1, 2 and 3 on the `cp3` pairs (beside Mordrial 1x and 3x; stand, walk, cast; face left) and the two scene frames; the judge first says which way he faces in each. The tear is judged facing right only; facing left: the sleeve cloth, not a strap? In the `cp3v` frame: still one sleeve, not a stretched strap? Not seen casting there: no FAIL; the supervisor adds Open items `review leftover: cast with reach is not shot; the supervisor checks it in the Try before landing`. No tuning fallback.
5. **After a PASS** (D20), the supervising app session: the same pictures to the owner, fp1b left and the new look right, with the judge's verdict; then run.md "Last phase done → Stage done". Landing waits for his OK.

## Carry forward

- Pictures of the base look: `snapshots/cshot/mainland/rfp1b/` (gitignored, in this worktree).

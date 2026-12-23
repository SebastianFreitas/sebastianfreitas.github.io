Status: blocked
# Plan state: cadmus-motion

## Plan
`cadmus-motion`, `.claude/plans/cadmus-motion.md`; branch `claude/warlock-cadmus-1991cb`, worktree `C:/Users/Traff/Desktop/sebas/Portfolio/.claude/worktrees/warlock-cadmus-1991cb` (run with `--here`).

## Architecture now
- `js/genesis/genesis-cloth.js`: sheet option `skin` (absent = 0): in `tri` each point also takes the relative wind's part along the surface, times `skin * air`. Cadmus's sheet in `genesis-figures.js` (`cl.sh = window.GenCloth.sheet({`) passes `skin: 0.4` (D20); no other sheet passes it.
- Same file, option `relWind: [lo, hi]` in h/s (absent = off): each step wind x gains `sg * clamp(|r|, lo, hi) - r`, r = mean cell wind x less the pin row's x velocity, `sg` held while |r| < lo / 2, cleared in `reset`. Wind y and z are untouched. `sh.rel` = raw r, h/s, on every sheet. Cadmus's sheet passes `[0.64, 2.375]` (D21); no other sheet does.
- Same file, option `open: [lim, gx, gy]` (absent = off): a column whose hem is nearer its pin (in x, y) than `lim` of its tether is pulled down and along the band's wind, harder the shorter it is (D23). `sh.open` = the largest 1 - d in the step. Cadmus's sheet passes `[0.75, 50, 140]`; no other sheet does.
- `js/genesis/genesis-figures.js`: `F.cadNum`, a new object each frame Cadmus is drawn: `t` (G.t), `sx`, `fy`, `top`, `z`, `hw` (0.25 h in px), `flipN` (fold cells painted), `flipRaw` (cells flipped, painted or not), `bandN`, `bandW`, `hid` (Mordrial writes it when drawn after him in the same `G.t`), and since phase 4 `spd` (pin row's x velocity, h/s), `len` (pin row to hem in y, 1 = rest), `rip` (max - min of the 17 column means of the cloth's light, before the ease; no unit), `str` (`sh.stretch()`), `trl` (hem less pin row in x, h, + downwind = +x), `slt` (slit off plumb, h), and since phase 5 `rel` (`sh.rel`, before the band acts), `opn` (`sh.open`), `vy` (pin row, h/s, + = down), `spn` (pin row to hem, straight, 1 = rest). Null when the cloak is not drawn; `rip` also when its marks are not painted.
- Same file: `cl.pa` = this frame's `pinsAt`; `spd` uses a local 1/120, the cloth's own sub-step (not exported).
- Same file: `sh.flipT` beside `sh.bandS`, a timer per cloth cell; a flipped cell is painted `#3e060b` from 0.1 s (D17). Until then the cloak's base and bands show there.
- Same file: `flo(t)`, his one float in every beat, from `F.cadFlo` = FB 0.08, FA 0.05, FT 3.4; `pinsAt` and `body` add `flo(G.t) - flo(time)` for past sub-steps. A cast still dips the body 0.01 h over 0.2 s (`dipY`).
- `js/genesis/genesis-saga-state.js` `cadAt`: no `hov`, `bob` or `hk`; the set-off dip is `DIP` 0.025 at fifth 0.04 to 0.24 s.
- `tools/pairvid.py`: two rounds' frames side by side as one webm plus `<out>_mid.png` (`--help`). `--auto <after data.json>` reads `value.sx, value.top, value.fy` in screen px.

## Completed phase
5, Fall cloak: `open` built and set, **check missed on `str` and `rip`** (Q2). The bundles are gone. e2feaa9a (option, off), 57e64485 (`open: [0.75, 50, 140]`, one line). jscheck ALL OK. Review: none (20 lines). No picture was read, so nothing here says how it looks.

r15r (`open` off) against r15h: 145 frames, 0 differ. Fall, 1.9 to 7.6 s, 136 frames:

| check (D24) | r15r, off | r15o, [0.75, 50, 140] | |
|---|---|---|---|
| `spn` >= 0.604, at least 85% | 36.0% | 87.5% | pass |
| `spn` < 0.4, at most 3 frames | 43 (least 0.032) | 0 (least 0.408) | pass |
| `str` <= 0.309 in all | max 0.293 | 3 over: 2.02 s 0.453, 2.07 s 0.497, 4.93 s 0.409 | **miss** |
| `rip` < 0.097, no more frames than r15r | 5 | 8: 3.94, 3.97, 4.31, 5.94, 5.97, 6.02, 6.07, 6.08 s (least 0.029) | **miss** |
| mean `rip`, at least 80% of r15r's | 0.431 | 0.442 | pass |
| whips, at most 0.1 s later than r15r | 0.00 0.08 0.08 0.11 0.13 | 0.00 0.11 0.08 0.08 0.13 | pass |

- `len` < 0.174 (no gate): 58 frames to 12.
- `spn` < 0.604 in r15o: 2.23 0.493, 2.27 0.410, 2.31 0.423, 4.48 0.560, 4.51 0.577, 4.72 0.567, 4.77 0.539, 5.19 0.505, 5.22 0.459, 5.27 0.456, 6.80 0.529, 6.85 0.408, 6.88 0.562, 7.01 0.579, 7.31 0.596, 7.35 0.578, 7.39 0.593.
- The fallback (`lim` 0.8, r15u) was not run: the plan keeps it for a miss on `spn` or a late whip. So there is no r15u.
- r15v, `fifth`, against r15l: every written line passes. Flight set, 63 frames: least `spn` 0.733 (0.604 wanted), mean `rip` 0.760 (r15l 0.428), mean |`trl`| 0.387 (r15l 0.462, so 0.84; 0.8 wanted). Hover, 39 frames: `slt` >= 0.10 and `len` >= 0.55 in all, least `slt` 0.137, `trl` 0.142 to 0.377 (mean 0.229), max `str` 0.018, mean `rip` 0.267.
- Not gated, but in r15v: `str` is 0.36 to 0.49 from 0.29 to 0.48 s (the set-off); r15l's largest over the clip was 0.347. Both `relWind` and `open` are new against r15l, so which one does it is not known.
- Pairs for the owner, r15r left, r15o right, all in `snapshots/cshot/mainland/r15o/`: `fall_before_after.webm` (the whole fall); stills `pair_bundle_mid.png` (about 4.43 s, a fold), `pair_stretch1_mid.png` (about 2.07 s), `pair_stretch2_mid.png` (about 4.93 s), `pair_flat_mid.png` (about 6.07 s).

## Next phase
None until Q2 is answered: phases 6 to 8 need 5. `open: [0.75, 50, 140]` stays set meanwhile.
Then: pick 1 closes phase 5 as a new D (row `done`) and phase 6 runs. Pick 2 or 3 is one line of the sheet (beside `relWind`), jscheck, commit, r15u (`cshot.py mainland 15u --beat fall --t 1.6,7.6 --fps 24`) and r15v again. The dumps are `snapshots/cadq/fall3.js` and `fifth3.js`, passed as `--dump "$(cat <file>)"`; the summary is key `sum` of the last frame's value.
Phase 6's before numbers (`sx`, `top`, `fy`, `hw`, `hid` a frame) are in the `data.json` of r15r and r15o, the same in both: `top` is under 32.4 px from 2.64 to 4.02 s, least -40.6 at 3.14 s; `hid` is 0 throughout.

## Requirements / gotchas
- Model runs (owner, 2026-12-22): every test is a script file made with the Write or Edit tool in `snapshots/cadq/`, run with a short `py -3 <file>`; no inline Python, no heredocs; scripts read only that folder and `js/genesis/genesis-cloth.js`, nothing under AppData. A refusal even so: stop, `Status: blocked`. A hook refuses the main session writing any `.py` or `.js`: the implementer writes them from a spec.
- `snapshots/cadq/` (gitignored, never commit): `notes.md` (all numbers), `fm2.py` and `fm3.py` (the cloth on his real path; `open` is called `fold` there: [lim, gx, gy, 0]), `avg.py` (many settings over shifted starts), `t1.py` to `t7.py` (the sweeps), `fall3.js` and `fifth3.js` (the `--dump` expressions, 145 frames each).
- Let the page do the sums. `$TEMP/cadq/dump.js` (outside the repo) is the `--dump` expression phase 4 used: `sed 's/@B/<beat>/;s/@N/<frames>/'`. It keeps every shot frame on `window.__h`, returns one short row a frame and, on the last two, the hover and flight sets' figures. `fifth3.js` is the same with `spn`, `opn`, `vy` added.
- A round that `pairvid.py --auto` will read must return `sx`, `top`, `fy` as keys of the value; r15j to r15m do not.
- Dumps (D18): only this run's own `snapshots/cshot/mainland/r*/data.json` in this checkout, with the Read tool, nothing wider; no inline Python over them, and tell the implementer the same. If the guard refuses the Read, stop with `Status: blocked`. One `fall3.js` or `fifth3.js` file costs about 25k to read, whole.
- Round names go to `cshot.py` without the leading r (`15c`). 145 frames take about 340 s. One per Bash call, `timeout` 600000.
- The plan's line numbers in `genesis-figures.js` are old. Grep the names.
- A dumped `value.t` is the figure's clock and runs about 0.05 s ahead of the beat time (`at`); 24 fps frames are 0.032 or 0.048 s apart, sometimes 0.016 or 0.064.
- The main session may change source only through the Edit tool (a hook refuses `sed -i`).
- `snapshots/cshot/mainland/r13bfw/` holds the r13b fall's frames.
- `.claude/handoff.md` belongs to the supervising app chat: leave it.
- `pairvid.py --box` does not cap the width at 1920; `--auto` does.

## Questions
none (Q2 answered by D25)

## Blocker
The owner rejected the approach (D25): do not run any phase. The supervising chat makes one motion sketch with the outline nearly still and the wind in the moving shadows; the plan is rewritten or closed on his verdict.

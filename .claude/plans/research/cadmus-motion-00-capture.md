# cadmus-motion: capture facts (intake, 2026-12-21)

Not a research digest: the commands and numbers a capture phase needs. Nothing here was shot today; the flags are rebuilt from frame names (`f_<round(t*60)>`, 24 fps, both ends of `--t` shot) and the code.

## cshot (`py -3 tools/cshot.py --help` read 2026-12-21)

`py -3 tools/cshot.py mainland <round> --beat <id> --t a,b --fps 24 [--clip] [--against <round>] [--pair <round>] [--dump "<js expr>"] [--root <checkout>]`. Writes `snapshots/cshot/mainland/r<round>/` (gitignored; the round's old files are replaced). Times count from the start of `--beat`. About 5 to 6 min a run (29 to 145 frames took 295 to 340 s; one took 633 s). Exits 1 on a console error.

| Clip | Beat | `--t` | Frames | Before round (r13b) | Last r14 round | Beat known from |
|---|---|---|---|---|---|---|
| cast-start | `velindra` | 3.4,4.6 | 29, f_0204..f_0274 | r13bc1 | r14c1c | ledger (cast velindra); speck frame f_0234 = 3.90 s |
| cast-end | `velindra` | 7.8,9.0 | 29, f_0468..f_0538 | r13bc2 | r14c2c | ledger names the beat; window from frame names |
| glide-four | `four` | 2.5,4.5 | 49, f_0150..f_0270 | r13bw | r14w8 | ledger ("walk four 2.5-4.5") |
| takeoff, flight | `fifth` | 0,6.0 | 145, f_0000..f_0360 | r13bm | r14m | code only: `cadAt` runs on the fifth beat's clock (set-off 0.14 s, glide to 3.57 s). Not confirmed by a label: check the beat printed on the first cell of the new sheet, or the title bar of `snapshots/relay/cadmus-r14/flight_mid.png` |
| fall | `fall` | 1.6,3.0 | 34, f_0096..f_0178 | r13bf | r14f2 | ledger (strike fall 1.6-3.0) |

Beat lengths (`js/genesis/genesis-state.js:89-95`): velindra 11.0 s, four 6.0, fifth 10.5, fall 8.6.

The fall window as sent shows one strike of three. From `ringFightAt(1, fl, ...)` (`js/genesis/genesis-rex.js:106-115`, fl = t / 8.6): strike peaks where 22 fl + 1.9 = pi/2 + 2 pi k, so at 2.33 s, 4.78 s and 7.24 s; the ring's top (angle -pi/2) is at fl = (1.2566 + 1.5708) / 7 = 0.404, so 3.47 s; he is fully on the ring from 1.89 s (fl 0.22) to 6.88 s (fl 0.80). A window of 1.6,7.6 is 145 frames, about 5.5 min.

r13b before frames exist only for the windows above. The r13b checkout the handoff names (`$TEMP/cadq/r13b`, 53a3c340) is gone (checked: no folder, not in `git worktree list`). A wider "before" needs that commit served through `--root` from a copy outside the repo.

## pairvid (outside the repo)

`$TEMP/cadq/pairvid.py` (58 lines, PIL + ffmpeg; Git Bash: `T=$(cygpath -u "$TEMP")/cadq`): `pairvid.py before_dir after_dir out.webm scale (box x0,y0,x1,y1 | track hy0,hy1,halfw,y0,y1) [title]`. Pairs frames by file name from the before round, labels "BEFORE r13b" / "AFTER r14" (hard-coded), 24 fps VP9 crf 28, also writes `<out>_mid.png`. `track` centres the crop on his hood (red pixels in the y band hy0..hy1).

Recovered arguments: fall scale 1.25 box 560,0,1100,460; cast-start scale 2 box 860,230,1110,560; cast-end scale 2 box 690,240,930,560; glide-four scale 2 track, half width 110, y 280-600 (hy0, hy1 not recovered). Take-off (about scale 1.5) and flight: not recovered.

The tool is in a temp folder no headless session can count on and `cutscene.md` allows no per-round capture script. A phase must first move it into `tools/` (a `--pairvid` mode on `cshot.py`, or `tools/pairvid.py` with its MAP row), with the labels as arguments, and pick the two lost crops by rule (box = his bounding box over the clip plus 60 px, scale so the pair is at most 1920 wide).

Sent clips: `snapshots/relay/cadmus-r14/{takeoff,flight,glide-four,cast-start,cast-end,fall}.webm` (+ `_mid.png`), gitignored. New ones go to `snapshots/relay/cadmus-r15/` (memory: relay from this worktree's own folder).

## Numbers a phase can dump instead of reading pictures

- `F.cadBand` (`genesis-figures.js:878`): the 16x26 cell tones (-1, 0, 1) of the last panel drawn. It does not see a piece smaller than a cell (its tone is the cell mean), so the speck needs the cut pieces' own areas exported.
- `F.cadDbg` (`:906`): arm lengths and bend. `sh.stretch()` (`genesis-cloth.js:270`): edge stretch of the sheet.
- `S.cMo` (`genesis-saga-state.js:312-321`): `vx`, `vy` in h/s, `lift` in h.

## Run rules (moved from the plan's Constraints, 2026-12-21)

- Captures: one `cshot.py` per Bash call by the phase session, foreground, `timeout` 600000 ms (runs took 295 to 340 s, one 633 s), never two at once, never an implementer; a timeout: once more with `run_in_background`, go on when told it ended; again: `Status: blocked`. Round `r15x` is the folder `snapshots/cshot/mainland/r15x/`: `cshot.py` adds the leading r itself (`cshot.py:177`), so every round argument below, `--against` too, is passed without it (`15a`, `14c1c`). Numbers come from `--dump "GenFig.cadNum"` (`data.json`); the session reads no frame.

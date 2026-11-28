# hud-colors: intake digest (2026-11-27)

## Sources read

- `js/hud/hud-c25.js`: constants `:7-18`, text helper `:93-134`, lamps `:372-377 :773`,
  `leftNow :1003-1073`, mount/resize/draw `:1223-1272`. Paint bodies not read (144 KB);
  the drawn colours come from the recorder below.
- Owner memory `hud.md`: source of D1 to D7; on empty space v20 "You need to fill these
  empty spaces", v27 "so much space unused", v34 "the number must suport the visuals
  intuitivelly", v37 "busy-state ID column too empty", v15 "empty middle? NO",
  2026-11-23 "there always some random resonanse", "dont miror stuff, dont repeat info".
- `.claude/rules/instruments.md` (binds), `js/bridge/bridge-env.js:1-30 :86-98`,
  `js/hud/hud-models.js:143-170` (`leftLamps`), `tools/hudshot.py`, `tools/snap.py:94-106`.
- Web (two searches, only for the fill): sonar and fish-finder manuals (a waterfall or
  history display scrolls time along one axis, newest at one edge, so a quiet sensor still
  shows a moving record); Airbus "dark cockpit" (in normal flight the panel stays quiet,
  lights mean something changed): the opposite choice, calm looks calm.

## Recorder (works)

`py -3 .claude/plans/research/hud-colors-rec.py . <run> --size 2000x1009 [--site hell] [--burn 2]`
wraps `tools/hudshot.py` and writes one HUD frame (every text, stroke, fill: colour, alpha,
box, layer) to `snapshots/hud-colors-rec/<shot>.json` (gitignored). About 40 s a run, exit 0.
The first version hung because `tools/snap.py` stops the page clock and the collector
awaited a `setTimeout`; it now runs the frame with `page.clock.run_for(120)`. It stays in
the repo as the base of the Pass test's colour census (count of colours outside the palette).

## Per-element table (recorded calm, 2000x1009; boxes in screen px)

| Wing | Element | Box x, y | Owner | Drawn today | Verdict |
|---|---|---|---|---|---|
| L | speed scale, `0 %` | 20-130, 750-830 | gold | GOLD strokes and value, grey labels | ok |
| L | locator: tape n/e/s/w, `brg 090`, `sites`, `met`, `ring`, `W 0`/`E 0`, near | 130-396, 750-940 | blue | C_HULL strokes, C_HULL_GLOW values, grey labels | ok |
| L | sound monitor: bars, `str 11`, `voice future`, `env chaos` | 20-130, 838-940 | white | bars CREAM (51 ops), values C_TOP | bars cream |
| L | drift: `lat`, `vert`, `drift`, dot field | 20-125, 945-1005 | gold | GOLD | ok |
| L | nose: slope edge, resonance `0.08`, plate `ns-52`, scale `1.0 .50 0`, `1 unread` | 400-620, 775-960 | red | edge 240,236,222; C_NOSE; 200,48,47; 216,106,102; scale and unread count CREAM | as approved (D4) |
| L | lamps, 13 | 186-545, 965-1000 | per lamp | lit red / blue / white by `:374`, unlit tags grey | ok |
| L | outside: `rad`, `g`, `ext` | 570-770, 960-1005 | white | strokes C_TOP, values CREAM | values cream |
| R | bus rail: `28.1 V`, `bus 4.5 kW`, `drv thm lsp gnc`, `spare 1.5` | 1500-1870, 768-805 | gold | GOLD strokes, values CREAM (spare GOLD) | values cream |
| R | cabin: `21.4°`, `set 21.0`, trace | 1870-1980, 720-830 | white | C_TOP strokes, value CREAM | value cream |
| R | fuel: hero `100 %`, `full`, scale `100 50 0` | 1440-1610, 818-968 | gold | GOLD strokes and scale, hero and `full` CREAM | values cream |
| R | thrust heat: `hot 80`, `0 %` | 1240-1410, 960-1000 | gold | GOLD strokes (62), 12 CREAM strokes, values CREAM | values cream |
| R | ship drawing, `hull 100`, `fin 100`, `hull stress 41 %` | 1545-1870, 807-961 | by part; stress blue | `41 %` C_HULL; `100`s and titles `ship`, `hull stress`, `life` CREAM | values and titles cream |
| R | life, human: `n2 78`, `co2 0.05`, `temp 21`, `p 97`, `rh 40`, `o2 21`, `g 0.00` | 1840-1976, 848-1000 | white | C_TOP, but `o2`, its `21` and `g 0.00` CREAM | three cream |
| R | life, lower crew: `h2so4 3.0`, `co2 97`, `484`, `8987`, `1` | 1876-1976, 908-1000 | blue | C_HULL | ok |
| R | lamps, 14 | 1456-1824, 972-996 | per lamp `:773` | all unlit (grey tags) when calm | ok |
| - | log, span line, size stepper | - | none | gold, cream, grey | not a wing (Brief: "the full 2 wings") |

Counts: left 9 colour values on screen, right 6. Cream text on a gold monitor: 8; on a
white monitor: 7 plus the sound bars; 3 cream titles. Under `--site hell` the same colours
plus `239,230,204` and `163,40,42` (nose). `report()` also lists faults this plan does not
own: right overlaps `human|n2 78`, `o2|21`, `lower|co2 97`; `"fin" x ship`, `"lim" x sigstrip`.

## Problem 1 in numbers (left wing, 10 px ink cells, wing outline and big arcs left out)

- Ink cells: calm 1028, hell 1127 (+10%), burn toward a contact 1066.
- Fills only under an effect (hell): the ID plate column beside the nose slope, x 420-500,
  y 870-960 (4 plates `ns-70 ns-50 ns-60 sg-8310`; calm has one, `ns-52`, at y 948); the
  bars on the slope, x 490-580, y 820-860; the slope fill, x 580-600, y 870-940.
- Fills only with a contact (burn): the sonar face, x 130-260, y 860-940 (blip and
  `1,385 m`). Calm: 0 contacts, `sites 0 · met 0`, near `none`, `ring 0.00`: the 260 x 121
  dial (`paint.wing L.dial 132.5,814 to 392.5,935`) shows its arcs and the sweep only.
- Calm holes (ink-free runs of 60 px or more): H1 x 400-500, y 830-960 (100 x 130, the
  plate column); H2 the sonar face, x 130-260, y 850-940 (130 x 90); H3 x 500-620,
  y 970-1000 (120 x 30, between the lamps and `outside`); H4 x 610-790, y 910-950 (right of
  the slope foot: may be outside the wing outline, check on the picture before using).
- Also idle when calm: `speed 0 %`, `lat +0.00`, `vert +0.00`, `drift 0.0`, `str 11` of 100.
- Calm env (never zero in open space): `chaos 0.50`, `future 0.64` (unformed), `jitter
  0.15`, `res 0.08`, noise channels `n1 n2 n3`. Hell: `nomic 0.41 wear 0.44 rad 0.41 heat
  0.47 g 0.77 rho 0.82 res 0.40`.
- Readings the ship has and the left wing does not draw as a visual: `chaos` and `future`
  (lamps only, plus the `env chaos` tag), `rho` (medium density), `wear`, `glare`, `sway`,
  `echo`, `twin`, `link`, `contained`, `frozen` (site-only, zero when calm), the 5 s `str`
  history `strBuf`, the sound bars' history, the distance and bearing of the next unread
  signal and of the next site beyond sonar range (the span line shows the first as a pin).

## What we take

- Problem 2 is one decision: cream is a second white used for values and three titles.
- Problem 1 is not a missing monitor: the wing's two biggest surfaces (sonar face, plate
  column) are driven by contacts and sites, so open space shows frames with nothing in
  them. A fill that is honest uses what is never zero there: the two world fields, the
  sound history, or what lies beyond sonar range.
- Judge passes have not predicted the owner's taste on this HUD; his rule is one change
  at a time, sketch first, port after his word.

## Not done

- No picture was opened: `file-guard.py` refuses image reads to this agent. The shots are
  `snapshots/hud-colors-intake/hud-2000x1009.png` (calm), `-hell-claimed.png`, `-burn.png`,
  and 2x crops `calm-left.png`, `calm-right.png`. The look (does H1 or H2 read as the empty
  patch the owner means; is H4 inside the outline) needs the manager or the owner.

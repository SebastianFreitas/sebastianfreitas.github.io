# Cutscene ground (audit 2026-12-01)

Where every cutscene stands, as the starting point for per-cutscene chats
running at the same time. Read-only audit of main at f4543431; full notes
were kept outside the repo. Per-scene detail lives in the scene's ledger
(`.claude/cutscene/<scene>.md`); this file is the map across all of them.

## Owner's decisions (2026-12-01, these win over anything below)

- **Mainland is parked.** No work on it for now.
- **Birth is done.** No open faults; nothing to do.
- **Captions do not count.** Work is on the visuals only; captions may be
  removed later. Never fix or judge a scene by its caption text.
- **Root and Rex are two different cutscenes and must not share looks.**
  Root is what happened inside the root. Rex is the first soul beings
  being born, and the death of Rex. A change in one must never show up in
  the other: where they draw from the same code (`genesis-flesh.js` womb
  deflate and seal, the `genesis-soup.js` palette), the chat that wants a
  change copies the part into a file of its own scene first and changes
  only its copy.
- **Valkhar next, carefully**, in its own chat; **Root** in another.

## The five scenes (and only five; three are worked now)

One engine plays them all: `js/genesis/` (conductor `genesis.js`, script
`genesis-state.js` BEATS + SCENES + SCENE_ORDER at :115-122). Each scene is
a beat range played by `Genesis.playScene(id)`. URL: `?gscene=<id>` plays
one scene, `?gbeat=<beat>` jumps to a beat, `?genesis=1` plays all five in
order. Beacon triggers: `BEACON_SEGMENT` in `js/bridge/bridge-notes.js:114`
(plays on the first claim after the XP ceremony, then "Watch again";
journal replay in `bridge-panel.js:65-69`).

| # | Scene id | Owner's name | Beacon | Beats (roman) | State | Last owner verdict | Ledger |
|---|---|---|---|---|---|---|---|
| 1 | `birth` | birth / first cutscene | `bnote-void` | point..walk (I-VII) | Built; owner feels done | 2026-11-22 | none (memory: genesis-direction, genesis-creatures, genesis-ceiling, genesis-blast-sea-and-sky, titan-fight) |
| 2 | `root` | root beacon, the womb | `bnote-root` | root..corrupt (VIII-XV) | Built, never reviewed as its own scene | none after 2026-11-21 (womb was kept out of the birth review) | none |
| 3 | `rex` | Rex fights Obrokxus | `bnote-rex` | burst..land (XVI-XX) | Being built (rex-anim-style, branch `claude/exciting-nightingale-a94ceb`) | 2026-11-30 | `rex.md`, `anim-standard.md` |
| 4 | `valkhar` | "the lost city", gods vs Obrokxus form 2 | `bnote-rex-valkhar` (The Lost City of Valkhar) | gods..stalemate (XXI-XXVII) | Built; old look-judge fails left open | 2026-10-16 | none |
| 5 | `mainland` | the mainland | **none** | firstlock..now (XXVIII-XXXVI) | Built; reachable only by `?gscene=mainland`, full play, journal | none found | none |

### Beats and seconds

- **birth:** point 2.0, drawn 3.5, break 3.45, elements (driven), matter 7.5, trade 9+, walk 7.0.
- **root:** root 5.8, enter 5, soup 7, eye 7, roles 8, circle 7.5, chains 8, corrupt 6.5 (~55 s).
- **rex:** burst 8.9 (+31/12), shed 7.1, duel 12.75, drop 6, land 7.
- **valkhar:** gods 7, calm 5.5, deep 11, slip 7, flee 11.6, war 9.2, stalemate 5.4 (~57 s).
- **mainland:** firstlock 6.8, cadmus 10, aelius 8.6, velindra 11, four 6, fifth 10.5, fall 8.6, return 7.6, eternity 8.8, now 2.6 (~80 s).

## Where the owner's list is off

- The list is complete: no sixth cutscene in code, `.claude/` or memory.
  The only extra is an unplanned idea, `.claude/ideas/genesis-old-ones-eyes.md`
  (retell Genesis as one old one's memory), parked.
- **Valkhar is more than one fight.** It is the gods arriving through Rex,
  ten thousand years of war inside Rex (deep, slip), Obrokxus fleeing
  (form 2 to form 3, the centipede-horse) and the war of the children
  (Vorath, Malgrur, Seravim), ending in a stalemate.
- **Mainland has no beacon.** `bnote-land` and its five faction sites are
  not in `BEACON_SEGMENT`, so a visitor never sees it from the map. It is
  also nine beats (Mordrial, Cadmus, Aelius, Velindra, the four of the
  void, the Hound, Mordrial's fall, the return, Almur searching), the
  longest scene.
- **The womb is in two scenes.** `root` is the womb from outside and in;
  `rex` opens on the womb too and ends with Rex becoming the land between
  womb and void. Womb look changes affect both.
- **Birth beacon name.** Memory `genesis-direction.md` says "bridge beacon
  (maybe chaos beacon)"; code says the void beacon `bnote-void`.

## What each scene is missing

- **birth:** no ledger and no final watch. Owner says it is done; needs one
  whole watch (`--path /`, triggered from the void beacon, never
  `?genesis=1`) to confirm, then close it. Owner parked "move cutscenes
  to video" until the portfolio is nearly done (2026-11-02).
- **root:** no ledger, no verdicts ever as a scene. Needs a first watch and
  a fault list, then beat-by-beat fixes. Shares the womb with Rex.
- **rex:** beats 1, 2a, 2b, 4 approved; open are beat 3 (poison, sketch on
  the branch), beat 5 (duel faults), beat 6 (drop/land joins, "fat" fix),
  and the opening framing. Owner asked for a whole-scene watch
  (`--path "/?gscene=rex"`) before judging drop. Contradiction: the
  `drop` caption says "Obrokxus crushed beneath him", the owner's ending
  (2026-11-26) is the curl.
- **valkhar:** no ledger; last verdict 2026-10-16. A look-judge failed Almur,
  Ixu's arms, Serus's grey, Ulden and the firstlock beam and those were
  never decided. Obrokxus form 2 must not be changed by Rex work (owner
  2026-11-22: it "is from another cutscene").
- **mainland:** no ledger, no verdicts, no beacon. Needs the owner's call on
  a trigger first, then a first watch and a fault list.

`.claude/project/cutscene.md` asks for a ledger before a scene's first
build round: root, valkhar and mainland each start by writing one.

## Running them at the same time

Files every scene shares (one chat at a time, small edits, merge often):
`genesis.js`, `genesis-state.js` (beat timings), `genesis-paint.js`,
`genesis-eldpal.js`, `genesis-figures.js`, `bridge-notes.js`,
`bridge-panel.js`, `css/bridge.css`, `.claude/MAP.md`.

Overlaps between scenes:

| Files | Scenes |
|---|---|
| `genesis-titans.js`, `genesis-obrok.js` (Obrokxus forms), `genesis-voidforms.js`, `genesis-duo.js`, `genesis-gods.js`, `genesis-rex.js` | rex, valkhar, mainland |
| `genesis-hosts/seraphin/malgrur/vorgath/armies.js`, `genesis-saga*.js` | valkhar, mainland |
| `genesis-flesh.js`, `genesis-oldones/oldkin/attire.js`, `genesis-ceiling*.js`, `genesis-tier3.js`, `genesis-void.js` | birth, root |
| `genesis-flesh.js` (womb deflate, seal), `genesis-soup.js` palette | root, rex |

Files only one scene owns: `genesis-rexout.js` (rex);
`genesis-soup/eye/roles/circle/chains/corrupt.js` (root);
`genesis-depths.js` (valkhar); `genesis-mainland.js`, `genesis-ritual.js`
(mainland).

The Rex branch now touches `genesis-rexout.js`, `genesis-voidforms.js`,
`genesis-state.js`, `genesis.js`, `tools/cshot.py`, `.claude/cutscene/rex.md`
and MAP.

**Lanes that run together (three chats):**

1. **Rex** (running, rex-anim-style). Owns `genesis-rexout.js`,
   `genesis-voidforms.js`, `genesis-duo.js`, `genesis-titans.js`,
   `genesis-rex.js`, Obrokxus form 1.
2. **Root**. Owns `genesis-soup/eye/roles/circle/chains/corrupt.js`. For
   anything drawn by `genesis-flesh.js` or the soup palette, copy it into
   a root-only file first and change the copy (owner: root and rex share
   nothing).
3. **Valkhar**. Owns `genesis-depths.js`, `genesis-gods.js`,
   `genesis-hosts/seraphin/malgrur/vorgath/armies.js`, Obrokxus form 2
   and up. For anything in Rex's files or in `genesis-obrok.js` that Rex
   also draws, copy first and change the copy.

Parked: **Mainland** (owner 2026-12-01). Done: **Birth**.

Each lane works in its own worktree. `genesis-state.js` and `genesis.js`
edits stay to a line or two inside the lane's own beats so they merge
cleanly. Each lane checks after every round that the other two scenes
still look the same (one shot of a beat in each).

## Owner calls still open

1. Valkhar's old look-judge fails (Almur, Ixu's arms, Serus's grey,
   Ulden, firstlock beam): judged fresh on the first watch (owner: yes).

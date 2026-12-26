# Mainland full review, 2026-12-23

Why: owner, 2026-12-23: "mainland ened the full review dude its super barebones, and did you forget we need to smooth aniamiton alike we do on root for all cutscenen that neeed it?"

How: two fresh judges on one still a second (sheets `snapshots/cshot/mainland/rrv-<beat>/`), two helpers reading the code. Both judges: fails on "barebones" and on held poses. A pop seen only between stills is unproven until played at full rate. "Code" = read in the source, not yet measured in a page.

## Motion: his words already ask for these

| Beat, second | Fault | Seen by | Spec |
|---|---|---|---|
| cadmus 0 and 4, aelius 0, four 0, fifth 0, fall | warlocks mirror in one frame | code | ml-rev-1 A |
| return 0 | Mordrial's body cuts from .25 alpha to nothing | code | ml-rev-1 B |
| cadmus 0-7.6, aelius 0.3-5.3 | mortal Cadmus frozen, child nearly so | both | ml-rev-1 C |
| fifth 4.4-5.9 | Eldrin marches on the spot | code | ml-rev-1 D |
| fifth 0 | the nest pops in | code | ml-rev-1 E |
| fall 2.88, 6.88 and each strike | Obrokxus cuts between stand, run and lunge | code | ml-rev-2 |
| now 0 | Almur stops dead, slides backwards, beam snaps | both | ml-rev-3 A |
| eternity 0 | camera starts at full speed | code | ml-rev-3 B |
| fall 0.86, 7.40 | duel beams switch on and off | code | ml-rev-3 C |
| return 5.8-7.6 | Cadmus and Velindra walk in place after arriving | code | ml-rev-3 D |
| eternity 3-8.8 | Almur one pose for 6 s | judge | ml-rev-3 F |
| every warlock beat | standing warlocks never turn or lean to the event beside them (Mordrial 10 s in cadmus, Cadmus all through the fight) | judge | no spec yet |

Not a fault: cast marks "swapping" (the helper's first claim was wrong: Mordrial's `parts` lists are empty).
Unknown: crowds missing in the first still of eight beats (may be the capture starting there: shoot across a seam to tell); an orange ring on empty ground at about 6 s in firstlock, cadmus, aelius, velindra, fall; one-frame pops in genesis-ritual.js, genesis-armies.js, genesis-mainland.js.

## Bare spots: change what is there or add to it, so they are his call

They collide with the ledger's 2026-12-06 Never ("No remake": no reframing, restaging, changed content). Worst first.

1. The bottom 45% of the frame is one flat dark slab in every beat from firstlock to return, figures 7 to 20% of its height. Closer camera on key moments, or shapes buried in the ground.
2. aelius 2-6: the blessing's beam misses the child by about 90 px; the gold wings open round her, the cloak appears beside her.
3. fall 7-8.5: Mordrial dies cut off at the right edge while the camera leaves; nothing visibly hits him, and Aelius's beam ends beside him.
4. All four warlocks are born by cross-fade plus a thin ring; the Hound too (fifth 7-9).
5. No event touches the world: no light, ground mark or flinch at a birth, pact, blessing or death.
6. velindra 1-5: the hunt is not shown; she fades in and stands, red beside red Cadmus.
7. Mortal Cadmus and Eldrin are grey pictograms, far below the rest of the drawing.
8. Obrokxus is near-black on near-black in the fall, a tiny eel in eternity.
9. return 4-7.5: the heroes turn transparent instead of arriving anywhere.
10. landfall (he said "Looks good"): Maelu's wings held 14 s, Almur 12 s; no reaction to the hit at 5.5 or the landing at 9.

Good, keep: landfall's burst and chase; city against spikes in firstlock; the pact pit; Velindra's blades; the pull into the nest; the growing city in return; Almur's beam catching Obrokxus in eternity.

# Second review, 2026-12-24 (after the approved rounds, tip 7b20d538)

Why: owner, 2026-12-24, via coordinator: "but the mainland cutscene needs more poliush find issue sand fix them, once ur done with that we can go onto making the city part gorth better". Order: faults first, the city growing after.

How: every beat shot at 12 fps (`snapshots/cshot/mainland/rpq-<beat>/`), one still each 0.67 s looked at by the chat (sheets `pq_<beat>_<n>.png`). Causes: "Traced" below once filled.

| # | Beat, second | Fault seen |
|---|---|---|
| 1 | about 5.6 to 6.0 s into seven beats, firstlock to fall | a small orange dot or ring flashes on the empty land right of the city |
| 2 | firstlock 4.3 to 5.0 | Almur passes in front of Mordrial just as he is born and hides him |
| 3 | cadmus 6.0, aelius 5.3, velindra 1.0 and 6.8 to 8.4 | births are double exposures: old and new body see-through on top of each other, two sizes; Velindra's tall red ghost stands behind the small violet one for over 1 s |
| 4 | fall 0.9 to 3.3 | the Hound hangs in the air in one pose for over 2 s |
| 5 | fall 4 to 7 | Obrokxus is tilted and his rear sinks under the ground |
| 6 | fifth 3 to 9, fall 2.3, return 1.7 and 3.7 to 5.0 | name labels stack on each other |
| 7 | fifth 6.67, fall 6.58 | nearly the whole picture changes in one 1/12 s tick (444k and 273k of 461k px): not looked at yet, may be a flash or a camera cut |
| 8 | return 5.5 to 7.6 | the warlocks and the Hound turn see-through where they stand |

The other nine beats: the same scan (frame-to-frame change against its neighbours at 12 fps) flagged nothing; it cannot see a small jump. Joins between beats: two shot, not opened (`rpqs-1` firstlock to cadmus, `rpqs-2` fall to return), the rest not shot.
On Keep, so a question before any change: landfall's held wings (he did not follow the question on 2026-12-23), Mordrial's death ring.

Traced (one helper, read in the source, partial, nothing measured; files `js/genesis/genesis-*.js`):
1. Likely, untested: a Malgrur spell burst, `armies.js:324`; the casts may repeat only because each capture seeks to its beat, so confirm it in a run played straight through before fixing.
2. Gods draw after Mordrial (`saga.js:792`, `:906`); Almur's fade `saga-state.js:216`. Fix: draw Mordrial later in firstlock.
3. Cross-fades `saga-state.js:351-363`; heights Cadmus 0.10 / 0.13 H, Velindra 0.13 / 0.095 H. No wipe helper found, so a reveal is new code.
4. Meant as a float then a flight, `saga.js:246`; whether his legs move in the air is unchecked.
5. His centre is at ground - 0.30 h with the feet 0.45 h below it, then rotated: `saga.js:338`. Raise it.
6. No collision handling, `orb.js:255`; special cases `saga.js:1109`, `:1117`.
7. `genesis.js:918` draws a pale flash: peak 0.126 in firstlock (`saga.js:978`), 0.072 in fall (`:1004`, inferred), both deliberate. Fall's was traced for about 3.67 s: the jumps at fifth 6.67 and fall 6.58 are not explained.
8. Intended fade to 0.10 / 0.12, `saga-state.js:498-506`; they are walking to the city and stop about 6.5 s, so they fade while still moving.
Crowds missing at a beat's first frame: only after a seek, which includes the viewer's next button (`genesis.js:473`); the brood is unchecked.

Checked 2026-12-24 (straight-through run `rpqt-1`, joins `rpqs-1`, `rpqs-2`, frames `pq_jump.png`): joins between firstlock/cadmus and fall/return clean. 7 is real: a spell-hit flash with no ease in (mean brightness 23.5 to 47.9 in one tick in fifth, 22 to 40 in fall). 1 is an orange bolt flying over empty land and bursting on nothing: in the straight run it shows in firstlock, not in cadmus. Being fixed: 1 to 7 (4 only gets life in the float, his path stays). 8 moves to the city round: it plays inside the city growing.

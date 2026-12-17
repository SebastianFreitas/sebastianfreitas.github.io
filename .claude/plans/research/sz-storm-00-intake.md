# sz-storm intake research (2026-12-17)

## A. The game: what the storm really does (Terminal.zip, single entries)

`Terminal/Interactables/AInteractableManager.cpp` `TriggerThunder` (lines ~136-266):
- Thunder power = min(d100, d100): most storms are weak. P(power >= 72) = 0.29^2 = 8.4 %, so 72 is a strong storm.
- Every actor with `IsAffectedByThunder` rolls its own d100; roll > power: skipped. 41 <= 72: it moves (the page's numbers are right).
- Of the movers, exactly ONE is picked as the "enemy": its mesh gets `EnemyMaterial` (red per earlier notes) for the storm; the continuous attack on the player is commented out. Material restored at reset.
- All other movers: gravity OFF, random impulse X,Y in +-100, Z in 40..60 cm/s, times power/100. At 72: +-72 sideways, 29-43 up. Damping 1.5 linear, 4 angular. So objects lift and float, slow and weightless (the "drift").
- Effect length = lerp(1, 5 s, power/100) = 3.88 s at 72, times 0.8-1.2 -> 3.1-4.7 s.
- Reset: a spring (k 500, damping 500) pulls each object back to its ORIGINAL transform for up to 2 s, then it is teleported exactly there, velocity zero. At 1.9 s a full-screen black rectangle (`CustomHUD.cpp` 137-152, `StartBlink(.5f)`) covers 0.5 s: the player never sees the snap. Nothing in code changes the object's pose or face: it comes back exactly as it was.
- Next storm: code `lerp(5, 180 s, power/100)` makes a strong storm come back LATER; the header comment says the min delay is "when power is highest" (stronger = sooner). Page copy "a stronger storm comes back sooner" follows the comment (the design intent).
- Immunity: `SetAffectedByThunder(false)` (bucket trigger; lore's "static" command; page: registered objects are untouched).
- Chair, bucket, lantern, screwdriver logic: not thunder-moved (round 2 verdict confirmed the chair).

## B. The objects the storm moves (level actor packages)

`Content/__ExternalActors__/FirstPerson/Maps/FirstPersonMap/`: 17 `InteractableCube` actors, each with a mesh from the `Deko_MatrixDemo/Apartment/Meshes` pack (a retro apartment / office set). Label in the editor -> mesh:
- `light` -> `SM_DeskLamp_B01_N1` (desk lamp)
- `Diskete` -> `SM_Record_Cassette_A01_N1` (audio cassette)
- `disk` -> `SM_Record_CDCase_B01_N1` (CD case)
- `Plate` x2 -> `SM_Food_Leftover_AO1_N1`, `_BO1_N1`; `fork` -> `_CO1_N1`; `Cup` -> `_FO1_N1` (leftover-food plates)
- `Cup` -> `SM_ComputerCards_C01_N1`; `Cup` -> `SM_CleaingSolution_A01_N1` (spray bottle)
- `Paper` x5 -> `SM_ComputerParts_B04_N1` (x2), `_C05_N1`, `SM_ComputerSpeakers_A01_N1`, `SM_ComputerPrinter_B01_N1`
- unlabelled -> `SM_ComputerParts_B05_N1`, `SM_BooksPamphlets_J01_N1`
- one actor (`6/IT/G4S9...`) carries no mesh string: the engine default cube (`/Engine/BasicShapes/Cube`, the class default). That is where "the crate" came from: it is a grey placeholder block, not a crate.
- Every class default: 10 kg, the editor labels are stale (Cup/Paper on other meshes); the mesh name is the truth.
- Mesh dimensions and shapes are not readable without the editor. A phase needs a reference view: the owner's in-game screenshot of the chosen object, or the uasset's embedded thumbnail (phase research), measured for proportions only; the drawing stays line-work in our style (no traced game art).

## C. How others show a system like this (our words)

- **Chronophotography (Marey, 1880s; Met, MoMA, Wikipedia "Chronophotography")**: many exposures on ONE plate, so the path of one moving body reads in a single image. Ours: one wide scene, the object drawn 4-6 times along its float path, older copies dimmer, numbered beats on the path.
- **Patent drawings (37 CFR 1.84, EPO guideline A-V 7.5)**: exploded views in brackets, the same numeral for the same part in every view, short leader lines meeting the surface square, hatching broken around numerals. Ours: the object as a clean technical plate with 2-4 numbered callouts (its real parts), then the storm beats reuse the numerals.
- **I'm on Observation Duty (Notovia, series)**: horror from doubt about what moved; fixed CCTV frames, objects slightly moved or rotated, the player reports the change. Ours: two or three same-angle "camera" frames of the room corner: before, during (object afloat, red), after the blackout (back in place) — the dread is that it looks untouched.
- **Comic strip panels (the current figure)**: rejected three rounds; one plain object per panel reads as five icons, not a storm.
- **Prey (2017) mimics / Control's Altered Items** (general knowledge): an everyday office prop that is secretly hostile is scarier than a monster; supports drawing a real desk object, not a crate.

Sources: https://www.wikipedia.org/wiki/Chronophotography · https://www.metmuseum.org/art/collection/search/265094 · https://www.moma.org/collection/works/50087 · https://www.law.cornell.edu/cfr/text/37/1.84 · https://epo.org/en/legal/guidelines-pct/2024/a_v_7_5_1.html · https://store.steampowered.com/app/2137700 · https://gamerjournalist.com/all-anomalies-in-im-on-observation-duty-6/

## D. Object pick from the mesh thumbnails (2026-12-17, idea job)

Embedded JPEG thumbnails pulled from the named uassets in `VoiceLine/Content/Deko_MatrixDemo/Apartment/Meshes/` (copies in the scratch notes `sz-fixes/thumbs/`, extractor `sz-fixes/thumbs_x.py`). One line each, so nobody opens them again:
- `SM_ComputerParts_B04_N1`: a 3.5" hard drive, a pale closed box with a metal edge. Reads as a box (the rejected crate).
- `SM_ComputerParts_B05_N1`: a hi-fi graphic equaliser rack unit (sliders left, screen right). A box.
- `SM_ComputerParts_C05_N1`: a cassette tape deck rack unit (tape window, two VU meters, a knob). A box.
- `SM_ComputerCards_C01_N1`: a motherboard (RAM slots, cards, CPU fan). Flat, reads only with dense detail.
- `SM_Record_Cassette_A01_N1`: an audio cassette, dark shell, light label strip with "A", window with two reel hubs, screws in the corners. Iconic silhouette.
Pick: the cassette (reasons in the plan's Piece 1). Proportions from the standard compact cassette (IEC 60094): 100.4 x 63.8 mm, ratio 1.57.

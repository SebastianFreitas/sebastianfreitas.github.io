# sz-room intake research (2026-12-17)

How game and level-design pages show one level, and what we take for FIG. 04. Our own words; no art copied.

## Sources and what we take

- 80.lv, "How to present levels for your portfolio" (Amin Montazeri): pairs a plan with an isometric view and a section; says a plan where "everything has the same value" reads washed out, so the main layout lines get the strong weight and the rest steps back. Take: our plan draws walls, 14 cabinets, desk and table at near-equal weight; one strong layer (walls + the few things the story names) and a quiet layer (everything else) would read faster.
- gamedesignskills.com and vgentertainment.com level-design portfolio guides: an overview image per level (top-down map, greybox or annotated layout), with the systems listed beside it (checkpoints, flow). Take: an overview should say what the space is for, not only where things sit.
- Sansaeon (gregkelley.squarespace.com) and similar portfolio pages: a top-down layout with labels on the map and short notes on purpose per area ("tree wall keeps players in the zone until..."). Take: notes live on the area they explain; our START / REACH / DEEP sit in a strip under the plan, away from their areas.
- Cutaway / dollhouse room illustration (CAD Crowd single-room cutaways, architectural "roof off" axonometrics): one room drawn in axonometric with walls cut low shows furniture height and makes a single room feel like a place. Take: our crate storm figure (FIG. 03) is already axonometric line work, so an axonometric room would match the page; it needs heights (cabinets, desk, table) from the level actors.
- Classic in-game maps (Resident Evil mansion maps, immersive-sim level maps like Dishonored's): few named rooms or objects, strong outline, labels inside or on short leaders. Take: name a handful of things, never all forty.
- Technical-drawing callouts (exploded views, architectural sheets): labels set in the margin with thin leaders to the item, so the drawing itself stays clean and the margin carries the reading. Take: a callout band uses empty margin on purpose instead of leaving it blank.
- Small multiples (Tufte): the same plan drawn several times, each showing one change. Take: noted only; FIG. 01 already says "the room opens a little wider with each edit", so a reach sequence here would repeat it.

## What the level holds (from the actor packages, 99 `.uasset` in `VoiceLine/Content/__ExternalActors__/FirstPerson/Maps/FirstPersonMap`, asset names only)

14 `SM_Cabinet` (the 14 2.4 x 0.9 m `sz-s` rows), walls and floor, 1 `SM_Table`, desks `SM_Desk_A01`/`B01`, `SM_DeskChair_A01`, 2 computer towers, speakers, 3 desk lamps, 3 cleaning-solution bottles, tools (toolbox, two wrenches, pliers, scissors, wire), records (floppy, cassette, CD case), 4 food leftovers, a framed mosaic picture, 1 `SM_Door_1_A`, 3 `BP_TerminalScreen` actors (one with `BP_TerminalLogic`), and 11 actors that reference only the map (blueprint instances: the interactables, whose classes are in `Terminal.zip` `Interactables/Props`: chair, bucket, cube crate, light switch; `Weapons`: screwdriver).
Not confirmed: which actor is the 3.05 x 2.3 m `sz-o` outline at plan (450, 15.8) (likely `SM_Table`); where each interactable sits.

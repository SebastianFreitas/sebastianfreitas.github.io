# How Cadmus was made (for the Mordrial and Velindra chats)

The owner, 2026-12-15, verbatim: "Can like Cadmus chat explain what it did. How it did Cadmus so we create a mordiral and velindra in the same style? Aelious is good already". Aelius is not to be changed.

Take the style and the method from here, not Cadmus's shapes. Each warlock keeps their own reference, colours, weapon and features.

Pictures (folder `C:/Users/Traff/Desktop/sebas/Portfolio/.claude/worktrees/jovial-hamilton-029c60/snapshots/cshot/mainland/`):
- `park13/cadmus_built.png`: the built Cadmus, "Cadmus good".
- `park14/cadmus_hood.png`: a new hood he **rejected** ("Ah Cadmus was better before this head improvement, go back"). The panels marked "now" are the approved head; do not copy the "sketch" ones.

Code: branch `claude/mainland-cadmus-93acea`, `js/genesis/genesis-figures.js`, the `cadmus` look entry and the two `look.arm` blocks (commit cbd13d5b).

## The style

1. **A creature in a hooded cloak.** The cloak has no sleeves and one opening down the front. What is inside is flat near-black (`rgba(8,10,12,1)`): face, body, arm and legs are one dark being, and the cloth hangs round it.
2. **The cloak is one piece.** A few tall planes run from the hood to the hem. Nothing crosses the body: no belt, hood edge, band or change of value at arm or chest height. He rejected exactly that.
3. **Three values of one colour, flat, light from the left.** Cadmus: lit `#a3101c`, mid `#801019`, dark `#5c0810`. A fourth, `#3e060b`, is only for the inside of the cloak. No gradients, outlines, rims or glow.
4. **The lines between planes bend.** Each has 7 to 10 points and wanders like hanging cloth. The back outline is a gentle S. Straight lines looked too simple to him.
5. **Few folds, each with a reason.** A fold is a long tapered shape that rises from a hem tooth and ends on a bend of the plane line above. Loose patches and thin strips read as stripes and were removed.
6. **The opening follows the arm.** A slit under the chin, widest where the arm comes out, narrow again to the hem.
7. **The arm is bare and dark,** thick at the shoulder and thinner to the wrist, with a bend, and it leaves through the opening toward the staff. It carries no cloth.
8. **One pale accent material.** Cadmus has bone: the horn and three claws round the staff. At game size the claws are what make the hand visible against the dark.
9. **The cloak is longer than the legs.** The dark body ends in two uneven points above the hem, and the cloak's dark inside carries on to the ground.
10. **Uneven hem:** a few big teeth of different lengths, one long point trailing behind.
11. **Tall and thin,** with one clear outline that still reads at game size.

## The method

1. Start from his reference picture and trace the big shapes as flat polygons. Cadmus's hood came from a photo he sent.
2. Draw in this order: outline, planes, opening, arm, folds, accent. A nicer fold never saves a wrong outline.
3. One change per round. Sketch it as a temporary edit, then show the current look beside the sketch, that warlock alone on the sheet.
4. Show standing, walking, casting, facing left, and game size (`--h 150`) at 1x and x3. Judge at game size first.
5. Open the sheet yourself before he sees it and redo it if it looks wrong. Several Cadmus sketches needed two or three tries.
6. After his yes, build the same points. Check that the figures match the sketch byte for byte (`cmp`) and that the other warlocks did not change.
7. `tools/cshot.py ... --thin 4` finds pieces too thin to read. Remove or widen them unless they are small on purpose, like the claws.

## What he rejected on Cadmus

- Sleeves, or an arm like a bar stuck on the side.
- A mask on the face. On Cadmus also eyes: that was for him only, so ask for the others.
- A dark hood edge across the shoulders ("a separation horizontal at arms level").
- A hood that leans forward with a brim, a lit turned-back edge and a wide face running into the opening (park14). The plain peaked hood with the small dark face stays.
- A red edge round the arm and claw.
- Big redesigns late on. Small fixes to the version he liked got there faster.

## For the two of them

- **Mordrial:** build from the reference he gave for Mordrial (white robe, dark empty face) and keep red and white. Points 1 to 11 apply with a white cloth set of three values plus a darker inside.
- **Velindra:** keep the purple, the spider legs and the steel. The legs are the accent, so the cloak stays calm: one piece, few folds.
- Both: read your own chat's latest verdicts first. Where one disagrees with this file, the verdict wins.

# Valkhar cutscene ledger
Drafted 2026-12-01 from memory (genesis-creatures, genesis-direction, rex-cutscene, rex-void-forms, cutscene-lanes-2026-12) and `.claude/cutscene/ground.md`. Scene `valkhar` ("the lost city", beacon `bnote-rex-valkhar`), beats gods..stalemate (XXI-XXVII, ~57 s). Owned by the Valkhar chat (`.claude/project/cutscene.md`, Ledger). Round 1 frame sheet: `snapshots/cshot/valkhar/r1/sheet.png`.

Code: gods = `GenRex.drawGodsBirth` (genesis-rex.js:340); deep, slip = `GenDepths.drawDepths` (genesis-depths.js), which calls `F.drawGod`, `F.godHand`, `F.drawTitan("obrokxus")` / `("centihorse")` (genesis-obrok.js) and `GenRex.drawRexGrip`; flee, war, stalemate = `drawSaga` (genesis-saga*.js, hosts/seraphin/malgrur/vorgath/armies).

## Whole scene
Never:
- Never change how the Rex scene looks (owner 2026-12-01): no edits to genesis-rexout.js, genesis-voidforms.js, genesis-duo.js, genesis-titans.js, genesis-rex.js or Obrokxus form 1. Valkhar code that Rex also draws (genesis-obrok.js, genesis-gods.js, genesis-rex.js parts) is copied into a valkhar-only file first and the copy is changed.
- Never redraw Obrokxus form 3: reuse the existing centipede-horse (`F.drawTitan` "centihorse") and its animations (r10 verdict).
- No vertical beam line in the ending (r8 verdict): form 2's blast opens the hole, form 3 runs out through it; form 3 never appears before the blast (r7 verdict).
- No work on or judging by captions: "Captions do not count" (2026-12-01).
- Serus (Orochronus): never a classic dragon head: "horrible, i dont want it to look like a dragon dude, and look at the neck.." (2026-11-06).
Order (owner 2026-12-01, r2 answers, replaces the line below): inside Rex at the Valkhar spot, empty field, no city → all five gods arrive on the LEFT, Obrokxus form 2 on the RIGHT → full battle across the middle → time passes: land fills with population (right: dark meaty land, bones; left: Valkhar's big wall with weapons pointed at the monsters, behind it tall mixed buildings: a tall blue tower of the god of wisdom, tall black churches of the god of death (absent), a tall castle like the god of law's), plus figures (gods' side: well-dressed skeletons, the mainland angels and other mainland folk, blue furred four-armed casters, dragons, titans; Obrokxus's side: the mainland war-beat underlings) → the 1000-year war and stalemate (the middle of the scene) → form 2 breaks → form 3 beams up through a hole in Rex, two gods chase. Divider = a line, may be Valkhar's walls.
Order (owner 2026-12-01, round 2 rough pass, superseded on sides and middle): open inside Rex at the Valkhar spot (no outside slope, no womb calm); gods come in from the right; they find Obrokxus form 2 and fight; form 2 takes severe damage; form 3 comes out of form 2, shoots up like a beam and makes a hole in Rex; runs out through it, chased at once by two gods. Gods' looks are reviewed after the order works.
Keep:
- Obrokxus form 2 (dark red, the eye) belongs to this scene: "THE DARK RED EYE FROM IS FROM ANOTHER CUTSCENE THATS ONBOKXUS TRANSFORMATION 2" (2026-11-22); form 2 "fights the other gods".
- The gods (plan gods-monsters, 2026-10): Almur fat horned red cobra seated on a wood-and-plum throne, casts from his seat, the beam carries the strike; Maelu small crane, huge white wings, two legs; Ulden empty dark hood, small blue owl eyes, soft white beard, body tapering to a thread running off screen; Ixu floating pearl head, two raised clawed arms, three-piece gown into tentacles, leaves in gods and never strikes; Serus/Orochronus big black serpent dragon behind and above the four, gods beat only.
- r5 layout and look (owner OK 2026-12-01, 66539b8f): the natural underground pocket, no horizontal bands in the backdrop; castle curtain wall at the centre with weapons pointed right; medieval yellow-orange stone-block city WITH block joints, the blue wisdom tower, black death spires and law keep on stone plinths; everything at the r5 (~0.6) size so the space reads big.
- Deep and slip show only Almur, Maelu and Ulden striking; Obrokxus's army is gone from them (D38).
- The opening and the fight (owner OK 2026-12-04, r16 and r18b): form 2 notices the gods at 3.6 s, the fight runs from 5 s in three stages with recoils and impact marks; form 2's lash from its one eye hits each firing god in turn (Almur 10.0 s, Maelu 12.3 s, Ulden 14.6 s): wind-up with the eye flare, a ragged dark-red bolt thinner than the hole blast, small rock shards, an ember-rimmed scorch, a knock-back (Maelu's double) and that god's fire paused 1.25 s.
- The built land at full growth, both sides of the wall (owner "Yes, approved" 2026-12-05, r20b 02d56f68). City: three depth rows on a street terrace with a bedrock base from the frame's left edge to the frame bottom, dark gabled far row, the drawn blue wisdom tower, the two death churches (plinth, nave with gable, bell tower, needle) and the law keep. Obrokxus's side: three dark meat ridges up the wall, four roof drapes, the beast skull at 0.62 W, four toothed dens, the rib hall from 0.62 W, three tusk pairs, ragged wall growths, and the clear nest 0.075 W either side of form 2.
- Army figures at two thirds of the r5 size (owner "Yes, shrink a third" 2026-12-05); the gods, form 2, the wall and the buildings stay at the r5 size.
- The growth, 17 to 25.5 s (owner "Yes, keep it" 2026-12-05, r22 32a28ce0): the wall rises first with a half-laid course on top; the city is built in one wave out from the wall with stepped unfinished tops and small dust, the monuments last; Obrokxus's land creeps out of his nest in held steps with pinched ends, then sprouts its dens, tusks, ribs and skull in held steps; the gods' folk march in from the frame's left edge in held steps; the monsters sprout out of the meat, nearest the nest first. No scaffolds, cranes or builders' rigs.
Words:
- 2026-10-16 (D98, plan gods-monsters): Almur and Ixu's arms accepted; Serus's grey, Ulden's idle and the firstlock beam left for later.
- 2026-12-01: old look-judge fails (Almur, Ixu's arms, Serus's grey, Ulden, firstlock beam) to be judged fresh on the first watch.
- 2026-12-01 (r1 verdict, order of events): "for valkhar cutscene it looks dumb, the cutscene should immediate start inside rex, the gods came torught rex before they reached the void, they find obrokxus fight him, and obrokxus runaway and gets chased, we also need to review how the gods look, but first lets try to get the actual overall order of events make sense"
- 2026-12-01 (same): "we should start inside rex in valkhar spot, goes come form the right find fight obrokxus, obrokxus takes severe damage but runs away in a 3rd form, the 2 gods chase it immediate, we have a weird cut now, but we should make it more direct, obokxus v3 come sout ov v2, shoots like a beam up, making a hole on rex, and run away trought it chased by the other 2 gods,"
- 2026-12-01 (r2 verdict): "one hting about valkhar we doing wrong is that, we missing the other gods liek the dragon one,a nd the citi would ahve not been built, the gods get ther eand it becomes a full battle field . with time  they build civilizations, monster underlings of  obrokxus and the gods get their own subracves, and valkhar is the cityn amde byt he gods for their subraces, it shoudl only appear later makes sense? this would complicate the cutscene a lot we dont need to show everyhting, but it lkike a seperated battlefield.  and maybe put obokxus ont he right and the gods on the left.  hopefullyt hsi isnt 2 ahrd and eveyrhting wont be all fucked"
- 2026-12-01 (r2 answers, asked: order empty field → gods left, form 2 right → battle → time: subraces/underlings, divider, Valkhar rises → form 2 breaks, form 3 beams up, two gods chase): 1 "yes, but lets not make underlings figures, focus on just the land itself representing the population. on the right, its dark and meaty and horrible bones and shit on the left there a big wall diviing with weapons pointed at the monsters. beehind the walls theres specific stuff, a tall blue building made by the god of wisdom, tall blakc chuirches tot he god of death thats is not present here.  a tall castle alike the one from the god of law, we have a location for it on the main playeable map thingy to the right of valkahr tecnically.  tall buildings mixed arquitchecture aight?"
- 2 (black line): "just a line, but could be valkhars walls"
- 3 (subraces/underlings): "damnit fine lets make figuringes but we can use the same for obrokxus as we have from the war beats of the mainland. for the god sides. you need . skeletons super well dressed, you need the angels again and the otehr dudes they are here as well, form the mainland. you ned blue casters furred with 4 arms. dragons, titans."
- 4 (war, stalemate): "the war and stalemate are before obrokxus v2 goes down. is the mdiel fo this valkhar cutscene, it was a 1000 years war."
- 2026-12-01 (r3 rough verdict, 95a05bb2): "valkhar it looks horrible but i assume its just a basic sketch for now. this is supsoed to look more naturalm, the shape of the undergorund, like we had before"
- 2026-12-01 (r4 rough verdict, dd8e3b66): "valkar looks better but i dont like the horizontal line sin the background doesn tlook natural / make the midle wall better like a castle wall, make the arquitechture baselione mediaval but in yellow orange stone bricks blocks, with the current additionas on top, and maybe we can make this space look bigger by making stuff smaller?"
- 2026-12-01 (r5 answers, 66539b8f): layout and look right, "Yes, go to round 6" (hole, chase, Serus's size next); "Keep the joints" (stone block joints stay, an owner exception to art-style's no-brick-lines rule for Valkhar).
- 2026-12-01 (r6 verdict after the try, d2a5a852): "ok itsd kinda getting there its jusr god awfull kek, litle steps litle steps"
- 2026-12-01 (r7 verdict after the try, 6b8dafed): "what are you doing in valkhar, obokxus v2 blow up the hole, and the v3 runs trought it after, the horse should not appear until. and idk mans looks ugly af." Read as: form 2 (the eye) blasts the hole open; only after that does form 3 (the centipede-horse) appear and run out through it; no centipede-horse anywhere before the blast (r7 showed it crossing the war at 49.5 and 51 s).
- 2026-12-01 (r8 verdict after the try, f1972bbe): "valkah still looks weird ude,  why is there a vertical beam line". Read as: no vertical beam from form 3 up to the hole (form 2's blast made the hole; form 3 just runs through).
- 2026-12-01 (r9 answers, a35f65cd): 1 yes, remove the diagonal red trail form 3 leaves from form 2 up to the hole; 2 next small step is the blast and form 3's look (owner asked for form 3's look here, so the old "never redraw the horse" Rex-planning rule does not bind Valkhar; the redraw is a valkhar-only copy, Rex's centihorse untouched).
- 2026-12-01 (r10 verdict, bc62c8a4): Q1 "ur fucking up lets take a breka in this chat lol, why did you make a new obrokxsus? we alreadyn had a obroxsus centepedide horse with animations reuse it." Q2 (blast) "it beter, but also why does our guy have those weird red triangles? unecessary complication." Read as: Keep the r10 ragged-bolt blast; Never a new form 3 drawing: put back `F.drawTitan(..."centihorse"...)` with its own poses/animation (delete `drawForm3`); remove the red triangles round form 2 (the flat red spurs / ground triangles on its side). Chat paused at the owner's request.
- 2026-12-02 (r11b verdict, 76786903): Q1 triangles "Yes, gone"; Q2 red-brown chunks "Keep"; Q3 "did you us eanothe rhorse diude once again you threw away the hors ethat was fine alreayd the final form of obrokxus inside this cutscene". Checked: r11/r11b draw form 3 with the same `F.drawTitan(..."centihorse"...)` call as r1-r9 (`git diff a35f65cd 38ab4620`: horse untouched; compare crop rr9 vs rr10 vs rr11b). Open: which horse he means (stale r10 script in the browser cache on try is a suspect: serve.py sends no cache headers and ?v= is not bumped on branches).
- 2026-12-02 (r11b answers): Q1 "its hte weird wred you placed on it, i guess it fine, review the whole cutscnee find faults. fix them." Q2 form 3 = the left (r1-r9 centihorse, plays now). Q3 landing "Not yet". Read as: drop the red glow on form 3 (done r12, 10c0917e); review the whole scene (sheet rr12) and fix: opening without the pocket, gods only at ~9 s, chase streak flat across the city (fixed r12b, b9f8e767). The 0 s black is the page veil in genesis.js (shared, untouched).
- 2026-12-02 (r12 answers, b9f8e767): Q1 opening and chase "they can certainly be polished"; Q2 the still war 24-45 s: "One small step" (front line pushing back and forth in held steps, bone heaps growing); Q3 Serus: "Leave him" (no change for now).
- 2026-12-03 (r13 answers, 4e822478, options clicked via the coordinator): Q1 war "Double the swing" (front line to about ±0.06 W); Q2 strides and chase "Yes, shrink" (shrink the chasers as they lift off, large at 2.1 s); Q3 next step "Blast-to-horse" (polish the handoff from the blast to the horse).
- 2026-12-03 (r14 answers, 945493e9, options clicked via the coordinator): Q1 horse out of form 2 "Yes, keep it"; Q2 3-snap husk slump "Yes"; Q3 doubled front swing "Yes"; Q4 next step "Chaser climb" ("Tune the timing of the chasers climbing into the hole.").
- 2026-12-04 (r15 verdict, 8a8bd04c, relayed verbatim by the coordinator): "eveyrthing seems good continue". Read as: chase timing kept (Maelu at 51.9 s, Almur 0.9 s later, eased climbs, both in after the horse); the next step is my pick, polishing the opening (r12 Q1).
- 2026-12-04 (r16 answers, e461890b, via the coordinator): Q1 opening (form 2 notices, fight from 5 s, three stages) "Yes, keep it"; Q2 should form 2 get an attack of its own "Yes, rough still"; Q3 next step "Form 2's attack".
- 2026-12-04 (r17b rough answers, f5d68c4e, via the coordinator; asked: 1 is a ragged red lash from the eye the right attack, 2 who does it hit, 3 should a hit god stop firing for a moment): 1 "Yes, build motion"; 2 "Each god in turn"; 3 "Yes".
- 2026-12-04 (r18b verdict, 630b4658, verbatim via the coordinator): 1 lash motion "Yes, keep it"; 2 Maelu's knock-back "About double"; 3 next step "the city looks both sides of it". Read as: the lash (three lashes, Almur 10.0 s, Maelu 12.3 s, Ulden 14.6 s; wind-up, ragged bolt, shards, ember scorch, knock-back, the hit god's fire paused) is Keep; next is the look of the built land on both sides of the wall (Valkhar's city on the left, Obrokxus's land on the right).
- 2026-12-04 (r19 rough verdict, 4499345a, verbatim via the coordinator, one message covering Rex, Root and Valkhar; asked: 1 city direction, 2 Obrokxus's land direction, 3 shrink the army figures by a third): "NICE, whATS up? what do you need form me , everything looks better tis going in the right direciton but continue, the root intro is good now. we can go soemthing else on the root". Read as: the r19 direction on both sides is right (city: dark far rows, street terrace, drawn tower, churches and keep; right: meat ridges up the wall, dens, tusks, rib hall, skull, clear nest round form 2), carry on polishing its listed faults. Q3 (figure size) was not answered: figures stay at the r5 size until he says otherwise.
- 2026-12-05 (r20 answers, 02d56f68, verbatim via the coordinator; asked: 1 is the built land on both sides approved, 2 shrink the army figures by a third, 3 next step, my pick being how the city and the land grow between about 17 and 24 s): 1 "Yes, approved"; 2 "Yes, shrink a third"; 3 "City and land growth". Read as: the built land at full growth is Keep on both sides; the army figures (both sides, not the gods, not form 2) go to two thirds of the r5 size, his yes lifting "everything at the r5 size" for the figures only; next is how the city and the land grow in, judged so far only at full growth.
- 2026-12-05 (r21 rough answers, cd71035f, verbatim via the coordinator; asked: 1 is this the right way for both sides to grow (wall first, the city built in courses out from the wall, monuments last; the land creeping out of Obrokxus's nest, then sprouting), 2 keep the figures at two thirds, 3 builders' scaffolds on the tall buildings while they rise): 1 "Yes, build the motion"; 2 "Yes, keep"; 3 "No scaffolds". Read as: the growth order is the approved direction (not Keep until the motion build is approved): the wall goes up first, the city is built in courses out from the wall with the monuments last, Obrokxus's land creeps out from his nest and then sprouts; the figures' size stays on Keep; no scaffolds, cranes or builders' rigs on the buildings.
- 2026-12-05 (r22 answers, 32a28ce0, verbatim via the coordinator; asked: 1 is the growth motion right, keep it, 2 move the red devil that stands on Ixu's tentacles (about 0.32 W) a little toward the wall, which changes the approved full-growth frame, 3 next step, my pick being the war 25.5 to 45 s): 1 "Yes, keep it"; 2 "Yes, move it"; 3 "The war, 25.5 to 45 s". Read as: the growth motion is Keep; the red devil moves a little toward the wall, his yes lifting the full-growth Keep for that one figure; next is the war between 25.5 and 45 s.
- His layout sketch (2026-12-01): `memory/valkhar-layout-sketch-2026-12-01.webp`: inside Rex (yellow), Root box overlapping the far right edge; left half "Valkhar a very ancient and diverse city" (tall towers); a black vertical divider at centre; right half low jagged ground with "obrokxus and underlings".

## The gods pass through Rex [gods]
Status: open
Words: none yet this round.
Keep: (see Whole scene: the five gods' designs)
Never:

## The womb quiet again [calm]
Status: open
Words: none yet.
Keep:
Never:

## Inside Rex, ten thousand years of war [deep]
Status: open
Words: none yet.
Keep: Only Almur, Maelu, Ulden vs Obrokxus form 2 (D38).
Never:

## The hold breaks, Obrokxus slips free [slip]
Status: open
Words: none yet.
Keep: Only Almur, Maelu, Ulden (D38).
Never:

## Obrokxus flees (form 3, the centipede-horse) [flee]
Status: open
Words: none yet.
Keep:
Never:

## Their children: Vorath, Malgrur, Seravim [war]
Status: open
Words: none yet.
Keep:
Never:

## Nothing won [stalemate]
Status: open
Words: none yet.
Keep:
Never:

## Not in this scene
- firstlock beam: `firstlock` belongs to `mainland` (parked 2026-12-01); it does not play in Valkhar.
- Everything after the exit from Rex: `landfall` to `now` stay in `mainland`; Valkhar ends at `stalemate`. Owner 2026-12-24 (via coordinator), on which beats should move here: "None, keep it (Recommended)". Words in `mainland.md`, "The opening".

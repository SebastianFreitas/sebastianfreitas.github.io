# Game page guide: what Sector Zero teaches the other three

For the VoidScape, HeavyLight and Conclusus chats. Sector Zero
(`projects/sector-zero.html`, `tools/gp/sector-zero.body.html`) is the
worked example: open it at 1440 and 390 before you start.

Owner, 2026-12-22: "i think my goal is 2 make this mroe of a game
designer, like a agme design document almost, so maybe we need to
formulate and use it later down the line the same thought process for the
other pages". 2026-12-23: "we can start applying the same logic to the
other 3 pages", "but they must recieve like guiding lines from sector zero".

**Carry over the thinking, not the look of its figures.** Each game has a
different idea, so each page gets its own drawings. `.claude/rules/game-pages.md`
(tokens, components, red, copy) and your page's record in
`.claude/rules/game-pages/<slug>.md` still bind, and what the owner already
passed on your page stays unless he agrees to change it. Lines marked
"(ours)" are this chat's reading, not his words.

## 1. The question the page answers

A page shows him as a game designer. For every section ask what the player
**wants**, what they **decide**, and what it **costs** them. A section that
only says what a feature does is unfinished (ours).

- **Lead with the strongest idea.** Sector Zero first explained its systems
  and left its best idea (the player is a file you can edit) for last. It
  is now section 01, shown by one changed digit.
- **Every rule has a price or a limit.** "One insert per changed character"
  made the page a design. A rule with no cost reads as a feature list.
- **Show one real decision.** FIG. 04: the same digit and the same price
  solve the puzzle or kill you. One worked example beats three descriptions.
- **Say why a limit was chosen.** "One room, on purpose": a constraint
  stated as a decision reads as senior work.
- **One small thing taken seriously** (the office chair) shows craft better
  than claiming it.

## 2. Order

Sector Zero's order, as a pattern and not a form to fill in:

1. The one idea, in one concrete example
2. What pushes back
3. The loop
4. One problem, start to finish
5. The space, and how it opens up
6. How the systems are built, only where it explains the design
7. One detail tuned until it was fun
8. How the game teaches or tells its story

Leave out what your game does not have. Drop any section that repeats another.

## 3. Words

- A heading is a claim, not a label: "To reach it, edit yourself", not
  "The puzzle". Read alone, the headings should tell the design.
- A lead plus at most one short paragraph. If the figure says it, cut the
  sentence. The lead never repeats its heading.
- One word per thing, the word the game uses ("register", never "archive"
  on one line and "save" on the next).
- The page describes the game's concept in the present tense. Never
  "planned", "will", "not yet built", and never ask him which it is. No
  built, next, status or roadmap section.
- Plain and modest. Nothing invented: a fact comes from the game's source,
  its clips or the owner. If he has not designed something yet, it stays off.
- Do not imply more than you know. "The file kills him" is fine; wording
  that makes it the only way to die is not.
- No last line with a single word, in text or cards. `text-wrap: balance`
  on small texts and headings, `pretty` on paragraphs and captions.

## 4. Figures

- **Draw the idea, not a row of cards.** Before drawing, write the one
  sentence the figure proves. If four boxes with icons would fit any game,
  find the picture only this game has: a file, a room plan, a height
  chart, one tape followed through a storm.
- **It must explain itself without the caption.** Cover the caption and
  read it. FIG. 07 failed this until its arrows, bar and "again" said that
  the push repeats.
- **True to the game.** Sizes, times and orders come from code or level
  data. Drawn to scale where size is the point. If a number is unsure, draw
  it and do not print it.
- **Show the consequence**, not only the input: what you do, what changes,
  what it costs.
- **Lines mean something.** An arrow or bracket starts and ends exactly on
  what it speaks for. FIG. 03's return line left only the last card, which
  read as "only that edit loops"; it now leaves all four.
- **Red:** one kind of mark per figure, where reading starts. On Sector
  Zero numerals are cream digits on a red square (his pick there). On your
  page ask before changing numerals he already passed.
- Never fake game art. Our own line drawings are fine; people have real
  body shapes, not stick men, wherever a person is the subject.
- Phones get their own drawing or crop, never the desktop one shrunk.
  Words in a drawing stay at 12 px or more at 390, with 11 px as the floor
  on the narrowest phones (ours).

## 5. Clips

Short, showing one thing, with one caption saying what to notice. If a clip
disagrees with the text (an old name, an old number), tell him; he has said
he can reshoot. Text can sit beside a narrow clip instead of leaving a hole.

## 6. How to work through a page

1. **Facts first.** Read the game's source and clips, and list what each
   claim on the page rests on. The sources are named in the owner's notes
   on each game.
2. **Review the page as a designer** at 1440 and 390: what is the strongest
   idea, where is it, which figures would fit any game, what repeats. When
   he asks for a review he means deep and measured: he called the first
   one "way 2 fast".
3. **Ask him few questions**, each with your own pick first, and only what
   the source cannot answer: what the player wants, how they lose, one real
   puzzle or fight, why a limit was chosen.
4. **Show the plan before building:** the new order, each heading, one
   sentence per figure. A look question comes with a picture of today's
   version beside the sketch.
5. **Build a figure at a time.** Sketch it alone, fix it, then place it.
6. **Check** at 320, 390, 600, 900, 1199 and 1440: no sideways scroll,
   numbers and units on one line, labels apart, lines on their targets.
   900 is where Sector Zero broke most. Then `tools/pagecheck.py` (desktop
   and `--phone`) and the flow tests in `.claude/project/verify.md`.
7. **Fresh eyes:** one `look-judge` on the pictures and one read of the
   wording alone. Both found real faults after the page looked finished.
8. No landing offer for one page: the owner lands when all four reach the
   same step ("the goal is not to land constantly").

## 7. Where each page starts (ours; test it, do not take it as settled)

Read from the headings, leads and page records only, not from the games.

**VoidScape.** The design argument is already there and strong: god runs
break roguelikes, so difficulty scales on execution. Look at whether one
worked example (one boon taken or refused, and what it does to the run)
could carry it as FIG. 04 does on Sector Zero. The labels "The board", "The
bench", "Feel" could become claims. FIG. 01 is the owner's reference
drawing: leave it. Several sections have no figure: decide which deserve one.

**HeavyLight.** One mechanic, twenty levels, and "Nothing is introduced
twice" is a designer's rule, stated in words and never drawn. "Lamps are
fixed to the walls" says a fact and not why it matters. Look for one level
to walk through start to finish. No toy and no game-look art, ever.

**Conclusus.** "Execution, not puzzles" is the idea, and the shadow (a
checkpoint you place yourself) is the decision. It comes fifth. Consider it
first, with one jump where planting it early or late changes the outcome.
FIG. 06 already shows how thirty levels combine four mechanics: keep it.

**"What it taught me"** is on VoidScape and HeavyLight. He removed it from
Sector Zero for that page only: ask, do not assume.

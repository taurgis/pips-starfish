# Level plan

200 levels: twenty parts of ten, in seven places. The owner chose the ideas on 2026-12-22. The order of the parts and the numbers for difficulty are ours, measured with a simulated child, and may still move. Why it is like this: [research/level-variety.md](research/level-variety.md).

## 1. What makes 200 levels different

- **One new idea at a time,** first alone and easy, in the first level of a part. Then combined with what was there.
- **Half of all levels stay easy, to the end.** Thinking levels climb slowly. Peaks stay nearly flat until 150 and rise after that.
- **Three pieces is the norm,** four now and then, five at most. One free hole.
- **After part 1 the moon rarely comes alone.** It is there only when it is needed or a real temptation.
- "Do not free it yet" is the real difficulty, not a long solution. Each stage is about two moves deep.

## 2. Parts

A part is one file: `src/levels/part-01.js` to `part-20.js`.

| Part | Levels | Place | New | Returns |
| --- | --- | --- | --- | --- |
| 1 | 1-10 | `reef` | Wood and iron (1, 2), moon (4) | |
| 2 | 11-20 | `reef` | Sleeper (11) | Moon |
| 3 | 21-30 | `wreck` | Bell (21) | Moon |
| 4 | 31-40 | `wreck` | Hook and wheel (31) | Sleeper |
| 5 | 41-50 | `wreck` | | Bell with hook, moon with sleeper |
| 6 | 51-60 | `kelp` | Current (51) | Sleeper; the moon twice (57, 59) and the hook once (55) |
| 7 | 61-70 | `kelp` | Lamp (61) | Moon, bell, and the hook once (63) |
| 8 | 71-80 | `kelp` | | Lamp with sleeper, lamp with current |
| 9 | 81-90 | `grotto` | Bubble (81) | Bell, sleeper |
| 10 | 91-100 | `grotto` | Hermit crab (91) | Moon once (95), sleeper, bell, bubble |
| 11 | 101-110 | `grotto` | | Lamp, crab with lamp, crab with bell, the bubble once |
| 12 | 111-120 | `deep` | Float (111) | Lamp, sleeper |
| 13 | 121-130 | `deep` | | Float with lamp, bubble with bell |
| 14 | 131-140 | `deep` | | Crab with sleeper, hooks and the wheel, float |
| 15 | 141-150 | `ice` | Anemone (141) | Moon, and lamp, hook, bell, sleeper once or twice |
| 16 | 151-160 | `ice` | | Anemone with sleeper, anemone with lamp |
| 17 | 161-170 | `ice` | | Bell, crab, and anemone, sleeper, a wheel |
| 18 | 171-180 | `harbour` | | All of them, two at a time |
| 19 | 181-190 | `harbour` | | Two or three at a time |
| 20 | 191-200 | `harbour` | | Everything, and a feast at 200 |

In the deep sea there is no moon: a rest from the main rule.

A part with a new idea holds nothing else that is new. The table says what returns; which level does what is up to the level package, within section 3.

**Ten ideas may be too many for a child of 7.** The first child test (2026-12-23) went well and gave no reason to drop one, but it was about the first ten levels. If a later one says so, drop the anemone first, then the wheel, then the current. **Reserve,** when an idea fails with children: a mussel that opens when a piece bumps it, and levels in which only one piece has to be saved, as a breather.

## 3. The ten levels of a part

Odd parts use rhythm A, even parts B. Part 1 has its own order ([onboarding.md](onboarding.md) section 2), and so has part 2: `show use sly stretch breather show twist breather peak feast`. Its second show, level 16, is where the moon first meets the sleeper.

| | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A | show | use | twist | breather | stretch | sly | breather | mix | peak | feast |
| B | show | use | sly | stretch | breather | twist | mix | breather | peak | feast |

**Extra** is how many moves the simulated child needs above the shortest way, on average. The upper number of the thinking places grows evenly from part 1 to part 20.

| Role | What it is for | Extra | Pieces |
| --- | --- | --- | --- |
| Show | The new or returning idea, alone. Nothing can go badly wrong | 0-6 | 2, with a hook 3 |
| Use | The same idea, with one possible mistake | 0-9 | 2-3 |
| Twist | The idea with something from before | 3-9, later 14 | 3 |
| Breather | Lighter | 0-9 | 2-3 |
| Stretch | A larger puzzle | 4-10, later 15 | 3-4 |
| Sly | Small, but always freeing what can be freed never works | 4-11, later 17 | 3 |
| Mix | Two ideas together | 4-10, later 16 | 3-4 |
| Peak | The hardest of the ten | 8-15, later 12-25 | 3-4 |
| Feast | Looks full, is easy | 0-12 | 4-5 |

`dots` says how much thinking a level asks: 1 for easy places, 2 for thinking places, 3 for sly and peak.

## 4. When a level is good enough

`npm run levels check` refuses a level unless:

1. **It hangs still at the start,** and no sleeper wakes by herself.
2. **Its plan wins** and is a shortest way.
3. **Every idea in it counts.** Without it the level cannot be won or goes another way, or it is what defeats the rule of thumb. A feast may be an exception for one idea.
4. **No hole is almost open.** On the way, and one move beyond the shortest way, no piece has its own hole within 0.4 of a closed free hole without being exactly there. Of all positions under 1% may have it.
5. **Nothing is decided by a hair.** With starfish 0.03 thicker and thinner it can still be won, in as many moves.
6. **It is in the range of its role** (section 3). Not one simulated child in ten needs more than 40 moves.
7. **The rule of thumb wins less than half the time** in every thinking place from part 2 on: free a piece when you can, else tap the moon, else try something new. In a sly level it never wins.
8. **At most 60% of its positions are hopeless.** In easy places at most 30%.
9. **It is not too alike.** At most seven of ten features (ideas, number, shape and material of pieces, cause of the difficulty, order and so on) in common with any other level, and not nearly the same picture as any, mirrored too.
10. **It fits.** Holes one unit apart or more, inside x -2 to 2 and y -2.5 to 2.5. At most 5 pieces, 9 starfish, 11 holes, and one more of each for a guard. No hole within 0.95 times the radius of the porthole plus 0.2 from its middle: a starfish may sit against the brass. Hanging still, no piece on the way reaches further than 3.4 sideways or 5.4 up and down. On a screen on its side a long piece may stick out over the edge, but never more than half of it, and every hole and starfish stays in view.
11. **It can be looked at.** At most 6,000 positions.
12. Bell and crab never lie in a hole of a piece. The bell hangs beside a porthole, not on its brass. The lamp hangs between two holes, never behind a starfish: none sits nearer than 0.55 to it at the start.
13. **The pieces keep the animal in until the end.** While a piece other than the lamp's is left, in every position that can be reached, one comes within 0.12 of the middle of the porthole or lies over it. When only the lamp's piece is left it is at least 0.8 radius from the middle. When the level opens neither eye of the animal is behind a piece or near a starfish (the spots are `EYES` in `tools/levels/porthole.js`; `tests/render/scene/eyes.test.js` holds them to the figures). The piece of a guard reaches from her side to at least half a radius past the middle. Two levels after one another do not have a guard's piece of the same kind, length, lie and side (`tests/levels/guard.test.js`, not the check).

**How the check reads them** (`tools/levels/`):
- **A guard** holds her piece until all others are gone: she adds one move and no thinking. So rules 3, 6 to 9 are measured on the level without her, her hole and her piece. Her move comes last, so rule 4 does not count it as part of the way.
- A *show* level may also pass rule 3 when the child meets the idea on the way: it takes a move away, or a move does something else.
- In rule 10, "on the way" is every position that the plan passes through. Off the plan a piece may reach further: in level 9 one reaches about 5.3 sideways.
- From part 2 on, rule 6 also asks the pieces and dots of the role.
- **Part 1** keeps the tested levels as they are. Its roles follow [onboarding.md](onboarding.md), its pieces and dots are free, rule 5 lets a *shorter* way with thinner starfish through (level 5 has one), and rule 9 compares two levels of part 1 only by their picture.
- The simulated child and the rule of thumb play 60 times with a fixed seed.

**The tools.** `npm run levels check`, `show 37` or `show 31-40`, `draft 37`, `around <file>` for pieces drawn by hand and `find 37`. The head of [`tools/levels.mjs`](../tools/levels.mjs) says what each takes. `find` and `around` give every board they find a guard. They can search with the moon, the sleeper, the current, the bubble, the bell, the lamp, hooks and wheels and the hermit crab; each later idea package adds its own.

The sizes in 10 are the ones to change first when a real small phone shows that 43 px a step is too small.

**Somebody looks at every level,** in the picture of `npm run levels show 37` and in the game:
- Is there a shape or a joke, or only a heap of planks?
- Can you say in one sentence what is special? That sentence is the comment above the level. If a level nearby has the same one, take another board.
- Can you see who is waiting in the porthole at the start?

**Draw first, search second.** [`reference/level-variety/`](reference/level-variety/README.md) holds 200 drafts for these places. A program chose them, and they look like loose heaps. In Pip's Fireflies nearly every such draft was made again by hand and eye. What works: think of a shape and one sentence, then let the program search starfish and holes around it. The drafts say what a place can ask, not how it should look. The first level 9 of the sketch was too hard for its place and fits around level 100; it is the last example in [`reference/rules/levels.mjs`](reference/rules/levels.mjs). How part 2 was made this way, step by step: [progress/L1.md](progress/L1.md).

## 5. Going live

- **In order, without a gap.** `src/levels/index.js` holds only parts that are complete and whose ideas are in the game. The map shows only those parts.
- **A level number never changes its level** once it is online. Once it did, when the pieces came to keep the animals in (section 4, rule 13): every board changed, in 163 of them only by a guard and her piece. Each number kept its place, ideas and role, and the save holds numbers only, so what was solved stays solved. On 2026-12-27 levels 16, 17 and 19 got gentler boards ([progress/L1.md](progress/L1.md)). A level that was left half played on an old board starts afresh.
- All twenty parts are live, so the card of the last part to be finished ends the journey, and offers the map ([design.md](design.md) section 9).

## 6. Tests that grow with the levels

- **Every level**, on every push, without a browser: section 4, and the plan played through the real board without a screen.
- **In the browser, on every push:** levels 1 to 10, and from every other part *show*, *peak* and *feast*, by tapping the plan with a real pointer. One file per place, shared out over the runners.
- **In the browser, all of them:** by hand, and before a new place goes live.

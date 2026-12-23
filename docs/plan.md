# Build plan

Each package below is one thread and can be built from this repository alone. While the game was made, nobody opened a pull request: every thread pushed to `develop`. Since the game is finished, changes go to `main` by pull request, as [`CLAUDE.md`](../CLAUDE.md) says; this plan is the record of the build.

**The aim.** Levels 1 to 10 come online early, so that an owner can try them with a child while everybody builds on. All 200 levels follow without waiting for that test. What the test shows is worked in afterwards.

**What is different from Pip's Fireflies.** The app does not start empty but as a copy of that game. `app/` is wired from the first package on. One package makes an idea completely. One package makes the levels of one place. Drafts by a program are a start and never a level.

## 1. Order

```mermaid
flowchart LR
  A0[A0 Foundation] --> G1[G1 Reef, sea] & F1[F1 Figures] & AN1[AN1 Four animals] & U1[U1 Play screen] & H1[H1 Start, map] & S1[S1 Save, settings] & PM[PM Pip]
  C1[C1 Rules] --> T1[T1 Level tools]
  A0 --> T1
  G1 & F1 & C1 --> B1[B1 Board]
  T1 & U1 & B1 --> ON[ON First levels, coach]
  A2[A2 Sound] --> D1
  AN1 & H1 & S1 & ON --> D1[D1 Playable 1-10]
  D1 --> Test{{Child test}}
  B1 & ON --> I1[I1 Sleeper]
  I1 --> I[I2-I5 Ideas]
  G1 --> G[G2-G4 Places]
  AN1 --> AN[AN2-AN4 Animals]
  I & T1 --> L[L1-L7 Levels 11-200]
  D1 --> R1[R1 Tide pool]
  D1 & L & G & AN --> V[V1-V3 Go live]
  V & R1 --> TR[TR Languages] --> Z1[Z1 Release check]
```

A package can start when what it needs is done. "Done" means that `docs/progress/XX.md` on `develop` says `Status: done` and the checks on `develop` are green. The waves are only a way to read it; nobody waits for a whole wave.

| Wave | Packages that can run at the same time | Need |
| --- | --- | --- |
| **1** | **A0, C1, A2** | Nothing. C1 and A2 push after A0's first push (see A0) |
| 2 | G1, F1, AN1, U1, H1, S1 | A0 |
| | T1 | A0, C1 |
| | PM | A0. Nobody waits for it |
| 3 | B1 | C1, G1, F1 |
| | ON | C1, T1, U1, and B1's first push |
| | G2, G3, G4 | G1 |
| | AN2, AN3, AN4 | AN1 |
| 4 | D1 | A2, AN1, B1, H1, ON, S1. **Not PM** |
| | I1 | B1, ON, T1 |
| 5 | Child test (people) | D1 |
| | I2, I3, I4, I5 | I1 |
| | L1 | I1 |
| | R1, BR | D1 |
| 6 | L2, L3, L4, L5, then L6 and L7 | The ideas of their place (section 5) |
| | V1 | D1, G2, AN2, I2, L1, L2 |
| 7 | V2, then V3 | V2: V1, G2, G3, AN2, AN3, L3, L4. V3: V2, G3, G4, AN3, AN4, L5, L6, L7 |
| 8 | TR | R1, V3 |
| 9 | Z1, then X1 and the move to `main` | Everything. X1 needs the owner |

**The shortest way to a playable game:** A0 and C1, then G1, F1, T1 and U1, then B1, then ON and D1. When threads are scarce, these go first, with A2, AN1, H1 and S1 beside them.

### Shared files
Most files have one owner for good: the package that lists them. These few change hands, one owner at a time and in this order. Anyone else writes the wish in the report, and the next owner reads all reports first.

| File | Owners, in order |
| --- | --- |
| `package.json`, lock file, `vite.config.js`, workflow, lint settings | A0, D1, BR, TR, Z1 |
| `src/main.js`, `index.html` | A0, D1, R1, BR, Z1 |
| `src/contracts.js` | A0, D1, R1, Z1. Everybody may add an **optional** field or fill in the type of their own module, in a small commit of its own that names the packages it affects |
| `src/app/` | A0, D1, R1, V1, V2, V3, Z1. `state.js`, `merge-saves.js`, `preferences.js`, `play-time.js`: S1 first, then D1 and R1 |
| `src/levels/index.js`, `tests/e2e/` | A0, D1, V1, V2, V3, Z1 |
| `src/shared/animals.js` | A0 with all names; AN1 to AN4 correct their own |
| Every `index.js` in a folder `ideas/`, and those of `render/places/` and `render/animals/` | Everybody adds only their own lines. After a rebase, keep all lines |
| `docs/` except `progress/` | Everybody corrects the lines that their change makes untrue |

**Text to start a package with:**

> Build package **XX** of Pip's Starfish in the repository `taurgis/pips-starfish`. Check out the branch `develop`; `main` does not hold the plan. Read `CLAUDE.md` first, then package XX in `docs/plan.md`, the sections it names, the lines for XX in `docs/lessons.md`, and the reports in `docs/progress/` of the packages it needs. Work only in the files that package owns. Do not open a pull request: push to `develop` with the steps in `CLAUDE.md`. Leave the `Claude-Session:` line out of your commits. Finish with your report in `docs/progress/XX.md`, which goes through the "Done when" list.

## 2. Foundation (wave 1)

Every package also owns the tests of its files, in `tests/<same folder>/`, and the messages and CSS of its screens. New texts were written in Dutch and English until TR added the other fourteen languages; since then a new text needs all sixteen.

### A0 Foundation
**Goal.** Fireflies' app without Fireflies in it: it builds, tests, deploys and starts, one level can be played, and every module exists, real or as a stub.
**Files.** Everything at the top of the repository, `.github/`, `.githooks/`, `tools/` (first version), `public/`, `src/main.js`, `src/contracts.js`, `src/app/`, `src/i18n/`, `src/shared/`, `src/ui/base/`, `src/render/engine/`, `tests/{tooling,helpers}/`, and a stub in every other folder.
**Read.** [architecture.md](architecture.md), all of it.
**Build.**
1. **First push, as soon as possible:** the settings, scripts, lint, hook, workflow and tests from Fireflies, with the names changed and `src/` nearly empty, so that C1 and A2 can push. Say in the commit message `A0: first push, C1 and A2 can push`.
2. The copies of architecture.md section 6, then take out what belongs to Fireflies: its core, levels, lines, drawing, places, jars, coach texts, icons and colours. Save key, manifest, page title, base path, colours of the loading screen.
3. The types that contracts.js names at the end of its screens section (`SettingsCallbacks` and the others), brought over from Fireflies. `checkJs` in `verify`.
4. `src/shared/campaign.js`: the parts and places of level-plan.md section 2, and the rule for open levels (design.md section 9; levels 1 to 4 open one at a time). `src/shared/animals.js`: every name, its place, and the part that brings it to the pool.
5. A stub for every module in the table of architecture.md section 2 that meets its interface. The stub board draws boxes and discs. **Levels 1 and 4 can be played through it,** by tapping, with the moon.
6. **`src/app/game.js` wired for real:** lift, play, finish on a new tap, think between frames, hopeless, help, step back, again, moon, solved, next, Home and back. With unit tests on stubs. What comes later only takes the place of a stub.
7. The tests for the import rules, the 400-line limit, buttons under 44 px, "only the store touches `localStorage`", and that no name of Fireflies is left in `src/`, `public/` or `index.html`.
8. README, licence and `THIRD_PARTY_NOTICES.txt` true at the first deploy.

**Done when.** `npm run verify` passes on a clean clone and on GitHub, also while Pages is not switched on. The two stub levels can be won in a browser at 375x667, with a browser test. The app starts without errors with the network off after one visit. `npm run deadcode` finds nothing of the old game. The report names the commit of Fireflies that was copied, and lists what in it was still open.

### C1 Rules, thinking and help
**Goal.** The complete game without a picture.
**Files.** `src/core/`, except the later files in `core/ideas/`.
**Read.** design.md sections 3 to 5 and 8, architecture.md sections 2 and 3, [`reference/rules/`](reference/rules/README.md), and `RuleIdea` in the contract.
**Build.**
1. `shape.js` and `rules.js` from the reference, split so that it can be read. The answer to a move is the `Turn` of the contract. Pieces with a `body` count from the start. `foot` can be changed for tests.
2. `core/ideas/` with its hooks, and `sleeper.js`, `current.js` and `bubble.js` as the first three. The rules of the other six are in `reference/level-variety/tools/rules.mjs`; I2 to I5 build those. **Try their hooks on paper now:** the table in architecture.md section 3 has to hold.
3. `solver.js`, which works in small pieces of time and goes on where it stopped.
4. `session.js`: play, refuse, undo without limit, again that can be undone, what covers a hole, `think`, `hopeless`, `because`.
5. `help.js`: three steps, always from a shortest way. Is it hopeless, then `back`.
6. `feats.js`: the eight clever moments of design.md section 8.

**Done when.** For 2,000 random boards, with and without the three ideas, every position gives the same answer as `reference/rules/rules.mjs`. All plans in `levels.mjs` win and are shortest. Undo returns to the exact earlier state in 1,000 random games. `think(4)` never takes more than 8 ms on the build machine, and level 6 is known completely within 0.4 s of thinking. Following help from any position that is not hopeless wins. After two starfish have changed places, help still names a hole with a starfish in it.

### A2 Sound
**Goal.** Everything you hear.
**Files.** `src/audio/`, `tools/sound-levels.mjs`, `tools/sounds.html`.
**Read.** design.md section 10, [`reference/music/`](reference/music/README.md), the lines on sound in lessons.md, and those of Fireflies.
**Build.** The engine, Pip's voice, the reader and the watch over the context from Fireflies. The eight approved tunes as they are, with a real `themeForScene`. An effect for every `SoundName` except those of ideas: wood knocks hollow, iron rings short and low, wood bubbles up, iron sinks with a deep plop, sand thuds softly. The moon draws one long wash of water out or in. The animals: suckers that let go, a claw's click, a flipper's push, air that escapes. `stuck` never sounds like a punishment. Seam `src/audio/ideas/`, with `wake` and `pop` as the first two.
**Done when.** Every sound has a test for length and peak. `sound-levels.mjs` puts music between -21 and -25 LUFS and every effect within its target. The song test passes for eight themes, and notes stay under 6 MB per theme. No audio exists before the first tap, and none while muted. `tools/sounds.html` plays everything, so that **the owner can judge the effects by ear**.

## 3. Parts (wave 2)

### T1 Level tools
**Needs.** A0, C1. **Files.** `tools/levels.mjs`, `tools/levels/`, `tests/tools/`, `tests/levels/`.
**Read.** level-plan.md, `reference/rules/child.mjs`, [`reference/level-variety/`](reference/level-variety/README.md).
**Build.** From the level tools of Fireflies, over the rules of `src/core/`. `npm run levels check` with the twelve rules of level-plan.md section 4 and the exceptions for part 1, for every `part-NN.js` in the folder, also when it is not live yet. `show 37` writes a picture (SVG, outside the repository) with the pieces, holes, animal, and each step of the plan. `show 31-40` puts a part on one sheet, `--draft` shows the drafts, `--bare` hides the plan. `draft 37` prints a draft in the form of the contract. **`around <file>`**: takes pieces that were drawn by hand and searches starfish, holes and moon for them. `find 37 --count 20` searches from nothing. Everything about one idea in `tools/levels/ideas/<idea>.js`; T1 makes `sleeper`, `current` and `bubble`. Same seed, same answer.
**Done when.** `check` accepts levels 1 to 10 of the reference. It refuses one made-up bad level for each rule, among them one with a hole that looks open and is closed. The simulated child gets the numbers of [onboarding.md](onboarding.md) and level-plan.md within a fifth. A check of 200 levels takes under two minutes, in parallel processes. `around` and `find` fill a *show*, a *sly* and a *peak* place with a sleeper within a minute each.

### G1 Place kit, sea and sunny reef
**Needs.** A0. **Files.** `src/render/places/{kit,shapes,anchors,index,reef}.js`, `src/render/sea/`, `tools/places.html`.
**Read.** design.md sections 6 and 10, architecture.md section 5, `reference/prototype/scenes.js`, [`reference/flood-and-ebb.jpg`](reference/flood-and-ebb.jpg).
**Build.** The kit: the standing wall with holes, rims and porthole for one level, the floor of sand, scenery at the sides, fixed spots for Pip and for the moon in the sky. The reef, at flood and at ebb. The sea: one number for its height, that everything's material uses to colour what lies below; a surface that moves a little; rays and bubbles; for calm motion too.
**Done when.** Place and sea stay within their calls and triangles in all three qualities, with a test, and never more than the see-through sheets of architecture.md section 5. The sea goes from flood to ebb and back without a jump, and stops halfway when asked. In grey, holes, wall, a yellow and a blue-grey piece can be told apart, at flood and at ebb. Everything is freed after ten changes of place, with a test. No step of `steps` over 50 ms at six times slower. Screenshots at both sizes, at flood and at ebb.

### F1 Starfish, pieces and signs
**Needs.** A0. **Files.** `src/render/figures/` except files of ideas, `tools/gallery.html`.
**Read.** design.md section 10, architecture.md sections 5 and 7, `reference/prototype/models.js`.
**Build.** Starfish with faces that look, squint, reach, and lean while they are carried. Pieces from their outline, with real holes in them, of any length, bent and round too: wood with grain and weed, iron with rivets. One mesh for all wood, one for all iron, and each piece moves by a few numbers. The rings of open holes, the glow and pulse of help, the hand that taps.
**Done when.** A test counts calls and triangles for 5 pieces, 9 starfish and 11 holes and stays in budget. Moving all pieces takes under 1 ms on the build machine, with no new geometry. In the gallery at the size of a 375 px wide phone, wood, iron, open, closed and "she can go here" can be told apart in grey. A piece that lies over a hole is seen to do so. Screenshots at flood and at ebb.

### AN1 Four animals that get out
**Needs.** A0. **Files.** `src/render/animals/` with `octopus.js`, `crab.js`, `turtle.js`, `puffer.js`, `tools/animals.html`.
**Read.** design.md section 7, `Animal` in the contract, `reference/prototype/friends.js`, [`reference/octopus.jpg`](reference/octopus.jpg).
**Build.** The movement of the sketch, which the owner asked for and which stays. The whole pose follows from the time. Waiting behind the glass, getting out, sitting on a stone, swimming, and all of it calm. A lower number of parts, and three levels of detail. Write down in architecture.md how an animal is made, because AN2 to AN4 copy it.
**Done when.** Each gets out within five seconds, and stopping at any moment leaves it whole and in view. No part goes through the wall, and nothing jumps between two pictures, with a test over the whole time. Within the budget in all three qualities. In calm motion it is out at once and sways. The report shows six moments of each animal, and says for each how the real one does it.

### PM Pip
**Goal.** Pip moves like somebody who is alive. The owner found him stiff. Nobody waits for this package: until then the simple Pip from A0 stands in.
**Needs.** A0. It can run at any moment, also after D1.
**Files.** `src/render/pip/`, `tests/render/pip/`, `tools/pip.html`.
**Read.** [`reference/pip/`](reference/pip/README.md), all of it, and `PipFigure` in the contract.
**Build.**
1. The five files of the reference, unchanged, with their test. They are the same in every Pip game. If something in them has to be better, say so in the report, so that the other games get it too. `poses.js` goes.
2. `Pip.js` stays the way in for this game and has what is only of this game: the moods of the contract as poses (`talk` moves his mouth, `cheer` leaps twice, `point` points at what `look` was given), the diving helmet on his chest bone, and `wet` that sets the helmet, the guard for his paws and how much he floats.
3. `tools/pip.html`: every mood, at flood and at ebb, looking at a point that moves, and calm. **The owner looks at this page.**

**Done when.** The ten tests of the reference pass, and one more for each mood, for the helmet that goes on and off while the water passes, and for paws that never go through the glass. Going from any mood to any other never jumps. In calm motion nothing moves after 0.35 s. Within Pip's budget of architecture.md section 5, helmet included. The start screen, the board and the card need no change, and look right with him in screenshots at both sizes.

### U1 Play screen
**Needs.** A0. Uses the stub board. **Files.** `src/ui/play/` except `coach*.js` and `ideas/`.
**Read.** design.md sections 5, 8 and 9, architecture.md section 5 ("Fingers", "Board on the screen"), [onboarding.md](onboarding.md) sections 2 and 3.
**Build.** From the play screen of Fireflies. The moon as a large button with a face and an arrow for the way the water goes, only in levels with a moon. Step back with a small Again beside it. Home, the level, Pip as the button for help with his sign, the bubble with read-aloud, the solved card with one large Next and a small second level, the tired card. What the screen does when it is hopeless. The buttons make room while the animal gets out. A button appears when it is first of use; a level that was solved before shows them all.
**Done when.** Tests for every state and button. Screenshots at 375x667, 320x568, 667x375 and 1024x768 in Dutch, with German-length text and in Arabic direction, without cut-off text and with the board at least at the size of architecture.md section 5. Left-handed too.

### H1 Start screen, sea map and stage
**Needs.** A0. **Files.** `src/ui/home/` and `src/render/stage/`, except the pool.
**Read.** design.md sections 8 and 9, the lines on start screen and stage in the lessons of Fireflies.
**Build.** From Fireflies: start, and the map as one winding way along the coast that shows only parts that are live. One canvas for Pip and up to three animals from the pool. The name as text until BR draws it. The button for the pool appears with the first animal or treasure; until R1 it is not there.
**Done when.** A child who cannot read gets from the start to the next level with one tap. The device's back button works. Nothing, half and everything solved each have a test. Nothing on the map shows what is missing. Figures come in one mesh a frame, and `onSettled` fires. Screenshots at four sizes.

### S1 Save, settings and grown-ups corner
**Needs.** A0. **Files.** `src/platform/`, `src/app/{state,merge-saves,preferences,play-time}.js`, `src/ui/settings/`, `src/ui/prompts/`, `tests/e2e/update.e2e.mjs`.
**Read.** architecture.md section 2 ("The save") and section 7.
**Build.** From Fireflies, texts included, with the fields of this save. Texts that speak of lights, lanterns or the night become texts of this game, in all languages they have.
**Done when.** Damaged, half-written and missing saves load without losing the backup. Two tabs keep both their progress. A save of the three other Pip games is never read, changed or removed, with a test. No request leaves the app before consent, and without an address the switch for crash reports is hidden. A browser test plays through a real update. Every setting works at once and survives a reload.

## 4. The first ten levels (waves 3 and 4)

### B1 Board and fingers
**Needs.** C1, G1, F1. Uses AN1 as soon as it is there. **Files.** `src/render/scene/` except `teach.js` and `ideas/` (B1 makes both as empty seams), `src/input/`.
**Read.** design.md sections 2, 3, 5 and 10, architecture.md section 2 ("The board") and section 3, `reference/prototype/game.js` for the feel and the numbers.
**Build.**
1. **First push: a board that loads, lifts, plays a Turn and moves the sea,** with the seams `teach.js` and `ideas/`, so that ON can start. Say so in the commit message.
2. The parts of the table in architecture.md. Swinging with weight, resting with a knock, leaving by water and by sand. Wood starts to swing when the waterline passes its starfish.
3. **A finger is answered in the same frame,** also while something swings: `finish`, then the tap. Tap and drag, the nearest one within reach, a second finger ignored, a cancelled touch. The keyboard: arrows walk along starfish and holes, M is the moon, Escape a step back, with a visible marker.
4. Pip beside the board, through `PipFigure` only. He looks at the starfish that is lifted, at the piece that swings and at the animal that gets out. `wet` follows the waterline at his place, and he does `shake` when the water has gone. What the stand-in does not have yet is optional in the contract: call it with `?.`, and PM brings it.
5. Help in three steps, the shake of what cannot move, arriving, the animal's way out, `skip`, the feast.
6. `prepare` and `ahead` in steps of at most 50 ms, for the level, its place and its animal. `lively` and `stir`.
7. Write the form of an idea on the board (`BoardIdea`) in architecture.md section 3.

**Done when.** A test plays the plans of all reference levels through the board without a screen and compares every resting place with the state. The same with a finger that lands at a random moment of each move. A broken animation still ends in the right state. In calm motion nothing sways. At six times slower, no step over 50 ms in a tap, a swing or `ahead`. Within budget in all three qualities with 5 pieces, 9 starfish and an animal on its way out, measured and written in the report. The size of a step on the four screens of architecture.md section 5.

### ON First levels and the coach
**Goal.** A child understands without reading that wood goes up, iron goes down, and the moon takes the water away.
**Needs.** C1, T1, U1, and B1's first push. One package, never split over two threads at the same time.
**Files.** `src/levels/part-01.js`, `src/ui/play/coach*.js`, `src/ui/play/ideas/index.js`, `src/render/scene/teach.js`.
**Read.** [onboarding.md](onboarding.md), all of it. It leads where it differs from design.md or level-plan.md.
**Build.** Levels 1 to 10 from `reference/rules/levels.mjs`. The hand of level 1. The coach of section 4, starting from that of Fireflies. Pip's lines of section 2. What he does when it is hopeless. The form in which a later idea adds its words.
**Done when.** `npm run levels check` passes for part 1. Every line of onboarding.md section 6 has a test, and every row of section 4. A child that succeeds hears less, a child that wanders gets the next step, and step 3 never comes unasked. With sound off and nothing read, levels 1 to 4 can still be understood from the picture; the report shows the pictures and says why.

### D1 First playable version
**Goal.** Levels 1 to 10 from start to finish, online, on a real device.
**Needs.** A2, AN1, B1, H1, ON, S1. **Files.** `src/main.js`, `src/app/`, `src/levels/index.js`, `index.html`, `package.json`, `tests/e2e/`, `docs/playtest.md`.
**Build.** Take out the last stubs. Read all reports in `docs/progress/` and handle the wishes in them. Prepare the first level behind the start screen after `onSettled`, and the next level while the card is up. A browser test that solves all ten levels by tapping and one by dragging, gets stuck and steps back, uses the moon, starts again, leaves through Home, reloads and goes on. `docs/playtest.md`: one page for an adult in Dutch and English, from section 7 of [onboarding.md](onboarding.md).
**Done when.** The browser test passes upright and on its side. The page is live, and works in flight mode after one visit. Tapping as fast as a program can never gives a wrong picture or a lost tap. A step that throws in the board or the sound never ends a level. Calls and triangles are measured for level 10. **The report says in its first line that the child test can start.**

### Child test (people, not a thread)
An adult plays on a real phone or tablet and then lets a child play, following `docs/playtest.md`. Building goes on meanwhile. What it shows becomes a package of its own, **CT**, which may touch `part-01.js`, the coach and `teach.js` once ON is done.

**Done on 2026-12-23: it went well.** Nothing came out of it that needs a package, so there is no CT.

## 5. The rest of the journey

### I1 to I5 The ideas
**Need.** I1: B1, ON, T1. The others: I1, for the form. They may run side by side.

| Package | Ideas | First level | Rules |
| --- | --- | --- | --- |
| I1 | `sleeper` | 11 | in C1 |
| I2 | `bell`, `hook` (with the wheel) | 21, 31 | new |
| I3 | `current`, `lamp` | 51, 61 | current in C1 |
| I4 | `bubble`, `crab` | 81, 91 | bubble in C1 |
| I5 | `float`, `anemone` | 111, 141 | new |

**Files.** The files with the idea's name in the six folders of architecture.md section 3, and one line in each `index.js`.
**Read.** design.md section 4, architecture.md section 3, [onboarding.md](onboarding.md) section 5, [research/level-variety.md](research/level-variety.md) sections 4 and 7, `reference/level-variety/sketch/`.
**Build.** The rule, the look, the sound, Pip's words and help, and what the level tools need, for one idea after the other. Bell and lamp also need their own words when a level is lost. The hermit crab walks like a real one.
**Done when.** For 1,000 random boards the rule gives the same answers as `reference/level-variety/tools/rules.mjs`. The board plays examples of it, upright and on its side. The idea reads in grey and without words, shown in a picture. `check` and `find` know it, and `find` fills a *show* and a *sly* place. The fullest draft with it is within budget. A search for the idea's name finds it only in its own files, the lists, the contract, `campaign.js` and levels.

### L1 to L7 The levels, one place each
**Need.** T1, ON, and their ideas.

| Package | Place | Parts | Levels | Needs |
| --- | --- | --- | --- | --- |
| L1 | Sunny reef | 2 | 11-20 | I1 |
| L2 | Old shipwreck | 3-5 | 21-50 | I2 |
| L3 | Kelp forest | 6-8 | 51-80 | I2, I3 |
| L4 | Treasure cave | 9-11 | 81-110 | I2, I3, I4 |
| L5 | Deep sea | 12-14 | 111-140 | I2 to I5 |
| L6 | Icy sea | 15-17 | 141-170 | I2 to I5 |
| L7 | Harbour | 18-20 | 171-200 | I2 to I5, L6 |

**Files.** `src/levels/part-NN.js` of its parts. Not `index.js`.
**Read.** [level-plan.md](level-plan.md), all of it, [onboarding.md](onboarding.md) section 5 for the first level of a part with something new, [research/level-variety.md](research/level-variety.md) sections 5 to 7.
**Build.** **Draw first, search second.** For each level: a shape or a joke that fits the place, and one sentence that says what is special. Then `levels around` for starfish and holes. The drafts show what the place can ask. Animals of the place, and now and then one from before. Compare with the levels that other packages have pushed, before and after.
**Done when.** `npm run levels check` passes for all parts together, after a rebase. Every board has been looked at, on the sheet and played once in the game. The report has a table with number, sentence, ideas, moves, simulated child and dots, and shows the sheets.

### G2, G3, G4 The other six places
**Need.** G1. **Files.** G2: `wreck.js`, `kelp.js`. G3: `grotto.js`, `deep.js`. G4: `ice.js`, `harbour.js`, all in `src/render/places/`. May run side by side.
**Build.** As in design.md section 6, with the kit, at flood and at ebb. Each place must feel different at first sight. The deep sea has no ebb.
**Done when.** As for G1, per place, plus one picture of all places side by side, in colour and in grey.

### AN2, AN3, AN4 More animals
**Need.** AN1. **Files.** AN2: `seahorse.js`, `ray.js`, `otter.js`, `cuttlefish.js`. AN3: `moray.js`, `lobster.js`, `jellyfish.js`, `anglerfish.js`. AN4: `penguin.js`, `seal.js`, `dolphin.js`, `flounder.js`, all in `src/render/animals/`. May run side by side.
**Build.** **First look up how the real one swims, walks and gets through a narrow opening,** and write that in the report in two or three sentences with a source. Then make it, in the form of AN1. An animal that cannot fit through the porthole finds a way that suits it, as the pufferfish does. The dolphin and the otter breathe air: they go up first.
**Done when.** As for AN1.

### R1 Tide pool and treasures
**Needs.** D1. **Files.** `src/app/` for this part, `src/ui/home/pool*.js`, `src/ui/play/part-end.js`, `src/render/stage/pool*.js`.
**Read.** design.md section 8, `core/feats.js`.
**Build.** The pool with the moon, where the animals sit at ebb and swim at flood, each in its own way. The end of a part, in which its animal swims there. The treasures, on the card and in the pool. At most one after a level.
**Done when.** An ordinary level gives nothing but its freed animal, with a test. Each clever moment can be earned in a test and is given once, never on a level that was solved before. No count, outline or empty place anywhere. The full pool (twenty animals, eight treasures) is within budget. Two tabs keep both their treasures.

### V1, V2, V3 Going live
**Needs.** See the table in section 1. V1: parts 2 to 5 (reef, wreck). V2: 6 to 11 (kelp, cave). V3: 12 to 20. One after the other. **Files.** `src/levels/index.js`, `src/app/`, `tests/e2e/`.
**Build.** Put the parts in `index.js`, load places, animals and ideas when they are needed, and keep the first download small. Look at every *show* level in the game.
**Done when.** All levels of these parts are solved in a browser by tapping, by a run started by hand. A save from the version before goes on at the right level. The first download stays under 1.5 MB. No step longer than 50 ms at a change of level or place, at four times slower. Screenshots of one level per part at both sizes.

### BR Name, icon and first picture
**Needs.** D1. **Files.** `tools/brand/`, `public/icons/`, `public/splash/`, the name on the start screen and the loading screen.
**Build.** The name as a drawing with a starfish in it, in the style of the other games. Icon: Pip's face from the front with a starfish, on one flat colour. **Show the owner two or three icons and wait for the choice.**
**Done when.** The icon is clear at 48 px and in a round cut, and cannot be mistaken for that of another Pip game. Launch pictures for iOS. All pictures come out of one command.

### TR Sixteen languages
**Needs.** R1, V3, so that texts no longer move. **Files.** All `messages*.js` and the texts in `ui/play/ideas/`.
**Read.** `docs/research/languages.md` in Pip's Pocket Forts, sections 5 to 7.
**Build.** The languages that are missing for every text, from the situation and not word for word, with a short word list (starfish, wood, iron, moon, tide, hole, Pip). French and German keep a child's tone.
**Done when.** From now on a test refuses a missing or extra key in any language. Screenshots of play, solved and settings in German, Arabic, Hindi and Japanese at 375x667 without cut-off text. The report says which languages no native speaker has read.

### Z1 Release check
**Needs.** Everything above with PM, and CT if the child test has been done.
**Build.** Read all reports and handle what is open. All 200 levels in a browser, offline, keyboard only, calm motion, 16 languages, colour-blind view, save and restore, an update over an open level. Play the first two parts as a child would and take out what jars. Remove leftover stubs, and from `docs/reference/` what nothing needs any more. README with pictures.
**Done when.** The report lists what was checked, on what, and what is still unproven.

### X1 Privacy page and `main` (later, with the owner)
The page is built like that of Wind-Ups, from what the build really does. It needs to say who is responsible for the site, and only the owner can give and approve that. Nothing about it is written anywhere before then. After that, and when the owner says that the game is finished, everything goes to `main`. In the same step the workflow and `CLAUDE.md` change to `main` and pull requests, and the `github-pages` environment must allow `main`.

## 6. What only the owner can do

| When | What |
| --- | --- |
| Done on 2026-12-22 | GitHub Pages is on, `develop` may publish to it, and the game is live at https://taurgis.github.io/pips-starfish/. The music and the effects have been approved |
| Done on 2026-12-23 | Tried on a real old iPad, and the child test, which went well |
| During BR | Choose the icon |
| After Z1 | X1: the privacy page, and only then, if wanted, an address for crash reports as repository variable `VITE_SENTRY_DSN`. Then when `main` takes over |

## 7. If something slips

- The child test needs only A0, C1, A2, G1, F1, AN1, T1, U1, H1, S1, B1, ON and D1.
- PM, BR, R1 and the languages can come later without holding up a level.
- If an animal is late, its place starts with those that are there.
- If an idea is late, the parts before it still go live. If it fails with children: level-plan.md section 2.
- If the child test changes how the moon is taught, only CT follows. If it changes a rule, C1's files, T1's check and all levels are affected, so say so at once in this file.

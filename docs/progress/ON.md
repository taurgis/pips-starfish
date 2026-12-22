# ON: First levels and the coach

Status: done

Levels 1 to 10 are in `src/levels/part-01.js`, the coach is real, and a later idea has a form for its words. `src/levels/index.js` still holds the stand-in levels: that file is D1's. Until D1 switches it, the live game shows levels 1 to 4 without Pip's lines at the start and without the hand.

## Done when

| Line | How it was checked |
| --- | --- |
| `npm run levels check` passes for part 1 | 10 of 10. The boards are the tested ones, and a test holds them equal (`tests/levels/onboarding.test.js`) |
| Every line of onboarding.md section 6 has a test | Levels: `tests/levels/onboarding.test.js`. The coach and the words: `tests/ui/play/coach.test.js`, `coach-levels.test.js` |
| Every row of section 4 has a test | `tests/ui/play/coach.test.js` |
| A child that succeeds hears less, a child that wanders gets the next step, step 3 never comes unasked | The same files |
| With sound off and nothing read, levels 1 to 4 can still be understood from the picture | See below |

**Without reading** (seen in the built game at 375x667, levels 1 and 4 also at 1024x768, with `part-01.js` switched in for the run):
1. The hand taps a starfish, then an open hole. The rings say where she can go. The plank swings and floats away, and the octopus comes out.
2. Wood and iron look different, share a starfish and go opposite ways. Nothing has to be read to see that. Whether a child takes it in, only a child can tell.
3. Two pieces, one hole. When it cannot be won, Step back lights up, and the first time a hand lies on it.
4. The wood swings in front of the only hole and the moon button lights up with an arrow down. Nothing else can be tapped that helps.

Browser tests (`npm run e2e`) passed both with the stand-in levels and with part 1 switched in.

## Lessons

| Lesson | How |
| --- | --- |
| Shape and sentence first | Part 1 keeps the tested boards; each has its sentence as a comment |
| Help a step at a time, never the solution unasked | By itself help stops at step 2 |
| Show first, then say | Words about a move come after its picture |
| Compare a level with its neighbours | The check passes; the simulated child's numbers are unchanged |

## Not checked

- No child, no real phone or tablet, no Safari.
- Reading aloud and Pip's voice by ear.
- The timings of 7, 8, 16 and 30 seconds are from the documents and untried.
- A tap that hits nothing is not seen by the coach, so it does not restart the silence.
- What was given as help is forgotten on a reload in the middle of a level, so such a level can count as solved without help.

## Choices where the documents did not say

See "How the coach reads this" in onboarding.md section 4.

## For the files of others

- **D1:** in `src/levels/index.js` import `./part-01.js` and delete `stub.js`. Tried: all tests stay green.
- **D1:** `play.hopeless`, `play.refused.*` and `play.helpStep.*` in `ui/play/messages.js` have no user but U1's tests (`screen.test.js` still uses two of them); they can go with those lines.
- **U1's test:** one expected line in `tests/ui/play/screen.test.js` now holds the coach's words for a covered hole.
- **B1 or D1:** onboarding.md section 3 wants the stuck piece to sag. The board needs a call for that; the coach knows the moment (`hopeless`).
- **I1 to I5:** your words go in `ui/play/ideas/<idea>.js` and one line in its `index.js`; the form is at the top of that file. A test with a made-up bell shows every hook (`coach.test.js`).
- **TR:** `ui/play/coach-messages.js` has Dutch and English. The animals' lines are whole sentences, one for each animal.

## For the other Pip games

A hand that only shows the gesture should come back after a tap on nothing; a game that hides it on every touch loses it for a child that misses.

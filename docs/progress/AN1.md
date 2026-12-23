# AN1: Four animals that get out

Status: done

`src/render/animals/` holds the octopus, the crab, the turtle and the pufferfish: waiting behind the glass, getting out, sitting on a stone, swimming, all of it calm, in three levels of detail. `tools/animals.html` plays every moment of them. How an animal is made is in [architecture.md](../architecture.md), "An animal".

## How the real ones move

| Animal | What the real one does | Source |
| --- | --- | --- |
| Octopus | Feels its way with one arm, threads more arms through, holds on and pulls its soft body after them. Swims head first in pushes: the mantle fills with water and squeezes it out | [Smithsonian](https://www.smithsonianmag.com/smart-news/octopuses-are-the-ultimate-escape-artists-now-scientists-know-how-the-creatures-contort-themselves-to-squeeze-through-tiny-holes-180989846/), [Science News](https://sciencenews.org/article/octopuses-squeeze-escape-steps-video), [Monterey Bay Aquarium](https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/giant-pacific-octopus) |
| Crab | Walks mostly sideways. The legs behind push and the legs in front pull, taking turns | [University of Texas](https://utmsi.utexas.edu/science-and-the-sea/print-article/why-crabs-scuttle-sideways/), [Blickhan and Full, 1987](https://polypedal.berkeley.edu/publications/013_Blickhan_LocomotionEnergeticsoftheGhostCrabII_JExpBiol_1987.pdf) |
| Sea turtle | Beats both front flippers together, turning them in the stroke, and steers with the back ones | [Fin and flipper locomotion](https://en.wikipedia.org/wiki/Fin_and_flipper_locomotion) |
| Pufferfish | Blows itself up with water (with air only out of the water), its spines standing out. A slow swimmer that rows with many small fins | [Natural History Museum](https://nhm.ac.uk/discover/pufferfish-underwater-balloon-of-death.html), [University of Strathclyde](https://strathprints.strath.ac.uk/id/eprint/64095) |

## Six moments of each

Seconds after the last piece is gone.

| | Octopus | Crab | Turtle | Pufferfish |
| --- | --- | --- | --- | --- |
| 1 | Waits flat behind the glass, the tips of its arms moving | Waits with its claws up and its eyes on stalks | Waits, looking out | Waits, round and small, its fins going |
| 2 | 0.2 to 0.65: one arm feels for the rim, bent like a U | 0.1 to 0.8: hooks one claw over the rim, then the other | 0.1 to 1.2: puts its head out and looks left and right | 0 to 0.3: blows up fuller |
| 3 | 0.35 to 1.4: the other arms follow and take hold with their suckers | 1 to 1.75: climbs out and gets round | 1 to 1.85: sets its front flippers on the rim | 0.3 to 1.05: too round, bumps twice |
| 4 | 1.35 to 2.3: pulls twice, and squeezes through long and thin | 1.75 to 2.35: drops to the sand and gives in its legs | 1.45 to 2.2: pushes itself over the rim | 1.05 to 1.75: squirts its water out, lays its spines flat and slips through |
| 5 | 2.5 to 4.6: swims in three pushes, head first, arms trailing | 2.35 to 4.55: runs sideways three ways, stopping in between | 2.2 to 4.6: rows a round | 1.75 to 3.95: swims a loop, back fin and belly fin beating against each other |
| 6 | Stays, bobs and waves one arm | 4.1 to 4.6: raises its claws and snips | Comes upright and waves a flipper | 3.95 to 4.3: fills up again |

In calm motion each is out at once and only sways.

## Done when

| Line | How it was checked |
| --- | --- |
| Each gets out within five seconds | `long` is 4.6, 4.6, 4.6 and 4.5. With the 0.4 s the water takes to rise that is at most 5 s. `tests/render/animals/animals.test.js` |
| Stopping at any moment leaves it whole and in view | The same test moves every vertex through the whole way out from six portholes, every twentieth of a second |
| No part goes through the wall | The same test: nothing behind the glass of the real reef, and nothing under the sand. A waiting animal also stays behind the first piece |
| Nothing jumps between two pictures | The same test, every sixtieth of a second. A pose also follows from its time alone, so a frame that is left out changes nothing |
| Within the budget in all three qualities | The test counts triangles with the shadow and ink passes: at most 12,440 on High, 6,562 on Balanced, 1,396 on saver, against 24,000, 12,000 and 4,800. Three draw calls an animal |
| In calm motion it is out at once and sways | The same test |
| Six moments of each, and how the real one does it | The two tables above |

`npm run verify` and `npm run e2e` are green. In the game in Chromium, in the reef of G1, the four stand-in levels were solved at 375x667 and 1024x768: the animals get out and nothing is logged as an error. For the pictures the stand-in board was changed for a moment as asked of B1 below. **As it is committed, that board still puts an animal behind the glass, which hides part of it.**

**Changed since ([AN5](AN5.md)):** the tests above looked at the glass and the sand, not at the brass rim, and a waiting crab, turtle and octopus stuck out through it. Now each waits inside the rim, and that is measured. The crab was built anew; how the four move stayed.

## Lessons

| Lesson | How |
| --- | --- |
| Every animal moves like the real one, never like a statue | Looked up first (above). Every part that moves on the real one is a bone of its own |
| Split long steps, also for the first of a kind, and measure six times slower | `animalSteps` builds an animal in 5 to 8 steps. Six times slower the longest was 49 ms, and `createAnimal` after it at most 15 ms. `pose` took at most 0.49 ms a frame there |
| At most five seconds, and a tap ends it | The times above. Any time can be posed, so B1 can end it by jumping to `long` |

## Not checked

- Safari, iOS 15, a real iPad or phone, frames per second, and a child.
- Only the reef: the other places come with G2 to G4.
- Sitting and swimming in the pool: only on `tools/animals.html`, because R1 is not built.
- The sounds together with the movements, by ear.

## For the files of others

- **B1** (`render/scene/`):
  - Call `pose('wait', clock)` in every lively frame.
  - After `free()` keep calling `pose('out', t)` with `t` going on past `long`: then it bobs and waves. The stand-in board stops at `long`.
  - In calm motion play only the `out` sound. The others are timed to the way, which calm motion does not show.
  - `at` is `[wx, wy, DEPTH.glass]` and `floor` is `FLOOR`, as G1 asks. A porthole of radius 1. The stand-in board passes -0.1, behind the glass.
  - `soakAnimal(animal)` (`render/animals/index.js`) after `createAnimal`, in place of `soak`: the water then colours it. Compile its program ahead with the other wet twins.
  - The animals need room to 3.05 to each side and up to 3.7. The stand-in view is 2.9 and 3.3.
  - Ahead of a level run `animalSteps` one step at a time.
- **D1:** nothing to wire beyond what B1 does.
- **R1:** the pool stays dry unless `soakAnimal` is called. `pose('sit' | 'swim', t, calm)` takes `floor` as the ground under `at`. A loop stays within about 3 to the sides and 2.5 up. For a small one make it at `[0, 0, 0]` and scale a group round it. The crab swims by running over the floor.
- **AN2 to AN4:** follow [architecture.md](../architecture.md), "An animal": one file and one line in `KINDS`. The tests pick it up. A name without a file shows the octopus. An animal behind glass is flat (`FLAT`), and grows round on its way out. Set `back`; the test of the waiting animal tells when it is wrong.
- **A2** (`contracts.js`, `audio/sounds/animals.js`): `puff` is described as air that escapes. A real pufferfish squirts water. The sound itself needs no change.

## For the other Pip games

- One skinned mesh per animal moves any number of parts in three draw calls. `fixSkinNormals` keeps the light right on a part that is squashed.
- `actorInk` pulls every vertex that starts above 0 up to the floor. Ink that rests far below 0 and is bound with the reverse offset is left alone.

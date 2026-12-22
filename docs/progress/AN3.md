# AN3: Moray eel, lobster, jellyfish, anglerfish

Status: done

`src/render/animals/` has four kinds more: `moray.js`, `lobster.js`, `jellyfish.js` and `anglerfish.js`, each waiting behind the glass, getting out, sitting on a stone, swimming, all of it calm, in three levels of detail. `ribbon.js` lays a long soft part along any way through space.

## How the real ones move

| Animal | What the real one does | Source |
| --- | --- | --- |
| Moray eel | A long body with no side fins. Eels swim with a wave that runs down the body, and can swim backwards with it too. A moray keeps opening and closing its mouth to breathe | [Eel swimming](https://pubmed.ncbi.nlm.nih.gov/10229697/), [moray eel](https://en.wikipedia.org/wiki/Moray_eel) |
| Lobster | Walks slowly on its legs and feels about with its antennae. When it flees it shoots backwards by curling and uncurling its tail | [Lobster](https://en.wikipedia.org/wiki/Lobster), [the tail flap](https://en.wikipedia.org/wiki/Caridoid_escape_reaction) |
| Moon jellyfish | Pulls its bell narrow, which pushes water out, and gets a second push while it opens again. It does not swim with its tentacles | [Scientific American](https://www.scientificamerican.com/article/how-jellyfish-became-the-ocean-s-most-efficient-swimmers/), [EarthSky](https://earthsky.org/biodiversity/how-do-jellyfish-swim) |
| Anglerfish | Waits, with a glowing lure on a rod above its mouth. Some drift, flick the lure up and dart | [MBARI](https://www.mbari.org/animal/deep-sea-anglerfish), [Natural History Museum](https://www.nhm.ac.uk/discover/news/2023/december/upside-down-deep-sea-anglerfish-might-be-hunting-prey.html) |

How each gets through the porthole is our own: nothing was found on how the real ones pass a narrow opening. The moray pours through because it is long and thin, the lobster walks out claws first, the jellyfish pulls itself narrow with its own stroke, and the anglerfish, which is round, wriggles. The colours are chosen to read on the dark walls: a living European lobster is blue, a real anglerfish is far darker than ours.

## Six moments of each

Seconds after the last piece is gone.

| | Moray eel | Lobster | Jellyfish | Anglerfish |
| --- | --- | --- | --- | --- |
| 1 | Waits curled up, its head in the middle, breathing with its mouth | Waits facing you, claws out, feelers going | Waits, beating slowly, arms hanging | Waits, its light bobbing above its nose |
| 2 | 0.1 to 1.1: puts its head forward and looks left and right | 0.3 to 0.85: hooks one claw over the rim, then the other | 0.1 to 1.1: two small pulses bring it to the glass | 0.15 to 0.9: sticks its light out and wags it |
| 3 | 1.1 to 2.2: pours out head first, the body taking the way the head took | 0.85 to 1.7: walks out | 1.1 to 1.6: pulls itself narrow and goes through with one long push | 0.9 to 2: goes after it, and wriggles through with two bumps |
| 4 | 2.2 to 4.25: swims a loop, the waves running to its tail | 1.7 to 3.35: drops to the sand, turns side on and walks | 1.6 to 4.45: three pulses round, arms trailing where it has been | 2 to 4: drifts slowly half round, side on, its light ahead |
| 5 | Turns its face to you | 3.45 to 4.2: two flaps of its tail shoot it backwards | Comes upright | 4 to 4.45: flicks its light up and darts |
| 6 | Stays, sways and breathes | Turns half to you and waves both claws | Stays, beats gently | Waves its light twice and smiles |

In calm motion each is out at once and only sways.

## Done when

| Line | How it was checked |
| --- | --- |
| Each gets out within five seconds | `long` is 4.6, 4.6, 4.45 and 4.6. `tests/render/animals/animals.test.js`, which picks up every kind |
| Stopping at any moment leaves it whole and in view | The same test, every vertex from six portholes, every twentieth of a second |
| No part goes through the wall | The same test: nothing behind the glass, nothing under the sand, and waiting nothing through the first piece |
| Nothing jumps between two pictures | The same test, every sixtieth of a second from three portholes; also tried by hand from all six |
| Within the budget in all three qualities | The same test counts the triangles; three draw calls an animal |
| In calm motion it is out at once and sways | The same test |
| Six moments of each, and how the real one does it | The two tables above |

`npm run verify` is green. In the real game in Chromium, with the four stand-in levels given these animals for the occasion, all four were solved at 375x667 and 1024x768: each waits behind its pieces, gets out and ends in view, and nothing is logged as an error.

## Lessons

| Lesson | How |
| --- | --- |
| Every animal moves like the real one, never like a statue | Looked up first. Every part that moves on the real one is a bone of its own |
| At most five seconds, and a tap ends it | The times above. Any time can be posed, and `friend.js` jumps to `long` on a tap |

On a processor slowed six times in Chromium, the longest building step was 41 ms (lobster; its steps and the jellyfish's were split for this) and `pose` took at most 0.9 ms a frame (the jellyfish, with twelve strings).

## Not checked

- Safari, iOS 15, a real iPad or phone, frames per second, and a child.
- Whether the owner likes how they move.
- Only on the reef: the cave and the deep sea, where these four belong, were not looked at. The colours against their walls are a guess.
- Sitting and swimming in the pool: only on `tools/animals.html`, because R1 is not built.
- The sounds together with the movements, by ear.

## For the files of others

- **B1** (`render/scene/friend.js`): every animal is made at `[0, 0, 0]` inside a group at its porthole, so it cannot know where on the board it is. Routes that end at a place on the board then count from the porthole instead, and from a high or outer porthole can run off the top or side. This holds for the animals of AN1 too. Suggested: the group at `[0, 0, DEPTH.glass]` with scale `r`, then `at: [x / r, y / r, 0]` and `floor: FLOOR / r`.
- **A2:** nothing. The four use sounds that exist.

## For the other Pip games

- `ribbon.js`: one chain laid along where its owner has been gives tails, scarves and strings that follow without any physics.

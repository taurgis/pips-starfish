# AN4: Penguin, seal, dolphin, flounder

Status: done

`src/render/animals/` has four kinds more: `penguin.js`, `seal.js`, `dolphin.js` and `flounder.js`, each waiting behind the glass, getting out, sitting on a stone, swimming, all of it calm, in three levels of detail. `long-body.js` lets a body follow its own head along one way.

## How the real ones move

| Animal | What the real one does | Source |
| --- | --- | --- |
| Penguin | Waddles. Slides on its belly and pushes itself along, which is easier than walking. Swims with its wings as flippers | [Woods Hole](https://www.whoi.edu/why-do-emperor-penguins-toboggan/), [Smithsonian](https://www.smithsonianmag.com/science-nature/14-fun-facts-about-penguins-41774295/) |
| True seal | Grips the edge of a breathing hole with its front flippers, breathes out, and wriggles on to the ice like an inchworm. Swims by sweeping its hind flippers from side to side | [Woods Hole](https://www.whoi.edu/oceanus/feature/a-mother-weddell-seal-dives/), [NOAA](https://fisheries.noaa.gov/feature-story/14-seal-secrets) |
| Dolphin | All its power comes from its tail, whose flukes push up and down. It breathes air through a hole on top of its head | [National Park Service](https://www.nps.gov/foma/learn/nature/dolphins.htm) |
| Flounder | Swims with wavy movements just above the bottom, and often lies partly buried in the sand, both eyes on one side. Flatfish can walk on the rays of their fins, in a wave like a millipede's legs | [Florida Museum](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/peacock-flounder), [National Geographic](https://www.nationalgeographic.com/animals/article/flat-fish-walk-millipede-animals-news) |

How each gets through the porthole is our own: nothing was found on how the real ones pass a round opening. The penguin toboggans over the rim, the seal hauls itself through as out of its hole in the ice, the dolphin slips through beak first, and the flounder walks to the rim and tips flat.

## Six moments of each

Seconds after the last piece is gone.

| | Penguin | Seal | Dolphin | Flounder |
| --- | --- | --- | --- | --- |
| 1 | Waits upright, looking about | Waits curled up, facing you, whiskers out | Waits curled in a C, its back outwards | Waits flat and aslant, one eye on each side of its nose |
| 2 | 0.2 to 1.15: waddles to the glass, rocking from foot to foot | 0.45 to 0.95: puts its front flippers on the rim and breathes out | 0 to 0.45: nods and chatters | 0.05 to 1: lifts its eyes and looks two ways at once |
| 3 | 1.15 to 1.55: flops on its belly | 1 to 1.9: three heaves, back arched and then stretched | 0.45 to 1.35: uncurls through the porthole beak first | 0.6 to 1.85: walks on its fins, then tips flat |
| 4 | 1.55 to 2: toboggans over the rim, pushing with its feet | 1.9 to 3.9: swims a long round, belly to you, so that the sweep of its hind flippers shows | 1.15 to 2.05: goes up and blows bubbles | 1.85 to 3.7: ripples down to the sand |
| 5 | 2 to 4.5: flies a loop, wings beating | 4.1: comes upright | 2.2 to 4.5: swims one long loop, flukes beating up and down | 3.7 to 4.6: flicks sand over itself with its edges |
| 6 | Stands in the water, flaps and calls | Stays, bobs and waves a flipper | Stays near the top, pumping slowly | Lies on the sand, only its eyes busy |

In calm motion each is out at once and only sways.

## Done when

| Line | How it was checked |
| --- | --- |
| Each gets out within five seconds | `long` is 4.6 for all four. `tests/render/animals/animals.test.js`, which picks up every kind |
| Stopping at any moment leaves it whole and in view | The same test, every vertex from six portholes, every twentieth of a second |
| No part goes through the wall | The same test: nothing behind the glass, nothing under the sand, and waiting nothing through the first piece |
| Nothing jumps between two pictures | The same test, every sixtieth of a second; also tried by hand from all six portholes |
| Within the budget in all three qualities | The same test counts the triangles; three draw calls an animal |
| In calm motion it is out at once and sways | The same test |
| The dolphin goes up first; the flounder ends on the sand | `tests/render/animals/harbour-and-ice.test.js` |
| Six moments of each, and how the real one does it | The two tables above |

`npm run verify` is green. In the real game in Chromium, with the four stand-in levels given these animals for the occasion, all four were solved at 375x667 and 1024x768: each waits behind its pieces, gets out and ends in view, and nothing is logged as an error.

## Lessons

| Lesson | How |
| --- | --- |
| Every animal moves like the real one, never like a statue | Looked up first (above). Every part that moves on the real one is a bone of its own |
| Split long steps, also for the first of a kind, and measure six times slower | On a processor slowed six times in Chromium, over three runs, a building step took at most about 60 ms, and mostly under 50. The long one is the gluing of all shapes into one in `rig.js`, which a kind cannot split. `pose` took at most 0.5 ms a frame |
| At most five seconds, and a tap ends it | The times above. Any time can be posed, and `friend.js` jumps to `long` on a tap |

## Not checked

- Safari, iOS 15, a real iPad or phone, frames per second, and a child.
- Whether the owner likes how they move.
- Only on the reef: the icy sea and the harbour, where these four belong, were not looked at. The colours against their walls are a guess.
- Sitting and swimming in the pool: only as numbers in the tests, because R1 is not built.
- The sounds together with the movements, by ear.

## For the files of others

- **B1** (`render/scene/friend.js`): the same as in [AN3](AN3.md). An animal made at `[0, 0, 0]` cannot know where on the board it is, and from an outer porthole (x of 1 or more) it swims partly off the side of an upright phone. These four then still stay above the sand.
- **B1 or `rig.js`:** the gluing step (`merge` of the solid shapes) is the one that can pass 50 ms on a slow device, for any kind.
- **Z1:** `long-body.js` is a third way to lay a row of bones along a curve, beside `ribbon.js` and `lay-spine.js`. They could become one.
- **A2:** nothing. The four use sounds that exist.

## For the other Pip games

- `long-body.js`: a chain whose every bone is where the head was a moment before gives a swimming body that bends through its turns by itself.

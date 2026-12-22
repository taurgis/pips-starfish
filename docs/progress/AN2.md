# AN2: Seahorse, ray, otter and cuttlefish

Status: done

The four are in `src/render/animals/`, each with one line in `KINDS`. They wait behind the glass, get out, sit on a stone, swim, do all of it calmly and come in three levels of detail. `lay-spine.js` is new: it bends a body, wings or fins along bones.

## How the real ones move

| Animal | What the real one does | Source |
| --- | --- | --- |
| Seahorse | Swims upright, pushed by a small fin on its back that flutters about 35 times a second; small fins by its head steer. Its tail holds on to weed and coral | [The Conversation](https://theconversation.com/nine-things-you-dont-know-about-seahorses-165650) |
| Eagle ray | Flaps its wide side fins up and down slowly and widely, like a bird | [Batoid locomotion](https://en.wikipedia.org/wiki/Batoid_locomotion) |
| Sea otter | Swims by beating the back half of its body, tail and hind feet, up and down. It breathes air, and floats on its back, where it paddles and eats with a stone or shell on its chest | [Sea otter](https://en.wikipedia.org/wiki/Sea_otter) |
| Cuttlefish | Steers and hovers with the fin all round its body. To get away it squirts water through a funnel and goes backwards. A bone inside keeps its shape and its lift. It catches food with two long tentacles | [NOVA](https://dipsy.pbs.org/wgbh/nova/camo/anat-nf.html), [PBS Nature](https://www.pbs.org/wnet/nature/blog/cuttlefish-fact-sheet) |

The ways through the porthole are our own, made to suit each: the seahorse holds the rim with its tail, the ray rolls up its wings, the long otter pours through after its head, and the cuttlefish, which cannot squeeze, floats through head first. The flutter of the seahorse is slower than the real one, which a screen could not show. The W of the cuttlefish's pupil and its bands of colour are drawn large.

## Six moments of each

Seconds after the last piece is gone.

| | Seahorse | Ray | Otter | Cuttlefish |
| --- | --- | --- | --- | --- |
| 1 | Waits upright, nodding, its back fin fluttering | Waits with its wings out, rippling | Waits curled up, paws on its chest, whiskers going | Waits facing you, its fin rippling, arms hanging |
| 2 | 0.35 to 1.15: comes forward | 0.55 to 1.05: tries, its wings catch, it bumps | 0.4 to 1.1: puts its head out and spreads its paws | 0 to 0.5: lifts two arms, bands run over its back |
| 3 | 0.8 to 2.15: winds its tail tight, leans out and rocks | 0.85 to 1.3: rolls its wings up over its back | 1.1 to 1.95: its long body follows, the tail uncurls | 0.55 to 1.5: floats through head first |
| 4 | 2.1 to 2.6: lets go and sets off in little hops | 1.25 to 2.25: slides through and unrolls | 1.95 to 2.9: swims up, its back half beating | 1.5 to 2.1: turns aside and shoots out its tentacles |
| 5 | 2.75 to 3.5: turns about by way of the front | 2 to 3.9: three slow beats, banking round | 2.9 to 3.3: breathes at the top, its chest swelling | 2.05 to 3.9: swells, then two squirts backwards, arms in a point |
| 6 | 3.8 to 4.5: stretches its tail, curls it again, looks at you | Ends facing you, beating gently | 3.3 to 4.6: rolls on to its back, takes out a shell and paddles | 3.65 to 4.6: spreads its arms, looks at you |

In calm motion each is out at once and only sways. In the pool the seahorse holds on with its tail, the ray lies flat, the otter washes its face and the cuttlefish rests with its arms spread; swimming, the otter floats on its back and now and then rolls right over.

## Done when

| Line | How it was checked |
| --- | --- |
| Each gets out within five seconds | `long` is 4.5, 4.55, 4.6 and 4.6. `tests/render/animals/animals.test.js` |
| Stopping at any moment leaves it whole and in view | The same test, from six portholes, every twentieth of a second |
| No part goes through the wall | The same test |
| Nothing jumps between two pictures | The same test, every sixtieth of a second |
| Within the budget in all three qualities | Triangles with shadow and ink, in the order seahorse, ray, otter, cuttlefish: High 7,826, 7,331, 8,269 and 11,606 of 24,000; Balanced 4,642, 4,055, 5,049 and 6,126 of 12,000; saver 1,002, 864, 1,167 and 1,260 of 4,800. Three draw calls an animal |
| In calm motion it is out at once and sways | The same test |
| Six moments of each, and how the real one does it | The two tables above |

`npm run verify` is green. The four were looked at on `tools/animals.html`, and played out in the game in Chromium at 375x667 and 1024x768 with the stand-in levels changed for the moment: nothing was logged as an error.

In the test of a kind that is not made yet, `seahorse` became `narwhal`: the name now has a file.

## Lessons

| Lesson | How |
| --- | --- |
| Every animal moves like the real one | Looked up first (above) |
| Split long steps and measure six times slower | The longest step of making one was 42 ms, `createAnimal` after it at most 14 ms, `pose` at most 0.47 ms |
| At most five seconds, and a tap ends it | The times above; any time can be posed |

## Not checked

- Safari, iOS 15, a real iPad or phone, frames per second, and a child.
- The sounds together with the movements, by ear.
- No level of the wreck or the kelp forest exists yet.

## For the files of others

- **B1** (`render/scene/friend.js`): `createAnimal` gets `at: [0, 0, 0]`, so an animal does not know where its porthole is. At a porthole to the right or high up, parts of the way out fall off a small screen. Place the group at `[0, 0, DEPTH.glass]`, keep its scale `[r, r, 1]`, and pass `at: [x / r, y / r, 0]` and `floor: FLOOR / r`.
- **B1:** the water rises in 0.45 s; after 4.6 s of movement that is 5.05 s.
- **Z1:** `ribbon.js` (moray, jellyfish) and `lay-spine.js` both lay a row of bones along a curve. They could become one.

## For the other Pip games

A body, wings or a tail of any curve from one mesh: `lay-spine.js` lays a row of bones through points, and `ribbon` makes the flat shape that goes with it.

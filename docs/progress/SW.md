# SW: Animals that swim past on the start screen

**Status: done.** Asked for after V2; it has no section in `docs/plan.md`.

**What a child sees.** Now and then somebody swims past behind the start screen: one of three small fish, a school, or a turtle, eagle ray, octopus, pufferfish, seahorse, jellyfish, moray eel or dolphin; a seal in the icy sea and the harbour, a penguin in the icy sea only. It comes from either side, far away (smaller, bluer, slower), at Pip's depth, or, for the small ones, in front of the rock below his feet. After a few quiet seconds comes the next, never the same twice in a row, and never one that already sits beside him. Pip notices it, follows it with eyes and head, and now and then waves or hops.

**How.** The canvas of the start screen is now the whole screen, under everything that can be tapped, and takes no tap itself; the room where Pip sits takes them as before. `render/stage/traffic.js` sends them past, `render/stage/fish.js` makes the fish. Twelve animals of `render/animals/` got a `pass` pose.

## How they move

The animals move as in [AN1](AN1.md) to [AN4](AN4.md). New is that they head somewhere, and that their speed swells with their stroke (turtle, octopus, jellyfish and fish push and glide).

| Who | Passing by |
| --- | --- |
| Small fish | Tail beating from side to side, the head swinging a little against it, the small fins behind the head fluttering ([how fish swim](https://www.floridamuseum.ufl.edu/discover-fish/fish/how-fish-swim/)). Six little ones keep together, none in step |
| Turtle | Both front flippers together, rolling with each stroke |
| Eagle ray | Slow wing strokes, its back to us |
| Octopus | Mantle first in pushes, the arms trailing |
| Jellyfish | Pulls its bell narrow and rises a little, the threads trailing |
| Seahorse | Upright and slow, the fin on its back fluttering |
| Pufferfish | Unhurried, rowing with its small fins |
| Moray eel | A wave running down its body |
| Dolphin, seal, penguin | Flukes up and down; hind flippers sweeping; wings beating |

## Done when

No list in the plan; this is what was asked.

| Line | How it was checked |
| --- | --- |
| Animals pass, Pip looks after them | `tests/render/stage/traffic.test.js`, ten minutes of passing with fixed dice. Looked at in Chromium on the built game at 375x667, 320x568, 667x375, 768x1024 and 1024x768 |
| Each moves, without a jump, to either side | The same file, every swimmer, every sixtieth of a second |
| They never cover the title or a button, and take no tap | They are drawn under all of them. In Chromium, at four sizes, the middle of each button is that button |
| Calm motion keeps it still | Nothing is made and nothing passes (test); in Chromium two pictures fifteen seconds apart are the same |
| Stops when the start screen is not up | The canvas is only drawn there; the card at the end of a part has no passers (test) |

`npm run verify` and `npm run e2e` are green.

## Lessons

| Lesson | How |
| --- | --- |
| Every animal moves like the real one | The table above |
| Split long steps, measure at six times slower | One passer at a time, made after Pip and his friends are in: a step every third update, then drawn off the canvas, before it is needed. The school is shaped one fish a step. The longest step took 8 ms without slowing; `pose` at most 0.1 ms a frame |
| Draw only what moves | The full frame rate only while somebody passes, 30 a second otherwise |

The first download holds nothing new: the shapes are made in code.

## Not checked

- Safari, iOS 15, a real iPad or phone, and a child. **Above all the frame rate with a canvas as large as the screen:** the build machine has no graphics chip, and there the larger canvas costs clearly more. On an iPad Air 2 it has about 1.4 million pixels (the old one about 0.6).
- Whether first pictures of a passer hitch on a real device.
- How often is pleasant, and how large: `QUIET_S` and `SWIMMERS` in `traffic.js` hold both.

## Changes outside my files

The package is new, and the files it touched belong to packages that are done: `src/render/stage/`, `src/ui/home/` (H1), `src/render/animals/` (AN1 to AN4: a `pass` pose, and `pose` takes a direction), `src/contracts.js` (two optional arguments, in a commit of their own), `tests/ui/home/screens.test.js`, `docs/design.md` and `docs/architecture.md`.

## For the files of others

- **Z1:** try the start screen on the oldest iPad. If it stutters, the first thing to try is fewer pixels for that canvas (`StageView.js`).

## For the other Pip games

The same would suit every start screen where Pip has room around him: fireflies drifting past in Fireflies, wind-up toys driving by in Wind-Ups. `traffic.js` carries over in outline (one at a time, made in the quiet, Pip looks after it); who passes and how is each game's own.

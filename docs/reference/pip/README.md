# How Pip moves

Pip was a figure that turned as one piece. These files give the same fox a body: a spine, arms and a tail that bend, a jump with a crouch before it and a landing after it, eyes that look before the head turns, and small things to do while he waits. They are meant to be **the same in every Pip game**. Package PM put them in place: `src/render/pip/` holds the same files, and `Pip.js` and `helmet.js` there are only this game's.

| File | Goes to | What |
| --- | --- | --- |
| `pipModel.js` | `src/render/pip/` | The same fox, with 21 bones, and lids, cheeks and a mouth that can move |
| `gestures.js` | `src/render/pip/` | Poses and fidgets as plain numbers. No Three.js |
| `motion.js` | `src/render/pip/` | Springs, hops, blinking, looking round. No Three.js |
| `Fox.js` | `src/render/pip/` | Hangs the bones on the motion. Paws stay planted while he moves. In the other games this file is called `Pip.js` |
| `extras.js` | `src/render/pip/` | What only this game's fox has in his shape: nothing |
| `fox.test.js` | `tests/render/pip/` | Ten tests. They pass on this repository's `render/engine/` |

## What `Fox.js` can do
`group`, `bones`, `pose`, `setPose`, `perk`, `setCalm`, `update`, `dispose`, and:
- Poses: `idle`, `jump`, `wave`, `point`, `oops`, `tired`, `think`, `shake`.
- `look(place | null)`: a place in the world, `{ x, y, z }`. Eyes first, then the head. `point` points there, with the paw on that side.
- `hop(height)`, on top of any pose. `say(seconds)`: his mouth moves.
- `setWet(0 to 1)`: he floats, and moves and falls slower. `setGuard(radius)`: his paws stop at a helmet.
- `geometry` in `createPip`: his shape made ahead. `pipShapes(detail)` in `pipModel.js` makes it in parts: run its `steps` one a frame, then `join()`.
- `busy`: he is leaping, starting a pose or fading into a calm one. Only then he needs every frame. Waiting looks fine at 30 pictures a second.
- `landed` counts landings: use it for a sound or a puff, not a timer.

## The helmet, as it was tried
Two things are different in the game. The brass ring is gone, because from the front it lay across his snout. And only the far side of the glass is drawn: his arms are too short to reach around the glass, so a raised paw would be seen through it.

All in the units of his bones, with him 1.0 large:
- It hangs on the **chest** bone at `[0, 0.74, 0.1]`, not on the head: it rests on his shoulders, and his head turns inside it.
- A glass ball with radius 0.72, open at the bottom, with a brass ring under it (radius 0.4) and one bright arc on the glass. `setGuard(0.78)`.
- Chin up less than usual, because the camera looks straight at him: `createPip({ chin: -0.03 })`.
- The helmet is on while the water stands more than 1.6 above his feet. `setWet` runs from 0 when it stands 0.4 above them to 1 at 2.2.

## Traps
- Lids, cheeks and mouth come last in the geometry and get no ink line (`userData.line`). Keep them last.
- The first leap takes one second. Hold `jump` for one second, or 2.4 for two leaps. Anything between cuts him off in the air.
- Calm motion: he fades into a still pose in 0.35 s, and then nothing moves. A test that waits has to allow for that.

Triangles, body and ink line: 4,364 and 3,564 on High, 3,234 and 2,622 on Balanced, 1,228 and 1,008 on Battery saver. Moving him costs about 0.02 ms a picture on the build machine. Not checked: a real iPad, a child.

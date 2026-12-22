# PM: Pip

Status: done

Pip is the fox of `docs/reference/pip/`: he bends, leaps, blinks, looks before he turns and does small things while he waits. `src/render/pip/Pip.js` adds this game's moods, the diving helmet and the water. `poses.js` is gone.

## Done when

| Line | How it was checked |
| --- | --- |
| The ten tests of the reference pass | `tests/render/pip/fox.test.js`, the reference's file unchanged |
| One more for each mood | `tests/render/pip/pip.test.js`: talk, cheer (two leaps, also when it is ended early), point, oops, tired, wave, shake |
| The helmet goes on and off while the water passes | The same file: once each way, and he rises and sinks without a jump |
| Paws never go through the glass | Only the far side of the glass is drawn, so a paw is always in front of it. The test walks every paw vertex through every mood: never behind the drawn glass, never through the light on it. **This is about the picture:** a raised paw does come inside the sphere of the helmet, because his arms cannot reach around it |
| Going from any mood to any other never jumps | The same file, every pair at two moments, looked at every 1/240 s |
| In calm motion nothing moves after 0.35 s | The same file, every mood |
| Within Pip's budget, helmet included | The same file. With shadow and ink: 5 calls and 13,624 triangles on High, 5 and 9,780 on Balanced, 3 and 1,514 on Battery saver |
| Start screen, board and card look right at both sizes | Looked at in Chromium on the built game, with the play screen of U1, 375x667 and 1024x768: all three are right, none needed a change for his look. On the stand-in board at 375 wide he stands close to the left edge |
| `tools/pip.html` | Every mood, flood and ebb, a ball he looks at, calm, the three qualities and frames a second |

`npm run verify` and `npm run e2e` pass.

## Different from the reference and the plan
- **The helmet has no brass ring.** Seen from the front it lay across his snout.
- **The glass is drawn on the far side only** (see "Paws" above).
- **Short moods end by themselves:** oops after 3 s, point after 4 s, wave after one burst, shake after 1.25 s. Cheer and tired stay until the next mood. Without this he stands still in a mood that nobody takes away.
- **A cheer makes its two leaps** even when it is ended earlier. On the start screen, under water, that takes about 4 s.
- **He is made in steps.** On Chromium six times slower, making him took about 0.3 s in one call. `pipSteps(preset)` does it in 13 steps, the longest about 60 ms (the first, which also warms up the code), and `createPip` after them takes about 30 ms. This needed `pipShapes` in `pipModel.js` and a `geometry` option in `Fox.js`; the reference has both, and the shape is the same to the last number.

## Lessons
"A stiff Pip was noticed too": the other packages use only `createPip`, the calls of `PipFigure` and `pipSteps`.

## Not checked
- A real iPad or phone, Safari 15 by eye (only the lint), a child.
- The first picture of each of his meshes still took 80 to 150 ms on the slowed processor when H1 measured it; that is the graphics program being made, and the helmet adds two meshes. Not measured again.
- An ear can reach a little outside the ball in a leap (0.08 of his size). It cannot be seen as going through, but no test holds it.
- How the movements read to a child.

## Changes outside my files
- `src/render/stage/stageScene.js` (H1): the start screen runs `pipSteps` before it makes him. `tests/render/stage/stage.test.js`: it now waits 5 s instead of 2 for the picture to rest after a tap on Pip, for the two leaps.
- `docs/architecture.md`, `docs/reference/pip/`.

## For the files of others
- **B1:** `pipSteps(preset)` belongs in `Board.prepare()`; now `createBoard` makes him in one go. Nothing calls `look`, `hop` or `say` yet: `look([x, y, z])` at what is carried or hinted (before the mood `point`), `look(null)` after. Fold `pip.busy` into `lively`. The stand-in board calls `wet()` only in `show()`, so he stays dry while the sea comes in for the animal: `wet` takes any number from 0 to 1 and eases by itself. The mood `shake` when the sea has gone out is made and nobody asks for it yet.

## For the other Pip games
- `pipShapes` and the `geometry` option change nothing in how he looks, and help any screen that may not stall.
- `extras.none.js`: `moveExtras` should take its arguments, or a type check complains.

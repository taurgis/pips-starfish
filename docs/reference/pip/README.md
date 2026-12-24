# How Pip moves

Pip is a fox on four legs, in a scarf, **the same in every Pip game that has him**. He was made for Pip's Burrow, put into the shared files in Pip's Penguins, and taken from there. The files are in `src/render/pip/`.

| File in `src/render/pip/` | What |
| --- | --- |
| `fox/data.js` | His skin and muzzle as numbers, made by `npm run pip` from the soft shapes of `tools/pip-fox/` |
| `fox/rig.js`, `shape.js`, `head.js`, `figure.js`, `solve.js` | His joints, his one skinned mesh with its ink line, and how the bones follow |
| `fox/poses.js` | Sheets: where spine, head, paws and tail are when he sits, stands, gathers, leaps, holds, points and cheers |
| `fox/moves.js` | From one sheet to the next, with his mood laid over it |
| `gestures.js`, `motion.js` | The mood as plain numbers, springs, hops, blinking, looking round. No Three.js |
| `Pip.js` | What a game asks of him |
| `extras.js` | What only one game's fox has on, as part of his mesh: nothing here |
| `diver.js`, `helmet.js` | Only in this game: his diving bubble and the water |

## What the figure can do
`group`, `bones`, `pose`, `setPose`, `perk`, `setCalm`, `update`, `dispose`, and:
- Moods of the contract: `idle` (null), `talk`, `cheer`, `point`, `oops`, `tired`, `wave`, `shake`.
- `look(place | null)`: a place in the world. Eyes first, then the head. `point` turns his whole body to it; with no place it points behind him, so give one.
- `hop(height)`, on top of any pose. `say(seconds)`: his mouth moves.
- `setWet(0 to 1)`: he floats, and moves and falls slower.
- `setGuard({ up, ahead, radius, tucked })`: something round about his head that his front paws stay out of.
- `holds` and `act` are for Pip's Penguins: holding something down, and a leap that the game carries him through.
- `pipSteps(preset)`: his shape made ahead, one step a frame. `createPip` then takes it.
- `busy`: he is leaping, changing from one pose to another or fading into a calm one. Only then he needs every frame.

## The diving bubble
- It goes where his **head** goes, `HELMET_OFF` from the pivot of the head and `HELMET_R` wide (`helmet.js`). Head, ears and muzzle stay inside, whichever way he turns it.
- Only the far side of the glass is drawn, and it is open at the bottom, so his neck and chest are seen in front of it.
- His front paws give way to the side and downwards (`setGuard`), so that no raised paw goes into it. For joy he holds them before his chest, as a fox that begs (`tucked`): spread out to both sides they pulled the skin of his chest out flat, seen from the front. The room for all this grows as the water comes, so nothing snaps.
- It stays round while he squashes and stretches, and its shine stays on the same side while he turns.
- It is on from `wet` 0.6.

## Traps
- What is drawn without an ink line comes last in the geometry (`userData.line`).
- The mesh is made standing and posed by bones: measure on the posed figure (`getVertexPosition` after `updateMatrixWorld`), never on the mesh.
- He reaches further back than the figure before him: check what stands behind him.
- A leg is never drawn more than 1.1 times its length: where a paw cannot get, it stays nearer.
- Calm motion: he fades into a still pose in 0.37 s, and then nothing moves.

Not checked: a real iPad or phone, a child.

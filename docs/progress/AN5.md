# AN5: Every animal looked at again

Status: done. It has no section in `docs/plan.md`: the crab was seen going through the brass of its porthole, and then all animals were looked at.

## What was wrong

| Where | What | Now |
| --- | --- | --- |
| Behind the glass | 15 of the 16 stuck out over or through the rim, while waiting or on the way out. They were made larger than the glass, and the brass is only 0.03 thick in front of it | Each has a `fit`: it waits smaller and in the middle, and grows once it is in front of the rim |
| On the way out | In 13 of 200 levels some of it went through a starfish that was left | It comes forward past them as soon as it moves |
| Tide pool at ebb | The seahorse, the seal, the moray eel and a few more sat partly inside the rock behind them | Each stands far enough forward, from its own measure |
| Full tide pool at flood | They swam through each other: about twenty pairs in 27 seconds | Neighbours swim at different depths and nearer to their own place. One to four pairs still brush past each other now and then |
| Pool and start screen | Dolphin, seal and flounder were pressed flat near z = 0, as if there were glass | All their depth (`loose`) |
| Look | See below | |

## How they look

The starfish were the measure. All of them have rounder large forms and eyes now (`ANIMAL_DETAIL`).

- **Crab, built anew.** A real one has a wide flat shell, broadest in front and toothed along that edge, eyes on short stalks, four pairs of walking legs with a knee and a pointed end, and claws of which only one finger moves, one claw larger than the other ([anatomy of a crab](https://lanwebs.lander.edu/faculty/rsfox/invertebrates/callinectes.html)). It had a ball for a body, eyes on long sticks and legs without knees. Now it has all of these, a pale underside and pale dots, still as a soft toy. Hooking its claws over the rim, dropping, running sideways and snipping are as they were.
- **Dolphin.** Its flukes were loose from its tail. Now two flukes lie flat on a narrow tail ([anatomy of a dolphin](https://dolphindock.com.au/dolphins-anatomy)), and its beak closes.
- **Flounder.** A fan for a tail, and its mouth at its snout.
- **Eagle ray.** Its wings are folded and its tail is curled while it waits, and it smiles.
- **Moray eel, seal, turtle, octopus, lobster, penguin.** Small repairs: a jaw that hung loose, flippers that stood out, legs and feelers with corners, two smiles on one penguin.
- **Pufferfish, seahorse, otter, cuttlefish, jellyfish, anglerfish.** Good as they were; only their place behind the glass changed.
- **The hermit crab** is a kind of its own, with its own figure. Nothing of it goes through anything, and it is left as it was.

## How it was checked

| What | How |
| --- | --- |
| Inside the rim while waiting | `tests/render/animals/porthole.test.js`: every vertex of the animal and its ink line, in three qualities, on both sides, over 20 seconds |
| In front of the rim, and through no starfish, on the way out | The same test, in all 200 levels, each played to its end by its own plan, 20 times a second |
| Feet in the picture on a screen on its side | The same test. The crab and the lobster stood too near to the camera at the end, and their feet sank under the picture |
| Out of the rock in the pool | `tests/render/stage/pool.test.js`: every vertex of all twenty, at ebb and at flood |
| No jumps, not through the glass or the sand, in view, calm motion | `tests/render/animals/animals.test.js`, as it was |
| Within the budget | The same test: at most 18,612 triangles on High, 11,552 on Balanced and 1,820 on saver, of 24,000, 12,000 and 4,800. Three draw calls an animal, as before |
| No long steps | The longest step of making one takes 7.9 ms on High and 5.1 ms on Balanced on the build machine, so about 47 and 31 ms on a device six times slower |

All sixteen were looked at while waiting, on the way out and sitting, on High and on saver; the pool upright and on its side; and beside Pip on the start screen.

## Not checked

- A real iPad or iPhone, and frames per second.
- That nobody brushes past anybody in a full pool: it was measured by hand and is not a test.

## What would also suit the other Pip games

- Measure every vertex against whatever a figure looks through or stands in front of, not only against the ground.
- `getVertexPosition` of a skinned mesh is only right after `updateMatrixWorld`; after `updateWorldMatrix` it gives a wrong place without an error.

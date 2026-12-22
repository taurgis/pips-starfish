# The rules, tested

| File | |
| --- | --- |
| `rules.mjs` | The exact rules as they were played in the sketch: swinging, resting against a starfish, what is open, a solver that finds the shortest way |
| `levels.mjs` | Levels 1 to 10 and one example each of the sleeper, the current, the bubble, moon with sleeper, and a level that was too hard for 9, in the form of `src/contracts.js` |
| `child.mjs` | The simulated child: takes a piece off when it can, else tries something new, and steps back when the game says it is hopeless |
| `check.mjs` | `node docs/reference/rules/check.mjs` plays all of it. Run it after a change to a level |

`rules.mjs` uses older names than the contract: `planks` are pieces, `pins` starfish by number, `tide` the moon with the sea as a height, `flow` the current as an angle. `old()` in `check.mjs` translates. `src/core/` uses the names of the contract and gives the same answers; that is a test of package C1.

What not to copy: moves by starfish number. Two starfish can change places, and then the solver's answer names the wrong one. The contract names a move by its holes.

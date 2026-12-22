# Tools, drafts and sketch behind the level research

The outcome: [`docs/research/level-variety.md`](../../research/level-variety.md) and [`docs/level-plan.md`](../../level-plan.md). Nothing here is part of the game. It is what package T1 (tools), LP (recipes), the idea packages and the level packages start from.

| File | |
| --- | --- |
| `tools/rules.mjs` | The rules with every idea that was tried, the rejected ones too. The tested rules for the idea packages, next to [`../rules/`](../rules/README.md). Moves name a starfish by number here; the game names holes |
| `tools/gen.mjs`, `measure.mjs` | Random boards. Solver, rule of thumb, simulated child, sly |
| `tools/exp.mjs` (`exp.txt`, `pairs.txt`) | What one idea, or a pair, does to random boards |
| `tools/pool.mjs` (`configs*.txt`, `extra.txt`) | Makes the 15,285 candidate boards |
| `tools/plan.mjs`, `choose.mjs` | The 200 places, their ranges, and the choice. `PLAIN=1` is the control without new ideas (`control.txt`) |
| `tools/final.mjs` (`final.txt`) | Plays the 200 again with other random numbers |
| `tools/draw.mjs`, `pictures.mjs` | A level as SVG, and the overview pictures (needs Playwright) |
| `data/levels200.json` | The 200 drafts, **chosen by a program and not by eye** |
| `data/plain200.json` | The control: 200 places filled without new ideas |
| `data/pool.tar.gz` | All candidates. Unpack it in `tools/` outside the repository |
| `sketch/` | How bell, lamp, crab, float, hook, wheel and anemone were drawn and played (`models.js`, `game.js`), and eleven examples (`levels.js`, Dutch texts). Look and feel only. It does not run from here |

Names differ from `src/contracts.js`: `planks` are pieces, `pins` starfish by number, `tide` the moon, `flow` or `drift` the current, `keep` the lamp, `block` the hermit crab, `buoy` the float. The places `ship` and `cave` are `wreck` and `grotto` in the game.

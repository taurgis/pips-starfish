// The book of this game's sound effects, by name. What each sound is, how loud it has to be and how
// it takes turns is in `sounds/` and, for an idea, in `ideas/`. How a sound is planned and played is
// the engine's (`pips-engine/audio/effects.js`).

import { createEffects } from 'pips-engine/audio/effects.js';
import { BOARD_SOUNDS } from './sounds/board.js';
import { GAME_SOUNDS } from './sounds/game.js';
import { ANIMAL_SOUNDS } from './sounds/animals.js';
import { IDEA_SOUNDS } from './ideas/index.js';

/** Every sound there is, by name. */
export const SOUNDS = Object.freeze(Object.assign({}, BOARD_SOUNDS, ...IDEA_SOUNDS, GAME_SOUNDS, ANIMAL_SOUNDS));

/** @type {ReadonlyArray<import('../contracts.js').SoundName>} */
export const SOUND_NAMES = Object.freeze(/** @type {import('../contracts.js').SoundName[]} */ (Object.keys(SOUNDS)));

/** `soundOf(name)` is the spec, or null; `effectPlan(name, theme, rng, detail)` is what is played. */
export const { soundOf, effectPlan } = createEffects(SOUNDS);

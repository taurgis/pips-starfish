/**
 * @file Work done ahead, one small step at a time: the figures, the place and the animal of a level,
 * and the shader programs that draw them, so that no tap has to wait for them.
 */

import { oneAStep } from 'pips-engine/world/prepare.js';
import { pipSteps } from '../pip/diver.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Place} Place */

/** Room for the programs of Pip, the sea and the effects: one a step. */
const PROGRAMS = 10;

/**
 * The first level: everything it needs and nothing shown (contracts.js, `Board.prepare`).
 * @param {Object} parts
 * @param {Level} level @param {Place} place @param {string} preset
 * @yields {() => unknown}
 */
export function* prepareSteps({ host, scenery, cast, friend, props, compile, extras, far }, level, place, preset) {
  yield* host.steps(preset);
  yield* scenery.steps(place, level, preset);
  yield* far(place);
  yield* cast.steps(level, compile);
  yield* friend.steps(level.animal, preset);
  yield* props.steps(level, /** @type {any} */ (preset), compile);
  // Read only now: the sea may be another one by the time this step runs.
  const rest = () => [host.object, ...extras()].filter(Boolean).flatMap(compile);
  yield* oneAStep(PROGRAMS, rest);
}

/**
 * A place or a level that is to come (contracts.js, `Board.ahead`).
 * @param {Object} parts
 * @param {Place} place @param {Level|undefined} level @param {string} preset
 * @yields {() => unknown}
 */
export function* aheadSteps({ scenery, cast, friend, props, compile, far, made }, place, level, preset) {
  // The quality went down or up in this level: Pip too is made again at the next one.
  if (preset !== made) yield* pipSteps(/** @type {any} */ (preset));
  yield* scenery.steps(place, level, preset);
  yield* far(place);
  if (!level) return;
  yield* cast.pieces.ahead(level.pieces);
  yield* friend.steps(level.animal, preset);
  yield* props.steps(level, /** @type {any} */ (preset), compile);
}

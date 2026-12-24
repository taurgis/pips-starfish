/**
 * @file Work done ahead, one small step at a time: the figures, the place and the animal of a level,
 * and the shader programs that draw them, so that no tap has to wait for them.
 */

import { pipSteps } from '../pip/diver.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Place} Place */

/**
 * Make the shader programs of everything under `object`, one material a step.
 * @param {import('../../contracts.js').Engine} engine
 * @param {ReturnType<typeof import('./guard.js').createGuard>} guard
 */
export function compiler(engine, { safely }) {
  return (/** @type {any} */ object) => {
    const renderer = engine.renderer;
    if (!renderer?.compile) return [];
    const meshes = new Map();
    object.traverse((node) => {
      if (node.material && !meshes.has(node.material)) meshes.set(node.material, node);
    });
    return [...meshes.values()].map((mesh) => () => safely('compile', () => {
      // Ask for its uniforms too: that waits for the program to be linked, here and not in a frame.
      for (const material of renderer.compile(mesh, engine.camera, engine.scene)) {
        /** @type {any} */ (renderer.properties.get(material)).currentProgram?.getUniforms();
      }
    }));
  };
}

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
  /** @type {(() => void)[]|null} */
  let programs = null;
  for (let i = 0; i < PROGRAMS; i += 1) {
    yield () => {
      programs ??= rest();
      programs.shift()?.();
    };
  }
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

/**
 * @file Work done ahead, one small step at a time: the figures, the place and the animal of a level,
 * and the shader programs that draw them, so that no tap has to wait for them.
 */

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
    return [...meshes.values()].map((mesh) => () => safely('compile', () => renderer.compile(mesh, engine.camera, engine.scene)));
  };
}

/**
 * The first level: everything it needs and nothing shown (contracts.js, `Board.prepare`).
 * @param {Object} parts
 * @param {Level} level @param {Place} place @param {string} preset
 * @yields {() => unknown}
 */
export function* prepareSteps({ host, scenery, cast, friend, compile, extras }, level, place, preset) {
  yield* host.steps(preset);
  yield* scenery.steps(place, level, preset);
  yield* cast.steps(level, compile);
  yield* friend.steps(level.animal, preset);
  // Read only now: the sea may be another one by the time this step runs.
  yield () => extras().flatMap(compile).forEach((step) => step());
}

/**
 * A place or a level that is to come (contracts.js, `Board.ahead`).
 * @param {Object} parts
 * @param {Place} place @param {Level|undefined} level @param {string} preset
 * @yields {() => unknown}
 */
export function* aheadSteps({ scenery, cast, friend }, place, level, preset) {
  yield* scenery.steps(place, level, preset);
  if (!level) return;
  yield* cast.pieces.ahead(level.pieces);
  yield* friend.steps(level.animal, preset);
}

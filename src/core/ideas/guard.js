/**
 * @file The guard: a starfish in a sailor's cap who holds the piece over the porthole. She cannot be
 * moved until every other piece is gone (the lamp's stays anyway), so that hers leaves last and the
 * animal stays in until then.
 */

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').State} State */

/** Whether she still has to wait. @param {Level} level @param {State} state */
export const waits = (level, state) => state.pieces.some((pose, i) => !!pose && i !== level.guard?.piece && i !== level.lamp);

/** @type {import('../../contracts.js').RuleIdea} */
export const guard = {
  name: 'guard',
  uses: (level) => !!level.guard,
  holds: (level, state, hole) => hole === level.guard?.hole && waits(level, state),
};

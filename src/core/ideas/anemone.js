/**
 * @file The anemone: she grows round a hole and is open only while the sea is in. At ebb she closes,
 * and a starfish that is in her hole stays there until the water comes back.
 */

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').State} State */

const closed = (/** @type {Level} */ level, /** @type {State} */ state, /** @type {number} */ hole) =>
  state.sea === 'ebb' && !!level.anemones?.includes(hole);

/** @type {import('../../contracts.js').RuleIdea} */
export const anemone = {
  name: 'anemone',
  uses: (level) => !!level.anemones?.length,
  shuts: closed,
  holds: closed,
};

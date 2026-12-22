/**
 * @file The current: under water, loose wood points along it instead of up, and drifts that way when
 * it leaves. Iron does not care, unless a bubble holds it up.
 */

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').State} State */

const floats = (/** @type {Level} */ level, /** @type {State} */ state, /** @type {number} */ piece) =>
  state.sea === 'flood' && (level.pieces[piece].kind === 'wood' || state.air[piece]);

/** @type {import('../../contracts.js').RuleIdea} */
export const current = {
  name: 'current',
  uses: (level) => !!level.current,
  wants: (level, state, piece) => (floats(level, state, piece) ? (level.current === 'right' ? 0 : Math.PI) : null),
  after(level, turn) {
    const way = level.current;
    if (!way) return turn;
    const freed = turn.freed.map((gone) => (floats(level, turn.state, gone.piece) ? { ...gone, to: way } : gone));
    return { ...turn, freed };
  },
};

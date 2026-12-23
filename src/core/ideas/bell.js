/**
 * @file The ship's bell: a swinging piece has to come to rest against it before all pieces are gone.
 * It stops a piece as a starfish does. Rung once is rung.
 */

/** @type {import('../../contracts.js').RuleIdea} */
export const bell = {
  name: 'bell',
  uses: (level) => !!level.bell,
  start: () => false,
  pegs: (level) => [/** @type {import('../../contracts.js').Point} */ (level.bell)],
  after(_level, turn) {
    if (turn.state.more?.bell) return turn;
    const swing = turn.swings.find((one) => one.against === 'bell');
    if (!swing) return turn;
    const state = { ...turn.state, more: { ...turn.state.more, bell: true } };
    return { ...turn, state, events: [...turn.events, { idea: 'bell', type: 'ring', piece: swing.piece }] };
  },
  won: (_level, state) => (state.more?.bell ? null : false),
  // With no piece left there is nothing to ring it with.
  lost: (_level, state) => !state.more?.bell && state.pieces.every((pose) => !pose),
  // As long as it has not rung, the words about it are true for every dead end.
  blames: (_level, state) => !state.more?.bell,
};

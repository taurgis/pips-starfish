/**
 * @file The bubble: it holds iron up as if it were wood, under water. A tap pops it, for good.
 */

import { UP } from '../shape.js';

/** @typedef {import('../../contracts.js').State} State */

const holds = (/** @type {State} */ state, /** @type {number} */ piece) => state.sea === 'flood' && state.air[piece];

/** @type {import('../../contracts.js').RuleIdea} */
export const bubble = {
  name: 'bubble',
  uses: (level) => level.pieces.some((piece) => piece.air),
  wants: (_level, state, piece) => (holds(state, piece) ? UP : null),
  moves: (_level, state) => state.air.flatMap((air, piece) => (air && state.pieces[piece] ? [{ pop: piece }] : [])),
  act: (_level, state, move) => ('pop' in move ? { ...state, air: state.air.map((air, i) => air && i !== move.pop) } : state),
  after(_level, turn) {
    const freed = turn.freed.map((gone) => (gone.to === 'down' && holds(turn.state, gone.piece) ? { ...gone, to: /** @type {const} */ ('up') } : gone));
    const events = 'pop' in turn.move ? [...turn.events, { idea: 'bubble', type: 'pop', piece: turn.move.pop }] : turn.events;
    return { ...turn, freed, events };
  },
};

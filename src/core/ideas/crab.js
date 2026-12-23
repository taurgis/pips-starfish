/**
 * @file The hermit crab: she sits in a hole and keeps it closed, but holds no piece. After a starfish
 * has moved she walks into the hole that was just left, unless a piece lies over it once everything
 * hangs still.
 */

import { coveredBy } from '../cover.js';

/** @type {import('../../contracts.js').RuleIdea} */
export const crab = {
  name: 'crab',
  uses: (level) => level.crab !== undefined,
  start: (level) => level.crab,
  shuts: (_level, state, hole) => state.more.crab === hole,
  after(level, turn, foot) {
    if (!('to' in turn.move)) return turn;
    const { from } = turn.move;
    if (coveredBy(level, turn.state, from, foot) !== null) return turn;
    const state = { ...turn.state, more: { ...turn.state.more, crab: from } };
    return { ...turn, state, events: [...turn.events, { idea: 'crab', type: 'walk', hole: from }] };
  },
};

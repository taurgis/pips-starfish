/**
 * @file The hermit crab in the level tools: where it may sit (rule 12).
 * Package I4 adds `put`, with the rule in src/core/ideas/.
 */
import { atAnyOwnHole } from '../spots.js';
import { circle, text } from '../svg.js';

/** @type {import('./index.js').ToolIdea} */
export const crab = {
  name: 'crab',
  fields: ['crab'],
  uses: (level) => level.crab !== undefined,
  without: ({ crab: _, ...level }) => level,
  draw(level, state) {
    const at = level.holes[state.more?.crab ?? level.crab];
    return at ? circle(at[0], at[1], 0.3, 'fill="#ff9ec4" stroke="#173f45" stroke-width="0.07"') + text(at[0], at[1] - 0.1, 0.28, 'crab') : '';
  },
  placing(level) {
    if (level.crab === undefined) return [];
    const at = level.holes[level.crab];
    if (!at || level.stars.includes(level.crab)) return ['the crab needs a hole of its own'];
    return atAnyOwnHole(level, at) ? ['the crab sits in a hole of a piece'] : [];
  },
};

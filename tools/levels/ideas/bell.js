/**
 * @file The ship's bell in the level tools: where it may hang (rule 12).
 * Package I2 adds `put`, with the rule in src/core/ideas/.
 */
import { atAnyOwnHole } from '../spots.js';
import { circle, text } from '../svg.js';

/** @type {import('./index.js').ToolIdea} */
export const bell = {
  name: 'bell',
  fields: ['bell'],
  uses: (level) => !!level.bell,
  without: ({ bell: _, ...level }) => level,
  draw: (level) => circle(level.bell[0], level.bell[1], 0.3, 'fill="#ffc531" stroke="#173f45" stroke-width="0.07"')
    + text(level.bell[0], level.bell[1] - 0.1, 0.28, 'bell'),
  placing: (level) => (level.bell && atAnyOwnHole(level, level.bell) ? ['the bell hangs in a hole of a piece'] : []),
};

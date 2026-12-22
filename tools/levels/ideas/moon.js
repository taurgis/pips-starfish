/**
 * @file The moon in the level tools. In the rules it is not an idea of its own,
 * but a level plan counts it as one.
 */

import { circle, text } from '../svg.js';

/** @type {import('./index.js').ToolIdea} */
export const moon = {
  name: 'moon',
  fields: ['moon', 'sea'],
  inRules: false,
  uses: (level) => !!level.moon,
  without: ({ moon: _, ...level }) => level,
  owns: (move) => 'moon' in move,
  draw: (_level, state) => circle(3.2, 4.5, 0.45, 'fill="#ffd23e" stroke="#173f45" stroke-width="0.07"')
    + text(3.2, 3.55, 0.32, state.sea),
  put: (level, R) => ({ ...level, moon: true, ...(R() < 0.4 && { sea: 'ebb' }) }),
  faults: (level) => (level.place === 'deep' && level.moon ? ['the deep sea has no moon (design.md section 6)'] : []),
};

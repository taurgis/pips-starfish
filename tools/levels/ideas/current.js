/** @file The current in the level tools. */

import { line } from '../svg.js';

/** Three arrows the way the water goes. */
function arrows(way) {
  const d = way === 'right' ? 1 : -1;
  return [3.6, 0, -3.6].map((y) => [
    [[-1.2 * d, y], [1.2 * d, y]], [[0.8 * d, y + 0.3], [1.2 * d, y], [0.8 * d, y - 0.3]],
  ].map((points) => line(points, 'stroke="#fff" stroke-width="0.14" stroke-opacity="0.8"')).join('')).join('');
}

/** @type {import('./index.js').ToolIdea} */
export const current = {
  name: 'current',
  fields: ['current'],
  uses: (level) => !!level.current,
  draw: (level) => arrows(level.current),
  without: ({ current: _, ...level }) => level,
  put: (level, R) => ({ ...level, current: R() < 0.5 ? 'left' : 'right' }),
  faults: (level) => (level.current && !['left', 'right'].includes(level.current) ? ['`current` is left or right'] : []),
};

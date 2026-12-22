/**
 * @file The lamp in the level tools: it has to be seen (rule 12). Package I3
 * adds `put`, with the rule in src/core/ideas/, and corrects these sizes to the
 * lamp that the board draws.
 */

import { middle, where } from '../../../src/core/shape.js';
import { circle, text } from '../svg.js';

/** As in the sketch: the lamp dangles this far under the middle between two
 *  holes, and a starfish nearer than `CLEAR` to it hides it. */
const HANGS = 0.6;
const CLEAR = 0.5;

/** A spot on the piece from which the lamp is in view. */
function seen(level, piece) {
  const stars = level.stars.map((hole) => level.holes[hole]);
  return piece.holes.some((a, i) => piece.holes.slice(i + 1).some((b) => {
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 1.5) return false;
    const x = (a[0] + b[0]) / 2;
    const y = (a[1] + b[1]) / 2 - HANGS;
    return stars.every((s) => Math.hypot(s[0] - x, s[1] - y) >= CLEAR);
  }));
}

/** @type {import('./index.js').ToolIdea} */
export const lamp = {
  name: 'lamp',
  fields: ['lamp'],
  uses: (level) => level.lamp !== undefined,
  without: ({ lamp: _, ...level }) => level,
  draw(level, state) {
    const piece = level.pieces[level.lamp];
    const pose = piece && state.pieces[level.lamp];
    if (!pose) return '';
    const [x, y] = where(piece, pose, middle(piece));
    return circle(x, y - HANGS, 0.26, 'fill="#fff06a" stroke="#173f45" stroke-width="0.07"') + text(x, y - HANGS - 0.1, 0.28, 'L');
  },
  placing(level) {
    if (level.lamp === undefined) return [];
    const piece = level.pieces[level.lamp];
    if (!piece) return ['`lamp` names a piece'];
    return seen(level, piece) ? [] : ['the lamp has no place between two holes where no starfish hides it'];
  },
};

/** @file The lamp in the level tools: it has to be seen (rule 12). */

import { start } from '../../../src/core/rules.js';
import { lampAt, lampSpot } from '../../../src/core/ideas/lamp.js';
import { circle, text } from '../svg.js';

/** A starfish nearer than this to the lamp hides it at the start: her arms reach half a hole. */
const CLEAR = 0.55;

/** Where the lamp is in a position, or null when its piece is gone. */
function at(level, state) {
  const piece = level.pieces[level.lamp];
  const pose = piece && state.pieces[level.lamp];
  return pose ? lampAt(piece, pose, lampSpot(level)) : null;
}

/** It is in view when the level opens. */
function seen(level) {
  const state = start(level);
  const spot = at(level, state);
  return !!spot && state.stars.every((hole) => Math.hypot(level.holes[hole][0] - spot[0], level.holes[hole][1] - spot[1]) >= CLEAR);
}

const without = ({ lamp: _, ...level }) => level;

/** @type {import('./index.js').ToolIdea} */
export const lamp = {
  name: 'lamp',
  fields: ['lamp'],
  uses: (level) => level.lamp !== undefined,
  without,
  draw(level, state) {
    const spot = at(level, state);
    if (!spot) return '';
    const [x, y] = spot;
    return circle(x, y, 0.22, 'fill="#fff06a" stroke="#173f45" stroke-width="0.07"') + text(x, y - 0.1, 0.28, 'L');
  },
  put(level, R) {
    const first = Math.floor(R() * level.pieces.length);
    for (let k = 0; k < level.pieces.length; k += 1) {
      const made = { ...level, lamp: (first + k) % level.pieces.length };
      if (seen(made)) return made;
    }
    return null;
  },
  placing(level) {
    if (level.lamp === undefined) return [];
    if (!level.pieces[level.lamp]) return ['`lamp` names a piece'];
    return seen(level) ? [] : ['the lamp has no place between two holes where no starfish hides it'];
  },
  /** A dead end that it causes: its piece is gone. */
  causes: (level) => (state) => (state.pieces[level.lamp] ? null : 'lamp'),
};

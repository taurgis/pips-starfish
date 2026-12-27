/**
 * @file How the surroundings of a place step back behind the wreck (`engine.setPlace`):
 * towards a paler colour of its sea by day, towards night where the place is dark.
 * The wall with its holes, the pieces, the starfish and Pip stay as they are.
 */

import { Color } from 'three';
import { FLOOR, PIP_SPOT, WALL } from './anchors.js';

/** Towards this by night; by day towards white. */
const NIGHT = '#141a3a';
/** Half the width of the widest wall, and how high Pip reaches over the sand beside it. */
const WALL_HALF = 2.7;
const PIP_HIGH = 1.3;

/** The corners of what stays clear: the wall up to its rail, and Pip on the sand left of it. */
const AROUND = [
  [-WALL_HALF, FLOOR, WALL.z], [WALL_HALF, FLOOR, WALL.z],
  [-WALL_HALF, WALL.top + 0.3, WALL.z], [WALL_HALF, WALL.top + 0.3, WALL.z],
  [PIP_SPOT[0] - 0.6, FLOOR, PIP_SPOT[2]], [PIP_SPOT[0] - 0.6, FLOOR + PIP_HIGH, PIP_SPOT[2]],
];

/**
 * The place of a level. The wall is darker than what hangs on it, so the line round a
 * figure gets its light edge, wide and close behind for pieces that overlap.
 *
 * @param {import('../../contracts.js').Place} place
 */
export function placeOf(place) {
  const floor = /** @type {const} */ ('dark');
  const line = { edge: 0.08, back: 0.02 };
  if (!place.mist) return { floor, line };
  const { lift, strength, grey } = place.mist;
  const color = `#${new Color(place.sea.shallow).lerp(new Color(lift < 0 ? NIGHT : '#ffffff'), Math.abs(lift)).getHexString()}`;
  return { floor, line, mist: { color, strength, grey, around: AROUND } };
}

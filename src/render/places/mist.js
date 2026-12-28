/**
 * @file How the surroundings of a place step back behind the wreck (`engine.setPlace`):
 * towards a paler colour of its sea by day, towards night where the place is dark.
 * The wall with its holes, the pieces, the starfish, Pip and the sand stay as they are.
 */

import { Color } from 'three';
import { FLOOR, PIP_SPOT, WALL } from './anchors.js';

/** Towards this by night; by day towards white. */
const NIGHT = '#141a3a';
/** What "Extra clear" widens every edge by (pips-engine, `look/place.js`). */
const EXTRA_EDGE = 1.7;
/**
 * How much wider the light edge is in "Extra clear". More than a quarter cuts these figures
 * up, for the starfish lie on their pieces. Battery saver's edge is wide already and stays.
 */
const CLEAR_EDGE = { usual: 1.26, saver: 1 };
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
 * figure gets its light edge, close behind it: further back the wall would cut it to
 * pieces. It is thin, because a wide one draws the eye away from the figures in grey;
 * Battery saver has no shadows to part pieces that overlap, and gets a wide one.
 *
 * @param {import('../../contracts.js').Place} place
 * In "Extra clear" the surroundings fade into the sea itself and not towards white: with
 * the engine's stronger mist, pale plants would draw the eye more than the pieces do.
 *
 * @param {import('../../contracts.js').QualityPreset} preset
 * @param {boolean} [clear] "Extra clear" is on
 */
export function placeOf(place, preset, clear = false) {
  const floor = /** @type {const} */ ('dark');
  const saver = preset === 'saver';
  const edge = saver ? 0.1 : 0.035;
  const wider = CLEAR_EDGE[saver ? 'saver' : 'usual'] / EXTRA_EDGE;
  const line = { edge: clear ? edge * wider : edge, back: 0.02 };
  if (!place.mist) return { floor, line };
  const { lift, strength, grey } = place.mist;
  const color = `#${new Color(place.sea.shallow).lerp(new Color(lift < 0 ? NIGHT : '#ffffff'), Math.abs(lift)).getHexString()}`;
  const sea = `#${new Color(place.sea.shallow).lerp(new Color(place.sea.deep), 0.5).getHexString()}`;
  return { floor, line, mist: { color, strength, grey, around: AROUND }, extraMist: { color: sea } };
}

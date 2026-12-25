/**
 * @file The ship's bell in the level tools: where the finder hangs it, where it may hang (rule 12),
 * and the dead ends that it causes.
 */
import { FOOT, HALF, atStart, distance } from '../../../src/core/shape.js';
import { studyOf } from '../graph.js';
import { BOARD } from '../limits.js';
import { pick } from '../rng.js';
import { atAnyOwnHole } from '../spots.js';
import { circle, text } from '../svg.js';

/** @typedef {import('../../../src/contracts.js').Level} Level */
/** @typedef {import('../../../src/contracts.js').Point} Point */

/** From the middle of a hole: nearer, a starfish would lie over the bell. */
const CLEAR = 0.8;
/** And this far from the brass of the porthole, beside it and not on it. */
const CLEAR_OF_BRASS = 0.3;
/** How far out on the wall it may hang. */
const WALL = Object.freeze({ x: 2.3, y: 2.75 });

const without = ({ bell: _, ...level }) => level;
const near = (/** @type {Point} */ a, /** @type {Point} */ b, /** @type {number} */ d) => Math.hypot(a[0] - b[0], a[1] - b[1]) < d - 1e-6;

/** What keeps a child from seeing the bell hang there when the level opens. */
function hidden(/** @type {Level} */ level, /** @type {Point} */ at) {
  if (level.pieces.some((piece) => distance(at, piece, atStart(piece)) < FOOT + 0.01)) return 'a piece lies over or against the bell at the start';
  if (level.holes.some((hole) => near(hole, at, CLEAR))) return 'the bell hangs too near a hole';
  const [x, y, r] = level.window ?? [0, 0, -1];
  if (r > 0 && near([x, y], at, r * BOARD.porthole + CLEAR_OF_BRASS)) return 'the bell hangs on the porthole';
  if (Math.abs(at[0]) > WALL.x || Math.abs(at[1]) > WALL.y) return 'the bell hangs off the wall';
  return '';
}

/**
 * A place that a swinging piece passes: a point of a piece, carried round one of its holes and then a
 * little to the side of it, where the piece would come to rest.
 * @param {Level} level @param {() => number} R @returns {Point}
 */
function reached(level, R) {
  const piece = pick(level.pieces, R);
  const [cx, cy] = pick(piece.holes, R);
  const [px, py] = pick(piece.holes, R);
  const far = Math.hypot(px - cx, py - cy) || 1;
  const way = Math.atan2(py - cy, px - cx) + pick([1, -1], R) * (Math.PI * (0.3 + 0.7 * R()));
  const side = pick([1, -1], R) * (HALF + FOOT);
  const quarter = (/** @type {number} */ v) => Math.round(v * 4) / 4;
  return [
    quarter(cx + Math.cos(way) * far - Math.sin(way) * side),
    quarter(cy + Math.sin(way) * far + Math.cos(way) * side),
  ];
}

/** @type {import('./index.js').ToolIdea} */
export const bell = {
  name: 'bell',
  fields: ['bell'],
  uses: (level) => !!level.bell,
  without,
  put(level, R) {
    for (let tries = 0; tries < 30; tries += 1) {
      const at = reached(level, R);
      if (!hidden(level, at) && !atAnyOwnHole(level, at)) return { ...level, bell: at };
    }
    return null;
  },
  draw: (level) => circle(level.bell[0], level.bell[1], 0.3, 'fill="#ffc531" stroke="#173f45" stroke-width="0.07"')
    + text(level.bell[0], level.bell[1] - 0.1, 0.28, 'bell'),
  placing(level) {
    if (!level.bell) return [];
    if (atAnyOwnHole(level, level.bell)) return ['the bell hangs in a hole of a piece'];
    const why = hidden(level, level.bell);
    return why ? [why] : [];
  },
  /** A dead end that it causes: were it not asked for, there would be a way. */
  causes(level) {
    const unasked = studyOf(without(level));
    return (state) => (!state.more?.bell && unasked.plan(state) ? 'bell' : null);
  },
};

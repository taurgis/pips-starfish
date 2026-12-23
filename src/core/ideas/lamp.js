/**
 * @file The lamp: the piece that it hangs from has to stay. The level is won when all others are
 * gone, and lost when it leaves. Also where it hangs, for the board and the level tools.
 */

import { outline, toPath, where } from '../shape.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Point} Point */
/** @typedef {import('../../contracts.js').Pose} Pose */
/** The two own holes of its piece between which the lamp hangs, as the piece hangs at the start. */
/** @typedef {[Point, Point]} LampSpot */

/** How far the lamp hangs under the middle between its holes, when they lie level. On an upright
 *  piece it hangs on the plank itself, between the holes, so that it hides neither. */
export const HANG = 0.6;

/**
 * Where the lamp is, in the world.
 * @param {Level['pieces'][number]} piece @param {Pose} pose @param {LampSpot} spot
 * @param {number} [scale] of a piece that is leaving
 * @returns {Point}
 */
export function lampAt(piece, pose, spot, scale = 1) {
  const [a, b] = spot.map((hole) => {
    const at = where(piece, pose, hole);
    return [pose[1] + (at[0] - pose[1]) * scale, pose[2] + (at[1] - pose[2]) * scale];
  });
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const level = long ? Math.abs(b[0] - a[0]) / long : 1;
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - HANG * scale * level];
}

/**
 * The place for the lamp of a level: between two holes that lie near each other on the body, the
 * one that is farthest from the starfish at the start and nearest the middle of the piece.
 * @param {Level} level @returns {LampSpot}
 */
export function lampSpot(level) {
  const piece = level.pieces[level.lamp ?? 0];
  const { line } = outline(piece);
  const stars = level.stars.map((hole) => level.holes[hole]);
  const centre = [0, 1].map((n) => piece.holes.reduce((sum, hole) => sum + hole[n], 0) / piece.holes.length);
  const pose = /** @type {Pose} */ ([0, ...piece.holes[0]]);
  /** @type {LampSpot} */
  let best = [piece.holes[0], piece.holes[piece.holes.length - 1]];
  let most = -Infinity;
  piece.holes.forEach((a, i) => {
    for (const b of piece.holes.slice(i + 1)) {
      const mid = /** @type {Point} */ ([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
      // Not across the corner of a hook, where there is no plank to hang from.
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 1.5 || (line.length > 1 && toPath(mid, line) > 0.05)) continue;
      const [x, y] = lampAt(piece, pose, [a, b]);
      const room = Math.min(1.2, ...stars.map((star) => Math.hypot(star[0] - x, star[1] - y)));
      const score = room - 0.2 * Math.hypot(mid[0] - centre[0], mid[1] - centre[1]);
      if (score > most) [most, best] = [score, [a, b]];
    }
  });
  return best;
}

/** @type {import('../../contracts.js').RuleIdea} */
export const lamp = {
  name: 'lamp',
  uses: (level) => level.lamp !== undefined,
  won: (level, state) => state.pieces.every((pose, i) => !!pose === (i === level.lamp)),
  lost: (level, state) => !state.pieces[level.lamp ?? 0],
};

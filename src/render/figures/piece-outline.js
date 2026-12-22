/**
 * @file The outline of a piece in the plane, from the rules' own numbers: a line through points
 * with the same width to each side and round ends, or a disc.
 */

import { HALF } from '../../core/shape.js';

/** @typedef {import('../../contracts.js').Piece} Piece */
/** @typedef {import('../../contracts.js').Point} Point */

/** The radius of the holes in a piece. */
export const HOLE = 0.17;

/**
 * The body and the holes of a piece, from its first hole as it hangs at the start: the origin of
 * its figure, as of its `Pose`.
 * @param {Piece} piece @returns {{ line: Point[], r: number, holes: Point[] }}
 */
export function localShape(piece) {
  const [ox, oy] = piece.holes[0];
  const from = (/** @type {Point} */ [x, y]) => /** @type {Point} */ ([x - ox, y - oy]);
  const line = piece.body?.line ?? [piece.holes[0], piece.holes[piece.holes.length - 1]];
  return { line: line.map(from), r: piece.body?.r ?? HALF, holes: piece.holes.map(from) };
}

/** Points of a circle from `start`, turning `sweep` against the clock, ends included. */
function arc([x, y], radius, start, sweep, count) {
  return Array.from({ length: count + 1 }, (_, i) => {
    const a = start + (sweep * i) / count;
    return /** @type {Point} */ ([x + Math.cos(a) * radius, y + Math.sin(a) * radius]);
  });
}

/** One side of the line, on the right hand of who walks it, and the round end. */
function side(line, r, round, out) {
  const ways = line.slice(1).map(([x, y], i) => {
    const long = Math.hypot(x - line[i][0], y - line[i][1]) || 1;
    return [(x - line[i][0]) / long, (y - line[i][1]) / long];
  });
  for (let i = 1; i < line.length - 1; i++) {
    const [ax, ay] = ways[i - 1];
    const [bx, by] = ways[i];
    const cross = ax * by - ay * bx;
    const [x, y] = line[i];
    if (cross > 0.01) {
      // The outer side of a bend goes round.
      const turn = Math.atan2(cross, ax * bx + ay * by);
      out.push(...arc([x, y], r, Math.atan2(-ax, ay), turn, Math.max(1, Math.round((turn / Math.PI) * round))));
    } else {
      // The inner side comes to one point.
      const k = r / (1 + ay * by + ax * bx);
      out.push([x + (ay + by) * k, y - (ax + bx) * k]);
    }
  }
  const [wx, wy] = ways[ways.length - 1];
  const end = line[line.length - 1];
  out.push(...arc(end, r, Math.atan2(-wx, wy), Math.PI, round));
}

/**
 * Against the clock. `round`: points of a half circle.
 * @param {Point[]} line @param {number} r @param {number} round @returns {Point[]}
 */
export function outlineOf(line, r, round) {
  if (line.length === 1) return arc(line[0], r, 0, Math.PI * 2, round * 3).slice(0, -1);
  /** @type {Point[]} */
  const out = [];
  side(line, r, round, out);
  side([...line].reverse(), r, round, out);
  return out;
}

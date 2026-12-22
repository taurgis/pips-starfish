/**
 * @file The geometry of holes and pieces (docs/design.md section 3). World units, angles in radians
 * against the clock. No rules here: who holds what and what swings is in rules.js.
 */

/** @typedef {import('../contracts.js').Piece} Piece */
/** @typedef {import('../contracts.js').Point} Point */
/** @typedef {import('../contracts.js').Pose} Pose */

/** Half the width of a piece. */
export const HALF = 0.34;
/** How thick the foot of a starfish is. */
export const FOOT = 0.2;
/** Two places this close are the same place: a starfish is in that hole of a piece. */
const EXACT = 0.09;
export const UP = Math.PI / 2;
export const DOWN = -Math.PI / 2;

/** An angle between -PI and PI. */
export function wrap(/** @type {number} */ angle) {
  const a = (angle + Math.PI) % (2 * Math.PI);
  return a < 0 ? a + Math.PI : a - Math.PI;
}

/** @param {Point} a @param {Point} b */
export const samePlace = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < EXACT;

/** How far a point lies from the line from a to b. @param {Point} p @param {Point} a @param {Point} b */
function toLine(p, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const long = dx * dx + dy * dy;
  const t = long ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / long)) : 0;
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}

/**
 * Where a point of the piece is now. The point is given as the piece hangs at the start.
 * @param {Piece} piece @param {Pose} pose @param {Point} point @returns {Point}
 */
export function where(piece, pose, point) {
  const c = Math.cos(pose[0]);
  const s = Math.sin(pose[0]);
  const x = point[0] - piece.holes[0][0];
  const y = point[1] - piece.holes[0][1];
  return [x * c - y * s + pose[1], x * s + y * c + pose[2]];
}

/** The pose of a piece that has not moved yet. @param {Piece} piece @returns {Pose} */
export const atStart = (piece) => [0, piece.holes[0][0], piece.holes[0][1]];

/**
 * The body: a line through these points, `r` to each side, as the piece hangs at the start. A line of
 * one point is a disc.
 * @param {Piece} piece @returns {{ line: Point[], r: number }}
 */
export const outline = (piece) => ({
  line: piece.body?.line ?? [piece.holes[0], piece.holes[piece.holes.length - 1]],
  r: piece.body?.r ?? HALF,
});

/** How far a point lies from a line through points. @param {Point} p @param {Point[]} line */
export function toPath(p, line) {
  if (line.length === 1) return toLine(p, line[0], line[0]);
  let least = Infinity;
  for (let i = 1; i < line.length; i += 1) least = Math.min(least, toLine(p, line[i - 1], line[i]));
  return least;
}

/** How far a point lies from the edge of the piece, less than 0 inside it. @param {Point} point @param {Piece} piece @param {Pose} pose */
export function distance(point, piece, pose) {
  const { line, r } = outline(piece);
  return toPath(point, line.map((p) => where(piece, pose, p))) - r;
}

/** The middle of the body: what hangs under or floats over the starfish. @param {Piece} piece @returns {Point} */
export function middle(piece) {
  const { line } = outline(piece);
  if (line.length === 1) return line[0];
  let total = 0;
  let x = 0;
  let y = 0;
  for (let i = 1; i < line.length; i += 1) {
    const a = line[i - 1];
    const b = line[i];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    total += long;
    x += long * (a[0] + b[0]) / 2;
    y += long * (a[1] + b[1]) / 2;
  }
  return [x / total, y / total];
}

/**
 * The way a piece points from a starfish: the angle from her to its middle, 0 when she is at its
 * middle. `wants` of an idea answers in the same measure.
 * @param {Piece} piece @param {Pose} pose @param {Point} about
 */
export function heading(piece, pose, about) {
  const c = where(piece, pose, middle(piece));
  return Math.atan2(c[1] - about[1], c[0] - about[0]);
}

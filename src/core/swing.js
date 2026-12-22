/**
 * @file One piece turns about one starfish until it points the way it wants, or rests against
 * something in its path.
 */

import { heading, outline, toPath, where, wrap } from './shape.js';

/** @typedef {import('../contracts.js').Piece} Piece */
/** @typedef {import('../contracts.js').Point} Point */
/** @typedef {import('../contracts.js').Pose} Pose */
/** Something a piece can rest against: a starfish in `hole`, or a thing of an idea. */
/** @typedef {{ at: Point, hole: number | null, idea: string | null }} Peg */
/** `by`: how far it turned. `peg`: what it rests against now, or null. */
/** @typedef {{ pose: Pose, by: number, peg: Peg | null }} Swung */

/** The step in which the path is searched, then halved until the touch is exact. */
const STEP = 0.03;
const HALVINGS = 18;

/** @param {Pose} pose @param {Point} about @param {number} by @returns {Pose} */
function turned(pose, about, by) {
  const c = Math.cos(by);
  const s = Math.sin(by);
  const x = pose[1] - about[0];
  const y = pose[2] - about[1];
  return [pose[0] + by, x * c - y * s + about[0], x * s + y * c + about[1]];
}

/**
 * @param {Piece} piece @param {Pose} pose @param {Point} about the starfish that holds it
 * @param {number} want where it wants to point, in the measure of `heading`
 * @param {Peg[]} pegs everything else it can rest against
 * @param {number} foot how thick a peg is
 * @returns {Swung}
 */
export function swing(piece, pose, about, want, pegs, foot) {
  let left = wrap(want - heading(piece, pose, about));
  if (Math.abs(left) < 1e-3) return { pose, by: 0, peg: null };
  // Exactly upside down: always against the clock.
  if (Math.abs(Math.abs(left) - Math.PI) < 1e-3) left = Math.PI;

  const { line, r } = outline(piece);
  const from = (/** @type {Point} */ p) => Math.hypot(p[0] - about[0], p[1] - about[1]);
  const far = Math.max(...line.map((p) => from(where(piece, pose, p)))) + r + foot;
  const near = pegs.filter((peg) => from(peg.at) < far);
  /** The room between each peg and the piece, when it has turned by `by`. */
  const room = (/** @type {number} */ by) => {
    const at = turned(pose, about, by);
    const now = line.map((p) => where(piece, at, p));
    return near.map((peg) => toPath(peg.at, now) - r);
  };

  const way = Math.sign(left);
  const total = Math.abs(left);
  let done = 0;
  let was = room(0);
  /** The first peg that is touched and still being approached, or -1. */
  const touched = (/** @type {number[]} */ now) => now.findIndex((x, k) => x < foot - 1e-4 && x < was[k] - 1e-6);
  while (done < total) {
    const step = Math.min(STEP, total - done);
    const now = room(way * (done + step));
    let hit = touched(now);
    if (hit >= 0) {
      let low = 0;
      let high = step;
      for (let n = 0; n < HALVINGS; n += 1) {
        const half = (low + high) / 2;
        const k = touched(room(way * (done + half)));
        if (k >= 0) {
          high = half;
          hit = k;
        } else low = half;
      }
      const by = way * (done + low);
      return { pose: turned(pose, about, by), by, peg: near[hit] };
    }
    done += step;
    was = now;
  }
  return { pose: turned(pose, about, left), by: left, peg: null };
}

/**
 * @file Hooks and wheels in the level tools. They are pieces with a body of their own and need no
 * rule of their own: the rules read the body. `find` swaps one drawn bar for a hook or a wheel.
 */
import { toPath } from '../../../src/core/shape.js';
import { onBoard } from '../boards.js';
import { pick } from '../rng.js';

/** @typedef {import('../../../src/contracts.js').Piece} Piece */
/** @typedef {import('../../../src/contracts.js').Point} Point */

/** The radius of a wheel: its holes one unit out, and the width of a piece around them. */
const WHEEL_R = 1.34;

const plain = ({ body: _, ...piece }) => piece;

/** An iron hook: an arm each way from a corner, from one end over the corner to the other. */
function hookPiece(/** @type {() => number} */ R) {
  const corner = /** @type {Point} */ ([pick([-2, -1, 0, 1, 2], R), pick([-2, -1, 0, 1, 2], R)]);
  const across = pick([-1, 1], R);
  const up = pick([-1, 1], R);
  const long = pick([1, 2, 2], R);
  const high = pick([1, 2, 2], R);
  const holes = [];
  for (let k = long; k > 0; k -= 1) holes.push([corner[0] + across * k, corner[1]]);
  holes.push([...corner]);
  for (let k = 1; k <= high; k += 1) holes.push([corner[0], corner[1] + up * k]);
  const line = [holes[0], corner, holes[holes.length - 1]].map((h) => /** @type {Point} */ ([...h]));
  return { kind: /** @type {const} */ ('iron'), holes: /** @type {Point[]} */ (holes), body: { line } };
}

/** A wooden steering wheel: a hole in the middle and four around it. */
function wheelPiece(/** @type {() => number} */ R) {
  const [x, y] = [pick([-1, 0, 1], R), pick([-1, 0, 1], R)];
  const holes = /** @type {Point[]} */ ([[x, y], [x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]);
  return { kind: /** @type {const} */ ('wood'), holes, body: { line: [/** @type {Point} */ ([x, y])], r: WHEEL_R } };
}

/** Faults of one piece with a body of its own. */
function faultsOf(/** @type {Piece} */ piece) {
  const { line } = /** @type {NonNullable<Piece['body']>} */ (piece.body);
  if (line.length !== 1 && line.length !== 3) return ['a body of its own is a hook (three points) or a wheel (one)'];
  return line.length === 3 && piece.holes.some((hole) => toPath(hole, line) > 0.01)
    ? ['a hook has its holes on its two arms'] : [];
}

/** @type {import('./index.js').ToolIdea} */
export const hook = {
  name: 'hook',
  inRules: false,
  uses: (level) => level.pieces.some((piece) => piece.body),
  without: (level) => ({ ...level, pieces: level.pieces.map(plain) }),
  shape(pieces, R) {
    if (pieces.some((piece) => piece.body)) return pieces;
    const odd = R() < 0.65 ? hookPiece(R) : wheelPiece(R);
    if (!odd.holes.every(onBoard)) return null;
    const at = Math.floor(R() * pieces.length);
    return pieces.map((piece, i) => (i === at ? odd : piece));
  },
  // The board has its piece already, from `shape`.
  put: (level) => level,
  faults: (level) => level.pieces.filter((piece) => piece.body).flatMap(faultsOf),
};

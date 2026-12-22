/** @file Loose pieces from nothing, for `find`: bars on a grid of five by six. */
import { BOARD } from './limits.js';
import { pick } from './rng.js';

/** @typedef {import('../../src/contracts.js').Piece} Piece */
/** @typedef {import('../../src/contracts.js').Point} Point */

/** @type {Point[]} holes one unit apart, over the whole board */
export const GRID = [];
for (let y = -BOARD.y; y <= BOARD.y; y += 1) for (let x = -BOARD.x; x <= BOARD.x; x += 1) GRID.push([x, y]);

export const onBoard = (/** @type {Point} */ [x, y]) => Math.abs(x) <= BOARD.x && Math.abs(y) <= BOARD.y;

/** Flat and upright twice as often as slanted. */
const WAYS = [[1, 0], [0, 1], [1, 0], [0, 1], [1, 1], [1, -1]];
/** How many holes: shorter when slanted. */
const LONG = [2, 3, 3, 4];
const SLANTED = [2, 3];

const sameSpot = (/** @type {Point} */ a, /** @type {Point} */ b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.75;
const shared = (/** @type {Piece} */ a, /** @type {Piece} */ b) => a.holes.filter((h) => b.holes.some((k) => sameSpot(h, k))).length;

/** One bar with every hole on the grid, or null. @returns {Piece | null} */
function bar(/** @type {() => number} */ R) {
  const a = pick(GRID, R);
  const way = pick(WAYS, R);
  const n = pick(way[0] && way[1] ? SLANTED : LONG, R);
  const holes = Array.from({ length: n }, (_, k) => /** @type {Point} */ ([a[0] + way[0] * k, a[1] + way[1] * k]));
  if (!holes.every(onBoard)) return null;
  if (R() < 0.5) holes.reverse();
  return { kind: R() < 0.55 ? 'wood' : 'iron', holes };
}

/**
 * `n` pieces that lie on each other somewhere and spread over the board.
 * @returns {Piece[] | null}
 */
export function drawPieces(/** @type {number} */ n, /** @type {() => number} */ R) {
  /** @type {Piece[]} */
  const pieces = [];
  for (let tries = 0; pieces.length < n && tries < 100; tries += 1) {
    const next = bar(R);
    if (next && !pieces.some((other) => shared(other, next) > 1)) pieces.push(next);
  }
  if (pieces.length < n) return null;
  if (n === 1) return pieces;
  let crossings = 0;
  pieces.forEach((piece, i) => {
    for (const other of pieces.slice(0, i)) if (shared(piece, other)) crossings += 1;
  });
  if (crossings < (n > 2 ? 1 : 0) || crossings > n - 1) return null;
  const all = pieces.flatMap((piece) => piece.holes);
  const span = (/** @type {0|1} */ k) => Math.max(...all.map((h) => h[k])) - Math.min(...all.map((h) => h[k]));
  return span(0) >= (n > 2 ? 3 : 2) && span(1) >= 2 ? pieces : null;
}

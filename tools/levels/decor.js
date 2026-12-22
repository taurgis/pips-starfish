/** @file What a level gets that no rule reads: the porthole and the animal behind it. */
import { atStart, distance } from '../../src/core/shape.js';
import { ANIMALS } from '../../src/shared/animals.js';
import { placeOf } from '../../src/shared/campaign.js';
import { BOARD } from './limits.js';

/** @typedef {import('../../src/contracts.js').Piece} Piece */
/** @typedef {import('../../src/contracts.js').Point} Point */

/**
 * A porthole that no hole lies on, as little behind a piece and as near the
 * middle as it can. Without room, a small one in the middle: the check says so.
 * @param {Point[]} holes @param {Piece[]} pieces @returns {[number, number, number]}
 */
export function windowFor(holes, pieces) {
  for (const radius of [1, 0.8]) {
    const ring = radius * BOARD.porthole + BOARD.ring;
    let best = null;
    let most = -Infinity;
    for (let y = -2; y <= 2; y += 0.5) {
      for (let x = -1.5; x <= 1.5; x += 0.5) {
        if (holes.some((h) => Math.hypot(h[0] - x, h[1] - y) < ring)) continue;
        const room = Math.min(1, ...pieces.map((piece) => distance([x, y], piece, atStart(piece))));
        const score = room - 0.1 * Math.hypot(x, y);
        if (score > most) {
          most = score;
          best = [x, y, radius];
        }
      }
    }
    if (best) return /** @type {[number, number, number]} */ (best);
  }
  return [0, 0, 0.8];
}

/** An animal of the place of a level; another one for another `turn`. */
export function animalFor(/** @type {number} */ id, turn = id) {
  const here = ANIMALS.filter((animal) => animal.place === placeOf(id));
  return here[turn % here.length].name;
}

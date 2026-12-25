/** @file A run of numbered boards for one place: which of them pass every rule on their own. */
import { partOf } from '../../src/shared/campaign.js';
import { analyse } from './analyse.js';
import { drawPieces } from './boards.js';
import { dress, kindsFor } from './dress.js';
import { withGuard } from './guards.js';
import { rng } from './rng.js';
import { rangeOf } from './roles.js';

/**
 * What a search asks for. `drawing`: pieces drawn by hand (`around`); without
 * it the pieces are drawn by chance (`find`).
 * @typedef {{ id: number, role: import('../../src/contracts.js').Role, ideas: string[], seed: number,
 *   drawing?: { pieces: import('../../src/contracts.js').Piece[], window?: [number, number, number],
 *   animal?: string, holes?: [number, number][] } }} Ask
 */

/** Board number `index` of this search: the same number gives the same board. */
function tryBoard(/** @type {Ask} */ ask, /** @type {number} */ index) {
  const R = rng((ask.seed * 1000003 + ask.id) * 65599 + index);
  const { drawing, id, role, ideas } = ask;
  let pieces = drawing ? kindsFor(drawing.pieces, R) : null;
  if (!pieces) {
    const [few, many] = rangeOf(role, partOf(id)).pieces;
    pieces = drawPieces(few + Math.floor(R() * (many - few + 1)), R);
  }
  if (!pieces) return null;
  const level = dress(pieces, { id, role, ideas, turn: id + index, window: drawing?.window, animal: drawing?.animal, free: drawing?.holes }, R);
  if (!level) return null;
  // first the puzzle, then someone to keep the animal in until it is solved
  const result = analyse(level, { quick: true, fill: true, open: true });
  if (result.failures.length || !result.seen || !result.facts) return null;
  const guarded = withGuard(level);
  return guarded && { index, level: guarded.level, facts: guarded.result.facts, seen: guarded.result.seen };
}

/** The boards from `from` up to `to` that pass. */
export function searchBoards(/** @type {{ ask: Ask, from: number, to: number }} */ { ask, from, to }) {
  const found = [];
  for (let index = from; index < to; index += 1) {
    const good = tryBoard(ask, index);
    if (good) found.push(good);
  }
  return found;
}

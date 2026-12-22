/**
 * @file From loose pieces to a level: where the starfish sit, which hole is
 * free, and what the ideas add.
 */
import { FOOT, atStart, distance, samePlace } from '../../src/core/shape.js';
import { partOf, placeOf } from '../../src/shared/campaign.js';
import { GRID, onBoard } from './boards.js';
import { animalFor, windowFor } from './decor.js';
import { TOOL_IDEAS } from './ideas/index.js';
import { BOARD } from './limits.js';
import { pick, shuffled } from './rng.js';
import { rangeOf } from './roles.js';

/** @typedef {import('../../src/contracts.js').Level} Level */
/** @typedef {import('../../src/contracts.js').Piece} Piece */
/** @typedef {import('../../src/contracts.js').Point} Point */

const apart = (/** @type {Point} */ a, /** @type {Point[]} */ list) => list.every((b) => Math.hypot(a[0] - b[0], a[1] - b[1]) >= BOARD.apart - 1e-6);

/** Two starfish for every piece, mostly; a shared hole counts for both. */
function starSpots(/** @type {Piece[]} */ pieces, /** @type {() => number} */ R) {
  /** @type {Point[]} */
  const used = [];
  for (const piece of pieces) {
    const inside = piece.holes.filter(onBoard);
    const have = inside.filter((h) => used.some((u) => samePlace(u, h))).length;
    const want = R() < 0.1 ? 1 : 2;
    const free = shuffled(inside.filter((h) => apart(h, used)), R);
    for (const spot of free.slice(0, Math.max(0, want - have))) if (apart(spot, used)) used.push(spot);
    if (!inside.some((h) => used.some((u) => samePlace(u, h)))) return null;
  }
  // a starfish may not stick through a piece that has no hole there
  const through = used.some((q) => pieces.some((piece) => !piece.holes.some((h) => samePlace(h, q))
    && distance(q, piece, atStart(piece)) < FOOT - 0.005));
  return through || used.length > BOARD.stars ? null : used;
}

/** One free hole, now and then two: on a piece or beside all of them. */
function freeSpots(/** @type {Piece[]} */ pieces, /** @type {Point[]} */ stars, /** @type {Point[]} */ fixed, R) {
  const out = fixed.slice();
  const wanted = Math.max(out.length, R() < 0.85 ? 1 : 2);
  for (const spot of shuffled([...GRID, ...pieces.flatMap((piece) => piece.holes)], R)) {
    if (out.length >= wanted) break;
    if (onBoard(spot) && apart(spot, [...stars, ...out])) out.push(spot);
  }
  return out.length >= wanted ? out : null;
}

/**
 * @param {Piece[]} pieces
 * @param {{ id: number, role: import('../../src/contracts.js').Role, ideas: string[], turn: number,
 *   window?: [number, number, number], animal?: string, free?: Point[] }} ask `turn`: which
 *   animal of the place
 * @param {() => number} R
 * @returns {Level | null} a level without a plan, or null when it does not work out
 */
export function dress(pieces, ask, R) {
  const ideas = TOOL_IDEAS.filter((idea) => ask.ideas.includes(idea.name));
  let list = pieces;
  for (const idea of ideas) {
    if (!idea.shape) continue;
    const made = idea.shape(list, R);
    if (!made) return null;
    list = made;
  }
  const stars = starSpots(list, R);
  const free = stars && freeSpots(list, stars, ask.free ?? [], R);
  if (!stars || !free) return null;
  const holes = [...stars, ...free].map((h) => /** @type {Point} */ ([...h]));
  if (holes.length > BOARD.holes) return null;
  /** @type {Level} */
  let level = {
    id: ask.id, place: /** @type {any} */ (placeOf(ask.id)), role: ask.role, dots: rangeOf(ask.role, partOf(ask.id)).dots,
    holes, stars: stars.map((_, i) => i), pieces: list,
    window: ask.window ?? windowFor(holes, list), animal: ask.animal ?? animalFor(ask.id, ask.turn),
    plan: /** @type {any} */ (undefined),
  };
  for (const idea of ideas) {
    if (!idea.put) continue;
    const made = idea.put(level, R);
    if (!made) return null;
    level = made;
  }
  return level;
}

/** A kind for every piece of a drawing that names none. */
export const kindsFor = (/** @type {Piece[]} */ pieces, /** @type {() => number} */ R) =>
  pieces.map((piece) => (piece.kind ? piece : { kind: pick(/** @type {const} */ (['wood', 'wood', 'iron']), R), ...piece }));

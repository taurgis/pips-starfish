/**
 * @file Which piece lies over a hole. On its own, so that an idea can ask it too.
 */

import { FOOT, distance, samePlace, where } from './shape.js';

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').State} State */

/**
 * The piece that lies over this hole, the topmost one, or null. A piece does not cover the hole in
 * which one of its own holes is exactly. A starfish in the hole is not looked at.
 * @param {Level} level @param {State} state @param {number} hole @returns {number | null}
 */
export function coveredBy(level, state, hole, foot = FOOT) {
  const q = level.holes[hole];
  for (let i = state.pieces.length - 1; i >= 0; i -= 1) {
    const pose = state.pieces[i];
    if (!pose) continue;
    const piece = level.pieces[i];
    if (distance(q, piece, pose) >= foot - 0.005) continue;
    if (!piece.holes.some((h) => samePlace(where(piece, pose, h), q))) return i;
  }
  return null;
}

/**
 * The pieces that have a hole of their own in this hole: what a starfish there holds.
 * @param {Level} level @param {State} state @param {number} hole @returns {number[]}
 */
export function through(level, state, hole) {
  return state.pieces.flatMap((pose, i) => {
    const piece = level.pieces[i];
    return pose && piece.holes.some((own) => samePlace(where(piece, pose, own), level.holes[hole])) ? [i] : [];
  });
}

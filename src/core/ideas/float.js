/**
 * @file The float: a piece with two wills. Under water the end of its first hole wants up and the
 * other end down, so it stands upright, also with a starfish right in its middle. In the air it hangs
 * like any piece. In a current its first end points along the water, and it drifts that way when it
 * leaves.
 */

import { UP, heading, where, wrap } from '../shape.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').State} State */
/** @typedef {import('../../contracts.js').Pose} Pose */
/** @typedef {import('../../contracts.js').Piece} Piece */

/** The way from the last hole to the first one, as the piece lies now. */
function points(/** @type {Piece} */ piece, /** @type {Pose} */ pose) {
  const [x1, y1] = where(piece, pose, piece.holes[0]);
  const [x2, y2] = where(piece, pose, piece.holes[piece.holes.length - 1]);
  return Math.atan2(y1 - y2, x1 - x2);
}

const isFloat = (/** @type {Level} */ level, /** @type {number} */ i) => level.pieces[i].kind === 'float';

/** @type {import('../../contracts.js').RuleIdea} */
export const float = {
  name: 'float',
  uses: (level) => level.pieces.some((piece) => piece.kind === 'float'),
  turnsInMiddle: true,
  wants(level, state, i, about) {
    const pose = state.pieces[i];
    if (!isFloat(level, i) || state.sea !== 'flood' || !pose) return null;
    const flow = level.current ? (level.current === 'right' ? 0 : Math.PI) : UP;
    // The rules turn a piece until its middle points the way we answer: the turn its ends still need.
    return heading(level.pieces[i], pose, about) + wrap(flow - points(level.pieces[i], pose));
  },
  after(level, turn) {
    const way = level.current;
    if (!way || turn.state.sea !== 'flood') return turn;
    const freed = turn.freed.map((gone) => (isFloat(level, gone.piece) ? { ...gone, to: way } : gone));
    return { ...turn, freed };
  },
};

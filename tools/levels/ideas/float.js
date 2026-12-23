/** @file The float in the level tools. Its two ends are drawn by `picture.js`. */
import { studyOf } from '../graph.js';

/** @typedef {import('../../../src/contracts.js').Level} Level */
/** @typedef {import('../../../src/contracts.js').Piece} Piece */

const isFloat = (/** @type {Piece} */ piece) => piece.kind === 'float';
const without = (/** @type {Level} */ level) => ({
  ...level, pieces: level.pieces.map((piece) => (isFloat(piece) ? { ...piece, kind: /** @type {const} */ ('wood') } : piece)),
});

/** The first end on top, or along the current: the way it hangs still under water. */
function upright(/** @type {Level} */ level, /** @type {Piece} */ piece) {
  const [first, last] = [piece.holes[0], piece.holes[piece.holes.length - 1]];
  const along = level.current ? (first[0] - last[0]) * (level.current === 'right' ? 1 : -1) : first[1] - last[1];
  return along < 0 ? piece.holes.slice().reverse() : piece.holes;
}

/** @type {import('./index.js').ToolIdea} */
export const float = {
  name: 'float',
  kinds: ['float'],
  uses: (level) => level.pieces.some(isFloat),
  without,
  put(level, R) {
    if (level.pieces.some(isFloat)) return level;
    const free = level.pieces.flatMap((piece, i) => (piece.air || piece.body ? [] : [i]));
    if (!free.length) return null;
    const chosen = free[Math.floor(R() * free.length)];
    return {
      ...level,
      pieces: level.pieces.map((piece, i) => (i === chosen ? { kind: 'float', holes: upright(level, piece) } : piece)),
    };
  },
  faults: (level) => level.pieces.filter(isFloat)
    .flatMap((piece) => (piece.air || piece.body || piece.holes.length < 2
      ? ['a float is a straight bar with a hole at each end, and takes no bubble'] : [])),
  /** A dead end that it causes: were it wood, there would be a way. */
  causes(level) {
    const wooden = studyOf(without(level));
    return (state) => (wooden.plan(state) ? 'float' : null);
  },
};

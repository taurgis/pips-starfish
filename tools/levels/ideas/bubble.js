/** @file The bubble in the level tools. */
import { middle, where } from '../../../src/core/shape.js';
import { pick } from '../rng.js';
import { circle } from '../svg.js';

const bare = ({ air: _, ...piece }) => piece;

/** @type {import('./index.js').ToolIdea} */
export const bubble = {
  name: 'bubble',
  pieceFields: ['air'],
  uses: (level) => level.pieces.some((piece) => piece.air),
  without: (level) => ({ ...level, pieces: level.pieces.map(bare) }),
  owns: (move) => 'pop' in move,
  draw: (level, state) => level.pieces.map((piece, i) => {
    const pose = state.pieces[i];
    if (!state.air[i] || !pose) return '';
    const [x, y] = where(piece, pose, middle(piece));
    return circle(x, y, 0.46, 'fill="#fff" fill-opacity="0.6" stroke="#fff" stroke-width="0.07"');
  }).join(''),
  put(level, R) {
    const irons = level.pieces.flatMap((piece, i) => (piece.kind === 'iron' ? [i] : []));
    if (!irons.length) return null;
    const chosen = pick(irons, R);
    return { ...level, pieces: level.pieces.map((piece, i) => (i === chosen ? { ...piece, air: true } : piece)) };
  },
  faults: (level) => (level.pieces.some((piece) => piece.air && piece.kind !== 'iron') ? ['a bubble sits on iron'] : []),
};

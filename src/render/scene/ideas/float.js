/**
 * @file The float on the board: a piece with a look of its own (render/figures/float.js). It moves as
 * the rules say, like every piece, so there is nothing else to show.
 */

import { floatParts } from '../../figures/float.js';

/** @type {import('./index.js').BoardIdea} */
export const float = {
  name: 'float',
  uses: (level) => level.pieces.some((piece) => piece.kind === 'float'),
  looks: { float: floatParts },
};

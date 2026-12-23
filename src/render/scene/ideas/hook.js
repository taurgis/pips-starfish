/** @file The hook and the wheel on the board: they only look different (render/figures/hook.js). */

import { hookParts } from '../../figures/hook.js';

/** @type {import('./index.js').BoardIdea} */
export const hook = {
  name: 'hook',
  uses: (level) => level.pieces.some((piece) => piece.body),
  // A look is chosen by kind of piece: one without a body of its own comes out as it always does.
  looks: { wood: hookParts, iron: hookParts },
};

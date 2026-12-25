/**
 * @file How deep each figure lies, in world units. The front of the wall is at z = 0 or a little
 * behind it; the board stands upright, so z runs towards the child (contracts.js).
 *
 * From the wall forward: the pieces in layers, the first of a level lowest; then the rings; then
 * the starfish, above every piece, so that no piece ever covers a face.
 */

/** How thick a piece is. */
export const THICK = 0.11;
/** From one layer of pieces to the next. More than 0.06, or old devices flicker. */
export const LAYER = 0.13;
/**
 * The planks nailed over a porthole lie behind every piece and in front of its brass and the animal
 * behind the glass: from here, one a step further out than the one before (at most three).
 */
export const BARS_BACK = 0.019;
export const BARS_STEP = 0.0045;

/** The back of the lowest piece. Its ink line reaches 0.022 further back, and stays clear of the planks. */
export const FIRST_LAYER = 0.055;
/** Half of what a starfish is thick, behind her middle. */
export const STAR_BACK = 0.07;

/** The back of piece `i`. @param {number} i */
export const pieceDepth = (i) => FIRST_LAYER + i * LAYER;

/** The front of the highest of `count` pieces. @param {number} count */
export const topDepth = (count) => pieceDepth(Math.max(0, count - 1)) + THICK;

/** Where the middle of a starfish lies, in a level with this many pieces. @param {number} count */
export const starDepth = (count) => topDepth(count) + STAR_BACK + 0.02;

/** Where the ring of an open hole lies: in front of every piece, behind the starfish. @param {number} count */
export const ringDepth = (count) => topDepth(count) + 0.03;

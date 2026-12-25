/**
 * @file The starfish, the loose pieces and the signs of a board (docs/architecture.md, "Figures").
 * No rules here: the board says where everything is, in world units. Add each `group` to the scene,
 * and call `update(dt)` once a frame and `setCalm` and `setPreset` when they change.
 *
 * ```
 * const pieces = createPieces(8, { preset });   // load(level.pieces)  set(i, pose|null, { z?, scale? })
 *                                               // ahead(nextPieces) gives steps
 * const stars = createStars(12, { preset });    // prepare() gives steps
 *                                               // load(level.stars.length, level.pieces.length)
 *                                               // set(i, { x, y, z?, lift?, look?, reach?, asleep? })
 *                                               // bump(i)  wiggle(i)  cheer(i)  settle()
 * const marks = createMarks({ preset });        // prepare()  load(level.pieces.length)
 *                                               // set({ rings?, halo?, glow?, hand? })  moving
 * ```
 *
 * `set` of a star or of the marks is kept until the next one. A star trails her arms by the way her
 * `x` and `y` change from frame to frame: after a jump, such as a step back, call `settle()`.
 */

export { createStars } from './stars.js';
export { createPieces } from './pieces.js';
export { createMarks } from './marks.js';
export { boardsFor, createPlanks } from './bars.js';
export {
  LAYER, pieceDepth, ringDepth, starDepth, STAR_BACK, THICK,
} from './layout.js';

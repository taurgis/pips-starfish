/**
 * @file What teaches on the board itself: the hand that shows where to tap. This file is a seam for
 * the package of the first levels, which may show more here. The board calls:
 *
 * - `load(level)` at every new level.
 * - `hand(target)`: the game's `Board.hand`; null takes it away.
 * - `turn(turn)` when a turn starts to play.
 * - `update(dt, calm)` once a frame; true while it needs every frame.
 * - `apply(picture, spot)` when the picture of the frame is ready: `spot(target)` gives the place of a
 *   starfish, hole, bubble or Pip in world units. It may set `picture.hand` and the other signs, and
 *   move figures of the picture.
 */

/** @typedef {import('../../contracts.js').Target} Target */
/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Turn} Turn */
/** @typedef {import('./picture.js').Picture} Picture */

export function createTeach() {
  /** @type {Target|null} */
  let at = null;

  return {
    /** @param {Level} _level */
    load(_level) {
      at = null;
    },
    /** @param {Target|null} target */
    hand(target) {
      at = target;
    },
    /** @param {Turn} _turn */
    turn(_turn) {},
    /** @param {number} _dt @param {boolean} _calm */
    update(_dt, _calm) {
      return false;
    },
    /** @param {Picture} out @param {(what: Target) => [number, number]} spot */
    apply(out, spot) {
      if (!at) return;
      const [x, y] = spot(at);
      out.hand = { x, y };
    },
  };
}

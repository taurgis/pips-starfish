/**
 * @file Where things stand, the same in every place. World units of contracts.js:
 * the board is upright with its middle at [0, 0], z towards the camera. The sand
 * is a level floor under it.
 */

/** The height of the sand. */
export const FLOOR = -4;

/**
 * The wall that the holes are in: `z` is its front, `top` the upper side of its
 * highest plank. `clear` is the part that belongs to the game: no scenery stands
 * in front of it.
 */
export const WALL = Object.freeze({
  z: -0.05,
  top: 3.2,
  clear: Object.freeze({ x: 2.45, bottom: -2.95 }),
});

/**
 * Depth, from back to front. Everything a place draws on the wall stays below
 * `front`; pieces, starfish, rings and the animal lie above it.
 */
export const DEPTH = Object.freeze({ glass: WALL.z + 0.006, hole: 0, front: 0.02 });

/** Where Pip stands: on the sand, left of the wall. */
export const PIP_SPOT = Object.freeze(/** @type {[number, number, number]} */ ([-2.45, FLOOR, 0.8]));

/**
 * Where the moon hangs in the sky and how large, as seen on the plane of the
 * board: beside the wall on a device that lies on its side, above it on one that
 * is upright, lower and smaller where the screen leaves little sky.
 * @param {number} aspect width over height of the picture
 * @returns {[x: number, y: number, r: number]}
 */
export const moonSpot = (aspect) => {
  if (aspect > 1) return [4.4, 2.2, 0.42];
  return aspect < 0.5 ? [1.7, 4.5, 0.36] : [1.7, 3.93, 0.27];
};

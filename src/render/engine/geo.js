/**
 * @file The shapes every model is built from, from pips-engine, and what only
 * this game adds: finer animals, and flat plates on the coarsest quality.
 */

import { box as roundedBox, DETAIL, slab } from 'pips-engine/look/geo.js';

export * from 'pips-engine/look/geo.js';

/**
 * An animal per quality: it looks a child in the eye through the glass, so its large round forms
 * and its eyes are finer than those of the scenery. It costs hardly more, as only one moves at a time.
 */
export const ANIMAL_DETAIL = Object.freeze({
  high: { ...DETAIL.high, big: [22, 14], mid: [13, 8], small: [10, 6], tiny: [8, 4], ring: [6, 16] },
  balanced: { ...DETAIL.balanced, big: [18, 11], mid: [10, 6], small: [8, 5], tiny: [7, 4], ring: [5, 12] },
  saver: DETAIL.saver,
});

/** A box this wide or high is a plate of a wall or a beam, and a squared-off ball looks puffy there. */
const LARGE = 1.2;

/**
 * The rounded box of the engine, but on the coarsest quality a large one is a flat box.
 * @type {typeof roundedBox}
 */
export function box(shape, spec, tint) {
  const { c, size, rot, detail } = shape;
  if (detail.box === 0 && Math.max(size[0], size[1]) > LARGE) return slab({ c, size, rot }, spec, tint);
  return roundedBox(shape, spec, tint);
}

/**
 * @file The shapes every model is built from, from pips-engine, and what only
 * this game adds: flat plates on the coarsest quality.
 */

import { box as roundedBox, DETAIL, slab } from 'pips-engine/look/geo.js';

export * from 'pips-engine/look/geo.js';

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

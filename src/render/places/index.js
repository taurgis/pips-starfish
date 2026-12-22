/**
 * @file The scenery of each place. A place is a recipe for the kit (kit.js says
 * what it holds). To add one, write `<name>.js` as reef.js does and add it to
 * `PLACES`. The tests then hold it to the budgets.
 */

import reef from './reef.js';

export { freeScenery } from './kit.js';

/** @typedef {import('../../contracts.js').Place} Place */
/** @typedef {import('../../contracts.js').PlaceName} PlaceName */

/** @type {Partial<Record<PlaceName, Place>>} */
const PLACES = { reef };

/** Places that are not built yet look like the reef, under a sea of their own. */
const WAITING = {
  wreck: { deep: 0x3d3470, shallow: 0x7a6fb3, air: 0xe8d8ee, tides: true },
  kelp: { deep: 0x1f5c45, shallow: 0x55a878, air: 0xe4efd2, tides: true },
  grotto: { deep: 0x1c2752, shallow: 0x3c5a93, air: 0xd9cfae, tides: true },
  deep: { deep: 0x0b1430, shallow: 0x1c3160, air: 0x1c3160, tides: false },
  ice: { deep: 0x4d86ad, shallow: 0xa9dcea, air: 0xf0f8ff, tides: true },
  harbour: { deep: 0x2f5f85, shallow: 0xe69a5c, air: 0xffd9a0, tides: true },
};

/** @param {PlaceName} name @returns {Place} */
export function placeFor(name) {
  return PLACES[name] ?? { ...reef, name, sea: WAITING[name] ?? reef.sea };
}

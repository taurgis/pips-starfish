/**
 * @file How an animal is made (docs/architecture.md, "An animal"), from pips-engine,
 * and what only this game adds: the look under water. Here `at` is the middle of
 * the porthole and `floor` the height of the sand, and `fit` makes an animal
 * small enough for the porthole while it waits.
 */

// The sea first: it makes its materials before the animals' one, and Three.js draws
// in the order materials were made.
import { wet } from '../sea/index.js';
import { skinnedLook } from 'pips-engine/world/life/swim-rig.js';

export * from 'pips-engine/world/life/swim-rig.js';

/** @typedef {import('pips-engine/world/life/swim-rig.js').Kind} Kind */

let underWater = null;
/** Its twin for a board with a sea, which colours what lies below the waterline. */
export const wetAnimalMaterial = () => (underWater ??= wet(skinnedLook()));

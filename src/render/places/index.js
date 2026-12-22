/**
 * @file The scenery of each place. A place is a recipe for the kit (kit.js says
 * what it holds). To add one, write `<name>.js` as reef.js does and add it to
 * `PLACES`. The tests then hold it to the budgets.
 */

import deep from './deep.js';
import grotto from './grotto.js';
import harbour from './harbour.js';
import ice from './ice.js';
import kelp from './kelp.js';
import reef from './reef.js';
import wreck from './wreck.js';

export { freeScenery } from './kit.js';

/** @typedef {import('../../contracts.js').Place} Place */
/** @typedef {import('../../contracts.js').PlaceName} PlaceName */

/** @type {Partial<Record<PlaceName, Place>>} */
const PLACES = { reef };
PLACES.wreck = wreck;
PLACES.kelp = kelp;
PLACES.grotto = grotto;
PLACES.deep = deep;
PLACES.ice = ice;
PLACES.harbour = harbour;

/** A name without a place of its own looks like the reef. @param {PlaceName} name @returns {Place} */
export function placeFor(name) {
  return PLACES[name] ?? { ...reef, name };
}

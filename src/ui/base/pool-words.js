/**
 * @file The words of the tide pool, which two screens say: the pool itself and
 * the card after a level (docs/design.md section 8). A treasure's line says what
 * the child did, never what the child is. The texts are in `pool-messages.js`.
 */

import { registerMessages, t } from '../../i18n/index.js';
import messages from './pool-messages.js';

registerMessages('pool', messages);

/** The name of an animal; `small` for the second of its kind. @param {string} name @param {boolean} [small] */
export function animalName(name, small = false) {
  const said = t(`pool.animal.${name}`);
  return small ? t('pool.little', { name: said }) : said;
}

/**
 * @file The screens before a level: start, sea map and the tide pool. The screens
 * and the way back are pips-engine's; what is on them is here.
 */

import './home.css';
import 'pips-engine/ui/update/update.css';
import { createHome as createScreens } from 'pips-engine/ui/home/index.js';
import { registerMessages } from '../../i18n/index.js';
import { createMap } from './map.js';
import messages from './messages.js';
import { createPoolScreen } from './pool.js';
import { createStart } from './start.js';

registerMessages('home', messages);

/** @typedef {'start'|'map'|'pool'} ScreenName */

/**
 * @param {HTMLElement} root
 * @param {import('../../contracts.js').HomeCallbacks} callbacks
 * @param {{ pool?: import('./pool-screen.js').PoolScreen|null }} [screens] a test passes its own pool
 */
export function createHome(root, callbacks, { pool = createPoolScreen } = {}) {
  return createScreens(root, callbacks, { start: createStart, map: createMap, more: { name: 'pool', create: pool }, backSound: false });
}

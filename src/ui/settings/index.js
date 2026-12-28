/**
 * @file The settings, the language picker and the grown-ups corner (pips-engine),
 * with this game's words and look. A card that goes on below the screen says so
 * (`more.js`).
 */

import './settings.css';
import '../base/dialog.js';
import '../base/gate.js';
import './corner.css';
import 'pips-engine/ui/settings/volume.css';
import { registerMessages } from '../../i18n/index.js';
import { createSettings as shared } from 'pips-engine/ui/settings/index.js';
import messages from './messages.js';
import { watchMore } from './more.js';

registerMessages('settings', messages);

/**
 * @param {Parameters<typeof shared>[0]} root
 * @param {Parameters<typeof shared>[1]} callbacks
 * @returns {ReturnType<typeof shared>}
 */
export const createSettings = (root, callbacks) => shared(root, callbacks, { opened: watchMore, extraClear: true });

/**
 * @file The one dialog shell, from pips-engine. In this game the close button
 * stands on a bar that stays at the top while the card scrolls (`dialog.css`).
 */

import './register.js';
import { dressDialogs } from 'pips-engine/ui/base/dialog.js';

dressDialogs({ bar: true });

export * from 'pips-engine/ui/base/dialog.js';

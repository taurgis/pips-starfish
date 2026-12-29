/**
 * @file The card after a solved level, from pips-engine (`ui/play/card.js`): low
 * and quick, with one large Next, a small Again and, when there is one, the other
 * open level. A break or a used-up day adds its words.
 */

import 'pips-engine/ui/play/card.css';
import './card.css';
import { createCard as engineCard } from 'pips-engine/ui/play/card.js';

/** @typedef {Parameters<import('../../contracts.js').PlayUi['solved']>[0]} Result */
/** `title` is the heading, `line` what Pip says about this level, both already translated.
 *  `picture` stands between them: the treasure that was earned. */
/** @typedef {import('pips-engine/ui/play/card.js').Words} Words */

/**
 * @param {Result} result
 * @param {Words} words
 * @param {import('../../contracts.js').PlayCallbacks} callbacks
 * @param {() => void} [onChange] the card holds other things now: a grown-up added time
 * @returns {{ node: HTMLElement, primary: HTMLElement }} `primary` takes the focus
 */
export function createCard(result, words, callbacks, onChange = () => {}) {
  return engineCard(result, words, callbacks, {
    // `next` is the way on, which after the last level leads to the sea map.
    lastKey: 'next',
    wordClass: '',
    smallClass: 'play-small',
    doneWithRest: false,
    classOf: ({ rest }) => `card play-card${rest ? ' play-card--rest' : ''}`,
    restClass: 'play-card--rest',
    onChange,
  });
}

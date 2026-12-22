/** @file Stand-in until package U1: the card after a level, and the tired card. */

import { t } from '../../i18n/index.js';
import { el } from '../base/dom.js';
import { icon } from '../base/icons.js';

/** @typedef {Parameters<import('../../contracts.js').PlayUi['solved']>[0]} Result */

/**
 * @param {Result} result
 * @param {{ title?: string }} words
 * @param {import('../../contracts.js').PlayCallbacks} callbacks
 * @returns {{ node: HTMLElement, primary: HTMLElement }} `primary` takes the focus
 */
export function createCard(result, words, callbacks) {
  const button = (key, art, text, onClick, extra = '') => el('button', {
    class: `btn ${extra}`.trim(), 'data-key': key, onClick,
  }, [icon(art, 'play'), el('span', { text })]);
  const card = el('div', { class: 'card play-card', role: 'dialog' });

  /** @param {import('../../contracts.js').Rest} rest */
  function fill(rest) {
    const tired = rest === 'limit';
    const title = tired ? t('play.tired') : t(words.title ?? 'play.hooray');
    let primary;
    if (tired) primary = button('home', 'home', t('play.home'), () => callbacks.onHome(), 'btn--primary');
    else if (result.last) primary = button('next', 'globe', t('play.map'), () => callbacks.onMap(), 'btn--primary');
    else primary = button('next', 'next', t('play.next'), () => callbacks.onNext(), 'btn--primary');
    const choices = [primary];
    if (!tired) {
      choices.unshift(button('again', 'restart', t('play.again'), () => callbacks.onAgain(), 'btn--small'));
      if (!result.last && result.other !== null) {
        choices.push(button('other', 'chevronNext', t('play.level', { n: result.other }), () => callbacks.onOther(), 'btn--small'));
      }
    }
    let note = null;
    if (rest === 'break') note = 'play.restBreak';
    else if (result.last) note = result.more ? 'play.more' : 'play.allDone';
    card.replaceChildren(...[
      el('h2', { text: title }),
      ...(note ? [el('p', { text: t(note) })] : []),
      el('div', { class: 'play-choices' }, choices),
      // The sum for grown-ups comes first; then the card goes on.
      ...(tired ? [button('more-time', 'clock', t('play.moreTime'), () => callbacks.onMoreTime(() => fill(null).focus()), 'btn--small')] : []),
    ]);
    card.setAttribute('aria-label', title);
    return primary;
  }

  return { node: card, primary: fill(result.rest) };
}

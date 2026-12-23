/**
 * @file The card after a solved level: low and quick, with one large Next, a small
 * Again and, when there is one, the other open level. A break or a used-up day
 * adds its words (`rest.js`).
 */

import './card.css';
import { t } from '../../i18n/index.js';
import { el } from '../base/dom.js';
import { icon } from '../base/icons.js';
import { createAdded, createMoreTime, createRest, createText } from './rest.js';

/** @typedef {Parameters<import('../../contracts.js').PlayUi['solved']>[0]} Result */
/** `title` is the heading, `line` what Pip says about this level, both already translated.
 *  `picture` stands between them: the treasure that was earned. */
/** @typedef {{ title: string, line: string|null, picture?: Element|null }} Words */

/**
 * @param {Result} result
 * @param {Words} words
 * @param {import('../../contracts.js').PlayCallbacks} callbacks
 * @param {() => void} [onChange] the card holds other things now: a grown-up added time
 * @returns {{ node: HTMLElement, primary: HTMLElement }} `primary` takes the focus
 */
export function createCard(result, words, callbacks, onChange = () => {}) {
  const button = (key, art, text, onClick, extra) => el('button', {
    class: `btn ${extra}`, 'data-key': key, onClick,
  }, [icon(art, 'play'), el('span', { text })]);

  /** What the card holds. It changes when a grown-up adds time. */
  function content(rest, added) {
    const tired = rest === 'limit';
    // A used-up day needs no cheer: "Pip is tired" says it, so that the card stays low.
    const nodes = /** @type {Element[]} */ (tired ? [] : [el('h2', { text: words.title })]);
    if (words.picture && !tired) nodes.push(words.picture);
    if (words.line && !tired) nodes.push(createText(words.line, callbacks));
    if (rest) nodes.push(createRest(rest, callbacks));
    else if (added) nodes.push(createAdded());
    else if (result.last) nodes.push(createText(t(result.more ? 'play.more' : 'play.allDone'), callbacks));

    // When the day is used up there is only the way home. `next` is the way on,
    // which after the last level leads to the sea map.
    let primary;
    if (tired) primary = button('home', 'home', t('play.home'), () => callbacks.onHome(), 'btn--primary play-main');
    else if (result.last) primary = button('next', 'globe', t('play.map'), () => callbacks.onMap(), 'btn--primary play-main');
    else primary = button('next', 'next', t('play.next'), () => callbacks.onNext(), 'btn--primary play-main');
    const choices = [primary];
    if (!tired) {
      choices.unshift(button('again', 'restart', t('play.again'), () => callbacks.onAgain(), 'play-small'));
      // The other level that is open: one that does not appeal never closes the game.
      if (!result.last && result.other !== null) {
        choices.push(button('other', 'chevronNext', t('play.level', { n: result.other }), () => callbacks.onOther(), 'play-small'));
      }
    }
    nodes.push(el('div', { class: 'play-choices' }, choices));
    // The sum for grown-ups comes first; then the card goes on.
    if (tired) nodes.push(createMoreTime(() => callbacks.onMoreTime(goOn)));
    return { nodes, primary };
  }

  let shown = content(result.rest, false);
  const node = el('div', {
    class: `card play-card${result.rest ? ' play-card--rest' : ''}`,
    role: 'dialog',
    'aria-label': result.rest === 'limit' ? t('play.tired') : words.title,
  }, shown.nodes);
  const made = { node, primary: shown.primary };

  /** The same card with Next back. */
  function goOn() {
    for (const old of shown.nodes) old.remove();
    shown = content(null, true);
    node.append(...shown.nodes);
    node.classList.remove('play-card--rest');
    node.setAttribute('aria-label', words.title);
    made.primary = shown.primary;
    shown.primary.focus();
    onChange();
  }

  return made;
}

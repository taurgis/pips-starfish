/** @file What is on the screen while a level is played: built once per level. */

import { t } from '../../i18n/index.js';
import { el } from '../base/dom.js';
import { icon } from '../base/icons.js';
import { moonFace, questionMark, tideArrow } from './shapes.js';

/**
 * @param {import('../../contracts.js').Level} level
 * @param {{ onHome(): void, onMoon(): void, onUndo(): void, onRestart(): void,
 *           onPip(): void, onBubble(): void }} on
 */
export function createHud(level, on) {
  const button = (key, onClick, extra, children) => /** @type {HTMLButtonElement} */ (
    el('button', { class: `btn ${extra}`, 'data-key': key, onClick }, children));
  const labelled = (key, art) => [icon(art, 'play'), el('span', { class: 'play-word', text: t(`play.${key}`) })];

  const home = el('button', {
    class: 'btn btn--small play-home', 'data-key': 'home', 'aria-label': t('play.home'), onClick: on.onHome,
  }, [icon('home', 'play')]);
  const top = el('div', { class: 'play-top' }, [home, el('h1', { class: 'card play-label', text: t('play.level', { n: level.id }) })]);

  // Both arrows are there; the sea says which one is shown (play.css).
  const moon = button('moon', on.onMoon, 'play-moon', [
    el('span', { class: 'play-moon-art' }, [moonFace(), tideArrow('down'), tideArrow('up')]),
    el('span', { class: 'play-word', text: t('play.moon') }),
  ]);
  const undo = button('undo', on.onUndo, 'play-undo', labelled('undo', 'undo'));
  const restart = button('restart', on.onRestart, 'btn--small play-again', labelled('restart', 'restart'));
  const bar = el('div', { class: 'play-bottom' }, [restart, undo, moon]);

  const line = el('span', { class: 'play-line-text', 'aria-live': 'polite' });
  const speaker = icon('soundOn', 'play', 'play-speaker');
  const speakerOff = icon('soundOff', 'play', 'play-speaker');
  // The whole bubble reads aloud: a large target that takes no extra room.
  const bubble = el('button', {
    class: 'card play-bubble', 'data-key': 'bubble', onClick: on.onBubble,
  }, [speaker, speakerOff, line]);
  bubble.hidden = true;

  // Nothing to see but the sign: it lies over the Pip that the board draws.
  const sign = el('span', { class: 'play-sign', 'aria-hidden': 'true' }, [questionMark()]);
  const help = /** @type {HTMLButtonElement} */ (
    el('button', { class: 'play-pip', 'data-key': 'help', 'aria-label': t('play.help'), onClick: on.onPip }, [sign]));
  help.hidden = true;

  // The hand that shows which button to tap.
  const hand = el('span', { class: 'play-hand', 'aria-hidden': 'true' }, [icon('hand', 'play')]);
  hand.hidden = true;

  const node = el('main', { class: 'play' }, [top, help, bubble, bar, hand]);
  return { node, top, bar, moon, undo, restart, help, sign, bubble, line, speaker, speakerOff, hand };
}

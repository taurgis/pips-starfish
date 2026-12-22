/**
 * @file Stand-in play screen until package U1: Home and the level at the top;
 * the moon, Step back and Again at the bottom; Pip as the button for help, his
 * bubble, and the card after a level. What Pip says is the coach's business
 * (`coach.js`).
 */

import './play.css';
import { registerMessages, t } from '../../i18n/index.js';
import { el } from '../base/dom.js';
import { icon } from '../base/icons.js';
import { createCard } from './card.js';
import { createCoach } from './coach.js';
import messages from './messages.js';

registerMessages('play', messages);

/**
 * @param {HTMLElement} root
 * @param {import('../../contracts.js').PlayCallbacks} callbacks
 * @param {{ coach?: typeof createCoach }} [parts] a test passes its own coach
 * @returns {import('../../contracts.js').PlayUi}
 */
export function createPlayUi(root, callbacks, { coach: makeCoach = createCoach } = {}) {
  const coach = makeCoach(callbacks);
  /** @type {Record<string, HTMLElement>|null} */
  let hud = null;
  /** @type {{ node: HTMLElement, primary: HTMLElement }|null} */
  let card = null;
  /** @type {Parameters<import('../../contracts.js').PlayUi['sync']>[0]} */
  let now = { canUndo: false, moon: null, open: 0, lifted: false };
  let said = '';
  let freeing = false;

  const button = (key, art, text, onClick, extra = '') => /** @type {HTMLButtonElement} */ (el('button', {
    class: `btn ${extra}`.trim(), 'data-key': key, onClick,
  }, [icon(art, 'play'), el('span', { class: 'play-word', text })]));

  function render() {
    if (!hud) return;
    const { bar, moon, undo, restart, help, bubble, line } = hud;
    bar.hidden = Boolean(card) || freeing;
    help.hidden = Boolean(card) || freeing;
    moon.hidden = now.moon === null;
    moon.setAttribute('aria-label', t(now.moon === 'ebb' ? 'play.flood' : 'play.ebb'));
    moon.dataset.sea = now.moon ?? '';
    /** @type {HTMLButtonElement} */ (undo).disabled = !now.canUndo;
    /** @type {HTMLButtonElement} */ (restart).disabled = !now.canUndo;
    for (const [name, node] of [['moon', moon], ['undo', undo], ['help', help]]) {
      /** @type {HTMLElement} */ (node).classList.toggle('is-glowing', coach.pulse === name);
    }
    const next = card || freeing ? null : coach.line;
    const text = next ? t(next.key, next.vars) : '';
    bubble.hidden = !text;
    line.textContent = text;
    if (text && text !== said) callbacks.onPipSay(text, next.mood ?? 'talk');
    said = text;
  }

  /** A tap on Pip: help, or an end to the animal's way out. */
  function askPip() {
    if (card || callbacks.skip()) return;
    said = '';
    coach.askPip();
    render();
  }

  function close() {
    card?.node.remove();
    card = null;
    hud?.node.remove();
    hud = null;
    said = '';
    freeing = false;
    coach.stop();
  }

  return {
    start(level, resumed = false, isNew = false) {
      close();
      const home = el('button', {
        class: 'btn btn--small play-home', 'data-key': 'home', 'aria-label': t('play.home'), onClick: () => callbacks.onHome(),
      }, [icon('home', 'play')]);
      const moon = button('moon', 'moon', t('play.moon'), () => callbacks.onMoon(), 'btn--primary play-moon');
      const undo = button('undo', 'undo', t('play.undo'), () => callbacks.onUndo());
      const restart = button('restart', 'restart', t('play.restart'), () => callbacks.onRestart());
      const help = el('button', { class: 'btn play-pip', 'data-key': 'help', 'aria-label': t('play.help'), text: '?', onClick: askPip });
      const line = el('span', { 'aria-live': 'polite' });
      const bubble = el('button', {
        class: 'card play-bubble', 'data-key': 'bubble', title: t('play.readAloud'),
        onClick: () => { if (!callbacks.skip()) callbacks.onReadAloud(said); },
      }, [line]);
      const bar = el('div', { class: 'play-bottom' }, [undo, moon, restart]);
      const node = el('div', { class: 'play' }, [
        el('div', { class: 'play-top' }, [home, el('h1', { class: 'card play-label', text: t('play.level', { n: level.id }) })]),
        help, bubble, bar,
      ]);
      hud = { node, bar, moon, undo, restart, help, bubble, line };
      node.classList.toggle('play--left', callbacks.leftHanded());
      root.append(node);
      coach.start(level, { resumed, isNew });
      render();
    },
    sync(state) {
      // A change after the card means the level is being played again.
      card?.node.remove();
      card = null;
      now = state;
      coach.sync(state);
      render();
    },
    turned(turn, seenBefore) {
      coach.turned(turn, seenBefore);
      render();
    },
    refused(why) {
      said = '';
      coach.refused(why);
      render();
    },
    hopeless(on, because) {
      coach.hopeless(on, because);
      render();
    },
    freeing(animal) {
      freeing = animal !== null;
      coach.freeing(animal);
      render();
    },
    solved(result) {
      if (!hud) return;
      card?.node.remove();
      const words = coach.solved(result);
      card = createCard(result, words, callbacks);
      render();
      hud.node.append(card.node);
      card.primary.focus();
      callbacks.onPipSay(t(result.rest === 'limit' ? 'play.tired' : words.title ?? 'play.hooray'), 'cheer');
    },
    pipSays(key, mood) {
      coach.say(key, mood);
      render();
    },
    pipSaysAfter(key, mood) {
      coach.sayAfter(key, mood);
      render();
    },
    pipAt(point) {
      if (!hud) return;
      hud.node.classList.toggle('play--left', callbacks.leftHanded());
      hud.help.style.left = `${point.x}px`;
      hud.help.style.top = `${point.y}px`;
    },
    hold(held) {
      coach.hold(held);
    },
    covers: () => null,
    update(dt) {
      if (hud && coach.update(dt)) render();
    },
    close,
  };
}

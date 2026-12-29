/**
 * @file The play screen: Home and the level at the top; the moon, Step back and
 * Again at the bottom; Pip as the button for help, his bubble, and the card after
 * a level. A button appears when it is first of use; a level that was solved
 * before shows them all. What Pip says is the coach's business (`coach.js`):
 * this file only shows it.
 */

import './play.css';
import { readSafe } from '../base/layout.js';
import { registerMessages, t } from '../../i18n/index.js';
import { createCard } from './card.js';
import { createCoach } from './coach.js';
import { createHud } from './hud.js';
import messages from './messages.js';
import '../base/pool-words.js';
import { createPartEnd } from './part-end.js';
import { bubbleSpot, pipSpot, sideways } from './place.js';
import 'pips-engine/ui/play/sound-offer.css';
import { createSoundOffer } from 'pips-engine/ui/play/sound-offer.js';
// Last, so that its rules win.
import 'pips-engine/ui/play/words.css';

registerMessages('play', messages);

/** A card comes up by itself, so its buttons answer only after this long without a tap, in
 *  seconds, and in the end after LATEST_S whatever the finger does. */
const WAIT_S = 0.5;
const LATEST_S = 2.5;

/** How far above its button a hand that points down reaches, its tap included (play.css). */
const HAND_UP = 49;

/** @param {HTMLElement} node @param {import('./place.js').Spot} spot */
function setSpot(node, { left, right, top, maxWidth }) {
  node.style.left = left === null ? 'auto' : `${left}px`;
  node.style.right = right === null ? 'auto' : `${right}px`;
  node.style.top = `${top}px`;
  node.style.maxWidth = `${maxWidth}px`;
}

/**
 * Which buttons a level has from the start (docs/onboarding.md section 2). The
 * moon is there in every level that has one.
 *
 * @param {import('../../contracts.js').Level} level
 * @param {boolean} isNew never solved before
 * @param {boolean} resumed it goes on where it was
 */
export function buttonsFor(level, isNew, resumed) {
  return {
    // In level 2 it also comes once something has moved (`sync`).
    undo: !isNew || level.id >= 3 || (resumed && level.id >= 2),
    restart: !isNew || level.id >= 5,
    help: !isNew || level.id >= 3,
  };
}

/**
 * @param {HTMLElement} root
 * @param {import('../../contracts.js').PlayCallbacks} callbacks
 * @param {{ coach?: typeof createCoach }} [parts] a test passes its own coach
 * @returns {import('../../contracts.js').PlayUi}
 */
export function createPlayUi(root, callbacks, { coach: makeCoach = createCoach } = {}) {
  const coach = makeCoach(callbacks);
  /** @type {ReturnType<typeof createHud> | null} */
  let hud = null;
  /** @type {ReturnType<typeof createSoundOffer>} */
  let soundOffer;
  /** @type {import('./part-end.js').Card | null} */
  let card = null;
  /** @type {import('../../contracts.js').Level | null} */
  let level = null;
  /** @type {import('../../contracts.js').ScreenPoint | null} */
  let pip = null;
  /** What a notch or a round corner takes: read when the screen is laid out. */
  let safe = readSafe();
  let shows = { undo: true, restart: true, help: true };
  /** @type {Parameters<import('../../contracts.js').PlayUi['sync']>[0]} */
  let now = { canUndo: false, moon: null, open: 0, lifted: false };
  let freeing = false;
  let held = false;
  /** It cannot be won from here: Step back is lit until it can again. */
  let lost = false;
  /** A tap on Pip is being answered: what he says comes after it. */
  let asking = false;
  /** The line Pip last said aloud, so that he says it once. */
  let said = '';
  /** The bubble lies over the board, and the line the child has touched away. */
  let over = false;
  /** @type {object|null} */
  let away = null;

  const size = () => {
    const { clientWidth: width, clientHeight: height } = hud.node;
    return {
      width,
      height,
      sides: sideways(width, height),
      tablet: width >= 700 && height >= 600,
      leftHanded: callbacks.leftHanded(),
    };
  };

  function placePip() {
    hud.help.hidden = !pip || Boolean(card);
    if (!pip) return;
    const spot = pipSpot({ ...size(), pip });
    hud.help.style.left = `${spot.x}px`;
    hud.help.style.top = `${spot.y}px`;
  }

  /** The button the hand points at, if any. */
  function pointed() {
    const name = card || freeing || held ? null : /** @type {{ point?: string|null }} */ (coach).point;
    const target = name === 'undo' || name === 'moon' ? hud[name] : null;
    return target && !target.hidden ? target : null;
  }

  function placeBubble() {
    const { bubble, bar, top, node } = hud;
    if (bubble.hidden) return;
    const at = size();
    const edge = node.getBoundingClientRect().top;
    let floor = at.sides || bar.offsetHeight === 0 ? at.height : bar.getBoundingClientRect().top - edge;
    // A hand that points down stands on top of its button: the bubble stays above the hand.
    const target = at.sides ? null : pointed();
    if (target) floor = Math.min(floor, target.getBoundingClientRect().top - edge - HAND_UP);
    const spot = bubbleSpot({
      ...at, pip, floor, safe, under: at.sides ? 0 : top.offsetTop + top.offsetHeight,
      measure(maxWidth) {
        setSpot(bubble, { left: 0, right: null, top: 0, maxWidth });
        return bubble.offsetHeight;
      },
    });
    over = Boolean(spot.over);
    setSpot(bubble, spot);
  }

  /** A sentence over the board may hide a starfish or a hole: it goes at the first touch. */
  function moveAway() {
    if (!over || !hud || hud.bubble.hidden) return;
    away = coach.line;
    hud.bubble.hidden = true;
  }
  // A tap on the bubble itself is read aloud first (`tapBubble`).
  const elsewhere = (/** @type {Event} */ event) => {
    if (!hud?.bubble.contains(/** @type {Node} */ (event.target))) moveAway();
  };

  /**
   * The hand taps the edge of the button the coach points at, never its word: from above,
   * or from the board's side where the buttons stand one above the other at the side.
   */
  function placeHand() {
    const { hand, node } = hud;
    const target = pointed();
    hand.hidden = !target;
    if (!target) return;
    const box = target.getBoundingClientRect();
    const edge = node.getBoundingClientRect();
    const { sides } = size();
    hand.classList.toggle('play-hand--side', sides);
    const along = !sides ? box.width / 2 : node.classList.contains('play--left') ? box.width : 0;
    hand.style.left = `${box.left - edge.left + along}px`;
    hand.style.top = `${box.top - edge.top + (sides ? box.height / 2 : 0)}px`;
  }

  /** The buttons and the bubble as things are now. */
  function render() {
    if (!hud) return;
    const { bar, moon, undo, restart, help, sign, bubble, line, speaker, speakerOff } = hud;
    const { pulse } = coach;
    bar.hidden = Boolean(card) || freeing;

    moon.hidden = now.moon === null;
    moon.setAttribute('data-sea', now.moon ?? '');
    moon.setAttribute('aria-label', t(now.moon === 'ebb' ? 'play.flood' : 'play.ebb'));
    moon.classList.toggle('is-glowing', pulse === 'moon');

    // A way back is always there once it is the only way on.
    undo.hidden = !(shows.undo || lost || pulse === 'undo');
    undo.disabled = !now.canUndo;
    undo.classList.toggle('is-glowing', now.canUndo && (lost || pulse === 'undo'));
    restart.hidden = !shows.restart;
    restart.disabled = !now.canUndo;

    // While the animal gets out a tap on Pip still ends it, but he offers nothing.
    help.hidden = !pip || Boolean(card);
    sign.hidden = freeing || !(shows.help || pulse === 'help');
    sign.classList.toggle('is-glowing', pulse === 'help');

    const next = card ? null : coach.line;
    const text = next ? t(next.key, next.vars) : '';
    if (!text) said = '';
    bubble.hidden = !text || held || next === away;
    line.textContent = text;
    const readable = callbacks.canReadAloud();
    // Without a voice a tap has Pip chirp his line, so the bubble is not named after reading.
    if (readable) bubble.setAttribute('title', t('play.readAloud'));
    else bubble.removeAttribute('title');
    speaker.style.display = readable ? '' : 'none';
    // Sound off: the speaker stays, struck through, until a tap offers the sound.
    const offered = soundOffer.show(bubble, text);
    speakerOff.style.display = !readable && callbacks.readingSilenced() && !offered ? '' : 'none';
    placeBubble();
    placeHand();
    if (!bubble.hidden && !asking && said !== text) {
      said = text;
      callbacks.onPipSay(text, next.mood ?? 'talk');
    }
  }

  /** Where the finger on Pip's button came down. @type {import('../../contracts.js').ScreenPoint | null} */
  let pressed = null;

  /**
   * A tap on Pip: an end to the animal's way out, or the next step of help.
   * @param {MouseEvent} [event] `detail` is 0 when it came from a key
   */
  function askPip(event) {
    const at = event?.detail ? pressed : null;
    pressed = null;
    if (!hud || card || callbacks.skip()) return;
    // A browser rounds a finger on a hole beside Pip to his button: the board gets that tap.
    if (at && callbacks.boardTap?.(at.x, at.y)) return;
    said = '';
    asking = true;
    try {
      coach.askPip();
    } finally {
      asking = false;
    }
    render();
  }

  function tapBubble() {
    if (callbacks.skip()) return;
    soundOffer.tap(said, coach.line?.mood ?? 'talk');
    render();
    // The bubble stays for its offer of sound (the engine's sound-offer.js).
    if (!soundOffer.open) moveAway();
  }

  /** While the card waits: how long still, and how long it has waited. Null when it answers. */
  let waiting = null;
  const tapped = () => { if (waiting) waiting.left = WAIT_S; };

  function answer() {
    waiting = null;
    card?.node.classList.remove('play-card--wait');
    globalThis.document?.removeEventListener?.('pointerdown', tapped, true);
  }

  function wait() {
    waiting = { left: WAIT_S, gone: 0 };
    card.node.classList.add('play-card--wait');
    globalThis.document?.addEventListener?.('pointerdown', tapped, true);
  }

  function removeCard() {
    answer();
    card?.dispose?.();
    card?.node.remove();
    card = null;
  }

  function close() {
    removeCard();
    globalThis.document?.removeEventListener?.('pointerdown', elsewhere, true);
    hud?.node.remove();
    hud = null;
    level = null;
    pip = null;
    said = '';
    coach.stop();
  }

  return {
    start(next, resumed = false, isNew = false) {
      close();
      level = next;
      shows = buttonsFor(next, isNew, resumed);
      now = { canUndo: false, moon: next.moon ? 'flood' : null, open: 0, lifted: false };
      freeing = false;
      held = false;
      lost = false;
      soundOffer = createSoundOffer(callbacks);
      hud = createHud(next, {
        onHome: () => callbacks.onHome(),
        onMoon: () => callbacks.onMoon(),
        onUndo: () => callbacks.onUndo(),
        onRestart: () => callbacks.onRestart(),
        onPip: askPip,
        onBubble: tapBubble,
      });
      hud.bubble.append(soundOffer.node);
      hud.node.classList.toggle('play--left', callbacks.leftHanded());
      // Where the finger really was: the click that follows may carry a rounded point.
      hud.help.addEventListener('pointerdown', (event) => { pressed = { x: event.clientX, y: event.clientY }; });
      root.append(hud.node);
      globalThis.document?.addEventListener?.('pointerdown', elsewhere, true);
      // `canHelp`: whether Pip offers help on this level, for the coach's words.
      const visit = { resumed, isNew, canHelp: shows.help };
      coach.start(next, visit);
      render();
    },
    sync(state) {
      if (!hud) return;
      // A change after the card means the level is being played again.
      removeCard();
      now = state;
      // Once it has come, Step back stays.
      if (state.canUndo && level.id >= 2) shows.undo = true;
      coach.sync(state);
      render();
    },
    turned(turn, seenBefore) {
      coach.turned(turn, seenBefore);
      render();
    },
    refused(why, what) {
      // The same words as last time are said again: it is a new tap.
      said = '';
      coach.refused(why, what);
      render();
    },
    hopeless(on, because) {
      lost = on;
      coach.hopeless(on, because);
      render();
    },
    freeing(animal) {
      freeing = animal !== null;
      if (freeing) lost = false;
      coach.freeing(animal);
      render();
    },
    solved(result) {
      if (!hud) return;
      removeCard();
      const extra = /** @type {{ title?: string, line?: import('./coach.js').CoachLine }} */ (coach.solved(result));
      const words = {
        title: t(extra.title ?? 'play.hooray'),
        line: extra.line ? t(extra.line.key, extra.line.vars) : null,
      };
      card = createPartEnd(result, words, callbacks, placePip) ?? createCard(result, words, callbacks, placePip);
      render();
      hud.node.append(card.node);
      card.primary.focus();
      wait();
      if (result.rest === 'limit') callbacks.onPipSay(t('play.tired'), 'tired');
      else callbacks.onPipSay(card.say ?? words.line ?? words.title, card.mood ?? extra.line?.mood ?? 'cheer');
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
      pip = point;
      safe = readSafe();
      if (!hud) return;
      hud.node.classList.toggle('play--left', callbacks.leftHanded());
      placePip();
      placeBubble();
      placeHand();
    },
    hold(next) {
      held = next;
      coach.hold(next);
      render();
    },
    covers() {
      if (!card) return null;
      // Offsets do not change while the card pops up.
      const { clientWidth, clientHeight } = hud.node;
      const { offsetLeft, offsetTop, offsetWidth } = card.node;
      // At the foot of an upright screen, else beside the board (card.css).
      if (clientWidth <= clientHeight) return { bottom: clientHeight - offsetTop };
      if (offsetLeft > clientWidth / 2) return { right: clientWidth - offsetLeft };
      return { left: offsetLeft + offsetWidth };
    },
    update(dt) {
      if (waiting) {
        waiting.left -= dt;
        waiting.gone += dt;
        if (waiting.left <= 0 || waiting.gone >= LATEST_S) answer();
      }
      if (hud && coach.update(dt)) render();
    },
    close,
  };
}

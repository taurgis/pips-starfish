/**
 * @file What the two lasting rewards look like, instead of the ordinary card. A
 * finished part of ten: a calm card on which its animal swims into the pool, with
 * two ways on of the same size and colour. The last part to be finished ends the
 * journey: the whole pool is on it, and the ways are home and the sea map. A treasure: the ordinary card with the
 * treasure and what the child did. Null gives the ordinary card (`card.js`).
 */

import './part-end.css';
import { t } from '../../i18n/index.js';
import { animalOfPart } from '../../shared/animals.js';
import { el } from '../base/dom.js';
import { icon } from '../base/icons.js';
import { animalName } from '../base/pool-words.js';
import { createCard } from './card.js';
import { createAdded, createMoreTime, createRest, createText } from './rest.js';
import { treasureArt } from './treasure-art.js';

/**
 * `say`: what Pip says aloud with it, `mood`: what he does. `dispose` runs when the card goes.
 * @typedef {{ node: HTMLElement, primary: HTMLElement, say?: string, mood?: import('../../contracts.js').PipMood,
 *   dispose?(): void }} Card
 */

/**
 * @param {import('./card.js').Result} result
 * @param {import('./card.js').Words} words
 * @param {import('../../contracts.js').PlayCallbacks} callbacks
 * @param {() => void} onChange the card holds other things now
 * @returns {Card | null}
 */
export function createPartEnd(result, words, callbacks, onChange) {
  const { earned } = result;
  if (earned && 'part' in earned) return partCard(result, earned.part, callbacks, onChange);
  if (earned && 'feat' in earned) return treasureCard(result, earned.feat, words, callbacks, onChange);
  return null;
}

/** @returns {Card} */
function treasureCard(result, feat, words, callbacks, onChange) {
  const line = t(`pool.did.${feat}`);
  // With the day used up the card stays low: the treasure waits in the pool.
  const tired = result.rest === 'limit';
  const made = createCard(result, tired ? words : { title: t('pool.treasure'), line, picture: treasureArt(feat) }, callbacks, onChange);
  return Object.assign(made, { say: tired ? undefined : line });
}

/** @returns {Card} */
function partCard(result, part, callbacks, onChange) {
  const animal = animalOfPart(part);
  const name = animalName(animal?.name ?? 'octopus', animal?.small);
  // Nothing is left to solve, and nothing comes in a later version.
  const end = result.last && !result.more;
  const title = t(end ? 'play.allDone' : 'pool.newHere');
  const line = end ? t('pool.everyone') : name;
  const picture = el('div', { class: 'play-pool', 'aria-hidden': 'true' });

  const way = (key, art, text, onClick) => el('button', { class: 'btn play-way', 'data-key': key, onClick }, [
    icon(art, 'play'), el('span', { text }),
  ]);

  /** What stands under the picture. It changes when a grown-up adds time. */
  function content(rest, added) {
    const tired = rest === 'limit';
    const nodes = [];
    if (rest) nodes.push(createRest(rest, callbacks));
    else if (added) nodes.push(createAdded());
    const home = way('home', 'home', t(tired ? 'play.home' : 'pool.done'), () => callbacks.onHome());
    // Done for now comes first in reading order; neither is made to look like the thing to do.
    const on = tired ? null : way('next', result.last ? 'globe' : 'next', t(end ? 'play.map' : 'pool.on'),
      () => (result.last ? callbacks.onMap() : callbacks.onNext()));
    nodes.push(el('div', { class: 'play-ways' }, on ? [home, on] : [home]));
    if (tired) nodes.push(createMoreTime(() => callbacks.onMoreTime(goOn)));
    return { nodes, primary: on ?? home };
  }

  let shown = content(result.rest, false);
  const classes = `card play-card play-card--part${end ? ' play-card--end' : ''}`;
  const node = el('div', { class: classes, role: 'dialog', 'aria-label': title }, [
    el('h2', { text: title }),
    picture,
    createText(line, callbacks),
    ...shown.nodes,
  ]);

  let stop = null;
  let gone = false;
  const made = {
    node,
    primary: shown.primary,
    say: `${title} ${line}`,
    // Pip waves the newcomer in, and cheers at the end of the journey.
    mood: /** @type {import('../../contracts.js').PipMood} */ (end ? 'cheer' : 'wave'),
    dispose() {
      gone = true;
      stop?.();
      stop = null;
    },
  };

  // The picture needs its place on the page first.
  queueMicrotask(() => {
    if (!gone) stop = callbacks.showPart?.(picture, part, end) ?? null;
  });

  /** The same card with the way on back. */
  function goOn() {
    for (const old of shown.nodes) old.remove();
    shown = content(null, true);
    node.append(...shown.nodes);
    made.primary = shown.primary;
    shown.primary.focus();
    onChange();
  }

  return made;
}

/**
 * @file What the two lasting rewards look like, instead of the ordinary card,
 * with pips-engine's `ui/play/part-end.js`. A finished part of ten: a calm card on
 * which its animal swims into the pool. The last part to be finished ends the
 * journey: the whole pool is on it, and the ways are home and the sea map. A
 * treasure: the ordinary card with the treasure and what the child did. Null
 * gives the ordinary card (`card.js`).
 */

import './part-end.css';
import { createPartEnd as engineEnd } from 'pips-engine/ui/play/part-end.js';
import { t } from '../../i18n/index.js';
import { animalOfPart } from '../../shared/animals.js';
import { animalName } from '../base/pool-words.js';
import { createCard } from './card.js';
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
  return engineEnd(result, words, callbacks, {
    card: (got, said) => createCard(got, said, callbacks, onChange),
    treasure: (feat) => ({ title: t('pool.treasure'), line: t(`pool.did.${feat}`), picture: treasureArt(feat) }),
    part: (part, end) => {
      const animal = animalOfPart(part);
      return {
        title: t(end ? 'play.allDone' : 'pool.newHere'),
        line: end ? t('pool.everyone') : animalName(animal?.name ?? 'octopus', animal?.small),
      };
    },
    ways: () => ({ done: t('pool.done'), on: t('pool.on') }),
    pictureClass: 'play-pool',
    lastKey: 'next',
    classOf: (end) => (end ? ' play-card--end' : ''),
    wordClass: '',
    onChange,
  });
}

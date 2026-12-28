/**
 * @file What the start screen and the sea map show, worked out from the live
 * levels and the solved level numbers. No DOM.
 */

import { progressOf } from 'pips-engine/ui/walk/progress.js';
import { animalOfPart } from '../../shared/animals.js';
import { LEVELS_PER_PART, isOpen, nextLevel, partOf } from '../../shared/campaign.js';

/** @typedef {Pick<import('../../contracts.js').Level, 'id'|'place'|'dots'>} LiveLevel */
/** @typedef {import('pips-engine/ui/walk/progress.js').Part} Part */

/** Where the child is, and the parts of ten with what is solved in them: the engine's. */
export const { partsOf, waitingLevel } = progressOf({ size: LEVELS_PER_PART, partOf, isOpen, nextLevel });

/** How many animals can sit beside Pip on the start screen. */
const BESIDE_PIP = 3;

/**
 * The animals of the pool that sit beside Pip: the newest first, then those of
 * the parts furthest along. A kind sits there once.
 * @param {Part[]} parts
 * @param {import('../../contracts.js').Earned|null} newest
 */
export function animalsBeside(parts, newest) {
  const finished = parts.filter((part) => part.finished).map((part) => part.part).reverse();
  const last = newest && 'part' in newest && finished.includes(newest.part) ? newest.part : null;
  const order = last === null ? finished : [last, ...finished.filter((part) => part !== last)];
  const names = order.map((part) => animalOfPart(part)?.name).filter(Boolean);
  return [...new Set(names)].slice(0, BESIDE_PIP);
}

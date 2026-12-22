/**
 * @file What the start screen and the sea map show, worked out from the live
 * levels and the solved level numbers. No DOM.
 */

import { animalOfPart } from '../../shared/animals.js';
import { LEVELS_PER_PART, isOpen, nextLevel, partOf } from '../../shared/campaign.js';

/** @typedef {Pick<import('../../contracts.js').Level, 'id'|'place'|'dots'>} LiveLevel */
/** `open`: not solved and can be played. `ahead`: not yet. */
/** @typedef {{ id: number, state: 'done'|'open'|'ahead' }} Slot */
/**
 * `reached`: something of it can be played. `lit`: all ten are solved.
 * @typedef {{ part: number, place: import('../../contracts.js').PlaceName, slots: Slot[],
 *             reached: boolean, lit: boolean }} Part
 */

/** Where the child is: the first level that waits, or null when every live level is solved.
 *  @param {LiveLevel[]} levels @param {number[]} solved */
export function waitingLevel(levels, solved) {
  return levels.every((level) => solved.includes(level.id)) ? null : nextLevel(solved, levels.length);
}

/**
 * The live parts, in playing order.
 * @param {LiveLevel[]} levels in playing order @param {number[]} solved @returns {Part[]}
 */
export function partsOf(levels, solved) {
  const done = new Set(solved);
  /** @type {Map<number, Part>} */
  const parts = new Map();
  for (const { id, place } of levels) {
    const number = partOf(id);
    if (!parts.has(number)) parts.set(number, { part: number, place, slots: [], reached: false, lit: false });
    let state = /** @type {Slot['state']} */ ('ahead');
    if (done.has(id)) state = 'done';
    else if (isOpen(id, solved)) state = 'open';
    parts.get(number).slots.push({ id, state });
  }
  return [...parts.values()].map((part) => ({
    ...part,
    reached: part.slots.some((slot) => slot.state !== 'ahead'),
    lit: part.slots.length === LEVELS_PER_PART && part.slots.every((slot) => slot.state === 'done'),
  }));
}

/** Parts that follow each other in one place make one stretch of the coast.
 *  @param {Part[]} parts */
export function stretches(parts) {
  /** @type {{ place: Part['place'], parts: Part[] }[]} */
  const found = [];
  for (const part of parts) {
    const last = found.at(-1);
    if (last?.place === part.place) last.parts.push(part);
    else found.push({ place: part.place, parts: [part] });
  }
  return found;
}

/** How many animals can sit beside Pip on the start screen. */
const BESIDE_PIP = 3;

/**
 * The animals of the pool that sit beside Pip: the newest first, then those of
 * the parts furthest along. A kind sits there once.
 * @param {Part[]} parts
 * @param {import('../../contracts.js').Earned|null} newest
 */
export function animalsBeside(parts, newest) {
  const lit = parts.filter((part) => part.lit).map((part) => part.part).reverse();
  const last = newest && 'part' in newest && lit.includes(newest.part) ? newest.part : null;
  const order = last === null ? lit : [last, ...lit.filter((part) => part !== last)];
  const names = order.map((part) => animalOfPart(part)?.name).filter(Boolean);
  return [...new Set(names)].slice(0, BESIDE_PIP);
}

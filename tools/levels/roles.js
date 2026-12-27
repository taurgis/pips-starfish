/**
 * @file The ten places of a part (docs/level-plan.md section 3): which role is
 * where, and what each role asks for. Part 1 has its own order
 * (docs/onboarding.md section 2), and so has part 2: there the moon meets the
 * sleeper for the first time, and that pair gets a show of its own too.
 */
import { LEVELS_PER_PART, PARTS, partOf } from '../../src/shared/campaign.js';

/** @typedef {import('../../src/contracts.js').Role} Role */

const ODD = 'show use twist breather stretch sly breather mix peak feast';
const EVEN = 'show use sly stretch breather twist mix breather peak feast';
const FIRST = 'show show use show breather use breather use peak feast';
const SECOND = 'show use sly stretch breather show twist breather peak feast';

/** @returns {Role} the role of a level by its place in the journey */
export function roleOf(/** @type {number} */ id) {
  const part = partOf(id);
  const order = part === 1 ? FIRST : part === 2 ? SECOND : part % 2 ? ODD : EVEN;
  return /** @type {Role} */ (order.split(' ')[(id - 1) % LEVELS_PER_PART]);
}

/** The places that are meant to be easy. The others ask for thinking. */
export const isEasy = (/** @type {Role} */ role) => ['show', 'use', 'breather', 'feast'].includes(role);

/** `extra`: turns of the simulated child above the shortest way, from part 1
 *  to part 20. `pieces`: from part 2 on; a show with a hook or wheel has one
 *  more. */
const ROLES = {
  show: { extra: [[0, 6], [0, 6]], pieces: [2, 2], dots: 1 },
  use: { extra: [[0, 9], [0, 9]], pieces: [2, 3], dots: 1 },
  twist: { extra: [[3, 9], [3, 14]], pieces: [3, 3], dots: 2 },
  breather: { extra: [[0, 9], [0, 9]], pieces: [2, 3], dots: 1 },
  stretch: { extra: [[4, 10], [4, 15]], pieces: [3, 4], dots: 2 },
  sly: { extra: [[4, 11], [4, 17]], pieces: [3, 3], dots: 3 },
  mix: { extra: [[4, 10], [4, 16]], pieces: [3, 4], dots: 2 },
  peak: { extra: [[8, 15], [12, 25]], pieces: [3, 4], dots: 3 },
  feast: { extra: [[0, 12], [0, 12]], pieces: [4, 5], dots: 1 },
};

/**
 * @param {Role} role @param {number} part from 1
 * @returns {{ extra: [number, number], pieces: [number, number], dots: 1|2|3 }}
 */
export function rangeOf(role, part) {
  const { extra: [first, last], pieces, dots } = ROLES[role];
  const t = (part - 1) / (PARTS.length - 1);
  const grown = (/** @type {number} */ i) => Math.round((first[i] + (last[i] - first[i]) * t) * 10) / 10;
  return { extra: [grown(0), grown(1)], pieces: /** @type {[number, number]} */ (pieces), dots: /** @type {1|2|3} */ (dots) };
}

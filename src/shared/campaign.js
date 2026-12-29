/**
 * @file The shape of the game: two hundred levels in twenty parts of ten, each
 * part in one place of the journey (docs/level-plan.md section 2), and which
 * levels are open (docs/design.md section 9). Pure facts.
 */

import { createJourney, oneBehind } from 'pips-engine/shared/journey.js';

/** @typedef {import('../contracts.js').PlaceName} PlaceName */

export const LEVELS_PER_PART = 10;

/** The place of each part, in playing order. */
export const PARTS = Object.freeze(/** @type {PlaceName[]} */ ([
  'reef', 'reef', 'wreck', 'wreck', 'wreck', 'kelp', 'kelp', 'kelp', 'grotto', 'grotto',
  'grotto', 'deep', 'deep', 'deep', 'ice', 'ice', 'ice', 'harbour', 'harbour', 'harbour',
]));
/**
 * A level is open when at most one level before it is unsolved and the first level of its part is solved.
 * None of the first four lessons (wood, iron and the moon, docs/onboarding.md) can be passed over: each of
 * them has to be solved before anything after it opens. A solved level stays open. Play and Next open the
 * first level that waits, the small button on the solved card the second.
 */
export const { partOf, levelAt, isOpen, nextLevel, otherLevel, completedPart, finishedParts } = createJourney({
  size: LEVELS_PER_PART, firstLessons: 4, rule: oneBehind(),
});
/** @returns {PlaceName|undefined} nothing for a level past the journey */
export const placeOf = (levelId) => PARTS[partOf(levelId) - 1];

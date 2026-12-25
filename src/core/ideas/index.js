/**
 * @file The ideas in the rules (docs/architecture.md section 3). Adding one is its file and its own
 * two lines here. The order counts for `wants` alone, where the first answer wins.
 */

import { current } from './current.js';
import { lamp } from './lamp.js';
import { bubble } from './bubble.js';
import { sleeper } from './sleeper.js';
import { bell } from './bell.js';
import { crab } from './crab.js';
import { float } from './float.js';
import { anemone } from './anemone.js';
import { guard } from './guard.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').RuleIdea} RuleIdea */

/** @type {RuleIdea[]} */
export const IDEAS = [
  current,
  lamp,
  bubble,
  sleeper,
  bell,
  crab,
  float,
  anemone,
  guard,
];

/** The ideas that this level uses. @param {Level} level */
export const ideasOf = (level) => IDEAS.filter((idea) => idea.uses(level));

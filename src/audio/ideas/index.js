/**
 * @file The sounds that belong to an idea, one file each. A file exports its sounds by name, in the
 * form of `audio/sounds/board.js`, with everything the tests and the meter need. A new idea adds its
 * own two lines here and nothing anywhere else.
 */
import sleeper from './sleeper.js';
import bubble from './bubble.js';
import bell from './bell.js';
import current from './current.js';
import lamp from './lamp.js';
import crab from './crab.js';
import anemone from './anemone.js';

export const IDEA_SOUNDS = Object.freeze([
  sleeper,
  bubble,
  bell,
  current,
  lamp,
  crab,
  anemone,
]);

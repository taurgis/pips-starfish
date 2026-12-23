/**
 * @file What Pip says about each later idea: one file for each idea and one line
 * here (docs/architecture.md, "An idea"). The common words are in
 * `../coach-messages.js`; a file here only adds what its idea changes.
 *
 * `messages` holds the idea's own texts, `{ nl, en }`. Every hook gives a line
 * whose `key` is a key of those messages, or null to leave it to the common
 * words. The coach decides when.
 *
 * - `say` and `win`: at the start and on the card of the level that brings the
 *   idea (its `lesson.idea` is the idea's `name`). A key in that level's own
 *   `lesson` comes first.
 * - `turned`: after a move, when something of this idea happened. Said only while
 *   the idea is fresh.
 * - `refused`: a tap that could not do anything, such as one on a sleeper.
 * - `hopeless`: it cannot be won and `because` is this idea's name.
 * - `help`: with a step of help, when it points at a thing of this idea.
 *
 * A line is at most six words, or twelve where Pip explains.
 *
 * @typedef {{ key: string, vars?: Record<string, string|number> }} IdeaLine
 * @typedef {{
 *   name: string,
 *   uses: (level: import('../../../contracts.js').Level) => boolean,
 *   messages: { nl: Record<string, any>, en: Record<string, any> },
 *   say?: (level: import('../../../contracts.js').Level) => IdeaLine|null,
 *   win?: (level: import('../../../contracts.js').Level) => IdeaLine|null,
 *   turned?: (turn: import('../../../contracts.js').Turn, level: import('../../../contracts.js').Level) => IdeaLine|null,
 *   refused?: (why: 'covered'|'asleep'|'held'|'full', level: import('../../../contracts.js').Level) => IdeaLine|null,
 *   hopeless?: (level: import('../../../contracts.js').Level) => IdeaLine|null,
 *   help?: (help: import('../../../contracts.js').Help, level: import('../../../contracts.js').Level) => IdeaLine|null,
 * }} CoachIdea
 */

import { sleeper } from './sleeper.js';
import { bell } from './bell.js';
import { hook } from './hook.js';
import { current } from './current.js';
import { lamp } from './lamp.js';
import { bubble } from './bubble.js';
import { crab } from './crab.js';
import { float } from './float.js';
import { anemone } from './anemone.js';

/** In the order in which a child meets them. @type {CoachIdea[]} */
export const IDEAS = [
  sleeper,
  bell,
  hook,
  current,
  lamp,
  bubble,
  crab,
  float,
  anemone,
];

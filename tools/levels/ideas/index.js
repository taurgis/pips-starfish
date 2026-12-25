/**
 * @file What the level tools know about each idea (docs/architecture.md section
 * 3). Adding one is its file and its own two lines here. A level that uses a
 * field or a kind of piece that no file here claims is refused.
 */
import { moon } from './moon.js';
import { sleeper } from './sleeper.js';
import { current } from './current.js';
import { bubble } from './bubble.js';
import { bell } from './bell.js';
import { hook } from './hook.js';
import { lamp } from './lamp.js';
import { crab } from './crab.js';
import { float } from './float.js';
import { anemone } from './anemone.js';
import { guard } from './guard.js';

/** @typedef {import('../../../src/contracts.js').Level} Level */
/** @typedef {import('../../../src/contracts.js').State} State */
/** @typedef {import('../../../src/contracts.js').Move} Move */

/**
 * `fields` of a level and `pieceFields` and `kinds` of a piece that belong to
 * the idea. `inRules: false`: it needs no file in src/core/ideas/. `without`:
 * the same level without it, for rule 3. `look`: it is not there for the puzzle,
 * so rule 3 does not ask it to change anything. `owns`: a move that only this idea
 * has. `put`: put it on a board that the finder drew, or null when it does not
 * fit; an idea without it cannot be searched for yet. `placing`: faults of rule
 * 12. `faults`: other faults of the data. `causes`: for a level, what tells
 * that a dead position is its doing. `shape`: change the drawn pieces before
 * the starfish are placed. `draw`: what a picture of the level shows for it, as
 * SVG.
 *
 * @typedef {{ name: string, fields?: string[], pieceFields?: string[], kinds?: string[],
 *   inRules?: boolean, look?: true, uses(level: Level): boolean, without(level: Level): Level,
 *   owns?(move: Move): boolean, put?(level: Level, R: () => number): Level|null,
 *   shape?(pieces: Level['pieces'], R: () => number): Level['pieces']|null, draw?(level: Level, state: State): string,
 *   placing?(level: Level): string[], faults?(level: Level): string[],
 *   causes?(level: Level): (state: State) => string|null }} ToolIdea
 */

/** @type {ToolIdea[]} */
export const TOOL_IDEAS = [
  moon,
  sleeper,
  current,
  bubble,
  bell,
  hook,
  lamp,
  crab,
  float,
  anemone,
  guard,
];

/** The ideas that this level uses. @param {Level} level */
export const toolIdeasOf = (level) => TOOL_IDEAS.filter((idea) => idea.uses(level));

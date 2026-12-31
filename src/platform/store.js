/**
 * @file The save: what this game keeps, and under which key. The storage itself, with its backup copy,
 * export and restore, is the engine's (`pips-engine/platform/store.js`).
 * The other Pip games live on the same origin: only the key below and its backup are ever read or
 * written, and storage is never cleared.
 *
 * A field that is not listed in `sanitize()` is not stored.
 */

import { count, createFields, isObject } from 'pips-engine/platform/save-fields.js';
import { cleanLog } from 'pips-engine/platform/play-log.js';
import { createStore } from 'pips-engine/platform/store.js';
import { FEATS } from '../core/feats.js';
import { LOCALE_IDS } from '../i18n/index.js';
import { LEVELS_PER_PART } from '../shared/campaign.js';
import { BREAK_CHOICES, LIMIT_CHOICES } from '../shared/play-time.js';
import { DEFAULT_VOLUMES, QUALITY_CHOICES } from '../shared/settings.js';

const KEY = 'pip-starfish.v1';
/** In every copy, and part of its checksum: a copy of another Pip game is refused here, and ours there. */
const GAME = 'pips-starfish';
/** Never raise it on its own: docs/architecture.md, "The save". */
const VERSION = 1;
/** Far above the number of levels, so a newer save is not cut short. */
const HIGHEST_LEVEL = 999;
/** A half-played level with more moves than this is not kept. */
const MOST_MOVES = 500;

/** The fields that every Pip game keeps in the same way. */
const fields = createFields({
  volumes: DEFAULT_VOLUMES, locales: LOCALE_IDS, qualities: QUALITY_CHOICES, limits: LIMIT_CHOICES, breaks: BREAK_CHOICES,
  feats: FEATS, highestLevel: HIGHEST_LEVEL,
});

/** @typedef {import('../contracts.js').Earned} Earned */

/**
 * @typedef {Object} Save
 * @property {number[]} solved solved level numbers; the next level, the sea map and its parts follow from it
 * @property {string[]} feats the clever moments the child has had (`FEATS` in `core/feats.js`), in the order of the first time
 * @property {Earned | null} newest what was earned last
 * @property {Record<string, number>} help how often an idea went well without help, 0 to 9
 * @property {boolean} muted sound starts off, so that nothing plays unasked
 * @property {boolean} soundChosen someone switched the sound on or off themselves
 * @property {{ master: number, music: number, sfx: number }} mix the volume sliders, each from 0 to 1
 *   (`DEFAULT_VOLUMES` in `shared/settings.js`)
 * @property {string} locale only used when `localeChosen`
 * @property {boolean} localeChosen someone picked a language
 * @property {'auto'|'high'|'balanced'|'saver'} quality graphics
 * @property {boolean} calm less motion
 * @property {boolean} extraClear a sea that steps further back, and wider edges
 * @property {boolean} readAloud show the read-aloud buttons
 * @property {boolean} leftHanded buttons on the other side
 * @property {{ limitMin: number, breakEvery: number }} parental daily limit and break reminder, 0 = off
 * @property {{ day: string, seconds: number, bonus: number, levels: number, sinceBreak: number }} playToday today's counters
 * @property {import('pips-engine/platform/play-log.js').PlayLog} playLog the days before today, the last 28 with play
 * @property {boolean} crashReports an adult switched crash reports on
 * @property {boolean} crashPromptDismissed an adult said no to the invitation
 * @property {import('../contracts.js').Halfway | null} halfway the level that was left half played
 */

const spot = (value) => Number.isInteger(value) && value >= 0 && value < 100;

function madeMove(move) {
  if (move === 'again') return true;
  if (!isObject(move)) return false;
  if (move.moon === true) return true;
  return 'pop' in move ? spot(move.pop) : spot(move.from) && spot(move.to);
}

/** The half-played level. A doubtful one is dropped: the level then starts fresh. */
function halfPlayed(input) {
  if (!isObject(input) || !Number.isInteger(input.level) || input.level < 1 || input.level > HIGHEST_LEVEL) return null;
  const moves = Array.isArray(input.moves) ? input.moves : [];
  if (!moves.length || moves.length > MOST_MOVES || !moves.every(madeMove)) return null;
  if (typeof input.of !== 'string' || !/^[0-9a-f]{8}$/.test(input.of)) return null;
  const seen = isObject(input.seen) ? input.seen : {};
  return {
    level: input.level,
    of: input.of,
    // Only when it is there: a save of before stays byte for byte what it was.
    ...(typeof input.at === 'string' && /^[0-9a-f]{8}$/.test(input.at) && { at: input.at }),
    moves: moves.map((move) => (move === 'again' ? move : { ...move })),
    stuck: input.stuck === true,
    seen: {
      turns: count(seen.turns, 9999),
      taps: count(seen.taps, 9999),
      returned: seen.returned === true,
      step: count(seen.step, 3),
      stuck: count(seen.stuck, 9999),
    },
  };
}

/**
 * Any value in, a complete and safe save out. A bad field falls back on its own. The order of the fields
 * is part of the checksum of a save: never sort them.
 *
 * @param {unknown} input
 * @returns {Save}
 */
function sanitize(input) {
  const raw = isObject(input) ? input : {};
  return {
    solved: fields.levels(raw.solved),
    feats: fields.feats(raw.feats),
    newest: fields.newest(raw.newest, 'part', LEVELS_PER_PART),
    help: fields.help(raw.help),
    ...fields.settings(raw),
    halfway: halfPlayed(raw.halfway),
    playLog: cleanLog(raw.playLog),
  };
}

/** The eight things the game does with its save: `pips-engine/platform/store.js` says what each does. */
export const {
  loadStore, readStored, watchStore, saveStore, storageWorks, exportSave, importSave, resetProgress,
} = createStore({
  key: KEY,
  game: GAME,
  version: VERSION,
  sanitize,
  // What starting again empties; the grown-up's choices and today's play time stay.
  fresh: () => ({ solved: [], feats: [], newest: null, help: {}, halfway: null, playLog: {} }),
});

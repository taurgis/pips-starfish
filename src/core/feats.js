/**
 * @file The clever moments of docs/design.md section 8: what a child really did in one visit to a
 * level. A visit lasts from opening a level until it is solved or another one is opened.
 */

import { act, start } from './rules.js';

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').Turn} Turn */
/** @typedef {import('../contracts.js').Earned} Earned */

/**
 * Every clever moment, the rarest first: of the moments of one visit, the first that is new to the
 * child is the one that counts. Only these names are saved. A thinking level has 2 or 3 dots.
 *
 * - `shortest`: a level with 3 dots in the fewest moves there are, without help
 * - `own`: a thinking level solved without help, the pieces leaving in another order than in the plan
 * - `moon`: a thinking level with a moon, solved without help with one tap on the moon
 * - `wake`: a sleeper woken in a thinking level, without help
 * - `crowd`: a thinking level with four pieces or more, without Pip making a move
 * - `double`: a thinking level in which two pieces left in one move, without help
 * - `straight`: a thinking level without a step back and without help
 * - `onward`: solved after it was hopeless three times, without Pip making a move
 */
export const FEATS = Object.freeze(['shortest', 'own', 'moon', 'wake', 'crowd', 'double', 'straight', 'onward']);

/** The move in which each piece left, by its number. */
function leaving(/** @type {Turn[]} */ line) {
  /** @type {Map<number, number>} */
  const when = new Map();
  line.forEach((turn, i) => turn.freed.forEach((gone) => when.set(gone.piece, i)));
  return when;
}

/** Some piece left before another that the plan lets leave first. */
function otherOrder(/** @type {Level} */ level, /** @type {Turn[]} */ line) {
  let at = start(level);
  const plan = level.plan.map((move) => {
    const turn = act(level, at, move);
    at = turn.state;
    return turn;
  });
  const theirs = leaving(plan);
  const mine = [...leaving(line)];
  return mine.some(([a, i]) => mine.some(([b, j]) => i < j && (theirs.get(a) ?? 0) > (theirs.get(b) ?? 0)));
}

/**
 * The game tells a visit what happens: `turned` for every move that was played, Pip's too, `back` and
 * `again` when the session took them, `helped` with the step of each help, `stuck` each time it
 * becomes hopeless.
 * @param {Level} level @param {{ replay?: boolean }} [options] `replay`: it was solved before this
 *   visit, so nothing in it counts
 */
export function createVisit(level, options = {}) {
  /** The turns that led to the position as it is. @type {Turn[]} */
  let line = [];
  /** @type {Turn[][]} */
  const history = [];
  let turns = 0;
  let taps = 0;
  let returned = false;
  let step = 0;
  let stuck = 0;

  const change = (/** @type {Turn[]} */ next) => {
    history.push(line);
    line = next;
  };

  return {
    /** @param {Turn} turn */
    turned(turn) {
      change([...line, turn]);
      turns += 1;
      if ('moon' in turn.move) taps += 1;
    },
    back() {
      line = history.pop() ?? [];
      returned = true;
    },
    again() {
      change([]);
      returned = true;
    },
    /** @param {number} given */
    helped(given) {
      step = Math.max(step, given);
    },
    stuck() {
      stuck += 1;
    },
    /** What was counted and cannot be told from the moves that are left. */
    seen() {
      return { turns, taps, returned, step, stuck };
    },
    /** After the moves of a kept level were made again. @param {ReturnType<typeof this.seen>} was */
    restore(was) {
      ({ turns, taps, returned, step, stuck } = was);
    },
    /** @returns {string[]} the moments of this visit, in the order of `FEATS`; none before it is solved */
    moments() {
      if (options.replay || !line[line.length - 1]?.won) return [];
      const alone = step === 0;
      const thought = level.dots >= 2 && alone;
      /** @type {Record<string, boolean>} */
      const met = {
        shortest: alone && level.dots === 3 && turns === level.plan.length,
        own: thought && otherOrder(level, line),
        moon: thought && !!level.moon && taps === 1,
        wake: thought && line.some((turn) => turn.woken.length > 0),
        crowd: level.dots >= 2 && level.pieces.length >= 4 && step < 3,
        double: thought && line.some((turn) => turn.freed.length >= 2),
        straight: thought && !returned,
        onward: stuck >= 3 && step < 3,
      };
      return FEATS.filter((name) => met[name]);
    },
  };
}

/**
 * The one thing a solved level brings. A finished part goes first, and the moments of that visit wait
 * for their next chance; a moment counts the first time only.
 * @param {{ part: number|null, moments: string[], feats: string[] }} visit `part`: the part that this
 *   level completed; `feats`: what the save holds already
 * @returns {Earned | null}
 */
export function earn({ part, moments, feats }) {
  if (part != null) return { part };
  const feat = moments.find((name) => !feats.includes(name));
  return feat ? { feat } : null;
}

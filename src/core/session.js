/**
 * @file One level being played: the moves, taking them back, and help.
 */

import { act, coveredBy, isHeld, isOpen, isWon, moves } from './rules.js';
import { createStudy } from './solver.js';
import { nextHelp, wakerOf } from './help.js';
import { ideasOf } from './ideas/index.js';

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').State} State */
/** @typedef {import('../contracts.js').Move} Move */
/** @typedef {import('../contracts.js').Session} Session */

/** @param {Move} a @param {Move} b */
function sameMove(a, b) {
  if ('moon' in a) return 'moon' in b;
  if ('pop' in a) return 'pop' in b && a.pop === b.pop;
  return 'to' in b && a.from === b.from && a.to === b.to;
}

/** @param {Level} level @returns {Session} */
export function createSession(level) {
  const study = createStudy(level);
  const first = study.nodes[0].state;
  let state = first;
  /** @type {State[]} */
  const history = [];
  /** What made each of those: a move, or Again. @type {(Move|'again')[]} */
  const made = [];
  /** The step of help that was given last in this position. */
  let step = 0;
  let helped = 0;
  let turns = 0;
  let backs = 0;

  /** Another position: help starts over. */
  const go = (/** @type {State} */ next) => {
    state = next;
    step = 0;
  };

  return {
    level,
    get state() { return state; },
    get solved() { return isWon(level, state); },
    get open() { return level.holes.map((_, hole) => hole).filter((hole) => isOpen(level, state, hole)); },
    covers: (hole) => (state.stars.includes(hole) ? null : coveredBy(level, state, hole)),
    canLift: (hole) => state.stars.includes(hole) && !isHeld(level, state, hole),
    play(move) {
      if (isWon(level, state) || !moves(level, state).some((other) => sameMove(other, move))) return null;
      const turn = act(level, state, move);
      history.push(state);
      made.push(move);
      turns += 1;
      go(turn.state);
      return turn;
    },
    undo() {
      const before = history.pop();
      if (!before) return false;
      made.pop();
      backs += 1;
      go(before);
      return true;
    },
    again() {
      if (state === first) return false;
      history.push(state);
      made.push('again');
      go(first);
      return true;
    },
    think: (ms) => study.run(ms),
    stays: () => (study.hopeless(state) === true ? study.stays(state) : null),
    get hopeless() { return study.hopeless(state); },
    get because() {
      if (study.hopeless(state) !== true) return null;
      const idea = ideasOf(level).find((one) => (one.blames ?? one.lost)?.(level, state));
      return idea?.name ?? null;
    },
    help() {
      const next = /** @type {1|2|3} */ (Math.min(3, step + 1));
      const help = nextHelp(level, state, study, next);
      // a step back is not counted as help: Pip says that by himself too
      if ('step' in help) {
        step = next;
        helped = Math.max(helped, next);
      }
      return help;
    },
    waker: () => wakerOf(level, state, study),
    get helped() { return helped; },
    get turns() { return turns; },
    get backs() { return backs; },
    get moves() { return [...made]; },
    get canUndo() { return history.length > 0; },
  };
}

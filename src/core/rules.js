/**
 * @file The rules (docs/design.md section 3): what hangs still at the start, what a child can do, and
 * everything one move does. A state is never changed in place, and nothing here knows an idea by
 * name. A level is never changed in place either: what was worked out for it is kept.
 */

import { DOWN, FOOT, UP, atStart, middle, samePlace, where, wrap } from './shape.js';
import { coveredBy } from './cover.js';
import { swing } from './swing.js';
import { ideasOf } from './ideas/index.js';

export { coveredBy };

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').State} State */
/** @typedef {import('../contracts.js').Move} Move */
/** @typedef {import('../contracts.js').Turn} Turn */
/** @typedef {import('../contracts.js').Pose} Pose */
/** @typedef {import('../contracts.js').Swing} Swing */
/** @typedef {import('../contracts.js').RuleIdea} RuleIdea */
/** @typedef {import('./swing.js').Peg} Peg */
/** @typedef {import('./swing.js').Swung} Swung */

/** A swing smaller than this is not told to the picture: the piece already rested there. */
const SEEN = 1e-3;

/** @type {Level | null} */
let remembered = null;
/** @type {Map<string, Swung>} the swings of one level, the last one asked about */
let swings = new Map();

function memoOf(/** @type {Level} */ level) {
  if (level !== remembered) {
    remembered = level;
    swings = new Map();
  }
  return swings;
}

const say = (/** @type {number} */ v) => Math.round(v * 1e3);

/** Everything hangs as it wants to, and what no starfish holds leaves. */
function settle(/** @type {Level} */ level, /** @type {State} */ state, /** @type {RuleIdea[]} */ ideas, /** @type {number} */ foot) {
  const memo = memoOf(level);
  /** @type {Peg[]} */
  const pegs = state.stars.map((hole) => ({ at: level.holes[hole], hole, idea: null }));
  for (const idea of ideas) {
    for (const at of idea.pegs?.(level, state) ?? []) pegs.push({ at, hole: null, idea: idea.name });
  }
  const pegNames = pegs.map((peg) => peg.hole ?? `${peg.idea}:${say(peg.at[0])},${say(peg.at[1])}`).sort().join();
  const wet = state.sea === 'flood';

  /** @type {Swing[]} */
  const turns = [];
  /** @type {Turn['freed']} */
  const freed = [];
  const pieces = state.pieces.map((pose, i) => {
    if (!pose) return null;
    const piece = level.pieces[i];
    const floats = wet && piece.kind !== 'iron';
    const holes = piece.holes.map((h) => where(piece, pose, h));
    const holders = state.stars.filter((hole) => holes.some((q) => samePlace(q, level.holes[hole])));
    if (!holders.length) {
      freed.push({ piece: i, to: floats ? 'up' : 'down' });
      return null;
    }
    if (holders.length > 1) return pose;

    const about = level.holes[holders[0]];
    let asked = null;
    let inMiddle = false;
    for (const idea of ideas) {
      asked = idea.wants?.(level, state, i, about) ?? null;
      if (asked !== null) {
        inMiddle = !!idea.turnsInMiddle;
        break;
      }
    }
    // A starfish right in the middle leaves a piece as it is.
    if (!inMiddle) {
      const c = where(piece, pose, middle(piece));
      if (Math.hypot(c[0] - about[0], c[1] - about[1]) < 0.05) return pose;
    }
    const want = asked ?? (floats ? UP : DOWN);
    const key = `${i}|${say(pose[0])},${say(pose[1])},${say(pose[2])}|${pegNames}|${say(want)}|${foot}`;
    let swung = memo.get(key);
    if (!swung) {
      swung = swing(piece, pose, about, want, pegs.filter((peg) => peg.hole !== holders[0]), foot);
      memo.set(key, swung);
    }
    const { peg, by } = swung;
    if (by !== 0 || peg) {
      turns.push({ piece: i, about: holders[0], by, hits: peg?.hole ?? null, ...(peg?.idea && { against: peg.idea }) });
    }
    return swung.pose;
  });
  return { state: { ...state, pieces }, swings: turns, freed };
}

/** Let everything hang still after a move, and let the ideas have their say. */
function finish(/** @type {Level} */ level, /** @type {State} */ before, /** @type {State} */ moved,
  /** @type {Move} */ move, /** @type {RuleIdea[]} */ ideas, /** @type {number} */ foot) {
  const settled = settle(level, moved, ideas, foot);
  /** @type {Turn} */
  let turn = { move, before, ...settled, woken: [], events: [], won: false };
  for (const idea of ideas) if (idea.after) turn = idea.after(level, turn, foot);
  turn.swings = turn.swings.filter((s) => Math.abs(s.by) > SEEN);
  turn.won = isWon(level, turn.state);
  return turn;
}

/**
 * The position in which the level opens: pieces with one starfish already hang as they want to. The
 * ideas see it as a turn with an empty move.
 * @param {Level} level @returns {State}
 */
export function start(level, foot = FOOT) {
  const ideas = ideasOf(level);
  /** @type {State} */
  let state = {
    stars: level.stars.slice(),
    pieces: level.pieces.map(atStart),
    sea: level.sea ?? 'flood',
    air: level.pieces.map((piece) => !!piece.air),
    asleep: (level.asleep ?? []).map((i) => level.stars[i]),
  };
  for (const idea of ideas) {
    if (idea.start) state = { ...state, more: { ...state.more, [idea.name]: idea.start(level) } };
  }
  return finish(level, state, state, /** @type {Move} */ (/** @type {unknown} */ ({})), ideas, foot).state;
}

/** Whether an idea keeps the starfish in this hole where she is. @param {Level} level @param {State} state @param {number} hole */
export const isHeld = (level, state, hole) => ideasOf(level).some((idea) => !!idea.holds?.(level, state, hole));

/** A starfish can go here. @param {Level} level @param {State} state @param {number} hole */
export function isOpen(level, state, hole, foot = FOOT) {
  return !state.stars.includes(hole)
    && coveredBy(level, state, hole, foot) === null
    && !ideasOf(level).some((idea) => !!idea.shuts?.(level, state, hole));
}

/** Everything a child can do here. @param {Level} level @param {State} state @returns {Move[]} */
export function moves(level, state, foot = FOOT) {
  const open = level.holes.map((_, hole) => hole).filter((hole) => isOpen(level, state, hole, foot));
  /** @type {Move[]} */
  const out = [];
  for (const from of state.stars) {
    if (!isHeld(level, state, from)) for (const to of open) out.push({ from, to });
  }
  if (level.moon) out.push({ moon: true });
  for (const idea of ideasOf(level)) out.push(...(idea.moves?.(level, state) ?? []));
  return out;
}

/**
 * Carry out a move that `moves` allows. It is not checked here.
 * @param {Level} level @param {State} state @param {Move} move @returns {Turn}
 */
export function act(level, state, move, foot = FOOT) {
  const ideas = ideasOf(level);
  let moved = state;
  if ('moon' in move) moved = { ...state, sea: state.sea === 'flood' ? 'ebb' : 'flood' };
  else if ('to' in move) moved = { ...state, stars: state.stars.map((hole) => (hole === move.from ? move.to : hole)) };
  for (const idea of ideas) if (idea.act) moved = idea.act(level, moved, move);
  return finish(level, state, moved, move, ideas, foot);
}

/** All pieces are gone, unless an idea says otherwise. @param {Level} level @param {State} state */
export function isWon(level, state) {
  let yes = null;
  for (const idea of ideasOf(level)) {
    const says = idea.won?.(level, state) ?? null;
    if (says === false) return false;
    if (says) yes = true;
  }
  return yes ?? state.pieces.every((pose) => !pose);
}

/** It can never be won again, whatever happens next. @param {Level} level @param {State} state */
export const isLost = (level, state) => ideasOf(level).some((idea) => !!idea.lost?.(level, state));

/**
 * What tells two positions apart. Starfish that changed places give the same position. Places and
 * angles count to 1/40, as they were measured (docs/research/rules.md).
 * @param {Level} level @param {State} state
 */
export function keyOf(level, state) {
  const stars = state.stars.map((hole) => (state.asleep.includes(hole) ? `z${hole}` : `${hole}`)).sort().join();
  const pieces = state.pieces.map((pose, i) => {
    if (!pose) return '-';
    // -PI and PI are the same angle
    const angle = Math.round(wrap(pose[0]) * 40);
    return `${angle === -126 ? 126 : angle},${Math.round(pose[1] * 40)},${Math.round(pose[2] * 40)}${state.air[i] ? 'o' : ''}`;
  }).join(';');
  let key = `${stars}|${pieces}|${state.sea}`;
  for (const idea of ideasOf(level)) {
    key += `|${idea.key ? idea.key(level, state) : JSON.stringify(state.more?.[idea.name] ?? '')}`;
  }
  return key;
}

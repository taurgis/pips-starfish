/**
 * @file Pip's help, one step further each time, always along a shortest way (docs/design.md section 5).
 */

import { act, keyOf, start } from './rules.js';

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').State} State */
/** @typedef {import('../contracts.js').Move} Move */
/** @typedef {import('../contracts.js').Help} Help */
/** @typedef {ReturnType<typeof import('./solver.js').createStudy>} Study */

/** The piece whose swing wakes a sleeper in this turn, or null. */
function wakes(/** @type {import('../contracts.js').Turn} */ turn) {
  return turn.swings.find((swing) => swing.hits !== null && turn.woken.includes(swing.hits))?.piece ?? null;
}

/** For each level: how far along its own plan each position of that plan is. @type {WeakMap<Level, Map<string, number>>} */
const planned = new WeakMap();

/** The rest of the level's own plan, a shortest way, or null when `state` is not on it. */
function alongPlan(/** @type {Level} */ level, /** @type {State} */ state) {
  let along = planned.get(level);
  if (!along) {
    along = new Map();
    let at = start(level);
    for (const [k, move] of level.plan.entries()) {
      along.set(keyOf(level, at), k);
      at = act(level, at, move).state;
    }
    planned.set(level, along);
  }
  const k = along.get(keyOf(level, state));
  return k === undefined ? null : level.plan.slice(k);
}

/**
 * A shortest way from here. While the study is not done, looking for one can stop the picture for
 * a second on a heavy level: on the level's own plan it is not looked for.
 * @param {Level} level @param {State} state @param {Study} study @returns {Move[] | null}
 */
function wayFrom(level, state, study) {
  return (study.done && !study.over ? null : alongPlan(level, state)) ?? study.plan(state);
}

/**
 * The piece that will wake a sleeper on a shortest way, or null when none does or it cannot be won.
 * @param {Level} level @param {State} state @param {Study} study @returns {number | null}
 */
export function wakerOf(level, state, study) {
  let at = state;
  for (const move of wayFrom(level, state, study) ?? []) {
    const turn = act(level, at, move);
    const piece = wakes(turn);
    if (piece !== null) return piece;
    at = turn.state;
  }
  return null;
}

/** The first piece that leaves on this way, or that wakes a sleeper before any leaves. */
function nextToWatch(/** @type {Level} */ level, /** @type {State} */ state, /** @type {Move[]} */ way) {
  let at = state;
  for (const move of way) {
    const turn = act(level, at, move);
    if (turn.freed.length) return turn.freed[0].piece;
    const waker = wakes(turn);
    if (waker !== null) return waker;
    at = turn.state;
  }
  return Math.max(0, at.pieces.findIndex(Boolean));
}

/**
 * @param {Level} level @param {State} state @param {Study} study @param {1|2|3} step
 * @returns {Help} a step back when it cannot be won from here, and also when it is already won
 */
export function nextHelp(level, state, study, step) {
  const way = wayFrom(level, state, study);
  if (!way?.length) return { back: true };
  const [move] = way;
  if (step === 3) return { step: 3, move };
  if (step === 2) return { step: 2, move: 'to' in move ? { from: move.from } : move };
  return { step: 1, piece: nextToWatch(level, state, way) };
}

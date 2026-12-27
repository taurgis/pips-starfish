/**
 * @file Pip's help, one step further each time, always along a shortest way (docs/design.md section 5).
 */

import { act } from './rules.js';

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').State} State */
/** @typedef {import('../contracts.js').Move} Move */
/** @typedef {import('../contracts.js').Help} Help */
/** @typedef {ReturnType<typeof import('./solver.js').createStudy>} Study */

/** The piece whose swing wakes a sleeper in this turn, or null. */
function wakes(/** @type {import('../contracts.js').Turn} */ turn) {
  return turn.swings.find((swing) => swing.hits !== null && turn.woken.includes(swing.hits))?.piece ?? null;
}

/**
 * The piece that will wake a sleeper on a shortest way, or null when none does or it cannot be won.
 * @param {Level} level @param {State} state @param {Study} study @returns {number | null}
 */
export function wakerOf(level, state, study) {
  let at = state;
  for (const move of study.plan(state) ?? []) {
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
  const way = study.plan(state);
  if (!way?.length) return { back: true };
  const [move] = way;
  if (step === 3) return { step: 3, move };
  if (step === 2) return { step: 2, move: 'to' in move ? { from: move.from } : move };
  return { step: 1, piece: nextToWatch(level, state, way) };
}

/**
 * @file Where a finger or a key can aim on the screen: the places the keyboard's
 * ring goes, and whether a tap that landed on Pip's button was meant for the
 * board behind it.
 */

/** @typedef {import('../contracts.js').Board} Board */
/** @typedef {import('../contracts.js').Target} Target */

/**
 * Whether there is a starfish, a hole or a bubble at this point that is nearer to it than Pip is.
 * @param {Board} board @param {number} x @param {number} y CSS pixels
 */
export function nearerThanPip(board, x, y) {
  const target = board.at(x, y);
  if (!target || target === 'pip') return false;
  const off = (/** @type {Target} */ what) => {
    const at = board.screenOf(what);
    return Math.hypot(at.x - x, at.y - y);
  };
  return off(target) < off('pip');
}

/** The least a shaky finger may end from where it aimed, in CSS pixels. */
const SHAKY = 30;

/**
 * How far from her hole a finger may end and still have tapped her: half the way to the next hole.
 * @param {Board} board @param {import('../contracts.js').Level} level @param {number} hole
 */
export function tapReach(board, level, hole) {
  const here = board.screenOf({ hole });
  const next = level.holes.map((_, other) => {
    if (other === hole) return Infinity;
    const there = board.screenOf({ hole: other });
    return Math.hypot(there.x - here.x, there.y - here.y) || Infinity;
  });
  const nearest = Math.min(...next);
  return Math.max(SHAKY, Number.isFinite(nearest) ? nearest / 2 : 0);
}

/**
 * Where the keyboard can tap: every starfish and bubble, and the open holes when one is up.
 * @param {Board} board @param {import('../contracts.js').Session} session @param {boolean} lifted
 */
export function stopsOf(board, session, lifted) {
  const { state, open } = session;
  return [
    ...state.stars.map((hole) => board.screenOf({ star: hole })),
    ...(lifted ? open.map((hole) => board.screenOf({ hole })) : []),
    ...state.air.flatMap((air, piece) => (air && state.pieces[piece] ? [board.screenOf({ bubble: piece })] : [])),
  ];
}

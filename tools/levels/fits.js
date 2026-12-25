/** @file Rule 10: the level fits the board and the screen. */
import { atStart, outline, where } from '../../src/core/shape.js';
import { BOARD } from './limits.js';

/** @typedef {import('../../src/contracts.js').Level} Level */
/** @typedef {import('../../src/contracts.js').State} State */

const near = (/** @type {number} */ a, /** @type {number} */ b) => a <= b + 1e-6;
const spot = (/** @type {number[]} */ [x, y]) => `[${x}, ${y}]`;

/** The faults that the drawing alone shows. */
export function boardFaults(/** @type {Level} */ level) {
  const out = [];
  level.holes.forEach((a, i) => {
    if (!near(Math.abs(a[0]), BOARD.x) || !near(Math.abs(a[1]), BOARD.y)) out.push(`hole ${spot(a)} lies outside the board`);
    for (const b of level.holes.slice(i + 1)) {
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) < BOARD.apart - 1e-6) out.push(`holes ${spot(a)} and ${spot(b)} lie closer than ${BOARD.apart}`);
    }
  });
  // The guard, her hole and her piece are one more of each.
  const more = level.guard ? 1 : 0;
  if (level.pieces.length > BOARD.pieces + more) out.push(`more than ${BOARD.pieces + more} pieces`);
  if (level.stars.length > BOARD.stars + more) out.push(`more than ${BOARD.stars + more} starfish`);
  if (level.holes.length > BOARD.holes + more) out.push(`more than ${BOARD.holes + more} holes`);
  const [x, y, radius] = level.window;
  const ring = radius * BOARD.porthole + BOARD.ring;
  for (const hole of level.holes) {
    if (Math.hypot(hole[0] - x, hole[1] - y) < ring - 1e-6) out.push(`hole ${spot(hole)} lies on the porthole`);
  }
  return out;
}

/** The share of a line through points that lies outside the heights `low` to `high`. */
export function shareOutside(/** @type {[number, number][]} */ line, [low, high] = BOARD.sideways) {
  const STEPS = 20;
  let out = 0;
  let all = 0;
  for (let i = 1; i < line.length; i += 1) {
    const [a, b] = [line[i - 1], line[i]];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]) / STEPS;
    for (let k = 0; k < STEPS; k += 1) {
      const y = a[1] + ((b[1] - a[1]) * (k + 0.5)) / STEPS;
      if (y < low || y > high) out += long;
      all += long;
    }
  }
  return all ? out / all : 0;
}

/** What is wrong with one position in which everything hangs still, or ''. */
export function reachFault(/** @type {Level} */ level, /** @type {State} */ state) {
  for (let i = 0; i < state.pieces.length; i += 1) {
    const pose = state.pieces[i];
    if (!pose) continue;
    const piece = level.pieces[i];
    const { line, r } = outline(piece);
    const now = line.map((p) => where(piece, pose, p));
    if (now.some(([x]) => !near(Math.abs(x) + r, BOARD.reachX))) return `piece ${i} can reach further than ${BOARD.reachX} sideways`;
    if (now.some(([, y]) => !near(Math.abs(y) + r, BOARD.reachY))) return `piece ${i} can reach further than ${BOARD.reachY} up or down`;
    if (shareOutside(now) > 0.5) return `piece ${i} can stick out more than half of its length on a screen on its side`;
  }
  return '';
}

/** How a level is drawn: every piece as it hangs at the start. */
export const drawn = (/** @type {Level} */ level) => level.pieces.map((piece) => atStart(piece));

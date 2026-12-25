/**
 * @file A guard for a board: a porthole that keeps clear of its holes, and one more piece over it
 * that a starfish holds in her middle, so that it stays level at flood and ebb (rule 13).
 */
import { HALF, atStart, distance } from '../../src/core/shape.js';
import { start } from '../../src/core/rules.js';
import { analyse } from './analyse.js';
import { BOARD } from './limits.js';
import { EYES, OVER_MIDDLE } from './porthole.js';

/** @typedef {import('../../src/contracts.js').Level} Level */
/** @typedef {import('../../src/contracts.js').Point} Point */
/** @typedef {import('../../src/contracts.js').Piece} Piece */

/** How many of the places that look right are checked in full. */
const TRIES = 24;
const RADII = [1, 0.9, 0.8];
/** How far to the side of the porthole her starfish sits, how far down, and half the piece. */
const SIDES = [1.25, -1.25, 1.5, -1.5, 1, -1];
const DOWN = [0, -0.25, -0.4, 0.25];
const HALVES = [1.25, 1, 1.5];

const apart = (/** @type {number[]} */ a, /** @type {number[]} */ b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** The portholes that no hole of the board is on. @returns {[number, number, number][]} */
function portholes(/** @type {Level} */ level) {
  const out = [];
  for (const r of RADII) {
    const far = r * BOARD.porthole + BOARD.ring;
    for (let y = -2.25; y <= 2; y += 0.5) {
      for (let x = -1.5; x <= 1.5; x += 0.5) {
        if (Math.abs(x) + 1.13 * r > 2.55 || y + 1.13 * r > 3.05) continue;
        if (level.holes.every((hole) => apart(hole, [x, y]) >= far)) out.push(/** @type {[number, number, number]} */ ([x, y, r]));
      }
    }
  }
  return out;
}

/** Whether a piece held at `held` lies well over this porthole and leaves the eyes and holes free. */
function fits(/** @type {Level} */ level, /** @type {[number, number, number]} */ window, /** @type {Point} */ held, /** @type {Piece} */ piece) {
  const [x, y, r] = window;
  const [low, high] = EYES[level.animal];
  const pose = atStart(piece);
  return Math.abs(held[0]) <= BOARD.x && Math.abs(held[1]) <= BOARD.y && apart(held, window) >= r * BOARD.porthole + BOARD.ring
    && level.holes.every((hole) => apart(hole, held) >= BOARD.apart && distance(hole, piece, pose) >= HALF * 0.75)
    && distance([x, y], piece, pose) <= OVER_MIDDLE && distance([x, y + (r * (low + high)) / 2], piece, pose) > 0.05;
}

/** Every board with a guard that looks right, the nearest to the drawn porthole first. */
function guarded(/** @type {Level} */ level) {
  const out = [];
  const poses = start(level).pieces;
  for (const window of portholes(level)) {
    const [x, y] = window;
    for (const side of SIDES) {
      for (const down of DOWN) {
        for (const half of HALVES) {
          const held = /** @type {Point} */ ([x + side, y + down]);
          /** @type {Piece} */
          const piece = { kind: level.id % 2 ? 'iron' : 'wood', holes: [[held[0] - half, held[1]], held, [held[0] + half, held[1]]] };
          if (!fits(level, window, held, piece)) continue;
          if (level.pieces.some((other, i) => poses[i] && distance(held, other, poses[i]) < 0.21)) continue;
          out.push({ window, held, piece, far: apart(window, level.window) });
        }
      }
    }
  }
  return out.sort((a, b) => a.far - b.far);
}

/**
 * @param {Level} level a board that passes every rule but rule 13
 * @returns {{ level: Level, result: ReturnType<typeof analyse> } | null} the board with a guard that
 *   passes them all, its plan with it
 */
export function withGuard(level) {
  for (const { window, held, piece } of guarded(level).slice(0, TRIES)) {
    const { plan: _, ...board } = level;
    /** @type {Level} */
    const next = /** @type {any} */ ({
      ...board,
      window,
      pieces: [piece, ...level.pieces],
      holes: [...level.holes, held],
      stars: [...level.stars, level.holes.length],
      guard: { piece: 0, hole: level.holes.length },
      ...(level.lamp === undefined ? {} : { lamp: level.lamp + 1 }),
    });
    const result = analyse(next, { quick: true, fill: true });
    if (!result.failures.length && result.facts && result.seen) return { level: next, result };
  }
  return null;
}

/**
 * @file Where the things a finger can land on are, and which one it landed on: the nearest within
 * reach, so that a finger never has to aim.
 */

import { moonSpot } from '../places/anchors.js';
import { PIP_AT, PIP_MIDDLE } from './host.js';
import { middleOf } from './picture.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').State} State */
/** @typedef {import('../../contracts.js').Target} Target */

/** How near a finger has to be, in CSS pixels, and never less than half a step. */
const REACH = 30;
/** How far round Pip a finger finds him, in world units. */
const PIP_REACH = 0.75;

/**
 * @param {Object} deps
 * @param {() => Level|null} deps.level @param {() => State|null} deps.state
 * @param {ReturnType<typeof import('./fit.js').createFit>} deps.fit
 * @param {ReturnType<typeof import('./fingers.js').createFingers>} deps.fingers
 * @param {import('./picture.js').Picture} deps.picture
 */
export function createTargets({ level, state, fit, fingers, picture }) {
  /** Where a target is, in the world. @param {Target} what @returns {[number, number]} */
  function spot(what) {
    if (what === 'pip') return [PIP_AT[0], PIP_AT[1] + PIP_MIDDLE];
    if (what === 'friend') {
      const [x, y] = level()?.window ?? [0, 0];
      return [x, y];
    }
    if (what === 'moon') {
      const [x, y] = moonSpot(fit.aspect);
      return [x, y];
    }
    const here = level();
    if (!here) return [0, 0];
    if ('star' in what) return here.holes[what.star];
    if ('hole' in what) return here.holes[what.hole];
    const set = picture.bubbles[what.bubble];
    if (set) return set;
    const pose = state().pieces[what.bubble];
    return pose ? middleOf(here, what.bubble, pose) : [0, 0];
  }

  /** @returns {Target|null} the nearest thing within reach of a finger on the glass */
  function at(x, y) {
    const here = level();
    const now = state();
    if (!here || !now) return null;
    const [bx, by] = fit.toBoard(x, y);
    let best = null;
    let near = Math.max(REACH / fit.scale, 0.5);
    const look = (/** @type {Target} */ target, /** @type {[number, number]} */ [tx, ty]) => {
      const off = Math.hypot(tx - bx, ty - by);
      if (off <= near) {
        near = off;
        best = target;
      }
    };
    for (let hole = 0; hole < here.holes.length; hole += 1) {
      look(now.stars.includes(hole) ? { star: hole } : { hole }, here.holes[hole]);
    }
    // The one that is up is above her hole: she counts there too.
    const held = fingers.held;
    if (held) look({ star: held.hole }, [held.x, held.y]);
    now.air.forEach((air, piece) => { if (air && now.pieces[piece]) look({ bubble: piece }, spot({ bubble: piece })); });
    if (!best && here.moon) {
      const [mx, my, r] = moonSpot(fit.aspect);
      if (Math.hypot(mx - bx, my - by) <= Math.max(r * 1.5, near)) return 'moon';
    }
    if (!best) {
      const [px, py] = spot('pip');
      if (Math.hypot(px - bx, py - by) <= Math.max(PIP_REACH, near)) return 'pip';
    }
    // Last of all: what moves the level comes first, also where it lies over the glass.
    if (!best) {
      const [wx, wy, r] = here.window;
      if (Math.hypot(wx - bx, wy - by) <= r) return 'friend';
    }
    return best;
  }

  return { spot, at };
}

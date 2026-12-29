/**
 * @file The finger on the board and what waits for it (docs/game-feel.md of the
 * engine, GF2 and GF3). Every touch is answered, also one that comes while a turn
 * still moves. Such a finger or button waits: the picture is not cut, the rest of
 * it goes by quicker, and then what was asked starts. In calm motion nothing
 * waits, and a finger cuts. Where a touch has no answer of its own a ring shows
 * under it, with a very soft tick.
 */

import { createWaiting } from 'pips-engine/feel/hurry.js';
import { guard } from 'pips-engine/app/guard.js';

/**
 * @param {Object} deps
 * @param {import('../contracts.js').Board} deps.board
 * @param {ReturnType<typeof import('./touch.js').createTouch>} deps.touch what a finger does once nothing moves
 * @param {{ ring(x: number, y: number): void, tick(): void }} deps.marks
 * @param {() => boolean} deps.shown a level is on the screen
 * @param {() => boolean} deps.open it is not yet solved
 * @param {() => boolean} deps.moving the picture of a turn runs
 * @param {() => boolean} deps.fresh what moves is new: it is shown at its own pace
 * @param {(quiet: () => void) => boolean} deps.skip the tap was for the end of a level; `quiet` is
 *   called when there is nothing to see of it
 * @param {() => void} deps.cut brings the picture to rest at once
 */
export function createAnswer({ board, touch, marks, shown, open, moving, fresh, skip, cut }) {
  /** A finger that the game takes. @returns {boolean} it took something */
  function take(x, y) {
    guard(() => board.hand(null));
    return touch.down(x, y);
  }
  /** A finger that waited went far enough to drag (`TapInput` says so by moving it). */
  let dragged = false;
  const waiting = createWaiting({
    down: (x, y) => { dragged = false; take(x, y); },
    move: (x, y) => { dragged = true; touch.move(x, y); },
    up: (x, y) => touch.up(x, y, dragged),
  });

  /** A finger or a button that comes now has to wait. */
  const waits = () => moving() && board.calm !== true;

  function hurry() {
    if (waits() && !fresh()) guard(() => board.hurry());
  }

  function mark(x, y) {
    marks.ring(x, y);
    marks.tick();
  }

  /** A finger that is answered at once: a mark where nothing on the board answers it. */
  function felt(x, y) {
    let target = null;
    guard(() => { target = board.at(x, y); });
    // A hole speaks only to a starfish that is up.
    const silent = !target || (typeof target === 'object' && 'hole' in target && touch.lifted === null);
    if (silent) mark(x, y);
  }

  return {
    waits,
    hurry,
    /** A finger comes down. @returns {boolean} it took something */
    down(x, y) {
      if (skip(() => mark(x, y)) || !shown()) return false;
      if (waits()) {
        waiting.down(x, y);
        mark(x, y);
        hurry();
        return true;
      }
      cut();
      felt(x, y);
      return open() && take(x, y);
    },
    move(x, y) {
      if (!waiting.move(x, y) && open()) touch.move(x, y);
    },
    up(x, y, moved) {
      if (!waiting.up(x, y) && open()) touch.up(x, y, moved);
    },
    /** The system took the finger away. */
    cancel() {
      waiting.cancel();
      if (open()) touch.cancel();
    },
    /** A button that has to wait. @param {() => void} act */
    later(act) {
      waiting.later(act);
      hurry();
    },
    /** Does the oldest thing that waits. @returns {boolean} there was one */
    next: () => waiting.next(),
    /** The picture has come to rest: what waited is done, for as long as nothing moves again. */
    drain() {
      let did = true;
      while (did && open() && !moving()) did = waiting.next();
      if (waiting.size) hurry();
    },
    /** The level is solved or left. */
    clear: () => waiting.clear(),
  };
}

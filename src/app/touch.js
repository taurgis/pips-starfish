/**
 * @file What one finger does on the board (docs/design.md section 5): a tap on a
 * starfish lifts her, a tap on an open hole sends her there, and dragging does
 * the same. A tap on the animal behind the porthole only makes it wave. It keeps which starfish is up. It never changes the level itself:
 * a move goes to the game.
 */

import { guard } from 'pips-engine/app/guard.js';

/** @typedef {import('../contracts.js').Target} Target */

/** The same thing under the finger. @param {Target|null} a @param {Target|null} b */
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/**
 * @param {Object} deps
 * @param {import('../contracts.js').Board} deps.board
 * @param {() => import('../contracts.js').Session|null} deps.session
 * @param {(move: import('../contracts.js').Move) => void} deps.play
 * @param {(why: 'covered'|'asleep'|'held'|'full'|'shut', what: { star: number }|{ piece: number }|null) => void} deps.refused
 * @param {() => void} deps.changed a starfish went up or down
 * @param {() => void} deps.lifting
 * @param {(x: number, y: number, hole: number) => boolean} deps.atHome this point is still at that hole
 * @param {() => void} deps.moon a tap on the moon in the sky
 */
export function createTouch({ board, session, play, refused, changed, lifting, atHome, moon }) {
  /** @type {number|null} the hole of the starfish that is up */
  let lifted = null;
  /** The finger that is down: what it landed on, and whether that starfish was up before. */
  let finger = null;

  /** What the board answers, or nothing when it fails: a finger never ends a level. */
  function ask(question) {
    let answer = null;
    guard(() => { answer = question(); });
    return answer;
  }

  function putBack() {
    if (lifted === null) return;
    lifted = null;
    guard(() => board.drop());
    changed();
  }

  /** A finger landed on a starfish: up she comes, or she says why not. */
  function takeUp(hole) {
    const now = session();
    if (lifted === hole) return true;
    putBack();
    if (now.state.asleep.includes(hole)) {
      refused('asleep', { star: hole });
      // Not only that she sleeps, also what can wake her: that piece glows.
      const piece = now.waker?.() ?? null;
      if (piece !== null) guard(() => board.help({ step: 1, piece }));
      return false;
    }
    const { open } = now;
    if (open.length && !now.canLift(hole)) {
      refused('held', { star: hole });
      return false;
    }
    lifted = hole;
    guard(() => board.help(null));
    guard(() => board.lift(hole, open));
    lifting();
    changed();
    // She comes up, but there is nowhere to go: only the moon or Step back helps now.
    if (!open.length) refused('full', null);
    return true;
  }

  /** A finger on a hole, with a starfish up. */
  function sendTo(hole) {
    const now = session();
    if (lifted === null) return;
    if (now.open.includes(hole)) {
      play({ from: lifted, to: hole });
      return;
    }
    const piece = now.covers(hole);
    if (piece !== null) refused('covered', { piece });
    // Empty and closed all the same: an idea keeps it shut, and shows that itself.
    else if (!now.state.stars.includes(hole)) refused('shut', null);
  }

  return {
    get lifted() { return lifted; },
    /** The position is another one now, and the board shows it: nothing is up. */
    reset() {
      lifted = null;
      finger = null;
    },
    putBack,
    /** @returns {boolean} the finger took something */
    down(x, y) {
      const target = ask(() => board.at(x, y));
      finger = null;
      if (!target || target === 'pip') return false;
      if (target === 'moon' || target === 'friend') {
        finger = { drag: null, target };
      } else if ('star' in target) {
        const was = lifted === target.star;
        if (takeUp(target.star)) finger = { drag: target.star, was, left: false };
      } else if (!('hole' in target) || lifted !== null) {
        // With nobody up a hole has nothing to say: a thumb that rests there takes nothing.
        finger = { drag: null, target };
      }
      return Boolean(finger);
    },
    /** The finger moved far enough to be dragging. */
    move(x, y) {
      if (finger?.drag === null || finger?.drag === undefined || lifted !== finger.drag) return;
      // Once it has been well away from her hole it is a drag, wherever it ends.
      finger.left ||= !atHome(x, y, finger.drag);
      ask(() => board.carry(x, y));
    },
    up(x, y, moved) {
      const was = finger;
      finger = null;
      if (!was) return;
      if (was.drag !== null) {
        if (lifted !== was.drag) return;
        if (!moved) {
          // a tap on the starfish that was up puts her back
          if (was.was) putBack();
          return;
        }
        const over = ask(() => board.carry(x, y));
        if (over !== null) play({ from: was.drag, to: over });
        // A shaky tap: it never left her hole, so it counts as the tap it was meant to be.
        else if (was.left || !atHome(x, y, was.drag) || was.was) putBack();
        else guard(() => board.lift(was.drag, session().open));
        return;
      }
      // A shaky finger still counts, as long as it ends where it began.
      if (moved && !same(ask(() => board.at(x, y)), was.target)) return;
      if (was.target === 'moon') moon();
      else if (was.target === 'friend') guard(() => board.greet());
      else if ('hole' in was.target) sendTo(was.target.hole);
      else if ('bubble' in was.target) play({ pop: was.target.bubble });
    },
    /** The system took the finger away: the starfish goes back. */
    cancel() {
      const was = finger;
      finger = null;
      if (was && was.drag !== null) putBack();
    },
  };
}

/**
 * @file Looking ahead while a level is played: it says once that it cannot be won
 * from here, lights the way back, and lets the piece that is stuck sag.
 */

import { createSag } from './sag.js';

/** Thinking between two frames, in milliseconds: less while something moves. */
const THINK_IDLE_MS = 12;
const THINK_MS = 4;

/**
 * @param {Object} deps
 * @param {(pieces: number[]) => void} deps.sag
 * @param {(name: 'stuck') => void} deps.sound
 * @param {Pick<import('../contracts.js').PlayUi, 'hopeless'>} deps.ui
 */
export function createHopeless({ sag: show, sound, ui }) {
  const sag = createSag(show);
  /** Whether the game has said that it cannot be won from here. */
  let told = false;

  return {
    /** Another level is on the screen. */
    reset() {
      told = false;
    },
    /**
     * Look at a few more positions.
     * @param {{ session: import('../contracts.js').Session, visit: { stuck(): void }, stuck: boolean }} play
     * @param {boolean} moving a turn's picture is still running: the picture first, then the words
     */
    think(play, moving) {
      const { session, visit } = play;
      session.think(moving ? THINK_MS : THINK_IDLE_MS);
      if (moving) return;
      const stuck = session.hopeless === true;
      sag(session, stuck);
      if (stuck === told) return;
      told = stuck;
      // A level that was left stuck does not count as stuck again.
      if (stuck && !play.stuck) {
        visit.stuck();
        sound('stuck');
      }
      play.stuck = stuck;
      ui.hopeless(stuck, stuck ? session.because : null);
    },
  };
}

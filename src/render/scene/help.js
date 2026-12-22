/**
 * @file The three steps of help on the board: the piece that can go next glows, then what has to
 * move gets a halo. The third step is a move, which the game plays.
 */

import { moonSpot } from '../places/anchors.js';
import { middleOf } from './picture.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Help} Help */
/** @typedef {import('./picture.js').Picture} Picture */

export function createHelp() {
  /** @type {Help|null} */
  let now = null;

  return {
    /** @param {Help|null} help */
    show(help) {
      now = help;
    },
    get active() { return now !== null; },
    /**
     * @param {Level} level @param {Picture} out already laid with what moves
     * @param {number} aspect of the screen, for where the moon hangs
     */
    apply(level, out, aspect) {
      if (!now || 'back' in now) return;
      if (now.step === 1) {
        if (out.pieces[now.piece]?.there) out.glow = now.piece;
        return;
      }
      if (now.step !== 2) return;
      const { move } = now;
      if ('from' in move) {
        const hole = level.holes[move.from];
        const star = out.stars.find((one) => Math.hypot(one.x - hole[0], one.y - hole[1]) < 0.3);
        if (star) out.halo = { x: star.x, y: star.y };
      } else if ('moon' in move) {
        const [x, y] = moonSpot(aspect);
        out.halo = { x, y };
      } else {
        const shown = out.pieces[move.pop];
        if (!shown?.there) return;
        const [x, y] = out.bubbles[move.pop] ?? middleOf(level, move.pop, shown.pose);
        out.halo = { x, y };
      }
    },
  };
}

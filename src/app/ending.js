/**
 * @file What happens when a level is solved: the animal gets out, everybody
 * cheers, the card comes a moment later, and a finished part ends calmly. A tap
 * during the way out lets the rest of it go by quicker (in calm motion it ends
 * it), and a tap during the party brings the card.
 */

import { createParty } from 'pips-engine/feel/party.js';
import { guard, waited } from 'pips-engine/app/guard.js';

/** For this long after the last move a tap does not end the animal's way out: a child who is still
 *  tapping would miss it, and the card with it. In seconds. */
const KEEP_S = 0.8;

/**
 * @param {Object} deps
 * @param {import('../contracts.js').Board} deps.board
 * @param {() => import('../contracts.js').PlayUi} deps.ui
 * @param {(name: import('../contracts.js').SoundName) => void} deps.sound
 */
export function createEnding({ board, ui, sound }) {
  /** The animal is getting out, and for how long now. */
  let freeing = false;
  let freeFor = 0;
  /** The time between the way out and the card. */
  const party = createParty();
  /** Counts up when the level is left, so that what was on its way knows that it is over. */
  let run = 0;

  return {
    /** The card has not come yet. */
    get busy() { return freeing || party.waiting; },
    /** The level is left or another one starts. */
    cancel() {
      run += 1;
      freeing = false;
      party.drop();
    },
    /**
     * A tap, on the board or on Pip.
     * @param {() => void} [quiet] called when the tap is taken and nothing is seen of it
     * @returns {boolean} it was for the end of the level
     */
    skip(quiet = () => {}) {
      if (!freeing) return party.skip();
      if (freeFor < KEEP_S) quiet();
      else if (board.calm === true) {
        freeing = false;
        guard(() => board.skip());
      } else {
        quiet();
        guard(() => board.hurry());
      }
      return true;
    },
    /**
     * @param {Parameters<import('../contracts.js').PlayUi['freeing']>[0]} animal
     * @param {Parameters<import('../contracts.js').PlayUi['solved']>[0]} result
     * @param {(cue: import('../contracts.js').Cue, detail?: import('../contracts.js').CueDetail) => void} cue
     * @param {() => void} shown the card is up: fit the board round it
     */
    async start(animal, result, cue, shown) {
      const mine = run;
      freeing = true;
      freeFor = 0;
      ui().freeing(animal);
      await waited(() => board.free(cue));
      if (mine !== run) return;
      freeing = false;
      sound('solved');
      guard(() => board.party());
      party.start(async () => {
        ui().freeing(null);
        ui().solved(result);
        shown();
        const { earned } = result;
        if (!earned) return;
        if ('feat' in earned) {
          sound('treasure');
          return;
        }
        // A finished part ends calmly.
        await waited(() => board.rest());
        if (mine === run) sound('pool');
      }, { calm: board.calm === true });
    },
    /** @param {number} dt */
    update(dt) {
      if (freeing) freeFor += dt;
      party.step(dt);
    },
  };
}

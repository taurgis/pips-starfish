/**
 * @file The end of a level on the board: the sea that comes back before the
 * animal can swim, the party, and the clock that lets a move or the way out go by
 * quicker while a finger or a button waits (docs/architecture.md, "The board").
 */

import { createHurry } from 'pips-engine/feel/hurry.js';
import { starDepth } from '../figures/layout.js';
import { TIDE } from '../sea/index.js';
import { RISE_S } from './friend.js';
import { tideRange } from './turning.js';

/**
 * @param {import('./frame.js').Now} now
 * @param {Object} deps
 * @param {ReturnType<typeof import('./friend.js').createFriend>} deps.friend
 * @param {{ mood(mood: 'cheer'): void }} deps.host
 * @param {{ cheer(star: number): void }} deps.stars
 * @param {ReturnType<typeof import('./picture.js').createPicture>} deps.picture
 * @param {ReturnType<typeof import('./party.js').createPartyShow>} deps.festive
 * @param {(what: string, run: () => void) => unknown} deps.safely
 * @param {() => void} deps.still what hangs free in the state that is shown now
 */
export function createFinale(now, { friend, host, stars, picture, festive, safely, still }) {
  const rush = createHurry();

  /** The sea is back and stays. */
  function flooded() {
    if (!now.rise) return;
    now.rise = null;
    now.shown = { ...now.shown, sea: 'flood' };
    still();
  }

  return {
    rush,
    flooded,
    /** The sea is out and comes back first. @param {number} top the upper edge of the picture */
    comeBack(top) {
      const [from, to] = tideRange(TIDE.ebb, TIDE.flood, top);
      now.rise = { from, to, t: 0 };
    },
    /** @param {number} dt */
    update(dt) {
      if (!now.rise) return;
      now.rise.t += dt;
      if (now.rise.t >= RISE_S) flooded();
    },
    /** Everybody cheers, and stars burst from the way out first. */
    party() {
      safely('host', () => host.mood('cheer'));
      for (let i = 0; i < picture.stars.length; i += 1) stars.cheer(i);
      const { level } = now;
      if (!level) return;
      const out = friend.spot ?? level.window;
      const z = starDepth(level.pieces.length) + 0.3;
      const places = [out, ...picture.stars.map((star) => [star.x, star.y])]
        .map(([x, y]) => /** @type {[number, number, number]} */ ([x, y, z]));
      safely('party', () => festive.party(places, now.calm));
    },
    /** A finger or a button waits: the rest of the move, or of the way out, goes by quicker. */
    hurry() {
      if (now.calm) return;
      if (now.turning) rush.start(now.turning.long - now.turning.timeline.time);
      else if (friend.moving) rush.start(friend.left);
    },
  };
}

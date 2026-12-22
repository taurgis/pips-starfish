/**
 * @file Two short movements that only the picture knows: from one position to another without a
 * story, for a step back, and the arrival of a new level. The rules are already there, so a finger is
 * answered at once.
 */

import { clamp01, pop, smooth } from './motion.js';

/** @typedef {import('./picture.js').Picture} Picture */

const BACK_S = 0.3;
const BACK_CALM_S = 0.2;
const SEA_S = 0.55;
export const ARRIVE_S = 0.42;

/** The short way round from one angle to another. */
const turnBy = (/** @type {number} */ from, /** @type {number} */ to) => {
  const d = (to - from) % (Math.PI * 2);
  return d > Math.PI ? d - Math.PI * 2 : d < -Math.PI ? d + Math.PI * 2 : d;
};

export function createGlide() {
  /** @type {{ stars: number[][], pieces: (number[]|null)[], sea: number, t: number, long: number, calm: boolean }|null} */
  let back = null;
  /** Seconds since the level came in, or null. */
  let arriving = null;

  return {
    get busy() { return back !== null || arriving !== null; },
    stop() {
      back = null;
      arriving = null;
    },
    /** Remember the picture as it is now, before another one is painted.
     * @param {Picture} now @param {boolean} calm */
    from(now, calm, seaTop) {
      back = {
        stars: now.stars.map((star) => [star.x, star.y]),
        pieces: now.pieces.map((piece) => (piece.there ? piece.pose.slice() : null)),
        sea: Math.min(now.sea, seaTop),
        t: 0,
        long: calm ? BACK_CALM_S : BACK_S,
        calm,
      };
      arriving = null;
    },
    arrive() {
      back = null;
      arriving = 0;
    },
    /** @param {number} dt */
    update(dt) {
      if (back) {
        back.t += dt;
        if (back.t >= Math.max(back.long, back.calm ? back.long : SEA_S)) back = null;
      }
      if (arriving !== null) {
        arriving += dt;
        if (arriving >= ARRIVE_S) arriving = null;
      }
    },
    /** @param {Picture} out @param {number} seaTop the highest the water is seen to come from */
    apply(out, seaTop) {
      if (back) {
        const k = smooth(back.t / back.long);
        for (let i = 0; i < out.stars.length; i += 1) {
          const was = back.stars[i];
          const star = out.stars[i];
          if (!was || (was[0] === star.x && was[1] === star.y)) continue;
          star.x = was[0] + (star.x - was[0]) * k;
          star.y = was[1] + (star.y - was[1]) * k;
          star.lift = back.calm ? 0 : Math.sin(Math.PI * k);
        }
        for (let i = 0; i < out.pieces.length; i += 1) {
          const shown = out.pieces[i];
          if (!shown.there) continue;
          const was = back.pieces[i];
          if (!was) {
            // It comes back: it pops up where it was.
            shown.scale = back.calm ? k : pop(k);
            continue;
          }
          shown.pose[0] = was[0] + turnBy(was[0], shown.pose[0]) * k;
          shown.pose[1] = was[1] + (shown.pose[1] - was[1]) * k;
          shown.pose[2] = was[2] + (shown.pose[2] - was[2]) * k;
        }
        const sea = smooth(back.t / (back.calm ? back.long : SEA_S));
        if (sea < 1) out.sea = back.sea + (Math.min(out.sea, seaTop) - back.sea) * sea;
      }
      if (arriving !== null) {
        // The pieces swell into place and the starfish land on them one after another.
        for (let i = 0; i < out.pieces.length; i += 1) {
          out.pieces[i].scale = 0.6 + 0.4 * pop(clamp01((arriving - i * 0.04) / 0.25));
        }
        for (let i = 0; i < out.stars.length; i += 1) {
          const k = clamp01((arriving - 0.08 - i * 0.025) / 0.2);
          out.stars[i].lift = Math.max(out.stars[i].lift, 1 - smooth(k));
        }
      }
    },
  };
}

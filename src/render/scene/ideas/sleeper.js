/**
 * @file The sleeper on the board: z's rise from her head while she sleeps. A tap on her swells them
 * to a snore. When a piece bumps her awake they fly off and she hops and stretches. Her blue colour
 * and closed eyes are the figure's own (`asleep` of a starfish). In calm motion two z's stand still,
 * and waking is only seen.
 */

import { createZees } from '../../figures/sleeper.js';
import { starDepth } from '../../figures/layout.js';

/** Seconds: one letter's way up, the hop of waking, a snore. */
const RISE_S = 3.6;
const WAKE_S = 0.7;
const SNORE_S = 0.9;
/** Letters that rise at once. */
const EACH = 3;
/** Where calm motion leaves them: from her middle, and how high. */
const STILL = [[0.3, 0.36, 0.17], [0.52, 0.66, 0.24]];
/** The ways the letters fly when she wakes, in radians. */
const AWAY = [0.5, 1.45, 2.4];

/** @param {import('../../../contracts.js').Level} level */
function createSnores(level) {
  const zees = createZees(Math.max(1, level.asleep.length) * EACH);
  const front = starDepth(level.pieces.length) + 0.2;
  /** For each starfish. @type {{ asleep: boolean, wake: number, snore: number }[]} */
  const all = [];
  /** Which starfish sits in which hole, for a tap. @type {number[]} */
  let holes = [];
  let time = 0;

  /** Letters rising from a sleeping head. */
  function rising(x, y, i, snore) {
    const swell = 1 + 0.7 * Math.sin(Math.PI * snore);
    for (let k = 0; k < EACH; k += 1) {
      const u = (time / RISE_S + k / EACH + i * 0.17) % 1;
      // It grows out of her, and is gone before the next one starts below.
      const there = Math.min(1, u / 0.12, (1 - u) / 0.15);
      zees.add(
        x + 0.2 + 0.4 * u + 0.05 * Math.sin(u * 7 + k), y + 0.24 + 0.56 * u, front,
        (0.13 + 0.17 * u) * there * swell, -0.18 + 0.3 * Math.sin(u * 4),
      );
    }
  }

  function flying(x, y, k) {
    for (let n = 0; n < EACH; n += 1) {
      const far = 0.3 + 0.75 * (1 - (1 - k) ** 2);
      zees.add(x + Math.cos(AWAY[n]) * far, y + Math.sin(AWAY[n]) * far, front, 0.28 * (1 - k * k), (n - 1) * k * 2);
    }
  }

  return {
    object: zees.object,
    /** How far she is stretched by waking, 0 to 1. @param {number} i */
    stretch: (i) => (all[i] && all[i].wake >= 0 ? Math.sin(Math.PI * all[i].wake) : 0),
    /** @param {{ star: number } | { piece: number }} what */
    refuse(what) {
      if (!('star' in what)) return;
      const one = all[holes.indexOf(what.star)];
      if (one?.asleep) one.snore = 0;
    },
    /**
     * @param {import('../picture.js').Picture} picture
     * @param {import('../../../contracts.js').State} state @param {number} dt @param {boolean} calm
     */
    update(picture, state, dt, calm) {
      holes = state.stars;
      time += dt;
      let busy = false;
      zees.begin();
      for (let i = 0; i < picture.stars.length; i += 1) {
        const star = picture.stars[i];
        const one = (all[i] ??= { asleep: star.asleep, wake: -1, snore: -1 });
        // The picture keeps her asleep until the piece is against her: that is the moment.
        if (one.asleep && !star.asleep && !calm) one.wake = 0;
        if (star.asleep) one.wake = -1;
        one.asleep = star.asleep;
        if (one.snore >= 0) {
          one.snore += dt / SNORE_S;
          if (one.snore >= 1 || !star.asleep) one.snore = -1;
          busy = true;
        }
        if (one.wake >= 0) {
          one.wake += dt / WAKE_S;
          if (one.wake >= 1) one.wake = -1;
          else flying(star.x, star.y, one.wake);
          busy = true;
        }
        if (!star.asleep) continue;
        if (calm) {
          const swell = one.snore >= 0 ? 1.35 : 1;
          for (const [dx, dy, high] of STILL) zees.add(star.x + dx, star.y + dy, front, high * swell);
        } else rising(star.x, star.y, i, Math.max(0, one.snore));
      }
      zees.end();
      return busy;
    },
    dispose: () => zees.dispose(),
  };
}

/** @type {import('./index.js').BoardIdea} */
export const sleeper = {
  name: 'sleeper',
  uses: (level) => !!level.asleep?.length,
  *steps(preset, compile) {
    /** @type {ReturnType<typeof createZees>[]} */
    const spare = [];
    yield () => { spare.push(createZees(1)); };
    for (const zees of spare) yield* compile(zees.object);
    yield () => { for (const zees of spare) zees.dispose(); };
  },
  props: createSnores,
  dress(picture, _state, _level, prop) {
    for (let i = 0; i < picture.stars.length; i += 1) {
      const by = prop?.stretch(i);
      if (by) picture.stars[i].lift = Math.max(picture.stars[i].lift, 0.8 * by);
    }
  },
};

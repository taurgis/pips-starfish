/**
 * @file The hermit crab on the board. While she sits, her eyes look about, her feelers sweep and now
 * and then she draws back into her shell. When the rules have sent her to the hole that was left, she
 * waits until the starfish has landed and the pieces hang still, looks, and walks there on her quick
 * legs, shell and all, over whatever is in between. In calm motion she goes a short even way and
 * sits still.
 *
 * She moves like a real hermit crab: forward on two pairs of legs, in bursts, carrying her shell,
 * and back into it for a moment when she has arrived. While an animal comes out past her she stays
 * in it, as a hermit crab does when something big goes by.
 */

import { wrap } from '../../../core/shape.js';
import { createCrab, crabSteps } from '../../figures/crab.js';
import { topDepth } from '../../figures/layout.js';
import { soak } from '../../sea/index.js';
import { clamp01, smooth } from '../motion.js';

/** @typedef {import('../../../contracts.js').Level} Level */
/** @typedef {import('../../../contracts.js').State} State */
/** @typedef {import('../picture.js').Picture} Picture */

/** Seconds: the look before she goes, and drawing back once she is there. */
const LOOK_S = 0.18;
const HOME_S = 0.55;
/** How soon she is in her shell when an animal comes by, and out of it again. */
const SHY_S = 0.2;
/** A walk takes this long, and this much more for each unit of the way, up to the longest. */
const WALK_S = 0.4;
const WALK_PER = 0.22;
const WALK_MOST = 1.25;
const CALM_S = 0.3;
/** How far she comes forward on the way, to get over a starfish. */
const OVER = 0.28;
/** Every so often she peeks: seconds between, and how long it takes. */
const PEEK_EVERY = 7.3;
const PEEK_S = 0.9;

/** Whether the picture shows the pieces where the state has them and every starfish in her hole. */
function settled(/** @type {Level} */ level, /** @type {State} */ state, /** @type {Picture} */ picture) {
  const still = state.pieces.every((pose, i) => {
    const shown = picture.pieces[i];
    if (!pose || !shown) return true;
    return Math.abs(wrap(shown.pose[0] - pose[0])) < 0.06
      && Math.hypot(shown.pose[1] - pose[1], shown.pose[2] - pose[2]) < 0.1;
  });
  // With rings on the board a finger has a starfish up: she is wanted out of the way now.
  if (picture.rings.length) return still;
  return still && state.stars.every((hole, i) => Math.hypot(
    picture.stars[i].x - level.holes[hole][0], picture.stars[i].y - level.holes[hole][1],
  ) < 0.05);
}

/** @param {Level} level @param {import('../../../contracts.js').QualityPreset} preset */
function createHermit(level, preset) {
  const figure = createCrab(preset);
  const back = topDepth(level.pieces.length) + 0.03;
  /** The hole she is in, or on her way to. */
  let hole = level.crab;
  const at = level.holes[hole].slice();
  /** @type {{ from: number[], to: number[], t: number, long: number, wait: number }|null} */
  let walk = null;
  let first = true;
  let clock = 0;
  let phase = 0;
  /** How far she is with drawing back after a walk, or -1. */
  let home = -1;
  /** How far she is in her shell for the animal that comes by, 0 to 1. */
  let shy = 0;

  figure.object.position.set(at[0], at[1], back);

  return {
    object: figure.object,
    /**
     * @param {Picture} picture @param {State} state @param {number} dt @param {boolean} calm
     */
    update(picture, state, dt, calm) {
      const goal = state.more.crab;
      if (first) {
        first = false;
        hole = goal;
        [at[0], at[1]] = level.holes[goal];
      }
      clock += dt;
      if (goal !== hole && settled(level, state, picture)) {
        hole = goal;
        const to = level.holes[goal];
        const far = Math.hypot(to[0] - at[0], to[1] - at[1]);
        walk = {
          from: at.slice(), to, t: 0,
          long: calm ? CALM_S : Math.min(WALK_MOST, WALK_S + WALK_PER * far), wait: calm ? 0 : LOOK_S,
        };
        home = -1;
      }

      let pace = 0;
      let way = 0;
      let up = 0;
      let lift = 0;
      let tuck = 0;
      let look = calm ? 0 : Math.sin(clock * 0.7) * Math.sin(clock * 0.23 + 1);
      if (walk) {
        walk.t += dt;
        const u = clamp01((walk.t - walk.wait) / walk.long);
        const [dx, dy] = [walk.to[0] - walk.from[0], walk.to[1] - walk.from[1]];
        const far = Math.hypot(dx, dy) || 1;
        // Two bursts with a short check between them.
        const k = smooth(u - (calm ? 0 : Math.sin(u * Math.PI * 4) * 0.055));
        at[0] = walk.from[0] + dx * k;
        at[1] = walk.from[1] + dy * k;
        way = dx / far;
        up = dy / far;
        look = way;
        if (u > 0 && u < 1) {
          pace = calm ? 0.35 : Math.min(1, u * 8, (1 - u) * 8) * (0.75 - 0.25 * Math.cos(u * Math.PI * 4));
          lift = Math.sin(u * Math.PI);
        }
        const turning = clamp01(walk.t / Math.max(walk.wait, 0.01));
        way *= u < 1 ? turning * (1 - clamp01((u - 0.85) / 0.15)) : 0;
        phase += dt * 20 * pace;
        if (u >= 1) {
          [at[0], at[1]] = walk.to;
          walk = null;
          home = calm ? -1 : 0;
          // Her last picture of the walk has her eyes to the front again.
          look = 0;
        }
      }
      if (home >= 0) {
        home += dt / HOME_S;
        if (home >= 1) home = -1;
        else tuck = Math.sin(Math.PI * home) * 0.85;
      } else if (!walk && !calm) {
        const peek = (clock % PEEK_EVERY) - (PEEK_EVERY - PEEK_S);
        if (peek > 0) tuck = Math.sin((Math.PI * peek) / PEEK_S) * 0.6;
      }
      const hide = picture.passing ? 1 : 0;
      shy = calm ? hide : clamp01(shy + Math.sign(hide - shy) * (dt / SHY_S));
      tuck = Math.max(tuck, shy);
      // All free: she snaps her claws with them, once the animal is by.
      const cheers = !calm && state.pieces.every((pose) => !pose);
      const snip = calm || shy > 0 ? 0 : cheers ? Math.max(0, Math.sin(clock * 9)) : Math.max(0, Math.sin(clock * 0.6)) ** 20;

      figure.object.position.set(at[0], at[1], back + lift * OVER);
      figure.pose({
        walk: pace, phase, way, up: up * (pace > 0 ? 1 : 0), tuck, look, snip, clock, sway: calm ? 0 : 1,
      });
      return goal !== hole || walk !== null || home >= 0 || (shy > 0 && !picture.passing);
    },
    dispose: () => figure.dispose(),
  };
}

/** @type {import('./index.js').BoardIdea} */
export const crab = {
  name: 'crab',
  uses: (level) => level.crab !== undefined,
  *steps(preset, compile) {
    yield* crabSteps(preset);
    /** @type {ReturnType<typeof createCrab>[]} */
    const spare = [];
    yield () => { spare.push(createCrab(preset)); };
    for (const figure of spare) yield* compile(soak(figure.object));
    yield () => { for (const figure of spare) figure.dispose(); };
  },
  props: createHermit,
  turn(turn, story) {
    const walks = turn.events.find((event) => event.idea === 'crab');
    if (walks) story.at(story.still, () => story.cue('crab', { hole: walks.hole }));
  },
};

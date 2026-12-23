/**
 * @file The bubble on the board: a large bubble on a piece of iron, away from the starfish, that the
 * finger finds there. Under water it tugs upward and wobbles; out of the water it sags on its piece.
 * It goes where its piece goes, also when that floats away. A pop is the board's own splash; a step
 * back blows it up again. In calm motion it is still.
 */

import { where } from '../../../core/shape.js';
import { createBubble } from '../../figures/bubble.js';
import { topDepth } from '../../figures/layout.js';
import { clamp01, pop } from '../motion.js';

/** @typedef {import('../../../contracts.js').Level} Level */
/** @typedef {import('../../../contracts.js').State} State */
/** @typedef {import('../../../contracts.js').Piece} Piece */
/** @typedef {import('../../../contracts.js').Point} Point */
/** @typedef {import('../picture.js').Picture} Picture */

/** Steps along a piece at which a place for its bubble is looked at. */
const STEP = 0.25;
/** Seconds to blow up again, and how fast it slides to another place. */
const GROW_S = 0.3;
const SLIDE = 9;

/** Places along the middle line of a piece, in the coordinates of the level. @returns {Point[]} */
function along(/** @type {Piece} */ piece) {
  const line = piece.body?.line ?? [piece.holes[0], piece.holes[piece.holes.length - 1]];
  if (line.length === 1) return [line[0]];
  /** @type {Point[]} */
  const out = [line[0]];
  for (let i = 1; i < line.length; i += 1) {
    const [ax, ay] = line[i - 1];
    const [bx, by] = line[i];
    const parts = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / STEP));
    for (let k = 1; k <= parts; k += 1) out.push([ax + ((bx - ax) * k) / parts, ay + ((by - ay) * k) / parts]);
  }
  return out;
}

/**
 * Where on its piece a bubble sits: as far from the starfish as it can, then clear of the holes, then
 * near the middle. A number of a place in `along`.
 * @param {Level} level @param {State} state @param {number} i @param {Point[]} places
 */
function placeFor(level, state, i, places) {
  const piece = level.pieces[i];
  const pose = state.pieces[i];
  if (!pose) return -1;
  const stars = state.stars.map((hole) => level.holes[hole]);
  const middle = (places.length - 1) / 2;
  let best = 0;
  let most = -Infinity;
  places.forEach((place, k) => {
    const at = where(piece, pose, place);
    const off = (/** @type {Point[]} */ list) => Math.min(9, ...list.map((q) => Math.hypot(q[0] - at[0], q[1] - at[1])));
    const score = Math.min(1.1, off(stars)) + 0.4 * Math.min(0.6, off(level.holes)) - 0.04 * Math.abs(k - middle);
    if (score > most + 1e-6) {
      most = score;
      best = k;
    }
  });
  return best;
}

/** The place a number between two of them stands for. @returns {Point} */
function between(/** @type {Point[]} */ places, /** @type {number} */ k) {
  const low = Math.max(0, Math.min(places.length - 1, Math.floor(k)));
  const high = Math.min(places.length - 1, low + 1);
  const t = k - low;
  return [places[low][0] + (places[high][0] - places[low][0]) * t, places[low][1] + (places[high][1] - places[low][1]) * t];
}

/** @param {Level} level */
function createHeld(level) {
  const airy = level.pieces.flatMap((piece, i) => (piece.air ? [{ i, places: along(piece) }] : []));
  const figure = createBubble(airy.length);
  const front = topDepth(level.pieces.length) + 0.02;
  /** For each piece with a bubble. `spot` and `goal` count places along it. */
  const all = airy.map((one) => ({ ...one, spot: -1, goal: -1, grown: -1, wet: true }));
  let clock = 0;

  /** Where the bubble of a piece is, on the picture of its piece. @returns {Point|null} */
  function seat(picture, one) {
    const shown = picture.pieces[one.i];
    if (!shown?.there || one.spot < 0) return null;
    const piece = level.pieces[one.i];
    return where(piece, shown.pose, between(one.places, one.spot));
  }

  return {
    object: figure.object,
    /** The place of each bubble, for the finger and for help. @param {Picture} picture @param {State} state */
    place(picture, state) {
      for (const one of all) {
        const goal = placeFor(level, state, one.i, one.places);
        if (goal >= 0) one.goal = goal;
        if (one.spot < 0) one.spot = one.goal;
        if (state.air[one.i]) picture.bubbles[one.i] = seat(picture, one);
      }
    },
    /**
     * @param {Picture} picture @param {State} state @param {number} dt @param {boolean} calm
     */
    update(picture, state, dt, calm) {
      let busy = false;
      clock += calm ? 0 : dt;
      figure.begin(clock);
      for (const one of all) {
        if (!state.air[one.i]) {
          one.grown = 0;
          continue;
        }
        // It was popped and is back: it blows up again.
        if (one.grown >= 0) {
          one.grown += dt / GROW_S;
          if (one.grown >= 1) one.grown = -1;
          else busy = true;
        }
        if (one.spot !== one.goal && state.pieces[one.i]) {
          one.spot = calm || Math.abs(one.goal - one.spot) < 0.05 ? one.goal : one.spot + (one.goal - one.spot) * Math.min(1, dt * SLIDE);
          busy = true;
        }
        const at = seat(picture, one);
        if (!at) continue;
        const shown = picture.pieces[one.i];
        const under = at[1] < picture.sea;
        const size = shown.scale * (one.grown >= 0 ? Math.max(0, pop(clamp01(one.grown))) : 1);
        const bob = calm || !under ? 0 : Math.sin(clock * 2.1 + one.i * 2) * 0.025;
        // Under water it pulls up, in the air it lies on its piece.
        const rise = under ? 0.1 : -0.04;
        figure.add(at[0], at[1] + (rise + bob) * size, front, size * (under ? 0.97 : 1.08), size * (under ? 1.04 : 0.84), calm ? 0 : under ? 1 : 0.35);
        picture.bubbles[one.i] = [at[0], at[1] + rise * size];
      }
      figure.end();
      return busy;
    },
    dispose: () => figure.dispose(),
  };
}

/** @type {import('./index.js').BoardIdea} */
export const bubble = {
  name: 'bubble',
  uses: (level) => level.pieces.some((piece) => piece.air),
  *steps(preset, compile) {
    /** @type {ReturnType<typeof createBubble>[]} */
    const spare = [];
    yield () => { spare.push(createBubble(1)); };
    for (const figure of spare) yield* compile(figure.object);
    yield () => { for (const figure of spare) figure.dispose(); };
  },
  props: createHeld,
  dress(picture, state, _level, prop) {
    prop?.place(picture, state);
  },
};

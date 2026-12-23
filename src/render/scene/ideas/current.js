/**
 * @file The current on the board: pale streaks run the way the water goes, weed at the top and the
 * foot of the wreck leans with it, and loose planks tug a little. It is all under water only: the
 * streaks end at the waterline, and at ebb the weed lies down. In calm motion everything stands
 * still and leans.
 */

import { heading, samePlace, where, wrap } from '../../../core/shape.js';
import { createFlow } from '../../figures/current.js';
import { FLOOR, WALL } from '../../places/anchors.js';
import { turnAbout } from '../motion.js';

/** @typedef {import('../../../contracts.js').Level} Level */

/** How fast the water runs, in units a second, and from where to where. */
const SPEED = 0.75;
const HALF_WAY = 3.5;
/** Streaks in one lane, and how near to a row of holes a lane may come. */
const EACH = 2;
const CLEAR = 0.45;
const DEPTH = 0.012;
/** Where weed grows: x, root height, size. */
const TUFTS = [
  [-2.05, WALL.top, 0.9], [-1.1, WALL.top, 0.65], [0.55, WALL.top, 0.8], [1.9, WALL.top, 1],
  [-1.6, FLOOR, 1.15], [-0.2, FLOOR, 0.85], [1.35, FLOOR, 1], [2.3, FLOOR, 0.8],
];
/** How far a loose plank tugs, in radians: under what a finger or a test would notice. */
const TUG = 0.016;

/** Heights at which a streak passes between the rows of holes. @param {Level} level */
export function lanes(level) {
  const rows = level.holes.map((hole) => hole[1]);
  /** @type {number[]} */
  const found = [];
  for (let y = 3; y >= -3.3; y -= 0.05) {
    if (rows.every((row) => Math.abs(row - y) >= CLEAR) && found.every((other) => other - y >= 0.95)) found.push(y);
  }
  return found;
}

const clamp01 = (/** @type {number} */ v) => Math.max(0, Math.min(1, v));

/** @param {Level} level @param {import('../../../contracts.js').QualityPreset} preset */
function createStream(level, preset) {
  const way = level.current === 'right' ? 1 : -1;
  const heights = lanes(level);
  const flow = createFlow({ streaks: heights.length * EACH, tufts: TUFTS.length, preset });
  const [wx, wy, wr] = level.window;
  const stream = {
    object: flow.object,
    clock: 0,
    calm: false,
    update(picture, _state, dt, calm) {
      stream.calm = calm;
      if (!calm) stream.clock += dt;
      const { clock } = stream;
      flow.begin();
      heights.forEach((height, lane) => {
        for (let k = 0; k < EACH; k += 1) {
          const along = (clock * SPEED * (1 + 0.08 * (lane % 3)) + (k / EACH + lane * 0.37) * 2 * HALF_WAY) % (2 * HALF_WAY);
          const x = way * (along - HALF_WAY);
          const y = height + (calm ? 0 : Math.sin(along * 2.1 + lane) * 0.035);
          // It comes and goes at the sides, passes behind the porthole and ends at the waterline.
          const size = clamp01(Math.min(along, 2 * HALF_WAY - along) / 0.8)
            * clamp01((Math.hypot(x - wx, y - wy) - wr - 0.2) / 0.4)
            * clamp01((picture.sea - y) / 0.4);
          flow.streak(x, y, DEPTH, way, size);
        }
      });
      TUFTS.forEach(([x, y, size], i) => {
        const under = clamp01((picture.sea - y - 0.1) / 0.6);
        const sway = calm ? 0 : Math.sin(clock * 2.3 + i * 1.7) * 0.16;
        // Under water it streams; in the air it hangs low to the side it was left on.
        flow.tuft(x, y, DEPTH + 0.002, way * (0.95 + sway) * under + way * 0.35 * (1 - under), 0.45 + 0.55 * under, size);
      });
      flow.end();
      return false;
    },
    dispose: () => flow.dispose(),
  };
  return stream;
}

/** @type {import('./index.js').BoardIdea} */
export const current = {
  name: 'current',
  uses: (level) => !!level.current,
  *steps(preset, compile) {
    /** @type {ReturnType<typeof createFlow>[]} */
    const spare = [];
    yield () => { spare.push(createFlow({ streaks: 1, tufts: 1, preset })); };
    for (const flow of spare) yield* compile(flow.object);
    yield () => { for (const flow of spare) flow.dispose(); };
  },
  props: createStream,
  /** A plank that the water holds out from its starfish tugs at her. */
  dress(picture, state, level, prop) {
    if (!prop || prop.calm || state.sea !== 'flood') return;
    const along = level.current === 'right' ? 0 : Math.PI;
    state.pieces.forEach((pose, i) => {
      const piece = level.pieces[i];
      const shown = picture.pieces[i];
      if (!pose || !shown?.there || (piece.kind === 'iron' && !state.air[i])) return;
      // Only where it lies at rest, and only as long as one starfish holds it.
      if (Math.abs(shown.pose[0] - pose[0]) > 0.001) return;
      const holes = piece.holes.map((hole) => where(piece, pose, hole));
      const held = state.stars.filter((hole) => holes.some((at) => samePlace(at, level.holes[hole])));
      if (held.length !== 1) return;
      const about = level.holes[held[0]];
      if (Math.abs(wrap(heading(piece, pose, about) - along)) > 0.04) return;
      const by = TUG * Math.sin(prop.clock * 5.2 + i * 2.3) * (0.6 + 0.4 * Math.sin(prop.clock * 1.3 + i));
      shown.pose[0] += by;
      turnAbout(shown.pose[1], shown.pose[2], about, by, shown.pose, 1);
    });
  },
  turn(turn, story) {
    if (turn.freed.some(({ to }) => to === 'left' || to === 'right')) story.at(story.lands, () => story.cue('drift'));
  },
};

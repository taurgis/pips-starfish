/**
 * @file Rule 13: the real pieces keep the animal in until the end (docs/level-plan.md section 4).
 */
import { HALF, atStart, distance } from '../../src/core/shape.js';
import { start } from '../../src/core/rules.js';

/** @typedef {import('../../src/contracts.js').Level} Level */
/** @typedef {ReturnType<typeof import('./graph.js').studyOf>} Study */

/** From where to where each animal has its eyes, up from the middle of a porthole of radius 1. */
export const EYES = Object.freeze({
  octopus: [0.2, 0.48], crab: [0.17, 0.44], turtle: [0.4, 0.69], puffer: [-0.06, 0.26],
  seahorse: [0.44, 0.73], ray: [-0.88, -0.66], otter: [0.55, 0.74], cuttlefish: [-0.04, 0.33],
  moray: [0.21, 0.52], lobster: [-0.04, 0.17], jellyfish: [0.28, 0.54], anglerfish: [-0.18, 0.18],
  penguin: [0.5, 0.7], seal: [0.4, 0.8], dolphin: [0.52, 0.72], flounder: [-0.14, 0.47],
});

/** A piece whose edge comes this near the middle of a porthole lies over its middle. */
export const OVER_MIDDLE = 0.12;
/** A starfish nearer than this to the eyes hides them. */
const BY_A_STAR = 0.42;
/** The piece of the lamp stays at the end, so then it is at least this far from the middle. */
const LAMP_OFF = 0.8;

/** What is wrong when the level opens: the eyes are free, and the guard's piece reaches well in. */
function atTheStart(/** @type {Level} */ level) {
  const out = [];
  const [x, y, r] = level.window;
  const state = start(level);
  const [low, high] = EYES[level.animal] ?? [0, 0];
  /** @type {[number, number]} */
  const eye = [x, y + (r * (low + high)) / 2];
  const hidden = state.stars.some((h) => Math.hypot(level.holes[h][0] - eye[0], level.holes[h][1] - eye[1]) < BY_A_STAR)
    || state.pieces.some((pose, i) => pose && distance(eye, level.pieces[i], pose) <= 0.05);
  if (hidden) out.push('the eyes of the animal are covered at the start');
  if (level.guard) {
    const piece = level.pieces[level.guard.piece];
    const from = level.holes[level.guard.hole];
    const long = Math.hypot(x - from[0], y - from[1]) || 1;
    const far = Math.max(...piece.holes.map((h) => ((h[0] - x) * (x - from[0]) + (h[1] - y) * (y - from[1])) / long));
    if (far + HALF < r / 2 || distance([x, y], piece, atStart(piece)) > OVER_MIDDLE) out.push('the guard\'s piece covers less than half the porthole');
  }
  return out;
}

/**
 * @param {Level} level @param {Study} study of the whole level
 * @param {number[]} depth of every position
 * @returns {string[]}
 */
export function portholeFaults(level, study, depth) {
  const out = atTheStart(level);
  const [x, y, r] = level.window;
  let open = Infinity;
  let lamp = false;
  study.nodes.forEach((node, n) => {
    const { pieces } = node.state;
    const held = pieces.some((pose, i) => pose && i !== level.lamp);
    if (held && !pieces.some((pose, i) => pose && distance([x, y], level.pieces[i], pose) <= OVER_MIDDLE)) open = Math.min(open, depth[n]);
    const stays = !held && level.lamp !== undefined && pieces[level.lamp];
    if (stays && distance([x, y], level.pieces[level.lamp], stays) < LAMP_OFF * r) lamp = true;
  });
  if (open < Infinity) out.push(`after ${open} move(s) there are pieces left and none lies over the middle of the porthole`);
  if (lamp) out.push('the piece of the lamp stays over the porthole at the end');
  return out;
}

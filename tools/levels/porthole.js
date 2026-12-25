/**
 * @file Rule 13: the real pieces keep the animal in until the end (docs/level-plan.md section 4).
 */
import { HALF, atStart, distance } from '../../src/core/shape.js';
import { start } from '../../src/core/rules.js';

/** @typedef {import('../../src/contracts.js').Level} Level */
/** @typedef {ReturnType<typeof import('./graph.js').studyOf>} Study */

/**
 * Where each animal has its two eyes while it waits, from the middle of a porthole of radius 1.
 * Measured on the figures, and held to them by tests/render/scene/eyes.test.js.
 */
export const EYES = Object.freeze({
  octopus: [[-0.17, 0.35], [0.17, 0.35]], crab: [[-0.17, 0.3], [0.13, 0.3]], turtle: [[-0.15, 0.57], [0.14, 0.57]],
  puffer: [[-0.24, 0.1], [0.24, 0.1]], seahorse: [[0.05, 0.58], [0.15, 0.58]], ray: [[-0.17, -0.75], [0.17, -0.75]],
  otter: [[-0.1, 0.68], [0.11, 0.68]], cuttlefish: [[-0.24, 0.19], [0.24, 0.19]], moray: [[-0.04, 0.37], [0.3, 0.37]],
  lobster: [[-0.11, 0.06], [0.11, 0.06]], jellyfish: [[-0.2, 0.44], [0.09, 0.44]], anglerfish: [[-0.2, -0.02], [0.2, -0.02]],
  penguin: [[-0.13, 0.6], [0.13, 0.6]], seal: [[-0.06, 0.69], [0.16, 0.51]], dolphin: [[-0.1, 0.59], [-0.02, 0.59]],
  flounder: [[0.51, 0], [0.46, 0.32]],
});
/** Where the way out is to the left, these lie the other way round (render/animals/rig.js). */
export const TURNED = Object.freeze({
  seal: [[-0.16, 0.51], [0.06, 0.69]], dolphin: [[0.02, 0.59], [0.1, 0.59]], flounder: [[-0.39, 0.32], [-0.57, 0.03]],
});

/** The two eyes of who waits behind this porthole, on the board. @returns {[number, number][]} */
export function eyesOf(/** @type {Level} */ level, window = level.window) {
  const [x, y, r] = window;
  const spots = (x / r > 0.2 && TURNED[level.animal]) || EYES[level.animal] || [];
  return spots.map(([ex, ey]) => [x + r * ex, y + r * ey]);
}

/** A piece whose edge comes this near the middle of an eye hides it. */
export const ON_AN_EYE = 0.01;
/** So does a starfish this near. */
export const BY_AN_EYE = 0.36;

/** A piece whose edge comes this near the middle of a porthole lies over its middle. */
export const OVER_MIDDLE = 0.12;
/** The piece of the lamp stays at the end, so then it is at least this far from the middle. */
const LAMP_OFF = 0.8;

/** What is wrong when the level opens: the eyes are free, and the guard's piece reaches well in. */
function atTheStart(/** @type {Level} */ level) {
  const out = [];
  const [x, y, r] = level.window;
  const state = start(level);
  const hidden = eyesOf(level).some((eye) => state.stars.some((h) => Math.hypot(level.holes[h][0] - eye[0], level.holes[h][1] - eye[1]) < BY_AN_EYE)
    || state.pieces.some((pose, i) => pose && distance(eye, level.pieces[i], pose) <= ON_AN_EYE));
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

/**
 * @file How a guest comes in on the start screen: nobody is suddenly there. A
 * swimmer comes from off its own side of the screen, a little above its place,
 * head first where it has that stroke, and sits down as it gets there. A crab, a
 * lobster or a flounder sinks to its place from above the screen, its legs going:
 * over the sand it would run through what stands there.
 */

import { blendPoses } from '../animals/blend.js';
import { ease, span } from '../animals/motion.js';
import { SWIMMERS } from './traffic.js';

/** Seconds it takes. */
export const ARRIVE_S = 2.2;
const SINKS = new Set(['crab', 'lobster', 'flounder']);
/** How far above its place a swimmer sets out. */
const HIGH = 0.9;
/** The part of the way after which it starts to sit down. */
const LANDS = 0.6;

/**
 * Pose it for the moment `k` of its way, 0 as it sets out and 1 when it is there.
 *
 * @param {import('../../contracts.js').Animal} animal
 * @param {string} name
 * @param {{ x: number, y: number, wide: number, tall: number }} slot its place
 * @param {{ left: number, right: number, top: number }} edges of the canvas, in Pip's units
 * @param {number} k
 * @param {number} t its own clock
 * @returns {{ x: number, y: number, down: number }} how far it still is from its place,
 *   and how far it has come, 0 to 1
 */
export function arrive(animal, name, slot, edges, k, t) {
  const side = slot.x < 0 ? -1 : 1;
  // Fast at first, and slower as it gets there.
  const down = 1 - (1 - k) ** 2;
  const from = SINKS.has(name)
    ? { x: side * 0.5, y: edges.top + slot.tall - slot.y }
    : { x: (side < 0 ? edges.left : edges.right) + side * slot.wide - slot.x, y: HIGH };
  const stroke = name in SWIMMERS ? 'pass' : 'swim';
  blendPoses(animal, () => animal.pose(stroke, t, false, -side), () => animal.pose('sit', t), ease(span(k, LANDS, 1)));
  return { x: from.x * (1 - down), y: from.y * (1 - down), down };
}

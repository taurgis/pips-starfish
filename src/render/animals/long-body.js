/**
 * @file A long body that follows its own head along one way, as a seal or a
 * dolphin does: what the head went round, the tail goes round a moment later.
 * The same way leads it out of the porthole, head first. A body is a chain of
 * bones laid along that way, with parts pinned to it.
 */

import { CatmullRomCurve3, Vector3 } from 'three';
import { clamp, FLAT } from './motion.js';

/** @typedef {{ p: number[], a: number }} Spot a place, and the turn about z of a body that heads on from it */

const FINE = 400;

/**
 * A smooth way through places, measured by its length, so that a body on it
 * stays as long as it is. Past either end it goes on straight.
 * @param {number[][]} points
 * @param {boolean} [round] back to the first one
 */
export function path(points, round = false) {
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)), round, 'centripetal');
  curve.arcLengthDivisions = FINE;
  const lengths = curve.getLengths(FINE);
  const total = lengths[FINE];
  const p = new Vector3();
  const d = new Vector3();
  return {
    total,
    /** How far along the way its point `i` lies. */
    to: (i) => lengths[Math.round((i / (points.length - (round ? 0 : 1))) * FINE)],
    /** @param {number} s @returns {Spot} */
    at(s) {
      const along = round ? ((s % total) + total) % total : Math.max(0, Math.min(total, s));
      const u = clamp(along / total);
      curve.getPointAt(u, p);
      curve.getTangentAt(Math.max(0.001, Math.min(0.999, u)), d);
      const spot = p.toArray();
      if (!round && s !== along) {
        const past = (s - along) / (d.length() || 1);
        spot[0] += d.x * past;
        spot[1] += d.y * past;
        spot[2] += d.z * past;
      }
      return { p: spot, a: Math.atan2(-d.x, d.y) };
    },
  };
}

/** Aside of the way by `by`: to the right of where it heads. @param {Spot} spot */
export function aside(spot, by) {
  return { p: [spot.p[0] + Math.cos(spot.a) * by, spot.p[1] + Math.sin(spot.a) * by, spot.p[2]], a: spot.a };
}

/**
 * How round somebody may be at depth `z`: there is no room behind a painted
 * porthole, so what is still near the glass is flat. `half` is half its thickness.
 * `loose`: there is no glass, as in the pool and on the start screen.
 */
export const room = (z, half, loose = false) => (loose ? 1 : Math.max(FLAT, Math.min(1, (z + 0.04) / (half || 1))));

/**
 * @param {Record<string, any>} bone
 * @param {string} name the chain
 * @param {number} count its bones
 * @param {(k: number) => Spot} spine `k` from 0, the tail, to 1
 * @param {{ size: number, radius: (k: number) => number, roll?: number, loose?: boolean }} look
 *   `roll`: turned about its own length, which is how a fish that heads left keeps its back up
 */
export function layBody(bone, name, count, spine, { size, radius, roll = 0, loose = false }) {
  for (let i = 0; i < count; i++) {
    const k = i / (count - 1);
    const { p, a } = spine(k);
    const node = bone[`${name}${i}`];
    node.position.set(p[0], p[1], p[2]);
    node.rotation.set(0, roll, a, 'ZYX');
    node.scale.set(size, 1, size * room(p[2], radius(k) * size, loose));
  }
}

/**
 * Pin a part to the body at `spot`: `side` to the right of its way, `ahead`
 * along it, `front` towards who looks. `turn` is its own turn on top.
 * @param {any} node
 * @param {Spot} spot
 */
export function pin(node, spot, { side = 0, ahead = 0, front = 0, size = 1, half = 0.3, roll = 0, turn = 0, loose = false }) {
  const thick = room(spot.p[2], half * size, loose);
  const x = side * Math.cos(roll) * size;
  const c = Math.cos(spot.a);
  const s = Math.sin(spot.a);
  node.position.set(
    spot.p[0] + c * x - s * ahead * size,
    spot.p[1] + s * x + c * ahead * size,
    spot.p[2] + front * thick * size,
  );
  node.rotation.set(0, roll, spot.a + turn, 'ZYX');
  node.scale.set(size, size, size * thick);
}

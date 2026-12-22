/**
 * @file The eight arms of the octopus: limbs with suckers, each on a chain of
 * bones that is laid along a curve.
 */

import { Color, Matrix4, Quaternion, Vector3 } from 'three';
import { ball, limb } from './parts.js';

export const ARMS = 8;
const BONES = 9;
const LONG = 1;

const radius = (s) => 0.135 * (1 - s * 0.62);

/** One arm at rest, with its suckers on the side that looks down when it reaches out. */
export function armChain(i, detail, colour) {
  const base = new Color(colour);
  const pink = new Color('#ffc4e8');
  const side = i < ARMS / 2 ? -1 : 1;
  const suckers = [3, 4, 6][detail.level];
  return {
    name: `arm${i}-`,
    bones: BONES,
    length: LONG,
    shapes: [limb({
      length: LONG,
      rings: [8, 10, 16][detail.level],
      sides: [5, 7, 10][detail.level],
      radius,
      colour: (s, angle, out) => out.copy(base).lerp(pink, Math.min(1, s * 0.45 + (Math.sin(angle) < -0.3 ? 0.4 : 0))),
    })],
    details: Array.from({ length: suckers }, (_, k) => {
      const s = 0.14 + (k / suckers) * 0.82;
      const r = radius(s);
      const size = r * 0.34;
      return ball(detail, [side * r * 0.78, s * LONG, r * 0.62], [size, size, size], '#ffd9ee', { size: 'tiny' });
    }),
  };
}

const along = new Vector3();
const before = new Vector3();
const across = new Vector3();
const out = new Vector3();
const basis = new Matrix4();
const turn = new Quaternion();

/**
 * Lay arm `i` along a curve from `a`, bent by `b` and `c`, to its tip `e`.
 * The frame is carried along from the root, so that an arm never twists.
 * @param {Record<string, any>} bone
 * @param {number} i
 * @param {number[][]} curve [a, b, c, e]
 * @param {number} size how thick @param {number} thin how flat, 0 to 1
 */
export function layArm(bone, i, [a, b, c, e], size, thin) {
  for (let s = 0; s < BONES; s++) {
    const t = s / (BONES - 1);
    const m = 1 - t;
    const node = bone[`arm${i}-${s}`];
    node.position.set(
      m * m * m * a[0] + 3 * m * m * t * b[0] + 3 * m * t * t * c[0] + t * t * t * e[0],
      m * m * m * a[1] + 3 * m * m * t * b[1] + 3 * m * t * t * c[1] + t * t * t * e[1],
      m * m * m * a[2] + 3 * m * m * t * b[2] + 3 * m * t * t * c[2] + t * t * t * e[2],
    );
    along.set(
      m * m * (b[0] - a[0]) + 2 * m * t * (c[0] - b[0]) + t * t * (e[0] - c[0]),
      m * m * (b[1] - a[1]) + 2 * m * t * (c[1] - b[1]) + t * t * (e[1] - c[1]),
      m * m * (b[2] - a[2]) + 2 * m * t * (c[2] - b[2]) + t * t * (e[2] - c[2]),
    ).normalize();
    if (s === 0) {
      across.set(along.y, -along.x, 0).normalize();
      out.crossVectors(across, along);
      node.quaternion.setFromRotationMatrix(basis.makeBasis(across, along, out));
    } else {
      node.quaternion.copy(turn.setFromUnitVectors(before, along)).multiply(bone[`arm${i}-${s - 1}`].quaternion);
    }
    before.copy(along);
    // The stretch between two bones follows from their places; only the girth is set.
    node.scale.set(size, 1, size * thin);
  }
}

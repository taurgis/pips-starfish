/**
 * @file A long soft part (a body, a tentacle, a fishing rod) is a `limb` on a
 * row of bones. Here those bones are laid along any way through space.
 */

import { Matrix4, Vector3 } from 'three';

const along = new Vector3();
const across = new Vector3();
const front = new Vector3();
const basis = new Matrix4();

/**
 * Put the `bones` bones of chain `name` on a way, evenly from its root (`s` 0)
 * to its tip (`s` 1). Every bone keeps its front towards the viewer, so that a
 * flat part never twists.
 *
 * @param {Record<string, any>} bone
 * @param {string} name
 * @param {number} bones
 * @param {(s: number) => number[]} place where the way is at `s`
 * @param {(s: number, p: number[]) => [number, number]} girth how thick there, and how flat, 0 to 1
 */
export function layChain(bone, name, bones, place, girth) {
  const points = Array.from({ length: bones }, (_, i) => place(i / (bones - 1)));
  for (let i = 0; i < bones; i++) {
    const p = points[i];
    const from = points[Math.max(0, i - 1)];
    const to = points[Math.min(bones - 1, i + 1)];
    along.set(to[0] - from[0], to[1] - from[1], to[2] - from[2]).normalize();
    front.set(0, 0, 1).addScaledVector(along, -along.z);
    // A way that heads straight for the viewer has no front of its own.
    if (front.lengthSq() < 1e-4) front.set(0, 1, 0).addScaledVector(along, -along.y);
    front.normalize();
    across.crossVectors(along, front);
    const node = bone[`${name}${i}`];
    node.position.set(p[0], p[1], p[2]);
    node.quaternion.setFromRotationMatrix(basis.makeBasis(across, along, front));
    const [wide, thin] = girth(i / (bones - 1), p);
    // The stretch between two bones follows from their places.
    node.scale.set(wide, 1, wide * thin);
  }
}

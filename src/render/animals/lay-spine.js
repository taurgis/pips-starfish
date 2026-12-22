/**
 * @file For an animal whose body, wings or fins bend along a row of bones: a
 * flat ribbon to make them of, laying such a row through places, and turning
 * all of an animal inside its own root.
 *
 * Turning inside the root keeps a waiting animal flat: all of it is pressed
 * thin along the view after it has been turned. Turn the root itself and the
 * flat side tips out through the glass.
 */

import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import { limb } from './parts.js';

/** A smooth line through `[s, value]` pairs, `s` rising. */
export function keys(table) {
  return (s) => {
    let i = 1;
    while (i < table.length - 1 && table[i][0] < s) i++;
    const [a, from] = table[i - 1];
    const [b, to] = table[i];
    const k = Math.max(0, Math.min(1, (s - a) / (b - a)));
    return from + (to - from) * k * k * (3 - 2 * k);
  };
}

/**
 * A flat limb along +y from 0 to `length`: across +x it lies round `centre(s)`
 * and reaches `half(s)` to each side, along z it is `thick(s)` to each side.
 * @param {{ length: number, rings: number, sides: number, centre?: (s: number) => number,
 *           half: (s: number) => number, thick: (s: number) => number,
 *           colour: (s: number, angle: number, out: import('three').Color) => void }} spec
 */
export function ribbon({ length, rings, sides, centre = () => 0, half, thick, colour }) {
  const geometry = limb({ length, rings, sides, radius: () => 1, colour });
  const at = geometry.attributes.position;
  const tip = at.count - 1;
  for (let i = 0; i < tip; i++) {
    // Held as a float32, the last ring can lie a hair past the end.
    const s = Math.min(1, at.getY(i) / length);
    at.setXYZ(i, centre(s) + at.getX(i) * half(s), at.getY(i), at.getZ(i) * thick(s));
  }
  at.setXYZ(tip, centre(1), length + thick(1), 0);
  geometry.computeVertexNormals();
  return geometry;
}

const basis = new Matrix4();
const along = new Vector3();
const up = new Vector3();
const across = new Vector3();

/**
 * Put a bone at `p`, its +y along `way` and its +z as near to `face` as that
 * allows.
 */
export function aim(node, p, way, face) {
  along.fromArray(way).normalize();
  up.fromArray(face).addScaledVector(along, -up.dot(along)).normalize();
  across.crossVectors(along, up);
  node.position.fromArray(p);
  node.quaternion.setFromRotationMatrix(basis.makeBasis(across, along, up));
}

/**
 * Lay the bones `name0`, `name1` … through `points`, each with its +z towards
 * `faces[i]`.
 */
export function layChain(bone, name, points, faces, size = 1, thin = 1) {
  const last = points.length - 1;
  for (let i = 0; i <= last; i++) {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(last, i + 1)];
    const node = bone[`${name}${i}`];
    aim(node, points[i], [b[0] - a[0], b[1] - a[1], b[2] - a[2]], faces[i]);
    node.scale.set(size, 1, size * thin);
  }
}

const euler = new Euler();
const turn = new Quaternion();

/** Turn everything inside `root` round its middle: about z first, then y, then x. */
export function turnWithin(root, x, y = 0, z = 0) {
  turn.setFromEuler(euler.set(x, y, z));
  for (const child of root.children) {
    child.position.applyQuaternion(turn);
    child.quaternion.premultiply(turn);
  }
}

/**
 * Put all of an animal at `place`, `size` times as large and, behind the glass,
 * `thick` times as deep. The pressing is done on its mesh and its ink line:
 * pressed on the root, a part turned inside it would be lit from the wrong side,
 * because the normals of a skinned mesh follow a bone's own axes only.
 */
export function settle(root, place, size, thick = 1, wide = 1, high = 1) {
  // The mesh that holds the bones, and the ink line beside it.
  for (const skinned of root.parent.parent.children) skinned.scale.z = thick;
  root.position.set(place[0], place[1], place[2] / thick);
  root.scale.set(size * wide, size * high, size);
}

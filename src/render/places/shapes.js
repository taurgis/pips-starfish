/**
 * @file Shapes that any place can use. Each stands on y = 0 around its own
 * origin, with the attributes of engine/geo.js, so the kit can merge them.
 * Flat ones lie on the sand.
 */

import {
  BufferAttribute, BufferGeometry, CircleGeometry, Color,
} from 'three';
import { blob, cyl, paint, tube } from '../engine/geo.js';

/** Numbers that are the same on every visit, from 0 up to 1. */
export function random(seed) {
  let a = Math.floor(seed * 1000) | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A round face that looks at the child, for a hole or a pane of glass. */
export function face(x, y, z, r, colour, sides = 24) {
  const geometry = new CircleGeometry(r, sides);
  geometry.deleteAttribute('uv');
  geometry.translate(x, y, z);
  return paint(geometry, colour);
}

/** A flat ellipse on the sand, `lift` above it. */
export function patch(x, z, rx, rz, colour, lift = 0.006, sides = 14) {
  const geometry = new CircleGeometry(1, sides);
  geometry.deleteAttribute('uv');
  geometry.rotateX(-Math.PI / 2).scale(rx, 1, rz).translate(x, lift, z);
  return paint(geometry, colour);
}

/** A triangle in the plane of the wall, for a pennant or a fin. */
export function triangle(a, b, c, colour) {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array([...a, ...b, ...c]), 3));
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]), 3));
  return paint(geometry, colour);
}

/** A soft lumpy stone of radius `r`. */
export function rock(d, r, colour, rnd) {
  const squash = 0.6 + rnd() * 0.2;
  return blob({ c: [0, r * squash * 0.55, 0], r: [r, r * squash, r * (0.75 + rnd() * 0.25)], seg: d.mid, rot: [0, rnd() * 3, 0] }, colour);
}

/** A round stick with a round end, along `path`. `knob`: how thick the end is. */
export function stick(d, path, thick, colour, knob = 0.8) {
  const shade = new Color(colour);
  const [steps] = d.tube;
  const end = path[path.length - 1];
  return [
    tube({ path, steps, sides: d.sides, radius: (t) => thick * (1 - 0.3 * t), color: (t, a, out) => out.copy(shade).multiplyScalar(0.8 + 0.2 * t) }),
    blob({ c: end, r: [thick * knob, thick * knob, thick * knob], seg: d.small }, colour),
  ];
}

/** A branching coral with knobs, a fan about 1.1 high. */
export function coral(d, colour, rnd) {
  const lean = () => (rnd() - 0.5) * 0.14;
  const branch = (path, thick) => stick(d, path, thick, colour, 1.15);
  return [
    ...branch([[0, 0, 0], [-0.06 + lean(), 0.5, 0], [0.08 + lean(), 1.02, 0]], 0.12),
    ...branch([[0, 0.05, 0], [-0.34, 0.34, 0.05], [-0.56 + lean(), 0.78, 0.05]], 0.1),
    ...branch([[0, 0.1, 0], [0.36, 0.3, -0.05], [0.6 + lean(), 0.66, -0.05]], 0.1),
    ...branch([[-0.3, 0.34, 0.05], [-0.22, 0.62, 0.1], [-0.27 + lean(), 0.86, 0.1]], 0.075),
    ...branch([[0.02, 0.45, 0], [0.26, 0.6, 0.08], [0.34 + lean(), 0.9, 0.08]], 0.07),
  ];
}

/** A round coral with grooves, about 0.55 high. */
export function brain(d, colour) {
  const shape = (v, u) => v.multiplyScalar(1 + 0.07 * Math.sin(u.x * 11 + u.y * 4) * Math.sin(u.z * 9));
  return blob({ c: [0, 0.22, 0], r: [0.46, 0.34, 0.4], seg: d.big, shape }, colour);
}

/** A shell that lies on the sand, about 0.3 wide. */
export function shell(d, colour) {
  const shape = (v, u) => {
    const ridge = 1 + 0.12 * Math.cos(Math.atan2(u.z, u.x) * 9);
    v.x *= ridge;
    v.z *= ridge * (u.z > 0 ? 0.45 : 1);
  };
  return blob({ c: [0, 0.04, 0], r: [0.17, 0.08, 0.17], seg: d.big, shape }, colour);
}

/** A flat blade of weed, `high` tall. The kit lets it sway. */
export function blade(d, high, colour, rnd) {
  const shade = new Color(colour);
  const wave = (rnd() - 0.5) * 0.5;
  const [steps, sides] = d.tube;
  const geometry = tube({
    path: [[0, 0, 0], [wave * 0.5, high * 0.33, 0], [-wave * 0.4, high * 0.66, 0], [wave * 0.5, high, 0]],
    steps: steps + 4,
    sides,
    radius: (t) => 0.17 * (1 - 0.75 * t * t),
    color: (t, a, out) => out.copy(shade).multiplyScalar(0.78 + 0.35 * t),
  });
  return geometry.scale(1, 1, 0.35);
}

/** A post or a mast from `bottom` to `top`. */
export function pole(d, [x, y, z], high, r, colour) {
  return cyl({ c: [x, y + high / 2, z], r, len: high, sides: d.sides }, colour);
}

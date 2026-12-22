/**
 * @file The shapes an animal is made of, in the coordinates of its own part: soft
 * blobs, eyes, a smile and the limb that a chain of bones can bend.
 *
 * A part has `shapes`, which get the ink line, and `details`, which do not: a
 * line round a pupil or a cheek would only make it muddy.
 */

import { BufferAttribute, BufferGeometry, Color } from 'three';
import { INK } from '../../shared/colors.js';
import { blob, ring, soft } from '../engine/geo.js';


/** A colour a step darker or lighter. */
export const darker = (hex, k = 0.72) => `#${new Color(hex).multiplyScalar(k).getHexString()}`;
export const lighter = (hex, k = 0.3) => `#${new Color(hex).lerp(new Color(1, 1, 1), k).getHexString()}`;

/** A big rounded form, darker below and lighter on top. */
export function form(detail, c, r, colour, rot = null) {
  return blob({ c, r, seg: detail.big, rot }, soft(colour), 0);
}

/** A smaller one in one colour. `size` is one of the segment counts of `detail`. */
export function ball(detail, c, r, colour, { rot = null, size = 'mid' } = {}) {
  return blob({ c, r, seg: detail[size], rot }, colour, 0);
}

/** Both sides of something: `make(1)` and `make(-1)`. */
export const both = (make) => [make(1), make(-1)].flat();

/** Eyes that look at you, with a shine. `gap` turns the pupils inwards. */
export function eyes(detail, x, y, z, r, gap = 0) {
  return {
    shapes: both((s) => ball(detail, [x * s, y, z], [r, r * 1.12, r * 0.55], '#ffffff')),
    details: both((s) => [
      ball(detail, [(x - gap) * s, y - r * 0.06, z + r * 0.36], [r * 0.64, r * 0.76, r * 0.36], INK),
      ball(detail, [(x - gap) * s + r * 0.24, y + r * 0.34, z + r * 0.68], [r * 0.24, r * 0.24, r * 0.14], '#ffffff', { size: 'tiny' }),
    ]),
  };
}

export function smile(detail, radius, c) {
  return ring({ c, radius, tube: 0.022, rot: [0, 0, Math.PI], seg: [detail.ring[0], detail.ring[1]], arc: Math.PI }, INK, 0);
}

/**
 * A round limb along +y from 0 to `length`, for a chain of bones: around it,
 * angle 0 is +x and a quarter turn is +z, towards the viewer.
 * @param {{ x?: number, length: number, rings: number, sides: number,
 *           radius: (s: number) => number, colour: (s: number, angle: number, out: Color) => void }} spec
 *   `s` runs from 0 at the root to 1 at the tip; `x` moves the whole limb aside
 */
export function limb({ x = 0, length, rings, sides, radius, colour }) {
  const positions = [];
  const normals = [];
  const colours = [];
  const index = [];
  const out = new Color();
  const push = (p, n, s, angle) => {
    positions.push(...p);
    normals.push(...n);
    colour(s, angle, out);
    colours.push(out.r, out.g, out.b);
  };
  for (let i = 0; i <= rings; i++) {
    const s = i / rings;
    const r = radius(s);
    for (let j = 0; j < sides; j++) {
      const angle = (j / sides) * Math.PI * 2;
      const n = [Math.cos(angle), 0, Math.sin(angle)];
      push([x + n[0] * r, s * length, n[2] * r], n, s, angle);
    }
  }
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < sides; j++) {
      const a = i * sides + j;
      const b = i * sides + ((j + 1) % sides);
      index.push(a, a + sides, b, b, a + sides, b + sides);
    }
  }
  // A rounded tip: one point a little past the end.
  const tip = positions.length / 3;
  push([x, length + radius(1) * 0.9, 0], [0, 1, 0], 1, 0);
  const last = rings * sides;
  for (let j = 0; j < sides; j++) index.push(tip, last + ((j + 1) % sides), last + j);

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3));
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(colours), 3));
  geometry.setAttribute('tint', new BufferAttribute(new Float32Array(positions.length / 3), 1));
  geometry.setIndex(index);
  return geometry;
}

/**
 * @file The sand of the start screen, which fills its lower half: soft dunes and
 * ripples, painted, for no lamp is worked out for it. A dune is light on the way
 * up to its crest and in shade just past it. The grid runs along the crests, so
 * that their edges are sharp with few triangles.
 */

import { BufferAttribute, BufferGeometry, Color } from 'three';
import { noise } from 'pips-engine/world/random.js';

/** Where the sand ends at the back (the painted land begins there) and at the front. */
export const YARD = Object.freeze({ back: -3.6, front: 120, side: 24 });
/** Where the crests lie, from back to front: further apart than their slopes are wide. */
const CRESTS = [-0.9, 3.7, 8.4, 13.4, 19.5];
/** The slopes around a crest: how far from it, and how much lighter or darker. */
const SLOPE = [[-1.9, 0], [-0.7, 0.12], [0, 0.3], [0.05, -0.2], [0.8, -0.11], [1.9, 0]];

/** The same wave for every line of a crest, so that its lines never cross. */
const wave = (z, x) => Math.sin(x * 0.55 + z * 1.3) * 0.34 + Math.sin(x * 1.21 + z * 0.7) * 0.14;

/** The columns: close together where Pip is, wide apart beyond. */
function columns() {
  const out = [];
  for (let x = -YARD.side; x < -10; x += 2.4) out.push(x);
  for (let x = -10; x < 10; x += 0.9) out.push(x);
  for (let x = 10; x < YARD.side; x += 2.4) out.push(x);
  out.push(YARD.side);
  return out;
}

/** @param {{ colours: string[] }} sand of the recipe */
export function dunesGeometry(sand) {
  const [a, b] = sand.colours.map((colour) => new Color(colour));
  const white = new Color(1, 1, 1);
  const position = [];
  const colours = [];
  const colour = new Color();
  const paint = (x, z, light) => {
    colour.copy(a).lerp(b, noise(x * 0.45 + 3, z * 0.4 + 7)).multiplyScalar(0.96 + 0.08 * noise(x * 1.3, z * 0.9));
    if (light > 0) colour.lerp(white, light);
    else colour.multiplyScalar(1 + light);
  };
  const lines = [
    { at: (x) => YARD.back + Math.sin(x * 0.9) * 0.14 + Math.sin(x * 2.3 + 1) * 0.05, light: -0.04 },
    ...CRESTS.flatMap((z) => SLOPE.map(([d, light]) => ({ at: (x) => z + d + wave(z, x), light }))),
    { at: () => YARD.front, light: 0 },
  ];
  const xs = columns();
  const corner = (x, line) => {
    const z = line.at(x);
    // A dune fades out here and there along its crest, so that no two look alike.
    paint(x, z, line.light * (0.45 + 0.75 * noise(x * 0.35 + 11, z * 0.21)));
    position.push(x, 0, z);
    colours.push(colour.r, colour.g, colour.b);
  };
  for (let j = 0; j < lines.length - 1; j++) {
    for (let i = 0; i < xs.length - 1; i++) {
      const [near, far] = [lines[j + 1], lines[j]];
      corner(xs[i], far);
      corner(xs[i], near);
      corner(xs[i + 1], near);
      corner(xs[i], far);
      corner(xs[i + 1], near);
      corner(xs[i + 1], far);
    }
  }
  // Short ripples that the water left, between the crests.
  for (let n = 0; n < 90; n++) {
    const x = (noise(n * 7.31, 2.5) - 0.5) * 34 + (((n * 5) % 9) - 4) * 0.9;
    const z = 1.6 + ((n * 0.618) % 1) * 17;
    const long = 0.35 + noise(n * 1.7, 9) * 0.5;
    const point = (k, thick) => {
      const px = x + k * long;
      const pz = z + wave(z, px) * 0.4 + k * k * 0.16 + thick;
      paint(px, pz, thick ? -0.11 : -0.03);
      position.push(px, 0.004, pz);
      colours.push(colour.r, colour.g, colour.b);
    };
    const fat = (k) => 0.09 * (1 - k * k);
    for (const [from, to] of [[-1, -0.33], [-0.33, 0.33], [0.33, 1]]) {
      point(from, 0);
      point(from, fat(from));
      point(to, fat(to));
      point(from, 0);
      point(to, fat(to));
      point(to, 0);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(colours), 3));
  return geometry;
}

/**
 * @file The ground of the tide pool: a floor of sand, a rock under every animal,
 * and a few pebbles and shells. One mesh for the sand, one for all the rest. Both
 * wear the materials of the places, which know the water.
 */

import { BufferAttribute, Color, Mesh, PlaneGeometry } from 'three';
import { blob, DETAIL, merge, soft } from '../engine/geo.js';
import { FLOOR } from '../places/anchors.js';
import { sandMaterial, sceneryMaterial } from '../places/kit.js';

const SAND = ['#f0d79a', '#e3c27f'];
const ROCKS = ['#b7a9a0', '#a2a5b5', '#94a3ac', '#8b96ac', '#81899f'];
const PEBBLES = ['#e8b7a4', '#d8cfc0', '#9fb6c3', '#f2e2c4'];

/** The same numbers on every visit. */
const share = (i, step) => (i * step) % 1;

/** @param {import('../../contracts.js').QualityPreset} preset */
export function createSand(preset) {
  const cells = preset === 'saver' ? 24 : 48;
  const geometry = new PlaneGeometry(48, 16, cells, cells / 2);
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, FLOOR, -1.5);
  const at = geometry.attributes.position;
  const colours = new Float32Array(at.count * 3);
  const [a, b] = SAND.map((hex) => new Color(hex));
  const colour = new Color();
  for (let i = 0; i < at.count; i++) {
    const [x, z] = [at.getX(i), at.getZ(i)];
    const blotch = 0.5 + 0.5 * Math.sin(x * 1.3 + Math.sin(z * 0.9) * 2) * Math.sin(z * 1.1 + x * 0.4);
    colour.copy(a).lerp(b, blotch);
    colours.set([colour.r, colour.g, colour.b], i * 3);
  }
  geometry.setAttribute('color', new BufferAttribute(colours, 3));
  const mesh = new Mesh(geometry, sandMaterial);
  mesh.name = 'pool sand';
  return mesh;
}

/**
 * A rock with a flat top, standing on the sand: the top is where the animal sits.
 * Those of one row are wide enough to touch, so that the rows read as ledges.
 * @param {import('./pool-layout.js').Spot} spot @param {number} row
 */
function rock(d, spot, row, i) {
  const high = spot.y - FLOOR + 0.2;
  const ry = high / 1.45;
  const wide = Math.min(1.7, spot.wide * 0.66) * (0.9 + 0.2 * share(i + 1, 0.618));
  const shape = (v, u) => {
    // A flat top with a round edge, and bumps that grow towards the foot.
    const flat = Math.min(u.y, 0.45) / 0.45;
    if (u.y > 0) v.y = ry * 0.45 * (1 - (1 - flat) ** 2);
    const bump = 1 + 0.1 * Math.sin(Math.atan2(u.z, u.x) * 4 + i * 2.3) * (1 - Math.max(0, u.y));
    v.x *= bump * (u.y > 0 ? 1.12 : 1);
    v.z *= bump;
  };
  const base = new Color(ROCKS[row % ROCKS.length]).multiplyScalar(0.96 + 0.08 * share(i + 1, 0.754));
  return blob({
    c: [spot.x, spot.y - ry * 0.45, spot.z - 0.2], r: [wide, ry, Math.min(0.75, wide * 0.6)], seg: d.big, shape,
  }, soft(`#${base.getHexString()}`), 0);
}

/**
 * @param {import('./pool-layout.js').Spot[]} spots
 * @param {number} wide of the picture, in world units
 * @param {import('../../contracts.js').QualityPreset} preset
 */
export function createRocks(spots, wide, preset) {
  const d = DETAIL[preset];
  const heights = [...new Set(spots.map((spot) => spot.y))];
  const shapes = spots.map((spot, i) => rock(d, spot, heights.indexOf(spot.y), i));
  const count = preset === 'saver' ? 6 : 16;
  for (let i = 0; i < count; i++) {
    const x = (share(i + 1, 0.618) - 0.5) * wide;
    const z = -1.2 + share(i + 1, 0.754) * 3;
    const r = 0.07 + share(i + 1, 0.391) * 0.1;
    shapes.push(blob({ c: [x, FLOOR + r * 0.3, z], r: [r * 1.3, r * 0.6, r], seg: d.tiny }, PEBBLES[i % PEBBLES.length], 0));
  }
  const mesh = new Mesh(merge(shapes), sceneryMaterial);
  mesh.name = 'pool rocks';
  return mesh;
}

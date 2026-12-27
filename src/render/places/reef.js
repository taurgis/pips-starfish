/**
 * @file The sunny reef: a little blue boat that ran aground on the sand, between
 * corals and weed. Its hull is the wall that the holes are in: calm, and darker
 * than wood and iron.
 */

import { blob, box, ring, slab, soft } from '../engine/geo.js';
import { FLOOR, WALL } from './anchors.js';
import { createPlace } from './kit.js';
import { brain, coral, pole, rock, shell, stick, triangle } from './shapes.js';

/** The top of the hull, as height above the sand. */
const TOP = WALL.top - FLOOR;
const ROWS = 8;
const PLANKS = ['#3d6f91', '#346384', '#457798', '#386988'];

/** Half the width of the hull: a little narrower at its keel. */
const half = (y) => 2.4 + 0.24 * Math.max(0, y / TOP) ** 0.6;

const tall = TOP / ROWS;

/** Half of the planks of the hull: the rows from `first` on. */
function planks(first) {
  return (d, rnd) => Array.from({ length: ROWS / 2 }, (_, n) => {
    const i = first + n;
    const y = (i + 0.5) * tall;
    return [
      box({ c: [(rnd() - 0.5) * 0.06, y, WALL.z - 0.16], size: [half(y) * 2, tall - 0.035, 0.32], radius: 0.07, detail: d }, soft(PLANKS[i % PLANKS.length])),
      // Dark behind the joints, or the sky would show between the planks.
      slab({ c: [0, y, WALL.z - 0.34], size: [half(y) * 2 - 0.1, tall + 0.03, 0.04] }, '#1f3c58'),
    ];
  });
}

/** The two ribs along the sides of the hull, with their rivets. */
function ribs(d) {
  return [-1, 1].flatMap((side) => {
    const path = [0, 0.25, 0.5, 0.75, 1].map((k) => [side * (half(k * TOP) + 0.02), k * TOP, -0.2]);
    const rivets = Array.from({ length: ROWS }, (_, i) => {
      const y = (i + 0.5) * tall;
      return blob({ c: [side * (half(y) + 0.02), y, -0.07], r: [0.05, 0.05, 0.03], seg: d.tiny }, '#ffd98a');
    });
    return [...stick(d, path, 0.13, '#2b4f70'), ...rivets];
  });
}

/** The rail, the red band, the mast and the sand against the keel. */
function trim(d) {
  const band = (y, high, wide, z, deep, colour) => box({ c: [0, y, z], size: [wide, high, deep], radius: 0.1, detail: d }, soft(colour));
  return [
    // The red band with its white line, above the highest hole.
    band(TOP - 0.24, 0.2, half(TOP) * 2 - 0.1, -0.07, 0.06, '#e8604c'),
    band(TOP - 0.06, 0.07, half(TOP) * 2 - 0.12, -0.07, 0.05, '#fff3da'),
    band(TOP + 0.16, 0.34, half(TOP) * 2 + 0.34, -0.23, 0.5, '#f4e2bd'),
    pole(d, [-1.9, TOP + 0.3, -0.3], 1, 0.06, '#d9a066'),
    blob({ c: [-1.9, TOP + 1.32, -0.3], r: [0.09, 0.09, 0.09], seg: d.small }, '#ffd98a'),
    triangle([-1.86, TOP + 1.22, -0.3], [-1.86, TOP + 0.68, -0.3], [-1.12, TOP + 0.95, -0.3], '#e8604c'),
    // Sand that has drifted against the keel.
    ...[[-2.05, 0.8], [0.3, 0.6], [2.15, 0.8]].map(([x, wide]) => blob({ c: [x, 0, 0.05], r: [wide, 0.2, 0.36], seg: d.mid }, '#f0d697')),
  ];
}

/** A life ring that was washed ashore. */
function lifeRing(d) {
  const at = { c: [0, 0, 0], radius: 0.46, seg: [d.ring[0] + 2, d.ring[1] * 2] };
  const whole = ring({ ...at, tube: 0.13 }, '#fff3da');
  const red = [0, 1, 2, 3].map((i) => ring({ ...at, tube: 0.14, arc: Math.PI / 4, rot: [0, 0, (i * Math.PI) / 2] }, '#e8604c'));
  return [whole, ...red].map((g) => g.rotateX(-0.45).translate(0, 0.5, 0));
}

/** An anchor that sticks in the sand. */
function anchor(d) {
  const iron = '#5b7188';
  return [
    pole(d, [0, 0, 0], 1.05, 0.08, iron),
    ring({ c: [0, 1.18, 0], radius: 0.15, tube: 0.05, seg: d.ring }, iron),
    pole(d, [0, 0.78, 0], 0.08, 0.08, iron),
    ...stick(d, [[-0.3, 0.82, 0], [0, 0.82, 0], [0.3, 0.82, 0]], 0.065, iron),
    ...stick(d, [[0, 0.1, 0], [-0.3, 0.14, 0], [-0.46, 0.44, 0]], 0.08, iron),
    ...stick(d, [[0, 0.1, 0], [0.3, 0.14, 0], [0.46, 0.44, 0]], 0.08, iron),
  ].map((g) => g.rotateZ(-0.22));
}

const corals = (colour) => (d, rnd) => coral(d, colour, rnd);

export default createPlace({
  name: 'reef',
  sea: { deep: 0x1c739c, shallow: 0x74dbe0, air: 0xfbe9c4, sky: 0xbfe6ea, far: 0xeac88e, tides: true },
  mist: { lift: 0.3, strength: 0.3, grey: 0.15 },
  sand: {
    colours: ['#efd391', '#e5c27c'],
    shade: '#bd9a60',
    pool: '#79d0d2',
    rim: '#cdae72',
    pools: [[1.3, 2.4, 0.8, 0.6], [-4.6, 2.0, 1.1, 0.75], [5.4, 2.8, 1.3, 0.9], [-3.6, -3.2, 1.5, 1.1], [4.3, -4.4, 2.1, 1.4]],
  },
  wall: [planks(0), planks(ROWS / 2), ribs, trim],
  props: [
    { make: corals('#ff7fa8'), at: [[-3.66, 0.95, 0.95], [7.9, 0, 1.5]] },
    { make: corals('#ffa552'), at: [[2.92, 1.15, 0.9, 0.4], [-8.4, 0.2, 1.5]] },
    { make: corals('#c58bff'), at: [[5.0, -0.6, 1.7, 0.3]] },
    { make: corals('#ffc23e'), at: [[-5.4, -0.8, 1.8, -0.3]] },
    { make: corals('#5fd0c0'), at: [[-7.2, -5, 1.9], [6.6, -6, 2.1, 0.5]], extra: true },
    { make: (d) => [brain(d, '#ff9a8b')], at: [[3.55, 0.35, 1], [-4.5, -0.3, 1.15]] },
    { make: (d, rnd) => [rock(d, 0.42, '#c9b39a', rnd)], at: [[-3.95, 1.55, 1], [3.8, 1.85, 0.75], [6.2, 1.2, 1.6], [-6.9, 1.8, 1.4]] },
    { make: (d) => [shell(d, '#ffb9a3')], at: [[1.05, 1.9, 1, 0.5], [-0.8, 2.7, 1.2, -0.7], [3.3, 2.5, 1, 2]], extra: true },
    { make: (d, rnd) => [rock(d, 0.11, '#cfe3df', rnd)], at: [[-1.5, 1.6], [0.3, 1.2, 0.7], [1.9, 1.5, 0.8], [2.4, 2.6], [-2.9, 2.3, 1.2]], extra: true },
    { make: lifeRing, at: [[3.62, -0.25, 1, -0.3]], extra: true },
    { make: anchor, at: [[-5.0, 1.0, 1, 0.3]], extra: true },
  ],
  litter: [(d, rnd) => [rock(d, 0.12, '#cfe3df', rnd)], (d) => [shell(d, '#ffb9a3')], (d, rnd) => [rock(d, 0.09, '#e9a79a', rnd)], (d) => [shell(d, '#fff1dc')]],
  plants: [
    [-3.4, 0.2, 3.3, '#2fa583'], [-3.85, 0.5, 2.2, '#3fb86a'], [3.45, 0.15, 2.9, '#3fb86a'], [3.95, 0.45, 1.9, '#2fa583'],
    [-4.9, 0.8, 2.5, '#3fb86a'], [4.7, 0.3, 3.4, '#2fa583'], [6.9, 0, 4, '#3fb86a'], [-7, -0.4, 3.8, '#2fa583'],
    [-6.4, 0.4, 2.3, '#3fb86a'], [7.3, 0.6, 2.5, '#2fa583'],
  ],
  front: { rim: '#ffe6ae', hole: '#1b1a35', frame: '#efbd6b', rivet: '#a8742c', glass: '#1d4c76' },
});

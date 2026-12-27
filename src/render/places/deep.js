/**
 * @file The deep sea: a small submarine that lies on the dark floor, among small
 * lights. Its side is the wall that the holes are in: calm, and darker than wood
 * and iron. The sea never leaves here, so there is no moon and nothing has to
 * stay clear of one.
 */

import { Color } from 'three';
import {
  blob, box, cyl, ring, slab, soft,
} from '../engine/geo.js';
import { FLOOR, WALL } from './anchors.js';
import { createPlace } from './kit.js';
import { face, pole, rock, stick } from './shapes.js';

/** The top of the hull, as height above the sand. */
const TOP = WALL.top - FLOOR;
/** Half the width of the hull. */
const HALF = 2.5;
const PLATES = ['#1c5a57', '#19514f', '#20635f'];
/** Copper, on the rims and the deck. */
const TRIM = '#b06f48';
const METAL = '#66799b';

/** A colour that shines by itself: brighter than paint can be. */
const lit = (hex, k = 2.4) => new Color(hex).multiplyScalar(k);
const LAMP = '#ffdf8a';

/** A small round light. */
const lamp = (d, c, r, colour = LAMP) => blob({ c, r: [r, r, r], seg: d.small }, lit(colour));

/** Three wide plates of the hull, one per step, with rivets along their seams. */
function plate(row) {
  const tall = TOP / 3;
  return (d) => {
    const y = (row + 0.5) * tall;
    const rivets = [-1.95, -1.3, -0.65, 0, 0.65, 1.3, 1.95].map((x) => (
      blob({ c: [x, row * tall + 0.13, -0.055], r: [0.04, 0.04, 0.02], seg: d.tiny }, '#3d827c')));
    return [
      box({ c: [0, y, WALL.z - 0.16], size: [HALF * 2, tall - 0.035, 0.32], radius: 0.08, detail: d }, soft(PLATES[row])),
      // Dark behind the seams.
      slab({ c: [0, y, WALL.z - 0.34], size: [HALF * 2 - 0.1, tall + 0.03, 0.04] }, '#08201f'),
      ...rivets,
    ];
  };
}

/** The round nose with its lit window, behind the side of the boat. */
function nose(d) {
  const front = blob({ c: [-2.3, TOP * 0.45, -0.75], r: [1.7, TOP * 0.45, 0.6], seg: d.big }, soft('#174b49'));
  // A lit window in the nose, seen on a wide screen.
  const window = [
    face(-3.3, TOP * 0.55, -0.22, 0.34, lit('#ffd56b', 1.5)),
    ring({ c: [-3.3, TOP * 0.55, -0.2], radius: 0.38, tube: 0.08, seg: d.ring }, METAL),
  ];
  return [front, ...window];
}

/** The tail with its fins and screw, at the other side. */
function stern(d) {
  const tail = blob({ c: [2.3, TOP * 0.45, -0.75], r: [1.45, TOP * 0.32, 0.55], seg: d.big }, soft('#174b49'));
  const fins = [1, -1].map((up) => (
    box({ c: [3.2, TOP * 0.45 + up * 1.45, -0.75], size: [0.5, 1.2, 0.16], radius: 0.08, detail: d, rot: [0, 0, up * -0.35] }, soft(TRIM))));
  const hub = [3.95, TOP * 0.45, -0.7];
  const screw = [0, 1, 2].map((i) => {
    const a = (i / 3) * Math.PI * 2 + 0.3;
    return blob({ c: [hub[0] + 0.12, hub[1] + Math.sin(a) * 0.45, hub[2] + Math.cos(a) * 0.45], r: [0.07, 0.48, 0.2], seg: d.mid, rot: [-a + Math.PI / 2, 0, 0] }, soft(METAL));
  });
  return [tail, ...fins, cyl({ c: hub, r: 0.17, len: 0.5, sides: d.sides, axis: 'x' }, METAL), ...screw];
}

/** The strip down one side of the plates, with its rivets. */
function seam(side) {
  return (d) => {
    const x = side * HALF;
    const rivets = Array.from({ length: 10 }, (_, i) => (
      blob({ c: [x, 0.35 + i * 0.72, -0.015], r: [0.05, 0.05, 0.03], seg: d.tiny }, '#f0c08a')));
    return [box({ c: [x, TOP / 2, -0.1], size: [0.24, TOP, 0.13], radius: 0.05, detail: d }, soft(TRIM)), ...rivets];
  };
}

/** The deck with its rail and lamps. */
function deck(d) {
  const rail = [-1.85, -1.15, -0.45, 0.25].flatMap((x) => [
    pole(d, [x, TOP + 0.28, -0.25], 0.34, 0.035, METAL),
    blob({ c: [x, TOP + 0.62, -0.25], r: [0.06, 0.06, 0.06], seg: d.tiny }, METAL),
  ]);
  return [
    box({ c: [0, TOP + 0.14, -0.23], size: [HALF * 2 + 0.34, 0.3, 0.46], radius: 0.12, detail: d }, soft(TRIM)),
    ...rail,
    lamp(d, [-2.45, TOP + 0.36, -0.15], 0.1),
    lamp(d, [2.45, TOP + 0.36, -0.15], 0.1),
  ];
}

/**
 * The tower with its periscope. It stands right of the middle: the buttons of a
 * level cover the top left.
 */
function tower(d) {
  return [
    box({ c: [1.45, TOP + 0.5, -0.5], size: [1.25, 0.56, 0.4], radius: 0.24, detail: d }, soft('#2a716c')),
    // Two lit windows.
    lamp(d, [1.21, TOP + 0.5, -0.3], 0.1),
    lamp(d, [1.69, TOP + 0.5, -0.3], 0.1),
    pole(d, [1.45, TOP + 0.62, -0.45], 0.44, 0.075, METAL),
    cyl({ c: [1.29, TOP + 1.06, -0.45], r: 0.11, len: 0.42, sides: d.sides, axis: 'x' }, METAL),
    blob({ c: [1.05, TOP + 1.06, -0.45], r: [0.05, 0.09, 0.09], seg: d.small }, lit('#9ff3ff', 1.8)),
  ];
}

/**
 * Specks of light that float far behind, from the floor to far above the boat.
 * A part of the wall, so that every quality has them.
 */
function specks(d, rnd) {
  const colours = ['#7ff0e0', '#8fc8ff', '#c9a8ff'];
  return Array.from({ length: 17 }, (_, i) => {
    // Every other one above the boat, the rest at the sides.
    const above = i % 2 === 0;
    const x = above ? -3 + rnd() * 6 : (i % 4 === 1 ? -1 : 1) * (3.1 + rnd() * 5);
    const y = above ? 8.2 + rnd() * 4 : 1 + rnd() * 9;
    const r = 0.025 + rnd() * 0.03;
    return blob({ c: [x, y, -2.5 - rnd() * 3], r: [r, r, r], seg: d.tiny }, lit(colours[i % 3], 2));
  });
}

/** A stalk with a light on it, about 1 high. */
const glower = (colour) => (d, rnd) => {
  const bend = 0.18 + rnd() * 0.2;
  return [[0, 1, bend], [0.24, 0.62, -bend * 0.8], [-0.2, 0.4, bend * 0.5]].flatMap(([x, high, lean]) => [
    ...stick(d, [[x * 0.4, 0, 0], [x, high * 0.6, 0], [x + lean, high, 0]], 0.04, '#3b4a78', 0.6),
    lamp(d, [x + lean, high + 0.04, 0], 0.05 + high * 0.04, colour),
  ]);
};

/** A group of tube worms: dim tubes with a bright crown. */
function worms(d, rnd) {
  return [[0, 0.85], [-0.24, 0.55], [0.22, 0.65], [0.05, 0.36]].flatMap(([x, high], i) => {
    const z = i === 3 ? 0.22 : rnd() * 0.1;
    return [
      cyl({ c: [x, high / 2, z], r: 0.1, top: 0.08, len: high, sides: d.sides }, '#8d93b8'),
      blob({ c: [x, high + 0.05, z], r: [0.11, 0.09, 0.11], seg: d.small }, lit('#ff6f61', 1.5)),
    ];
  });
}

/** A chimney of stone with a warm glow in its mouth. */
function chimney(d, rnd) {
  return [
    cyl({ c: [0, 0.55, 0], r: 0.55, top: 0.3, len: 1.1, sides: d.sides }, '#2b3050'),
    cyl({ c: [0.06, 1.55, 0], r: 0.32, top: 0.2, len: 0.95, sides: d.sides }, '#333a5e'),
    ring({ c: [0.06, 2.02, 0], radius: 0.2, tube: 0.06, seg: d.ring, rot: [Math.PI / 2, 0, 0] }, lit('#ff9a4d', 1.8)),
    // Warm specks that rise from it.
    ...[[0.1, 2.3, 0.05], [-0.08, 2.62, 0.04], [0.14, 2.98, 0.03]].map(([x, y, r]) => lamp(d, [x, y, 0], r, '#ffb070')),
    rock(d, 0.4, '#2b3050', rnd).translate(0.45, 0, 0.15),
  ];
}

/** A starry pebble: a small light that lies on the floor. */
const pebble = (colour) => (d) => [blob({ c: [0, 0.05, 0], r: [0.09, 0.06, 0.09], seg: d.small }, lit(colour, 1.7))];

export default createPlace({
  name: 'deep',
  sea: { deep: 0x040817, shallow: 0x10204a, air: 0x10204a, sky: 0x10204a, far: 0x141a36, tides: false },
  mist: { lift: -0.35, strength: 0.35, grey: 0.2 },
  sand: {
    colours: ['#39436a', '#2f385c'],
    shade: '#171d38',
    pool: '#2f385c',
    rim: '#2f385c',
    pools: [],
  },
  wall: [plate(0), plate(1), plate(2), nose, stern, seam(-1), seam(1), deck, tower, specks, specks],
  props: [
    { make: glower('#7ff0e0'), at: [[-3.75, 0.55, 1.35], [3.9, 0.2, 1.9], [-6.2, -1, 2.2]] },
    { make: glower('#c9a8ff'), at: [[3.25, 1.15, 1.05], [-4.6, -0.3, 1.8], [6.8, -2, 2.4]] },
    { make: glower('#7ff0e0'), at: [[1.75, 1.35, 0.55], [-7.4, 1, 1.6]], extra: true },
    { make: worms, at: [[-3.9, 1.5, 1], [3.45, 0.2, 1.25, 0.4], [5.6, 0.9, 1.3]] },
    { make: chimney, at: [[-5.6, -1.2, 1.5], [5.3, -1.5, 1.7, 2], [-8.2, -5, 2]] },
    { make: pebble('#7ff0e0'), at: [[-1.4, 1.5], [0.9, 2.5, 1.2], [3.0, 2.3]] },
    { make: pebble('#c9a8ff'), at: [[-0.2, 2.9], [2.1, 1.35, 0.8], [-3.1, 2.4, 1.1]] },
    { make: pebble('#8fc8ff'), at: [[-0.75, 1.15, 0.7], [1.4, 3.6], [-4.4, 2.6, 1.2], [4.6, 2.2]], extra: true },
    { make: (d, rnd) => [rock(d, 0.42, '#2b3358', rnd)], at: [[-4.3, 1.9, 1], [4.0, 1.8, 0.85], [6.4, 1.3, 1.5], [-6.9, 1.8, 1.3]] },
    { make: (d, rnd) => [rock(d, 0.12, '#55608c', rnd)], at: [[-1.9, 2.0], [0.2, 1.2, 0.7], [1.2, 1.7, 0.9], [2.6, 3.0, 1.1]], extra: true },
  ],
  litter: [pebble('#7ff0e0'), (d, rnd) => [rock(d, 0.11, '#55608c', rnd)], pebble('#c9a8ff'), (d, rnd) => [rock(d, 0.09, '#3b4470', rnd)]],
  plants: [
    [-3.15, 0.15, 1.5, '#3a3f7a'], [3.15, 0.15, 1.8, '#2e5170'], [-5, 0.3, 2.4, '#2e5170'],
    [4.9, 0.4, 2.1, '#3a3f7a'], [-7.4, -0.5, 3, '#3a3f7a'], [7.6, -0.3, 2.8, '#2e5170'],
  ],
  front: { rim: '#ffe6ae', hole: '#0c0a18', frame: '#8a9cbc', rivet: '#dce5f5', glass: '#14305c' },
});

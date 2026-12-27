/**
 * @file The old shipwreck: the high stern of a ship that has lain here for long,
 * purple in a lilac sea. Its hull is the wall that the holes are in, with a row
 * of portholes along the keel and lit cabin windows above the rail. Beside it
 * lie the rest of the ship: the bow, bare ribs and barrels.
 *
 * Nothing here looks like a thing of an idea (no bell, hook, wheel or lamp), and
 * no window looks like a hole: every one has bars across it.
 */

import { blob, box, cyl, ring, slab, soft, tube } from '../engine/geo.js';
import { FLOOR, WALL } from './anchors.js';
import { createPlace } from './kit.js';
import { coral, face, rock, shell, stick, triangle } from './shapes.js';

/** The top of the hull, as height above the sand. */
const TOP = WALL.top - FLOOR;
const ROWS = 9;
const PLANKS = ['#66558f', '#5b4b84', '#6e5c96', '#60508a'];
const TIMBER = '#43356b';
const DARK = '#2b2149';
const BRASS = '#d3a15a';
const NAIL = '#c9b7ea';

/** Half the width of the hull: it widens towards the rail. */
const half = (y) => 2.38 + 0.26 * Math.max(0, y / TOP) ** 2;

const tall = TOP / ROWS;

/** One plank. The rounded box of the coarsest quality would end in a point, so it is flat there. */
const plank = (d, c, size, spec) => (d.box === 0 ? slab({ c, size }, spec) : box({ c, size, radius: 0.07, detail: d }, spec));

/** Some of the planks of the hull: the rows from `first` to `end`. */
function planks(first, end) {
  return (d, rnd) => Array.from({ length: end - first }, (_, n) => {
    const i = first + n;
    const y = (i + 0.5) * tall;
    const side = i % 2 ? 1 : -1;
    const edge = half(y);
    const colour = PLANKS[i % PLANKS.length];
    return [
      plank(d, [(rnd() - 0.5) * 0.08, y, WALL.z - 0.16], [edge * 2, tall - 0.035, 0.32], soft(colour)),
      slab({ c: [0, y, WALL.z - 0.34], size: [edge * 2 - 0.1, tall + 0.03, 0.04] }, DARK),
      // Here and there the end of a plank sticks out past the ribs, broken off.
      ...(i % 3 === 1 ? [slab({ c: [side * (edge + 0.14), y, -0.3], size: [0.36 + rnd() * 0.2, tall * 0.55, 0.14], rot: [0, 0, (rnd() - 0.5) * 0.3] }, colour)] : []),
    ];
  });
}

/** A rib along one side, which goes on `over` the rail and ends broken. */
function rib(side, over) {
  return (d) => {
    const at = (y, out = 0) => [side * (half(y) + 0.04 + out), y, -0.2];
    const end = TOP + over;
    const path = [at(0), at(TOP * 0.35), at(TOP * 0.7), at(TOP), [side * (half(TOP) + 0.16), end, -0.22]];
    const nails = Array.from({ length: ROWS }, (_, i) => {
      const y = (i + 0.5) * tall;
      return blob({ c: [side * (half(y) + 0.04), y, -0.05], r: [0.06, 0.06, 0.03], seg: d.tiny }, NAIL);
    });
    const [x, y] = [side * (half(TOP) + 0.16), end];
    return [
      ...stick(d, path, 0.16, TIMBER, 0.5),
      triangle([x - 0.11, y - 0.05, -0.2], [x + 0.11, y - 0.05, -0.2], [x + side * 0.06, y + 0.34, -0.2], TIMBER),
      ...nails,
    ];
  };
}

/** A window that is lit from inside, with a brass frame and bars across it. */
function cabinWindow(d, x, y, z, r) {
  return [
    face(x, y, z, r, '#ffd97a', 16),
    ring({ c: [x, y, z + 0.01], radius: r, tube: 0.045, seg: d.ring }, BRASS),
    slab({ c: [x, y, z + 0.02], size: [r * 1.9, 0.045, 0.02] }, BRASS),
    slab({ c: [x, y, z + 0.02], size: [0.045, r * 1.9, 0.02] }, BRASS),
  ];
}

/** A heavy timber at `c`, leaning by `lean`. */
const beam = (d, c, size, colour, lean = 0) => box({ c, size, radius: 0.08, rot: [0, 0, lean], detail: d }, soft(colour));

/** The rail, broken in two, and the gold band under it. */
function rail(d) {
  const edge = half(TOP);
  return [
    beam(d, [-0.95, TOP + 0.13, -0.23], [edge * 2 - 1.5, 0.3, 0.5], '#a87b63'),
    beam(d, [1.98, TOP + 0.08, -0.23], [edge - 1.1, 0.3, 0.5], '#a87b63', -0.09),
    // The gold band, above the highest hole.
    box({ c: [0, TOP - 0.2, -0.07], size: [edge * 2 - 0.1, 0.13, 0.06], radius: 0.05, detail: d }, soft(BRASS)),
    ...[-1.7, -0.85, 0, 0.85, 1.7].map((x) => blob({ c: [x, TOP - 0.2, -0.04], r: [0.09, 0.09, 0.03], seg: d.tiny }, '#ffe3a6')),
  ];
}

/** The cabin at the stern, on top of the rail. */
function cabin(d) {
  return [
    beam(d, [-1.48, TOP + 0.62, -0.42], [1.86, 0.7, 0.4], '#56467f'),
    beam(d, [-1.48, TOP + 1.04, -0.42], [2.1, 0.17, 0.52], BRASS),
    ...[-2.05, -1.48, -0.91].flatMap((x) => cabinWindow(d, x, TOP + 0.62, -0.19, 0.19)),
  ];
}

/** The broken mast with what is left of its sail. */
function mast(d) {
  const z = -0.55;
  const cloth = '#e6d7ee';
  const fold = '#cbb8da';
  const yard = TOP + 1.62;
  return [
    ...stick(d, [[0.3, TOP - 0.1, z - 0.1], [0.38, TOP + 1.1, z - 0.1], [0.5, TOP + 2.45, z - 0.1]], 0.13, '#7b5a62', 0.4),
    triangle([0.4, TOP + 2.4, z - 0.1], [0.6, TOP + 2.4, z - 0.1], [0.62, TOP + 2.8, z - 0.1], '#7b5a62'),
    ...stick(d, [[-0.52, yard - 0.1, z], [0.4, yard, z], [1.32, yard + 0.08, z]], 0.075, '#7b5a62'),
    ...sail(yard, z, cloth, fold),
  ];
}

/** A patched sail with a ragged foot: a broad cloth, so that it reads as one. */
function sail(yard, z, cloth, fold) {
  const foot = TOP + 0.78;
  const [left, right] = [-0.42, 1.22];
  const wide = (right - left) / 5;
  return [
    triangle([left, yard - 0.1, z], [left + 0.08, foot, z], [right - 0.08, foot, z], cloth),
    triangle([left, yard - 0.1, z], [right - 0.08, foot, z], [right, yard + 0.06, z], cloth),
    // Short tatters, of uneven length.
    ...[0.24, 0.1, 0.31, 0.14, 0.22].map((long, i) => {
      const x = left + 0.08 + i * wide * 0.96;
      return triangle([x, foot + 0.01, z], [x + wide * 0.45, foot - long, z], [x + wide * 0.96, foot + 0.01, z], cloth);
    }),
    slab({ c: [0.02, foot + 0.3, z + 0.02], size: [0.34, 0.3, 0.01], rot: [0, 0, 0.14] }, fold),
    slab({ c: [0.86, foot + 0.5, z + 0.02], size: [0.26, 0.24, 0.01], rot: [0, 0, -0.1] }, fold),
  ];
}

/** Portholes along the keel, under the part of the wall that the game needs. */
function keel(d) {
  const ports = [-1.15, 0.2, 1.55].flatMap((x) => {
    const y = 0.6;
    return [
      face(x, y, -0.035, 0.24, '#8fb8d8', 16),
      // A glint, so that it reads as glass.
      triangle([x - 0.17, y + 0.02, -0.03], [x - 0.01, y + 0.18, -0.03], [x - 0.07, y + 0.19, -0.03], '#f1fbff'),
      ring({ c: [x, y, -0.03], radius: 0.27, tube: 0.045, seg: [d.ring[0], d.ring[1] + 4] }, BRASS),
      slab({ c: [x, y, -0.01], size: [0.5, 0.045, 0.02] }, BRASS),
      slab({ c: [x, y, -0.01], size: [0.045, 0.5, 0.02] }, BRASS),
    ];
  });
  // Sand that has drifted against the keel.
  const sand = [[-2.0, 0.8], [-0.45, 0.55], [0.9, 0.45], [2.15, 0.75]]
    .map(([x, wide]) => blob({ c: [x, 0, 0.05], r: [wide, 0.2, 0.36], seg: d.mid }, '#d3b5ad'));
  return [...ports, ...sand];
}

/** The bow of the ship, which broke off and lies on its side in the sand. */
function bow(d) {
  const shape = [[2.5, 0.32], [2.9, 0.85], [2.6, 1.38], [2.0, 1.91], [1.2, 2.42]];
  const boards = shape.map(([wide, y], i) => box({ c: [(2.9 - wide) * 0.45, y, i * -0.03], size: [wide, 0.5, 0.7], radius: 0.12, detail: d }, soft(PLANKS[i % PLANKS.length])));
  return [
    ...boards,
    ...stick(d, [[1.3, 0.1, 0.1], [1.5, 1.4, 0.1], [1.35, 2.7, 0], [0.8, 3.5, -0.1]], 0.17, TIMBER, 0.6),
    ...cabinWindow(d, -0.1, 1.15, 0.39, 0.27),
  ].map((g) => g.rotateZ(0.14));
}

/** One rib that still stands, bent like the side of the ship it held. */
function loneRib(d) {
  return [
    ...stick(d, [[0.5, 0, 0], [0.62, 1.0, 0], [0.35, 2.1, 0], [-0.3, 2.9, 0]], 0.18, TIMBER, 0.6),
    blob({ c: [0.62, 1.0, 0.17], r: [0.06, 0.06, 0.03], seg: d.tiny }, NAIL),
    blob({ c: [0.37, 2.1, 0.16], r: [0.06, 0.06, 0.03], seg: d.tiny }, NAIL),
  ];
}

/** A barrel with two iron hoops. */
function barrel(d) {
  const bulge = (v, u) => {
    const k = 1 - 0.28 * u.y * u.y;
    v.set(u.x * k * 0.46, Math.max(-0.52, Math.min(0.52, u.y * 0.7)), u.z * k * 0.46);
  };
  const hoop = (y) => ring({ c: [0, y, 0], radius: 0.4, tube: 0.045, rot: [Math.PI / 2, 0, 0], seg: [d.ring[0], d.ring[1] + 5] }, '#5d6f92');
  return [
    blob({ c: [0, 0, 0], r: [1, 1, 1], seg: d.big, shape: bulge }, soft('#a5687a')),
    cyl({ c: [0, 0.53, 0], r: 0.33, len: 0.05, sides: d.sides }, '#c48a8f'),
    hoop(-0.3),
    hoop(0.3),
  ].map((g) => g.translate(0, 0.52, 0));
}

/** A round timber that has fallen, with rope still wound around it. */
function log(d) {
  return [
    ...stick(d, [[-1.3, 0.2, 0.2], [0, 0.18, 0], [1.3, 0.22, -0.2]], 0.2, '#7b5a62', 0.9),
    ...[-0.45, -0.3].map((x) => ring({ c: [x, 0.19, 0.06], radius: 0.19, tube: 0.04, rot: [0, Math.PI / 2 + 0.15, 0], seg: d.ring }, '#d9b98a')),
  ];
}

/** Boards that came loose and lie flat on the sand. */
function driftBoards() {
  return [
    slab({ c: [0, 0.04, 0], size: [0.95, 0.07, 0.19], rot: [0, 0.35, 0] }, '#6e5c96'),
    slab({ c: [0.22, 0.05, 0.3], size: [0.6, 0.07, 0.17], rot: [0, -0.3, 0] }, '#5b4b84'),
  ];
}

/** A coil of old rope. */
function coil(d) {
  return [0.34, 0.24, 0.14].map((radius, i) => tube({
    path: Array.from({ length: 9 }, (_, k) => {
      const a = (k / 8) * Math.PI * 2;
      return [Math.cos(a) * radius, 0.06 + i * 0.04 + k * 0.004, Math.sin(a) * radius];
    }),
    steps: d.tube[0] + 6,
    sides: 4,
    radius: () => 0.05,
    color: (t, a, out) => out.set('#d9b98a'),
  }));
}

const fans = (colour) => (d, rnd) => coral(d, colour, rnd);

export default createPlace({
  name: 'wreck',
  sea: { deep: 0x3d3470, shallow: 0x7a6fb3, air: 0xe8d8ee, sky: 0xc3b4e6, far: 0xc7a6b4, tides: true },
  mist: { lift: -0.2, strength: 0.3, grey: 0.15 },
  sand: {
    colours: ['#dcc3b4', '#c9aca6'],
    shade: '#8f7586',
    pool: '#9a8fd0',
    rim: '#b2949c',
    pools: [[0.9, 2.2, 0.9, 0.6], [-4.4, 2.2, 1.1, 0.75], [5.2, 2.6, 1.3, 0.9], [-3.4, -3.4, 1.6, 1.1], [3.9, -4.6, 2.2, 1.4]],
  },
  wall: [planks(0, 3), planks(3, 6), planks(6, ROWS), rib(-1, 1.05), rib(1, 0.5), rail, cabin, mast, keel],
  props: [
    { make: bow, at: [[-5.7, -0.5, 1.15]] },
    { make: loneRib, at: [[3.55, -0.7, 1.15], [4.75, -1.1, 0.95], [5.8, -1.5, 0.75]] },
    { make: barrel, at: [[3.45, 0.9, 0.95], [-3.75, 1.1, 0.8]] },
    { make: barrel, at: [[4.3, 0.55, 0.7, 1]], extra: true },
    { make: log, at: [[5.1, 1.5, 1, 0.3]], extra: true },
    { make: driftBoards, at: [[-1.2, 1.75], [1.9, 2.5, 0.8, 1.4]], extra: true },
    { make: coil, at: [[1.45, 1.35, 0.85]], extra: true },
    { make: fans('#d26fc0'), at: [[-3.55, -0.5, 1.5, 0.3], [7.4, 0.2, 1.6]] },
    { make: fans('#ff8fb1'), at: [[2.95, 0.3, 0.75], [-7.9, 0.3, 1.5]] },
    { make: fans('#8f7fe0'), at: [[-7.0, -4.5, 2.1], [6.9, -5.5, 2.2, 0.5]], extra: true },
    { make: (d, rnd) => [rock(d, 0.42, '#a98fa4', rnd)], at: [[-4.6, 1.5, 1], [3.95, 1.8, 0.7], [6.6, 1.1, 1.5], [-6.6, 1.9, 1.3]] },
    { make: (d, rnd) => [rock(d, 0.11, '#e3d3e8', rnd)], at: [[-1.9, 2.5], [0.1, 1.25, 0.7], [2.4, 1.7, 0.8], [-2.9, 2.6, 1.2]], extra: true },
    { make: (d) => [shell(d, '#f2c4d6')], at: [[0.45, 2.3, 1, 0.5], [-3.0, 1.9, 1.1, -0.7]], extra: true },
  ],
  litter: [(d, rnd) => [rock(d, 0.12, '#e3d3e8', rnd)], (d) => [shell(d, '#f2c4d6')], (d, rnd) => [rock(d, 0.09, '#8f7586', rnd)]],
  plants: [
    [-3.3, 0.2, 2.6, '#5c8f9c'], [-4.2, 0.4, 1.7, '#8a6fb8'], [3.3, 0.1, 2.2, '#8a6fb8'], [4.0, 0.4, 1.4, '#5c8f9c'],
    [-7.1, -0.6, 3.4, '#5c8f9c'], [7.0, -0.3, 3.0, '#8a6fb8'], [-4.9, -1.4, 3.8, '#6a7fb0'], [8.2, -1.2, 3.6, '#6a7fb0'],
  ],
  front: { rim: '#ffe3a6', hole: '#231b40', frame: '#e2b266', rivet: '#97672f', glass: '#2c2a62' },
});

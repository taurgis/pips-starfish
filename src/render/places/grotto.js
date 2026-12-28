/**
 * @file The treasure cave: a large dark blue chest with gold on it, spilled
 * coins, crystals and dripstone. Its front is the wall that the holes are in:
 * calm, and darker than wood and iron. The cave is open at the top right, where
 * the moon hangs.
 */

import { Color } from 'three';
import {
  blob, box, cyl, ring, slab, soft,
} from '../engine/geo.js';
import { FLOOR, WALL } from './anchors.js';
import { createPlace } from './kit.js';
import { rock, stick } from './shapes.js';

/** The top of the chest's front, as height above the sand. */
const TOP = WALL.top - FLOOR;
/** Half the width of the chest. */
const HALF = 2.52;
const BOARDS = ['#2b3b78', '#26346c', '#304182', '#283872'];
const GOLD = '#efb93f';
const GOLD_DARK = '#c98f26';
const STONE = ['#4b4c84', '#424377', '#555692'];

/** A colour that shines by itself: brighter than paint can be. */
const lit = (hex, k = 1.6) => new Color(hex).multiplyScalar(k);

/** The upright boards of the front, one half of them per step. */
function boards(first) {
  const wide = (HALF * 2) / 6;
  return (d) => Array.from({ length: 3 }, (_, n) => {
    const i = first + n;
    const x = -HALF + (i + 0.5) * wide;
    return [
      box({ c: [x, TOP / 2, WALL.z - 0.16], size: [wide - 0.035, TOP, 0.32], radius: 0.07, detail: d }, soft(BOARDS[i % BOARDS.length])),
      // Dark behind the joints, or the sky would show between the boards.
      slab({ c: [x, TOP / 2, WALL.z - 0.34], size: [wide + 0.03, TOP - 0.1, 0.04] }, '#141c45'),
    ];
  });
}

/** The gold band down one side, with its studs and corners. */
function band(side) {
  return (d) => {
    const x = side * HALF;
    const studs = [0.3, 1.35, 2.4, 3.45, 4.5, 5.55, 6.6].map((y) => (
      blob({ c: [x, y, -0.015], r: [0.07, 0.07, 0.03], seg: d.tiny }, '#ffe59a')));
    return [
      box({ c: [x, TOP / 2, -0.11], size: [0.28, TOP, 0.14], radius: 0.05, detail: d }, soft(GOLD)),
      box({ c: [side * (HALF + 0.03), 0.34, -0.13], size: [0.5, 0.68, 0.2], radius: 0.09, detail: d }, soft(GOLD_DARK)),
      box({ c: [side * (HALF + 0.03), TOP - 0.2, -0.13], size: [0.46, 0.4, 0.2], radius: 0.09, detail: d }, soft(GOLD_DARK)),
      ...studs,
    ];
  };
}

/** The gold rim along the foot, below the lowest hole. */
function foot(d) {
  return [box({ c: [0, 0.16, -0.13], size: [HALF * 2, 0.32, 0.2], radius: 0.08, detail: d }, soft(GOLD_DARK))];
}

/** Half a dome: the lid, `rise` high, seen from the front. */
const RISE = 0.45;
const LID = TOP + 0.14;
const domeAt = (x) => LID + RISE * Math.sqrt(Math.max(0, 1 - (x / (HALF + 0.14)) ** 2));

/** The rounded lid, with gold that peeks out from under it. */
function lid(d) {
  const flat = (v) => { v.y = Math.max(0, v.y); };
  const dome = blob({ c: [0, LID, -0.42], r: [HALF + 0.14, RISE, 0.36], seg: [d.big[0] * 2, d.big[1]], shape: flat }, soft('#43589f'));
  const spill = [-1.6, -1.4, -1.22, -0.72, 0.55, 0.76, 0.95, 1.2, 1.38].map((x, i) => (
    blob({ c: [x, TOP + 0.19, -0.09], r: [0.13, i % 3 ? 0.09 : 0.12, 0.07], seg: d.small }, i % 2 ? '#ffd86b' : GOLD)));
  return [dome, ...spill];
}

/** The gold of the lid: its rim, its bands and the clasp. */
function fittings(d) {
  const straps = [-1.85, 0, 1.85].flatMap((x) => {
    const path = [[x, LID, -0.07], [x, LID + (domeAt(x) - LID) * 0.62, -0.13], [x, domeAt(x), -0.34]];
    return stick(d, path, 0.08, GOLD, 0.7);
  });
  return [
    ...straps,
    box({ c: [0, TOP + 0.07, -0.2], size: [HALF * 2 + 0.4, 0.2, 0.36], radius: 0.08, detail: d }, soft(GOLD)),
    // The clasp hangs over the rim, above the highest hole.
    box({ c: [0, TOP - 0.02, -0.04], size: [0.54, 0.46, 0.08], radius: 0.07, detail: d }, soft(GOLD)),
    blob({ c: [0, TOP - 0.03, -0.015], r: [0.12, 0.14, 0.03], seg: d.small }, lit('#e8465f', 1.2)),
  ];
}

/** A crown that somebody left on the lid. */
function crown(d) {
  // Between the clasp and the moon: the buttons of a level cover the top left.
  const x = 0.85;
  const y = domeAt(x) - 0.05;
  const z = -0.4;
  const points = [-0.24, 0, 0.24].flatMap((dx, i) => {
    const tall = i === 1 ? 0.3 : 0.22;
    return [
      cyl({ c: [x + dx, y + 0.18 + tall / 2, z], r: 0.11, top: 0.01, len: tall, sides: d.sides }, GOLD),
      blob({ c: [x + dx, y + 0.19 + tall, z], r: [0.05, 0.05, 0.05], seg: d.tiny }, '#ffe59a'),
    ];
  });
  return [
    cyl({ c: [x, y + 0.11, z], r: 0.34, len: 0.18, sides: d.sides + 2 }, GOLD),
    blob({ c: [x, y + 0.11, z + 0.33], r: [0.06, 0.06, 0.03], seg: d.tiny }, lit('#54c8e8', 1.3)),
    ...points,
  ];
}

/** A drip of stone that hangs from the roof, its point at [x, y]. */
function drip(d, x, y, z, long, thick, colour) {
  return [
    cyl({ c: [x, y + long / 2, z], r: 0.03, top: thick, len: long, sides: d.sides }, colour),
    blob({ c: [x, y + long, z], r: [thick * 1.6, thick * 1.2, thick], seg: d.small }, colour),
  ];
}

/*
 * The roof is lower at the sides than over the chest: an arch, open where the
 * moon hangs, above the chest on the right and beside it on a wide screen.
 */
const ROOF = -1.6;

/** One half of the dripstone: x, the height of its point, length and thickness. */
function drips(hang) {
  return (d) => hang.flatMap(([x, y, long, thick], i) => (
    drip(d, x, y, ROOF - (i % 3) * 0.2, long, thick, STONE[i % STONE.length])));
}

/** Half of the stones of the roof that the drips hang from. */
function stones(spots) {
  return (d, rnd) => spots.map(([x, y], i) => {
    const r = 0.95 + rnd() * 0.3;
    return blob({ c: [x, y + rnd() * 0.25, ROOF - 0.5], r: [r, r * 0.75, 0.6], seg: d.mid, rot: [0, 0, rnd() * 0.6 - 0.3] }, soft(STONE[i % STONE.length]));
  });
}

/** The rock wall at one side, seen on a wide screen. */
function cliff(side) {
  return (d, rnd) => Array.from({ length: 9 }, (_, i) => {
    const r = 1.15 + rnd() * 0.4;
    const x = side * (7.3 - 0.7 * Math.sin((i / 8) * Math.PI) + (i > 6 ? -0.5 : 0) + rnd() * 0.3);
    return blob({ c: [x, i * 1.25, -3], r: [r, r * 0.95, 0.8], seg: d.mid, rot: [0, 0, rnd() * 3] }, soft(STONE[i % STONE.length]));
  });
}

/** A heap of gold coins, about 1.4 wide. */
function heap(d, rnd) {
  return Array.from({ length: 26 }, (_, i) => {
    const layer = i < 14 ? 0 : i < 22 ? 1 : 2;
    const reach = [0.62, 0.4, 0.18][layer];
    const a = rnd() * Math.PI * 2;
    const k = Math.sqrt(rnd()) * reach;
    return cyl({ c: [0, 0, 0], r: 0.15, len: 0.055, sides: d.sides, rot: [(rnd() - 0.5) * 0.5, 0, (rnd() - 0.5) * 0.5] }, i % 3 ? GOLD : '#ffd86b')
      .translate(Math.cos(a) * k, 0.04 + layer * 0.11, Math.sin(a) * k * 0.7);
  });
}

/** A few coins that rolled away. */
function coins(d, rnd) {
  return [[0, 0], [0.34, 0.14], [-0.22, 0.3]].map(([x, z]) => cyl({
    c: [x, 0.04, z], r: 0.13, len: 0.045, sides: d.sides, rot: [(rnd() - 0.5) * 0.3, 0, (rnd() - 0.5) * 0.3],
  }, '#ffcf52'));
}

/** A cut stone that glitters. */
const gem = (colour) => () => [
  cyl({ c: [0, 0.19, 0], r: 0.17, top: 0.09, len: 0.1, sides: 6 }, lit(colour, 1.5)),
  cyl({ c: [0, 0.08, 0], r: 0.01, top: 0.17, len: 0.13, sides: 6 }, lit(colour, 1.1)),
];

/** A group of crystals that give a little light. */
const crystals = (colour) => (d, rnd) => [[0, 1.15, 0, 0.19], [-0.3, 0.7, 0.32, 0.14], [0.3, 0.8, -0.28, 0.15], [0.12, 0.45, -0.6, 0.1]]
  .flatMap(([x, high, lean, r]) => {
    const turn = lean + (rnd() - 0.5) * 0.15;
    return [
      cyl({ c: [0, high / 2, 0], r, top: r * 0.85, len: high, sides: 6 }, lit(colour, 1.05)),
      cyl({ c: [0, high + r * 0.6, 0], r: r * 0.85, top: 0.01, len: r * 1.2, sides: 6 }, lit(colour, 1.7)),
    ].map((g) => g.rotateZ(turn).translate(x, 0, Math.abs(x) * 0.3));
  });

/** A point of stone that grew from the floor. */
function spike(d, rnd) {
  const colour = STONE[Math.floor(rnd() * STONE.length)];
  return [
    cyl({ c: [0, 0.85, 0], r: 0.42, top: 0.05, len: 1.7, sides: d.sides }, colour),
    cyl({ c: [0.42, 0.42, 0.1], r: 0.26, top: 0.04, len: 0.85, sides: d.sides }, colour),
  ];
}

/** A golden cup. */
function cup(d) {
  const bowl = (v) => { v.y = Math.min(0, v.y); };
  return [
    cyl({ c: [0, 0.05, 0], r: 0.24, top: 0.13, len: 0.1, sides: d.sides }, GOLD_DARK),
    cyl({ c: [0, 0.24, 0], r: 0.06, len: 0.3, sides: d.sides }, GOLD),
    blob({ c: [0, 0.74, 0], r: [0.34, 0.4, 0.34], seg: d.big, shape: bowl }, soft(GOLD)),
    ring({ c: [0, 0.74, 0], radius: 0.32, tube: 0.05, seg: d.ring, rot: [Math.PI / 2, 0, 0] }, '#ffe59a'),
    blob({ c: [0, 0.74, 0], r: [0.28, 0.13, 0.28], seg: d.mid }, '#ffd86b'),
  ];
}

/** What of the wall is the cave and not the chest: stalactites, the stones overhead and the cliffs. */
const CAVE = [
  drips([[-6.4, 7.3, 2.6, 0.42], [-5.3, 8.1, 2.2, 0.3], [-4.2, 7.0, 3, 0.44], [-3.3, 7.9, 2.4, 0.3], [-2.5, 8.15, 2.1, 0.34], [-1.75, 9.2, 1.3, 0.24]]),
  drips([[-0.7, 8.05, 2.3, 0.3], [0.25, 8.65, 1.8, 0.24], [3.15, 8.3, 2, 0.28], [3.9, 7.35, 2.7, 0.4], [4.9, 7.9, 2.4, 0.3], [5.9, 7.1, 3, 0.46]]),
  stones([[-7, 8.3], [-5.7, 9], [-4.4, 8.6], [-3.1, 9.4], [-1.8, 10.1], [-0.5, 9.9]]),
  stones([[0.6, 10.3], [3.4, 9.3], [4.6, 8.7], [5.8, 9], [7.1, 8.3]]),
  cliff(-1), cliff(1),
];

export default createPlace({
  name: 'grotto',
  sea: { deep: 0x151e48, shallow: 0x3a57a0, air: 0xf0dcae, sky: 0xc3cdf2, far: 0x9d8fb4, tides: true },
  mist: { lift: -0.35, strength: 0.35, grey: 0.2 },
  sand: {
    colours: ['#8d86b4', '#7b75a6'],
    shade: '#514b7c',
    pool: '#5f9ad6',
    rim: '#625c90',
    pools: [[-1.5, 3.3, 0.9, 0.5], [2.2, 2.4, 0.7, 0.45], [-4.8, 2.2, 1.2, 0.75], [5.2, 2.6, 1.3, 0.85], [-3.6, -3.4, 1.6, 1.1], [4.2, -4.6, 2, 1.3]],
  },
  wall: [
    boards(0), boards(3), band(-1), band(1), foot, lid, fittings, crown,
    ...CAVE,
  ],
  around: CAVE,
  props: [
    { make: heap, at: [[-3.75, 0.9, 1.1], [3.55, 1.2, 1], [1.35, 1.0, 0.62, 0.8]] },
    { make: coins, at: [[-0.7, 1.7], [0.45, 2.6, 0.9, 2], [2.35, 1.55, 0.8, 4], [-3.2, 2.5, 1, 1]] },
    { make: gem('#4fd4f0'), at: [[0.5, 1.45], [-4.6, 1.3, 1.4]] },
    { make: gem('#ff5c7a'), at: [[-1.25, 2.3, 0.9, 0.5], [3.05, 2.1, 1.1]] },
    { make: gem('#62e08a'), at: [[1.95, 2.95, 0.85, 1], [-5.6, 0.6, 1.2]], extra: true },
    { make: crystals('#4fc3f2'), at: [[-3.55, -0.2, 1.25], [6.4, 0.4, 1.6, 0.4]] },
    { make: crystals('#a57bff'), at: [[3.45, -0.3, 1.15, 0.3], [-6.6, 0.2, 1.7, -0.4]] },
    { make: cup, at: [[2.85, 0.85, 1.15], [-4.55, 0.2, 1.3]], extra: true },
    { make: spike, at: [[-5.4, -0.9, 1.3], [5.2, -0.8, 1.4, 1], [-7.8, -4, 2], [7.6, -5, 2.3, 2]] },
    { make: (d, rnd) => [rock(d, 0.4, '#6a689c', rnd)], at: [[-4.15, 1.7, 1], [4.3, 1.8, 0.8], [6.3, 1.3, 1.5], [-6.9, 1.9, 1.3]] },
    { make: (d, rnd) => [rock(d, 0.11, '#a7a2cc', rnd)], at: [[-1.9, 1.5], [0.1, 1.05, 0.7], [1.0, 2.2, 0.8], [-2.9, 3.1, 1.2]], extra: true },
  ],
  litter: [(d, rnd) => [rock(d, 0.12, '#a7a2cc', rnd)], coins, gem('#4fd4f0'), (d, rnd) => [rock(d, 0.09, '#6a689c', rnd)], gem('#ff5c7a')],
  plants: [
    [-3.15, 0.1, 1.7, '#3d8fa3'], [3.1, 0.1, 1.4, '#5a78b8'], [-4.4, -0.5, 2.6, '#5a78b8'],
    [4.4, -0.4, 2.3, '#3d8fa3'], [-7, 0.6, 2, '#3d8fa3'], [7.1, 0.5, 2.2, '#5a78b8'],
  ],
  front: { rim: '#ffe6ae', hole: '#0d0f2a', frame: '#e3a83a', rivet: '#ffe59a', glass: '#1f3f80' },
});

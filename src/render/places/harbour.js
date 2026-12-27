/**
 * @file The harbour at sunset: a jetty of upright planks between two mooring
 * posts, hung with ropes, is the wall that the holes are in. Around it: posts,
 * barrels and crates, a lighthouse, a boat far away and the sun that sets.
 */

import { CircleGeometry, Color } from 'three';
import { blob, box, cyl, paint, ring, slab, soft } from '../engine/geo.js';
import { FLOOR, WALL } from './anchors.js';
import { createPlace } from './kit.js';
import { pole, rock, shell, stick, triangle } from './shapes.js';

/** The top of the jetty, as height above the sand. */
const TOP = WALL.top - FLOOR;
/** Half the width of the planks, and where the posts stand. */
const HALF = 2.5;
const POST = 2.67;
const PLANKS = 9;
const WOOD = ['#62404a', '#573743', '#6b4750', '#5d3c4a'];
const ROPE = '#d9a95f';
/** Colours above 1 glow: they stay bright in the evening light. */
const glow = (r, g, b) => new Color(r, g, b);

const WIDE = (HALF * 2) / PLANKS;
const middle = (i) => -HALF + (i + 0.5) * WIDE;

/** `count` planks of the jetty, from the `first` one on. */
function planks(first, count) {
  return (d, rnd) => Array.from({ length: count }, (_, n) => {
    const i = first + n;
    const x = middle(i);
    const high = TOP - rnd() * 0.05;
    return [
      box({ c: [x, high / 2, WALL.z - 0.16], size: [WIDE - 0.035, high, 0.32], radius: 0.07, detail: d }, soft(WOOD[(i * 3) % WOOD.length])),
      // Dark behind the joints, or the sky would show between the planks.
      slab({ c: [x, TOP / 2, WALL.z - 0.34], size: [WIDE + 0.02, TOP - 0.1, 0.04] }, '#2b1a28'),
    ];
  });
}

/** Two nails at each end of every plank, dull and small: those of one end. */
function nails(y) {
  return (d) => Array.from({ length: PLANKS }, (_, i) => [-0.14, 0.14].map((dx) => (
    blob({ c: [middle(i) + dx, y, WALL.z - 0.014], r: [0.042, 0.042, 0.02], seg: d.tiny }, '#b08a8c')))).flat();
}

/** Rope wound round a post at height `y`: `turns` rings. */
function wound(d, x, y, z, thick, turns) {
  return Array.from({ length: turns }, (_, i) => (
    ring({ c: [0, 0, 0], radius: thick, tube: 0.05, seg: [d.ring[0], d.ring[1] + 3] }, ROPE)
      .rotateX(Math.PI / 2)
      .translate(x, y + i * 0.095, z)));
}

/** One of the two great posts that hold the jetty, with rope round it. */
function post(side) {
  return (d) => [
    cyl({ c: [side * POST, (TOP + 0.7) / 2, -0.26], r: 0.23, len: TOP + 0.7, sides: d.sides + 2 }, soft('#714a3e')),
    blob({ c: [side * POST, TOP + 0.7, -0.26], r: [0.25, 0.14, 0.25], seg: d.mid }, '#d79a68'),
    ...wound(d, side * POST, TOP - 0.2, -0.26, 0.24, 3),
    ...wound(d, side * POST, 2.1, -0.26, 0.24, 3),
  ];
}

/** A tyre that hangs at the foot of the jetty. */
function fender(d, x) {
  return [
    ring({ c: [x, 0.55, -0.08], radius: 0.32, tube: 0.12, seg: [d.ring[0] + 1, d.ring[1] * 2] }, '#39344a'),
    ...stick(d, [[x, 0.9, -0.035], [x, 1.1, -0.035], [x, 1.32, -0.035]], 0.042, ROPE),
    blob({ c: [x, 1.35, -0.045], r: [0.08, 0.08, 0.05], seg: d.small }, '#4d5880'),
  ];
}

/** The deck and the knots of the rope under it. */
function deck(d) {
  const beam = (y, high, wide, colour) => box({ c: [0, y, -0.24], size: [wide, high, 0.5], radius: 0.08, detail: d }, soft(colour));
  return [
    beam(TOP + 0.14, 0.28, HALF * 2 + 0.2, '#94604a'),
    beam(TOP + 0.3, 0.08, HALF * 2 + 0.3, '#c98a62'),
    ...[-2.4, -0.8, 0.8, 2.4].map((x) => blob({ c: [x, TOP - 0.02, -0.07], r: [0.09, 0.09, 0.06], seg: d.small }, '#c98f4f')),
  ];
}

/** A rope in loops under the deck, above the highest hole. */
function swags(d) {
  const [steps] = d.tube;
  return [-2.4, -0.8, 0.8].flatMap((from) => stick(d, [
    [from, TOP - 0.03, -0.065], [from + 0.4, TOP - 0.24, -0.065], [from + 0.8, TOP - 0.33, -0.065],
    [from + 1.2, TOP - 0.24, -0.065], [from + 1.6, TOP - 0.03, -0.065],
  ], 0.065, ROPE, steps > 4 ? 1.3 : 1));
}

/** What was left standing on the deck: a bollard, a lamp and a coil of rope. */
function onDeck(d) {
  return [
    cyl({ c: [-1.7, TOP + 0.56, -0.35], r: 0.2, top: 0.17, len: 0.46, sides: d.sides + 2 }, soft('#3c4668')),
    blob({ c: [-1.7, TOP + 0.82, -0.35], r: [0.27, 0.12, 0.27], seg: d.mid }, '#4d5880'),
    ...wound(d, -1.7, TOP + 0.45, -0.35, 0.2, 2),
    // A lamp that is already lit.
    pole(d, [-0.55, TOP + 0.3, -0.35], 0.62, 0.045, '#3c4668'),
    blob({ c: [-0.55, TOP + 1.04, -0.35], r: [0.14, 0.17, 0.14], seg: d.small }, glow(2, 1.55, 0.6)),
    cyl({ c: [-0.55, TOP + 1.22, -0.35], r: 0.19, top: 0.02, len: 0.13, sides: d.sides }, '#3c4668'),
    // Low on the right, where the moon hangs.
    ...[0, 1].map((i) => ring({ c: [0, 0, 0], radius: 0.24 - i * 0.04, tube: 0.05, seg: [d.ring[0], d.ring[1] * 2] }, ROPE)
      .rotateX(Math.PI / 2)
      .translate(0.75, TOP + 0.38 + i * 0.08, -0.29)),
  ];
}

/** A tyre on the right, where Pip is not, and sand against the foot of the planks. */
function foot(d) {
  return [
    ...fender(d, 2.2),
    ...[[-1.35, 0.7], [0.45, 0.6], [1.5, 0.45]].map(([x, wide]) => blob({ c: [x, 0, 0.05], r: [wide, 0.17, 0.34], seg: d.mid }, '#e9b27a')),
  ];
}

/** A post in the sand with rope round its head. */
function pile(d, rnd) {
  const high = 1.5 + rnd() * 0.9;
  return [
    cyl({ c: [0, high / 2, 0], r: 0.19, top: 0.16, len: high, sides: d.sides }, soft('#714a3e')),
    blob({ c: [0, high, 0], r: [0.17, 0.08, 0.17], seg: d.small }, '#d79a68'),
    ...wound(d, 0, high - 0.35, 0, 0.18, 2),
  ];
}

/** A barrel with two hoops. */
function barrel(d) {
  const half = (y, r, top) => cyl({ c: [0, y, 0], r, top, len: 0.34, sides: d.sides + 2 }, soft('#a9663f'));
  const hoop = (y) => ring({ c: [0, 0, 0], radius: 0.31, tube: 0.035, seg: [d.ring[0], d.ring[1] * 2] }, '#4d5880').rotateX(Math.PI / 2).translate(0, y, 0);
  return [half(0.17, 0.28, 0.34), half(0.51, 0.34, 0.28), hoop(0.14), hoop(0.54)];
}

/** Two crates, one on the other. */
function crates(d) {
  const one = (x, y, s, turn, colour) => [
    box({ c: [x, y, 0], size: [s, s, s * 0.8], radius: 0.05, rot: [0, turn, 0], detail: d }, soft(colour)),
    slab({ c: [x, y, 0], size: [s + 0.02, s * 0.14, s * 0.8 + 0.02], rot: [0, turn, 0] }, '#7d4c36'),
  ];
  return [...one(0, 0.31, 0.62, 0.1, '#c58a55'), ...one(-0.06, 0.82, 0.42, -0.25, '#d69c62')];
}

/** A buoy that has run dry. */
function buoy(d) {
  return [
    blob({ c: [0, 0.28, 0], r: [0.32, 0.32, 0.32], seg: d.big }, soft('#e8604c')),
    ring({ c: [0, 0, 0], radius: 0.31, tube: 0.06, seg: [d.ring[0], d.ring[1] * 2] }, '#fff3da').rotateX(Math.PI / 2).translate(0, 0.3, 0),
    pole(d, [0, 0.55, 0], 0.22, 0.05, '#4d5880'),
    blob({ c: [0, 0.82, 0], r: [0.09, 0.09, 0.09], seg: d.small }, '#ffd98a'),
  ].map((g) => g.rotateZ(-0.18));
}

/** A lighthouse on its rock, far away, with its lamp alight. */
function lighthouse(d) {
  const part = (y, r, top, colour) => cyl({ c: [0, y, 0], r, top, len: 0.62, sides: d.sides + 2 }, soft(colour));
  return [
    blob({ c: [0, 0.05, 0], r: [1.2, 0.55, 0.8], seg: d.mid }, soft('#8a6274')),
    part(0.75, 0.52, 0.47, '#fff0d8'),
    part(1.37, 0.47, 0.42, '#d9574a'),
    part(1.99, 0.42, 0.37, '#fff0d8'),
    part(2.61, 0.37, 0.33, '#d9574a'),
    cyl({ c: [0, 2.99, 0], r: 0.46, len: 0.12, sides: d.sides + 2 }, '#3c4668'),
    cyl({ c: [0, 3.26, 0], r: 0.26, len: 0.44, sides: d.sides }, glow(2, 1.6, 0.7)),
    cyl({ c: [0, 3.68, 0], r: 0.4, top: 0.03, len: 0.42, sides: d.sides + 2 }, '#3c4668'),
  ];
}

/** A little sailing boat, far away. */
function sailboat(d) {
  return [
    blob({ c: [0, 0.75, 0], r: [0.9, 0.24, 0.3], seg: d.mid }, '#7a4a5c'),
    pole(d, [0, 0.8, 0], 1.65, 0.04, '#7a4a5c'),
    triangle([0.07, 2.4, 0], [0.07, 1.05, 0], [0.85, 1.05, 0], '#fff0d8'),
    triangle([-0.07, 2.05, 0], [-0.62, 1.1, 0], [-0.07, 1.1, 0], '#f08a62'),
  ];
}

/** The sun, half gone behind the edge of the world, with its light on the water. */
function sun() {
  const half = (r, y, z, colour) => {
    const geometry = new CircleGeometry(r, 32, 0, Math.PI);
    geometry.deleteAttribute('uv');
    return paint(geometry.translate(0, y, z), colour);
  };
  return [
    half(1.35, 1.2, -0.02, glow(1, 0.45, 0.25)),
    half(0.95, 1.2, 0, glow(1.6, 1.05, 0.35)),
    ...[[1.05, 1.7], [0.82, 1.15], [0.6, 0.66]].map(([y, wide]) => (
      slab({ c: [0, y, 0.02], size: [wide, 0.07, 0.02] }, glow(1.5, 0.9, 0.35)))),
  ];
}

export default createPlace({
  name: 'harbour',
  // Deep blue below, the glow of the evening at the surface and in the air.
  sea: { deep: 0x2d4f86, shallow: 0xc58d9c, air: 0xffc27d, sky: 0xc57796, far: 0xb06f68, tides: true },
  mist: { lift: -0.25, strength: 0.3, grey: 0.15 },
  sand: {
    colours: ['#eab278', '#d99a68'],
    shade: '#9c6450',
    // The pools hold the colour of the evening sky.
    pool: '#f08d74',
    rim: '#b87a58',
    pools: [[1.25, 2.35, 0.8, 0.6], [-4.7, 2.0, 1.1, 0.75], [5.3, 2.8, 1.3, 0.9], [-3.5, -3.1, 1.4, 1.0], [4.4, -4.3, 2.0, 1.4]],
  },
  wall: [planks(0, 2), planks(2, 2), planks(4, 2), planks(6, 3), nails(0.55), nails(TOP - 0.62), post(-1), post(1), deck, swags, onDeck, foot],
  props: [
    { make: pile, at: [[-3.65, 0.3], [3.7, -0.1], [-4.9, -1.4, 1.15], [5.5, -1.8, 1.2]] },
    { make: pile, at: [[-7.3, -2.6, 1.3], [7.6, -3.4, 1.35]], extra: true },
    { make: barrel, at: [[-4.45, 1.0, 1.05], [-5.2, 0.4, 0.95, 1]] },
    { make: crates, at: [[3.85, 0.75, 1, -0.3]] },
    { make: buoy, at: [[3.6, 1.95, 0.75]] },
    { make: buoy, at: [[-6.6, 1.3, 1, 1]], extra: true },
    { make: lighthouse, at: [[7.4, -6.4, 1.05]] },
    { make: sun, at: [[-6.3, -8.4]] },
    { make: sailboat, at: [[-3.9, -7.8, 0.85], [10.5, -7.6]], extra: true },
    { make: (d, rnd) => [rock(d, 0.12, '#c58a70', rnd)], at: [[-1.5, 1.6], [0.3, 1.2, 0.7], [1.9, 1.5, 0.8], [2.45, 2.6], [-2.9, 2.3, 1.2], [-0.7, 2.9]], extra: true },
    { make: (d) => [0, 1, 2].map((i) => ring({ c: [0, 0, 0], radius: 0.38 - i * 0.1, tube: 0.06, seg: [d.ring[0], d.ring[1] * 2] }, ROPE).rotateX(Math.PI / 2).translate(0, 0.06 + i * 0.05, 0)), at: [[-3.9, 2.1, 0.9]], extra: true },
  ],
  litter: [(d, rnd) => [rock(d, 0.12, '#c58a70', rnd)], (d) => [shell(d, '#ffd8b0')], (d, rnd) => [rock(d, 0.09, '#9c6450', rnd)], (d) => [shell(d, '#ffc0a8')]],
  plants: [
    [-3.35, 0.0, 1.6, '#6f8a48'], [-3.95, 0.5, 1.0, '#8a9148'], [3.3, 0.35, 1.3, '#8a9148'], [4.6, 0.2, 2.0, '#6f8a48'],
    [-5.6, -0.5, 2.2, '#6f8a48'], [6.5, 0.4, 1.6, '#8a9148'],
  ],
  front: { rim: '#ffe6ae', hole: '#1b1a35', frame: '#d9a066', rivet: '#8a5a32', glass: '#24466e' },
});

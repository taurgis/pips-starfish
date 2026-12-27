/**
 * @file The icy sea: a red boat that is stuck in the ice. Its hull of steel
 * plates is the wall that the holes are in, with snow on its rail and icicles
 * under it. Around it: floes, heaps of snow, and icebergs far away.
 */

import { Color, CylinderGeometry } from 'three';
import { blob, box, cyl, paint, slab, soft } from '../engine/geo.js';
import { FLOOR, WALL } from './anchors.js';
import { createPlace } from './kit.js';
import { pole, rock, shell, stick, triangle } from './shapes.js';

/** The top of the hull, as height above the sand. */
const TOP = WALL.top - FLOOR;
const PLATES = ['#8c3b48', '#83353f', '#944250', '#873844'];
// A little bluer and brighter than white, or the warm light makes snow look like sand.
const SNOW = { dark: '#aed0f2', light: new Color(1.08, 1.16, 1.32), gradient: 0.35 };
const ICE = { dark: '#4a90cf', light: '#dbf3ff', gradient: 0.5 };

/** Half the width of the hull: it flares out to the rail, as a bow does. */
const half = (y) => 2.38 + 0.3 * Math.max(0, y / TOP) ** 2;

/** Where the seams between the plates of a row are, from the left. */
const SEAMS = [[-0.75, 0.95], [0.2], [-1.25, 0.55], [-0.2, 1.35], [-0.95, 0.75], [0.35]];
const tall = TOP / SEAMS.length;

/** The plates of one row of the hull, a step of their own each row. */
function plates(row) {
  return (d) => {
    const y = (row + 0.5) * tall;
    const edges = [-half(y), ...SEAMS[row], half(y)];
    return [
      ...edges.slice(1).map((right, k) => {
        const wide = right - edges[k] - 0.03;
        return box({ c: [(edges[k] + right) / 2, y, WALL.z - 0.16], size: [wide, tall - 0.03, 0.32], radius: 0.06, detail: d }, soft(PLATES[(row * 2 + k) % PLATES.length]));
      }),
      // Dark behind the joints, or the sky would show between the plates.
      slab({ c: [0, y, WALL.z - 0.34], size: [half(y) * 2 - 0.1, tall + 0.03, 0.04] }, '#451d28'),
    ];
  };
}

/** A rivet on either side of each seam, small and dull: none looks like a hole. */
function riveted(first) {
  return (d) => SEAMS.slice(first, first + 2).flatMap((seams, n) => seams.flatMap((x) => [-0.09, 0.09].flatMap((dx) => [-0.3, 0.3].map((dy) => (
    blob({ c: [x + dx, (first + n + 0.5) * tall + dy, WALL.z - 0.015], r: [0.045, 0.045, 0.02], seg: d.tiny }, '#b86c76'))))));
}

/** One edge of the bow, -1 the left one. */
function edge(side) {
  return (d) => {
    const path = [0, 0.25, 0.5, 0.75, 1].map((k) => [side * (half(k * TOP) + 0.02), k * TOP, -0.2]);
    const rivets = Array.from({ length: 9 }, (_, i) => {
      const y = (i + 0.6) * (TOP / 9.4);
      return blob({ c: [side * (half(y) + 0.02), y, -0.07], r: [0.05, 0.05, 0.03], seg: d.tiny }, '#e3a2a6');
    });
    return [...stick(d, path, 0.13, '#5e2633'), ...rivets];
  };
}

/** The white stripe and the dark foot of the hull. */
function stripes(d) {
  const band = (y, high, colour) => box({ c: [0, y, -0.065], size: [half(y) * 2 - 0.06, high, 0.08], radius: 0.04, detail: d }, soft(colour));
  return [band(0.72, 0.16, '#f4f7fb'), band(0.3, 0.6, '#333c55')];
}

/** An icicle that hangs from `y`, `long` downwards. */
function icicle(d, x, y, long) {
  return cyl({ c: [x, y - long / 2, -0.075], r: 0.004, top: 0.07, len: long, sides: Math.min(d.sides, 8) }, ICE);
}

/** A rounded beam across the hull. */
function beam(d, y, high, wide, z, deep, colour) {
  return box({ c: [0, y, z], size: [wide, high, deep], radius: 0.1, detail: d }, soft(colour));
}

/** The rail and the snow that lies on it. */
function rail(d, rnd) {
  return [
    beam(d, TOP - 0.17, 0.12, half(TOP) * 2 - 0.06, -0.055, 0.06, '#f4f7fb'),
    beam(d, TOP + 0.15, 0.32, half(TOP) * 2 + 0.3, -0.23, 0.5, '#3a4560'),
    ...Array.from({ length: 11 }, (_, i) => {
      const x = -2.6 + i * 0.52 + (rnd() - 0.5) * 0.12;
      return blob({ c: [x, TOP + 0.31, -0.28], r: [0.32 + rnd() * 0.1, 0.09 + rnd() * 0.09, 0.28], seg: d.mid }, SNOW);
    }),
  ];
}

/** Icicles under the rail: short above the holes, long beside them. */
function icicles(d, rnd) {
  return [
    ...[-2.25, -1.9, -1.72, -1.2, -0.62, -0.46, 0.14, 0.7, 0.86, 1.42, 1.98, 2.14].map((x) => (
      icicle(d, x + (rnd() - 0.5) * 0.08, TOP + 0.02, 0.14 + rnd() * 0.2))),
    ...[-2.62, -2.47, 2.45, 2.62].map((x) => icicle(d, x, TOP + 0.02, 0.45 + rnd() * 0.35)),
  ];
}

/** The funnel and the flag above the rail, and the snow against the keel. */
function onTop(d) {
  const funnel = (y, high, r, colour) => cyl({ c: [-1.6, y + high / 2, -0.42], r, len: high, sides: d.sides + 4 }, soft(colour));
  return [
    funnel(TOP + 0.3, 0.72, 0.3, '#f4f7fb'),
    funnel(TOP + 0.62, 0.18, 0.31, '#e8604c'),
    funnel(TOP + 1.02, 0.12, 0.33, '#3a4560'),
    blob({ c: [-1.6, TOP + 1.16, -0.42], r: [0.34, 0.1, 0.3], seg: d.mid }, SNOW),
    pole(d, [-0.75, TOP + 0.3, -0.34], 0.82, 0.045, '#d9a066'),
    triangle([-0.72, TOP + 1.08, -0.34], [-0.72, TOP + 0.68, -0.34], [-0.14, TOP + 0.88, -0.34], '#ffc23e'),
    ...[[-2.1, 0.75], [-0.5, 0.55], [0.95, 0.65], [2.2, 0.8]].map(([x, wide]) => blob({ c: [x, 0, 0.05], r: [wide, 0.24, 0.38], seg: d.mid }, SNOW)),
  ];
}

/** A block of ice with flat faces that catch the light each in their own way. */
function crystal({ at: [x, y, z], r, top, high, sides, turn = 0, lean = 0 }, colours = ICE) {
  const round = new CylinderGeometry(top, r, high, sides, 1);
  round.deleteAttribute('uv');
  const geometry = round.toNonIndexed();
  round.dispose();
  geometry.computeVertexNormals();
  geometry.rotateY(turn).translate(0, high / 2, 0).rotateZ(lean).translate(x, y, z);
  return paint(geometry, colours);
}

/** A floe that was pushed up, with snow on it. */
function floe(d, rnd) {
  const lean = (rnd() - 0.5) * 0.3;
  const turn = rnd() * 3;
  const r = 0.62 + rnd() * 0.12;
  return [
    crystal({ at: [0, -0.04, 0], r, top: r * 0.92, high: 0.26, sides: 6, turn, lean }),
    crystal({ at: [0, 0.2, 0], r: r * 0.9, top: r * 0.78, high: 0.07, sides: 6, turn, lean }, SNOW),
  ];
}

/** Sharp blocks that stick out of the ice. */
function blocks(d, rnd) {
  return [[0, 0.34, 0.95], [-0.36, 0.25, 0.6], [0.34, 0.22, 0.45]].map(([x, r, high]) => (
    crystal({ at: [x, -0.05, (rnd() - 0.5) * 0.2], r, top: r * 0.3, high: high * (0.85 + rnd() * 0.3), sides: 5, turn: rnd() * 3, lean: -x * 0.5 })));
}

/** A mountain of ice. */
function berg(d, rnd) {
  return [[0, 0.95, 2.3], [-0.7, 0.66, 1.4], [0.72, 0.75, 1.65]].map(([x, r, high], i) => (
    crystal({ at: [x, -0.1, i * 0.15], r, top: 0.06, high: high * (0.85 + rnd() * 0.3), sides: 5 + (i % 2), turn: rnd() * 3 })));
}

/** A heap of snow. */
function heap(d, rnd) {
  return [
    blob({ c: [0, 0, 0], r: [0.75, 0.34 + rnd() * 0.1, 0.55], seg: d.big }, SNOW),
    blob({ c: [0.5, 0, 0.12], r: [0.45, 0.2, 0.36], seg: d.mid }, SNOW),
  ];
}

/** A red mark that the ice has caught: a pole in stripes. */
function marker(d) {
  return [0, 1, 2, 3, 4].map((i) => (
    cyl({ c: [0, 0.13 + i * 0.25, 0], r: 0.09, len: 0.25, sides: d.sides }, i % 2 ? '#f4f7fb' : '#e8604c'))).concat(
    blob({ c: [0, 1.36, 0], r: [0.14, 0.14, 0.14], seg: d.small }, '#ffc23e'),
  ).map((g) => g.rotateZ(0.14));
}

/** A crate that fell off the boat, half under the snow. */
function crate(d) {
  return [
    box({ c: [0, 0.25, 0], size: [0.62, 0.55, 0.5], radius: 0.06, detail: d }, soft('#b9835a')),
    slab({ c: [0, 0.27, 0.256], size: [0.64, 0.09, 0.02] }, '#8a5a3c'),
    blob({ c: [-0.06, 0.54, 0], r: [0.34, 0.09, 0.27], seg: d.mid }, SNOW),
  ];
}

export default createPlace({
  name: 'ice',
  // The sky is deeper than the snow, so that the pale moon is seen in it.
  sea: { deep: 0x3a75a6, shallow: 0xa6dcee, air: 0xe9f4fd, sky: 0x86b4e4, far: 0xdfecf8, tides: true },
  mist: { lift: 0.3, strength: 0.35, grey: 0.15 },
  sand: {
    colours: ['#f1f7ff', '#d8e8f7'],
    shade: '#93b1d3',
    // Dark water in holes of the ice.
    pool: '#3f7fae',
    rim: '#aacbe6',
    pools: [[1.2, 2.3, 0.75, 0.55], [-4.7, 2.1, 1.1, 0.7], [5.3, 2.7, 1.3, 0.85], [-3.4, -3.0, 1.3, 1.0], [4.5, -4.2, 2.0, 1.3]],
  },
  wall: [...SEAMS.map((_, row) => plates(row)), riveted(0), riveted(2), riveted(4), edge(-1), edge(1), stripes, rail, icicles, onTop],
  props: [
    { make: blocks, at: [[-3.55, 0.6, 1.1], [3.5, 0.45, 1.25, 0.4], [-5.6, -0.6, 1.6], [6.4, -0.2, 1.5, 1]] },
    { make: floe, at: [[-3.9, 1.75, 0.85], [3.85, 1.9, 0.8], [-6.9, 1.2, 1.3], [7.2, 1.6, 1.2]] },
    { make: floe, at: [[-2.0, 3.0, 0.7], [2.7, 3.4, 0.9]], extra: true },
    { make: berg, at: [[-6.6, -5.6, 1.35], [6.8, -6.6, 1.5, 0.4], [-3.9, -7.4, 1.1, 1]] },
    { make: berg, at: [[-11, -5, 1.8], [11, -4.4, 1.7, 1]], extra: true },
    { make: heap, at: [[-3.4, -0.5, 1.1], [3.55, -0.55, 1], [-7.8, -1.6, 2], [8.4, -1.2, 2.2]] },
    { make: (d, rnd) => [crystal({ at: [0, -0.02, 0], r: 0.14, top: 0.05, high: 0.16, sides: 5, turn: rnd() * 3 })], at: [[-1.5, 1.6], [0.2, 1.25, 0.7], [1.95, 1.5, 0.8], [2.5, 2.6, 1.2], [-2.9, 2.3, 1.3], [-0.6, 2.8]], extra: true },
    { make: marker, at: [[-4.6, 0.55, 1, 0.3]], extra: true },
    { make: crate, at: [[4.7, 0.9, 1, -0.35]], extra: true },
  ],
  // Only a little weed, short and pale: the forest of weed is another place.
  litter: [(d, rnd) => [crystal({ at: [0, -0.02, 0], r: 0.13, top: 0.05, high: 0.14, sides: 5, turn: rnd() * 3 })], (d, rnd) => [rock(d, 0.12, '#dcebfa', rnd)], (d) => [shell(d, '#ffffff')], (d, rnd) => [rock(d, 0.09, '#b5cfe8', rnd)]],
  plants: [
    [-3.3, 0.1, 1.1, '#5aa39c'], [-3.8, 0.45, 0.7, '#7abab4'], [3.25, 0.05, 0.9, '#7abab4'],
    [5.3, 0.4, 1.3, '#5aa39c'], [-6.6, 0.3, 1.4, '#5aa39c'],
  ],
  front: { rim: '#ffe6ae', hole: '#1b1a35', frame: '#c6d6e6', rivet: '#5f7896', glass: '#1d4c76' },
});

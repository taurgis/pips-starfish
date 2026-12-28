/**
 * @file The kelp forest: an old fishing net stretched over upright planks, in a
 * green sea, among kelp that is taller than the wall. The kit makes the place;
 * two things are added here.
 *
 * Tall kelp. The kit's weeds are single blades, so the stalks with their leaves
 * are made here and glued into the kit's mesh of weeds: no draw call more, and
 * they sway and lie down by the same shader.
 *
 * Waving shadows. The sand and the wall wear materials of this place, which
 * darken soft bands that move with the clock of the sea. They stand still with
 * calm motion, as that clock does.
 */

import { BufferAttribute, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  blob, box, DETAIL, ring, slab, soft, tube,
} from '../engine/geo.js';
import { withMist } from '../engine/materials.js';
import { wet } from '../sea/index.js';
import { FLOOR, WALL } from './anchors.js';
import { createPlace } from './kit.js';
import { face, patch, random, rock, shell, stick } from './shapes.js';

/** The top of the wall, as height above the sand. */
const TOP = WALL.top - FLOOR;
const PLANKS = ['#6b4f37', '#5d4330', '#74573b', '#634a34'];
const HALF = 2.5;
const ROPE = '#c2ad74';
const NET = '#897a52';

/** One plank. The rounded box of the coarsest quality would end in a point, so it is flat there. */
const plank = (d, c, size, spec) => (d.box === 0 ? slab({ c, size }, spec) : box({ c, size, radius: 0.07, detail: d }, spec));

/** Upright planks with uneven ends, and the dark behind their joints. */
function planks(first, end) {
  const wide = (HALF * 2) / 8;
  return (d, rnd) => Array.from({ length: end - first }, (_, n) => {
    const i = first + n;
    const x = -HALF + (i + 0.5) * wide;
    const high = TOP + 0.02 + rnd() * 0.22;
    return [
      plank(d, [x, high / 2, WALL.z - 0.16], [wide - 0.035, high, 0.32], soft(PLANKS[i % PLANKS.length])),
      slab({ c: [x, TOP / 2, WALL.z - 0.34], size: [wide + 0.03, TOP - 0.1, 0.04] }, '#2a2318'),
    ];
  });
}

/** A flat strip of net from `a` to `b`, just in front of the planks and behind the glass. */
function cord([ax, ay], [bx, by]) {
  const long = Math.hypot(bx - ax, by - ay);
  return slab({ c: [(ax + bx) / 2, (ay + by) / 2, WALL.z + 0.001], size: [long, 0.042, 0.002], rot: [0, 0, Math.atan2(by - ay, bx - ax)] }, NET);
}

const EDGE = { left: -HALF, right: HALF, bottom: 0.1, top: TOP - 0.15 };
const MESH = 1.3;

/**
 * Where the line y = slope * x + at runs inside the net, or null.
 * @returns {[[number, number], [number, number]] | null}
 */
function clip(slope, at) {
  const onX = [(EDGE.bottom - at) / slope, (EDGE.top - at) / slope];
  const from = Math.max(EDGE.left, Math.min(...onX));
  const to = Math.min(EDGE.right, Math.max(...onX));
  return to - from > 0.15 ? [[from, slope * from + at], [to, slope * to + at]] : null;
}

/** The net: cords crossing both ways, with a knot wherever two meet. */
function net() {
  const steps = [];
  for (let at = -HALF - MESH; at <= TOP + HALF + MESH; at += MESH) steps.push(at);
  const cords = [1, -1].flatMap((slope) => steps.flatMap((at) => {
    const ends = clip(slope, at);
    return ends ? [cord(...ends)] : [];
  }));
  const knots = steps.flatMap((up) => steps.flatMap((down) => {
    const x = (down - up) / 2;
    const y = (up + down) / 2;
    const inside = x > EDGE.left && x < EDGE.right && y > EDGE.bottom && y < EDGE.top;
    return inside ? [face(x, y, WALL.z + 0.0035, 0.06, NET, 7)] : [];
  }));
  return [...cords, ...knots];
}

/** A glass float in its netting, as fishing nets have them. */
function float(d, x, y, r, colour) {
  // Far enough back for the largest one to stay behind the board.
  const z = -0.38;
  const at = [x, y, z];
  return [
    blob({ c: at, r: [r, r, r], seg: d.big }, soft(colour)),
    blob({ c: [x - r * 0.35, y + r * 0.35, z + r * 0.88], r: [r * 0.2, r * 0.2, r * 0.1], seg: d.tiny }, '#f4fff4'),
    ring({ c: at, radius: r * 1.01, tube: 0.022, seg: d.ring }, ROPE),
    ring({ c: at, radius: r * 1.01, tube: 0.022, rot: [0, Math.PI / 2.6, 0], seg: d.ring }, ROPE),
  ];
}

/** One of the two posts that the net hangs from, lashed with rope. */
function post(side) {
  return (d) => {
    const x = side * (HALF + 0.12);
    const high = TOP + (side < 0 ? 0.95 : 0.6);
    return [
      ...stick(d, [[x, 0, -0.2], [x + side * 0.06, TOP * 0.5, -0.2], [x, high, -0.2]], 0.17, '#85704a', 0.9),
      ...[0.5, TOP * 0.5, TOP - 0.02].flatMap((y) => [-0.07, 0.07].map((up) => (
        ring({ c: [x + side * 0.05 * Math.sin((y / TOP) * Math.PI), y + up, -0.2], radius: 0.16, tube: 0.045, rot: [Math.PI / 2, 0, 0], seg: d.ring }, ROPE)))),
    ];
  };
}

/** A heavy rope along the top and the foot that sags a little between its lashings. */
function ropes(d) {
  const rope = (y, sag, thick) => stick(d, Array.from({ length: 9 }, (_, i) => (
    [-HALF - 0.1 + (i / 8) * (HALF * 2 + 0.2), y - (i % 2) * sag, -0.08])), thick, ROPE, 0.7);
  return [...rope(TOP + 0.02, 0.14, 0.085), ...rope(0.14, 0.05, 0.07)];
}

/** The floats that hang from the top rope. */
function floats(d) {
  return [
    ...float(d, -1.95, TOP + 0.4, 0.3, '#6fc9a4'),
    ...float(d, -1.33, TOP + 0.32, 0.22, '#e3a94a'),
    ...float(d, 0.15, TOP + 0.34, 0.25, '#6fc9a4'),
  ];
}

/** Stones along the keel, green on top. */
function foot(d) {
  return [[-2.0, 0.75], [-0.35, 0.55], [1.0, 0.45], [2.15, 0.8]].flatMap(([x, wide], i) => [
    blob({ c: [x, 0, 0.05], r: [wide, 0.24, 0.36], seg: d.mid }, i % 2 ? '#8f9474' : '#7d8566'),
    blob({ c: [x - wide * 0.2, 0.17, 0.12], r: [wide * 0.45, 0.09, 0.22], seg: d.small }, '#6d9a4c'),
  ]);
}

/** A round sea urchin, purple with short spines. */
function urchin(d) {
  const shape = (v, u) => {
    const spike = Math.abs(Math.sin(u.x * 13) * Math.sin(u.y * 13) * Math.sin(u.z * 13));
    v.multiplyScalar(1 + 0.45 * spike);
  };
  return [blob({ c: [0, 0.16, 0], r: [0.22, 0.18, 0.22], seg: d.big, shape }, '#7b4f8c')];
}

/** A trunk of driftwood that the sea left behind. */
function driftwood(d) {
  return [
    ...stick(d, [[-1.1, 0.16, 0.1], [0, 0.22, 0], [1.2, 0.14, -0.15]], 0.19, '#a58e66', 0.85),
    ...stick(d, [[0.1, 0.25, 0], [0.4, 0.62, -0.05], [0.42, 0.98, -0.05]], 0.09, '#a58e66', 0.9),
  ];
}

/**
 * The tall kelp: [x, z, height, colour]. Those behind the wall rise above it.
 * None stands near enough in front to sway across the board, and none covers
 * the moon in the sky.
 * @type {[number, number, number, string][]}
 */
const STALKS = [
  [-2.85, -0.9, 9.6, '#a3a53a'], [-1.5, -1.6, 9.2, '#7f9a33'], [-0.75, -2.3, 8.7, '#a89a35'], [0.8, -2.0, 8.4, '#7f9a33'],
  [2.95, -0.9, 7.4, '#a3a53a'], [-3.55, -0.3, 6.8, '#7f9a33'], [3.6, -0.2, 4.6, '#a89a35'], [-4.3, -1.5, 9.8, '#a89a35'],
  [6.0, -1.0, 8.6, '#7f9a33'], [-5.6, -0.5, 8.0, '#a3a53a'], [7.0, -2.2, 10.0, '#a3a53a'], [-7.4, -2.0, 9.4, '#7f9a33'],
  [5.0, -3.0, 4.6, '#6f8c35'], [-8.8, -0.8, 7.0, '#a89a35'], [8.8, -0.8, 7.2, '#a89a35'], [-6.3, -4.0, 10.5, '#6f8c35'],
];
/** Battery saver keeps the nearest ones. */
const FEW = 8;

/** A long leaf from its stalk, up and to one side, with the small float that carries it. */
function leaf(d, x, y, z, side, colour) {
  const rise = 0.85;
  const long = 0.42;
  const shape = (v, u) => {
    // Pointed at its tip.
    v.y *= 1 - 0.6 * Math.max(0, u.x * side);
  };
  return [
    blob({ c: [x + side * Math.cos(rise) * long, y + Math.sin(rise) * long, z], r: [long, 0.135, 0.025], seg: d.tiny, shape, rot: [0, 0, side * rise] }, colour),
    blob({ c: [x + side * 0.06, y + 0.04, z + 0.03], r: [0.065, 0.075, 0.06], seg: d.tiny }, '#d6c75a'),
  ];
}

/** One stalk with its leaves. Each corner knows how far it may sway and lie down. */
function stalk([x, z, high, colour], n, preset) {
  const d = DETAIL[preset];
  const rnd = random(n + 41);
  const wave = 0.18 + rnd() * 0.12;
  const at = (k) => x + Math.sin(k * 7 + n) * wave * k;
  const stem = tube({
    path: [0, 0.2, 0.4, 0.6, 0.8, 1].map((k) => [at(k), k * high, z]),
    steps: d.tube[0] * 2,
    sides: 4,
    radius: (t) => 0.075 - 0.04 * t,
    color: (t, a, out) => out.set(colour).multiplyScalar(0.6 + 0.25 * t),
  });
  const gap = preset === 'saver' ? 1.3 : preset === 'balanced' ? 0.75 : 0.6;
  const leaves = [];
  for (let y = 0.8, side = n % 2 ? 1 : -1; y < high - 0.2; y += gap, side = -side) {
    leaves.push(...leaf(d, at(y / high), y, z, side, colour));
  }
  return [stem, ...leaves, ...leaf(d, at(1), high - 0.1, z, 1, colour), ...leaf(d, at(1), high - 0.1, z, -1, colour)].map((geometry) => {
    geometry.deleteAttribute('uv');
    const points = geometry.attributes.position;
    const bend = new Float32Array(points.count * 2);
    // Little near the sand and most at the top, so that a stalk curves as it sways and lies down.
    for (let v = 0; v < points.count; v++) bend.set([1.15 * Math.max(0, points.getY(v)) ** 2 / high, n * 1.7], v * 2);
    geometry.setAttribute('bend', new BufferAttribute(bend, 2));
    return geometry;
  });
}

/** Puts the tall kelp into the mesh of the kit's weeds. */
function grow(mesh, parts) {
  const weeds = mesh.geometry;
  mesh.geometry = mergeGeometries([weeds, ...parts], false);
  for (const geometry of [weeds, ...parts]) geometry.dispose();
}

/** A wet material of this place, with soft shadows of kelp that move over it. */
function shaded(options) {
  const material = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vKelpAt;')
      .replace('#include <project_vertex>', '#include <project_vertex>\n\tvKelpAt = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vKelpAt;')
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
	{
		float sway = sin( vKelpAt.y * 1.1 - vKelpAt.z * 0.9 + uSeaTime * 0.55 ) * 1.4;
		float band = sin( vKelpAt.x * 2.3 + sway );
		gl_FragColor.rgb *= 1.0 - 0.17 * smoothstep( 0.2, 0.85, band );
	}`);
  };
  material.customProgramCacheKey = () => 'pip-kelp-shadows';
  // Last, so that the water declares the clock of the sea before the lines above use it.
  return withMist(wet(material, options));
}

export const kelpWallMaterial = shaded({});
export const kelpSandMaterial = shaded({ glints: true });

const kit = createPlace({
  name: 'kelp',
  sea: { deep: 0x1f5c45, shallow: 0x55a878, air: 0xe4efd2, sky: 0xc4e4d4, far: 0xbdb57a, tides: true },
  mist: { lift: 0.2, strength: 0.3, grey: 0.15 },
  sand: {
    colours: ['#c6bb80', '#afa870'],
    shade: '#75794f',
    pool: '#6fb89c',
    rim: '#99925f',
    pools: [[1.5, 2.3, 0.9, 0.6], [-4.5, 2.1, 1.1, 0.75], [5.0, 2.7, 1.3, 0.9], [-3.2, -3.4, 1.6, 1.1], [3.8, -4.4, 2.2, 1.4]],
  },
  wall: [planks(0, 4), planks(4, 8), net, post(-1), post(1), ropes, floats, foot],
  props: [
    { make: urchin, at: [[3.4, 1.4, 1], [3.9, 1.75, 0.7], [-4.0, 1.6, 0.9]] },
    { make: driftwood, at: [[5.3, 1.3, 1, -0.25]] },
    { make: driftwood, at: [[-6.2, 1.2, 0.9, 2.7]], extra: true },
    { make: (d, rnd) => [rock(d, 0.55, '#7f8a6c', rnd)], at: [[-3.9, 0.7, 1], [3.55, 0.4, 0.9], [-6.4, -0.4, 1.5], [6.6, 0.2, 1.6]] },
    { make: (d, rnd) => [rock(d, 0.12, '#c3c9a8', rnd)], at: [[-1.6, 1.7], [0.4, 1.2, 0.7], [2.0, 1.55, 0.8], [2.5, 2.7], [-2.9, 2.4, 1.2]], extra: true },
    { make: (d) => [shell(d, '#e9d3a0')], at: [[1.0, 2.0, 1, 0.5], [-0.7, 2.8, 1.2, -0.7]], extra: true },
    { make: () => [patch(0, 0, 0.7, 0.4, '#8a9a52')], at: [[-1.3, 2.2], [3.0, 2.2, 0.8]], extra: true },
  ],
  litter: [(d, rnd) => [rock(d, 0.12, '#c3c9a8', rnd)], (d) => [shell(d, '#f0e2ae')], (d, rnd) => [rock(d, 0.09, '#7f8a6c', rnd)], () => [patch(0, 0, 0.32, 0.18, '#8a9a52')]],
  plants: [
    [-3.4, 0.45, 1.7, '#4f9a45'], [-4.6, 0.9, 2.4, '#3f8a52'], [-5.2, 0.3, 3.2, '#6aa340'], [3.25, 0.7, 1.4, '#4f9a45'],
    [4.4, 0.5, 2.6, '#6aa340'], [4.9, 0.9, 1.8, '#3f8a52'], [-6.9, 0.2, 3.6, '#4f9a45'], [7.6, 0.8, 3.0, '#3f8a52'],
  ],
  front: { rim: '#f4e8b6', hole: '#13261d', frame: '#cda652', rivet: '#7d6126', glass: '#15423c' },
});

/** The tall kelp being made, per quality. */
const growing = new Map();

function kelpFor(preset) {
  let job = growing.get(preset);
  if (job) return job;
  const stalks = preset === 'saver' ? STALKS.slice(0, FEW) : STALKS;
  const parts = [];
  job = { parts, todo: stalks.map((spot, n) => () => { parts.push(...stalk(spot, n, preset)); }) };
  growing.set(preset, job);
  return job;
}

/** The place of a kit with the tall kelp growing in it.
 * @param {import('../../contracts.js').Place} kit @returns {import('../../contracts.js').Place} */
const overgrown = (kit) => ({
  ...kit,
  bare: () => overgrown(kit.bare()),
  *steps(preset) {
    yield* kit.steps?.(preset) ?? [];
    const job = kelpFor(preset);
    for (let left = job.todo.length; left > 0; left--) yield () => job.todo.shift()?.();
  },
  build(preset) {
    const job = kelpFor(preset);
    while (job.todo.length) job.todo.shift()();
    growing.delete(preset);
    const group = kit.build(preset);
    const mesh = (name) => /** @type {any} */ (group.getObjectByName(name));
    grow(mesh('plants'), job.parts);
    mesh('sand').material = kelpSandMaterial;
    mesh('solid').material = kelpWallMaterial;
    return group;
  },
  // The shadows fall over the holes too. And the board makes the shader programs
  // of what `build` made: the holes must not wait for one of their own.
  front(level, preset) {
    const mesh = /** @type {any} */ (kit.front(level, preset));
    mesh.material = kelpWallMaterial;
    return mesh;
  },
});

export default overgrown(kit);

/**
 * @file The planks that are nailed over a porthole (docs/design.md section 7). Not pieces: thinner,
 * ragged, no hole and no starfish, nailed to the brass. Each plank is two halves that can come off
 * one at a time. All halves of a porthole are one skinned mesh, so they cost one draw call.
 */

import { Group, Shape, ShapeGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { paint } from '../engine/geo.js';
import { INK_LINE, plainMaterial } from '../engine/materials.js';
import { BARS_BACK, BARS_STEP } from './layout.js';
import { bindTo, createBones, skinned } from './rig.js';

/** Half the width of a plank, for a porthole of radius 1. A piece is 0.34. */
const HALF = 0.14;
/** How far from the middle of the porthole the ends are, at most: on the brass, never over a hole. */
const END = 1.13;
/** How far the ink line goes round a half. */
const LINE = 0.022;
/** How far from the middle a plank may lie and still be long enough to hold anyone. */
const OUTER = 0.72;
/** Room between an eye and the edge of a plank, for the small movements and the slant. */
const SPARE = 0.05;

/**
 * From how low to how high the eyes of each waiting animal are, for a porthole of radius 1. No plank
 * crosses them: a test measures it on every animal.
 */
export const EYES = Object.freeze({
  octopus: [0.2, 0.48], crab: [0.17, 0.44], turtle: [0.4, 0.69], puffer: [-0.06, 0.26], seahorse: [0.44, 0.73],
  ray: [-0.88, -0.66], otter: [0.55, 0.74], cuttlefish: [-0.04, 0.33], moray: [0.21, 0.52], lobster: [-0.04, 0.17],
  jellyfish: [0.28, 0.54], anglerfish: [-0.18, 0.18], penguin: [0.5, 0.7], seal: [0.4, 0.8], dolphin: [0.52, 0.72],
  flounder: [-0.14, 0.47],
});

/**
 * Enough planks for something to let go with every piece: all but the last one come off a half at a
 * time. @param {number} leaving how many pieces can leave in this level
 */
export const boardsFor = (leaving) => (leaving >= 4 ? 3 : 2);

/**
 * Where the planks of a porthole of radius 1 lie, the first to come off first: `[x, y, angle]` of
 * its middle. The last one holds best: across the middle, just under the eyes (over them for a face
 * that looks from the bottom). The one before lies lower, or on top where there is no room under it,
 * and a third one stands upright at the side.
 * @param {number} boards 2 or 3 @param {number[]} eyes their lowest and highest
 * @param {number} [beside] the side of the upright one: 1 right, -1 left
 * @returns {[number, number, number][]}
 */
export function layout(boards, [low, high], beside = 1) {
  const clear = SPARE + HALF;
  const main = low - clear >= -OUTER ? low - clear : high + clear;
  const other = low - clear >= -OUTER && main - 3 * HALF >= -OUTER
    ? Math.max(Math.min(main - 0.55, -0.55), -OUTER)
    : Math.min(Math.max(high + clear, 0.6), OUTER);
  const level = /** @type {[number, number, number][]} */ ([[0, other, -0.1], [0, main, 0.07]]);
  return boards < 3 ? level : [[beside * 0.66, -0.08, beside * 1.36], ...level];
}

const LOOKS = {
  wood: { face: '#a0704a', top: '#c29366', foot: '#7a5034', grain: '#82583a', nail: '#453c55', shine: '#c8c2d8' },
  ice: { face: '#bfe8f8', top: '#effcff', foot: '#86bcd8', grain: '#f6feff', nail: '#63809c', shine: '#e8f4ff' },
};

/** A flat shape at depth `z`. @param {[number, number][]} points */
function flat(points, z, colour) {
  const shape = new Shape();
  points.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  const geometry = new ShapeGeometry(shape);
  geometry.deleteAttribute('uv');
  geometry.translate(0, 0, z);
  return paint(geometry, colour);
}

/** The outline a little further out, for the ink line. @param {[number, number][]} points against the clock */
function grown(points, by) {
  return points.map((p, i) => {
    const before = points[(i + points.length - 1) % points.length];
    const after = points[(i + 1) % points.length];
    /** The outward normal of the edge from a to b. */
    const normal = (a, b) => {
      const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
      const long = Math.hypot(dx, dy) || 1;
      return [dy / long, -dx / long];
    };
    const [a, b] = [normal(before, p), normal(p, after)];
    const k = by / Math.max(0.45, 1 + a[0] * b[0] + a[1] * b[1]);
    return /** @type {[number, number]} */ ([p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k]);
  });
}

const disc = (x, y, r, n = 9) => Array.from({ length: n }, (_, k) => /** @type {[number, number]} */ (
  [x + Math.cos((k / n) * Math.PI * 2) * r, y + Math.sin((k / n) * Math.PI * 2) * r]));

/**
 * One half of a plank of half length `long`, along x with the middle of the whole plank at the
 * origin. `side` -1 is the left one. Its inner end is broken, and fits the other half.
 */
function halfParts(side, long, z, look) {
  const w = HALF;
  /** Where the two halves meet, from the foot to the top. */
  const tear = /** @type {[number, number][]} */ ([[0.04, -w], [-0.05, -w * 0.35], [0.06, w * 0.25], [-0.03, w]]);
  // The outer end is sawn askew and split a little.
  const end = /** @type {[number, number][]} */ ([
    [side * (long - 0.02), -w], [side * long, -w * 0.3], [side * (long - 0.09), -w * 0.05], [side * (long + 0.01), w * 0.2], [side * (long - 0.05), w],
  ]);
  const outline = side > 0 ? [...tear.slice(0, 1), ...end, ...tear.slice(1).reverse()] : [...tear, ...[...end].reverse()];
  const inner = side * 0.09;
  const outer = side * (long - 0.13);
  const [from, to] = side > 0 ? [inner, outer] : [outer, inner];
  const stripe = (y, high, colour, layer, shift = 0) => flat([[from + shift, y], [to - shift, y], [to - shift, y + high], [from + shift, y + high]], z + layer, colour);
  const nail = side * (long - 0.1);
  return [
    flat(grown(outline, LINE), z, INK_LINE),
    flat(outline, z + 0.0008, look.face),
    stripe(w * 0.62, w * 0.24, look.top, 0.0016),
    stripe(-w * 0.86, w * 0.26, look.foot, 0.0016),
    stripe(w * 0.14, w * 0.11, look.grain, 0.0016, 0.05),
    stripe(-w * 0.34, w * 0.09, look.grain, 0.0016, 0.16),
    flat(disc(nail, 0, 0.08), z + 0.0022, INK_LINE),
    flat(disc(nail, 0, 0.058), z + 0.0028, look.nail),
    flat(disc(nail - 0.018, 0.018, 0.018, 6), z + 0.0034, look.shine),
  ];
}

/**
 * Where each half of the planks lies, for a porthole of radius 1: the middle of the half, and its turn.
 * @param {[number, number, number][]} planks from `layout`
 */
export function halves(planks) {
  return planks.flatMap(([x, y, angle], n) => {
    // The chord at this distance from the middle of the porthole, along the plank.
    const along = x * Math.cos(angle) + y * Math.sin(angle);
    const away = Math.abs(y * Math.cos(angle) - x * Math.sin(angle));
    const long = Math.sqrt(Math.max(0.1, END * END - away * away)) - HALF * 0.5 - Math.abs(along);
    return [-1, 1].map((side) => ({
      board: n,
      side,
      long,
      angle,
      at: /** @type {[number, number]} */ ([x + Math.cos(angle) * side * long / 2, y + Math.sin(angle) * side * long / 2]),
      mid: /** @type {[number, number]} */ ([x, y]),
    }));
  });
}

/**
 * @param {{ window: [number, number, number], boards: number, look: 'wood'|'ice', animal: string }} spec
 */
export function createPlanks({ window: [wx, wy, r], boards, look, animal }) {
  const bones = createBones();
  const group = new Group();
  group.name = 'bars';
  const colours = LOOKS[look];
  // A flounder looks from one side, the one towards the middle of the board.
  const list = halves(layout(boards, EYES[animal] ?? EYES.octopus, animal === 'flounder' ? Math.sign(wx) || 1 : 1));
  const parts = list.flatMap((half) => {
    const x = wx + half.at[0] * r;
    const y = wy + half.at[1] * r;
    const bone = bones.add({ at: [x, y, 0], turn: half.angle });
    const z = BARS_BACK + half.board * BARS_STEP;
    const [mx, my] = half.mid;
    return halfParts(half.side, half.long, z, colours).map((geometry) => {
      // Drawn round the middle of its plank, then turned and put there.
      geometry.scale(r, r, 1).rotateZ(half.angle).translate(wx + mx * r, wy + my * r, 0);
      return bindTo(geometry, bone);
    });
  });
  const skeleton = bones.skeleton();
  const geometry = mergeGeometries(parts, false);
  for (const part of parts) part.dispose();
  const mesh = skinned(geometry, plainMaterial, 'planks');
  mesh.receiveShadow = true;
  group.add(mesh);
  mesh.add(...bones.roots);
  mesh.bind(skeleton, mesh.matrixWorld);

  /** Where each half rests, in the world. */
  const rest = list.map((half) => ({
    x: wx + half.at[0] * r, y: wy + half.at[1] * r, angle: half.angle, side: half.side, board: half.board,
    long: half.long * r, high: HALF * r,
  }));

  return {
    group,
    rest,
    /** Put a half somewhere: its middle, its turn, and how large it still is (0: gone). */
    set(i, x, y, angle, size) {
      const bone = bones.bones[i];
      bone.position.set(x, y, 0);
      bone.rotation.z = angle;
      bone.scale.setScalar(Math.max(1e-4, size));
    },
    dispose() {
      geometry.dispose();
      skeleton.dispose();
    },
  };
}

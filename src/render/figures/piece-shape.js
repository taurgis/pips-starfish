/**
 * @file One loose piece as geometry, from its outline, with real holes in it. Wood is light, with
 * grain and a tuft of weed; iron is blue, with rivets and a rim around each hole. Everything on the
 * face is flat, so that it needs no ink line of its own.
 */

import {
  BufferAttribute, BufferGeometry, CircleGeometry, ExtrudeGeometry, Path, RingGeometry, Shape, Vector2,
} from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { toPath } from '../../core/shape.js';
import { blob, paint } from '../engine/geo.js';
import { IRON, WOOD } from './colours.js';
import { THICK } from './layout.js';
import { HOLE, localShape, outlineOf } from './piece-outline.js';

/** @typedef {import('../../contracts.js').Piece} Piece */
/** @typedef {import('../../contracts.js').Point} Point */
/** @typedef {ReturnType<typeof localShape>} Local */

/** Per quality: points of a half circle of the outline and of a hole, and steps of the soft edge. */
const GRAIN = {
  high: { round: 10, hole: 16, bevel: 2, leaf: [6, 4] },
  balanced: { round: 7, hole: 11, bevel: 1, leaf: [5, 4] },
  saver: { round: 5, hole: 8, bevel: 1, leaf: [4, 3] },
};
const BEVEL = 0.028;
/** Just in front of the face, so that nothing flickers. */
const FACE = THICK + 0.004;

/** The slab with its holes. */
function slab(shape, grain, colours) {
  const outline = new Shape(outlineOf(shape.line, shape.r - 0.004, grain.round).map(([x, y]) => new Vector2(x, y)));
  for (const [x, y] of shape.holes) {
    const hole = new Path();
    hole.absarc(x, y, HOLE, 0, Math.PI * 2, true);
    outline.holes.push(new Path(hole.getPoints(grain.hole / 2)));
  }
  const extruded = new ExtrudeGeometry(outline, {
    depth: THICK - BEVEL * 2, bevelEnabled: true, bevelThickness: BEVEL, bevelSize: BEVEL,
    bevelOffset: -BEVEL, bevelSegments: grain.bevel, curveSegments: 4,
  });
  extruded.deleteAttribute('uv');
  extruded.translate(0, 0, BEVEL);
  const geometry = toCreasedNormals(extruded, 0.55);
  if (geometry !== extruded) extruded.dispose();
  // The back is against the wall or against another piece: never seen.
  const front = withoutBack(geometry);
  return paint(front, (x, y, z, nx, ny, nz, out) => out.set(nz > 0.95 ? colours.face : colours.side));
}

/** Leave out the triangles that look at the wall. */
function withoutBack(geometry) {
  const position = geometry.attributes.position.array;
  const normal = geometry.attributes.normal.array;
  const keep = [];
  for (let i = 0; i < position.length; i += 9) {
    if (normal[i + 2] + normal[i + 5] + normal[i + 8] > -2.9) keep.push(i);
  }
  const out = new BufferGeometry();
  for (const [name, from] of /** @type {const} */ ([['position', position], ['normal', normal]])) {
    const array = new Float32Array(keep.length * 9);
    keep.forEach((at, k) => array.set(from.subarray(at, at + 9), k * 9));
    out.setAttribute(name, new BufferAttribute(array, 3));
  }
  geometry.dispose();
  return out;
}

/** A flat decal on the face. */
function flat(geometry, x, y, colour, lift = 0) {
  geometry.deleteAttribute('uv');
  geometry.translate(x, y, FACE + lift);
  return paint(geometry, colour);
}

const spot = (x, y, radius, sides, colour, lift) => flat(new CircleGeometry(radius, sides), x, y, colour, lift);

/** A stroke from a to b, `wide` thick. */
function stroke([ax, ay], [bx, by], wide, colour) {
  const long = Math.hypot(bx - ax, by - ay);
  const nx = (-(by - ay) / long) * (wide / 2);
  const ny = ((bx - ax) / long) * (wide / 2);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array([
    ax + nx, ay + ny, FACE, ax - nx, ay - ny, FACE, bx - nx, by - ny, FACE,
    ax + nx, ay + ny, FACE, bx - nx, by - ny, FACE, bx + nx, by + ny, FACE,
  ]), 3));
  geometry.computeVertexNormals();
  return paint(geometry, colour);
}

/** Whether a place on the face is clear of every hole. */
const clear = ([x, y], holes, room) => holes.every(([hx, hy]) => Math.hypot(hx - x, hy - y) > HOLE + room);

/**
 * The segments of the line, with their direction; a disc counts as a short one across.
 * @param {Local} shape @returns {{ a: Point, b: Point, long: number, ux: number, uy: number }[]}
 */
function segments({ line, r }) {
  const points = line.length > 1 ? line : /** @type {Point[]} */ ([[line[0][0] - r * 0.55, line[0][1]], [line[0][0] + r * 0.55, line[0][1]]]);
  return points.slice(1).map((b, i) => {
    const a = points[i];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return { a, b, long, ux: (b[0] - a[0]) / long, uy: (b[1] - a[1]) / long };
  });
}

/** A place along a segment, `off` to its left. @returns {Point} */
const on = ({ a, ux, uy }, along, off) => [a[0] + ux * along - uy * off, a[1] + uy * along + ux * off];

/** Grain: short strokes along the wood, broken at the holes. */
function woodGrain(shape) {
  const parts = [];
  /** @type {[number, number, number, string][]} to the side, from and to along, colour */
  const lines = [[0.19, -0.1, 0.62, WOOD.grain], [-0.2, 0.34, 1.1, WOOD.grain], [0.055, 0.2, 0.86, WOOD.grain], [-0.065, 0.08, 0.7, WOOD.shine]];
  for (const segment of segments(shape)) {
    for (const [off, from, to, colour] of lines) {
      let start = null;
      // Never past the round end of the piece.
      const past = Math.sqrt(shape.r * shape.r - off * off) - 0.06;
      const end = Math.min(segment.long * to, segment.long + past);
      for (let s = Math.max(segment.long * from, -past); ; s += 0.06) {
        const here = Math.min(s, end);
        const free = clear(on(segment, here, off), shape.holes, 0.045);
        if (free && start === null) start = here;
        if (start !== null && (!free || here >= end)) {
          const stop = free ? here : here - 0.06;
          if (stop - start > 0.14) parts.push(stroke(on(segment, start, off), on(segment, stop, off), 0.028, colour));
          start = null;
        }
        if (here >= end) break;
      }
    }
  }
  return parts;
}

/** The places just past both ends of the piece, on its own face. @returns {Point[]} */
function ends(shape, out) {
  const list = segments(shape);
  const first = list[0];
  const last = list[list.length - 1];
  return [on(last, last.long + out, 0), on(first, -out, 0)];
}

/**
 * Where the weed grows: an end, or the side of a disc, that no hole takes. A wheel with holes all
 * round has it between two of them. @returns {Point}
 */
export function weedSpot(shape) {
  const [cx, cy] = shape.line[0];
  const out = shape.r * 0.66;
  const aslant = out * Math.SQRT1_2;
  const places = shape.line.length > 1 ? ends(shape, 0.2)
    : /** @type {Point[]} */ ([[cx + out, cy], [cx - out, cy], [cx + aslant, cy + aslant], [cx - aslant, cy + aslant]]);
  return /** @type {Point} */ (places.find((p) => clear(p, shape.holes, 0.03) && toPath(p, shape.line) < shape.r) ?? places[0]);
}

/** A tuft of weed, growing up from the origin. */
export function weed(preset) {
  const seg = GRAIN[preset].leaf;
  return [[0, 0.11, 0.05, 0.14, 0, WOOD.weed], [-0.085, 0.065, 0.04, 0.1, 0.6, WOOD.weedTip], [0.08, 0.055, 0.038, 0.09, -0.65, WOOD.weed]]
    .map(([x, y, rx, ry, turn, colour]) => blob({ c: [x, y, 0.02], r: [rx, ry, 0.028], seg, rot: [0, 0, turn] }, colour));
}

/** Rivets: at both ends and between the holes. */
function rivets(shape, grain) {
  const places = shape.line.length > 1 ? ends(shape, 0.245) : [];
  if (shape.line.length > 1) {
    for (const segment of segments(shape)) {
      for (let s = 0.5; s < segment.long - 0.2; s += 1) places.push(on(segment, s, 0.17), on(segment, s, -0.17));
    }
  } else {
    const [cx, cy] = shape.line[0];
    for (let k = 0; k < 6; k++) places.push([cx + Math.cos(k + 0.3) * shape.r * 0.72, cy + Math.sin(k + 0.3) * shape.r * 0.72]);
  }
  const sides = Math.max(6, grain.hole - 5);
  return places.filter((p) => clear(p, shape.holes, 0.05)).flatMap(([x, y]) => [
    spot(x, y, 0.058, sides, IRON.rivetFoot), spot(x - 0.008, y + 0.012, 0.036, sides, IRON.rivet, 0.003),
  ]);
}

/**
 * The parts of one piece as it hangs at the start, its first hole at the origin, its back at z = 0.
 * Ready for `merge`. Another kind than wood or iron is drawn as wood unless it brings its own.
 * @param {Piece} piece @param {'high'|'balanced'|'saver'} preset @returns {BufferGeometry[]}
 */
export function pieceParts(piece, preset) {
  const grain = GRAIN[preset];
  const shape = localShape(piece);
  if (piece.kind === 'iron') {
    const rims = shape.holes.map(([x, y]) => flat(new RingGeometry(HOLE + 0.012, HOLE + 0.066, grain.hole + 2), x, y, IRON.rim, 0.002));
    return [slab(shape, grain, IRON), ...rims, ...rivets(shape, grain)];
  }
  return [slab(shape, grain, WOOD), ...woodGrain(shape)];
}

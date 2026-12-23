/**
 * @file The float, a piece with two ends (design.md section 4). The end of its first hole is a red
 * buoy with white bands, which wants up. The other end is iron, with rivets and a ring, which wants
 * down. In grey the bands and the ring still tell them apart. It is drawn as the pieces are: one
 * slab with real holes, everything on its face flat.
 */

import { CircleGeometry, ExtrudeGeometry, Path, PlaneGeometry, RingGeometry, Shape, TorusGeometry, Vector2 } from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { paint } from '../engine/geo.js';
import { IRON } from './colours.js';
import { THICK } from './layout.js';
import { HOLE, localShape } from './piece-outline.js';

const RED = Object.freeze({ face: '#f4513f', side: '#b53427', rim: '#b53427', shine: '#ffb1a2' });
const WHITE = '#fff6e8';
const BEVEL = 0.028;
const FACE = THICK + 0.004;
/** Per quality: points of a half circle, of a hole, and steps of the soft edge. */
const GRAIN = {
  high: { round: 10, hole: 16, bevel: 2 },
  balanced: { round: 7, hole: 11, bevel: 1 },
  saver: { round: 5, hole: 8, bevel: 1 },
};
/** How wide a band is, and how near a hole the two ends may meet. */
const BAND = 0.16;
const CLEAR = 0.24;

/**
 * One end of the bar along x: round at `round`, straight at `cut`.
 * @returns {[number, number][]} against the clock
 */
function endOutline(round, cut, r, count) {
  const side = Math.sign(round - cut);
  const points = /** @type {[number, number][]} */ ([]);
  for (let i = 0; i <= count; i += 1) {
    const a = -Math.PI / 2 + (Math.PI * i) / count;
    points.push([round + side * Math.cos(a) * r, side * Math.sin(a) * r]);
  }
  points.push([cut, side * r], [cut, -side * r]);
  return points;
}

/** The slab of one end, with the holes that lie in it. */
function half(outline, holes, grain, colours) {
  const shape = new Shape(outline.map(([x, y]) => new Vector2(x, y)));
  for (const x of holes) {
    const hole = new Path();
    hole.absarc(x, 0, HOLE, 0, Math.PI * 2, true);
    shape.holes.push(new Path(hole.getPoints(grain.hole / 2)));
  }
  const extruded = new ExtrudeGeometry(shape, {
    depth: THICK - BEVEL * 2, bevelEnabled: true, bevelThickness: BEVEL, bevelSize: BEVEL,
    bevelOffset: -BEVEL, bevelSegments: grain.bevel, curveSegments: 4,
  });
  extruded.deleteAttribute('uv');
  extruded.translate(0, 0, BEVEL);
  const geometry = toCreasedNormals(extruded, 0.55);
  if (geometry !== extruded) extruded.dispose();
  return paint(geometry, (x, y, z, nx, ny, nz, out) => out.set(nz > 0.95 ? colours.face : colours.side));
}

/** A flat shape on the face. */
function flat(geometry, x, y, colour, lift = 0) {
  geometry.deleteAttribute('uv');
  geometry.translate(x, y, FACE + lift);
  return paint(geometry, colour);
}

/** Where the two ends meet: halfway, or further towards the iron where a hole is in the way. */
export function meeting(/** @type {number[]} */ holes, /** @type {number} */ long) {
  let cut = long / 2;
  for (const x of [...holes].sort((a, b) => a - b)) if (Math.abs(x - cut) < CLEAR) cut = x + Math.min(0.5, (long - x) / 2);
  return cut;
}

/** The white bands of the red end, clear of every hole: one near the tip, one near the meeting. */
function bands(holes, cut, r) {
  return [-0.22, cut - BAND, 0.5].filter((x, i, all) => x + BAND / 2 <= cut + 0.02 && holes.every((h) => Math.abs(h - x) > HOLE + BAND / 2 - 0.02)
    && all.slice(0, i).every((other) => Math.abs(other - x) > BAND * 1.4))
    .map((x) => flat(new PlaneGeometry(BAND, (x < 0 ? Math.sqrt(r * r - x * x) : r) * 2 - 0.09), x, 0, WHITE, 0.001));
}

/**
 * The parts of a float as it hangs at the start, its first hole at the origin, its back at z = 0.
 * The form of `pieceParts` (piece-shape.js).
 * @param {import('../../contracts.js').Piece} piece @param {'high'|'balanced'|'saver'} preset
 * @returns {import('three').BufferGeometry[]}
 */
export function floatParts(piece, preset) {
  const grain = GRAIN[preset];
  const shape = localShape(piece);
  const [ex, ey] = shape.line[shape.line.length - 1];
  const long = Math.hypot(ex, ey);
  const r = shape.r - 0.004;
  const holes = shape.holes.map(([x, y]) => Math.hypot(x, y));
  const cut = meeting(holes, long);
  const red = holes.filter((x) => x < cut);
  const iron = holes.filter((x) => x >= cut);
  const sides = grain.hole + 2;
  const rim = (x, colour) => flat(new RingGeometry(HOLE + 0.012, HOLE + 0.062, sides), x, 0, colour, 0.002);
  const rivet = (x, y) => [
    flat(new CircleGeometry(0.058, 8), x, y, IRON.rivetFoot),
    flat(new CircleGeometry(0.036, 8), x - 0.008, y + 0.012, IRON.rivet, 0.003),
  ];
  // The eye at the iron tip, a little past the end.
  const eye = new TorusGeometry(0.095, 0.033, 6, sides).translate(long + r - 0.035, 0, THICK * 0.55);
  eye.deleteAttribute('uv');
  const parts = [
    half(endOutline(0, cut, r, grain.round), red, grain, RED),
    half(endOutline(long, cut, r, grain.round), iron, grain, IRON),
    ...bands(holes, cut, r),
    ...red.map((x) => rim(x, RED.rim)),
    ...iron.map((x) => rim(x, IRON.rim)),
    // A glint on the red: it is hollow and light.
    flat(new CircleGeometry(0.055, 10).scale(1.7, 0.8, 1), -0.03, 0.235, RED.shine, 0.003),
    ...[[long + 0.17, 0.19], [long + 0.17, -0.19], [cut + 0.1, 0.21], [cut + 0.1, -0.21]]
      .filter(([x, y]) => holes.every((h) => Math.hypot(h - x, y) > HOLE + 0.07))
      .flatMap(([x, y]) => rivet(x, y)),
    paint(eye, IRON.rim),
  ];
  // Drawn along x, then turned the way the piece lies.
  const way = Math.atan2(ey, ex);
  for (const part of parts) part.rotateZ(way);
  return parts;
}

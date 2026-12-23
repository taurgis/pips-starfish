/**
 * @file The hook and the wheel: a piece with another body, drawn on top of the common piece. A hook
 * is bound round both arms beside its bend and has a band round each end; a wheel is painted as a
 * ship's wheel, with a rim, eight spokes and eight handles. All of it lies flat on the face, inside
 * the outline and clear of the holes: what looks open is open.
 */

import { BufferAttribute, BufferGeometry, CircleGeometry, RingGeometry } from 'three';
import { paint } from '../engine/geo.js';
import { IRON } from './colours.js';
import { THICK } from './layout.js';
import { HOLE, localShape } from './piece-outline.js';
import { pieceParts } from './piece-shape.js';

/** @typedef {import('../../contracts.js').Piece} Piece */
/** @typedef {import('../../contracts.js').Point} Point */

const SIDES = { high: 24, balanced: 16, saver: 10 };
/** Just in front of the grain and the rivets of the common piece. */
const FACE = THICK + 0.012;
/** A step from one painted layer to the next. */
const UP = 0.003;

const TONES = {
  wood: { band: '#8d5a2b', line: '#efd9a6', rim: '#94602f', spoke: '#a46c36', knob: '#7c4b22', cap: '#ffd66b' },
  iron: { band: IRON.rim, line: IRON.rivet, rim: IRON.rim, spoke: IRON.side, knob: IRON.rivetFoot, cap: IRON.rivet },
};

function flat(geometry, colour, x = 0, y = 0, layer = 0) {
  geometry.deleteAttribute('uv');
  geometry.translate(x, y, FACE + layer * UP);
  return paint(geometry, colour);
}

const disc = ([x, y], radius, sides, colour, layer) => flat(new CircleGeometry(radius, sides), colour, x, y, layer);

const band = ([x, y], inner, outer, sides, colour, layer, from = 0, sweep = Math.PI * 2) => flat(
  new RingGeometry(inner, outer, sides, 1, from, sweep), colour, x, y, layer,
);

/** A straight bar from a to b, `wide` thick. */
function bar([ax, ay], [bx, by], wide, colour, layer) {
  const long = Math.hypot(bx - ax, by - ay);
  const nx = (-(by - ay) / long) * (wide / 2);
  const ny = ((bx - ax) / long) * (wide / 2);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array([
    ax + nx, ay + ny, 0, ax - nx, ay - ny, 0, bx - nx, by - ny, 0,
    ax + nx, ay + ny, 0, bx - nx, by - ny, 0, bx + nx, by + ny, 0,
  ]), 3));
  geometry.computeVertexNormals();
  geometry.translate(0, 0, FACE + layer * UP);
  return paint(geometry, colour);
}

/** The way from a to b, one long. @returns {Point} */
function way([ax, ay], [bx, by]) {
  const long = Math.hypot(bx - ax, by - ay) || 1;
  return [(bx - ax) / long, (by - ay) / long];
}

/** Half way between a hole at the bend and the next one: a strap across the arm. */
const STRAP = 0.47;

/** The bend bound on both arms, and a band round both ends. */
function hookMarks({ line, r }, tones, sides) {
  const [a, bend, b] = line;
  const parts = [];
  for (const end of [a, b]) {
    const [ux, uy] = way(bend, end);
    const at = (/** @type {number} */ along, /** @type {number} */ off) => /** @type {Point} */ (
      [bend[0] + ux * along - uy * off, bend[1] + uy * along + ux * off]);
    const reach = r - 0.04;
    parts.push(bar(at(STRAP, -reach), at(STRAP, reach), 0.14, tones.band, 0));
    for (const off of [-0.14, 0.14]) parts.push(disc(at(STRAP, off), 0.04, 8, tones.line, 1));
    // The band round the end looks away from the bend.
    const out = Math.atan2(uy, ux);
    parts.push(band(end, HOLE + 0.075, r - 0.035, sides, tones.band, 0, out - Math.PI / 2, Math.PI));
  }
  return parts;
}

/** The measures of the wheel, from its middle. The holes lie one unit out, 0.17 wide. */
const WHEEL = { hub: 0.36, inner: [0.56, 0.66], rim: 1.19, handle: 0.085 };

/** A ship's wheel: the spokes pass between the holes and end in a handle. */
function wheelMarks({ line, r }, tones, sides) {
  const [c] = line;
  const round = sides * 2;
  const parts = [
    band(c, WHEEL.rim, r - 0.035, round, tones.rim, 0),
    band(c, WHEEL.inner[0], WHEEL.inner[1], round, tones.rim, 0),
    band(c, HOLE + 0.07, WHEEL.hub, sides, tones.rim, 1),
    band(c, HOLE + 0.11, WHEEL.hub - 0.08, sides, tones.cap, 2),
  ];
  for (let k = 0; k < 8; k += 1) {
    const turn = Math.PI / 8 + (k * Math.PI) / 4;
    const at = (/** @type {number} */ far) => /** @type {Point} */ ([c[0] + Math.cos(turn) * far, c[1] + Math.sin(turn) * far]);
    const grip = r - WHEEL.handle - 0.012;
    parts.push(
      bar(at(WHEEL.hub - 0.02), at(WHEEL.rim + 0.02), 0.11, tones.spoke, 0),
      disc(at(grip), WHEEL.handle, 10, tones.knob, 3),
      disc(at(grip), WHEEL.handle * 0.45, 8, tones.cap, 4),
    );
  }
  return parts;
}

/**
 * A look for `createPieces`: the common piece, with the marks of a hook or a wheel where it has a
 * body of its own.
 * @param {Piece} piece @param {'high'|'balanced'|'saver'} preset @returns {BufferGeometry[]}
 */
export function hookParts(piece, preset) {
  const parts = pieceParts(piece, preset);
  if (!piece.body) return parts;
  const shape = localShape(piece);
  const tones = TONES[piece.kind === 'iron' ? 'iron' : 'wood'];
  const marks = shape.line.length === 1 ? wheelMarks : hookMarks;
  return [...parts, ...marks(shape, tones, SIDES[preset])];
}

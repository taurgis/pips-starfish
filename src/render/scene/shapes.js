/**
 * @file Stand-in figures for the board: boxes for pieces and discs for starfish.
 * Package B1 takes this out, with the figures of F1 in its place.
 */

import {
  BoxGeometry, CircleGeometry, Group, Mesh, MeshBasicMaterial, RingGeometry, Shape, ShapeGeometry,
} from 'three';

/** Half the width of a piece's bar (docs/design.md section 3). */
const HALF = 0.34;
const WOOD_AND_IRON = { wood: 0xf2b84b, iron: 0x7f93ad, float: 0xd9534f };
const STARS = [0xff8a5c, 0xff6f91, 0xc58bff, 0x5fd0a0, 0xffc531, 0xff7a59, 0x8fd14f, 0xf77fbe, 0x6ec6ff];
const ASLEEP = 0x6f8fd8;

/** One material for each colour, shared by every level. */
const materials = new Map();
function paint(color) {
  let material = materials.get(color);
  if (!material) {
    material = new MeshBasicMaterial({ color });
    materials.set(color, material);
  }
  return material;
}

/** A piece: a bar with round ends through its holes, or through the line of its own body.
 *  The group stands on the first hole. @param {import('../../contracts.js').Piece} piece */
export function pieceShape(piece) {
  const group = new Group();
  const [ox, oy] = piece.holes[0];
  const line = piece.body?.line ?? [piece.holes[0], piece.holes[piece.holes.length - 1]];
  const radius = piece.body?.r ?? HALF;
  const material = paint(WOOD_AND_IRON[piece.kind]);
  line.forEach(([x, y], i) => {
    const end = new Mesh(new CircleGeometry(radius, 24), material);
    end.position.set(x - ox, y - oy, 0);
    group.add(end);
    if (i === 0) return;
    const [px, py] = line[i - 1];
    const bar = new Mesh(new BoxGeometry(Math.hypot(x - px, y - py), radius * 2, 0.01), material);
    bar.position.set((x + px) / 2 - ox, (y + py) / 2 - oy, 0);
    bar.rotation.z = Math.atan2(y - py, x - px);
    group.add(bar);
  });
  for (const [x, y] of piece.holes) {
    const hole = new Mesh(new CircleGeometry(0.12, 16), paint(0x2c2348));
    hole.position.set(x - ox, y - oy, 0.02);
    group.add(hole);
  }
  return group;
}

/** A starfish as a flat star; blue while she sleeps. @param {number} i */
export function starShape(i) {
  const shape = new Shape();
  for (let k = 0; k < 10; k += 1) {
    const r = k % 2 ? 0.2 : 0.4;
    const a = Math.PI / 2 + (k * Math.PI) / 5;
    shape[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  const group = new Group();
  const body = new Mesh(new ShapeGeometry(shape), paint(STARS[i % STARS.length]));
  group.add(body);
  for (const side of [-1, 1]) {
    const eye = new Mesh(new CircleGeometry(0.035, 10), paint(0x173f45));
    eye.position.set(side * 0.08, 0.04, 0.01);
    group.add(eye);
  }
  group.userData.sleep = (asleep) => { body.material = paint(asleep ? ASLEEP : STARS[i % STARS.length]); };
  return group;
}

/** The white and green ring of a hole a starfish can go to. */
export function ringShape() {
  const group = new Group();
  group.add(
    new Mesh(new RingGeometry(0.26, 0.46, 28), paint(0xffffff)),
    new Mesh(new RingGeometry(0.31, 0.41, 28), paint(0x2fc46a)),
  );
  group.children[1].position.z = 0.01;
  return group;
}

/** Free the geometry of everything under `object`; the shared materials stay. */
export function freeShapes(object) {
  object.traverse((node) => node.geometry?.dispose());
}

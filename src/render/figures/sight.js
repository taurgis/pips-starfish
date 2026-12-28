/**
 * @file Where to draw what floats before the wall, so that the child sees it in the middle of its
 * hole. The camera looks from one point: what is half a unit before the wall is seen a little
 * further from the middle of the picture than what lies under it. So it is drawn that much nearer
 * to the middle. Every place that the game speaks of, and every finger, stays where it was.
 */

import { distance, FOOT } from '../../core/shape.js';
import { pieceDepth, THICK } from './layout.js';

/** @typedef {{ x: number, y: number, z: number }} Eye the camera, which looks straight at the wall */

/**
 * The depth of what shows at this place: the face of the highest piece there, else the wall (0).
 * In between within a foot's width of a piece's edge, so that nothing jumps on its way there.
 * @param {import('../../contracts.js').Piece[]} pieces of the level
 * @param {{ there: boolean, pose: import('../../contracts.js').Pose, z?: number }[]} shown as the picture has them
 * @param {number} x @param {number} y
 */
export function faceAt(pieces, shown, x, y) {
  let face = 0;
  for (let i = 0; i < shown.length; i += 1) {
    const piece = shown[i];
    if (!piece.there) continue;
    const near = 1 - Math.max(0, Math.min(1, distance([x, y], pieces[i], piece.pose) / FOOT));
    if (near > 0) face = Math.max(face, ((piece.z ?? pieceDepth(i)) + THICK) * near);
  }
  return face;
}

/**
 * Where to draw, at depth `z`, what has to be seen over (x, y) at depth `face`. Without an eye, as in
 * a gallery, that is (x, y) itself.
 * @param {Eye|null|undefined} eye @param {number} x @param {number} y @param {number} z
 * @param {number} [face] @param {[number, number]} [out] filled and given back
 * @returns {[number, number]}
 */
export function inSight(eye, x, y, z, face = 0, out = [0, 0]) {
  if (!eye || !(eye.z > z)) {
    out[0] = x;
    out[1] = y;
    return out;
  }
  const k = (eye.z - z) / (eye.z - face);
  out[0] = eye.x + (x - eye.x) * k;
  out[1] = eye.y + (y - eye.y) * k;
  return out;
}

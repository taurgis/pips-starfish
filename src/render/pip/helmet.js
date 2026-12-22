/**
 * @file Pip's diving helmet: a glass ball open at the bottom, with one bright arc
 * on it. It hangs on his chest, so it rests on his shoulders and his head turns
 * inside it. All sizes are those of his bones.
 *
 * Only the far side of the glass is drawn. A raised paw is therefore always seen
 * in front of it, never through it: his arms are too short to reach around a
 * helmet. There is no ring, because from the front it lay across his snout.
 */

import { BackSide, Group, Mesh, MeshBasicMaterial, SphereGeometry, TorusGeometry } from 'three';

/** Where the middle of the glass sits on his chest bone. */
export const HELMET_AT = Object.freeze([0, 0.74, 0.1]);
/** Radius of the glass. */
export const HELMET_R = 0.72;
/** How far down from the top the glass goes, in radians; below that it is open. */
const OPEN = 2.2;

/** Corners per quality, so that Pip and his helmet stay within his triangles. */
const DETAIL = Object.freeze({
  high: { glass: [28, 20], arc: [6, 20] },
  balanced: { glass: [22, 14], arc: [4, 12] },
  saver: { glass: [14, 9], arc: [3, 8] },
});

const glass = new MeshBasicMaterial({ color: 0xdffaff, opacity: 0.3, transparent: true, depthWrite: false, side: BackSide });
const shine = new MeshBasicMaterial({ color: 0xffffff, opacity: 0.85, transparent: true, depthWrite: false });

/** @param {import('../../contracts.js').QualityPreset} preset */
export function createHelmet(preset) {
  const d = DETAIL[preset];
  const ball = new Mesh(new SphereGeometry(HELMET_R, ...d.glass, 0, Math.PI * 2, 0, OPEN), glass);
  const arc = new Mesh(new TorusGeometry(HELMET_R * 0.82, 0.035, ...d.arc, 0.9), shine);
  arc.position.z = HELMET_R * 0.45;
  arc.rotation.z = 1.9;
  ball.name = 'helmet glass';
  arc.name = 'helmet shine';
  const object = new Group();
  object.name = 'helmet';
  object.position.set(...HELMET_AT);
  object.add(ball, arc);
  return {
    object,
    dispose() {
      ball.geometry.dispose();
      arc.geometry.dispose();
    },
  };
}

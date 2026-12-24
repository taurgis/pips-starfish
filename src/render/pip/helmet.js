/**
 * @file Pip's diving bubble: a glass ball round his head, open at the bottom,
 * with one bright arc on it. diver.js moves it along with his head. All sizes
 * are those of his bones.
 *
 * Only the far side of the glass is drawn, so his neck and chest are seen in
 * front of it. His head stays inside it, whichever way he turns it, and his paws
 * stay outside. There is no ring, because from the front it lay across his snout.
 */

import { BackSide, Group, Mesh, MeshBasicMaterial, SphereGeometry, TorusGeometry, Vector3 } from 'three';

/** Where the middle of the glass is from the pivot of his head, as his head is turned. */
export const HELMET_OFF = Object.freeze(new Vector3(0, 0.11, 0.04));
/** Radius of the glass. */
export const HELMET_R = 0.56;
/** How far down from the top the glass goes, in radians; below that it is open. */
const OPEN = 2.2;

/** Corners per quality, so that Pip and his bubble stay within his triangles. */
const DETAIL = Object.freeze({
  high: { glass: [24, 16], arc: [4, 16] },
  balanced: { glass: [20, 12], arc: [4, 12] },
  saver: { glass: [14, 9], arc: [3, 8] },
});

const glass = new MeshBasicMaterial({ color: 0xdffaff, opacity: 0.3, transparent: true, depthWrite: false, side: BackSide });
const shine = new MeshBasicMaterial({ color: 0xffffff, opacity: 0.85, transparent: true, depthWrite: false });

/** @param {import('../../contracts.js').QualityPreset} preset */
export function createHelmet(preset) {
  const d = DETAIL[preset];
  const ball = new Mesh(new SphereGeometry(HELMET_R, ...d.glass, 0, Math.PI * 2, 0, OPEN), glass);
  const arc = new Mesh(new TorusGeometry(HELMET_R * 0.76, 0.035, ...d.arc, 0.9), shine);
  arc.position.z = HELMET_R * 0.63;
  arc.rotation.z = 1.9;
  ball.name = 'helmet glass';
  arc.name = 'helmet shine';
  const object = new Group();
  object.name = 'helmet';
  object.add(ball, arc);
  return {
    object,
    dispose() {
      ball.geometry.dispose();
      arc.geometry.dispose();
    },
  };
}

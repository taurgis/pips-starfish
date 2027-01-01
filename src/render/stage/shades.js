/**
 * @file The soft shades on the sand under Pip and the animals beside him, all in one drawing: the engine's
 * contact shade (pips-engine), once for each of them.
 */

import { InstancedMesh, Object3D } from 'three';
import { contactShade } from 'pips-engine/look/contact.js';

/** Just above the sand, under their paws. */
const Y = -0.02;

/** @param {import('three').Scene} scene @param {number} count */
export function createShades(scene, count) {
  // Its shape and paint are the engine's, shared.
  const one = contactShade({ lean: [0.18, -0.05], dark: 0.8, around: 20 });
  const mesh = new InstancedMesh(one.geometry, one.material, count);
  mesh.name = 'shades';
  mesh.frustumCulled = false;
  scene.add(mesh);
  const blot = new Object3D();
  return {
    /** Shade number `i` under [x, z], `wide` across; 0: none. */
    at(i, x = 0, z = 0, wide = 0) {
      blot.position.set(x, Y, z);
      blot.scale.set(wide * 0.62, 1, wide * 0.46);
      blot.updateMatrix();
      mesh.setMatrixAt(i, blot.matrix);
      mesh.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      mesh.removeFromParent();
      mesh.dispose();
    },
  };
}

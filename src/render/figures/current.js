/**
 * @file What shows the current: pale streaks with a small head that run the way the water goes, and
 * tufts of weed at the top and the foot of the wreck that lean with it. One instanced mesh for the
 * streaks and one for the weed, with its ink line.
 */

import {
  DoubleSide, DynamicDrawUsage, Group, InstancedMesh, Matrix4, MeshBasicMaterial, Shape, ShapeGeometry,
} from 'three';
import { blob, merge } from '../engine/geo.js';
import { actorInk, plainMaterial } from '../engine/materials.js';

/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */

/** Shared, so that its program is made once. A sign: it stays dry and is drawn under no shadow. */
const water = new MeshBasicMaterial({
  color: '#f4ffff', transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false, side: DoubleSide,
});

/** A dash that thins out behind and ends in a small head, pointing right, 0.8 long. */
function streak() {
  const shape = new Shape();
  const points = [
    [-0.42, 0], [0.22, 0.034], [0.14, 0.09], [0.2, 0.12], [0.38, 0], [0.2, -0.12], [0.14, -0.09], [0.22, -0.034],
  ];
  points.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  return new ShapeGeometry(shape);
}

/** Three blades that grow up from the origin, flat enough to lie behind the pieces. */
function blades(preset) {
  const seg = preset === 'saver' ? [5, 4] : [8, 6];
  /** @type {[x: number, high: number, turn: number, colour: string][]} */
  const each = [[-0.1, 0.46, 0.22, '#2f8f6e'], [0.02, 0.62, -0.05, '#46b184'], [0.13, 0.38, -0.3, '#74d3a0']];
  return merge(each.map(([x, high, turn, colour]) => blob({
      c: [0, 0, 0], r: [0.07, high / 2, 0.012], seg,
      shape: (v) => {
        v.y += high / 2;
        v.x += x - v.y * turn * 0.5;
      },
    }, colour)));
}

const matrix = new Matrix4();

/**
 * @param {{ streaks: number, tufts: number, preset: QualityPreset }} most
 * Each frame: `begin()`, `streak` and `tuft` for each one, `end()`.
 */
export function createFlow({ streaks, tufts, preset }) {
  const object = new Group();
  object.name = 'current';
  const lines = new InstancedMesh(streak(), water, streaks);
  lines.name = 'current streaks';
  const leaves = blades(preset);
  const weed = new InstancedMesh(leaves, plainMaterial, tufts);
  weed.name = 'current weed';
  const ink = new InstancedMesh(leaves, actorInk, tufts);
  ink.name = 'current weed ink';
  ink.userData.ink = true;
  ink.instanceMatrix = weed.instanceMatrix;
  for (const mesh of [lines, weed, ink]) {
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    mesh.count = 0;
    object.add(mesh);
  }
  let drawn = 0;
  let grown = 0;

  return {
    object,
    begin() {
      drawn = 0;
      grown = 0;
    },
    /** One streak. `way` 1 to the right, -1 to the left. `size`: 0 is gone, 1 whole. */
    streak(x, y, z, way, size) {
      if (drawn >= streaks || size <= 0.02) return;
      const s = way * size;
      matrix.set(s, 0, 0, x, 0, s, 0, y, 0, 0, 1, z, 0, 0, 0, 1);
      lines.setMatrixAt(drawn, matrix);
      drawn += 1;
    },
    /** One tuft rooted at x, y. `lean`: how far its tip goes aside for each unit it is high.
     *  `tall`: how much of its height stands. */
    tuft(x, y, z, lean, tall, size = 1) {
      if (grown >= tufts) return;
      const up = tall / Math.hypot(1, lean);
      matrix.set(size, lean * up * size, 0, x, 0, up * size, 0, y, 0, 0, 1, z, 0, 0, 0, 1);
      weed.setMatrixAt(grown, matrix);
      grown += 1;
    },
    end() {
      lines.count = drawn;
      lines.visible = drawn > 0;
      lines.instanceMatrix.needsUpdate = true;
      weed.count = grown;
      ink.count = grown;
      weed.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      lines.geometry.dispose();
      leaves.dispose();
      for (const mesh of [lines, weed, ink]) mesh.dispose();
    },
  };
}

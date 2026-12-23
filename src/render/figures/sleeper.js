/**
 * @file The z's of a sleeper: white letters with an ink edge, so that they read in grey and against
 * sky, wall and wood alike. One instanced mesh for all of them. They are a sign: they stay dry under
 * the water and lie in front of everything.
 */

import { DynamicDrawUsage, InstancedMesh, Matrix4, MeshBasicMaterial, Quaternion, Shape, ShapeGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { INK } from '../../shared/colors.js';
import { paintAll } from '../engine/geo.js';

/** Half the thickness of the stroke, and how much wider the ink lies, for a letter one unit high. */
const STROKE = 0.12;
const EDGE = 0.11;
/** The corners of a z, from the top left to the bottom right. */
const CORNERS = [[-0.34, 0.36], [0.34, 0.36], [-0.34, -0.36], [0.34, -0.36]];

/** Shared, so that its program is made once. */
const material = new MeshBasicMaterial({ vertexColors: true, toneMapped: false });

/** A stroke with round ends, flat, facing the child. */
function stroke(a, b, r) {
  const way = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const shape = new Shape();
  shape.absarc(b[0], b[1], r, way - Math.PI / 2, way + Math.PI / 2, false);
  shape.absarc(a[0], a[1], r, way + Math.PI / 2, way + 1.5 * Math.PI, false);
  return new ShapeGeometry(shape, 4);
}

function letter() {
  const layer = (r, z, colour) => CORNERS.slice(1).map((to, i) => {
    const part = stroke(CORNERS[i], to, r);
    part.deleteAttribute('uv');
    part.deleteAttribute('normal');
    part.translate(0, 0, z);
    return paintAll(part, colour);
  });
  const parts = [...layer(STROKE + EDGE, 0, INK), ...layer(STROKE, 0.012, '#ffffff')];
  const whole = mergeGeometries(parts, false);
  for (const part of parts) part.dispose();
  return whole;
}

const matrix = new Matrix4();
const spot = new Vector3();
const size = new Vector3();
const turn = new Quaternion();
const AXIS = new Vector3(0, 0, 1);

/**
 * Up to `most` letters. Each frame: `begin()`, `add` for each one, `end()`.
 * @param {number} most
 */
export function createZees(most) {
  const object = new InstancedMesh(letter(), material, most);
  object.name = 'zees';
  object.frustumCulled = false;
  object.instanceMatrix.setUsage(DynamicDrawUsage);
  object.count = 0;
  object.visible = false;
  let count = 0;

  return {
    object,
    begin() { count = 0; },
    /** One letter. `high`: its height in world units. `lean`: in radians, against the clock. */
    add(x, y, z, high, lean = 0) {
      if (count >= most || high <= 0.01) return;
      spot.set(x, y, z + count * 0.004);
      size.set(high, high, 1);
      turn.setFromAxisAngle(AXIS, lean);
      object.setMatrixAt(count, matrix.compose(spot, turn, size));
      count += 1;
    },
    end() {
      object.count = count;
      object.visible = count > 0;
      object.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      object.geometry.dispose();
      object.dispose();
    },
  };
}

/** Where the meshes are now, for the tests that measure what goes through what. */
import { Vector3 } from 'three';

const point = new Vector3();

/** Every vertex of a mesh where it is now. Its matrices have to be up to date. */
export function vertices(mesh) {
  mesh.skeleton?.update();
  const { position } = mesh.geometry.attributes;
  const out = [];
  for (let i = 0; i < position.count; i++) {
    const p = mesh.isSkinnedMesh ? mesh.getVertexPosition(i, point) : point.fromBufferAttribute(position, i);
    out.push(p.applyMatrix4(mesh.matrixWorld).toArray());
  }
  return out;
}


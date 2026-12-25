/** What the plank tests share: the planks and whoever is behind them, as the meshes are now. */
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

/**
 * The half planks of a plank mesh: for each, how much is left of it (0 to 1), whether a spot of the
 * board lies on it, and how far back and forward it reaches. Read from the mesh itself.
 * @returns {{ size: number, at: [number, number], low: number, high: number, covers(x: number, y: number): boolean }[]}
 */
export function halfPlanks(mesh) {
  const { position, skinIndex } = mesh.geometry.attributes;
  const boxes = mesh.skeleton.bones.map(() => ({ x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity, z0: Infinity, z1: -Infinity }));
  for (let i = 0; i < position.count; i++) {
    const bone = skinIndex.getX(i);
    const p = point.fromBufferAttribute(position, i).applyMatrix4(mesh.skeleton.boneInverses[bone]);
    const box = boxes[bone];
    box.x0 = Math.min(box.x0, p.x); box.x1 = Math.max(box.x1, p.x);
    box.y0 = Math.min(box.y0, p.y); box.y1 = Math.max(box.y1, p.y);
    box.z0 = Math.min(box.z0, p.z); box.z1 = Math.max(box.z1, p.z);
  }
  return mesh.skeleton.bones.map((bone, i) => {
    const box = boxes[i];
    const size = bone.scale.x;
    const c = Math.cos(bone.rotation.z);
    const s = Math.sin(bone.rotation.z);
    const { x: bx, y: by } = bone.position;
    return {
      size,
      at: [bx, by],
      low: box.z0,
      high: box.z1,
      covers(x, y) {
        const u = ((x - bx) * c + (y - by) * s) / size;
        const v = (-(x - bx) * s + (y - by) * c) / size;
        return u > box.x0 && u < box.x1 && v > box.y0 && v < box.y1;
      },
    };
  });
}

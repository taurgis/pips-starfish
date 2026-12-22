/**
 * @file Many moving things in one mesh: each has bones of its own, and moving it is setting a few
 * numbers on a bone. Three.js then draws the shadow and the ink line along by itself, with the
 * materials that the whole game shares.
 *
 * The geometry is stored `AWAY` units under where it belongs, and the bones put it back. The ink
 * line of `engine/materials.js` keeps what starts above 0 from going under it, which is meant for
 * figures that stand on the ground, not for pieces that hang anywhere on a wall.
 */

import {
  Bone, BufferAttribute, Matrix4, Skeleton, SkinnedMesh,
} from 'three';

export const AWAY = 50;

/**
 * The bones of a vertex. `of` is one bone that takes it whole, up to four [bone, weight] pairs for
 * the whole shape, or a function that gives such pairs for each vertex.
 * @param {import('three').BufferGeometry} geometry
 * @param {number | [number, number][] | ((x: number, y: number, z: number) => [number, number][])} of
 */
export function bindTo(geometry, of) {
  const at = geometry.attributes.position;
  const index = new Uint16Array(at.count * 4);
  const weight = new Float32Array(at.count * 4);
  for (let i = 0; i < at.count; i++) {
    const pairs = typeof of === 'number' ? [[of, 1]] : typeof of === 'function' ? of(at.getX(i), at.getY(i), at.getZ(i)) : of;
    pairs.forEach(([bone, share], k) => {
      index[i * 4 + k] = bone;
      weight[i * 4 + k] = share;
    });
  }
  geometry.setAttribute('skinIndex', new BufferAttribute(index, 4));
  geometry.setAttribute('skinWeight', new BufferAttribute(weight, 4));
  return geometry;
}

/**
 * A set of bones at rest. `add` gives the number of a new bone, under `parent` or at the root.
 * `skeleton()` closes the set.
 */
export function createBones() {
  const bones = [];
  const roots = [];
  return {
    bones,
    roots,
    /** @param {{ parent?: number, at?: [number, number, number], turn?: number }} [spec] */
    add({ parent, at = [0, 0, 0], turn = 0 } = {}) {
      const bone = new Bone();
      bone.position.set(at[0], at[1], at[2]);
      bone.rotation.z = turn;
      if (parent === undefined) roots.push(bone);
      else bones[parent].add(bone);
      bones.push(bone);
      return bones.length - 1;
    },
    skeleton() {
      for (const root of roots) root.updateMatrixWorld(true);
      const back = new Matrix4().makeTranslation(0, AWAY, 0);
      return new Skeleton(bones, bones.map((bone) => bone.matrixWorld.clone().invert().multiply(back)));
    },
  };
}

/**
 * @param {import('three').BufferGeometry} geometry built where it belongs; moved away here
 * @param {import('three').Material} material
 * @param {string} name
 */
export function skinned(geometry, material, name) {
  geometry.translate(0, -AWAY, 0);
  const mesh = new SkinnedMesh(geometry, material);
  mesh.name = name;
  mesh.frustumCulled = false;
  return mesh;
}

/**
 * The ink line of a skinned mesh: the same geometry and bones once more. The engine hides the
 * material below High for scenery and on Battery saver for figures.
 * @param {SkinnedMesh} mesh @param {import('three').Material} material
 */
export function inkOf(mesh, material) {
  const ink = new SkinnedMesh(mesh.geometry, material);
  ink.name = `${mesh.name} ink`;
  ink.userData.ink = true;
  ink.frustumCulled = false;
  return ink;
}

/** @file Halfway between two movements of an animal, bone by bone. */

/**
 * Leaves it posed `k` of the way from what `first` does to what `second` does.
 *
 * @param {import('../../contracts.js').Animal} animal
 * @param {() => void} first poses it @param {() => void} second poses it
 * @param {number} k 0 to 1
 */
export function blendPoses(animal, first, second, k) {
  const { bones } = /** @type {any} */ (animal.object.getObjectByName('animal')).skeleton;
  first();
  const was = bones.map((bone) => ({ p: bone.position.clone(), q: bone.quaternion.clone(), s: bone.scale.clone() }));
  second();
  bones.forEach((bone, i) => {
    bone.position.lerpVectors(was[i].p, bone.position, k);
    bone.quaternion.slerpQuaternions(was[i].q, bone.quaternion.clone(), k);
    bone.scale.lerpVectors(was[i].s, bone.scale, k);
  });
}

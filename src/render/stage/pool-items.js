/**
 * @file One animal of the tide pool: making it in small steps, and its pose
 * between sitting on a rock and swimming. The two poses are blended bone by
 * bone, so that the water lifts it off its rock without a jump.
 */

import { Group, Vector3 } from 'three';
import { animalSteps, createAnimal, soakAnimal } from '../animals/index.js';
import { ease } from '../animals/motion.js';

/** These run about on their rock: the water does not take them off it. */
const WALKERS = new Set(['crab', 'lobster', 'flounder']);

/**
 * @param {string} key `octopus`, or `octopus:small` for the second of a kind
 */
export function createPoolAnimal(key) {
  const [name, size] = key.split(':');
  const holder = new Group();
  holder.name = key;
  holder.visible = false;
  return {
    key, name, small: size === 'small', walks: WALKERS.has(name), holder,
    /** @type {import('../../contracts.js').Animal|null} */
    animal: null,
    /** Its size as it sits, at scale 1. */
    box: { x: 2.6, y: 2 },
    scale: 1,
    /** Its own clock, so that no two move in step, and the seconds it still does its own thing. */
    clock: 0,
    poke: 0,
    since: 0,
  };
}

/** @typedef {ReturnType<typeof createPoolAnimal>} PoolAnimal */

/**
 * The steps that make it, in order: small ones for its shape and then the figure.
 * A step that returns false has more to do and is run again.
 * @param {PoolAnimal} item @param {import('../../contracts.js').QualityPreset} detail
 * @returns {(() => boolean|void)[]}
 */
export function animalWork(item, detail) {
  const shaping = animalSteps(item.name, detail)[Symbol.iterator]();
  return [
    () => {
      const next = shaping.next();
      if (next.done) return true;
      next.value();
      return false;
    },
    () => {
      const animal = soakAnimal(createAnimal(item.name, { preset: detail, at: [0, 0, 0], floor: 0 }));
      animal.pose('sit', animal.long, true);
      animal.object.updateMatrixWorld(true);
      const mesh = /** @type {any} */ (animal.object.getObjectByName('animal'));
      mesh.computeBoundingBox();
      const { min, max } = mesh.boundingBox;
      item.box = { x: Math.max(1, max.x - min.x), y: Math.max(1, max.y - min.y) };
      item.animal = animal;
      item.holder.add(animal.object);
    },
  ];
}

/** Where every bone is now, as plain numbers. */
function snapshot(bones) {
  return bones.map((bone) => ({ p: bone.position.clone(), q: bone.quaternion.clone(), s: bone.scale.clone() }));
}

/**
 * Pose it: sitting at 0, swimming at 1, in between a blend of the two.
 * @param {PoolAnimal} item @param {number} afloat 0 to 1 @param {number} t @param {boolean} calm
 */
export function poseAnimal(item, afloat, t, calm) {
  const { animal } = item;
  if (!animal) return;
  const at = animal.long + t;
  if (afloat <= 0) animal.pose('sit', at, calm);
  else if (afloat >= 1) animal.pose('swim', at, calm);
  else {
    const mesh = /** @type {any} */ (animal.object.getObjectByName('animal'));
    const { bones } = mesh.skeleton;
    animal.pose('sit', at, calm);
    const sat = snapshot(bones);
    animal.pose('swim', at, calm);
    const k = ease(afloat);
    bones.forEach((bone, i) => {
      bone.position.lerpVectors(sat[i].p, bone.position, k);
      bone.quaternion.slerpQuaternions(sat[i].q, bone.quaternion.clone(), k);
      bone.scale.lerpVectors(sat[i].s, bone.scale, k);
    });
  }
}

const sum = new Vector3();
const spot = new Vector3();

/**
 * Where its body is now, in the world: the middle of its bones, for a finger.
 * @param {PoolAnimal} item @param {Vector3} out
 */
export function middleOf(item, out) {
  const mesh = /** @type {any} */ (item.animal?.object.getObjectByName('animal'));
  item.holder.getWorldPosition(out);
  if (!mesh) return out;
  item.holder.updateMatrixWorld(true);
  sum.set(0, 0, 0);
  let count = 0;
  for (const bone of mesh.skeleton.bones) {
    spot.setFromMatrixPosition(bone.matrixWorld);
    // A chain that rests far aside is not part of where it is.
    if (spot.distanceTo(out) > 3.5 * item.scale) continue;
    sum.add(spot);
    count += 1;
  }
  return count ? out.copy(sum).divideScalar(count) : out;
}

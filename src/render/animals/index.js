/**
 * @file The animals behind the portholes. A new kind is a file of its own and
 * one line in `KINDS` (docs/architecture.md, "An animal"). A kind that is not
 * made yet shows the octopus.
 */

import { anglerfish } from './anglerfish.js';
import { crab } from './crab.js';
import { cuttlefish } from './cuttlefish.js';
import { dolphin } from './dolphin.js';
import { flounder } from './flounder.js';
import { jellyfish } from './jellyfish.js';
import { lobster } from './lobster.js';
import { moray } from './moray.js';
import { octopus } from './octopus.js';
import { otter } from './otter.js';
import { penguin } from './penguin.js';
import { puffer } from './puffer.js';
import { ray } from './ray.js';
import { buildShape, createRigged, shaping, wetAnimalMaterial } from './rig.js';
import { seahorse } from './seahorse.js';
import { seal } from './seal.js';
import { turtle } from './turtle.js';

/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */

export const KINDS = {
  octopus,
  crab,
  turtle,
  puffer,
  seahorse,
  ray,
  otter,
  cuttlefish,
  moray,
  lobster,
  jellyfish,
  anglerfish,
  penguin,
  seal,
  dolphin,
  flounder,
};

/** Shapes made ahead and not yet asked for: at most one of each. */
const ahead = new Map();

const kindOf = (name) => (name in KINDS ? name : 'octopus');

/**
 * @param {string} name
 * @param {{ preset?: QualityPreset, at: [number, number, number], floor: number }} options
 *   `at`: the middle of its porthole, for one of radius 1, on the glass: nothing of the animal goes
 *   further back. `floor`: the height of the sand, or of the stone it sits on. Both in the space
 *   `object` is added to.
 * @returns {import('../../contracts.js').Animal}
 */
export function createAnimal(name, { preset = 'balanced', at, floor }) {
  const known = kindOf(name);
  const key = `${known} ${preset}`;
  const shape = ahead.get(key) ?? buildShape(KINDS[known], preset);
  ahead.delete(key);
  return createRigged(KINDS[known], shape, { at, floor });
}

/**
 * On a board with a sea: colour it with the water below the waterline, as `soak`
 * of `render/sea/` does for everything on a shared material of the engine.
 *
 * @param {import('../../contracts.js').Animal} animal
 */
export function soakAnimal(animal) {
  const mesh = /** @type {any} */ (animal.object.getObjectByName('animal'));
  mesh.material = wetAnimalMaterial();
  return animal;
}

/** More than any kind needs: a caller that does not run the steps still comes to an end. */
const MOST_STEPS = 40;

/**
 * Its shape, made before it is needed, in small steps. Run each step before
 * asking for the next, as `prepare` and `ahead` of the board do.
 * @yields {() => void} one step
 * @returns {Iterable<() => unknown>}
 */
export function* animalSteps(name, preset) {
  const known = kindOf(name);
  const key = `${known} ${preset}`;
  if (ahead.has(key)) return;
  const work = shaping(KINDS[known], preset);
  let done = false;
  for (let i = 0; i < MOST_STEPS; i++) {
    if (done) return;
    yield () => {
      // A caller that took every step beforehand runs more of them than there is work.
      if (done) return;
      const step = work.next();
      done = step.done;
      if (step.done) ahead.set(key, step.value);
    };
  }
}

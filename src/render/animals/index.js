/** @file Stand-in animals until package AN1: a round friend that slides out. */

import { Group, Mesh, MeshBasicMaterial, SphereGeometry } from 'three';

const LONG = 1.2;
const COLOURS = { octopus: 0xff7fa8, crab: 0xff8a5c, turtle: 0x5fbf6a, puffer: 0xffd23e };

/**
 * @param {string} name
 * @param {{ preset?: string, at: [number, number, number], floor: number }} options
 * @returns {import('../../contracts.js').Animal}
 */
export function createAnimal(name, { at, floor }) {
  const object = new Group();
  const body = new Mesh(new SphereGeometry(0.5, 20, 14), new MeshBasicMaterial({ color: COLOURS[name] ?? 0xc58bff }));
  const eyes = new MeshBasicMaterial({ color: 0x173f45 });
  for (const side of [-1, 1]) {
    const eye = new Mesh(new SphereGeometry(0.08, 8, 6), eyes);
    eye.position.set(side * 0.18, 0.1, 0.46);
    body.add(eye);
  }
  object.add(body);

  return {
    object,
    long: LONG,
    sounds: [[0.1, 'grip'], [LONG - 0.2, 'out']],
    pose(what, t, calm = false) {
      const part = what === 'wait' ? 0 : calm ? 1 : Math.min(1, t / LONG);
      const size = 0.7 + 0.5 * part;
      object.position.set(at[0], at[1] + (floor + 0.6 - at[1]) * part * part, at[2] + part * 1.4);
      body.scale.setScalar(size);
    },
    dispose() {
      body.geometry.dispose();
      body.material.dispose();
      eyes.dispose();
    },
  };
}

/** What can be made ahead. @returns {Iterable<() => unknown>} */
export function animalSteps(_name, _preset) {
  return [];
}

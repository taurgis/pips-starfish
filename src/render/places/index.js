/**
 * @file Stand-in places until packages G1 to G4: a floor of sand and a flat wall
 * with round holes and a porthole.
 */

import {
  BoxGeometry, CircleGeometry, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial, RingGeometry,
} from 'three';

/** @typedef {import('../../contracts.js').PlaceName} PlaceName */

/** @type {Record<PlaceName, { deep: number, shallow: number, air: number, tides: boolean }>} */
const SEAS = {
  reef: { deep: 0x1d6f91, shallow: 0x5cc3cf, air: 0xf7e4c4, tides: true },
  wreck: { deep: 0x3d3470, shallow: 0x7a6fb3, air: 0xe8d8ee, tides: true },
  kelp: { deep: 0x1f5c45, shallow: 0x55a878, air: 0xe4efd2, tides: true },
  grotto: { deep: 0x1c2752, shallow: 0x3c5a93, air: 0xd9cfae, tides: true },
  deep: { deep: 0x0b1430, shallow: 0x1c3160, air: 0x1c3160, tides: false },
  ice: { deep: 0x4d86ad, shallow: 0xa9dcea, air: 0xf0f8ff, tides: true },
  harbour: { deep: 0x2f5f85, shallow: 0xe69a5c, air: 0xffd9a0, tides: true },
};

/** @param {PlaceName} name @returns {import('../../contracts.js').Place} */
export function placeFor(name) {
  const sea = SEAS[name] ?? SEAS.reef;
  return {
    name,
    sea,
    build() {
      const group = new Group();
      const sand = new Mesh(new BoxGeometry(14, 0.4, 3), new MeshLambertMaterial({ color: 0xf0d79a }));
      sand.position.set(0, -4.2, -0.6);
      group.add(sand);
      return group;
    },
    front(level) {
      const group = new Group();
      const wall = new Mesh(new BoxGeometry(5.4, 6.6, 0.3), new MeshLambertMaterial({ color: 0x8b76ad }));
      wall.position.z = -0.35;
      group.add(wall);
      const rim = new MeshBasicMaterial({ color: 0xffe3a6 });
      const dark = new MeshBasicMaterial({ color: 0x2c2348 });
      for (const [x, y] of level.holes) {
        const hole = new Mesh(new CircleGeometry(0.2, 20), dark);
        const edge = new Mesh(new RingGeometry(0.2, 0.28, 20), rim);
        hole.position.set(x, y, -0.18);
        edge.position.copy(hole.position);
        group.add(hole, edge);
      }
      const [wx, wy, r] = level.window;
      const glass = new Mesh(new CircleGeometry(r, 32), new MeshBasicMaterial({ color: 0x173a63 }));
      const frame = new Mesh(new RingGeometry(r, r + 0.14, 32), new MeshBasicMaterial({ color: 0xf0c078 }));
      glass.position.set(wx, wy, -0.19);
      frame.position.set(wx, wy, -0.17);
      group.add(glass, frame);
      return group;
    },
  };
}

/** Give the memory of a scenery back: what `build` or `front` made. @param {any} object */
export function freeScenery(object) {
  object.traverse((child) => {
    child.geometry?.dispose();
    child.material?.dispose();
  });
}

/**
 * @file The water of every place (contracts.js, `Sea`): what is behind the
 * board, the surface and the bubbles. What lies below the waterline is coloured
 * by its own material (`water.js`), so `set` moves one number and nothing else.
 */

import { Group } from 'three';
import { createBackdrop } from './backdrop.js';
import { createBubbles } from './bubbles.js';
import { createSurface } from './surface.js';
import { DRY, TIDE, water } from './water.js';

export { soak, TIDE, wet } from './water.js';

/** A day of waves, after which the clock starts again without being seen. */
const LOOP = 20000 * Math.PI;

/**
 * @param {import('../../contracts.js').QualityPreset} preset
 * @returns {import('../../contracts.js').Sea}
 */
export function createSea(preset) {
  const object = new Group();
  object.name = 'sea';
  const backdrop = createBackdrop();
  const surface = createSurface(preset);
  const bubbles = createBubbles(preset);
  object.add(backdrop.mesh, surface.mesh);
  if (bubbles) object.add(bubbles);
  water.uSeaY.value = TIDE.flood;

  return {
    object,
    look(place) {
      backdrop.look(place.sea);
      surface.look(place.sea);
      water.uSeaTint.value.setHex(place.sea.shallow).lerp(water.uSeaTint.value.clone().setHex(place.sea.deep), 0.35);
    },
    set(y) {
      water.uSeaY.value = y;
    },
    get height() { return water.uSeaY.value; },
    /** With calm motion the waves, rays and bubbles stand still. */
    update(dt, calm) {
      if (!calm) water.uSeaTime.value = (water.uSeaTime.value + dt) % LOOP;
    },
    dispose() {
      object.traverse((node) => {
        const mesh = /** @type {any} */ (node);
        mesh.geometry?.dispose();
        mesh.material?.dispose();
      });
      object.removeFromParent();
      water.uSeaY.value = DRY;
    },
  };
}

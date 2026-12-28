/**
 * @file The water of every place (contracts.js, `Sea`): what is behind the
 * board, the surface and the bubbles. What lies below the waterline is coloured
 * by its own material (`water.js`), so `set` moves one number and nothing else.
 */

import { Group } from 'three';
import { createLand } from '../land/index.js';
import { createBackdrop } from './backdrop.js';
import { createBubbles } from './bubbles.js';
import { createSurface } from './surface.js';
import { DRY, passTime, TIDE, water } from './water.js';

export { soak, TIDE, wet } from './water.js';

/**
 * @param {import('../../contracts.js').QualityPreset} preset
 * @returns {import('../../contracts.js').Sea}
 */
export function createSea(preset) {
  const object = new Group();
  object.name = 'sea';
  // Battery saver has no painted bottom: its backdrop draws a flat one.
  const flat = preset === 'saver';
  const backdrop = createBackdrop({ bottom: flat });
  const land = flat ? null : createLand(backdrop);
  const surface = createSurface(preset);
  const bubbles = createBubbles(preset);
  object.add(backdrop.mesh, surface.mesh);
  if (land) object.add(land.mesh);
  if (bubbles) object.add(bubbles);
  water.uSeaY.value = TIDE.flood;

  return {
    object,
    look(place) {
      backdrop.look(place.sea);
      land?.look(place);
      surface.look(place.sea);
      water.uSeaTint.value.setHex(place.sea.shallow).lerp(water.uSeaTint.value.clone().setHex(place.sea.deep), 0.35);
    },
    ahead: (place) => land?.steps(place.name) ?? [],
    set(y) {
      water.uSeaY.value = y;
    },
    /** Extra clear: nothing small drifts past the board. */
    setExtraClear(on) {
      if (bubbles) bubbles.visible = !on;
    },
    get height() { return water.uSeaY.value; },
    /** With calm motion the waves, rays and bubbles stand still. */
    update(dt, calm) {
      if (!calm) passTime(dt);
    },
    dispose() {
      land?.dispose();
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

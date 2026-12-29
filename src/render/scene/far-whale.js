/**
 * @file Far off in the deep a humpback swims by, behind the submarine
 * (pips-engine's `world/life/whale.js`). It is only there in the place `deep`,
 * rests in calm motion and hides in "Extra clear".
 */

import { MeshBasicMaterial } from 'three';
import { whale } from 'pips-engine/world/life/whale.js';

/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */

/** Far behind the boat and small: one step less round than what is near. */
const LESS = /** @type {const} */ ({ high: 'balanced', balanced: 'saver', saver: 'saver' });
/** Its own colours, sunk into the blue of the deep. */
const SUNK = '#a9c4ee';

/** @param {{ add(object: any): void }} root */
export function createFarWhale(root) {
  const material = new MeshBasicMaterial({ vertexColors: true, color: SUNK });
  /** @type {ReturnType<typeof whale> | null} */
  let one = null;
  let shown = '';
  let time = 0;
  let still = false;
  let hidden = false;

  function clear() {
    one?.object.removeFromParent();
    one?.dispose();
    one = null;
  }

  function paint() {
    if (!one) return;
    one.update(time, still);
    if (hidden) one.object.visible = false;
  }

  return {
    /** @param {string} name the place @param {QualityPreset} preset */
    show(name, preset) {
      const key = `${name} ${preset}`;
      if (key === shown) return;
      shown = key;
      clear();
      if (name !== 'deep') return;
      // In calm motion it hangs halfway, which is right of the boat, where no button is.
      one = whale({ from: [-14, 2.3, -6], to: [24, 2.3, -6], long: 60, quiet: 12, size: 1.4, preset: LESS[preset], material, ink: null });
      one.object.name = 'far whale';
      root.add(one.object);
      paint();
    },
    /** @param {boolean} on */
    setExtraClear(on) {
      hidden = on;
      if (one && !on) one.object.visible = true;
      paint();
    },
    /** @param {number} dt @param {boolean} calm */
    update(dt, calm) {
      if (!one || hidden) return;
      if (!calm) time += dt;
      still = calm;
      paint();
    },
    dispose() {
      clear();
      material.dispose();
    },
  };
}

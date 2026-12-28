/**
 * @file What winning looks like: stars burst from where the animal got out and
 * then from every starfish, one after another, while the camera leans in. When
 * the card asks for room the camera comes back out. None of it in calm motion,
 * and no stars in "Extra clear".
 * The parts come from the engine (pips-engine/feel/).
 */

import { createBurst } from 'pips-engine/feel/burst.js';
import { createCameraMoves } from 'pips-engine/feel/camera.js';

const COLOURS = ['#ffc531', '#ff6f61', '#fff3d6', '#19b8d0'];
/** How much nearer the camera comes for the party, and seconds to come back. */
const LEAN = 1.06;
const BACK_S = 0.45;

/**
 * @param {any} root
 * @param {import('../../contracts.js').Engine} engine
 */
export function createPartyShow(root, engine) {
  const burst = createBurst({ parent: root, camera: engine.camera, shape: 'star', colours: COLOURS, pull: 3, most: 128 });
  const camera = createCameraMoves(engine.camera, () => engine);
  let leaning = false;
  let clear = false;

  return {
    /** @param {boolean} on */
    setExtraClear(on) {
      clear = on;
      if (on) burst.clear();
    },
    /** @param {[number, number, number][]} places the first one first @param {boolean} calm */
    party(places, calm) {
      burst.clear();
      if (calm) return;
      if (!clear) burst.burst(places, { count: 16, size: 0.3, speed: 3.6, late: 0.16, long: 1.2 });
      leaning = true;
      camera.lean(LEAN);
    },
    /** The card asks for room. */
    settle() {
      if (!leaning) return;
      leaning = false;
      camera.lean(1, BACK_S);
    },
    /** Another picture: nothing flies, and the camera is where the fit put it. */
    clear() {
      leaning = false;
      burst.clear();
      camera.stop();
    },
    get active() { return burst.active || camera.moving; },
    /** @param {number} dt */
    update(dt) {
      camera.update(dt);
      burst.update(dt);
    },
    dispose() {
      camera.stop();
      burst.dispose();
    },
  };
}

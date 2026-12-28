/**
 * @file Pip as this game has him: the fox that all Pip games share, from the
 * shared engine (`pips-engine/fox/`), in his diving bubble, floating while he is
 * under water. What he does with his body, swimming too, is the engine's; a change
 * there is a change of every game.
 */

import { Group, Vector3 } from 'three';
import { createPip as createFox, pipSteps } from 'pips-engine/fox/Pip.js';
import { SWIM } from 'pips-engine/fox/swim.js';
import { createHelmet, HELMET_OFF, HELMET_R } from './helmet.js';

export { pipSteps };

/** The camera looks straight at him. Just under level: then he turns less far to point, so his nose
 *  stays clear of the sign for help and his tail on the screen. */
const CHIN = -0.08;
/** From this far under water the bubble is on. */
const HELMET_ON = 0.6;
/** How far he floats up, wholly under water. */
export const FLOAT = 0.18;
/** Seconds to go from dry to wholly under water. */
const SOAK_S = 0.5;
/** A paw reaches so far from the point of it that is asked to stay out of the glass, in model units. */
const PAW = 0.06;

/**
 * `steady`: he moves the same on a slow device (pips-engine).
 * @param {{ preset?: import('../../contracts.js').QualityPreset, seed?: number, steady?: boolean }} [options]
 */
export function createPip({ preset = 'balanced', seed, steady = true } = {}) {
  const fox = createFox({ preset, seed, chin: CHIN, swim: SWIM, steady });
  const helmet = createHelmet(preset);
  helmet.object.visible = false;
  const { head } = fox.bones;
  const skin = head.parent;
  skin.add(helmet.object);
  // The caller places `group`; inside it he floats.
  const group = new Group();
  group.add(fox.group);
  const off = new Vector3();

  let calm = false;
  let ran = false;
  /** How far under water he is, and how far he should be. */
  let wet = 0;
  let wanted = 0;

  /** The bubble goes where his head goes and stays round; its shine stays on the same side. */
  function wear() {
    helmet.object.position.copy(head.position).add(off.copy(HELMET_OFF).applyQuaternion(head.quaternion));
    const { scale, rotation } = skin.parent;
    // He squashes and stretches in a leap, and glass does not: this takes it out again.
    const size = Math.cbrt(scale.x * scale.y * scale.z);
    helmet.object.scale.set(size / scale.x, size / scale.y, size / scale.z);
    helmet.object.rotation.y = -rotation.y;
  }

  function dress() {
    helmet.object.visible = wet >= HELMET_ON;
    // The room for the glass grows before it shows, so that no paw snaps out of its way. His
    // model units are half those of his bones.
    const room = Math.min(1, wet / HELMET_ON);
    fox.setGuard(room ? { up: HELMET_OFF.y / 2, ahead: HELMET_OFF.z / 2, radius: (HELMET_R / 2 + PAW) * room, tucked: room } : null);
    fox.setWet(wet);
    fox.group.position.y = FLOAT * wet;
  }

  wear();

  return {
    group,
    bones: fox.bones,
    get pose() { return fox.pose; },
    /** He needs every frame now: a leap, the start of a pose, or water passing. */
    get busy() { return fox.busy || wet !== wanted; },
    get landed() { return fox.landed; },
    /** @param {import('../../contracts.js').PipMood|null} mood */
    setPose(mood) { fox.setPose(mood); },
    perk() { fox.perk(); },
    /** @param {number} [height] */
    hop(height) { fox.hop(height); },
    /** @param {number} seconds */
    say(seconds) { fox.say(seconds); },
    /** @param {[number, number, number]|null} at */
    look(at) { fox.look(at); },
    /** @param {number} under how far under water, 0 to 1 */
    wet(under) {
      wanted = Math.min(1, Math.max(0, under));
      // Before the first picture, and in calm motion, at once: nobody may be updating him.
      if (ran && !calm) return;
      wet = wanted;
      dress();
      fox.update(0);
      wear();
    },
    /** @param {boolean} next */
    setCalm(next) {
      calm = Boolean(next);
      if (calm) {
        wet = wanted;
        dress();
      }
      fox.setCalm(calm);
      wear();
    },
    /** @param {number} dt in seconds */
    update(dt) {
      if (dt > 0) ran = true;
      if (wet !== wanted) {
        const step = calm ? 1 : dt / SOAK_S;
        wet = wanted > wet ? Math.min(wanted, wet + step) : Math.max(wanted, wet - step);
        dress();
      }
      fox.update(dt);
      wear();
    },
    dispose() {
      fox.dispose();
      helmet.dispose();
    },
  };
}

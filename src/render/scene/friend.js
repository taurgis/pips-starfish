/**
 * @file The animal behind the porthole and its way out.
 */

import { Group } from 'three';
import { animalSteps, createAnimal, soakAnimal } from '../animals/index.js';
import { starDepth } from '../figures/layout.js';
import { DEPTH, FLOOR } from '../places/anchors.js';
import { smooth } from './motion.js';

/** Seconds the water needs to come back before it can swim out, and a calm way out. */
export const RISE_S = 0.45;
const CALM_S = 0.3;
/** How far a push takes it, for a porthole of radius 1. */
const PUSH_BY = 0.018;
/**
 * The starfish that are left hang in front of the wall, further out where a level had more pieces.
 * As soon as it moves the animal comes forward too, so that no arm or fin of it goes through one.
 * `OWN`: how far it is in front of the glass by itself by then. `FORWARD`: from and to when.
 */
const STAR_FRONT = 0.1;
const OWN = 0.05;
const FORWARD = [0.05, 0.38];

export function createFriend() {
  const object = new Group();
  object.name = 'friend';
  /** @type {import('../../contracts.js').Animal|null} */
  let animal = null;
  let porthole = [0, 0, 1];
  /** How far the starfish hang in front of where it would be. */
  let beyond = 0;
  /** @type {{ t: number, rise: number, long: number, sounds: any[], calm: boolean, cue: Function, done: (() => void)|null }|null} */
  let out = null;

  function settle() {
    const done = out?.done;
    if (out) out.done = null;
    done?.();
  }

  /** On its way out, `t` seconds after it was freed. */
  function leave(t, calm) {
    object.position.z = DEPTH.glass + beyond * (calm ? 1 : smooth((t - FORWARD[0]) / (FORWARD[1] - FORWARD[0])));
    animal?.pose('out', t, calm);
  }

  function clear() {
    settle();
    out = null;
    animal?.dispose();
    animal = null;
    object.clear();
  }

  return {
    object,
    /** A push against the planks: it comes up a hair, and stays within the brass. @param {number} much 0 to 1 */
    nudge(much) { object.position.y = much * PUSH_BY * porthole[2]; },
    /** Its shape, made before it is needed, in small steps. */
    steps: (name, preset) => animalSteps(name, preset),
    clear,
    /** @param {import('../../contracts.js').Level} level @param {import('../../contracts.js').QualityPreset} preset */
    load(level, preset) {
      clear();
      porthole = level.window;
      const [x, y, r] = porthole;
      // Made for a porthole of radius 1, and told where on the board it is, so that its way out
      // stays on the screen. The group only scales that to this porthole.
      object.position.set(0, 0, DEPTH.glass);
      object.scale.set(r, r, 1);
      beyond = starDepth(level.pieces.length) + STAR_FRONT - DEPTH.glass - OWN;
      animal = soakAnimal(createAnimal(level.animal, { preset, at: [x / r, y / r, 0], floor: FLOOR / r }));
      object.add(animal.object);
      animal.pose('wait', 0, false);
    },
    /** On its way out, or out. */
    get freed() { return out !== null; },
    get moving() { return Boolean(out?.done); },
    /** Where to look for it, or null while it waits. @returns {[number, number]|null} */
    get spot() {
      if (!out) return null;
      const k = smooth((out.t - out.rise - 1) / 2);
      return [porthole[0], porthole[1] + (FLOOR + 1.2 - porthole[1]) * k * 0.6];
    },
    /**
     * @param {(cue: import('../../contracts.js').Cue, detail?: import('../../contracts.js').CueDetail) => void} cue
     * @param {{ calm: boolean, dry: boolean, after?: number }} how `dry`: the sea is out and comes
     *   back first. `after`: seconds until the last plank is out of the way
     * @returns {Promise<void>}
     */
    free(cue, { calm, dry, after = 0 }) {
      if (!animal) return Promise.resolve();
      object.position.y = 0;
      const rise = Math.max(after, dry ? (calm ? 0.2 : RISE_S) : 0);
      // In calm motion it is simply there, and says so once.
      const sounds = calm ? animal.sounds.slice(-1).map(([, sound]) => [0, sound]) : [...animal.sounds];
      return new Promise((resolve) => {
        out = { t: 0, rise, long: calm ? CALM_S : animal.long, sounds, calm, cue, done: resolve };
      });
    },
    skip() {
      if (!out) return;
      out.t = Math.max(out.t, out.rise + out.long);
      out.sounds = [];
      if (animal) leave(animal.long, out.calm);
      settle();
    },
    /** @param {number} dt @param {number} clock @param {boolean} calm */
    update(dt, clock, calm) {
      if (!animal) return;
      if (!out) {
        animal.pose('wait', clock, calm);
        return;
      }
      out.t += dt;
      const t = out.t - out.rise;
      if (t < 0) {
        animal.pose('wait', clock, calm);
        return;
      }
      leave(out.calm ? animal.long + t : t, out.calm);
      while (out.sounds.length && out.sounds[0][0] <= t) out.cue('out', { sound: out.sounds.shift()[1] });
      if (out.done && t >= out.long) settle();
    },
    dispose: clear,
  };
}

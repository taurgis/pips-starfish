/**
 * @file The animal behind the porthole and its way out.
 */

import { Group } from 'three';
import { hello, HELLO_S } from '../animals/hello.js';
import { animalSteps, createAnimal, soakAnimal } from '../animals/index.js';
import { starDepth } from '../figures/layout.js';
import { DEPTH, FLOOR } from '../places/anchors.js';
import { VIEW } from './fit.js';
import { smooth } from './motion.js';

/** Seconds the water needs to come back before it can swim out, and a calm way out. */
export const RISE_S = 0.45;
const CALM_S = 0.3;
/**
 * The starfish that are left hang in front of the wall, further out where a level had more pieces.
 * As soon as it moves the animal comes forward too, so that no arm or fin of it goes through one.
 * `OWN`: how far it is in front of the glass by itself by then. `FORWARD`: from and to when.
 */
const STAR_FRONT = 0.1;
const OWN = 0.05;
/**
 * What comes nearer to the camera shows lower. So an animal ends this much above the sand for each
 * unit that it came forward, and its feet stay where the sand is in the picture.
 */
const RISE = ((VIEW.top + VIEW.bottom) / 2 - FLOOR) / 22;
const FORWARD = [0.05, 0.38];
/**
 * A starfish on the rim of the porthole makes room for it: her middle comes at least this far
 * outside the glass, and she is there before the animal comes forward.
 */
const ROOM = 0.6;
const ROOM_S = 0.25;

export function createFriend() {
  const object = new Group();
  object.name = 'friend';
  /** @type {import('../../contracts.js').Animal|null} */
  let animal = null;
  let porthole = [0, 0, 1];
  let kind = '';
  /** Seconds since a tap made it wave. */
  let greeted = HELLO_S;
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
    /**
     * The starfish round the porthole hop aside as it comes out.
     * @param {{ x: number, y: number }[]} stars as the picture has them
     */
    makeRoom(stars) {
      if (!out || out.t < out.rise) return;
      const k = out.calm ? 1 : smooth((out.t - out.rise) / ROOM_S);
      const [x, y, r] = porthole;
      for (const star of stars) {
        const [dx, dy] = [star.x - x, star.y - y];
        const far = Math.hypot(dx, dy);
        const by = Math.max(0, r + ROOM - far) * k;
        star.x += far ? (dx / far) * by : 0;
        star.y += far ? (dy / far) * by : -by;
      }
    },
    /** Its shape, made before it is needed, in small steps. */
    steps: (name, preset) => animalSteps(name, preset),
    clear,
    /** @param {import('../../contracts.js').Level} level @param {import('../../contracts.js').QualityPreset} preset */
    load(level, preset) {
      clear();
      porthole = level.window;
      kind = level.animal;
      greeted = HELLO_S;
      const [x, y, r] = porthole;
      // Made for a porthole of radius 1, and told where on the board it is, so that its way out
      // stays on the screen. The group only scales that to this porthole.
      object.position.set(0, 0, DEPTH.glass);
      object.scale.set(r, r, 1);
      beyond = starDepth(level.pieces.length) + STAR_FRONT - DEPTH.glass - OWN;
      animal = soakAnimal(createAnimal(level.animal, { preset, at: [x / r, y / r, 0], floor: (FLOOR + RISE * (starDepth(level.pieces.length) + STAR_FRONT)) / r }));
      object.add(animal.object);
      animal.pose('wait', 0, false);
    },
    /** A tap on it: it waves, unless it is waving already or on its way out. */
    greet() {
      if (!out && greeted >= HELLO_S) greeted = 0;
    },
    /** On its way out, or out. */
    get freed() { return out !== null; },
    get moving() { return Boolean(out?.done); },
    /** Seconds of the way out still to come. */
    get left() { return out ? Math.max(0, out.rise + out.long - out.t) : 0; },
    /** Where to look for it, or null while it waits. @returns {[number, number]|null} */
    get spot() {
      if (!out) return null;
      const k = smooth((out.t - out.rise - 1) / 2);
      return [porthole[0], porthole[1] + (FLOOR + 1.2 - porthole[1]) * k * 0.6];
    },
    /**
     * @param {(cue: import('../../contracts.js').Cue, detail?: import('../../contracts.js').CueDetail) => void} cue
     * @param {{ calm: boolean, dry: boolean }} how `dry`: the sea is out and comes back first
     * @returns {Promise<void>}
     */
    free(cue, { calm, dry }) {
      if (!animal) return Promise.resolve();
      const rise = dry ? (calm ? 0.2 : RISE_S) : 0;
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
        greeted += dt;
        hello(animal, kind, [porthole[0] / porthole[2], porthole[1] / porthole[2]], greeted, calm);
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

/**
 * @file The place behind a level: what stays from level to level, and the holes and porthole of this
 * one. What comes next can be made ahead and is then only hung in.
 */

import { closePorthole, openPorthole } from '../places/opening.js';
import { freeScenery } from '../places/index.js';

/** @typedef {import('../../contracts.js').Place} Place */
/** @typedef {import('../../contracts.js').Level} Level */

const FRONTS = 3;

/**
 * @param {any} root what the place is added to
 * @param {(object: any) => (() => void)[]} compile steps that make the shader programs of `object`
 */
export function createScenery(root, compile) {
  /**
   * What stays behind a level, kept for every place that was seen or made ahead: the sea map can
   * open any of them, and building one at the tap holds up the picture. All places together are a
   * few megabytes. Only another quality gives them up.
   * @type {Map<string, { preset: string, object: any }>}
   */
  const kept = new Map();
  /** The one on the screen. @type {{ preset: string, object: any }|null} */
  let here = null;
  /** @type {any} */
  let front = null;
  /** The holes and portholes made ahead: the next level may be one of two. */
  /** @type {{ level: Level, preset: string, object: any }[]} */
  const fronts = [];

  const keyOf = (/** @type {Place} */ place, /** @type {string} */ preset) => `${place.name}/${preset}`;

  /**
   * The shader programs of an object that a step before makes, one a step.
   * @param {() => any} made
   * @yields {() => void}
   */
  function* programs(made) {
    /** @type {(() => void)[]|null} */
    let left = null;
    for (let i = 0; i < 6; i += 1) {
      yield () => {
        const object = made();
        if (!object) return;
        left ??= compile(object);
        left.shift()?.();
      };
    }
  }

  function build(place, preset) {
    const key = keyOf(place, preset);
    let made = kept.get(key);
    if (!made) {
      made = { preset, object: place.build(preset) };
      kept.set(key, made);
    }
    return made;
  }

  /** The places of another quality than the one on the screen are not shown again. */
  function dropOthers(/** @type {string} */ preset) {
    for (const [key, made] of kept) {
      if (made.preset === preset) continue;
      closePorthole(made.object);
      freeScenery(made.object);
      kept.delete(key);
    }
  }

  const made = (/** @type {Level} */ level, /** @type {string} */ preset) => fronts.findIndex(
    (one) => one.level === level && one.preset === preset,
  );

  function dropFronts() {
    for (const one of fronts.splice(0)) freeScenery(one.object);
  }

  function dropFront() {
    if (front) freeScenery(front);
    front = null;
  }

  return {
    /**
     * @param {Place} place @param {Level} level @param {string} preset
     */
    load(place, level, preset) {
      const next = build(place, preset);
      if (next !== here) {
        here?.object.removeFromParent();
        here = next;
        root.add(here.object);
        dropOthers(preset);
      }
      openPorthole(here.object, level.window);
      dropFront();
      const at = made(level, preset);
      front = at < 0 ? place.front(level, /** @type {any} */ (preset)) : fronts.splice(at, 1)[0].object;
      root.add(front);
    },
    /**
     * @param {Place} place @param {Level|undefined} level @param {string} preset
     * @yields {() => unknown}
     */
    *steps(place, level, preset) {
      const key = keyOf(place, preset);
      if (!kept.has(key)) {
        yield* place.steps?.(/** @type {any} */ (preset)) ?? [];
        yield () => { build(place, preset); };
        yield* programs(() => kept.get(key)?.object);
      }
      if (level && made(level, preset) < 0) {
        yield () => {
          if (made(level, preset) >= 0) return;
          if (fronts.length >= FRONTS) freeScenery(fronts.shift().object);
          fronts.push({ level, preset, object: place.front(level, /** @type {any} */ (preset)) });
        };
      }
    },
    dispose() {
      dropFront();
      dropFronts();
      for (const one of kept.values()) {
        closePorthole(one.object);
        freeScenery(one.object);
      }
      kept.clear();
      here = null;
    },
  };
}

/**
 * @file The place behind a level: what stays from level to level, and the holes and porthole of this
 * one. What comes next can be made ahead and is then only hung in.
 */

import { freeScenery } from '../places/index.js';

/** @typedef {import('../../contracts.js').Place} Place */
/** @typedef {import('../../contracts.js').Level} Level */

const FRONTS = 3;

/**
 * @param {any} root what the place is added to
 * @param {(object: any) => (() => void)[]} compile steps that make the shader programs of `object`
 */
export function createScenery(root, compile) {
  /** @type {{ name: string, preset: string, object: any }|null} what stays, on the screen */
  let here = null;
  /** The same, made ahead for another place. @type {typeof here} */
  let next = null;
  /** @type {any} */
  let front = null;
  /** The holes and portholes made ahead: the next level may be one of two. */
  /** @type {{ level: Level, preset: string, object: any }[]} */
  const fronts = [];

  const matches = (made, place, preset) => made?.name === place.name && made.preset === preset;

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
    return { name: place.name, preset, object: place.build(preset) };
  }

  function dropNext() {
    if (next) freeScenery(next.object);
    next = null;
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
      if (!matches(here, place, preset)) {
        if (here) freeScenery(here.object);
        if (matches(next, place, preset)) {
          here = next;
          next = null;
        } else here = build(place, preset);
        root.add(here.object);
      }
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
      if (!matches(here, place, preset) && !matches(next, place, preset)) {
        dropNext();
        yield* place.steps?.(/** @type {any} */ (preset)) ?? [];
        yield () => { if (!matches(next, place, preset)) next = build(place, preset); };
        yield* programs(() => next?.object);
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
      dropNext();
      dropFronts();
      if (here) freeScenery(here.object);
      here = null;
    },
  };
}

/**
 * @file The place behind a level: what stays from level to level, and the holes and porthole of this
 * one. What comes next can be made ahead and is then only hung in.
 */

import { freeScenery } from '../places/index.js';

/** @typedef {import('../../contracts.js').Place} Place */
/** @typedef {import('../../contracts.js').Level} Level */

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
  /** @type {{ level: Level, preset: string, object: any }|null} */
  let nextFront = null;

  const matches = (made, place, preset) => made?.name === place.name && made.preset === preset;

  function build(place, preset) {
    return { name: place.name, preset, object: place.build(preset) };
  }

  function dropNext() {
    if (next) freeScenery(next.object);
    next = null;
  }

  function dropNextFront() {
    if (nextFront) freeScenery(nextFront.object);
    nextFront = null;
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
      if (nextFront?.level === level && nextFront.preset === preset) {
        front = nextFront.object;
        nextFront = null;
      } else front = place.front(level, /** @type {any} */ (preset));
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
        yield () => next && compile(next.object).forEach((step) => step());
      }
      if (level && !(nextFront?.level === level && nextFront.preset === preset)) {
        yield () => {
          dropNextFront();
          nextFront = { level, preset, object: place.front(level, /** @type {any} */ (preset)) };
        };
      }
    },
    dispose() {
      dropFront();
      dropNext();
      dropNextFront();
      if (here) freeScenery(here.object);
      here = null;
    },
  };
}

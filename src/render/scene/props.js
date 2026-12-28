/**
 * @file What the ideas of the level on the board bring: their own things, their changes to the
 * picture and their moments in a turn. Nothing here knows an idea by name.
 */

import { soak } from '../sea/index.js';
import { BOARD_IDEAS } from './ideas/index.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('./picture.js').Picture} Picture */

/**
 * @param {any} root
 * @param {ReturnType<typeof import('pips-engine/world/guard.js').createGuard>} guard
 * @param {readonly import('./ideas/index.js').BoardIdea[]} [all] a test passes its own
 */
export function createProps(root, { safely }, all = BOARD_IDEAS) {
  /** @type {{ idea: import('./ideas/index.js').BoardIdea, prop: import('./ideas/index.js').Prop|null }[]} */
  let here = [];
  /** @type {Level|null} */
  let level = null;
  let busy = false;

  function drop() {
    for (const { idea, prop } of here) {
      if (!prop) continue;
      root.remove(prop.object);
      safely(idea.name, () => prop.dispose());
    }
    here = [];
    busy = false;
  }

  return {
    drop,
    /** Some thing of an idea moves. */
    get busy() { return busy; },
    /** @param {Level} next @param {import('../../contracts.js').QualityPreset} preset */
    load(next, preset) {
      drop();
      level = next;
      for (const idea of all) {
        safely(idea.name, () => {
          if (!idea.uses(next)) return;
          const prop = idea.props?.(next, preset) ?? null;
          if (prop) root.add(soak(prop.object));
          here.push({ idea, prop });
        });
      }
    },
    /** What the ideas of a level can make before it is loaded, in small steps.
     * @param {Level} next @param {import('../../contracts.js').QualityPreset} preset
     * @param {(object: any) => (() => void)[]} compile
     * @yields {() => unknown} */
    *steps(next, preset, compile) {
      for (const idea of all) {
        /** @type {Iterable<() => unknown>} */
        let steps = [];
        safely(idea.name, () => { if (idea.uses(next)) steps = idea.steps?.(preset, compile) ?? []; });
        yield* steps;
      }
    },
    /** Change the figures of the picture.
     * @param {Picture} picture @param {import('../../contracts.js').State} state */
    dress(picture, state) {
      for (const { idea, prop } of here) safely(idea.name, () => idea.dress?.(picture, state, level, prop));
    },
    /** A tap that could not do anything. True: an idea answers it itself.
     * @param {{ star: number } | { piece: number }} what */
    refuse(what) {
      let answered = false;
      for (const { idea, prop } of here) safely(idea.name, () => { answered = prop?.refuse?.(what) === true || answered; });
      return answered;
    },
    /** @param {Picture} picture @param {import('../../contracts.js').State} state @param {number} dt @param {boolean} calm */
    update(picture, state, dt, calm) {
      busy = false;
      for (const { idea, prop } of here) {
        safely(idea.name, () => {
          busy = Boolean(prop?.update?.(picture, state, dt, calm)) || busy;
        });
      }
    },
    /** @param {import('../../contracts.js').Turn} turn @param {import('./ideas/index.js').Story} story */
    turn(turn, story) {
      for (const { idea } of here) safely(idea.name, () => idea.turn?.(turn, story, level));
    },
  };
}

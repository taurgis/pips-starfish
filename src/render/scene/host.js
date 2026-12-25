/**
 * @file Pip beside the board, only through `PipFigure`. He looks at what moves, is in his helmet and
 * floats while the water is round him, shakes himself when it has gone, and takes the moods of what
 * is said.
 */

import { createPip, pipSteps } from '../pip/diver.js';
import { FLOOR, PIP_SPOT } from '../places/anchors.js';
import { soak } from '../sea/index.js';
import { VIEW } from './fit.js';
import { clamp01 } from './motion.js';

/** Left of the wall, clear of the lowest holes: the button for help lies over him. */
export const PIP_AT = Object.freeze(/** @type {[number, number, number]} */ ([-2.5, FLOOR, PIP_SPOT[2]]));
/** His middle above the sand, for the finger and the button. */
export const PIP_MIDDLE = 0.55;
const SIZE = 0.55;
/**
 * Beside a porthole low on the left he sits this much forward, so that whoever gets out passes behind
 * him. He is moved along the line to the camera of a board that just fits, so he looks no different.
 */
const ASIDE = 2;
const EYE = Object.freeze([0, (VIEW.top + VIEW.bottom) / 2, 22]);
/** Seconds after which a mood that would go on for ever is over. */
const ENDS = { cheer: 2.6, talk: 2.6 };
/** Seconds after the water has gone before he shakes it off. */
const SHAKE_AFTER = 0.55;

export function createHost() {
  /** @type {import('../../contracts.js').PipFigure|null} */
  let pip = null;
  let quality = 'balanced';
  let calm = false;
  let under = 1;
  let mood = null;
  let left = 0;
  let shake = 0;
  let looking = '';
  /** @type {any} */
  let parent = null;
  /** How far forward he sits on this level. */
  let forward = 0;

  function place() {
    if (!pip) return;
    const k = 1 - forward / (EYE[2] - PIP_AT[2]);
    pip.group.position.set(EYE[0] + (PIP_AT[0] - EYE[0]) * k, EYE[1] + (PIP_AT[1] - EYE[1]) * k, PIP_AT[2] + forward);
    pip.group.scale.setScalar(SIZE * k);
  }

  function make() {
    if (pip || !parent) return;
    pip = createPip({ preset: /** @type {any} */ (quality) });
    place();
    soak(pip.group);
    pip.setCalm(calm);
    pip.wet?.(under);
    pip.update(0);
    looking = '';
    parent.add(pip.group);
  }

  function drop() {
    if (!pip) return;
    pip.group.removeFromParent();
    pip.dispose();
    pip = null;
  }

  return {
    attach(root) { parent = root; },
    /** A new level: out of the way of its porthole. @param {[number, number, number]} window */
    stand([x, y]) {
      forward = x < -1 && y < -1.2 ? ASIDE : 0;
      place();
    },
    /** Pip in steps, so that no picture waits for the whole of him.
     * @param {string} preset @returns {(() => void)[]} */
    steps(preset) {
      if (pip && quality === preset) return [];
      quality = preset;
      return [...pipSteps(/** @type {any} */ (preset)), () => { drop(); make(); }];
    },
    /** He is there, at this quality. */
    ready(preset) {
      if (preset !== quality) drop();
      quality = preset;
      make();
    },
    get busy() { return Boolean(pip?.busy); },
    get object() { return pip?.group ?? null; },
    /** @param {import('../../contracts.js').PipMood|null} next */
    mood(next) {
      mood = next;
      left = next ? ENDS[next] ?? 0 : 0;
      pip?.setPose(next);
    },
    /** @param {[number, number]|null} at what he watches */
    look(at) {
      const key = at ? `${at[0].toFixed(1)},${at[1].toFixed(1)}` : '';
      if (key === looking || !pip) return;
      looking = key;
      pip.look?.(at ? [at[0], at[1], 0.4] : null);
    },
    /** @param {number} sea the height of the water */
    water(sea) {
      const next = clamp01((sea - (FLOOR + 0.2)) / 1.2);
      if (next === under) return;
      if (under >= 0.5 && next < 0.5 && !calm) shake = SHAKE_AFTER;
      else if (next >= 0.5) shake = 0;
      under = next;
      pip?.wet?.(under);
    },
    setCalm(next) {
      calm = next;
      if (calm) shake = 0;
      pip?.setCalm(next);
    },
    /** @param {number} dt */
    update(dt) {
      if (shake > 0) {
        shake -= dt;
        if (shake <= 0 && mood !== 'cheer') this.mood('shake');
      }
      if (left > 0) {
        left -= dt;
        if (left <= 0) this.mood(null);
      }
      pip?.update(dt);
    },
    dispose: drop,
  };
}

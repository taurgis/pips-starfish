/** A board without a screen: the engine is stood in for, everything else is the real thing. */
import { PerspectiveCamera, Scene } from 'three';
import { createBoard } from '../../../src/render/scene/BoardScene.js';
import { placeFor } from '../../../src/render/places/index.js';
import { createSession } from '../../../src/core/session.js';

/** @typedef {import('../../../src/contracts.js').Level} Level */

export const PHONE = { width: 375, height: 667 };
const STEP = 1 / 60;

export function fakeEngine(preset = 'high', size = PHONE) {
  const engine = {
    canvas: { getBoundingClientRect: () => ({ left: 0, top: 0, width: engine.width, height: engine.height }) },
    scene: new Scene(),
    camera: new PerspectiveCamera(22, size.width / size.height, 1, 200),
    preset,
    width: size.width,
    height: size.height,
    resize() {},
    setQuality(next) { engine.preset = next; },
    nextLevel() {},
  };
  return engine;
}

/** @param {Level} level */
export function open(level, { preset = 'high', calm = false, size = PHONE } = {}) {
  const engine = fakeEngine(preset, size);
  const board = createBoard(/** @type {any} */ (engine));
  board.setCalm(calm);
  const session = createSession(level);
  board.load(level, session.state, placeFor(level.place));
  return { engine, board, session, level };
}

/** Frames until the board rests, or `seconds` have gone by. */
export function run(board, seconds = 8) {
  for (let t = 0; t < seconds; t += STEP) {
    board.update(STEP);
    if (!board.lively) break;
  }
}

export function frames(board, count) {
  for (let i = 0; i < count; i += 1) board.update(STEP);
}

/** A repeatable random number, 0 to 1. */
export function random(seed) {
  let at = seed;
  return () => {
    at = (at * 48_271) % 2_147_483_647;
    return at / 2_147_483_647;
  };
}

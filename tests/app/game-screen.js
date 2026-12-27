/**
 * The game screen with the real rules and levels, and a board, play screen,
 * sound and reader that only write down what they were asked.
 */
import { createGame } from '../../src/app/game.js';
import { LEVELS } from '../../src/levels/index.js';

/** Lets the promises of the pictures resolve. */
export const settled = () => new Promise((resolve) => { setImmediate(resolve); });

/** An object that records every call; `answers` gives what a call returns, `values` what it is. */
function recorder(calls, name, answers = {}, values = {}) {
  return new Proxy({}, {
    get: (_target, method) => (method in values ? values[method] : (...args) => {
      calls.push([`${name}.${String(method)}`, ...args]);
      return answers[method]?.(...args);
    }),
  });
}

/**
 * The board here is a row: a target is `at(x)` when x is its number, so that a
 * test taps holes by number. Its pictures end only when the test says so.
 */
export function setUp({ solved = [], halfway = undefined, calm = false } = {}) {
  const calls = [];
  let target = null;
  let finishPlay = () => {};
  let finishFree = () => {};
  const board = recorder(calls, 'board', {
    at: () => target,
    carry: () => (target && 'hole' in target ? target.hole : null),
    play: () => new Promise((resolve) => { finishPlay = () => resolve(undefined); }),
    finish: () => finishPlay(),
    free: () => new Promise((resolve) => { finishFree = () => resolve(undefined); }),
    skip: () => finishFree(),
    screenOf: (what) => (what === 'pip' ? { x: 1, y: 2 } : { x: 90, y: 2 }),
    arrive: () => Promise.resolve(),
    rest: () => Promise.resolve(),
  }, { calm, hurrying: false });
  let callbacks;
  const ui = recorder(calls, 'ui', { covers: () => null });
  const done = [...solved];
  const game = createGame({
    root: /** @type {any} */ ({}),
    board: /** @type {any} */ (board),
    audio: /** @type {any} */ (recorder(calls, 'audio')),
    reader: /** @type {any} */ (recorder(calls, 'reader')),
    levels: LEVELS,
    placeFor: (name) => /** @type {any} */ ({ name }),
    onSolved(levelId) {
      const isNew = !done.includes(levelId);
      if (isNew) done.push(levelId);
      calls.push(['onSolved', levelId]);
      return { isNew, earned: null };
    },
    solved: () => done,
    restNow: () => null,
    onMoreTime: () => {},
    leftHanded: () => false,
    known: () => 0,
    onKnown: () => {},
    onHome: () => calls.push(['onHome']),
    onMap: () => calls.push(['onMap']),
    createUi: (_root, given) => {
      callbacks = given;
      return /** @type {any} */ (ui);
    },
    insets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
    prepareAhead: () => {},
    halfway,
  });

  const of = (name) => calls.filter(([what]) => what === name).map(([, ...args]) => args);
  const tap = (what, moved = false) => {
    target = what;
    game.down(0, 0);
    game.up(0, 0, moved);
  };
  /** The picture of a turn comes to rest. */
  const rest = async () => {
    finishPlay();
    await settled();
    game.update(0.02);
  };
  return {
    game, calls, of, tap, rest,
    callbacks: () => callbacks,
    point: (what) => { target = what; },
    free: async () => {
      finishFree();
      await settled();
    },
    /** The animal is out and the party is over: the card is up. */
    card: async () => {
      finishFree();
      await settled();
      game.update(1);
    },
    sounds: () => of('audio.sfx').map(([name]) => name),
    state: () => of('ui.sync').at(-1)[0],
  };
}

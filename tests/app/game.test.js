/**
 * The game screen with the real rules and levels, and a board, play screen,
 * sound and reader that only write down what they were asked.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../../src/app/game.js';
import { LEVELS } from '../../src/levels/index.js';
import { coveredBy, start } from '../../src/core/rules.js';

/** Lets the promises of the pictures resolve. */
const settled = () => new Promise((resolve) => { setImmediate(resolve); });

/** An object that records every call; `answers` gives what a call returns. */
function recorder(calls, name, answers = {}) {
  return new Proxy({}, {
    get: (_target, method) => (...args) => {
      calls.push([`${name}.${String(method)}`, ...args]);
      return answers[method]?.(...args);
    },
  });
}

/**
 * The board here is a row: a target is `at(x)` when x is its number, so that a
 * test taps holes by number. Its pictures end only when the test says so.
 */
function setUp({ solved = [] } = {}) {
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
  });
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
    sounds: () => of('audio.sfx').map(([name]) => name),
    state: () => of('ui.sync').at(-1)[0],
  };
}

/** The two moves that solve level 1. */
const [ONE, TWO] = /** @type {{ from: number, to: number }[]} */ (LEVELS[0].plan);

async function solveFirst(t) {
  t.tap({ star: ONE.from });
  t.tap({ hole: ONE.to });
  await t.rest();
  t.tap({ star: TWO.from });
  t.tap({ hole: TWO.to });
  await t.rest();
}

test('a level is solved by tapping: lift, play, and the animal gets out', async () => {
  const t = setUp();
  t.game.start(1);
  await solveFirst(t);
  assert.deepEqual(t.of('board.lift').map(([hole]) => hole), [0, 1]);
  assert.equal(t.of('board.play').length, 2);
  assert.deepEqual(t.of('onSolved'), [[1]], 'stored as soon as the last picture rests');
  assert.equal(t.game.busy, true);
  assert.deepEqual(t.of('ui.solved'), []);
  await t.free();
  assert.equal(t.of('ui.solved')[0][0].isNew, true);
  assert.equal(t.game.busy, false);
  assert.equal(t.game.running, false);
  assert.ok(t.sounds().includes('solved'));
});

test('a finger that lands while a turn still moves is answered at once', async () => {
  const t = setUp();
  t.game.start(1);
  t.tap({ star: 0 });
  t.tap({ hole: 2 });
  assert.equal(t.game.busy, true);
  t.tap({ star: 1 });
  assert.equal(t.of('board.finish').length, 1);
  assert.equal(t.of('ui.turned').length, 1, 'what the turn brought is said at once');
  assert.equal(t.of('board.lift').length, 2);
  await settled();
  assert.equal(t.of('ui.turned').length, 1, 'and only once');
});

test('a tap on the starfish that is up puts her back; a cancelled finger too', () => {
  const t = setUp();
  t.game.start(1);
  t.tap({ star: 0 });
  assert.equal(t.state().lifted, true);
  t.tap({ star: 0 });
  assert.equal(t.state().lifted, false);
  t.point({ star: 1 });
  t.game.down(0, 0);
  t.game.cancelFinger();
  assert.equal(t.state().lifted, false);
  assert.equal(t.of('board.play').length, 0);
});

test('dragging over an open hole plays the move, elsewhere she goes back', async () => {
  const t = setUp();
  t.game.start(1);
  t.point({ star: 0 });
  t.game.down(0, 0);
  t.point(null);
  t.game.move(50, 50);
  t.game.up(50, 50, true);
  assert.equal(t.of('board.play').length, 0);
  assert.equal(t.state().lifted, false);
  t.point({ star: 0 });
  t.game.down(0, 0);
  t.point({ hole: 2 });
  t.game.move(80, 80);
  t.game.up(80, 80, true);
  assert.equal(t.of('board.play').length, 1);
});

test('a tap on the moon in the sky does what the moon button does', () => {
  const t = setUp();
  t.game.start(4);
  t.tap('moon');
  assert.deepEqual(t.of('board.play').map((call) => call[0].move), [{ moon: true }]);
});

test('a finger on nothing, or on a hole with nobody up, says it took nothing', () => {
  const t = setUp();
  t.game.start(1);
  t.point(null);
  assert.equal(t.game.down(0, 0), false);
  t.point({ hole: 2 });
  assert.equal(t.game.down(0, 0), false);
  t.point({ star: 0 });
  assert.equal(t.game.down(0, 0), true);
  t.game.up(0, 0, false);
  t.point({ hole: 2 });
  assert.equal(t.game.down(0, 0), true);
});

test('a closed hole shakes what lies over it', () => {
  const t = setUp();
  t.game.start(3);
  t.tap({ star: 0 });
  // hole 1 of level 3 has a starfish; its open holes are counted by the rules
  const covered = LEVELS[2].holes.findIndex((_, hole) => !LEVELS[2].stars.includes(hole) && hole !== 4);
  if (covered >= 0) {
    t.tap({ hole: covered });
    const [why, what] = t.of('ui.refused').at(-1);
    assert.equal(why, 'covered');
    assert.ok('piece' in what, 'and which piece lies over it');
  }
  assert.equal(t.of('board.play').length, 0);
});

test('a tap on the hole the crab sits in is answered with a sound, and no words', () => {
  const t = setUp();
  // one in which nothing but the crab shuts her hole
  const level = LEVELS.find((one) => one.crab !== undefined && coveredBy(one, start(one), one.crab) === null);
  t.game.start(level.id);
  const [first] = level.plan;
  t.tap({ star: 'from' in first ? first.from : -1 });
  const sounds = t.of('audio.sfx').length;
  t.tap({ hole: /** @type {number} */ (level.crab) });
  assert.deepEqual(t.of('audio.sfx').slice(sounds).map(([name]) => name), ['no']);
  assert.equal(t.of('ui.refused').length, 0);
  assert.equal(t.of('board.play').length, 0);
});

test('Step back, Again and the moon', async () => {
  const t = setUp({ solved: [1, 2, 3] });
  t.game.start(4);
  assert.deepEqual([t.state().moon, t.state().canUndo], ['flood', false]);
  t.game.moon();
  await t.rest();
  assert.deepEqual([t.state().moon, t.state().canUndo], ['ebb', true]);
  t.callbacks().onUndo();
  assert.equal(t.state().moon, 'flood');
  assert.equal(t.of('board.show').length, 1);
  const names = t.calls.map(([name, what]) => (name === 'audio.sfx' ? `sfx ${what}` : name));
  assert.ok(names.lastIndexOf('sfx undo') < names.lastIndexOf('board.show'), 'the sound comes before the sea moves back');
  t.callbacks().onRestart();
  assert.equal(t.of('board.show').length, 1, 'nothing to start again');
});

test('a level without a moon has none', () => {
  const t = setUp();
  t.game.start(1);
  assert.equal(t.state().moon, null);
  t.game.moon();
  assert.equal(t.of('board.play').length, 0);
});

test('help comes in three steps, and the third is played', async () => {
  const t = setUp();
  t.game.start(1);
  const { onHelp } = t.callbacks();
  assert.deepEqual([onHelp().step, onHelp().step], [1, 2]);
  assert.equal(t.of('board.play').length, 0);
  assert.equal(onHelp().step, 3);
  assert.equal(t.of('board.play').length, 1);
});

test('it says once that the level cannot be won any more, and takes it back', async () => {
  const t = setUp();
  t.game.start(2);
  // Look for a move after which nothing wins.
  const { createSession } = await import('../../src/core/session.js');
  const session = createSession(LEVELS[1]);
  while (!session.think(100));
  let bad = null;
  for (const from of LEVELS[1].stars) {
    for (const to of session.open) {
      if (!bad && session.play({ from, to })) {
        while (!session.think(100));
        if (session.hopeless) bad = { from, to };
        session.undo();
      }
    }
  }
  if (!bad) return;
  t.tap({ star: bad.from });
  t.tap({ hole: bad.to });
  await t.rest();
  for (let n = 0; n < 200; n++) t.game.update(0.02);
  assert.deepEqual(t.of('ui.hopeless'), [[true, null]]);
  assert.equal(t.sounds().filter((name) => name === 'stuck').length, 1);
  assert.equal(t.of('board.sag').length, 1, 'the piece that will not leave sags, told once');
  assert.ok(t.of('board.sag')[0][0].length > 0);
  t.callbacks().onUndo();
  t.game.update(0.02);
  assert.deepEqual(t.of('ui.hopeless').at(-1), [false, null]);
  assert.equal(t.of('board.sag').length, 1);
});

test('a level that is left goes on where it was, until progress is reset', async () => {
  const t = setUp();
  t.game.start(1);
  t.tap({ star: 0 });
  t.tap({ hole: 2 });
  t.game.close();
  t.game.start(1);
  assert.deepEqual(t.of('ui.start').at(-1).slice(1), [true, true]);
  assert.equal(t.state().canUndo, true);
  t.game.close();
  t.game.forget();
  t.game.start(1);
  assert.equal(t.state().canUndo, false);
});

test('a winning move is never lost, also when the child leaves at once', async () => {
  const t = setUp();
  t.game.start(1);
  t.tap({ star: ONE.from });
  t.tap({ hole: ONE.to });
  await t.rest();
  t.tap({ star: TWO.from });
  t.tap({ hole: TWO.to });
  t.game.close();
  assert.deepEqual(t.of('onSolved'), [[1]]);
  await settled();
  assert.deepEqual(t.of('ui.solved'), [], 'no card on a screen that is gone');
});

test('a tap on Pip ends the animal’s way out', async () => {
  const t = setUp();
  t.game.start(1);
  await solveFirst(t);
  t.game.update(1);
  assert.equal(t.callbacks().skip(), true);
  await settled();
  assert.equal(t.of('ui.solved').length, 1);
  assert.equal(t.callbacks().skip(), false);
});

test('a child who goes on tapping does not miss the animal: the first moment does not end it', async () => {
  const t = setUp();
  t.game.start(1);
  await solveFirst(t);
  t.game.update(0.5);
  t.tap({ hole: 0 });
  assert.equal(t.callbacks().skip(), true, 'and Pip offers nothing for it');
  assert.deepEqual(t.of('board.skip').length, 1, 'only the one at the start of the level');
  await settled();
  assert.deepEqual(t.of('ui.solved'), []);
  t.game.update(0.5);
  t.tap({ hole: 0 });
  await settled();
  assert.equal(t.of('ui.solved').length, 1);
});

test('a finger on Pip’s button that lies nearer to the board than to him is a tap on the board', async () => {
  const t = setUp();
  t.game.start(1);
  const aim = t.callbacks().boardTap;
  t.point({ star: 0 });
  assert.equal(aim(40, 2), false, 'nearer to Pip');
  assert.deepEqual(t.of('board.lift'), []);
  assert.equal(aim(70, 2), true);
  assert.equal(t.of('board.lift').length, 1);
  t.point('pip');
  assert.equal(aim(70, 2), false);
  t.point(null);
  assert.equal(aim(70, 2), false);
});

test('a shaky finger that never left her hole lifts her; one that did puts her back', () => {
  const t = setUp();
  t.game.start(1);
  const shake = (x, far) => {
    t.point({ star: 0 });
    t.game.down(90, 2);
    if (far !== undefined) t.game.move(far, 2);
    t.game.up(x, 2, true);
  };
  shake(110);
  assert.equal(t.state().lifted, true);
  shake(110);
  assert.equal(t.state().lifted, false, 'she was up: the same as a tap on her');
  shake(90, 200);
  assert.equal(t.state().lifted, false, 'away and back again is a drag that was let go');
  shake(200);
  assert.equal(t.state().lifted, false);
});

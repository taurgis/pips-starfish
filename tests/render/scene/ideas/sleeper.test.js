/** The sleeper on a board without a screen: her z's, her snore and her waking. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { EXAMPLES } from '../../../../docs/reference/rules/levels.mjs';
import { sleeper } from '../../../../src/render/scene/ideas/sleeper.js';
import { frames, open, run } from '../stage.mjs';
import { withinBudget } from './budget.mjs';

const LEVELS = EXAMPLES.filter((level) => level.asleep);
const SIDEWAYS = { width: 667, height: 375 };

const zees = (engine) => engine.scene.getObjectByName('zees');
const count = (engine) => (zees(engine).visible ? zees(engine).count : 0);
const asleep = (board) => /** @type {any} */ (board).picture.stars.filter((star) => star.asleep).length;

/** Frame after frame: the number of letters, and how far the woken starfish stretched. */
function watch(board, engine, hole, level, seconds = 4) {
  const seen = { most: 0, lift: 0 };
  for (let i = 0; i < seconds * 60; i += 1) {
    board.update(1 / 60);
    seen.most = Math.max(seen.most, count(engine));
    const at = /** @type {any} */ (board).picture.stars.find((star) => star.x === level.holes[hole][0] && star.y === level.holes[hole][1]);
    if (at && !at.asleep) seen.lift = Math.max(seen.lift, at.lift);
  }
  return seen;
}

for (const [name, size] of [['upright', undefined], ['on its side', SIDEWAYS]]) {
  test(`the examples play through, ${name}: letters while she sleeps, none once she wakes`, () => {
    for (const level of LEVELS) {
      const { board, session, engine } = open(level, size ? { size } : {});
      frames(board, 30);
      assert.equal(asleep(board), level.asleep.length, level.example);
      assert.ok(count(engine) > 0, `${level.example}: her letters`);
      let woke = 0;
      for (const move of level.plan) {
        const turn = session.play(move);
        board.play(turn);
        if (turn.woken.length) {
          woke += 1;
          const seen = watch(board, engine, turn.woken[0], level);
          assert.ok(seen.lift > 0.5, `${level.example}: she stretches, ${seen.lift}`);
        }
        run(board);
        assert.equal(asleep(board), session.state.asleep.length, level.example);
      }
      assert.equal(woke, 1, `${level.example}: the plan wakes her`);
      frames(board, 60);
      assert.equal(count(engine), 0, `${level.example}: no letters left`);
      board.dispose();
    }
  });
}

test('a step back puts her to sleep again, and a move cut short wakes her all the same', () => {
  const [level] = LEVELS;
  const { board, session, engine } = open(level);
  for (const move of level.plan) {
    board.play(session.play(move));
    // A finger that does not wait.
    board.finish();
    frames(board, 2);
    if (!session.state.asleep.length) break;
  }
  assert.equal(asleep(board), 0);
  frames(board, 90);
  assert.equal(count(engine), 0);
  session.undo();
  board.show(session.state);
  frames(board, 90);
  assert.equal(asleep(board), 1);
  assert.ok(count(engine) > 0);
  board.dispose();
});

test('a tap on her swells the letters to a snore', () => {
  const [level] = LEVELS;
  const { board, engine } = open(level);
  const hole = level.stars[level.asleep[0]];
  const size = () => {
    let most = 0;
    for (let i = 0; i < 30; i += 1) {
      board.update(1 / 60);
      const mesh = zees(engine);
      const array = mesh.instanceMatrix.array;
      for (let n = 0; n < mesh.count; n += 1) most = Math.max(most, Math.hypot(array[n * 16], array[n * 16 + 1]));
    }
    return most;
  };
  const before = size();
  board.refuse({ star: hole });
  assert.ok(board.lively);
  assert.ok(size() > before * 1.3);
  board.dispose();
});

test('in calm motion two letters stand still, and she neither hops nor throws them', () => {
  const [level] = LEVELS;
  const { board, session, engine } = open(level, { calm: true });
  frames(board, 30);
  const places = () => [...zees(engine).instanceMatrix.array.slice(0, 32)];
  assert.equal(count(engine), 2);
  const then = places();
  frames(board, 45);
  assert.deepEqual(places(), then);
  for (const move of level.plan) {
    const turn = session.play(move);
    board.play(turn);
    if (turn.woken.length) {
      const seen = watch(board, engine, turn.woken[0], level, 2);
      assert.equal(seen.lift, 0);
    }
    run(board);
  }
  assert.equal(count(engine), 0);
  board.dispose();
});

test('it can be made before the level is there', () => {
  const compiled = [];
  // One at a time, as the game does it: a step may need what the one before it made.
  for (const step of sleeper.steps('balanced', (object) => [() => compiled.push(object.name)])) step();
  assert.deepEqual(compiled, ['zees']);
});

test('the fullest draft with a sleeper stays within budget', (t) => {
  withinBudget((level) => !!level.asleep?.length, (name) => name === 'zees', (text) => t.diagnostic(text));
});

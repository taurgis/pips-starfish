/** The bubble on a board without a screen: where it sits, the finger on it, popping and stepping back. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { EXAMPLES } from '../../../../docs/reference/rules/levels.mjs';
import { where } from '../../../../src/core/shape.js';
import { bubble } from '../../../../src/render/scene/ideas/bubble.js';
import { frames, open, run } from '../stage.mjs';
import { withinBudget } from './budget.mjs';

const LEVELS = EXAMPLES.filter((level) => level.pieces.some((piece) => piece.air));
const SIDEWAYS = { width: 667, height: 375 };

const mesh = (engine) => engine.scene.getObjectByName('bubbles of iron');
const count = (engine) => (mesh(engine).visible ? mesh(engine).count : 0);
const iron = (level) => level.pieces.findIndex((piece) => piece.air);

for (const [name, size] of [['upright', undefined], ['on its side', SIDEWAYS]]) {
  test(`the examples play through, ${name}: the bubble is there until it is popped`, () => {
    for (const level of LEVELS) {
      const { board, session, engine } = open(level, size ? { size } : {});
      frames(board, 30);
      assert.equal(count(engine), 1, level.example);
      let popped = 0;
      for (const move of level.plan) {
        const turn = session.play(move);
        board.play(turn);
        frames(board, 1);
        if ('pop' in move) {
          popped += 1;
          assert.equal(count(engine), 0, 'gone at once');
        }
        run(board);
        const left = session.state.air.filter((air, i) => air && session.state.pieces[i]).length;
        assert.equal(count(engine), left, level.example);
      }
      assert.equal(popped, 1, `${level.example}: the plan pops it`);
      board.dispose();
    }
  });
}

test('the finger finds it where it is drawn, and it is clear of every starfish', () => {
  const [level] = LEVELS;
  const { board, engine, session } = open(level);
  frames(board, 30);
  const at = /** @type {any} */ (board).picture.bubbles[iron(level)];
  assert.ok(at, 'it has a place on the picture');
  for (const hole of session.state.stars) {
    assert.ok(Math.hypot(at[0] - level.holes[hole][0], at[1] - level.holes[hole][1]) > 0.6, 'away from the starfish');
  }
  const screen = board.screenOf({ bubble: iron(level) });
  assert.deepEqual(board.at(screen.x, screen.y), { bubble: iron(level) });
  assert.equal(count(engine), 1);
  board.dispose();
});

test('it stays on its piece while the piece swings', () => {
  const [level] = LEVELS;
  const { board, session } = open(level);
  frames(board, 30);
  const i = iron(level);
  const off = () => {
    const shown = /** @type {any} */ (board).picture.pieces[i];
    const at = /** @type {any} */ (board).picture.bubbles[i];
    if (!shown.there || !at) return 0;
    const holes = level.pieces[i].holes.map((hole) => where(level.pieces[i], shown.pose, hole));
    const [a, b] = [holes[0], holes[holes.length - 1]];
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const t = Math.max(0, Math.min(1, ((at[0] - a[0]) * dx + (at[1] - a[1]) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(at[0] - a[0] - t * dx, at[1] - a[1] - t * dy);
  };
  for (const move of level.plan) {
    board.play(session.play(move));
    for (let frame = 0; frame < 120; frame += 1) {
      board.update(1 / 60);
      assert.ok(off() < 0.15, `${off()}`);
    }
    run(board);
  }
  board.dispose();
});

test('a step back blows it up again', () => {
  const [level] = LEVELS;
  const { board, session, engine } = open(level);
  for (const move of level.plan) {
    board.play(session.play(move));
    run(board);
    if ('pop' in move) break;
  }
  assert.equal(count(engine), 0);
  session.undo();
  board.show(session.state);
  run(board);
  assert.equal(count(engine), 1);
  board.dispose();
});

test('in calm motion it keeps still', () => {
  const [level] = LEVELS;
  const { board, engine } = open(level, { calm: true });
  frames(board, 30);
  const places = () => [...mesh(engine).instanceMatrix.array.slice(0, 16)];
  const then = places();
  frames(board, 60);
  assert.deepEqual(places(), then);
  board.dispose();
});

test('it can be made before the level is there', () => {
  const compiled = [];
  for (const step of bubble.steps('balanced', (object) => [() => compiled.push(object.name)])) step();
  assert.deepEqual(compiled, ['bubbles of iron']);
});

test('the fullest draft with a bubble stays within budget', (t) => {
  withinBudget((level) => level.pieces.some((piece) => piece.air), (name) => name === 'bubbles of iron', (text) => t.diagnostic(text));
});

/** The hermit crab on a board without a screen: where she is, when she walks and what it costs. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { placeFor } from '../../../../src/render/places/index.js';
import { crab } from '../../../../src/render/scene/ideas/crab.js';
import { frames, open, run } from '../stage.mjs';
import { withinBudget } from './budget.mjs';

/** Two boards from the level tools, with their shortest ways. */
const LEVELS = [
  {
    id: 91, place: 'grotto', role: 'show', dots: 1, holes: [[0, 2.5], [0, 1.5], [-1, -0.5], [-2, -0.5], [-1, 2.5], [-1, -1.5]],
    stars: [0, 1, 2, 3], pieces: [{ kind: 'iron', holes: [[0, 2.5], [0, 1.5]] }, { kind: 'wood', holes: [[-1, -0.5], [-2, -0.5]] }],
    crab: 5, window: [0.5, 0, 1], animal: 'lobster', plan: [{ from: 1, to: 4 }, { from: 0, to: 5 }, { from: 2, to: 1 }, { from: 3, to: 0 }],
  },
  {
    id: 96, place: 'grotto', role: 'twist', dots: 2, holes: [[1, 0.5], [1, -1.5], [-1, 0.5], [-1, 1.5], [2, -1.5], [-1, -0.5], [1, -2.5]],
    stars: [0, 1, 2, 3, 4], crab: 6, window: [-0.5, -2, 1], animal: 'lobster',
    pieces: [
      { kind: 'wood', holes: [[1, 0.5], [1, -0.5], [1, -1.5]] }, { kind: 'wood', holes: [[-1, 0.5], [-1, 1.5]] },
      { kind: 'iron', holes: [[1, -1.5], [2, -1.5]] },
    ],
    plan: [{ from: 2, to: 5 }, { from: 3, to: 6 }, { from: 4, to: 2 }, { from: 0, to: 3 }, { from: 1, to: 4 }],
  },
];
const SIDEWAYS = { width: 667, height: 375 };

const hermit = (engine) => engine.scene.getObjectByName('crab').position;
const inHole = (engine, level, hole) => Math.hypot(hermit(engine).x - level.holes[hole][0], hermit(engine).y - level.holes[hole][1]) < 1e-6;

for (const [name, size] of [['upright', undefined], ['on its side', SIDEWAYS]]) {
  test(`two boards play through, ${name}: she is always where the rules have her`, () => {
    for (const level of LEVELS) {
      const { board, session, engine } = open(level, size ? { size } : {});
      frames(board, 30);
      assert.ok(inHole(engine, level, level.crab));
      for (const move of level.plan) {
        board.play(session.play(move));
        run(board);
        assert.ok(inHole(engine, level, session.state.more.crab), `level ${level.id}, ${JSON.stringify(move)}`);
      }
      assert.ok(session.solved);
      board.dispose();
    }
  });
}

test('she waits for the starfish to land, then walks, and is heard once', () => {
  const [level] = LEVELS;
  const { board, session, engine } = open(level);
  frames(board, 30);
  const heard = [];
  board.play(session.play(level.plan[0]), (cue) => heard.push(cue));
  frames(board, 6);
  assert.ok(inHole(engine, level, level.crab), 'not yet: the starfish is on her way');
  assert.ok(board.lively);
  const way = [];
  for (let i = 0; i < 300; i += 1) {
    board.update(1 / 60);
    way.push([hermit(engine).x, hermit(engine).y]);
  }
  const between = way.filter(([x, y]) => Math.hypot(x - level.holes[5][0], y - level.holes[5][1]) > 0.2
    && Math.hypot(x - level.holes[1][0], y - level.holes[1][1]) > 0.2);
  assert.ok(between.length > 10, 'she walks, she does not jump');
  assert.ok(inHole(engine, level, 1));
  assert.equal(heard.filter((cue) => cue === 'crab').length, 1);
  board.dispose();
});

test('a finger that does not wait, and a step back, leave her in the right hole', () => {
  const [level] = LEVELS;
  const { board, session, engine } = open(level);
  for (const move of level.plan.slice(0, 2)) {
    board.play(session.play(move));
    board.finish();
    frames(board, 2);
  }
  run(board);
  assert.ok(inHole(engine, level, session.state.more.crab));
  session.undo();
  board.show(session.state);
  run(board);
  assert.ok(inHole(engine, level, session.state.more.crab));
  board.dispose();
});

test('a level that is taken up again finds her at once', () => {
  const [level] = LEVELS;
  const first = open(level);
  first.session.play(level.plan[0]);
  const again = open(level);
  again.board.load(level, first.session.state, placeFor(level.place));
  frames(again.board, 1);
  assert.ok(inHole(again.engine, level, first.session.state.more.crab));
});

test('in calm motion she goes a short even way and then keeps still', () => {
  const [level] = LEVELS;
  const { board, session, engine } = open(level, { calm: true });
  frames(board, 30);
  board.play(session.play(level.plan[0]));
  run(board, 1);
  assert.ok(inHole(engine, level, 1));
  const bones = () => engine.scene.getObjectByName('crab').children[0].skeleton.bones.map((bone) => bone.quaternion.toArray().join());
  const then = bones();
  frames(board, 120);
  assert.deepEqual(bones(), then);
  board.dispose();
});

test('sitting, she is never a statue', () => {
  const [level] = LEVELS;
  const { board, engine } = open(level);
  const feeler = () => engine.scene.getObjectByName('crab').children[0].skeleton.bones[5].rotation.z;
  frames(board, 5);
  const then = feeler();
  frames(board, 20);
  assert.notEqual(feeler(), then);
  board.dispose();
});

test('it can be made before the level is there', () => {
  const compiled = [];
  for (const step of crab.steps('balanced', (object) => [() => compiled.push(object.name)])) step();
  assert.deepEqual(compiled, ['crab']);
});

test('the fullest draft with a hermit crab stays within budget', (t) => {
  withinBudget((level) => level.crab !== undefined, (name) => name === 'crab', (text) => t.diagnostic(text));
});

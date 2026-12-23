/** The current on a board without a screen: its streaks and weed, the tugging plank and the drifting off. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { Matrix4, Vector3 } from 'three';
import { EXAMPLES } from '../../../../docs/reference/rules/levels.mjs';
import { current, lanes } from '../../../../src/render/scene/ideas/current.js';
import { frames, open, run } from '../stage.mjs';
import { withinBudget } from './budget.mjs';

const LEVEL = EXAMPLES.find((level) => level.current);
const SIDEWAYS = { width: 667, height: 375 };

const named = (engine, name) => engine.scene.getObjectByName(name);
const matrices = (mesh) => Array.from({ length: mesh.count }, (_, i) => {
  const matrix = new Matrix4();
  mesh.getMatrixAt(i, matrix);
  return matrix;
});
const places = (engine) => matrices(named(engine, 'current streaks')).map((m) => new Vector3().setFromMatrixPosition(m));
/** 1 to the right, -1 to the left, from the way the arrow heads point. */
const ways = (engine) => matrices(named(engine, 'current streaks')).map((m) => Math.sign(m.elements[0]));

for (const [name, size] of [['upright', undefined], ['on its side', SIDEWAYS]]) {
  test(`the example plays through, ${name}: streaks that run with the water, and wood that drifts off`, () => {
    const { board, session, engine } = open(LEVEL, size ? { size } : {});
    const way = LEVEL.current === 'right' ? 1 : -1;
    frames(board, 30);
    assert.ok(places(engine).length > 3);
    assert.ok(ways(engine).every((one) => one === way), 'all heads point the way of the water');
    const before = places(engine);
    frames(board, 6);
    const moved = places(engine).map((at, i) => at.x - before[i].x).filter((by) => Math.abs(by) < 1);
    assert.ok(moved.length && moved.every((by) => by * way > 0), 'and they run that way');
    const heard = [];
    for (const move of LEVEL.plan) {
      const turn = session.play(move);
      board.play(turn, (cue) => heard.push(cue));
      run(board);
    }
    assert.equal(heard.filter((cue) => cue === 'drift').length, 1, 'the plank that drifts off is heard');
    board.dispose();
  });
}

test('a loose plank that the water holds sideways tugs at its starfish', () => {
  const level = {
    id: 1, place: 'kelp', current: 'right', holes: [[-1, 1], [1, -1]], stars: [0],
    pieces: [{ kind: 'wood', holes: [[-1, 1], [0, 1]] }], window: [1, 1.5, 0.6], animal: 'otter',
  };
  const { board, session } = open(/** @type {any} */ (level));
  const angle = session.state.pieces[0][0];
  let most = 0;
  for (let i = 0; i < 180; i += 1) {
    board.update(1 / 60);
    most = Math.max(most, Math.abs(/** @type {any} */ (board).picture.pieces[0].pose[0] - angle));
  }
  assert.ok(most > 0.005 && most < 0.025, `${most}`);
  board.dispose();
});

test('without water there are no streaks', () => {
  const { board, engine } = open({ ...LEVEL, moon: true, sea: 'ebb' });
  frames(board, 30);
  assert.equal(named(engine, 'current streaks').visible, false);
  assert.ok(named(engine, 'current weed').count > 0, 'the weed still lies there');
  board.dispose();
});

test('in calm motion everything stands still', () => {
  const { board, engine } = open(LEVEL, { calm: true });
  frames(board, 30);
  const weed = () => [...named(engine, 'current weed').instanceMatrix.array];
  const then = [places(engine), weed()];
  frames(board, 45);
  assert.deepEqual([places(engine), weed()], then);
  board.dispose();
});

test('no streak passes across a hole', () => {
  const found = lanes(LEVEL);
  assert.ok(found.length >= 3);
  for (const height of found) assert.ok(LEVEL.holes.every(([, y]) => Math.abs(y - height) >= 0.45), `${height}`);
});

test('it can be made before the level is there', () => {
  const compiled = [];
  for (const step of current.steps('balanced', (object) => [() => compiled.push(object.name)])) step();
  assert.deepEqual(compiled, ['current']);
});

test('the fullest draft with a current stays within budget', (t) => {
  withinBudget((level) => !!level.current, (name) => name === 'current', (text) => t.diagnostic(text));
});

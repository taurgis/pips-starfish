/** The ship's bell on a board without a screen: dull, rung, golden, and its halo when it is lost. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { bell } from '../../../../src/render/scene/ideas/bell.js';
import { createSession } from '../../../../src/core/session.js';
import { frames, open, run } from '../stage.mjs';
import { BOARDS } from './bell-boards.mjs';
import { withinBudget } from './budget.mjs';

const SIDEWAYS = { width: 667, height: 375 };

const part = (engine, name) => engine.scene.getObjectByName(name);
const lines = (engine) => part(engine, 'bell lines').visible;
const colour = (engine) => {
  const { array, count } = part(engine, 'bell body').geometry.attributes.color;
  let sum = 0;
  for (let i = 0; i < count; i += 1) sum += 0.2126 * array[i * 3] + 0.7152 * array[i * 3 + 1] + 0.0722 * array[i * 3 + 2];
  return sum / count;
};

/** Plays a turn frame by frame, with what was heard and how bright the bell was then. */
async function watch(board, engine, turn) {
  const heard = [];
  const dull = colour(engine);
  const seen = { heard, swung: 0, lines: false, brightAt: -1 };
  board.play(turn, (cue) => heard.push(cue));
  for (let i = 0; i < 300; i += 1) {
    board.update(1 / 60);
    seen.swung = Math.max(seen.swung, Math.abs(part(engine, 'bell body').rotation.z));
    seen.lines ||= lines(engine);
    if (seen.brightAt < 0 && colour(engine) > dull * 1.2) seen.brightAt = i;
    if (!board.lively) break;
  }
  return seen;
}

for (const [name, size] of [['upright', undefined], ['on its side', SIDEWAYS]]) {
  test(`the examples play through, ${name}: dull until a piece reaches it, then golden`, async () => {
    for (const level of BOARDS) {
      const { board, session, engine } = open(level, size ? { size } : {});
      frames(board, 30);
      const dull = colour(engine);
      let rang = 0;
      for (const move of level.plan) {
        const turn = session.play(move);
        const rings = turn.events.some((event) => event.idea === 'bell');
        const seen = await watch(board, engine, turn);
        run(board);
        assert.equal(seen.heard.filter((cue) => cue === 'bell').length, rings ? 1 : 0, `${level.id}: one sound`);
        if (rings) {
          rang += 1;
          assert.ok(seen.swung > 0.2, `${level.id}: it swings, ${seen.swung}`);
          assert.ok(seen.lines, `${level.id}: the lines of its ring`);
          assert.ok(seen.brightAt > 5, `${level.id}: it turns golden when the piece is there, not before: ${seen.brightAt}`);
        }
        assert.equal(colour(engine) > dull * 1.2, session.state.more.bell, `${level.id}: golden once rung`);
      }
      assert.equal(rang, 1, `${level.id}: the plan rings it once`);
      assert.ok(session.solved, `${level.id}: solved`);
      frames(board, 120);
      assert.equal(lines(engine), false);
      board.dispose();
    }
  });
}

test('a finger that does not wait hears the ring all the same, and a step back makes it dull again', () => {
  const [level] = BOARDS;
  const { board, session, engine } = open(level);
  frames(board, 10);
  const dull = colour(engine);
  const heard = [];
  let turns = 0;
  while (!session.state.more.bell) {
    board.play(session.play(level.plan[turns]), (cue) => heard.push(cue));
    frames(board, 1);
    board.finish();
    turns += 1;
  }
  frames(board, 2);
  assert.equal(heard.filter((cue) => cue === 'bell').length, 1);
  assert.ok(colour(engine) > dull * 1.2);
  session.undo();
  board.show(session.state);
  frames(board, 90);
  assert.ok(Math.abs(colour(engine) - dull) < 1e-6);
  assert.equal(part(engine, 'bell body').rotation.z, 0);
  board.dispose();
});

test('in calm motion it does not swing, and the lines stand still', async () => {
  const [level] = BOARDS;
  const { board, session, engine } = open(level, { calm: true });
  frames(board, 30);
  let showed = false;
  for (const move of level.plan) {
    const turn = session.play(move);
    const seen = await watch(board, engine, turn);
    assert.equal(seen.swung, 0);
    showed ||= seen.lines;
  }
  assert.ok(showed);
  board.dispose();
});

test('when every piece is gone and it never rang, a halo lies round it', () => {
  const level = { ...BOARDS[0], bell: [2, -2.5] };
  const { board, engine } = open(level);
  const session = createSession(level);
  const halo = () => /** @type {any} */ (board).picture.halo;
  frames(board, 10);
  assert.equal(halo(), null);
  for (const move of level.plan) {
    board.play(session.play(move));
    run(board);
  }
  frames(board, 120);
  assert.ok(session.state.pieces.every((pose) => !pose) && !session.solved);
  assert.deepEqual(halo(), { x: 2, y: -2.5 });
  assert.ok(colour(engine) > 0);
  board.dispose();
});

test('it can be made before the level is there', () => {
  const compiled = [];
  for (const step of bell.steps('balanced', (object) => [() => compiled.push(object.name)])) step();
  assert.deepEqual(compiled, ['bell']);
});

test('the fullest draft with a bell stays within budget', (t) => {
  withinBudget((level) => !!level.bell, (name) => name === 'bell', (text) => t.diagnostic(text));
});

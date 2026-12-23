/** The anemone on a board without a screen: she follows the sea and holds who is in her. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { anemone } from '../../../../src/render/scene/ideas/anemone.js';
import { loadDrafts } from '../../../../tools/levels/drafts.js';
import { frames, open, run } from '../stage.mjs';
import { withinBudget } from './budget.mjs';

/** Drafts that use nothing but what the rules know. */
const LEVELS = loadDrafts().levels.filter((level) => [141, 142, 152, 157].includes(level.id));
const SIDEWAYS = { width: 667, height: 375 };

/** Every bone of this name, in the order of the level's anemones. */
function bones(engine, name) {
  const mesh = /** @type {any} */ (engine.scene.getObjectByName('anemones'));
  return mesh.skeleton.bones.filter((bone) => bone.name === name);
}
/** How far each one is closed, 0 to 1, as it is drawn. */
const closed = (engine) => bones(engine, 'knob').map((bone) => (bone.scale.x > 0.99 ? 1 : bone.scale.x < 0.01 ? 0 : bone.scale.x));
/** How many arms lie over a starfish. */
const holding = (engine) => bones(engine, 'hold').filter((bone) => bone.scale.x > 0.99).length;

/** What the drawing has to show of a position at rest. */
function drawn(engine, level, state, note) {
  const dry = state.sea === 'ebb';
  assert.deepEqual(closed(engine), level.anemones.map(() => (dry ? 1 : 0)), `${note}: closed at ebb alone`);
  const held = dry ? level.anemones.filter((hole) => state.stars.includes(hole)).length : 0;
  assert.equal(holding(engine), held * 8, `${note}: arms over who is in her`);
}

for (const [name, size] of [['upright', undefined], ['on its side', SIDEWAYS]]) {
  test(`drafts play through, ${name}: she closes and opens with the sea`, () => {
    for (const level of LEVELS) {
      const { board, session, engine } = open(level, size ? { size } : {});
      frames(board, 30);
      drawn(engine, level, session.state, `draft ${level.id} at the start`);
      level.plan.forEach((move, step) => {
        board.play(session.play(move));
        run(board);
        frames(board, 90);
        drawn(engine, level, session.state, `draft ${level.id}, move ${step}`);
      });
      board.dispose();
    }
  });
}

/** An iron bar on two starfish: one of them sits in the anemone. */
const SMALL = {
  id: 141, place: 'ice', holes: [[0, 0], [1, 0], [2, 1], [-1, -1]], stars: [0, 1],
  pieces: [{ kind: 'iron', holes: [[0, 0], [1, 0]] }], moon: true, anemones: [1, 2],
  window: [0, 2, 0.8], animal: 'penguin', plan: [], role: 'show', dots: 1,
};

test('a finger that does not wait, and a step back, leave her as the sea is', () => {
  const { board, session, engine } = open(SMALL);
  board.play(session.play({ moon: true }));
  board.finish();
  frames(board, 120);
  drawn(engine, SMALL, session.state, 'cut short');
  session.undo();
  board.show(session.state);
  run(board);
  frames(board, 120);
  drawn(engine, SMALL, session.state, 'a step back');
  board.dispose();
});

test('a level that opens at ebb shows her closed at once, and a tap on who she holds makes her grip', () => {
  const level = { ...SMALL, sea: 'ebb' };
  const { board, engine } = open(level);
  frames(board, 1);
  drawn(engine, level, { sea: 'ebb', stars: level.stars }, 'the first picture');
  const far = () => Math.hypot(bones(engine, 'hold')[0].position.x, bones(engine, 'hold')[0].position.y);
  const before = far();
  board.refuse({ star: 1 });
  assert.ok(board.lively);
  frames(board, 18);
  assert.ok(far() < before - 0.02, 'the arms come closer');
  run(board);
  assert.ok(Math.abs(far() - before) < 1e-6);
  board.dispose();
});

test('a piece over her closed knob keeps it flat', () => {
  const level = { ...SMALL, sea: 'ebb', holes: [[0, 0], [2, 0], [1, 0], [-1, -1]], pieces: [{ kind: 'iron', holes: [[0, 0], [2, 0]] }], anemones: [2, 3] };
  const { board, engine } = open(level);
  frames(board, 2);
  const [under, free] = bones(engine, 'knob');
  assert.ok(under.scale.z < 0.2 && free.scale.z === 1);
  board.dispose();
});

test('in calm motion she does not wave', () => {
  const { board, engine } = open(SMALL, { calm: true });
  frames(board, 10);
  const pose = () => bones(engine, 'knob').concat(bones(engine, 'hold'))[0].parent.children.map((bone) => bone.rotation.z);
  const then = pose();
  frames(board, 40);
  assert.deepEqual(pose(), then);
  board.dispose();
});

test('the sea that goes is heard at her once', () => {
  const { board, session } = open(SMALL);
  const heard = [];
  board.play(session.play({ moon: true }), (cue) => heard.push(cue));
  run(board);
  assert.equal(heard.filter((cue) => cue === 'anemone').length, 1);
  board.dispose();
});

test('it can be made before the level is there', () => {
  const compiled = [];
  for (const step of anemone.steps('balanced', (object) => [() => compiled.push(object.name)])) step();
  assert.deepEqual(compiled, ['anemone']);
});

test('the fullest draft with an anemone stays within budget, also with three of them', (t) => {
  withinBudget((level) => !!level.anemones, (name) => name === 'anemone', (text) => t.diagnostic(text));
});

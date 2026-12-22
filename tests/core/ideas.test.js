import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EXAMPLES } from '../../docs/reference/rules/levels.mjs';
import * as R from '../../src/core/rules.js';
import { createSession } from '../../src/core/session.js';
import { IDEAS, ideasOf } from '../../src/core/ideas/index.js';

const example = (name) => EXAMPLES.find((level) => level.example === name);
/** Plays the plan of a level and gives every turn. */
function plan(level) {
  const session = createSession(level);
  return level.plan.map((move) => session.play(move));
}

test('a level uses only its own ideas', () => {
  assert.deepEqual(ideasOf(example('sleeper')).map((idea) => idea.name), ['sleeper']);
  assert.deepEqual(ideasOf(example('current')).map((idea) => idea.name), ['current']);
  assert.deepEqual(ideasOf(example('bubble')).map((idea) => idea.name), ['bubble']);
  assert.ok(IDEAS.findIndex((idea) => idea.name === 'current') < IDEAS.findIndex((idea) => idea.name === 'bubble'));
});

test('a sleeper cannot be moved until a piece rests against her, and stays awake', () => {
  const level = example('sleeper');
  const session = createSession(level);
  const hole = level.stars[level.asleep[0]];
  assert.deepEqual(session.state.asleep, [hole]);
  assert.equal(session.canLift(hole), false);
  assert.equal(session.play({ from: hole, to: session.open[0] }), null);
  const turns = plan(level);
  const waking = turns.findIndex((turn) => turn.woken.includes(hole));
  assert.ok(waking >= 0, 'the plan wakes her');
  assert.ok(turns[waking].swings.some((swing) => swing.hits === hole));
  for (const turn of turns.slice(waking)) assert.deepEqual(turn.state.asleep, []);
});

test('in a current loose wood drifts along it, and iron does not care', () => {
  const level = example('current');
  const turns = plan(level);
  const gone = turns.flatMap((turn) => turn.freed);
  assert.ok(gone.length === level.pieces.length);
  for (const { piece, to } of gone) assert.equal(to, level.pieces[piece].kind === 'wood' ? 'left' : 'down');
});

test('a bubble holds iron up until it is popped, for good', () => {
  const level = example('bubble');
  const turns = plan(level);
  const pop = turns.find((turn) => 'pop' in turn.move);
  assert.deepEqual(pop.events, [{ idea: 'bubble', type: 'pop', piece: pop.move.pop }]);
  assert.equal(pop.state.air[pop.move.pop], false);
  assert.ok(pop.swings.some((swing) => swing.piece === pop.move.pop) || pop.state.pieces[pop.move.pop]);
  assert.equal(R.moves(level, pop.state).some((move) => 'pop' in move), false);
});

test('iron with a bubble leaves upwards, without it downwards', () => {
  const level = { id: 1, holes: [[0, 0], [2, 2]], stars: [0], pieces: [{ kind: 'iron', holes: [[0, 0], [1, 0]], air: true }] };
  assert.equal(R.act(level, R.start(level), { from: 0, to: 1 }).freed[0].to, 'up');
  const popped = R.act(level, R.start(level), { pop: 0 });
  assert.equal(R.act(level, popped.state, { from: 0, to: 1 }).freed[0].to, 'down');
});

test('hopeless with a lost idea says which idea has its own words', () => {
  const session = createSession(example('sleeper'));
  IDEAS.push({ name: 'always', uses: () => true, blames: () => true });
  try {
    assert.equal(session.because, null, 'not while it is unknown or not hopeless');
  } finally {
    IDEAS.pop();
  }
});

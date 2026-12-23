// The hermit crab against the sketch rules of the level research, on 1,000 boards that nobody drew.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSession } from '../../../src/core/session.js';
import { board, random } from '../boards.mjs';
import { compare } from './sketch.mjs';

/** A random board with a hole more for the crab, with or without the moon. */
function crabbed(seed) {
  const level = board(seed, { ideas: false, most: 3 });
  const next = random(seed + 2609);
  for (;;) {
    const spot = [Math.floor(next() * 5) - 2, Math.floor(next() * 6) - 2.5];
    if (level.holes.some(([x, y]) => x === spot[0] && y === spot[1])) continue;
    level.holes.push(spot);
    return { ...level, crab: level.holes.length - 1 };
  }
}

test('1,000 boards with a hermit crab give the answers of the sketch rules', () => {
  let positions = 0;
  for (let seed = 1; seed <= 1000; seed += 1) {
    positions += compare(crabbed(seed), `board ${seed}`, process.env.CI || process.env.PIP_ALL ? 600 : 120);
  }
  assert.ok(positions > 10_000, `${positions} positions`);
});

/** One plank on two starfish, a free hole beside it and the crab in one above. */
const LEVEL = {
  id: 91, place: 'grotto', holes: [[-1, 0], [1, 0], [0, -2], [0, 2]], stars: [0, 1],
  pieces: [{ kind: 'wood', holes: [[-1, 0], [0, 0], [1, 0]] }], crab: 3,
  window: [0, 0, 1], animal: 'moray', role: 'show', dots: 1, plan: [],
};

test('her hole is closed, she walks into the one that is left, and a step back brings her back', () => {
  const session = createSession(LEVEL);
  assert.deepEqual(session.open, [2]);
  const turn = session.play({ from: 0, to: 2 });
  assert.equal(turn.state.more.crab, 0);
  assert.deepEqual(turn.events, [{ idea: 'crab', type: 'walk', hole: 0 }]);
  assert.equal(session.state.stars.includes(3), false);
  assert.ok(session.open.includes(3), 'the hole she left is free');
  session.undo();
  assert.equal(session.state.more.crab, 3);
});

test('she stays where she is when a piece lies over the hole that was left', () => {
  // the plank swings up, comes to rest against the starfish that left and still lies over that hole
  const level = { ...LEVEL, holes: [[0, -1.5], [1, -1.5], [1, -0.5], [0, 2]], pieces: [{ kind: 'wood', holes: [[0, -1.5], [1, -1.5]] }] };
  const session = createSession(level);
  const turn = session.play({ from: 1, to: 2 });
  assert.equal(session.covers(1), 0);
  assert.equal(turn.state.more.crab, 3);
  assert.deepEqual(turn.events, []);
});

// The ship's bell against the sketch rules of the level research, on 1,000 boards that nobody drew.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSession } from '../../../src/core/session.js';
import { act, isLost, isWon, moves, start } from '../../../src/core/rules.js';
import { board, random } from '../boards.mjs';
import { compare } from './sketch.mjs';

const spot = (next) => [Math.floor(next() * 5) - 2, Math.floor(next() * 6) - 2.5];

/** A random board with a bell on it, with or without the moon. */
function withBell(seed) {
  const level = board(seed, { ideas: false, most: 3 });
  const next = random(seed + 8111);
  return { ...level, bell: spot(next) };
}

test('1,000 boards with a bell give the answers of the sketch rules', () => {
  let rang = 0;
  let positions = 0;
  for (let seed = 1; seed <= 1000; seed += 1) {
    const level = withBell(seed);
    positions += compare(level, `board ${seed}`, process.env.CI || process.env.PIP_ALL ? 600 : 120);
    const first = start(level);
    if (moves(level, first).some((move) => act(level, first, move).events.length)) rang += 1;
  }
  assert.ok(positions > 10_000, `${positions} positions`);
  assert.ok(rang > 50, `${rang} boards can ring it at once`);
});

/** One plank on two starfish that swings down against the bell, and leaves after that. */
const LEVEL = {
  id: 1, place: 'reef', holes: [[0, 0], [1, 0], [2, 1], [-2, 1]], stars: [0, 1],
  pieces: [{ kind: 'iron', holes: [[0, 0], [1, 0]] }], bell: [0.5, -0.8], window: [0, 2, 0.8],
  animal: 'octopus', plan: [{ from: 1, to: 2 }, { from: 0, to: 3 }], role: 'show', dots: 1,
};

test('it rings once, when a piece comes to rest against it', () => {
  const session = createSession(LEVEL);
  assert.equal(session.state.more.bell, false);
  const first = session.play(LEVEL.plan[0]);
  assert.deepEqual(first.events, [{ idea: 'bell', type: 'ring', piece: 0 }]);
  assert.equal(first.swings[0].against, 'bell');
  assert.equal(first.swings[0].hits, null);
  assert.equal(session.state.more.bell, true);
  const second = session.play(LEVEL.plan[1]);
  assert.deepEqual(second.events, []);
  assert.ok(second.won);
});

test('a step back takes the ring back', () => {
  const session = createSession(LEVEL);
  session.play(LEVEL.plan[0]);
  session.undo();
  assert.equal(session.state.more.bell, false);
});

test('all pieces gone without a ring is not won, but lost, and the bell is to blame', () => {
  const level = { ...LEVEL, bell: [2, -2.5] };
  const session = createSession(level);
  let state = session.state;
  for (const move of level.plan) state = act(level, state, move).state;
  assert.equal(isWon(level, state), false);
  assert.equal(isLost(level, state), true);
  session.think(Infinity);
  assert.equal(session.hopeless, true);
  assert.equal(session.because, 'bell');
});

test('a board without a bell knows nothing of it', () => {
  const { bell: _, ...level } = LEVEL;
  assert.equal(start(level).more, undefined);
});

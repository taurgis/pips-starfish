// The guard: she holds her piece until every other one is gone.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as R from '../../../src/core/rules.js';
import { createSession } from '../../../src/core/session.js';
import { board } from '../boards.mjs';
import { compare } from '../compare.mjs';

/** One plank to take off, and under it the guard's, which she holds in its middle. */
const LEVEL = {
  id: 1,
  holes: [[-1, 1], [-1, -1], [0, -1], [1, -1], [2, 2]],
  stars: [0, 2],
  pieces: [
    { kind: 'wood', holes: [[-1, -1], [0, -1], [1, -1]] },
    { kind: 'wood', holes: [[-1, 1], [0, 1], [1, 1]] },
  ],
  guard: { piece: 0, hole: 2 },
};

/** Every position that can be reached. */
function positions(level) {
  const seen = new Map();
  const queue = [R.start(level)];
  seen.set(R.keyOf(level, queue[0]), queue[0]);
  for (let q = 0; q < queue.length; q += 1) {
    if (R.isWon(level, queue[q])) continue;
    for (const move of R.moves(level, queue[q])) {
      const { state } = R.act(level, queue[q], move);
      const key = R.keyOf(level, state);
      if (!seen.has(key)) {
        seen.set(key, state);
        queue.push(state);
      }
    }
  }
  return queue;
}

test('the guard cannot be moved while another piece is there', () => {
  const session = createSession(LEVEL);
  assert.equal(session.canLift(2), false);
  assert.equal(session.play({ from: 2, to: 4 }), null);
  assert.equal(session.canLift(0), true);
  assert.ok(session.play({ from: 0, to: 4 }), 'the other piece goes');
  assert.equal(session.canLift(2), true);
  const last = session.play({ from: 2, to: 0 });
  assert.equal(last.won, true);
  assert.deepEqual(last.freed.map((gone) => gone.piece), [0]);
});

test('one step back and she holds on again', () => {
  const session = createSession(LEVEL);
  session.play({ from: 0, to: 4 });
  session.undo();
  assert.equal(session.canLift(2), false);
});

test('in no position is her piece gone while another is there', () => {
  for (const state of positions(LEVEL)) assert.ok(state.pieces[0] || state.pieces.every((pose) => !pose));
});

test('the piece of the lamp may stay: she does not wait for it', () => {
  const level = { ...LEVEL, lamp: 1 };
  assert.equal(createSession(level).canLift(2), true);
});

test('guards in random boards play as in the reference', () => {
  let tried = 0;
  for (let seed = 1; tried < 150; seed += 1) {
    const level = board(seed, { ideas: seed % 2 === 0 });
    const piece = seed % level.pieces.length;
    const hole = level.stars.find((h) => level.pieces[piece].holes.some(([x, y]) => x === level.holes[h][0] && y === level.holes[h][1]));
    if (hole === undefined || level.asleep?.includes(level.stars.indexOf(hole)) || level.pieces.length < 2) continue;
    tried += 1;
    compare({ ...level, guard: { piece, hole } }, `guard board ${seed}`);
  }
});

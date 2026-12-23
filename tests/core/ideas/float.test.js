// The float against the sketch rules of the level research, on 1,000 boards that nobody drew.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as R from '../../../src/core/rules.js';
import { where } from '../../../src/core/shape.js';
import { board, random } from '../boards.mjs';
import { compare } from './sketch.mjs';

/** A random board with one float or two, some of them in a current. */
function floating(seed) {
  const level = board(seed, { ideas: false, most: 3 });
  const next = random(seed + 2203);
  const count = 1 + (next() < 0.2 ? 1 : 0);
  for (let n = 0; n < count; n += 1) {
    const piece = level.pieces[Math.floor(next() * level.pieces.length)];
    piece.kind = 'float';
    delete piece.air; // a bubble is for iron
  }
  if (next() < 0.25) level.current = next() < 0.5 ? 'left' : 'right';
  return level;
}

test('1,000 boards with a float give the answers of the sketch rules', () => {
  let flowing = 0;
  let positions = 0;
  for (let seed = 1; seed <= 1000; seed += 1) {
    const level = floating(seed);
    positions += compare(level, `board ${seed}`, process.env.CI || process.env.PIP_ALL ? 600 : 120);
    if (level.current) flowing += 1;
  }
  assert.ok(positions > 10_000, `${positions} positions`);
  assert.ok(flowing > 100, 'also boards with a current');
});

/** One float over three holes in a row, with a starfish in the hole that is asked for. */
const alone = (at, more = {}) => ({
  id: 111, place: 'deep', holes: [[0, 1], [0, 0], [0, -1], [2, 0]], stars: [at],
  pieces: [{ kind: 'float', holes: [[0, 1], [0, 0], [0, -1]] }],
  window: [0, 0, 1], animal: 'octopus', plan: [], role: 'show', dots: 1, ...more,
});
/** Where the two ends of the float are. */
const ends = (level, state) => [0, 2].map((i) => where(level.pieces[0], state.pieces[0], level.pieces[0].holes[i]));

test('the first end stands on top, wherever the starfish holds it, also in the middle', () => {
  for (const hole of [0, 1, 2]) {
    const level = alone(hole, { holes: [[0, 1], [0, 0], [0, -1], [2, 0]] });
    const [top, bottom] = ends(level, R.start(level));
    assert.ok(Math.abs(top[0] - bottom[0]) < 1e-6 && top[1] > bottom[1], `held in hole ${hole}: ${top} over ${bottom}`);
  }
  const flat = alone(1);
  flat.pieces = [{ kind: 'float', holes: [[1, 0], [0, 0], [-1, 0]] }];
  flat.holes = [[1, 0], [0, 0], [-1, 0], [2, 1]];
  const [top, bottom] = ends(flat, R.start(flat));
  assert.ok(Math.abs(top[0]) < 1e-6 && top[1] > bottom[1], `a flat one stands up round its middle: ${top}`);
});

test('at ebb it hangs like any piece, and in a current its first end points along', () => {
  const dry = alone(0, { sea: 'ebb' });
  const [first, last] = ends(dry, R.start(dry));
  assert.ok(last[1] < first[1], 'held at the first end it hangs down');
  const flow = alone(1, { current: 'left' });
  const [a, b] = ends(flow, R.start(flow));
  assert.ok(Math.abs(a[1] - b[1]) < 1e-6 && a[0] < b[0], `${a} points left of ${b}`);
});

test('without a starfish it goes up, along the current when there is one, and down in the air', () => {
  for (const [more, to] of [[{}, 'up'], [{ current: 'right' }, 'right'], [{ sea: 'ebb' }, 'down']]) {
    const level = alone(0, more);
    const state = R.start(level);
    const turn = R.act(level, state, { from: 0, to: 3 });
    assert.deepEqual(turn.freed, [{ piece: 0, to }]);
  }
});

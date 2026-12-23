// The current against the sketch rules of the level research, on 1,000 boards that nobody drew.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { board, random } from '../boards.mjs';
import { compare } from './sketch.mjs';

/** A random board with a current, with or without the moon. */
function streaming(seed) {
  const level = board(seed, { ideas: false, most: 3 });
  return { ...level, current: random(seed + 911)() < 0.5 ? 'left' : 'right' };
}

test('1,000 boards with a current give the answers of the sketch rules', () => {
  let positions = 0;
  for (let seed = 1; seed <= 1000; seed += 1) {
    positions += compare(streaming(seed), `board ${seed}`, process.env.CI || process.env.PIP_ALL ? 600 : 120);
  }
  assert.ok(positions > 10_000, `${positions} positions`);
});

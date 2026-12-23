// The sleeper against the sketch rules of the level research, on 1,000 boards that nobody drew.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { board, random } from '../boards.mjs';
import { compare } from './sketch.mjs';

/** A random board on which one starfish or two sleep, with or without the moon. */
function asleep(seed) {
  const level = board(seed, { ideas: false, most: 3 });
  const next = random(seed + 4177);
  const count = 1 + (next() < 0.2 ? 1 : 0);
  const sleepers = new Set();
  while (sleepers.size < Math.min(count, level.stars.length)) sleepers.add(Math.floor(next() * level.stars.length));
  return { ...level, asleep: [...sleepers] };
}

test('1,000 boards with a sleeper give the answers of the sketch rules', () => {
  let two = 0;
  let positions = 0;
  for (let seed = 1; seed <= 1000; seed += 1) {
    const level = asleep(seed);
    positions += compare(level, `board ${seed}`, process.env.CI || process.env.PIP_ALL ? 600 : 120);
    if (level.asleep.length > 1) two += 1;
  }
  assert.ok(positions > 10_000, `${positions} positions`);
  assert.ok(two > 100, 'also boards with two of them');
});

// The bubble against the sketch rules of the level research, on 1,000 boards that nobody drew.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { board, random } from '../boards.mjs';
import { compare } from './sketch.mjs';

/** A random board on which one piece of iron, or two, have a bubble, with or without the moon. */
function bubbled(seed) {
  const level = board(seed, { ideas: false, most: 3 });
  const next = random(seed + 6007);
  const irons = level.pieces.filter((piece) => piece.kind === 'iron');
  if (!irons.length) {
    level.pieces[0].kind = 'iron';
    irons.push(level.pieces[0]);
  }
  irons.slice(0, next() < 0.25 ? 2 : 1).forEach((piece) => { piece.air = true; });
  return level;
}

test('1,000 boards with a bubble give the answers of the sketch rules', () => {
  let two = 0;
  let positions = 0;
  for (let seed = 1; seed <= 1000; seed += 1) {
    const level = bubbled(seed);
    positions += compare(level, `board ${seed}`, process.env.CI || process.env.PIP_ALL ? 600 : 120);
    if (level.pieces.filter((piece) => piece.air).length > 1) two += 1;
  }
  assert.ok(positions > 10_000, `${positions} positions`);
  assert.ok(two > 50, 'also boards with two of them');
});

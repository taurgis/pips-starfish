// The anemone against the sketch rules of the level research, on 1,000 boards that nobody drew.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as R from '../../../src/core/rules.js';
import { board, random } from '../boards.mjs';
import { compare } from './sketch.mjs';

/** A random board with the moon and one anemone or two. */
function reef(seed) {
  const level = board(seed, { ideas: false, most: 3 });
  const next = random(seed + 6113);
  level.moon = true;
  const count = 1 + (next() < 0.25 ? 1 : 0);
  const anemones = new Set();
  while (anemones.size < count) {
    // often round a starfish, so that the ebb has someone to hold
    const taken = next() < 0.5 && level.stars.length;
    anemones.add(taken ? level.stars[Math.floor(next() * level.stars.length)] : Math.floor(next() * level.holes.length));
  }
  return { ...level, anemones: [...anemones] };
}

test('1,000 boards with an anemone give the answers of the sketch rules', () => {
  let held = 0;
  let positions = 0;
  for (let seed = 1; seed <= 1000; seed += 1) {
    const level = reef(seed);
    positions += compare(level, `board ${seed}`, process.env.CI || process.env.PIP_ALL ? 600 : 120);
    if (level.anemones.some((hole) => level.stars.includes(hole))) held += 1;
  }
  assert.ok(positions > 10_000, `${positions} positions`);
  assert.ok(held > 300, 'often with a starfish inside');
});

test('at ebb she is closed and holds who is in her, at flood she lets everyone through', () => {
  const level = {
    id: 141, place: 'ice', holes: [[0, 0], [1, 0], [2, 1], [2, -1]], stars: [0, 1],
    pieces: [{ kind: 'iron', holes: [[0, 0], [1, 0]] }], moon: true, anemones: [1, 2],
    window: [0, 0, 1], animal: 'penguin', plan: [], role: 'show', dots: 1,
  };
  const wet = R.start(level);
  assert.ok(R.isOpen(level, wet, 2) && R.isOpen(level, wet, 3));
  assert.ok(!R.isHeld(level, wet, 1));
  const dry = R.act(level, wet, { moon: true }).state;
  assert.ok(!R.isOpen(level, dry, 2), 'the empty one is closed');
  assert.ok(R.isOpen(level, dry, 3), 'a plain hole is not');
  assert.ok(R.isHeld(level, dry, 1));
  assert.deepEqual(R.moves(level, dry), [{ from: 0, to: 3 }, { moon: true }]);
});

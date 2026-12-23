// The lamp against the sketch rules of the level research, on 1,000 boards that nobody drew, and the
// place where it hangs.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HANG, lampAt, lampSpot } from '../../../src/core/ideas/lamp.js';
import { createSession } from '../../../src/core/session.js';
import { board, random } from '../boards.mjs';
import { compare } from './sketch.mjs';

/** A random board with a lamp on one of its pieces, with or without the moon. */
function lit(seed) {
  const level = board(seed, { ideas: false, most: 3 });
  return { ...level, lamp: Math.floor(random(seed + 1733)() * level.pieces.length) };
}

test('1,000 boards with a lamp give the answers of the sketch rules', () => {
  let positions = 0;
  let two = 0;
  for (let seed = 1; seed <= 1000; seed += 1) {
    const level = lit(seed);
    if (level.pieces.length > 1) two += 1;
    positions += compare(level, `board ${seed}`, process.env.CI || process.env.PIP_ALL ? 600 : 120);
  }
  assert.ok(positions > 10_000, `${positions} positions`);
  assert.ok(two > 500, 'mostly with something to take away');
});

test('it hangs under a level piece, and on an upright one between its holes', () => {
  const flat = { kind: 'iron', holes: [[0, 1], [1, 1]] };
  assert.deepEqual(lampAt(flat, [0, 0, 1], [[0, 1], [1, 1]]), [0.5, 1 - HANG]);
  const [x, y] = lampAt(flat, [-Math.PI / 2, 0, 1], [[0, 1], [1, 1]]);
  assert.ok(Math.abs(x) < 1e-9 && Math.abs(y - 0.5) < 1e-9, `${x},${y}`);
  // A piece that leaves grows small around its first hole, and takes the lamp with it.
  assert.deepEqual(lampAt(flat, [0, 0, 1], [[0, 1], [1, 1]], 0.5), [0.25, 1 - HANG / 2]);
});

test('its place is the one that no starfish hides', () => {
  const level = {
    holes: [[-2, 1], [2, -1]], stars: [0], lamp: 0,
    pieces: [{ kind: 'wood', holes: [[-2, 1], [-1, 1], [0, 1], [1, 1]] }],
  };
  const [a, b] = lampSpot(/** @type {any} */ (level));
  assert.ok((a[0] + b[0]) / 2 > -1, `beside her: ${a} and ${b}`);
});

test('the others go and it stays: won. It goes: lost, though everything may still move', () => {
  const level = {
    id: 1, holes: [[-1, 1], [0, 1], [1, -1], [2, -1], [0, -2]], stars: [0, 2],
    pieces: [{ kind: 'iron', holes: [[-1, 1], [0, 1]] }, { kind: 'iron', holes: [[1, -1], [2, -1]] }],
    lamp: 0,
  };
  const won = createSession(/** @type {any} */ (level));
  won.play({ from: 2, to: 4 });
  assert.equal(won.solved, true);
  const lost = createSession(/** @type {any} */ (level));
  lost.play({ from: 0, to: 4 });
  assert.equal(lost.solved, false);
  assert.ok(lost.open.length > 0, 'there is still something to do');
  lost.think(1000);
  assert.equal(lost.hopeless, true);
  assert.equal(lost.because, 'lamp');
});

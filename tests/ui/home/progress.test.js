/** What the start screen and the sea map work out from the save. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { stretches } from 'pips-engine/ui/walk/progress.js';
import { animalsBeside, partsOf, waitingLevel } from '../../../src/ui/home/progress.js';
import { levels, upTo } from './harness.js';

const all = levels(200);

test('nothing solved: the first part is reached, nothing is lit and nobody sits beside Pip', () => {
  const parts = partsOf(all, []);
  assert.deepEqual(parts.filter((part) => part.reached).map((part) => part.part), [1]);
  assert.equal(parts.some((part) => part.finished), false);
  assert.equal(waitingLevel(all, []), 1);
  assert.deepEqual(animalsBeside(parts, null), []);
});

test('half solved: ten parts are lit, and the newest animals sit beside Pip', () => {
  const parts = partsOf(all, upTo(100));
  assert.deepEqual(parts.filter((part) => part.finished).map((part) => part.part), upTo(10));
  assert.deepEqual(parts.filter((part) => part.reached).map((part) => part.part), upTo(11));
  assert.equal(waitingLevel(all, upTo(100)), 101);
  assert.deepEqual(animalsBeside(parts, null), ['lobster', 'moray', 'puffer']);
  assert.deepEqual(animalsBeside(parts, { part: 2 }), ['crab', 'lobster', 'moray']);
  assert.deepEqual(animalsBeside(parts, { feat: 'shortest' }), ['lobster', 'moray', 'puffer']);
});

test('everything solved: every part is lit and a kind sits there once', () => {
  const parts = partsOf(all, upTo(200));
  assert.equal(parts.every((part) => part.finished && part.reached), true);
  assert.equal(waitingLevel(all, upTo(200)), null);
  // Part 20 brings a small puffer, which also came with part 8.
  assert.deepEqual(animalsBeside(parts, { part: 8 }), ['puffer', 'flounder', 'dolphin']);
});

test('a part of which not all ten levels are live is never lit', () => {
  const [part] = partsOf(levels(4), upTo(4));
  assert.equal(part.finished, false);
  assert.deepEqual(animalsBeside([part], null), []);
});

test('the coast runs through seven places in order', () => {
  assert.deepEqual(stretches(partsOf(all, [])).map((stretch) => [stretch.place, stretch.parts.length]), [
    ['reef', 2], ['wreck', 3], ['kelp', 3], ['grotto', 3], ['deep', 3], ['ice', 3], ['harbour', 3],
  ]);
});

/**
 * The shape of the journey (docs/design.md section 9). The rules for which level is open are pips-engine's and tested there
 * (`tests/shared/journey.test.js`); here, that this game takes the right one.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { ANIMALS, animalOfPart } from '../../src/shared/animals.js';
import { isOpen, levelAt, nextLevel, otherLevel, partOf, placeOf, PARTS } from '../../src/shared/campaign.js';

test('twenty parts of ten, in seven places in the order of the journey', () => {
  assert.equal(PARTS.length, 20);
  assert.deepEqual([...new Set(PARTS)], ['reef', 'wreck', 'kelp', 'grotto', 'deep', 'ice', 'harbour']);
  assert.deepEqual([partOf(1), partOf(10), partOf(11), partOf(200)], [1, 1, 2, 20]);
  assert.deepEqual([placeOf(1), placeOf(21), placeOf(200), placeOf(201)], ['reef', 'wreck', 'harbour', undefined]);
  assert.equal(levelAt(3, 2), 22);
});

test('the lessons cannot be passed over, later one level can', () => {
  assert.equal(nextLevel([], 40), 1);
  assert.equal(isOpen(2, []), false);
  assert.equal(otherLevel([1, 2, 3, 4], 40), 6);
  assert.equal(isOpen(6, [1, 2, 3, 4]), true);
  assert.equal(isOpen(7, [1, 2, 3, 4]), false);
});

test('every animal of the pool has a part of its own', () => {
  const parts = ANIMALS.flatMap((animal) => animal.parts);
  assert.equal(new Set(parts).size, parts.length);
  for (const animal of ANIMALS) for (const part of animal.parts) assert.equal(animalOfPart(part).name, animal.name);
  assert.equal(animalOfPart(99), null);
  assert.ok(parts.every((part) => PARTS[part - 1]));
});

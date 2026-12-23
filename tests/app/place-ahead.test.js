/**
 * What is made ahead: the level that Next will open, and nothing that would push
 * it out again (the board holds one set of pieces ahead).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlaceAhead } from '../../src/app/place-ahead.js';
import { LEVELS } from '../../src/levels/index.js';

function setUp() {
  const made = [];
  const ahead = createPlaceAhead({
    board: /** @type {any} */ ({ ahead: (place, level) => { made.push([place.name, level?.id ?? null]); return []; } }),
    levels: LEVELS,
    placeFor: (name) => /** @type {any} */ ({ name }),
    run: (plan) => { for (const step of plan()) step(); },
  });
  return { ahead, made };
}

test('the next level is made ahead, with the place it lies in', () => {
  const { ahead, made } = setUp();
  ahead.ready(LEVELS[11], 13);
  // Level 20 is the last on the reef, level 21 the first on the wreck.
  ahead.ready(LEVELS[19], 21);
  assert.deepEqual(made, [['reef', 13], ['wreck', 21]]);
});

test('the level on the screen is not made again', () => {
  const { ahead, made } = setUp();
  ahead.ready(LEVELS[4], 5);
  assert.deepEqual(made, []);
});

test('for the sea map only the other places are made', () => {
  const { ahead, made } = setUp();
  ahead.map('reef', [1, 11, 21, 31, 41]);
  assert.deepEqual(made, [['wreck', null]]);
});

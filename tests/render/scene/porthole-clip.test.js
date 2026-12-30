/**
 * Nothing goes through anything at a porthole, measured in every level on the real board: nothing of
 * the place is in the porthole, the animal stays behind the pieces while it waits, and on its way
 * out it goes through no starfish, no piece that is left, no lamp, crab or Pip.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../../src/levels/index.js';
import { measure } from './porthole-measure.mjs';
import { casesOf } from 'pips-engine/testing/part.mjs';

test('in every level nothing goes through anything at the porthole', () => {
  const only = process.env.PIP_LEVELS?.split(',').map(Number);
  const wrong = {};
  for (const level of casesOf(import.meta.url, LEVELS.filter((one) => !only || only.includes(one.id)), 12)) {
    // The crab goes on moving while it sits, so it is met in more than one stance.
    const waits = level.crab === undefined ? [0] : [0, 120, 260, 420, 600];
    const faults = [...new Set(waits.flatMap((later) => measure(level, later)))];
    if (faults.length) wrong[level.id] = faults.slice(0, 3);
  }
  assert.deepEqual(wrong, {});
});

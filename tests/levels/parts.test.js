/** Every part file there is, live or not, holds its ten levels, and every plan wins. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { play } from '../../tools/levels/analyse.js';
import { loadParts } from '../../tools/levels/load.js';

test('every part file holds the levels of its part, and their plans win', async () => {
  const { levels, faults } = await loadParts();
  assert.deepEqual(faults, []);
  const lost = levels.filter((level) => {
    const done = play(level, level.plan);
    return done.at >= 0 || !done.turns.at(-1)?.won;
  });
  assert.deepEqual(lost.map((level) => level.id), []);
});

// What Pip says about the lamp (docs/onboarding.md section 5).
import assert from 'node:assert/strict';
import test from 'node:test';
import { createWords } from '../../../../src/ui/play/coach-words.js';
import { lamp } from '../../../../src/ui/play/ideas/lamp.js';

const level = /** @type {any} */ ({ lamp: 0, lesson: { idea: 'lamp' } });
const words = createWords([lamp]);

test('the level that brings it says so at the start and on the card', () => {
  assert.equal(words.ideaOf(level), 'lamp');
  assert.deepEqual(words.lesson(level, 'say'), { key: 'pip-lamp.say' });
  assert.deepEqual(words.lesson(level, 'win'), { key: 'pip-lamp.win' });
});

test('a lamp that is gone has words of its own, another dead end the common ones', () => {
  assert.deepEqual(words.stuck(level, 'lamp'), { key: 'pip-lamp.gone' });
  assert.deepEqual(words.stuck(level, null), { key: 'coach.stuck' });
  assert.equal(lamp.uses(/** @type {any} */ ({})), false);
});

test('Dutch and English have the same short lines', () => {
  const { nl, en } = lamp.messages;
  assert.deepEqual(Object.keys(nl), Object.keys(en));
  for (const line of [...Object.values(nl), ...Object.values(en)]) assert.ok(line.split(' ').length <= 12, line);
});

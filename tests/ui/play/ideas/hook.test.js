// What Pip says about hooks and wheels (docs/onboarding.md section 5).
import assert from 'node:assert/strict';
import test from 'node:test';
import { createWords } from '../../../../src/ui/play/coach-words.js';
import { hook } from '../../../../src/ui/play/ideas/hook.js';
import { BOARDS } from '../../../render/scene/ideas/hook-boards.mjs';

const words = createWords([hook]);
const bringing = (index) => ({ ...BOARDS[index], lesson: { idea: 'hook' } });

test('a level that brings a hook speaks of a hook', () => {
  assert.equal(words.ideaOf(bringing(0)), 'hook');
  assert.deepEqual(words.lesson(bringing(0), 'say'), { key: 'pip-hook.say' });
  assert.deepEqual(words.lesson(bringing(0), 'win'), { key: 'pip-hook.win' });
});

test('one with only a wheel speaks of the wheel', () => {
  assert.deepEqual(words.lesson(bringing(2), 'say'), { key: 'pip-hook.sayWheel' });
  assert.deepEqual(words.lesson(bringing(2), 'win'), { key: 'pip-hook.winWheel' });
});

test('Dutch and English have the same short lines', () => {
  const { nl, en } = hook.messages;
  assert.deepEqual(Object.keys(nl), Object.keys(en));
  for (const line of [...Object.values(nl), ...Object.values(en)]) assert.ok(line.split(' ').length <= 6, line);
});

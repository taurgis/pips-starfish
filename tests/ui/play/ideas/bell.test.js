// What Pip says about the ship's bell (docs/onboarding.md section 5).
import assert from 'node:assert/strict';
import test from 'node:test';
import { createSession } from '../../../../src/core/session.js';
import { createWords } from '../../../../src/ui/play/coach-words.js';
import { bell } from '../../../../src/ui/play/ideas/bell.js';
import { BOARDS } from '../../../render/scene/ideas/bell-boards.mjs';

const level = { ...BOARDS[0], lesson: { idea: 'bell' } };
const words = createWords([bell]);

test('the level that brings the bell says so at the start and on the card', () => {
  assert.equal(words.ideaOf(level), 'bell');
  assert.deepEqual(words.lesson(level, 'say'), { key: 'pip-bell.say' });
  assert.deepEqual(words.lesson(level, 'win'), { key: 'pip-bell.win' });
});

test('he says it has rung after the move that rings it, and after no other', () => {
  const session = createSession(level);
  const said = level.plan.map((move) => {
    const turn = session.play(move);
    return { rang: turn.events.some((one) => one.idea === 'bell'), remark: words.remark(level, turn)?.words.key };
  });
  assert.equal(said.filter((one) => one.rang).length, 1);
  for (const { rang, remark } of said) assert.equal(remark === 'pip-bell.rung', rang);
});

test('a bell that has not rung has its own words when the level is lost', () => {
  assert.deepEqual(words.stuck(level, 'bell'), { key: 'pip-bell.stuck' });
});

test('Dutch and English have the same short lines', () => {
  const { nl, en } = bell.messages;
  assert.deepEqual(Object.keys(nl), Object.keys(en));
  for (const line of [...Object.values(nl), ...Object.values(en)]) assert.ok(line.split(' ').length <= 9, line);
});

// What Pip says about the sleeper (docs/onboarding.md section 5).
import assert from 'node:assert/strict';
import test from 'node:test';
import { EXAMPLES } from '../../../../docs/reference/rules/levels.mjs';
import { createSession } from '../../../../src/core/session.js';
import { LEVELS } from '../../../../src/levels/index.js';
import { createWords } from '../../../../src/ui/play/coach-words.js';
import { sleeper } from '../../../../src/ui/play/ideas/sleeper.js';

const level = { ...EXAMPLES.find((one) => one.example === 'sleeper'), lesson: { idea: 'sleeper' } };
const words = createWords([sleeper]);

test('the level that brings her says so at the start and on the card', () => {
  assert.equal(words.ideaOf(level), 'sleeper');
  assert.deepEqual(words.lesson(level, 'say'), { key: 'pip-sleeper.say' });
  assert.deepEqual(words.lesson(level, 'win'), { key: 'pip-sleeper.win' });
});

test('he says good morning after the move that wakes her, and not after another', () => {
  const session = createSession(level);
  const said = level.plan.map((move) => {
    const turn = session.play(move);
    return { woke: turn.woken.length > 0, remark: words.remark(level, turn)?.words.key };
  });
  assert.equal(said.filter((one) => one.woke).length, 1);
  for (const { woke, remark } of said) assert.equal(remark === 'pip-sleeper.woken', woke);
});

test('a tap on her says how she wakes, and a level without her has none of these', () => {
  assert.deepEqual(words.refused(level, 'asleep'), { key: 'pip-sleeper.asleep' });
  assert.deepEqual(words.refused(level, 'covered'), { key: 'coach.refused.covered' });
  assert.equal(sleeper.uses(EXAMPLES.find((one) => one.example === 'current')), false);
});

test('the level in which the moon first meets her has lines of its own', () => {
  const first = LEVELS.find((one) => one.moon && one.asleep?.length);
  assert.equal(first.role, 'show');
  for (const [moment, key] of [['say', 'tideSay'], ['win', 'tideWin']]) {
    assert.deepEqual(words.lesson(first, moment), { key: `pip-sleeper.${key}` });
    for (const texts of Object.values(sleeper.messages)) assert.ok(texts[key]);
  }
});

test('Dutch and English have the same short lines', () => {
  const { nl, en } = sleeper.messages;
  assert.deepEqual(Object.keys(nl), Object.keys(en));
  for (const line of [...Object.values(nl), ...Object.values(en)]) assert.ok(line.split(' ').length <= 6, line);
});

/** The names of the buttons over the board: every level, every language, and no two alike. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { through } from '../../../src/core/cover.js';
import { createSession } from '../../../src/core/session.js';
import { LOCALE_IDS, setLocale, t } from '../../../src/i18n/index.js';
import { LEVELS } from '../../../src/levels/index.js';
import { boardStops, gridOf, happened } from '../../../src/ui/play/board-names.js';

const at = () => ({ x: 0, y: 0 });

function stopsOf(session, lifted) {
  return boardStops({
    level: session.level, state: session.state, open: session.open, lifted,
    canLift: (hole) => session.canLift(hole), holds: (hole) => through(session.level, session.state, hole), at,
  });
}

test('every hole of every level has a row and a place of its own', () => {
  for (const level of LEVELS) {
    const grid = gridOf(level);
    const seen = new Set(grid.map(({ row, place }) => `${row}-${place}`));
    assert.equal(seen.size, level.holes.length, `level ${level.id}`);
  }
});

test('every level has a name of its own for every button, with a starfish up too', (test_) => {
  test_.after(() => setLocale('en'));
  setLocale('nl');
  for (const level of LEVELS) {
    const session = createSession(level);
    const lifted = session.state.stars.find((hole) => session.canLift(hole)) ?? null;
    for (const up of [null, lifted]) {
      const names = stopsOf(session, up).map((stop) => stop.name);
      assert.equal(new Set(names).size, names.length, `level ${level.id}: ${names.join(' / ')}`);
    }
  }
});

test('every language names every level, with nothing left unfilled', (test_) => {
  test_.after(() => setLocale('en'));
  for (const locale of LOCALE_IDS) {
    setLocale(locale);
    const words = [t('board.board'), t('board.back'), t('board.picked', { n: 2 })];
    for (const level of LEVELS) {
      const session = createSession(level);
      const lifted = session.state.stars.find((hole) => session.canLift(hole)) ?? null;
      words.push(...stopsOf(session, lifted).map((stop) => stop.name));
      const before = session.state;
      if (session.play(level.plan[0])) words.push(happened(level, before, session.state));
    }
    for (const word of words) assert.doesNotMatch(word, /[{}]|board\./, `${locale}: ${word}`);
  }
});

test('a name says the place, then what is there, then what holds it', (test_) => {
  test_.after(() => setLocale('en'));
  setLocale('en');
  const session = createSession(LEVELS[0]);
  const [first] = stopsOf(session, null);
  assert.equal(first.name, 'Row 2, place 1: starfish with wood', 'the top row has no starfish here');
  const up = stopsOf(session, session.state.stars[0]);
  assert.ok(up.some((stop) => stop.name.endsWith(', lifted')));
  assert.ok(up.some((stop) => stop.name.endsWith(': empty hole')), 'the free holes are buttons while one is up');
  assert.ok(!stopsOf(session, null).some((stop) => stop.name.endsWith('empty hole')));
});

test('after a move it is said what left and what turned', (test_) => {
  test_.after(() => setLocale('en'));
  setLocale('en');
  const level = LEVELS[0];
  const session = createSession(level);
  const did = level.plan.map((move) => {
    const before = session.state;
    session.play(move);
    return happened(level, before, session.state);
  });
  assert.deepEqual(did, ['Moved', 'Gone: wood']);
});

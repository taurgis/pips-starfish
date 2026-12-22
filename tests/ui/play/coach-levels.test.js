/** Levels 1 to 10 as Pip talks a child through them (docs/onboarding.md sections 2 and 3). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSession } from '../../../src/core/session.js';
import { t, setLocale } from '../../../src/i18n/index.js';
import messages from '../../../src/ui/play/coach-messages.js';
import { ANIMALS } from '../../../src/shared/animals.js';
import { level, play } from './coach-harness.js';

/** A child that does every level by its plan, and keeps what it learned. */
function child() {
  let known = {};
  return (id) => {
    const at = play(id, { known });
    const heard = [at.said()];
    for (const move of level(id).plan) {
      at.move(move);
      heard.push(at.said());
    }
    const { line } = at.card();
    known = at.saved;
    return { heard: heard.filter(Boolean), line: line.key, at };
  };
}

test('every level has its line at the start and on the card, and the animal is free', () => {
  const solve = child();
  for (let id = 1; id <= 10; id += 1) {
    const { heard, line } = solve(id);
    assert.equal(heard[0], `coach.level${id}.say`);
    assert.equal(heard.at(-1), `coach.free.${level(id).animal}`);
    assert.equal(line, `coach.level${id}.win`);
  }
});

test('a child that succeeds hears less: a known idea gets no remarks', () => {
  const solve = child();
  solve(1);
  solve(2);
  const later = solve(3).heard;
  assert.ok(!later.some((key) => key === 'coach.while.up' || key === 'coach.while.down'), later.join());
});

test('level 1: the hand shows a starfish, then a hole, and is gone after the first move', () => {
  const at = play(1);
  assert.deepEqual(at.hands().at(-1), { star: 0 });
  at.lift(0);
  assert.deepEqual(at.hands().at(-1), { hole: 2 });
  assert.equal(at.said(), 'coach.pick');
  at.putBack();
  assert.deepEqual(at.hands().at(-1), { star: 0 });
  assert.equal(at.said(), 'coach.level1.say');
  at.move(level(1).plan[0]);
  assert.equal(at.hands().at(-1), null);
});

test('a piece that leaves is named after the picture, while wood and iron are new', () => {
  const at = play(3);
  const [first, second] = level(3).plan;
  at.move(first);
  at.move(second);
  assert.equal(at.said(), 'coach.while.down');
});

test('level 4: the wood closes the only hole, the moon pulses, and the sea is named', () => {
  const at = play(4);
  const [first, moon] = level(4).plan;
  at.move(first);
  assert.equal(at.session.open.length, 0);
  assert.equal(at.said(), 'coach.noHole');
  assert.equal(at.coach.pulse, 'moon');
  at.move(moon);
  assert.equal(at.said(), 'coach.while.ebb');
  assert.equal(at.coach.pulse, null);
  at.undo();
  at.wait(3);
  assert.equal(at.said(), 'coach.noHole', 'and again after a step back');
});

/** The shortest way from the start to a position that cannot be won any more. */
function losingWay(id) {
  const session = createSession(level(id));
  while (!session.think(100)) { /* to the end */ }
  const queue = [[]];
  while (queue.length) {
    const way = queue.shift();
    for (const move of way) session.play(move);
    const lost = session.hopeless === true;
    const next = session.state.stars.flatMap((from) => session.open.map((to) => ({ from, to })));
    for (let i = 0; i < way.length; i += 1) session.undo();
    if (lost) return way;
    if (way.length < 5) queue.push(...next.map((move) => [...way, move]));
  }
  return null;
}

test('level 3, stuck: the line, Step back lit, and the first time ever a hand on it', () => {
  const losing = losingWay(3);
  assert.ok(losing);
  const before = losing.slice(0, -1);
  const last = losing.at(-1);
  const at = play(3);
  for (const move of before) at.move(move);
  at.move(last);
  assert.equal(at.said(), 'coach.stuck');
  assert.equal(at.coach.line.mood, 'oops');
  assert.equal(at.coach.pulse, 'undo');
  assert.equal(at.coach.point, 'undo');
  at.undo();
  assert.equal(at.said(), null);
  assert.equal(at.coach.pulse, null);
  assert.equal(at.coach.point, null);
  at.move(last);
  assert.equal(at.said(), 'coach.stuck', 'always');
  assert.equal(at.coach.point, null, 'the hand only once');
});

test('a tap on Pip when it is lost: a step back, never a move', () => {
  const at = play(3);
  for (const move of losingWay(3)) at.move(move);
  at.coach.askPip();
  assert.deepEqual(at.calls.filter(([name]) => name === 'help'), [['help', 'back']]);
  assert.equal(at.said(), 'coach.stuck');
});

test('help from the start of a level: a piece, a starfish, then Pip makes the move', () => {
  const at = play(7);
  at.coach.askPip();
  assert.equal(at.said(), 'coach.help.piece');
  at.coach.askPip();
  assert.equal(at.said(), 'coach.help.star');
  at.coach.askPip();
  assert.equal(at.said(), 'coach.help.move');
  at.land();
  assert.equal(at.session.turns, 1);
  assert.equal(at.said(), 'coach.help.move');
});

test('a covered hole gets its words while that is new', () => {
  const at = play(3);
  at.coach.refused('covered');
  assert.equal(at.said(), 'coach.refused.covered');
  const known = play(3, { known: { cover: 2 } });
  known.coach.hopeless(false);
  known.wait(10);
  known.coach.refused('covered');
  assert.equal(known.said(), null);
});

test('a solved level that is played again is quiet at the start', () => {
  const at = play(1, { isNew: false });
  assert.equal(at.said(), null);
  assert.deepEqual(at.hands().filter(Boolean), []);
});

/** Every text of a language, with its key. */
const texts = (node, path = []) => (typeof node === 'string'
  ? [[path.join('.'), node]]
  : Object.entries(node).flatMap(([key, inner]) => texts(inner, [...path, key])));

test('the words: the same keys in both languages, short, and nothing is ever wrong', () => {
  const [nl, en] = ['nl', 'en'].map((id) => texts(messages[id]));
  assert.deepEqual(nl.map(([key]) => key), en.map(([key]) => key));
  for (const [key, text] of [...nl, ...en]) {
    assert.ok(text.split(/\s+/).length <= 12, `${key}: ${text}`);
    assert.doesNotMatch(text, /\bfout\b|\bwrong\b/i, key);
  }
});

test('every animal has its line', () => {
  setLocale('nl');
  for (const { name } of ANIMALS) assert.notEqual(t(`coach.free.${name}`), `coach.free.${name}`);
});

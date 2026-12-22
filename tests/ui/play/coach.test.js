/** Pip's coach: every row of docs/onboarding.md section 4. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { QUIET } from '../../../src/ui/play/coach-visit.js';
import { alone, level, turn } from './coach-harness.js';

const card = { isNew: true, last: false, rest: null, earned: null, other: null };
const knownCalls = (at) => at.calls.filter(([name]) => name === 'known').map(([, ...rest]) => rest);

test('solved without help, and hopeless at most once: the number goes up by one', () => {
  const after = (before, known = 1) => {
    const at = alone(3, { known: { cover: known, stepback: 1 } });
    before(at.coach);
    at.coach.solved(card);
    return at.saved.cover;
  };
  assert.equal(after(() => {}), 2);
  assert.equal(after((coach) => { coach.hopeless(true); coach.hopeless(false); }), 2);
  assert.equal(after((coach) => { for (let i = 0; i < 2; i += 1) { coach.hopeless(true); coach.hopeless(false); } }), 1);
  assert.equal(after((coach) => coach.askPip()), 1, 'with help');
  assert.equal(after(() => {}, 9), 9, 'never past nine');
});

test('it is counted once, also when the card is asked twice', () => {
  const at = alone(4);
  at.coach.solved(card);
  at.coach.solved(card);
  assert.deepEqual(knownCalls(at), [['moon', 1]]);
});

test('no hole is open, there is a moon and it is fresh: the moon pulses and Pip says it at once', () => {
  const at = alone(4);
  at.turned(turn('closed'), false, 0);
  assert.equal(at.said(), 'coach.noHole');
  assert.equal(at.coach.pulse, 'moon');
  assert.deepEqual(at.helps(), [], 'that is no step of help');

  const known = alone(4, { known: { moon: 2 } });
  known.turned(turn('closed'), false, 0);
  assert.equal(known.said(), null);
  assert.equal(known.coach.pulse, null);
});

test('the same after a step back to where no hole is open', () => {
  const at = alone(4);
  at.turned(turn('closed'), false, 0);
  at.turned(turn('ebb', { moon: true, sea: 'ebb' }), false, 1);
  assert.equal(at.said(), 'coach.while.ebb');
  assert.equal(at.coach.pulse, null);
  at.sync({ canUndo: true, open: 0 });
  at.wait(3);
  assert.equal(at.said(), 'coach.noHole');
  assert.equal(at.coach.pulse, 'moon');
});

test('a tap that finds no open hole makes the moon pulse, fresh or not', () => {
  const at = alone(4, { known: { moon: 5 } });
  at.sync({ lifted: true, open: 0 });
  at.coach.refused('full');
  assert.equal(at.coach.pulse, 'moon');
  assert.notEqual(at.said(), 'coach.noHole', 'a known moon needs no words');
});

test('the same position for the third time: step 1 by itself, once, and one less known', () => {
  const at = alone(6, { known: { moon: 2 } });
  at.turned(turn('a'));
  at.turned(turn('start', { from: 'a' }), true);
  at.turned(turn('a'), true);
  assert.deepEqual(at.helps(), []);
  at.turned(turn('start', { from: 'a' }), true);
  assert.deepEqual(at.helps(), [1]);
  assert.equal(at.said(), 'coach.help.piece');
  assert.deepEqual(knownCalls(at), [['moon', 1]]);
});

test('eight moves without a new position is wandering too', () => {
  const at = alone(6);
  for (let i = 0; i < 7; i += 1) at.turned(turn(`p${i}`), true);
  assert.deepEqual(at.helps(), []);
  at.turned(turn('p7'), true);
  assert.deepEqual(at.helps(), [1]);
});

test('a new position starts the count of eight again', () => {
  const at = alone(6);
  for (let i = 0; i < 7; i += 1) at.turned(turn(`p${i}`), true);
  at.turned(turn('new'), false);
  for (let i = 0; i < 7; i += 1) at.turned(turn(`q${i}`), true);
  assert.deepEqual(at.helps(), []);
});

test('still wandering: step 2, then only Pip\'s sign, and step 3 waits for a tap', () => {
  const at = alone(6, { known: { moon: 3 } });
  const round = () => { for (let i = 0; i < 8; i += 1) at.turned(turn(`p${i}`), true); };
  round();
  assert.deepEqual(at.helps(), [1]);
  round();
  assert.deepEqual(at.helps(), [1, 1, 2], 'help started over after the move, so it is asked twice');
  assert.equal(at.said(), 'coach.help.star');
  assert.deepEqual(knownCalls(at), [['moon', 2]], 'once per level');
  round();
  assert.equal(at.coach.pulse, 'help');
  round();
  assert.ok(!at.helps().includes(3), 'never by itself');
});

test('when the move that help shows is the moon, its button pulses', () => {
  const at = alone(6, { move: { moon: true } });
  at.coach.askPip();
  at.coach.askPip();
  assert.equal(at.said(), 'coach.help.moon');
  assert.equal(at.coach.pulse, 'moon');
});

test('a fresh idea: step 1 after 8 seconds, step 2 after 16 more, then Pip calls', () => {
  const at = alone(6);
  at.turned(turn('a'));
  at.wait(QUIET.fresh[0] - 1);
  assert.deepEqual(at.helps(), []);
  at.wait(1.2);
  assert.deepEqual(at.helps(), [1]);
  at.wait(16 - 1);
  assert.deepEqual(at.helps(), [1]);
  at.wait(1.2);
  assert.deepEqual(at.helps(), [1, 2]);
  at.wait(200);
  assert.deepEqual(at.helps(), [1, 2], 'step 3 never comes unasked');
  assert.equal(at.coach.pulse, 'help');
});

test('a known idea: only step 1, after 30 seconds', () => {
  const at = alone(6, { known: { moon: 2 } });
  at.turned(turn('a'));
  at.wait(29);
  assert.deepEqual(at.helps(), []);
  at.wait(1.2);
  assert.deepEqual(at.helps(), [1]);
  at.wait(200);
  assert.deepEqual(at.helps(), [1]);
  assert.equal(at.coach.pulse, null);
});

test('before the first move there is no help, only the line again', () => {
  const at = alone(6);
  at.wait(7.5);
  assert.equal(at.said(), null, 'the line has gone');
  at.wait(1);
  assert.equal(at.said(), 'coach.level6.say');
  at.wait(200);
  assert.deepEqual(at.helps(), []);
  assert.deepEqual(at.calls.filter(([name]) => name === 'hand'), []);
});

test('before the first move of level 1 the hand comes at once', () => {
  const at = alone(1);
  assert.deepEqual(at.calls[0], ['hand', { star: 0 }]);
  at.wait(3.2);
  assert.equal(at.calls.filter(([name]) => name === 'hand').length >= 3, true, 'and comes back after a tap on nothing');
});

test('a level that arrives, and an animal on its way out, are not silence', () => {
  const at = alone(6);
  at.turned(turn('a'));
  at.coach.hold(true);
  at.wait(60);
  at.coach.hold(false);
  assert.deepEqual(at.helps(), []);
  at.coach.freeing('crab');
  at.wait(60);
  assert.deepEqual(at.helps(), []);
  assert.equal(at.said(), 'coach.free.crab');
});

test('a tap on Pip is the next step, always', () => {
  const at = alone(1, { known: { kinds: 5 }, isNew: false });
  at.coach.askPip();
  assert.equal(at.said(), 'coach.help.piece');
  at.coach.askPip();
  assert.equal(at.said(), 'coach.help.star');
  at.coach.askPip();
  assert.equal(at.said(), 'coach.help.move');
  assert.deepEqual(at.helps(), [1, 2, 3]);
});

test('what Pip says about his own move stays, and does not count as wandering', () => {
  const at = alone(6);
  for (let i = 0; i < 3; i += 1) at.coach.askPip();
  // The game told of Pip's move inside the tap, so only its picture is still to come.
  at.coach.turned(turn('pips'), true);
  assert.equal(at.said(), 'coach.help.move');
  for (let i = 0; i < 7; i += 1) at.turned(turn(`p${i}`), true);
  assert.deepEqual(at.helps(), [1, 2, 3]);
});

test('tapping the moon back and forth is no mistake, but five taps twice is wandering', () => {
  const at = alone(4, { known: { moon: 2 } });
  const moons = (n) => { for (let i = 0; i < n; i += 1) at.turned(turn(`m${i % 2}`, { moon: true }), true); };
  moons(9);
  assert.deepEqual(at.helps(), []);
  moons(1);
  assert.deepEqual(at.helps(), [1]);
});

test('another move in between starts the five taps again', () => {
  const at = alone(4);
  for (let i = 0; i < 3; i += 1) {
    for (let k = 0; k < 4; k += 1) at.turned(turn('m', { moon: true }), true);
    at.turned(turn(`p${i}`), false);
  }
  assert.deepEqual(at.helps(), []);
});

test('a level that is left and taken up again keeps what was given', () => {
  const at = alone(6);
  at.coach.askPip();
  at.coach.askPip();
  at.coach.stop();
  at.coach.start(level(6), { resumed: true, isNew: true, canHelp: true });
  at.sync({ canUndo: true });
  at.turned(turn('a'));
  at.wait(30);
  at.coach.solved(card);
  assert.equal(at.saved.moon, undefined, 'it was helped');
});

test('a later idea adds its own words', () => {
  const bell = {
    name: 'bell', uses: (on) => Boolean(on.bell),
    messages: { nl: { say: 'Luid de bel!', stuck: 'De bel zweeg.' }, en: { say: 'Ring the bell!' } },
    say: () => ({ key: 'say' }),
    win: () => ({ key: 'win' }),
    turned: (made) => (made.events.length ? { key: 'rung' } : null),
    hopeless: () => ({ key: 'stuck' }),
    help: (help) => (help.step === 1 ? { key: 'look' } : null),
  };
  const on = { ...level(6), id: 21, bell: [0, 0], lesson: { idea: 'bell' } };
  const at = alone(6, { on, ideas: [bell] });
  assert.equal(at.said(), 'pip-bell.say');
  at.turned({ ...turn('a'), events: [{ idea: 'bell', type: 'ring' }] });
  assert.equal(at.said(), 'pip-bell.rung');
  at.coach.askPip();
  assert.equal(at.said(), 'pip-bell.look');
  at.coach.hopeless(true, 'bell');
  assert.equal(at.said(), 'pip-bell.stuck');
  assert.equal(at.coach.solved(card).line.key, 'pip-bell.win');
  assert.equal(at.saved.bell, undefined);
});

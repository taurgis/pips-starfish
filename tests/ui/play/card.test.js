/** The card after a level, and what it asks of the board. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { level, open, result, state } from './harness.js';

function solved(extra = {}, options = {}) {
  const at = open(options);
  at.ui.start(level(), false, false);
  at.ui.sync(state());
  at.ui.solved(result(extra));
  return at;
}

const card = (at) => at.byClass('play-card');

test('the card has a large Next and a small Again, and the buttons below are gone', () => {
  const at = solved();
  assert.equal(at.byClass('play-bottom').hidden, true);
  assert.equal(at.find('help').hidden, true);
  assert.match(at.words(card(at)), /Hooray/);
  assert.equal(at.find('other'), null);
  assert.equal(at.browser.document.activeElement, at.find('next'));
  at.find('next').click();
  at.find('again').click();
  assert.equal(at.called('next').length, 1);
  assert.equal(at.called('again').length, 1);
  assert.deepEqual(at.called('say').at(-1), ['Hooray!', 'cheer']);
});

test('the other open level is a small second button', () => {
  const at = solved({ other: 9 });
  assert.match(at.words(at.find('other')), /Level 9/);
  at.find('other').click();
  assert.equal(at.called('other').length, 1);
});

test('after the last level the way on is the sea map', () => {
  const at = solved({ last: true, other: 9 });
  assert.match(at.words(card(at)), /whole coast/);
  assert.equal(at.find('other'), null);
  at.find('next').click();
  assert.equal(at.called('map').length, 1);
});

test('a break is a nudge: playing goes on', () => {
  const at = solved({ rest: 'break' });
  assert.match(at.words(card(at)), /Stretch/);
  assert.ok(at.find('next'));
});

test('a used-up day: Pip is tired, the way home, and a grown-up can give more time', () => {
  const at = solved({ rest: 'limit', other: 9 });
  assert.match(at.words(card(at)), /Pip is tired/);
  assert.equal(at.find('next'), null);
  assert.equal(at.find('again'), null);
  assert.equal(at.find('other'), null);
  assert.deepEqual(at.called('say').at(-1), ['Pip is tired. Rest now.', 'tired']);
  at.find('home').click();
  at.find('more-time').click();
  const [[granted]] = at.called('moreTime');
  assert.equal(at.find('next'), null, 'the sum comes first');
  granted();
  assert.match(at.words(card(at)), /Added 15 minutes/);
  assert.ok(at.find('next'));
  assert.equal(at.browser.document.activeElement, at.find('next'));
});

test('the coach gives the heading and the line, and the line reads aloud', () => {
  const coach = () => ({
    line: null, pulse: null,
    start() {}, sync() {}, turned() {}, refused() {}, hopeless() {}, freeing() {}, askPip() {}, say() {}, sayAfter() {},
    hold() {}, update: () => false, stop() {},
    solved: () => ({ title: 'play.map', line: { key: 'play.level', vars: { n: 2 }, mood: 'wave' } }),
  });
  const at = solved({}, { coach, read: true });
  assert.match(at.words(card(at)), /^Sea map\|Level 2\|/);
  at.find('read-aloud').click();
  assert.deepEqual(at.called('read'), [['Level 2']]);
  assert.deepEqual(at.called('say').at(-1), ['Level 2', 'wave']);
});

test('the card asks the board for room: below on an upright screen, at its side on a wide one', () => {
  const at = solved();
  const screen = at.byClass('play');
  const node = card(at);
  Object.assign(screen, { clientWidth: 375, clientHeight: 667 });
  Object.assign(node, { offsetLeft: 10, offsetTop: 500, offsetWidth: 355 });
  assert.deepEqual(at.ui.covers(), { bottom: 167 });
  Object.assign(screen, { clientWidth: 1024, clientHeight: 768 });
  Object.assign(node, { offsetLeft: 742, offsetTop: 540, offsetWidth: 272 });
  assert.deepEqual(at.ui.covers(), { right: 282 });
  Object.assign(node, { offsetLeft: 10 });
  assert.deepEqual(at.ui.covers(), { left: 282 });
});

test('a change to the level takes the card away', () => {
  const at = solved();
  at.ui.sync(state());
  assert.equal(card(at), null);
  assert.equal(at.ui.covers(), null);
  assert.equal(at.byClass('play-bottom').hidden, false);
});

test('the card waits for a quiet moment before its buttons answer a finger', () => {
  const at = solved();
  const waits = () => card(at).classList.contains('play-card--wait');
  const tap = () => at.browser.document.dispatch('pointerdown', {});
  assert.equal(waits(), true);
  at.ui.update(0.4);
  tap();
  at.ui.update(0.4);
  assert.equal(waits(), true, 'a tap starts the wait again');
  at.ui.update(0.2);
  assert.equal(waits(), false);
  at.ui.solved(result());
  for (let i = 0; i < 10; i += 1) {
    tap();
    at.ui.update(0.3);
  }
  assert.equal(waits(), false, 'but not for ever');
});

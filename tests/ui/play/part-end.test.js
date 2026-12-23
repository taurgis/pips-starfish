/** The two lasting rewards on the play screen: a finished part and a treasure. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { level, open, result, state } from './harness.js';

const tick = () => new Promise((resolve) => { setImmediate(resolve); });

function solved(extra = {}) {
  const at = open();
  const pictures = [];
  /** @type {any} */ (at.callbacks).showPart = (parent, part, everyone) => {
    const picture = { parent, part, everyone, stopped: false };
    pictures.push(picture);
    return () => { picture.stopped = true; };
  };
  at.ui.start(level(), false, false);
  at.ui.sync(state());
  at.ui.solved(result(extra));
  return Object.assign(at, { pictures });
}

const card = (at) => at.byClass('play-card');
const inCard = (at) => [...card(at).walk()];
const ways = (at) => inCard(at).filter((node) => node.className.split(' ').includes('play-way'));
const treasures = (at) => inCard(at).filter((node) => node.getAttribute('class')?.includes('play-treasure'));

test('an ordinary level shows the ordinary card, without a picture or a treasure', async () => {
  const at = solved();
  await tick();
  assert.equal(at.byClass('play-card--part'), null);
  assert.equal(treasures(at).length, 0);
  assert.equal(at.pictures.length, 0);
  assert.match(at.words(card(at)), /Hooray/);
});

test('the end of a part: its animal swims to the pool, and two ways on of one kind', async () => {
  const at = solved({ earned: { part: 1 } });
  await tick();
  assert.ok(at.byClass('play-card--part'));
  assert.deepEqual([at.pictures.length, at.pictures[0].part], [1, 1]);
  assert.match(at.words(card(at)), /octopus/i);
  assert.equal(at.called('say').at(-1)[1], 'wave', 'Pip waves it in');
  const [home, next] = ways(at);
  assert.deepEqual([home.getAttribute('data-key'), next.getAttribute('data-key')], ['home', 'next']);
  assert.equal(home.className, next.className, 'neither is made to look like the thing to do');
  assert.equal(at.find('again'), null);
  home.click();
  next.click();
  assert.deepEqual([at.called('home').length, at.called('next').length], [1, 1]);
  at.ui.start(level(8), false, false);
  assert.equal(at.pictures[0].stopped, true);
});

test('after the last live part the way on is the sea map, and a second of a kind is little', () => {
  const at = solved({ earned: { part: 11 }, last: true, more: true });
  assert.match(at.words(card(at)), /little one/i);
  assert.match(at.words(card(at)), /along the coast/i);
  at.find('next').click();
  assert.equal(at.called('map').length, 1);
});

test('the end of the journey: the whole coast is free, everybody is in the picture, and no way onward', async () => {
  const at = solved({ earned: { part: 20 }, last: true, more: false });
  await tick();
  assert.match(at.words(card(at)), /whole coast is free/i);
  assert.match(at.words(card(at)), /all the animals/i);
  assert.doesNotMatch(at.words(card(at)), /along the coast/i);
  assert.equal(at.pictures[0].everyone, true);
  assert.equal(at.called('say').at(-1)[1], 'cheer');
  assert.deepEqual(ways(at).map((node) => node.getAttribute('data-key')), ['home', 'next']);
  at.find('next').click();
  assert.deepEqual([at.called('map').length, at.called('next').length], [1, 0]);
});

test('a used-up day: no way on until a grown-up gives more time', async () => {
  const at = solved({ earned: { part: 1 }, rest: 'limit' });
  await tick();
  assert.match(at.words(card(at)), /Pip is tired/);
  assert.equal(at.find('next'), null);
  at.find('more-time').click();
  at.called('moreTime')[0][0]();
  assert.ok(at.find('next'));
});

test('a card that goes at once never starts its picture', async () => {
  const at = solved({ earned: { part: 1 } });
  at.ui.start(level(8), false, false);
  await tick();
  assert.equal(at.pictures.length, 0);
});

test('a treasure: the card says what the child did, and Pip says it', () => {
  const at = solved({ earned: { feat: 'shortest' } });
  assert.ok(treasures(at).length);
  assert.match(at.words(card(at)), /shortest way/i);
  assert.ok(at.find('next'));
  assert.match(at.called('say').at(-1)[0], /shortest way/i);
});

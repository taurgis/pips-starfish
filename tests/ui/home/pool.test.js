/** The pool screen: only what was earned, what each was for, and the moon. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { open, upTo } from './harness.js';

function pool(state) {
  const at = open(state);
  at.home.open('pool');
  return at;
}
/** The words of the bubble. */
const said = (at) => at.byClass('home-pool-line')[0].textContent;
const things = (at) => at.byClass('home-pool-thing').map((node) => node.getAttribute('data-key'));

test('the button for the pool comes with the first animal or the first treasure', () => {
  const nothing = open({ solved: upTo(9) });
  nothing.home.open('start');
  assert.equal(nothing.find('pool'), null);
  for (const state of [{ solved: upTo(10) }, { solved: [3], feats: ['own'] }]) {
    const at = open(state);
    at.home.open('start');
    assert.ok(at.find('pool'), JSON.stringify(state));
  }
});

test('only what is there: no counts and no places for what is missing', () => {
  const at = pool({ solved: upTo(25), feats: ['moon'] });
  assert.deepEqual(things(at), ['thing-octopus', 'thing-crab', 'thing-treasure:moon']);
  assert.equal(at.all().some((node) => node.children.length === 0 && /\d/.test(node.textContent)), false, 'no number before a tap');
  assert.equal(at.find('say').hidden, true);
});

test('a tap says what it was for, and the moon turns the tide', () => {
  const at = pool({ solved: upTo(10), feats: ['moon'] });
  at.tap('thing-octopus');
  assert.match(said(at), /level 1 .*10/);
  at.tap('thing-treasure:moon');
  assert.match(said(at), /maan/i);
  assert.deepEqual(at.called('sfx').map(([, name]) => name), ['animal-grip', 'treasure']);
  const moon = at.find('moon');
  const before = moon.getAttribute('data-sea');
  at.tap('moon');
  assert.notEqual(moon.getAttribute('data-sea'), before);
  at.tap('moon');
  assert.equal(moon.getAttribute('data-sea'), before);
});

test('what was earned last greets the child', () => {
  const at = pool({ solved: upTo(10), feats: ['own'], newest: { feat: 'own' } });
  assert.equal(at.find('say').hidden, false);
  assert.match(said(at), /eigen weg/i);
});

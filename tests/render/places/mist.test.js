/** "Extra clear": the engine widens every light edge by 1.7, which would cut these figures up. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { placeOf } from '../../../src/render/places/mist.js';

/** A place as `kit.js` gives it, as far as the mist reads it. */
const place = /** @type {any} */ ({ sea: { shallow: 0x80e0f0, deep: 0x206080 }, mist: { lift: 0.3, strength: 0.3, grey: 0.15 } });
/** As wide as the engine draws it. */
const drawn = (preset, clear) => (placeOf(place, preset, clear).line?.edge ?? 0) * (clear ? 1.7 : 1);

test('the light edge ends a quarter wider, and on Battery saver as wide as it was', () => {
  assert.equal((drawn('high', true) / drawn('high', false)).toFixed(2), '1.26');
  assert.equal((drawn('saver', true) / drawn('saver', false)).toFixed(2), '1.00');
});

test('the surroundings fade into the sea itself, not towards white', () => {
  assert.equal(placeOf(place, 'high', true).extraMist?.color, '#5fafc3');
});

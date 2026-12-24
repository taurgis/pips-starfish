/** The painted land (render/land): every place has one, lit and hazed, and far behind the board. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { landGeometry } from '../../../src/render/land/index.js';
import { PARTS } from '../../../src/shared/campaign.js';

for (const place of new Set(PARTS)) {
  test(`${place}: a land with colour and haze for every corner, and nothing in front of z -5`, () => {
    for (const options of [{}, { wide: 6, step: 0.4, near: 3, veil: (x) => (x > 0 ? 0.3 : 0) }]) {
      const geometry = landGeometry(place, options);
      const { position, color, haze } = geometry.attributes;
      assert.ok(position.count > 300);
      assert.equal(color.count, position.count);
      assert.equal(haze.count, position.count);
      for (let i = 0; i < position.count; i++) {
        assert.ok(position.getZ(i) < -5, `${position.getZ(i)}`);
        assert.ok(haze.getX(i) >= 0 && haze.getX(i) <= 1);
        assert.ok(Number.isFinite(position.getX(i) + position.getY(i) + color.getX(i) + color.getY(i) + color.getZ(i)));
      }
      geometry.dispose();
    }
  });
}

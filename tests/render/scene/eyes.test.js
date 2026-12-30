/**
 * @file The pieces keep an animal in, and the child still sees who it is: its eyes are free as a
 * level opens. The level check reads that from a table of two spots; this measures the figures.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAnimal, KINDS } from '../../../src/render/animals/index.js';
import { DEPTH, FLOOR } from '../../../src/render/places/anchors.js';
import { LEVELS } from '../../../src/levels/index.js';
import { eyesOf } from '../../../tools/levels/porthole.js';
import { eyesHidden, eyesOfMesh } from './eyes-measure.mjs';
import { casesOf } from 'pips-engine/testing/part.mjs';

/** How far the table may be from a figure. */
const OFF = 0.04;
/** How much of an eye may be behind something. */
const HALF_AN_EYE = 0.5;

const middle = (all, k) => (Math.min(...all.map((v) => v[k])) + Math.max(...all.map((v) => v[k]))) / 2;

test('the level check looks for each eye where the figure has it', () => {
  for (const name of Object.keys(KINDS)) {
    // To the left of the middle and to the right of it: some lie the other way round.
    for (const side of [-1, 1]) {
      const animal = createAnimal(name, { preset: 'high', at: [side, 0, DEPTH.glass], floor: FLOOR });
      animal.pose('wait', 0);
      animal.object.updateMatrixWorld(true);
      const found = eyesOfMesh(animal.object.getObjectByName('animal'), name)
        .map((all) => [middle(all, 0), middle(all, 1)]).sort((a, b) => a[0] - b[0]);
      const told = eyesOf(/** @type {any} */ ({ animal: name }), [side, 0, 1]).sort((a, b) => a[0] - b[0]);
      told.forEach(([x, y], i) => {
        const off = Math.hypot(x - found[i][0], y - found[i][1]);
        assert.ok(off < OFF, `${name} at ${side}: eye ${i} is at ${(found[i][0] - side).toFixed(2)}, ${found[i][1].toFixed(2)}`);
      });
      animal.dispose();
    }
  }
});

test('as a level opens, no eye is more than half behind a piece or a starfish', () => {
  const hidden = casesOf(import.meta.url, LEVELS, 8)
    .map((level) => ({ id: level.id, share: Math.max(...eyesHidden(level)) }))
    .filter(({ share }) => share > HALF_AN_EYE)
    .map(({ id, share }) => `level ${id}: ${share.toFixed(2)}`);
  assert.deepEqual(hidden, []);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Object3D } from 'three';
import { createScenery } from '../../../src/render/scene/scenery.js';

/** A place that counts how often it is built and freed. */
function place(name) {
  const made = [];
  return {
    made,
    name,
    build() {
      const object = new Group();
      object.name = name;
      object.freed = false;
      // freeScenery walks what it frees, then takes it off the root.
      object.traverse = (visit) => { object.freed = true; visit(object); };
      made.push(object);
      return object;
    },
    front: () => new Group(),
  };
}

const LEVEL = /** @type {any} */ ({ id: 1, window: [0, 0, 1] });
const run = (steps) => { for (const step of steps) step(); };
const shown = (root) => root.children.map((child) => child.name).filter(Boolean);

test('a place is built once, however often the game goes from one to another', () => {
  const root = new Object3D();
  const scenery = createScenery(root, () => []);
  const [reef, kelp, grotto] = [place('reef'), place('kelp'), place('grotto')];
  run(scenery.steps(kelp, undefined, 'balanced'));
  run(scenery.steps(grotto, undefined, 'balanced'));
  for (const next of [reef, kelp, grotto, reef, grotto, kelp]) {
    scenery.load(next, LEVEL, 'balanced');
    assert.deepEqual(shown(root), [next.name], 'one place on the screen');
  }
  for (const each of [reef, kelp, grotto]) {
    assert.equal(each.made.length, 1, each.name);
    assert.equal(each.made[0].freed, false, each.name);
  }
  scenery.dispose();
  assert.deepEqual([reef, kelp, grotto].map((each) => each.made[0].freed), [true, true, true]);
  assert.equal(root.children.length, 0);
});

test('another quality gives up every place of the old one', () => {
  const root = new Object3D();
  const scenery = createScenery(root, () => []);
  const [reef, kelp] = [place('reef'), place('kelp')];
  scenery.load(reef, LEVEL, 'high');
  scenery.load(kelp, LEVEL, 'high');
  // The next level is made ahead at the new quality while this one is still on the screen.
  run(scenery.steps(kelp, undefined, 'saver'));
  assert.equal(kelp.made[0].freed, false, 'the place on the screen stays');
  scenery.load(kelp, LEVEL, 'saver');
  assert.equal(kelp.made.length, 2);
  assert.deepEqual([reef.made[0].freed, kelp.made[0].freed, kelp.made[1].freed], [true, true, false]);
  scenery.dispose();
});

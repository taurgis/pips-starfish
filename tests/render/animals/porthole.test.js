/**
 * @file Nothing of an animal goes through anything: not through the brass rim of its porthole while
 * it waits or gets out, and not through a starfish that is left. Measured for every level.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { hello, HELLO_S, HELLOS } from '../../../src/render/animals/hello.js';
import { createAnimal, KINDS } from '../../../src/render/animals/index.js';
import { starDepth } from '../../../src/render/figures/layout.js';
import { DEPTH, FLOOR } from '../../../src/render/places/anchors.js';
import { VIEW } from '../../../src/render/scene/fit.js';
import { createFriend } from '../../../src/render/scene/friend.js';
import { LEVELS } from '../../../src/levels/index.js';

const PRESETS = /** @type {const} */ (['high', 'balanced', 'saver']);
/** The brass begins at 0.95 of the porthole. Whoever is further out is in front of it and its rivets. */
const RIM = 0.93;
/** How much of a starfish is solid, from her middle: her body and the root of her arms. */
const STAR = { r: 0.32, back: 0.07, front: 0.1 };

/** The camera of a board that just fits (scene/fit.js, engine/Engine.js): how far away it is, and at what height. */
const AWAY = (VIEW.top - VIEW.bottom) / 2 / Math.tan((22 / 2) * (Math.PI / 180));
const MIDDLE = (VIEW.top + VIEW.bottom) / 2;

const point = new Vector3();

/** Every vertex of the named meshes where it is now. @param {(p: Vector3) => void} each */
function vertices(object, names, each) {
  object.updateMatrixWorld(true);
  for (const name of names) {
    const mesh = object.getObjectByName(name);
    mesh.skeleton.update();
    const count = mesh.geometry.attributes.position.count;
    for (let i = 0; i < count; i++) each(mesh.getVertexPosition(i, point).applyMatrix4(mesh.matrixWorld));
  }
}

const WHOLE = ['animal', 'animal ink'];

/** How far from the middle of its porthole it reaches. */
function reach(animal, [x, y], names = WHOLE) {
  let most = 0;
  vertices(animal.object, names, (p) => { most = Math.max(most, Math.hypot(p.x - x, p.y - y)); });
  return most;
}

/** How far back something of it is that is over the rim or outside it. */
function deepest(animal, [x, y], names = WHOLE) {
  let low = Infinity;
  vertices(animal.object, names, (p) => { if (Math.hypot(p.x - x, p.y - y) > RIM) low = Math.min(low, p.z); });
  return low;
}

/** The porthole of a level as an animal is told of it: for one of radius 1. */
const middle = ({ window: [x, y, r] }) => /** @type {[number, number, number]} */ ([x / r, y / r, DEPTH.glass]);

/** The levels in which this animal waits somewhere else. */
function places(name) {
  const seen = new Map();
  for (const level of LEVELS) if (level.animal === name) seen.set(level.window.join(), level);
  return [...seen.values()];
}

for (const name of Object.keys(KINDS)) {
  test(`waiting, the ${name} stays within the brass rim`, () => {
    for (const preset of PRESETS) {
      // To the left and to the right of the middle: some lie the other way round.
      for (const at of [[-1, 0, DEPTH.glass], [1, 0, DEPTH.glass]]) {
        const animal = createAnimal(name, { preset, at: /** @type {any} */ (at), floor: FLOOR });
        for (let t = 0; t < 20; t += preset === 'saver' ? 0.2 : 0.7) {
          animal.pose('wait', t);
          const r = reach(animal, at);
          assert.ok(r < RIM, `${preset} at ${at}, ${t.toFixed(1)} s: ${r.toFixed(3)}`);
        }
      }
    }
  });

  test(`waving, the ${name} stays within the brass rim and in front of the glass`, () => {
    assert.ok(HELLOS[name], 'it has a wave of its own');
    for (const preset of PRESETS) {
      for (const at of [[-1, 0, DEPTH.glass], [1, 0, DEPTH.glass]]) {
        const animal = createAnimal(name, { preset, at: /** @type {any} */ (at), floor: FLOOR });
        for (const calm of [false, true]) {
          for (let t = 0.05; t < HELLO_S; t += preset === 'high' ? 0.07 : 0.23) {
            animal.pose('wait', t, calm);
            hello(animal, name, at, t, calm);
            const r = reach(animal, at);
            let back = Infinity;
            vertices(animal.object, ['animal'], (p) => { back = Math.min(back, p.z); });
            assert.ok(r < RIM, `${preset} at ${at}, ${t.toFixed(2)} s: ${r.toFixed(3)}`);
            assert.ok(back > DEPTH.glass - 0.01, `${preset} at ${at}, ${t.toFixed(2)} s: ${back.toFixed(3)} deep`);
          }
        }
      }
    }
  });

  test(`the ${name} answers a tap at once with its whole body, so that a plank cannot hide it`, () => {
    for (const calm of [false, true]) {
      const animal = createAnimal(name, { preset: 'saver', at: [0, 0, DEPTH.glass], floor: FLOOR });
      const where = (t) => {
        animal.pose('wait', 0, calm);
        hello(animal, name, [0, 0], t, calm);
        const all = [];
        vertices(animal.object, ['animal'], (p) => all.push(p.x, p.y));
        return all;
      };
      const still = where(0);
      const soon = where(0.3);
      let moved = 0;
      for (let i = 0; i < still.length; i += 2) moved += Math.hypot(soon[i] - still[i], soon[i + 1] - still[i + 1]);
      moved /= still.length / 2;
      // In portholes: a twentieth of one is plain to see, and calm motion leans less far.
      assert.ok(moved > (calm ? 0.04 : 0.07), `${calm ? 'calm' : 'full'}: ${moved.toFixed(3)}`);
    }
  });

  test(`the ${name} gets out in front of the rim, in every level it is in`, () => {
    const levels = places(name);
    assert.ok(levels.length, 'it is in no level');
    levels.forEach((level, i) => {
      const at = middle(level);
      const preset = i ? 'saver' : 'high';
      const animal = createAnimal(name, { preset, at, floor: FLOOR / level.window[2] });
      for (let t = 0; t <= animal.long; t += 1 / 20) {
        animal.pose('out', t);
        const z = deepest(animal, at, i ? ['animal'] : WHOLE);
        assert.ok(z > DEPTH.front, `level ${level.id}, ${t.toFixed(2)} s: ${z.toFixed(3)}`);
      }
    });
  });

  test(`the ${name} touches no starfish on its way and keeps its feet in the picture, in every level it is in`, () => {
    for (const level of LEVELS.filter((l) => l.animal === name)) {
      const stars = [...level.stars];
      for (const { from, to } of /** @type {any[]} */ (level.plan)) {
        if (from !== undefined && stars.includes(from)) stars[stars.indexOf(from)] = to;
      }
      const spots = stars.map((hole) => level.holes[hole]);
      const z = starDepth(level.pieces.length);
      const friend = createFriend();
      friend.load(level, 'saver');
      friend.free(() => {}, { calm: false, dry: false });
      for (let t = 0; friend.moving; t += 0.05) {
        friend.update(0.05, t, false);
        // As on the board: those on the rim of the porthole make room for it.
        const now = spots.map(([x, y]) => ({ x, y }));
        friend.makeRoom(now);
        vertices(friend.object, ['animal'], (p) => {
          // What is nearer to the camera shows lower.
          const low = MIDDLE + (p.y - MIDDLE) * (AWAY / (AWAY - p.z));
          assert.ok(low > VIEW.bottom, `level ${level.id}, ${t.toFixed(2)} s: at ${low.toFixed(2)} under the picture`);
          if (p.z < z - STAR.back || p.z > z + STAR.front) return;
          for (const { x, y } of now) {
            assert.ok(Math.hypot(p.x - x, p.y - y) > STAR.r, `level ${level.id}, ${t.toFixed(2)} s: through the one at ${x}, ${y}`);
          }
        });
      }
      friend.dispose();
    }
  });
}

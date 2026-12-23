/**
 * What swims past on the start screen: who comes, where it goes, how Pip looks
 * after it, and that nothing is built at the moment it appears. Counted from the
 * scene, without a renderer; what a step costs on a device is not measured here.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Scene, Vector3 } from 'three';
import { createStageScene } from '../../../src/render/stage/stageScene.js';
import { createTraffic, SWIMMERS, swimmersIn, travelled } from '../../../src/render/stage/traffic.js';
import { KINDS } from '../../../src/render/animals/index.js';
import { buildShape, createRigged } from '../../../src/render/animals/rig.js';
import { FISH } from '../../../src/render/stage/fish.js';

const DT = 1 / 30;
const PLACES = ['reef', 'wreck', 'kelp', 'grotto', 'deep', 'ice', 'harbour'];
/** A phone held upright, in Pip's units from the middle of his room. */
const ROOM = { left: -2.2, right: 2.2, top: 4.6, bottom: -3.4, high: 1.9, look: 0.9 };
const kindOf = (name) => FISH[name] ?? KINDS[name];

/** Dice that give the same game every time. */
function dice(seed = 1) {
  let n = seed;
  return () => {
    n = (n * 48271) % 2147483647;
    return n / 2147483647;
  };
}

/** A Pip that writes down what he is asked. */
function watcher() {
  const log = [];
  return {
    log,
    pose: 'idle',
    look(at) { log.push(['look', at]); },
    perk() { log.push(['perk']); },
    hop() { log.push(['hop']); },
    setPose(mood) { log.push(['pose', mood]); },
  };
}

/** Run for `seconds`, and hand each moment to `each`. */
function run(traffic, pip, seconds, each = () => {}) {
  for (let t = 0; t < seconds; t += DT) {
    traffic.update(DT, pip);
    each(traffic.passing, t);
  }
}

test('who passes by belongs to the place, and not to who already sits beside Pip', () => {
  for (const place of PLACES) assert.ok(swimmersIn(place).length >= 9, place);
  assert.ok(!swimmersIn('reef').includes('penguin'));
  assert.ok(swimmersIn('ice').includes('penguin'));
  assert.ok(!swimmersIn('reef', ['turtle']).includes('turtle'));
  for (const name of Object.keys(SWIMMERS)) assert.ok(kindOf(name), name);
});

test('its speed swells with the stroke and it never goes back', () => {
  for (const [name, swimmer] of Object.entries(SWIMMERS)) {
    let last = 0;
    for (let t = 0; t <= 12; t += DT) {
      const far = travelled(swimmer, t);
      assert.ok(far >= last - 1e-9, `${name} at ${t}`);
      last = far;
    }
    assert.ok(last > swimmer.speed * 8, name);
  }
});

/** Every vertex of an animal where it is now, in its own space. */
function vertices(animal) {
  animal.object.updateMatrixWorld(true);
  const mesh = animal.object.getObjectByName('animal');
  mesh.skeleton.update();
  const point = new Vector3();
  return Array.from({ length: mesh.geometry.attributes.position.count },
    (_, i) => mesh.getVertexPosition(i, point).applyMatrix4(mesh.matrixWorld).clone());
}

test('each swimmer moves its body as it goes, without a jump, to either side', () => {
  for (const name of Object.keys(SWIMMERS)) {
    const kind = kindOf(name);
    const animal = createRigged(kind, buildShape(kind, 'saver'), { at: [0, 0, 0], floor: 0 });
    for (const dir of [1, -1]) {
      animal.pose('pass', 0, false, dir);
      const first = vertices(animal);
      let before = first;
      let most = 0;
      for (let t = 1 / 60; t <= 3; t += 1 / 60) {
        animal.pose('pass', t, false, dir);
        const now = vertices(animal);
        now.forEach((p, i) => {
          assert.ok(p.distanceTo(before[i]) < 0.4, `${name} ${dir} jumps at ${t.toFixed(2)}`);
          most = Math.max(most, p.distanceTo(first[i]));
        });
        before = now;
      }
      // Never a statue that slides.
      assert.ok(most > 0.08, `${name} hardly moves: ${most}`);
    }
  }
});

test('nothing passes without open water, or with calm motion', () => {
  const scene = new Scene();
  const traffic = createTraffic(scene, { random: dice() });
  run(traffic, watcher(), 20);
  assert.equal(traffic.passing, null);
  assert.equal(scene.children.length, 0, 'and nothing is made');
  traffic.setRoom(ROOM);
  traffic.setCalm(true);
  run(traffic, watcher(), 20);
  assert.equal(traffic.passing, null);
  assert.equal(scene.children.length, 0);
});

test('one at a time, from either side, near and far, with quiet water in between', () => {
  const scene = new Scene();
  const traffic = createTraffic(scene, { random: dice(7) });
  traffic.setRoom(ROOM);
  traffic.setPlace('reef', ['crab']);
  const pip = watcher();
  const seen = [];
  let quiet = 0;
  let shortest = Infinity;
  let going = false;
  run(traffic, pip, 600, (now) => {
    if (now && !going) {
      seen.push(now);
      if (seen.length > 1) shortest = Math.min(shortest, quiet);
      // It comes in from off the canvas.
      assert.ok(now.dir > 0 ? now.u + now.half.x < ROOM.left : now.u - now.half.x > ROOM.right, `${now.name} appears in view`);
    }
    if (now) {
      // Never over Pip's face: whoever is in front of him passes under his feet.
      if (now.depth === 'near') assert.ok(now.v + now.half.y < -ROOM.look + 0.05, `${now.name} at ${now.v}`);
      assert.ok(now.v + now.half.y < ROOM.high + 0.2, `${now.name} above the room: ${now.v}`);
    }
    quiet = now ? 0 : quiet + DT;
    going = Boolean(now);
  });
  assert.ok(seen.length > 20, `${seen.length}`);
  assert.ok(shortest >= 2.9, `${shortest}`);
  for (const dir of [1, -1]) assert.ok(seen.some((each) => each.dir === dir));
  for (const depth of ['far', 'mid', 'near']) assert.ok(seen.some((each) => each.depth === depth), depth);
  assert.ok(new Set(seen.map((each) => each.name)).size >= 9);
  assert.ok(seen.every((each, i) => i === 0 || each.name !== seen[i - 1].name), 'never the same twice in a row');
  assert.ok(seen.every((each) => each.name !== 'crab' && each.name !== 'penguin'));
  // Pip looks after them, lets go again, and now and then greets one.
  const looks = pip.log.filter(([what]) => what === 'look');
  assert.ok(looks.some(([, at]) => at) && looks.some(([, at]) => at === null));
  assert.ok(looks.every(([, at]) => !at || at[2] > 1), 'always a point in front of him');
  const greetings = pip.log.filter(([what, mood]) => what === 'hop' || mood === 'wave').length;
  assert.ok(greetings >= 3 && greetings < seen.length * 0.7, `${greetings} of ${seen.length}`);
  traffic.dispose();
  assert.equal(scene.children.length, 0);
});

test('each one is made and drawn far off the canvas before its turn, a step at a time', () => {
  const scene = new Scene();
  const traffic = createTraffic(scene, { random: dice(3) });
  traffic.setRoom(ROOM);
  const pip = watcher();
  let meshes = 0;
  run(traffic, pip, 200, (now) => {
    let drawn = 0;
    let made = 0;
    for (const holder of scene.children) {
      holder.traverse((node) => {
        if (!node.isMesh) return;
        made += 1;
        if (holder.visible && node.visible) drawn += 1;
      });
      if (holder.visible && !now) assert.ok(holder.position.x < -1000, 'it waits off the canvas');
    }
    assert.ok(made - meshes <= 2, 'one animal at a time');
    // Who appears has been drawn already: nothing new is made at that moment.
    if (now) assert.ok(made === meshes && drawn >= 1);
    meshes = made;
  });
});

test('the start screen lets them pass once Pip and his friends are there, and not on the card of a part', () => {
  const content = createStageScene({ random: dice(5) });
  content.resize(375, 667, { x: 16, y: 170, width: 343, height: 260 });
  content.showPip('reef', ['octopus']);
  let passed = null;
  for (let i = 0; i < 900 && !passed; i++) {
    content.update(DT);
    if (content.passing) assert.equal(content.settled, true);
    passed = content.passing;
  }
  assert.ok(passed, 'one came by');
  assert.equal(content.lively, true);
  content.resize(300, 200);
  content.showPip('reef', ['octopus']);
  for (let i = 0; i < 600; i++) {
    content.update(DT);
    assert.equal(content.passing, null);
  }
  content.dispose();
});

/** What this game's Pip adds to the fox of fox.test.js: moods, helmet and water. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { BackSide, Vector3 } from 'three';
import { PIP_DETAIL } from '../../../src/render/engine/geo.js';
import { HELMET_AT, HELMET_R } from '../../../src/render/pip/helmet.js';
import { createPip, pipSteps } from '../../../src/render/pip/Pip.js';
import { BONES, pipGeometry } from '../../../src/render/pip/pipModel.js';

/** @type {(import('../../../src/contracts.js').PipMood|null)[]} */
const MOODS = [null, 'talk', 'cheer', 'point', 'oops', 'tired', 'wave', 'shake'];

const run = (pip, seconds, each = () => {}) => {
  for (let t = 0; t < seconds; t += 1 / 60) {
    pip.update(1 / 60);
    each(t);
  }
};
const soaked = (under = 1, options = {}) => {
  const pip = createPip(options);
  pip.wet(under);
  return pip;
};
const where = (pip, name) => {
  pip.group.updateMatrixWorld(true);
  return pip.bones[name].getWorldPosition(new Vector3());
};
const snapshot = (pip) => Object.values(pip.bones).map((bone) => [
  ...bone.quaternion.toArray(), ...bone.position.toArray(), ...bone.scale.toArray(),
].map((value) => value.toFixed(4)).join());
const part = (pip, name) => pip.group.getObjectByName(name);
const helmetOn = (pip) => part(pip, 'helmet').visible;

test('talking moves his mouth for a line and then stops', () => {
  const pip = createPip();
  pip.setPose('talk');
  assert.equal(pip.pose, 'idle');
  let widest = 0;
  run(pip, 2, () => { widest = Math.max(widest, pip.bones.mouth.scale.y); });
  assert.ok(widest > 0.4, `mouth opened ${widest}`);
  run(pip, 2);
  assert.ok(pip.bones.mouth.scale.y < 0.1);
});

test('a cheer leaps twice, also when it is ended after the first leap', () => {
  for (const under of [0, 1]) {
    const pip = soaked(under);
    pip.setPose('cheer');
    run(pip, 1.3);
    pip.setPose(null);
    run(pip, 5);
    assert.equal(pip.landed, 2, `wet ${under}`);
    assert.equal(pip.pose, 'idle');
  }
});

test('a cheer that is held goes on, and another mood ends it at once', () => {
  const pip = soaked();
  pip.setPose('cheer');
  run(pip, 8);
  assert.ok(pip.landed >= 2);
  assert.equal(pip.pose, 'jump');
  pip.setPose('oops');
  assert.equal(pip.pose, 'oops');
});

test('he points at what he was given to look at, then sits again', () => {
  for (const [side, x] of [['pawL', 3], ['pawR', -3]]) {
    const pip = soaked();
    pip.look([x, 2, 1]);
    pip.setPose('point');
    run(pip, 1);
    assert.ok(where(pip, side).y > 0.7, `${side} is up`);
    assert.equal(Math.sign(where(pip, side).x), Math.sign(x));
    assert.equal(Math.sign(pip.bones.head.rotation.y), Math.sign(x));
    run(pip, 4);
    assert.equal(pip.pose, 'idle');
  }
});

test('oops brings a paw up and passes by itself', () => {
  const pip = soaked();
  pip.setPose('oops');
  run(pip, 1);
  assert.ok(where(pip, 'pawR').y > 0.7);
  run(pip, 2.2);
  assert.equal(pip.pose, 'idle');
  pip.setPose('oops');
  assert.equal(pip.pose, 'oops');
});

test('tired closes his eyes and stays', () => {
  const pip = soaked();
  pip.setPose('tired');
  run(pip, 8);
  assert.equal(pip.pose, 'tired');
  assert.ok(pip.bones.lids.scale.y > 0.3);
});

test('a wave raises a paw and passes by itself', () => {
  const pip = soaked();
  pip.setPose('wave');
  run(pip, 1);
  assert.ok(where(pip, 'pawL').y > 0.7);
  run(pip, 2);
  assert.equal(pip.pose, 'idle');
});

test('a shake goes from nose to tail and passes by itself', () => {
  const pip = createPip();
  pip.setPose('shake');
  let most = 0;
  run(pip, 1, () => { most = Math.max(most, Math.abs(pip.bones.head.rotation.y)); });
  assert.ok(most > 0.2, `head turned ${most}`);
  run(pip, 0.5);
  assert.equal(pip.pose, 'idle');
});

test('the helmet goes on and off while the water passes, and he floats', () => {
  const pip = createPip();
  run(pip, 0.1);
  assert.ok(!helmetOn(pip));
  const inner = () => pip.group.children[0].position.y;
  for (const [under, on] of [[1, true], [0, false]]) {
    pip.wet(under);
    assert.equal(helmetOn(pip), !on, 'not at once');
    assert.ok(pip.busy);
    let last = inner();
    let changes = 0;
    let was = helmetOn(pip);
    run(pip, 1, () => {
      assert.ok(Math.abs(inner() - last) < 0.02, 'he jumps');
      last = inner();
      if (helmetOn(pip) !== was) changes += 1;
      was = helmetOn(pip);
    });
    assert.equal(changes, 1);
    assert.equal(helmetOn(pip), on);
  }
  assert.equal(inner(), 0);
});

test('before the first picture and in calm motion the water is there at once', () => {
  const pip = soaked();
  assert.ok(helmetOn(pip));
  pip.setCalm(true);
  run(pip, 0.1);
  pip.wet(0);
  assert.ok(!helmetOn(pip));
});

/** Where the arc of light on the glass runs, from the middle of the helmet. */
const ARC = Array.from({ length: 19 }, (_, i) => {
  const angle = 1.9 + i * 0.05;
  return new Vector3(Math.cos(angle) * HELMET_R * 0.82, Math.sin(angle) * HELMET_R * 0.82, HELMET_R * 0.45);
});

test('paws never go through the glass: only its far side is drawn, and they stay before it', () => {
  const paws = ['pawL', 'pawR'].map((name) => BONES.findIndex((bone) => bone.name === name));
  const point = new Vector3();
  const centre = new Vector3();
  for (const mood of MOODS) {
    for (const look of [null, [3, 2, 1], [-3, 2, 1], [0, 0, 3]]) {
      const pip = soaked(1, { preset: 'saver' });
      assert.equal(part(pip, 'helmet glass').material.side, BackSide);
      pip.look(look);
      pip.setPose(mood);
      const mesh = part(pip, 'pip');
      const { skinIndex } = mesh.geometry.attributes;
      const list = [...Array(skinIndex.count).keys()].filter((i) => paws.includes(skinIndex.getX(i)));
      let frame = 0;
      run(pip, 5, () => {
        if ((frame += 1) % 4) return;
        pip.group.updateMatrixWorld(true);
        pip.bones.chest.localToWorld(centre.set(...HELMET_AT));
        for (const i of list) {
          mesh.localToWorld(mesh.getVertexPosition(i, point)).sub(centre);
          const flat = point.x ** 2 + point.y ** 2;
          if (flat < HELMET_R ** 2) assert.ok(point.z > -Math.sqrt(HELMET_R ** 2 - flat), `${mood}: behind the glass`);
          for (const spot of ARC) assert.ok(point.distanceTo(spot) > 0.035, `${mood}: through the light`);
        }
      });
    }
  }
});

test('going from any mood to any other never jumps', () => {
  const names = ['head', 'chest', 'pawL', 'pawR', 'tail4', 'earL'];
  const places = (pip) => names.map((name) => where(pip, name));
  // Looked at four times a picture: a paw that swings goes a short way each time, and
  // something that is put elsewhere does not.
  const STEP = 1 / 240;
  for (const from of MOODS) {
    for (const to of MOODS) {
      // At two moments, one of them in the middle of a move.
      for (const moment of [0.3, 1.7]) {
        const pip = soaked(1, { preset: 'saver' });
        pip.setPose(from);
        run(pip, moment);
        let last = places(pip);
        pip.setPose(to);
        for (let t = 0; t < 0.4; t += STEP) {
          pip.update(STEP);
          const next = places(pip);
          next.forEach((spot, i) => {
            const far = spot.distanceTo(last[i]);
            assert.ok(far < 0.14, `${from} to ${to} at ${moment}: ${names[i]} moved ${far.toFixed(2)} at once`);
          });
          last = next;
        }
      }
    }
  }
});

test('in calm motion nothing moves after 0.35 s, whatever the mood', () => {
  const pip = soaked();
  pip.setCalm(true);
  for (const mood of MOODS) {
    pip.setPose(mood);
    run(pip, 0.37);
    const before = snapshot(pip);
    pip.perk();
    pip.hop();
    pip.look(null);
    run(pip, 0.6);
    assert.deepEqual(snapshot(pip), before, `${mood}`);
    assert.ok(!pip.busy);
  }
});

test('he stays within his calls and triangles, helmet included', () => {
  // Balanced gets half of the triangles of High, Battery saver a fifth and neither shadows nor ink.
  for (const [preset, most, plain] of [['high', 20_000, false], ['balanced', 10_000, false], ['saver', 4_000, true]]) {
    let calls = 0;
    let triangles = 0;
    soaked(1, { preset }).group.traverse((node) => {
      if (!node.isMesh || (plain && node.userData.ink)) return;
      const { index, drawRange } = node.geometry;
      const count = Math.min(index.count, drawRange.count) / 3;
      const times = node.castShadow && !plain ? 2 : 1;
      calls += times;
      triangles += count * times;
    });
    assert.ok(calls <= 8, `${preset}: ${calls} calls`);
    assert.ok(triangles <= most, `${preset}: ${triangles} triangles`);
  }
});

test('made in steps he is the same, and he takes what the steps made', () => {
  for (const preset of /** @type {const} */ (['high', 'balanced', 'saver'])) {
    const steps = pipSteps(preset);
    for (const step of steps) step();
    const made = part(createPip({ preset }), 'pip').geometry;
    const whole = pipGeometry(PIP_DETAIL[preset]);
    assert.equal(made.userData.line, whole.userData.line);
    for (const name of Object.keys(whole.attributes)) {
      assert.deepEqual(made.attributes[name].array, whole.attributes[name].array, `${preset} ${name}`);
    }
    assert.deepEqual(made.index.array, whole.index.array);
    assert.notEqual(part(createPip({ preset }), 'pip').geometry, made, 'used once');
  }
});

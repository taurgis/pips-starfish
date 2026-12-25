/** What this game's Pip adds to the fox of fox.test.js (pip/diver.js): his diving bubble and the water. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { BackSide, Vector3 } from 'three';
import { createPip, pipSteps } from '../../../src/render/pip/diver.js';
import { HELMET_R } from '../../../src/render/pip/helmet.js';
import { NAMES } from '../../../src/render/pip/fox/shape.js';

/** @type {(import('../../../src/contracts.js').PipMood|null)[]} */
const MOODS = [null, 'talk', 'cheer', 'point', 'oops', 'tired', 'wave', 'shake'];
/** Where he can be asked to look: to the board, to the other side, up, at the child and behind him. */
const WAYS = [null, [3, 2, 1], [-3, 2, 1], [0, 0, 3], [0, 0, -3]];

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
const part = (pip, name) => pip.group.getObjectByName(name);
const helmetOn = (pip) => part(pip, 'helmet').visible;
const snapshot = (pip) => Object.values(pip.bones).map((bone) => [
  ...bone.quaternion.toArray(), ...bone.position.toArray(), ...bone.scale.toArray(),
].map((value) => value.toFixed(4)).join());

/** The vertices that hang on these bones. */
function vertices(pip, named) {
  const { skinIndex } = part(pip, 'pip').geometry.attributes;
  return [...Array(skinIndex.count).keys()].filter((i) => named.test(NAMES[skinIndex.getX(i)]));
}
const HEAD = /^(head|ear[LR]|gaze|lids|mouth)$/;
const PAWS = /^(paw|hand)[LR]$/;

/** Each mood, with everything he can look at where that changes it. `each` gets the mood's name. */
function everyMood(pip, each) {
  for (const mood of MOODS) {
    for (const look of mood === 'point' ? WAYS : [null]) {
      pip.look(look);
      pip.setPose(mood);
      let picture = 0;
      // Every third picture: the bubble is looked at while he moves, not only when he is there.
      run(pip, 5, () => { if (!(picture++ % 3)) each(`${mood} ${look ?? ''}`); });
      pip.setPose(null);
      run(pip, 1);
    }
  }
}

test('his head, ears and eyes stay inside the bubble and his paws stay outside it, in every mood', () => {
  for (const preset of /** @type {const} */ (['high', 'balanced', 'saver'])) {
    const pip = soaked(1, { preset });
    const mesh = part(pip, 'pip');
    const [head, paws] = [vertices(pip, HEAD), vertices(pip, PAWS)];
    assert.ok(head.length > 100 && paws.length > 10);
    const [point, centre, size] = [new Vector3(), new Vector3(), new Vector3()];
    everyMood(pip, (name) => {
      pip.group.updateMatrixWorld(true);
      const glass = part(pip, 'helmet');
      glass.getWorldPosition(centre);
      glass.getWorldScale(size);
      const far = (i) => mesh.localToWorld(mesh.getVertexPosition(i, point)).distanceTo(centre) / size.x;
      // The ink line is 0.022 wide, and goes round his head too.
      for (const i of head) assert.ok(far(i) < HELMET_R - 0.022, `${preset} ${name}: his head reaches ${far(i).toFixed(2)}`);
      for (const i of paws) assert.ok(far(i) > HELMET_R - 0.01, `${preset} ${name}: a paw at ${far(i).toFixed(2)}`);
    });
  }
});

test('the bubble stays round while he stretches, and only its far side is drawn', () => {
  const pip = soaked();
  assert.equal(part(pip, 'helmet glass').material.side, BackSide);
  const size = new Vector3();
  let least = 9;
  let most = 0;
  pip.setPose('cheer');
  run(pip, 5, () => {
    pip.group.updateMatrixWorld(true);
    part(pip, 'helmet').getWorldScale(size);
    assert.ok(Math.abs(size.x - size.y) < 0.02 && Math.abs(size.z - size.y) < 0.02, `${size.toArray()}`);
    least = Math.min(least, size.y);
    most = Math.max(most, size.y);
  });
  assert.ok(most - least < 0.02, `it grew from ${least} to ${most}`);
});

test('no leg is drawn more than a quarter longer than it is, with the bubble on', () => {
  const legs = ['L', 'R'].flatMap((side) => [['upper', 'fore'], ['fore', 'hand'], ['hand', 'paw']].map(([a, b]) => [`${a}${side}`, `${b}${side}`]));
  const lengths = (pip) => legs.map(([a, b]) => pip.bones[a].position.distanceTo(pip.bones[b].position));
  const rest = lengths(createPip({ preset: 'saver' }));
  const pip = soaked(1, { preset: 'saver' });
  everyMood(pip, (name) => {
    lengths(pip).forEach((long, i) => assert.ok(long < rest[i] * 1.25, `${name}: ${legs[i][0]} ${(long / rest[i]).toFixed(2)}`));
  });
});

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

test('a cheer leaps twice on land and swims one round under water, also when it is ended halfway', () => {
  for (const [under, times] of [[0, 2], [1, 1]]) {
    const pip = soaked(under);
    pip.setPose('cheer');
    run(pip, 1.3);
    pip.setPose(null);
    run(pip, 5);
    assert.equal(pip.landed, times, `wet ${under}`);
    assert.equal(pip.pose, 'idle');
  }
});

test('a wave holds a paw out before him, under the bubble, and passes by itself', () => {
  const pip = soaked();
  const low = where(pip, 'pawL');
  pip.setPose('wave');
  run(pip, 1);
  const up = where(pip, 'pawL');
  assert.ok(up.y > low.y + 0.3, `raised ${up.y - low.y}`);
  assert.ok(up.z > low.z + 0.3, `forward ${up.z - low.z}`);
  assert.ok(Math.abs(up.x) < 0.3, `aside ${up.x}`);
  run(pip, 2);
  assert.equal(pip.pose, 'idle');
});

test('oops, shake and point pass by themselves; tired stays', () => {
  const pip = soaked();
  for (const mood of /** @type {const} */ (['oops', 'shake', 'point'])) {
    pip.setPose(mood);
    assert.equal(pip.pose, mood);
    run(pip, 4.2);
    assert.equal(pip.pose, 'idle', mood);
  }
  pip.setPose('tired');
  run(pip, 8);
  assert.equal(pip.pose, 'tired');
});

test('the bubble goes on and off while the water passes, and he floats', () => {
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

test('going from any mood to any other never jumps, bubble and all', () => {
  const places = (pip) => [...['head', 'chest', 'pawL', 'pawR', 'tail4', 'earL'].map((name) => where(pip, name)),
    part(pip, 'helmet').getWorldPosition(new Vector3())];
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
            assert.ok(far < 0.14, `${from} to ${to} at ${moment}: part ${i} moved ${far.toFixed(2)} at once`);
          });
          last = next;
        }
      }
    }
  }
});

test('in calm motion nothing moves after 0.4 s, whatever the mood', () => {
  const pip = soaked();
  pip.setCalm(true);
  for (const mood of MOODS) {
    pip.setPose(mood);
    run(pip, 0.4);
    const before = snapshot(pip);
    pip.perk();
    pip.hop();
    pip.look(null);
    run(pip, 0.6);
    assert.deepEqual(snapshot(pip), before, `${mood}`);
    assert.ok(!pip.busy);
  }
});

test('he stays within his calls and triangles, bubble included', () => {
  // Balanced gets half of the triangles of High, Battery saver a fifth and neither shadows nor ink.
  for (const [preset, most, plain] of [['high', 20_000, false], ['balanced', 10_000, false], ['saver', 4_000, true]]) {
    let calls = 0;
    let triangles = 0;
    soaked(1, { preset }).group.traverse((node) => {
      if (!node.isMesh || (plain && node.userData.ink)) return;
      const { index, drawRange, userData } = node.geometry;
      calls += 1;
      triangles += Math.min(index.count, drawRange.count) / 3;
      // His shadow is one more drawing, up to where the ink line stops (fox/figure.js).
      if (node.castShadow && !plain) {
        calls += 1;
        triangles += (userData.line ?? index.count) / 3;
      }
    });
    assert.ok(calls <= 8, `${preset}: ${calls} calls`);
    assert.ok(triangles <= most, `${preset}: ${triangles} triangles`);
  }
});

test('made in steps he is the same, and he takes what the steps made', () => {
  for (const preset of /** @type {const} */ (['high', 'balanced', 'saver'])) {
    const whole = part(createPip({ preset }), 'pip').geometry;
    for (const step of pipSteps(preset)) step();
    const made = part(createPip({ preset }), 'pip').geometry;
    for (const name of Object.keys(whole.attributes)) {
      assert.deepEqual(made.attributes[name].array, whole.attributes[name].array, `${preset} ${name}`);
    }
    assert.notEqual(part(createPip({ preset }), 'pip').geometry, made, 'used once');
  }
});

test('cheering under water he swims a round on his spot, his face to the child, and lands on his front paws', () => {
  const pip = soaked();
  const seat = where(pip, 'head');
  const sand = pip.group.getWorldPosition(new Vector3()).y;
  let highest = -9;
  let lowest = 9;
  let furthest = 0;
  let lead = 0;
  const [face, back] = [new Vector3(), new Vector3()];
  /** How far his body is turned to each side. */
  const sides = [0, 0];
  pip.setPose('cheer');
  run(pip, 4.2, (t) => {
    const [head, hips] = [where(pip, 'head'), where(pip, 'pelvis')];
    const paws = ['pawL', 'pawR', 'toesL', 'toesR'].map((name) => where(pip, name).y);
    highest = Math.max(highest, Math.min(...paws) - sand);
    lowest = Math.min(lowest, Math.min(...paws) - sand);
    furthest = Math.max(furthest, Math.abs(head.x), Math.abs(hips.x));
    if (t > 2.5) lead = Math.max(lead, Math.min(paws[2], paws[3]) - Math.min(paws[0], paws[1]));
    // Never on his hind legs, and his paws stay under his head.
    assert.ok(Math.max(...paws) < head.y - 0.45, `a paw beside his head at ${t.toFixed(2)}`);
    back.copy(head).sub(hips);
    const aside = Math.atan2(back.x, back.z);
    sides[0] = Math.min(sides[0], aside);
    sides[1] = Math.max(sides[1], aside);
    pip.bones.head.getWorldDirection(face);
    assert.ok(face.z > 0.85, `he looks away from the child at ${t.toFixed(2)}: ${face.z.toFixed(2)}`);
  });
  assert.ok(highest > 0.45, `he swims ${highest} over the sand`);
  assert.ok(lowest > -0.02 && lowest < 0.12, `he pushes off at ${lowest}`);
  assert.ok(sides[0] < -0.6 && sides[1] > 0.6, `turned from ${sides}`);
  assert.ok(furthest < 0.75, `he swims ${furthest} aside`);
  assert.ok(lead > 0.1, `front paws under his hind paws by ${lead}`);
  run(pip, 1);
  assert.ok(where(pip, 'head').distanceTo(seat) < 0.12, 'back in his seat');
});

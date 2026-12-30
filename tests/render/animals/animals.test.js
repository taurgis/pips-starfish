/** The animals behind the portholes: budgets, and their whole movement, picture by picture. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { ShaderChunk, Vector3 } from 'three';
import { animalSteps, createAnimal, KINDS, soakAnimal } from '../../../src/render/animals/index.js';
import { FIRST_LAYER } from '../../../src/render/figures/layout.js';
import { DEPTH } from '../../../src/render/places/anchors.js';
import { animalMaterial, buildShape, fixSkinNormals } from '../../../src/render/animals/rig.js';
import { casesOf } from 'pips-engine/testing/part.mjs';

const NAMES = Object.keys(KINDS);
const PRESETS = /** @type {const} */ (['high', 'balanced', 'saver']);
const SOUNDS = ['grip', 'push', 'bump', 'puff', 'splash', 'step', 'flap', 'out'];
/** The sand of the stand-in board. */
const FLOOR = -4;
/** Portholes where levels have them, and a little further out. */
const WINDOWS = [[0, 0.6], [-1.2, -1.6], [1.4, 1.5], [-1, -0.1], [1.4, -1.4], [0, 1.6]];
const at = ([x, y]) => /** @type {[number, number, number]} */ ([x, y, DEPTH.glass]);
/** What the camera of the stand-in board shows, and how much larger things nearer by are. */
const VIEW = { left: -3.05, right: 3.05, bottom: -4.5, top: 3.7, centre: -0.6, away: 26 };

const point = new Vector3();

/** Every vertex of the animal where it is now, in the space of the board. @param {(p: Vector3) => void} each */
function vertices(animal, each) {
  animal.object.updateMatrixWorld(true);
  const mesh = animal.object.getObjectByName('animal');
  mesh.skeleton.update();
  const count = mesh.geometry.attributes.position.count;
  for (let i = 0; i < count; i++) each(mesh.getVertexPosition(i, point).applyMatrix4(mesh.matrixWorld), i);
}

function snapshot(animal) {
  const all = [];
  vertices(animal, (p) => all.push(p.x, p.y, p.z));
  return all;
}

/** The furthest any vertex went between two pictures. */
function moved(a, b) {
  let most = 0;
  for (let i = 0; i < a.length; i += 3) {
    most = Math.max(most, Math.hypot(a[i] - b[i], a[i + 1] - b[i + 1], a[i + 2] - b[i + 2]));
  }
  return most;
}

/** What is wrong with where it is now, or null. */
function breach(animal, floor = FLOOR) {
  let wrong = null;
  vertices(animal, (p) => {
    const near = VIEW.away / (VIEW.away - p.z);
    const x = p.x * near;
    const y = VIEW.centre + (p.y - VIEW.centre) * near;
    if (p.z < DEPTH.glass) wrong = `through the glass at z ${p.z.toFixed(2)}`;
    else if (p.y < floor - 0.02) wrong = `in the sand at y ${p.y.toFixed(2)}`;
    else if (x < VIEW.left || x > VIEW.right || y < VIEW.bottom || y > VIEW.top) wrong = `out of view at ${x.toFixed(2)}, ${y.toFixed(2)}`;
  });
  return wrong;
}

test('each animal is one mesh and its ink line, within the budget of its quality', () => {
  // Triangles drawn in one picture: the mesh, its ink line and its shadow, as far as the quality has them.
  const budget = { high: 24_000, balanced: 12_000, saver: 4_800 };
  for (const name of NAMES) {
    for (const preset of PRESETS) {
      const { solid, line } = buildShape(KINDS[name], preset);
      const mesh = solid.index.count / 3;
      const ink = line.index.count / 3;
      const drawn = preset === 'saver' ? mesh : mesh * 2 + ink;
      assert.ok(drawn <= budget[preset], `${name} ${preset}: ${drawn} triangles`);
      const meshes = [];
      createAnimal(name, { preset, at: at([0, 0]), floor: FLOOR }).object.traverse((o) => o.isMesh && meshes.push(o));
      assert.equal(meshes.length, 2, name);
    }
  }
});

test('the ink line moves with the animal', () => {
  for (const name of NAMES) {
    const animal = createAnimal(name, { at: at([0, 0.6]), floor: FLOOR });
    for (const t of [0, 1.5, 3]) {
      animal.pose('out', t);
      animal.object.updateMatrixWorld(true);
      const bounds = (mesh) => {
        mesh.skeleton.update();
        mesh.computeBoundingBox();
        return mesh.boundingBox;
      };
      const mesh = bounds(animal.object.getObjectByName('animal'));
      const ink = bounds(animal.object.getObjectByName('animal ink'));
      assert.ok(ink.min.distanceTo(mesh.min) < 0.2 && ink.max.distanceTo(mesh.max) < 0.2, `${name} at ${t}`);
    }
    // The line of the figures would hold anything that rests above the ground up there.
    const at0 = animal.object.getObjectByName('animal ink').geometry;
    at0.computeBoundingBox();
    assert.ok(at0.boundingBox.max.y < 0, name);
  }
});

test('each gets out in five seconds, with its sounds on the way', () => {
  for (const name of NAMES) {
    const animal = createAnimal(name, { at: at([0, 0]), floor: FLOOR });
    // The board lets the water come back first, in 0.4 s.
    assert.ok(animal.long + 0.4 <= 5, `${name} takes ${animal.long}`);
    const times = animal.sounds.map(([t]) => t);
    assert.deepEqual(times, [...times].sort((a, b) => a - b), name);
    for (const [t, sound] of animal.sounds) {
      assert.ok(SOUNDS.includes(sound), sound);
      assert.ok(t >= 0 && t <= animal.long, `${name} ${sound} at ${t}`);
    }
    assert.ok(animal.sounds.some(([, sound]) => sound === 'out'), name);
  }
});

for (const name of NAMES) {
  test(`the ${name} stays whole and in view at every moment, from every porthole`, () => {
    for (const window of WINDOWS) {
      const animal = createAnimal(name, { at: at(window), floor: FLOOR });
      for (let t = 0; t < 1; t += 0.25) {
        animal.pose('wait', t * 9);
        assert.equal(breach(animal), null, `waiting at ${window}`);
      }
      for (let t = 0; t <= animal.long + 2; t += 1 / 20) {
        animal.pose('out', t);
        assert.equal(breach(animal), null, `${t.toFixed(2)} s out of ${window}`);
      }
    }
  });

  test(`nothing of the ${name} jumps between two pictures`, () => {
    for (const window of WINDOWS.slice(0, 3)) {
      const animal = createAnimal(name, { at: at(window), floor: FLOOR });
      animal.pose('wait', 0.4);
      let last = snapshot(animal);
      // Freed: from waiting to the first picture of the way out, then on past its end.
      for (let t = 0; t <= animal.long + 1; t += 1 / 60) {
        animal.pose('out', t);
        const now = snapshot(animal);
        const most = moved(last, now);
        assert.ok(most < 0.4, `${most.toFixed(2)} at ${t.toFixed(2)} s out of ${window}`);
        last = now;
      }
    }
  });
}

test('waiting, it lies flat between the glass and the pieces', () => {
  for (const name of NAMES) {
    for (const preset of PRESETS) {
      const animal = createAnimal(name, { preset, at: at([0, 0.6]), floor: FLOOR });
      for (let t = 0; t < 12; t += 0.1) {
        animal.pose('wait', t);
        vertices(animal, (p) => {
          assert.ok(p.z >= DEPTH.glass && p.z <= FIRST_LAYER, `${name} ${preset} at ${p.z.toFixed(3)}`);
        });
      }
    }
  }
});

test('a pose follows from the time alone, so it can be stopped, skipped and replayed', () => {
  for (const name of NAMES) {
    const once = createAnimal(name, { at: at([0, 0.6]), floor: FLOOR });
    const again = createAnimal(name, { at: at([0, 0.6]), floor: FLOOR });
    for (const [what, t] of /** @type {const} */ ([['out', 2.2], ['wait', 1], ['sit', 3], ['swim', 5]])) again.pose(what, t);
    for (const t of [0.7, 1.9, 3.3, 9]) {
      once.pose('out', t);
      again.pose('out', t);
      assert.ok(moved(snapshot(once), snapshot(again)) < 1e-6, `${name} at ${t}`);
    }
  }
});

test('in calm motion it is out at once and only sways', () => {
  for (const name of NAMES) {
    const animal = createAnimal(name, { at: at([0, 0.6]), floor: FLOOR });
    animal.pose('out', animal.long);
    const there = snapshot(animal);
    animal.pose('out', 0, true);
    const first = snapshot(animal);
    assert.ok(moved(there, first) < 0.7, `${name} is not out at once: ${moved(there, first)}`);
    let last = first;
    for (let t = 0; t < 4; t += 1 / 30) {
      animal.pose('out', t, true);
      const now = snapshot(animal);
      assert.equal(breach(animal), null, name);
      assert.ok(moved(first, now) < 0.6, `${name} travels in calm motion: ${moved(first, now)}`);
      assert.ok(moved(last, now) < 0.15, `${name} jerks in calm motion`);
      last = now;
    }
  }
});

test('in the pool it sits on its stone and swims round its place', () => {
  for (const name of casesOf(import.meta.url, NAMES, 4)) {
    const home = /** @type {[number, number, number]} */ ([0, 0, 0]);
    const animal = createAnimal(name, { at: home, floor: -1.6 });
    for (const what of /** @type {const} */ (['sit', 'swim'])) {
      animal.pose(what, 0);
      let last = snapshot(animal);
      for (let t = 1 / 30; t < 15; t += 1 / 30) {
        animal.pose(what, t);
        const now = snapshot(animal);
        assert.ok(moved(last, now) < 0.5, `${name} jumps in ${what} at ${t.toFixed(2)}: ${moved(last, now)}`);
        last = now;
        vertices(animal, (p) => {
          assert.ok(Math.abs(p.x) < 3.2 && p.y < 2.4 && p.y > (what === 'sit' ? -1.63 : -2.7), `${name} ${what}: ${p.x}, ${p.y}`);
        });
      }
    }
    // Sitting, it touches what it sits on.
    animal.pose('sit', 1);
    let lowest = Infinity;
    vertices(animal, (p) => { lowest = Math.min(lowest, p.y); });
    assert.ok(lowest < -1.6 + 0.3, `${name} hangs above its stone: ${lowest}`);
  }
});

test('its shape can be made ahead in small steps, and is then used', () => {
  for (const name of NAMES) {
    let steps = 0;
    for (const step of animalSteps(name, 'saver')) {
      step();
      steps++;
    }
    assert.ok(steps >= 4 && steps < 40, `${name}: ${steps} steps`);
    assert.equal([...animalSteps(name, 'saver')].length, 0, `${name} is made twice`);
    const animal = createAnimal(name, { preset: 'saver', at: at([0, 0]), floor: FLOOR });
    assert.equal(animal.object.children.length, 2);
    animal.dispose();
    assert.ok([...animalSteps(name, 'saver')].length, `${name} was not taken`);
  }
});

test('a kind that is not made yet still gets out', () => {
  assert.equal(createAnimal('narwhal', { at: at([0, 0]), floor: FLOOR }).long, KINDS.octopus.long);
});

test('under the sea it wears a wet twin, and the start screen stays dry', () => {
  const dry = createAnimal('crab', { at: at([0, 0]), floor: FLOOR });
  const soaked = soakAnimal(createAnimal('crab', { at: at([0, 0]), floor: FLOOR }));
  const material = (animal) => /** @type {any} */ (animal.object.getObjectByName('animal')).material;
  assert.equal(material(dry), animalMaterial);
  assert.notEqual(material(soaked), animalMaterial);
  assert.equal(material(soaked).userData.wet, true);
  assert.equal(animalMaterial.userData.wet, undefined);
  const shader = { vertexShader: '#include <common>\n#include <skinnormal_vertex>\n#include <project_vertex>', fragmentShader: '', uniforms: {} };
  material(soaked).onBeforeCompile(shader, /** @type {any} */ (null));
  assert.match(shader.vertexShader, /vSeaAt/);
  assert.match(shader.vertexShader, /objectNormal \/= vec3/);
});

test('the normals of a flat animal are turned the right way', () => {
  const shader = { vertexShader: '#include <skinnormal_vertex>' };
  fixSkinNormals(shader);
  assert.match(shader.vertexShader, /objectNormal \/= vec3/);
  assert.equal(animalMaterial.customProgramCacheKey(), 'pip-animal');
  assert.ok(ShaderChunk.skinnormal_vertex.length > 0);
});

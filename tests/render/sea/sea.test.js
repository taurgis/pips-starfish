/** The sea: one number for its height, within its budgets, and it can be freed. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Mesh, MeshBasicMaterial, PlaneGeometry, ShaderLib } from 'three';
import { plainMaterial, tintedMaterial } from '../../../src/render/engine/materials.js';
import { FLOOR, moonSpot, WALL } from '../../../src/render/places/anchors.js';
import { placeFor } from '../../../src/render/places/index.js';
import { createSea, soak, TIDE, wet } from '../../../src/render/sea/index.js';
import { DRY, water } from '../../../src/render/sea/water.js';
import { PARTS } from '../../../src/shared/campaign.js';

const PRESETS = ['high', 'balanced', 'saver'];

const parts = (sea) => sea.object.children;
const trianglesOf = (mesh) => ((mesh.geometry.index ?? mesh.geometry.attributes.position).count / 3) * (mesh.geometry.instanceCount ?? 1);

for (const preset of PRESETS) {
  test(`${preset}: within its draw calls and triangles, and nothing large that you see through`, () => {
    const sea = createSea(preset);
    for (const name of new Set(PARTS)) {
      sea.look(placeFor(name));
      assert.ok(parts(sea).length <= 4, `${name}: ${parts(sea).length} calls`);
      const triangles = parts(sea).reduce((sum, mesh) => sum + trianglesOf(mesh), 0);
      assert.ok(triangles <= 6000 * (preset === 'saver' ? 0.2 : 1), `${name}: ${triangles} triangles`);
    }
    const through = parts(sea).filter((mesh) => mesh.material.transparent).map((mesh) => mesh.name);
    // A thin band and small bubbles: no sheet over the screen.
    assert.deepEqual(through, preset === 'saver' ? ['surface'] : ['surface', 'bubbles']);
    const rows = parts(sea).find((mesh) => mesh.name === 'surface').geometry.attributes.row;
    const heights = Array.from({ length: rows.count }, (_, i) => rows.getX(i));
    assert.ok(Math.max(...heights) - Math.min(...heights) < 0.5);
    sea.dispose();
  });
}

test('the height is one number: it goes anywhere, stays there and moves nothing else', () => {
  const sea = createSea('balanced');
  sea.look(placeFor('reef'));
  assert.equal(sea.height, TIDE.flood);
  const before = parts(sea).map((mesh) => [mesh.visible, mesh.position.toArray()]);
  const halfway = (TIDE.flood + TIDE.ebb) / 2;
  for (const y of [TIDE.ebb, halfway, TIDE.flood, halfway]) {
    sea.set(y);
    assert.equal(sea.height, y);
    assert.equal(water.uSeaY.value, y);
  }
  sea.update(1, false);
  assert.equal(sea.height, halfway);
  assert.deepEqual(parts(sea).map((mesh) => [mesh.visible, mesh.position.toArray()]), before);
  // Every shader reads that same number, so no part can lag behind.
  for (const mesh of parts(sea)) assert.equal(mesh.material.uniforms.uSeaY, water.uSeaY, mesh.name);
  sea.dispose();
});

test('the tide goes beyond the top of the wall, and at ebb under the sand', () => {
  assert.ok(TIDE.flood > WALL.top + 3);
  assert.ok(TIDE.ebb < FLOOR - 0.4);
  // Where the moon hangs, it is above the sand and clear of the wall.
  for (const aspect of [0.46, 0.56, 1.33, 2.1]) {
    const [x, y, r] = moonSpot(aspect);
    assert.ok(y - r > WALL.top + 0.3 || x - r > 3.2, `${aspect}`);
  }
});

test('with calm motion the water stands still', () => {
  const sea = createSea('balanced');
  const at = water.uSeaTime.value;
  sea.update(0.5, true);
  assert.equal(water.uSeaTime.value, at);
  sea.update(0.5, false);
  assert.equal(water.uSeaTime.value, at + 0.5);
  sea.dispose();
});

test('the far bottom is painted ahead, once for a place, and not on Battery saver', () => {
  const sea = createSea('balanced');
  const steps = sea.ahead(placeFor('reef'));
  assert.ok(steps.length > 3, 'a rise a step');
  steps.forEach((run) => run());
  assert.equal(sea.ahead(placeFor('reef')).length, 0);
  sea.look(placeFor('reef'));
  const land = () => parts(sea).find((mesh) => mesh.name === 'land');
  const reef = land().geometry;
  sea.look(placeFor('ice'));
  assert.notEqual(land().geometry, reef);
  sea.look(placeFor('reef'));
  assert.equal(land().geometry, reef);
  sea.dispose();

  const saver = createSea('saver');
  assert.deepEqual(saver.ahead(placeFor('reef')), []);
  assert.ok(!parts(saver).some((mesh) => mesh.name === 'land'));
  saver.dispose();
});

test('the sea is freed, every place it painted with it, and leaves everything dry', () => {
  const sea = createSea('high');
  const owned = new Set();
  const left = new Map();
  const follow = () => {
    for (const mesh of parts(sea)) {
      for (const thing of [mesh.geometry, mesh.material]) {
        if (owned.has(thing)) continue;
        owned.add(thing);
        left.set(thing, 1);
        thing.addEventListener('dispose', () => { left.set(thing, left.get(thing) - 1); });
      }
    }
  };
  for (const name of ['reef', 'ice', 'kelp']) {
    sea.look(placeFor(name));
    follow();
  }
  sea.dispose();
  assert.deepEqual([...left.values()].filter((n) => n !== 0), []);
  assert.equal(water.uSeaY.value, DRY);
});

test('soak puts shared materials on wet twins and leaves the engine’s own dry', () => {
  const own = new MeshBasicMaterial();
  const figure = new Group();
  figure.add(...[plainMaterial, tintedMaterial, own].map((material) => new Mesh(new PlaneGeometry(1, 1), material)));
  const [plain, tinted, other] = soak(figure).children.map((mesh) => mesh.material);
  assert.notEqual(plain, plainMaterial);
  assert.notEqual(tinted, tintedMaterial);
  assert.equal(other, own);
  assert.ok(plain.userData.wet && tinted.userData.wet);
  assert.ok(!plainMaterial.userData.wet && !tintedMaterial.userData.wet);
  // The twins are made once, and each has a program of its own.
  assert.equal(soak(figure).children[0].material, plain);
  assert.notEqual(plain.customProgramCacheKey(), tinted.customProgramCacheKey());
});

test('a wet material colours what lies below the line, also after a change of Three.js', () => {
  for (const [material, lib] of [[wet(new MeshBasicMaterial()), ShaderLib.basic], [wet(new MeshBasicMaterial(), { glints: true }), ShaderLib.standard]]) {
    const shader = { uniforms: {}, vertexShader: lib.vertexShader, fragmentShader: lib.fragmentShader };
    material.onBeforeCompile(shader, null);
    assert.match(shader.vertexShader, /vSeaAt = \( modelMatrix \* seaAt \)/);
    assert.match(shader.fragmentShader, /uSeaY \+ seaWave/);
    assert.equal(shader.uniforms.uSeaY, water.uSeaY);
  }
  const twice = wet(wet(new MeshBasicMaterial()));
  assert.equal(twice.customProgramCacheKey().split('|sea').length, 2);
});

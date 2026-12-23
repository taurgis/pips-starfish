/**
 * @file How an animal is made (docs/architecture.md, "An animal"). Its parts are
 * glued into one skinned mesh, so that it costs one picture, one ink line and
 * one shadow however many parts move. Each part is a bone: moving the animal is
 * placing its bones, and no geometry changes.
 *
 * A kind of animal is `{ long, sounds, back, shape(detail), moves(at, floor) }`:
 * - `shape` is a generator that gives `{ parts, chains }`, with a `yield` now and
 *   then, so that it can be made ahead in small steps. A part is
 *   `{ name, in?, at, shapes?, details? }`, its shapes in its own coordinates,
 *   `in` the part it sits on. A chain is `{ name, bones, length, shapes,
 *   details? }`: bones `name0`, `name1` … along +y that a limb bends with.
 * - `moves` gives `(bone, moment)`, which places the bones, at rest each time,
 *   from the moment alone. `at` is the middle of its porthole and `floor` the
 *   height of the sand; bones are placed from the porthole.
 * - `back` is how far behind its own middle it reaches while it waits.
 * - `fit`, `[size, x, y]`, makes it small enough for the porthole while it waits,
 *   and moves it to the middle of the glass. It grows once it is in front of the rim.
 *   `mirrors`: it lies the other way round where the way out is to the left.
 */

import {
  Bone, BufferAttribute, Group, Matrix4, ShaderChunk, Skeleton, SkinnedMesh,
} from 'three';
import { ANIMAL_DETAIL, merge } from '../engine/geo.js';
import { actorInk, plainMaterial } from '../engine/materials.js';
import { wet } from '../sea/index.js';
import { away, ease, mix, span } from './motion.js';

/** @typedef {import('../../contracts.js').Animal} Animal */
/**
 * `what` is what it does. `f`: seconds since it was freed (0 behind the glass). `t`: the clock for
 * what goes on and on. `sway`: how much of that, less in calm motion. `dir`: only for `pass`, to
 * which side it goes by, 1 is to the right.
 * @typedef {{ what: 'wait'|'out'|'sit'|'swim'|'pass', f: number, t: number, sway: number, dir: number }} Moment
 */
/** @typedef {{ long: number, sounds: [number, import('../../contracts.js').AnimalSound][], back: number,
 *              fit?: [size: number, x: number, y: number], mirrors?: boolean,
 *              shape(detail: typeof ANIMAL_DETAIL.high): Generator<void, { parts: any[], chains?: any[] }>,
 *              moves(at: [number, number, number], floor: number):
 *                (bone: Record<string, any>, moment: Moment) => void }} Kind */

const CALM_SWAY = 0.35;
/**
 * The ink line of the figures keeps above the ground for whoever stands on it:
 * it never lets a vertex that rests above 0 be drawn below the mesh's own 0.
 * For an animal that is the middle of its porthole, so its line rests far below.
 */
const INK_REST = 100;
const FLATTENED = 'objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;';
const UPRIGHT = `mat3 sm = mat3( skinMatrix );
	objectNormal /= vec3( dot( sm[ 0 ], sm[ 0 ] ), dot( sm[ 1 ], sm[ 1 ] ), dot( sm[ 2 ], sm[ 2 ] ) );
	objectNormal = sm * objectNormal;`;

/**
 * Three.js turns the normals of a skinned mesh as if every bone had the same
 * size in all directions. An animal behind the glass is flat, so its normals
 * are turned the right way here, as Three.js does for instances.
 */
export function fixSkinNormals(shader) {
  const chunk = ShaderChunk.skinnormal_vertex;
  shader.vertexShader = shader.vertexShader.replace('#include <skinnormal_vertex>', chunk.replace(FLATTENED, UPRIGHT));
}

/** The look of the whole game, on a part that may be flat. */
function skinnedLook() {
  const material = plainMaterial.clone();
  material.onBeforeCompile = fixSkinNormals;
  material.customProgramCacheKey = () => 'pip-animal';
  return material;
}

/** Shared by every animal where there is no water: the start screen. */
export const animalMaterial = skinnedLook();
let underWater = null;
/** Its twin for a board with a sea, which colours what lies below the waterline. */
export const wetAnimalMaterial = () => (underWater ??= wet(skinnedLook()));

/**
 * Behind the glass there is hardly any room: the pieces lie 0.06 in front of it.
 * A waiting animal is pressed to a quarter of its depth, between `GAP` and that,
 * and gets its depth back while it starts to move. `LIFT`, and at least
 * `CLEAR`, keeps all of it in front of the rim from then on, and only then does it grow out of its `fit`.
 */
const THIN = 0.25;
const GAP = 0.005;
const LIFT = 0.075;
const CLEAR = 0.09;
const UNFOLD = 0.16;
const GROWN = 0.5;
const WHOLE = /** @type {const} */ ([1, 0, 0]);

/** Which bones each vertex follows: `pick(i)` gives [bone, other bone, how much of the other]. */
function skin(geometry, pick) {
  const count = geometry.attributes.position.count;
  const index = new Uint16Array(count * 4);
  const weight = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const [a, b, k] = pick(i);
    index.set([a, b], i * 4);
    weight.set([1 - k, k], i * 4);
  }
  geometry.setAttribute('skinIndex', new BufferAttribute(index, 4));
  geometry.setAttribute('skinWeight', new BufferAttribute(weight, 4));
  return geometry;
}

/** The same, made in one go. */
export function buildShape(kind, preset) {
  const work = shaping(kind, preset);
  let step = work.next();
  while (!step.done) step = work.next();
  return step.value;
}

/**
 * The mesh of one kind at one quality, and where its bones rest, made a piece at a time.
 * @yields {void} between the pieces
 */
export function* shaping(kind, preset) {
  const { parts, chains = [] } = yield* kind.shape(ANIMAL_DETAIL[preset]);
  yield;
  const bones = [{ name: 'root', parent: -1, at: [0, 0, 0], rest: [0, 0, 0] }];
  const solid = [];
  const line = [];
  const add = (geometry, outlined) => {
    solid.push(geometry);
    if (outlined) line.push(geometry.clone());
  };
  for (const part of parts) {
    const parent = part.in ? bones.findIndex((bone) => bone.name === part.in) : 0;
    const rest = part.at.map((v, i) => v + bones[parent].rest[i]);
    const self = bones.push({ name: part.name, parent, at: part.at, rest }) - 1;
    for (const [list, outlined] of [[part.shapes, true], [part.details, false]]) {
      for (const geometry of list ?? []) {
        geometry.translate(rest[0], rest[1], rest[2]);
        add(skin(geometry, () => [self, self, 0]), outlined);
      }
    }
  }
  chains.forEach((chain, n) => {
    // Each chain rests well away from the rest, so that its ink normals are its own.
    const x = 4 + n * 2;
    const step = chain.length / (chain.bones - 1);
    const first = bones.length;
    for (let i = 0; i < chain.bones; i++) {
      bones.push({ name: `${chain.name}${i}`, parent: 0, at: [x, i * step, 0], rest: [x, i * step, 0] });
    }
    for (const [list, outlined] of [[chain.shapes, true], [chain.details, false]]) {
      for (const geometry of list ?? []) {
        geometry.translate(x, 0, 0);
        const at = geometry.attributes.position;
        add(skin(geometry, (v) => {
          const k = Math.max(0, Math.min(chain.bones - 1, at.getY(v) / step));
          const low = Math.min(chain.bones - 2, Math.floor(k));
          return [first + low, first + low + 1, k - low];
        }), outlined);
      }
    }
  });
  yield;
  const whole = merge(solid);
  yield;
  return { solid: whole, line: merge(line).translate(0, -INK_REST, 0), bones };
}

/**
 * @param {Kind} kind
 * @param {ReturnType<typeof buildShape>} shape
 * @param {{ at: [number, number, number], floor: number }} where
 * @returns {Animal}
 */
export function createRigged(kind, shape, { at, floor }) {
  const object = new Group();
  object.position.set(at[0], at[1], at[2]);
  const mesh = new SkinnedMesh(shape.solid, animalMaterial);
  mesh.name = 'animal';
  mesh.castShadow = true;

  const bones = shape.bones.map(({ name, at: place }) => {
    const bone = new Bone();
    bone.name = name;
    bone.position.set(place[0], place[1], place[2]);
    return bone;
  });
  shape.bones.forEach(({ parent }, i) => (parent < 0 ? mesh : bones[parent]).add(bones[i]));
  // Bound where the bones rest, with the mesh at the middle of the porthole.
  mesh.updateMatrixWorld(true);
  const skeleton = new Skeleton(bones);
  mesh.bind(skeleton);
  object.add(mesh);

  const ink = new SkinnedMesh(shape.line, actorInk);
  ink.name = 'animal ink';
  ink.userData.ink = true;
  ink.bind(skeleton, new Matrix4().makeTranslation(0, INK_REST, 0));
  object.add(ink);
  // It reaches far outside where it rests, and it is always in view.
  mesh.frustumCulled = false;
  ink.frustumCulled = false;

  const bone = Object.fromEntries(bones.map((b) => [b.name, b]));
  const move = kind.moves(at, floor);
  const [small, dx, dy] = kind.fit ?? WHOLE;
  const aside = kind.mirrors ? dx * away(at[0]) : dx;

  const animal = {
    object,
    long: kind.long,
    sounds: kind.sounds,
    /** @param {Moment['what']} what @param {number} t @param {number} [dir] for `pass` */
    pose(what, t, calm = false, dir = 1) {
      for (let i = 0; i < bones.length; i++) {
        const [x, y, z] = shape.bones[i].at;
        bones[i].position.set(x, y, z);
        bones[i].quaternion.identity();
        bones[i].scale.set(1, 1, 1);
      }
      const out = calm ? kind.long : Math.max(0, t);
      const f = what === 'out' ? out : 0;
      move(bone, { what, f, t, sway: calm ? CALM_SWAY : 1, dir });
      const behind = what === 'wait' || what === 'out';
      const unfolded = behind ? ease(span(f, 0, UNFOLD)) : 1;
      const grown = behind ? ease(span(f, UNFOLD, GROWN)) : 1;
      const size = mix(small, 1, grown);
      object.scale.set(size, size, mix(THIN, 1, unfolded));
      object.position.set(
        at[0] + mix(aside, 0, grown),
        at[1] + mix(dy, 0, grown),
        at[2] + (behind ? mix(GAP - kind.back * THIN, Math.max(CLEAR, LIFT - kind.back), unfolded) : 0),
      );
    },
    dispose() {
      shape.solid.dispose();
      shape.line.dispose();
      skeleton.dispose();
    },
  };
  animal.pose('wait', 0);
  return animal;
}

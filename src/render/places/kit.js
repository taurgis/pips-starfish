/**
 * @file How every place is built. A place is a recipe: its colours, the wall
 * that the holes are in, and what stands and grows on the sand. The kit builds
 * the sand, puts everything in its spot, merges it into the few meshes the
 * budgets allow, adds the holes and the porthole of a level, and frees it again.
 *
 * A recipe (reef.js shows one). In all of it y is the height above the sand.
 *
 *   name, sea     as `Place` in contracts.js
 *   sand          { colours: [a, b], shade, pool, rim, pools: [[x, z, rx, rz]] }:
 *                 blotches of two colours, darker along the foot of the wall,
 *                 and the pools that show at ebb, each in a rim of wet sand
 *   wall          [(d, rnd) => shapes]: what the holes are in, in parts that are
 *                 each built in a step of their own. Nothing of it may reach
 *                 further forward than `DEPTH.front` (anchors.js)
 *   props         [{ make(d, rnd) => shapes, at: [[x, z, scale?, turn?]], extra? }]:
 *                 what stands on the sand, never in front of `WALL.clear`.
 *                 `extra` things are left out on Battery saver
 *   plants        [[x, z, height, colour]]: weeds, which sway under water and
 *                 lie low at ebb
 *   litter        [(d, rnd) => shapes]: small flat things, strewn over the sand
 *                 of the start screen
 *   front         { rim, hole, frame, rivet, glass }: colours of the holes and
 *                 the porthole
 *   mist          { lift, strength, grey }: how what is round the wreck steps back
 *                 (mist.js)
 *
 * `d` is the detail of the quality (`DETAIL` of engine/geo.js).
 */

import {
  BufferAttribute, BufferGeometry, Color, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { blob, DETAIL, merge, ring } from '../engine/geo.js';
import { actorInk, plainMaterial, sceneInk, tintedMaterial, withMist } from '../engine/materials.js';
import { wet } from '../sea/index.js';
import { DEPTH, FLOOR, WALL } from './anchors.js';
import { dunesGeometry } from './dunes.js';
import { noise } from './noise.js';
import { blade, face, patch, random } from './shapes.js';

const soft = () => new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });

/** The wall and what stands on the sand. */
export const sceneryMaterial = withMist(wet(soft()));
/** The sand, with light that moves over it under water. */
export const sandMaterial = wet(soft(), { glints: true });

/** The sand of the start screen: it fills the screen, so no lamp is worked out for it,
 *  and the light on it is faint, or its painted dunes are lost. */
export const plainSandMaterial = wet(new MeshBasicMaterial({ vertexColors: true, toneMapped: false }), { glints: 0.045 });

/** Weeds: `bend.x` is how far a point stands above the sand, `bend.y` its own time. */
export const plantMaterial = soft();
plantMaterial.onBeforeCompile = (shader) => {
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nattribute vec2 bend;\nuniform float uSeaY;\nuniform float uSeaTime;')
    .replace('#include <begin_vertex>', `#include <begin_vertex>
	float afloat = smoothstep( float( ${FLOOR} ) - 0.3, float( ${FLOOR} ) + 3.0, uSeaY );
	// At ebb they lie down away from the wall, never across it.
	transformed.x += bend.x * ( sin( uSeaTime * 0.9 + bend.y + bend.x * 0.8 ) * 0.07 * afloat
		+ sign( transformed.x ) * ( 0.26 + 0.16 * sin( bend.y * 7.0 ) ) * ( 1.0 - afloat ) );
	transformed.y -= bend.x * 0.42 * ( 1.0 - afloat );`);
};
plantMaterial.customProgramCacheKey = () => 'pip-weed';
withMist(wet(plantMaterial));

const SHARED = new Set([sceneryMaterial, sandMaterial, plainSandMaterial, plantMaterial, plainMaterial, tintedMaterial, actorInk, sceneInk]);

/** How far the sand reaches: to both sides, to the back and towards the camera. */
/** `front` is where the fine floor ends. One flat strip goes on to `far`, past the camera: when a
 *  card comes up the picture moves down, and there is nothing under the sand. */
const SAND = { side: 24, back: -9, front: 40, far: 160 };
const CELL = { high: 0.55, balanced: 0.7, saver: 1.2 };

/** Grid lines: close together where the camera looks, wide apart beyond. */
function lines(from, nearFrom, nearTo, to, cell) {
  const out = [];
  const add = (a, b, step) => {
    const count = Math.ceil((b - a) / step);
    for (let i = 0; i < count; i++) out.push(a + ((b - a) * i) / count);
  };
  add(from, nearFrom, 2.4);
  add(nearFrom, nearTo, cell);
  add(nearTo, to, 2.4);
  out.push(to);
  return out;
}

/** The floor: blotches of two colours, shaded along the foot of the wall. */
function sandGeometry(sand, preset) {
  const [a, b] = sand.colours.map((colour) => new Color(colour));
  const shade = new Color(sand.shade);
  const xs = lines(-SAND.side, -8, 8, SAND.side, CELL[preset]);
  const zs = [...lines(SAND.back, -3, 4, SAND.front, CELL[preset]), SAND.far];
  const position = [];
  const colours = [];
  const colour = new Color();
  for (const z of zs) {
    for (const x of xs) {
      colour.copy(a).lerp(b, noise(x * 0.6 + 3, z * 0.8 + 7)).multiplyScalar(0.96 + 0.08 * noise(x * 1.9, z * 1.9));
      const foot = Math.max(0, 1 - Math.abs(z + 0.2) / 1.1) * Math.max(0, Math.min(1, 3.4 - Math.abs(x)));
      colour.lerp(shade, foot * 0.7);
      position.push(x, 0, z);
      colours.push(colour.r, colour.g, colour.b);
    }
  }
  const index = [];
  for (let j = 0; j < zs.length - 1; j++) {
    for (let i = 0; i < xs.length - 1; i++) {
      const at = j * xs.length + i;
      index.push(at, at + xs.length, at + xs.length + 1, at, at + xs.length + 1, at + 1);
    }
  }
  const geometry = new BufferGeometry();
  const count = position.length / 3;
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(count * 3).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(colours), 3));
  geometry.setAttribute('tint', new BufferAttribute(new Float32Array(count), 1));
  geometry.setIndex(index);
  return geometry;
}

/** Glues shapes that already have their ink directions, or need none. */
function join(parts) {
  const list = parts.map((g) => (g.index ? g : g.setIndex([...Array(g.attributes.position.count).keys()])));
  const merged = mergeGeometries(list, false);
  for (const part of list) part.dispose();
  return merged;
}

/** One thing on its spot. */
function standing(prop, d, [x, z, scale = 1, turn = 0], seed) {
  return merge(prop.make(d, random(seed)).flat()
    .map((g) => g.scale(scale, scale, scale).rotateY(turn).translate(x, 0, z)));
}

/** A weed of three blades, with how far each point can bend. */
function tuft(d, [x, z, high, colour], seed) {
  const rnd = random(seed + 3);
  return [[0, 1], [-0.24, 0.68], [0.26, 0.52]].map(([dx, k], i) => {
    const geometry = blade(d, high * k, colour, rnd);
    const at = geometry.attributes.position;
    const bend = new Float32Array(at.count * 2);
    for (let v = 0; v < at.count; v++) bend.set([Math.max(0, at.getY(v)), seed * 1.7 + i * 2.1], v * 2);
    geometry.setAttribute('bend', new BufferAttribute(bend, 2));
    return geometry.translate(x + dx, 0, z + i * 0.02);
  });
}

/** A mesh that stands on the sand. */
function onSand(geometry, material, name, { ink = false, receive = true } = {}) {
  const mesh = new Mesh(geometry, material);
  mesh.name = name;
  mesh.position.y = FLOOR;
  mesh.receiveShadow = receive;
  if (ink) {
    const line = new Mesh(geometry, sceneInk);
    line.name = `${name} ink`;
    line.userData.ink = true;
    mesh.add(line);
  }
  return mesh;
}

/** The holes and the porthole of one level. */
function frontGeometry(look, level, d) {
  const holes = level.holes.flatMap(([x, y]) => [
    face(x, y - FLOOR, DEPTH.hole, 0.285, look.rim),
    face(x, y - FLOOR, DEPTH.hole + 0.004, 0.2, look.hole),
  ]);
  const [wx, wy, r] = level.window;
  const y = wy - FLOOR;
  const frame = ring({ c: [0, 0, 0], radius: r * 1.07, tube: r * 0.12, seg: [d.ring[0] + 3, d.level ? 40 : d.ring[1] * 3] }, look.frame)
    .scale(1, 1, 0.3 / Math.max(1, r))
    .translate(wx, y, WALL.z);
  const rivets = Array.from({ length: 8 }, (_, k) => {
    const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
    return blob({ c: [wx + Math.cos(a) * r * 1.07, y + Math.sin(a) * r * 1.07, WALL.z + 0.035], r: [0.06, 0.06, 0.03], seg: d.tiny }, look.rivet);
  });
  return merge([face(wx, y, DEPTH.glass, r, look.glass, 40), frame, ...rivets, ...holes]);
}

/** @returns {import('../../contracts.js').Place} */
export function createPlace(recipe) {
  /** Scenery being made, per quality: what is still to do and what came out. */
  const jobs = new Map();

  function jobFor(preset) {
    let job = jobs.get(preset);
    if (job) return job;
    const d = DETAIL[preset];
    const wanted = recipe.props.filter((prop) => !(preset === 'saver' && prop.extra));
    const kinds = [];
    const half = Math.ceil(recipe.plants.length / 2);
    let floor;
    let weeds;
    job = { todo: [] };
    job.todo.push(
      () => { floor = sandGeometry(recipe.sand, preset); },
      () => {
        const pools = recipe.sand.pools.flatMap(([x, z, rx, rz]) => [
          patch(x, z, rx * 1.3, rz * 1.35, recipe.sand.rim, 0.006, 18),
          patch(x, z, rx, rz, recipe.sand.pool, 0.012, 18),
        ]);
        job.sand = join([floor, ...pools]);
      },
      ...recipe.wall.map((part, n) => () => { kinds.push(merge(part(d, random(5 + n)).flat())); }),
      ...wanted.flatMap((prop, n) => prop.at.map((spot, i) => () => { kinds.push(standing(prop, d, spot, n * 31 + i + 1)); })),
      () => { job.solid = join(kinds); },
      () => { weeds = recipe.plants.slice(0, half).flatMap((plant, n) => tuft(d, plant, n)); },
      () => { job.plants = join([...weeds, ...recipe.plants.slice(half).flatMap((plant, n) => tuft(d, plant, half + n))]); },
    );
    jobs.set(preset, job);
    return job;
  }

  return {
    name: recipe.name,
    // The same place without its wreck, keeping what the wall holds that is land
    // (`around`): what the map shows of it (tools/map-scenes.js).
    bare: () => createPlace({ ...recipe, wall: recipe.around ?? [] }),
    sea: recipe.sea,
    mist: recipe.mist,
    *steps(preset) {
      const job = jobFor(preset);
      for (let left = job.todo.length; left > 0; left--) yield () => job.todo.shift()?.();
    },
    build(preset) {
      const job = jobFor(preset);
      while (job.todo.length) job.todo.shift()();
      jobs.delete(preset);
      const group = new Group();
      group.name = 'place';
      group.add(
        onSand(job.sand, sandMaterial, 'sand'),
        onSand(job.solid, sceneryMaterial, 'solid', { ink: true }),
        onSand(job.plants, plantMaterial, 'plants', { receive: false }),
      );
      return group;
    },
    yard() {
      const mesh = onSand(dunesGeometry(recipe.sand), plainSandMaterial, 'sand', { receive: false });
      mesh.position.y = 0;
      mesh.frustumCulled = false;
      return mesh;
    },
    garden(preset, { move, litter, settle, ink }) {
      // Smaller than in a level, and behind the animals: the coarsest detail will do.
      const d = DETAIL[preset === 'high' ? 'balanced' : 'saver'];
      const things = [];
      const weeds = [];
      /** Put a thing where `settle` wants it, or leave it out. */
      const place = (geometry, list) => {
        geometry.computeBoundingBox();
        const to = settle(geometry.boundingBox);
        if (!to) {
          geometry.dispose();
          return;
        }
        const { min, max } = geometry.boundingBox;
        const [x, z] = [(min.x + max.x) / 2, (min.z + max.z) / 2];
        geometry.translate(-x, 0, -z).scale(to.k, to.k, to.k).translate(x + to.dx, 0, z + to.dz);
        const { bend } = geometry.attributes;
        if (bend) for (let i = 0; i < bend.count; i++) bend.setX(i, bend.getX(i) * to.k);
        list.push(geometry);
      };
      /** @type {(spot: any[]) => any} the spot, where the start screen has it */
      const moved = ([x, z, ...rest]) => [...move(x, z), ...rest];
      const small = recipe.litter ?? [];
      const steps = [
        ...recipe.props.flatMap((prop, n) => prop.at.map((spot, i) => () => {
          place(standing(prop, d, moved(spot), n * 31 + i + 1), things);
        })),
        ...recipe.plants.map((plant, n) => () => { place(join(tuft(d, moved(plant), n)), weeds); }),
        // A few small things a step: each is little work.
        ...Array.from({ length: Math.ceil(litter.length / 4) }, (_, n) => () => {
          if (small.length) litter.slice(n * 4, n * 4 + 4).forEach(([x, z, size, turn], i) => place(standing({ make: small[(n * 4 + i) % small.length] }, d, [x, z, size, turn], n * 17 + i + 3), things));
        }),
      ];
      return {
        steps,
        build() {
          const group = new Group();
          group.name = 'garden';
          if (things.length) group.add(onSand(join(things), sceneryMaterial, 'solid', { ink, receive: false }));
          if (weeds.length) group.add(onSand(join(weeds), plantMaterial, 'plants', { receive: false }));
          for (const mesh of group.children) mesh.position.y = 0;
          return group;
        },
      };
    },
    front(level, preset) {
      return onSand(frontGeometry(recipe.front, level, DETAIL[preset]), sceneryMaterial, 'front', { ink: true });
    },
  };
}

/**
 * Frees everything that `build` or `front` made. The materials are shared and
 * stay; a material of a place's own goes.
 *
 * @param {import('three').Object3D} object
 */
export function freeScenery(object) {
  const geometries = new Set();
  const materials = new Set();
  object.traverse((node) => {
    const mesh = /** @type {any} */ (node);
    if (mesh.geometry) geometries.add(mesh.geometry);
    if (mesh.material && !SHARED.has(mesh.material)) materials.add(mesh.material);
    if (mesh.isInstancedMesh) mesh.dispose();
  });
  for (const geometry of geometries) geometry.dispose();
  for (const material of materials) material.dispose();
  object.removeFromParent();
}

/**
 * @file The hermit crab: an orange crab in a shell that is too nice to leave. One skinned mesh with
 * its shadow and ink line. Where she is and what she does is the board's to say.
 *
 * As a real one moves: she walks on two pairs of legs behind the claws, diagonal legs together, in
 * short bursts with a stop between, drags her shell, which follows late, sweeps and flicks her
 * feelers, looks about on eye stalks and draws back into the shell.
 *
 * She is built facing the child, with her middle at the origin and her back at z = 0.
 */

import { Group } from 'three';
import { cyl, DETAIL, merge, tube } from '../engine/geo.js';
import { actorInk, plainMaterial } from '../engine/materials.js';
import { ball, both, darker, eyes, form, lighter, smile } from '../animals/parts.js';
import { bindTo, createBones, skinned } from './rig.js';

/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */

const SHELL = '#ffe1ad';
const BAND = '#b8606c';
const CRAB = '#ff8533';
const BROWN = '#5c2f2a';

/** The legs, two on each side: side, and 0 in front, 1 behind. */
const LEGS = [[-1, 0], [1, 0], [-1, 1], [1, 1]];
/** The diagonal pairs: front left goes with back right. */
const BEAT = [0, Math.PI, Math.PI, 0];

/** Where each bone sits, from the middle of the crab. `in` is the bone that carries it. */
const BONES = [
  { name: 'all', at: [0, 0, 0] },
  { name: 'shell', in: 'all', at: [0.07, 0.08, 0.13] },
  { name: 'body', in: 'all', at: [-0.05, -0.09, 0.22] },
  { name: 'eyeL', in: 'body', at: [-0.085, 0.07, 0.07] },
  { name: 'eyeR', in: 'body', at: [0.085, 0.07, 0.07] },
  { name: 'feelL', in: 'body', at: [-0.04, 0.09, 0.05] },
  { name: 'feelR', in: 'body', at: [0.04, 0.09, 0.05] },
  { name: 'clawL', in: 'body', at: [-0.14, -0.05, 0.08] },
  { name: 'clawR', in: 'body', at: [0.14, -0.05, 0.08] },
  { name: 'jawL', in: 'clawL', at: [-0.09, -0.08, 0.03] },
  { name: 'jawR', in: 'clawR', at: [0.1, -0.08, 0.03] },
  ...LEGS.map(([s, k]) => ({ name: `leg${s}${k}`, in: 'body', at: [s * (0.13 + 0.01 * k), k ? 0.0 : -0.07, k ? -0.07 : 0] })),
];
const NUMBER = Object.fromEntries(BONES.map((bone, i) => [bone.name, i]));

/** A whelk's shell: a fat whorl, and a spire that winds up to the right, in bands. */
function shell(detail) {
  const bands = (t, theta, out) => out.set(Math.floor(t * 9 + theta / (Math.PI * 2)) % 2 ? SHELL : lighter(BAND, 0.25));
  const turns = [];
  for (let i = 0; i <= 14; i += 1) {
    const u = i / 14;
    const angle = Math.PI * 1.1 + u * Math.PI * 3.6;
    const wide = 0.17 * (1 - u) ** 0.85;
    turns.push([u * 0.27 + Math.cos(angle) * wide, u * 0.27 + Math.sin(angle) * wide, 0.02 * (1 - u)]);
  }
  return [
    form(detail, [0.02, 0.02, -0.01], [0.245, 0.225, 0.12], SHELL),
    tube({ path: turns, steps: detail.tube[0] * 2, sides: detail.sides, radius: (t) => 0.105 * (1 - t) + 0.02, color: bands }),
    ball(detail, [0.27, 0.27, 0], [0.028, 0.028, 0.028], BAND, { size: 'tiny' }),
    // The dark mouth of the shell, where she backs in.
    ball(detail, [-0.11, -0.1, 0.08], [0.15, 0.13, 0.07], BROWN, { size: 'mid' }),
  ];
}

/** The coil on the side of the whorl that the child sees: it is what makes a shell of the ball. */
function coil(detail) {
  const path = [];
  for (let i = 0; i <= 20; i += 1) {
    const u = i / 20;
    const angle = u * Math.PI * 4;
    const x = 0.105 + Math.cos(angle) * 0.135 * u;
    const y = 0.085 + Math.sin(angle) * 0.135 * u;
    // Just above the skin of the whorl.
    const rim = ((x - 0.02) / 0.245) ** 2 + ((y - 0.02) / 0.225) ** 2;
    path.push([x, y, 0.12 * Math.sqrt(Math.max(0, 1 - rim)) - 0.004]);
  }
  return [tube({
    path, steps: detail.tube[0] * 3, sides: 4, radius: (t) => 0.012 + 0.018 * t,
    color: (_t, _a, out) => out.set(darker(BAND, 0.8)),
  })];
}

function legShapes(detail, s) {
  return [
    ball(detail, [s * 0.11, -0.035, 0], [0.12, 0.042, 0.045], CRAB, { rot: [0, 0, s * -0.35], size: 'small' }),
    ball(detail, [s * 0.225, -0.13, 0], [0.035, 0.105, 0.035], darker(CRAB, 0.9), { rot: [0, 0, s * 0.3], size: 'small' }),
    ball(detail, [s * 0.262, -0.235, 0], [0.022, 0.04, 0.022], BROWN, { rot: [0, 0, s * 0.3], size: 'tiny' }),
  ];
}

/** The right claw is the big one, as with many hermit crabs. */
function claw(detail, s) {
  const big = s > 0 ? 1.2 : 1;
  return {
    hand: [
      ball(detail, [s * 0.05, -0.04, 0.02], [0.065 * big, 0.04, 0.04], darker(CRAB, 0.9), { rot: [0, 0, s * -0.6] }),
      ball(detail, [s * 0.11, -0.1, 0.05], [0.08 * big, 0.07 * big, 0.055], lighter(CRAB, 0.12)),
      ball(detail, [s * 0.09, -0.17 * big, 0.05], [0.03, 0.055 * big, 0.03], CRAB, { rot: [0, 0, s * -0.25], size: 'small' }),
    ],
    jaw: [ball(detail, [s * 0.05, -0.07 * big, 0.02], [0.03, 0.06 * big, 0.03], CRAB, { rot: [0, 0, s * 0.45], size: 'small' })],
  };
}

/**
 * The shapes of each bone, in its own coordinates: `shapes` get the ink line, `details` do not.
 * Legs and claws are thin, so `fine` detail on them would not be seen.
 */
function parts(detail, fine) {
  const eye = eyes(detail, 0, 0.11, 0.015, 0.064);
  // `eyes` gives a pair: the two whites and the two pupils fall on the same spot, so one of each.
  const one = { shapes: eye.shapes.slice(0, 1), details: eye.details.slice(0, 2) };
  const stalk = () => [cyl({ c: [0, 0.055, 0], r: 0.022, len: 0.11, sides: detail.sides }, darker(CRAB, 0.9), 0)];
  const feeler = (s) => [tube({
    path: [[0, 0, 0], [s * 0.1, 0.16, 0.03], [s * 0.24, 0.23, 0.04], [s * 0.33, 0.2, 0.03]],
    steps: detail.tube[0], sides: 4, radius: (t) => 0.013 * (1 - t * 0.6), color: (_t, _a, out) => out.set(darker(CRAB, 0.75)),
  })];
  const list = {
    shell: { shapes: shell(detail), details: coil(detail) },
    body: {
      shapes: [form(detail, [0, -0.01, 0], [0.16, 0.125, 0.11], CRAB)],
      details: [
        ...both((s) => ball(detail, [s * 0.1, -0.035, 0.095], [0.032, 0.022, 0.016], '#ffc2a8', { size: 'tiny' })),
        smile(detail, 0.035, [0, -0.028, 0.112]),
      ],
    },
    eyeL: { shapes: [...stalk(), ...one.shapes.map((g) => g.clone())], details: one.details.map((g) => g.clone()) },
    eyeR: { shapes: [...stalk(), ...one.shapes], details: one.details },
    feelL: { details: feeler(-1) },
    feelR: { details: feeler(1) },
    clawL: { shapes: claw(fine, -1).hand },
    clawR: { shapes: claw(fine, 1).hand },
    jawL: { shapes: claw(fine, -1).jaw },
    jawR: { shapes: claw(fine, 1).jaw },
    ...Object.fromEntries(LEGS.map(([s, k]) => [`leg${s}${k}`, { shapes: legShapes(fine, s) }])),
  };
  for (const g of [...eye.shapes.slice(1), ...eye.details.slice(2)]) g.dispose();
  return list;
}

/** Where a bone rests, from the middle of the crab. */
function rest(name) {
  const { at, in: parent } = BONES[NUMBER[name]];
  if (!parent) return at;
  const under = rest(parent);
  return [at[0] + under[0], at[1] + under[1], at[2] + under[2]];
}

/** The geometry for each quality, kept: she is small, and the same in every level. */
const shapes = new Map();

/**
 * Her shape in small steps, so that it can be made ahead: all of it, and apart from that what gets
 * the ink line. Pupils, cheeks, mouth and feelers get none.
 * @param {QualityPreset} preset
 * @yields {() => void}
 */
export function* crabSteps(preset) {
  if (shapes.has(preset)) return;
  const solid = /** @type {import('three').BufferGeometry[]} */ ([]);
  const line = /** @type {import('three').BufferGeometry[]} */ ([]);
  let list = null;
  // She is small on the board: High draws her no finer than Balanced.
  yield () => { list = parts(DETAIL[preset === 'high' ? 'balanced' : preset], DETAIL.saver); };
  yield () => {
    for (const [name, part] of Object.entries(list)) {
      const [x, y, z] = rest(name);
      const place = (geometry) => bindTo(geometry, NUMBER[name]).translate(x, y, z);
      for (const geometry of part.shapes ?? []) {
        solid.push(place(geometry));
        line.push(geometry.clone());
      }
      for (const geometry of part.details ?? []) solid.push(place(geometry));
    }
  };
  yield () => {
    if (shapes.has(preset)) return;
    shapes.set(preset, { solid: merge(solid), line: merge(line) });
  };
}

/** @typedef {{ walk: number, phase: number, way: number, up: number, tuck: number, look: number,
 *              snip: number, clock: number, sway: number }} CrabPose
 *  `walk`: how much she is walking, `phase` of her gait, `way` -1 to 1 where she turns to sideways,
 *  `up` -1 to 1 the same for up and down. `tuck`: 1 drawn back into her shell. `look`: her eyes,
 *  -1 to 1. `snip`: her claws. `clock` and `sway`: what goes on by itself, and how much of it. */

/**
 * @param {QualityPreset} preset
 * @returns {{ object: any, pose(pose: CrabPose): void, dispose(): void }}
 */
export function createCrab(preset) {
  for (const step of crabSteps(preset)) step();
  const bones = createBones();
  for (const { at, in: parent } of BONES) {
    bones.add({ parent: parent === undefined ? undefined : NUMBER[parent], at: /** @type {[number, number, number]} */ (at) });
  }
  const skeleton = bones.skeleton();
  const shape = shapes.get(preset);
  // Copies, because `skinned` moves what it is given.
  const solid = shape.solid.clone();
  const line = shape.line.clone();
  const body = skinned(solid, plainMaterial, 'crab');
  body.castShadow = true;
  body.receiveShadow = true;
  const ink = skinned(line, actorInk, 'crab ink');
  ink.userData.ink = true;
  body.add(...bones.roots);
  const object = new Group();
  object.name = 'crab';
  for (const mesh of [body, ink]) {
    mesh.bind(skeleton, mesh.matrixWorld);
    object.add(mesh);
  }
  const bone = Object.fromEntries(BONES.map(({ name }, i) => [name, bones.bones[i]]));
  const home = BONES.map(({ at }) => at);

  /** @param {CrabPose} p */
  function pose({ walk, phase, way, up, tuck, look, snip, clock, sway }) {
    bones.bones.forEach((one, i) => {
      one.position.set(home[i][0], home[i][1], home[i][2]);
      one.rotation.set(0, 0, 0);
      one.scale.setScalar(1);
    });
    const breathe = Math.sin(clock * 2.3) * sway;
    // She turns the way she goes, and the shell comes after her.
    bone.all.rotation.set(0, way * 0.55, -way * 0.14 * walk + up * 0.1 * walk);
    bone.all.position.y = walk * 0.035 * Math.abs(Math.sin(phase));
    bone.shell.position.x -= way * walk * 0.05;
    bone.shell.position.y -= up * walk * 0.04;
    bone.shell.rotation.z = walk * 0.09 * Math.sin(phase + 0.9) + breathe * 0.012;

    bone.body.position.x += tuck * 0.09;
    bone.body.position.y += tuck * 0.1 + breathe * 0.006;
    bone.body.position.z -= tuck * 0.09;
    bone.body.scale.setScalar(1 - tuck * 0.45);

    for (const [name, s] of /** @type {const} */ ([['eyeL', -1], ['eyeR', 1]])) {
      // The stalks sink as she draws back, and lean where she looks.
      bone[name].rotation.z = -s * 0.16 - look * 0.4 + Math.sin(clock * 1.3 + s) * 0.09 * sway;
      bone[name].scale.set(1, 1 - tuck * 0.55, 1);
    }
    for (const [name, s] of /** @type {const} */ ([['feelL', -1], ['feelR', 1]])) {
      // Feelers never stop: a slow sweep, and now and then a quick flick.
      const flick = Math.max(0, Math.sin(clock * 0.9 + s * 2)) ** 12;
      bone[name].rotation.z = s * (Math.sin(clock * 1.7 + s) * 0.12 + flick * 0.45) * sway - way * walk * 0.25 - s * tuck * 0.9;
    }
    for (const [name, jaw, s] of /** @type {const} */ ([['clawL', 'jawL', -1], ['clawR', 'jawR', 1]])) {
      bone[name].rotation.z = s * (walk * 0.16 * Math.sin(phase + (s > 0 ? Math.PI : 0)) + snip * 0.75 - tuck * 0.5);
      bone[name].position.y += snip * 0.04;
      bone[jaw].rotation.z = s * (0.08 + snip * 0.55 * Math.abs(Math.sin(clock * 9)));
    }
    LEGS.forEach(([s, k], i) => {
      const leg = bone[`leg${s}${k}`];
      const step = Math.sin(phase + BEAT[i]);
      // A foot swings forward in the air and pushes back on the ground.
      leg.rotation.z = s * (walk * 0.42 * step - tuck * 0.7 + Math.sin(clock * 2 + i * 1.9) * 0.025 * sway);
      leg.position.y += walk * 0.05 * Math.max(0, Math.cos(phase + BEAT[i]));
      leg.position.x -= s * tuck * 0.05;
    });
  }

  pose({ walk: 0, phase: 0, way: 0, up: 0, tuck: 0, look: 0, snip: 0, clock: 0, sway: 0 });

  return {
    object,
    pose,
    dispose() {
      solid.dispose();
      line.dispose();
      skeleton.dispose();
    },
  };
}

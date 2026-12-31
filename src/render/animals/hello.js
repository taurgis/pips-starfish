/**
 * @file What the animal that waits behind its porthole does for a tap on it, laid over the pose of
 * that moment: it hops and rocks with its whole body, so that a child sees the answer at once, also
 * with a plank in front, and it waves a limb of its own kind. It only turns, shifts and shrinks in the
 * plane of the glass, so that nothing goes further back or forward than it did. Calm: no hop, it
 * leans over once and back, and the limb goes up once.
 */

import { Quaternion, Vector3 } from 'three';

/** Seconds a wave takes. */
export const HELLO_S = 1.8;
/** Times a second the limb goes to and fro. */
const BEAT = 2.2;
const CALM = 0.6;
/** Seconds one hop takes, how high the first and the second go, and how far the body rocks. */
const HOP = 0.45;
const HOPS = [0.11, 0.07];
const ROCK = 0.26;
const LEAN = 0.18;
/** While it moves it draws itself in a little, which makes room for that within the rim. */
const SMALL = 0.12;

/**
 * `lift`: how far the limb turns up, in radians, counter-clockwise as the child sees it. `wag`: how
 * far it goes to and fro meanwhile. A part turns about its own joint, and `by` also moves it, for a
 * small one that has its joint in its middle. A chain (an arm, a wing) bends a little more at every
 * bone, from bone `from` on.
 * @typedef {{ part: string, lift: number, wag?: number, by?: number[] }
 *   | { chain: string, from?: number, lift: number, wag?: number }} Move
 */

/** @type {Record<string, Move[]>} */
export const HELLOS = {
  octopus: [{ chain: 'arm7-', from: 0, lift: 2.2, wag: 0.6 }, { part: 'body', lift: 0.14, wag: 0.07 }],
  crab: [{ part: 'armR', lift: 0.1, wag: 0.1, by: [0, -0.1] }, { part: 'handR', lift: 0.1, wag: 0.2 }, { part: 'fingerR', lift: 0, wag: 0.5 }],
  turtle: [{ part: 'frontR', lift: 0.4, wag: 0.2, by: [-0.2, 0] }, { part: 'head', lift: 0.14, wag: 0.07 }],
  puffer: [{ part: 'finR', lift: 0.6, wag: 0.6 }, { part: 'body', lift: 0.14, wag: 0.07 }],
  seahorse: [{ part: 'earR', lift: 0.3, wag: 0.6 }, { part: 'head', lift: 0.14, wag: 0.07 }],
  ray: [{ chain: 'wingR', lift: 0.8, wag: 0.4 }, { part: 'body', lift: 0.14, wag: 0.07 }],
  otter: [{ part: 'pawR', lift: 0.6, wag: 0.5, by: [0.1, 0.22] }, { part: 'head', lift: 0.14, wag: 0.07 }],
  cuttlefish: [{ chain: 'arm7-', lift: 1.8, wag: 0.5 }, { part: 'head', lift: 0.14, wag: 0.07 }],
  moray: [{ part: 'jaw', lift: -0.25, wag: 0.1 }, { part: 'head', lift: 0.14, wag: 0.07 }],
  lobster: [{ part: 'clawR', lift: 0.5, wag: 0.2 }, { part: 'jawR', lift: 0.1, wag: 0.35 }, { part: 'head', lift: 0.14, wag: 0.07 }],
  jellyfish: [{ chain: 'arm3-', from: 1, lift: 1.4, wag: 0.5 }, { part: 'bell', lift: 0.14, wag: 0.07 }],
  anglerfish: [{ chain: 'rod', from: 2, lift: 0.3, wag: 0.5 }, { part: 'finR', lift: 0.5, wag: 0.4 }, { part: 'eyes', lift: 0.12, wag: 0.06 }],
  penguin: [{ part: 'flipperR', lift: 0.6, wag: 0.2, by: [-0.14, 0.02] }, { part: 'head', lift: 0.14, wag: 0.07 }],
  seal: [{ part: 'foreR', lift: 0.5, wag: 0.25, by: [-0.28, 0.02] }, { part: 'head', lift: 0.14, wag: 0.07 }],
  dolphin: [{ part: 'finR', lift: 0.8, wag: 0.4 }, { part: 'head', lift: -0.05, wag: 0.05 }],
  flounder: [{ part: 'tail', lift: -0.3, wag: 0.6 }, { chain: 'finA', lift: 0.5, wag: 0.4 }],
};

const smooth = (x) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const AXIS = new Vector3(0, 0, 1);
const turn = new Quaternion();
const spot = new Vector3();

/** Each bone after `from` turns a step further than the one before it, and takes the rest with it. */
function bend(bones, from, angle) {
  const step = angle / (bones.length - from - 1);
  const was = bones[from].position.clone();
  const is = was.clone();
  for (let j = from + 1, by = step; j < bones.length; j += 1, by += step) {
    const old = bones[j].position.clone();
    bones[j].position.copy(old).sub(was).applyAxisAngle(AXIS, by).add(is);
    bones[j].quaternion.premultiply(turn.setFromAxisAngle(AXIS, by));
    was.copy(old);
    is.copy(bones[j].position);
  }
}

/**
 * The whole animal, from the bone that carries everything else, about the middle of its porthole.
 * @param {import('three').Object3D} root @param {Vector3} middle of the porthole, in the root's space
 */
function body(root, middle, t, calm) {
  const on = smooth(t / 0.2) * smooth((HELLO_S - t) / 0.4);
  const size = calm ? 1 : 1 - SMALL * on;
  turn.setFromAxisAngle(AXIS, calm ? LEAN * on : ROCK * Math.sin(t * Math.PI * 2 * 1.1) * on);
  root.quaternion.premultiply(turn);
  root.scale.x *= size;
  root.scale.y *= size;
  spot.subVectors(root.position, middle);
  spot.x *= size;
  spot.y *= size;
  root.position.copy(spot.applyQuaternion(turn).add(middle));
  if (!calm) root.position.y += (HOPS[Math.floor(t / HOP)] ?? 0) * Math.abs(Math.sin((Math.PI * t) / HOP)) * on;
}

/**
 * Call right after `animal.pose`, which puts every bone back.
 * @param {import('../../contracts.js').Animal} animal
 * @param {string} name its kind
 * @param {number[]} at the middle of its porthole, as `createAnimal` got it
 * @param {number} t seconds since the tap; outside 0 to `HELLO_S` nothing changes
 */
export function hello(animal, name, at, t, calm = false) {
  if (t <= 0 || t >= HELLO_S) return;
  const mesh = /** @type {any} */ (animal.object.getObjectByName('animal'));
  const bone = Object.fromEntries(mesh.skeleton.bones.map((b) => [b.name, b]));
  const k = t / HELLO_S;
  const up = smooth(k / 0.25) * smooth((1 - k) / 0.25);
  const to = calm ? 0 : Math.sin(t * BEAT * Math.PI * 2) * up;
  const { position, scale } = animal.object;
  body(bone.root, new Vector3((at[0] - position.x) / scale.x, (at[1] - position.y) / scale.y, 0), t, calm);
  for (const move of HELLOS[name] ?? HELLOS.octopus) {
    const angle = move.lift * up * (calm ? CALM : 1) + (move.wag ?? 0) * to;
    if ('part' in move) {
      const part = bone[move.part];
      part.quaternion.premultiply(turn.setFromAxisAngle(AXIS, angle));
      if (move.by) part.position.addScaledVector(new Vector3(move.by[0], move.by[1], 0), up);
    } else {
      const chain = [];
      for (let i = 0; bone[`${move.chain}${i}`]; i += 1) chain.push(bone[`${move.chain}${i}`]);
      bend(chain, move.from ?? 0, angle);
    }
  }
}

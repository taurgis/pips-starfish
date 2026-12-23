/**
 * @file The flounder, a flat fish with both eyes on one side. It lifts its eyes
 * to look round, walks to the rim on the rays of its fins, which move like the
 * legs of a millipede, and tips flat to slip through. It swims by waves that
 * roll along its whole body, low over the bottom, and settles in the sand,
 * flicking it over itself.
 */

import { Color, Matrix4, Vector3 } from 'three';
import { blob, soft } from '../engine/geo.js';
import { room } from './long-body.js';
import { arch, away, blink, clamp, ease, mix, over, route, span } from './motion.js';
import { ball, darker, limb, smile } from './parts.js';
import { INK } from '../../shared/colors.js';

const BROWN = '#c99a5b';
const SPOT = '#5fb8d8';
const RUST = '#e2723f';
const PALE = '#f6e7c8';
const SAND = '#e8d3a0';
const BONES = 9;
const LENGTH = 1.5;
const LIFTED = 0.6;
const ROUND = 1.85;
const SETTLE = 3.7;
const LONG = 4.6;
const BIG = 1.3;
const PUFFS = 6;
/** How far it is tipped back from facing who looks, as it swims. */
const TIPPED = 1.05;
const RESTING = 0.72;

/** Half its width: an oval, thin where the tail begins and round at the snout. */
const radius = (k) => 0.05 + 0.53 * Math.sin(Math.PI * clamp(0.025 + k * 0.95)) ** 0.75;
const edge = (k) => 0.008 + 0.127 * Math.sin(Math.PI * clamp(k));

const h = new Vector3();
const n = new Vector3();
const a = new Vector3();
const up = new Vector3();
const tangent = new Vector3();
const basis = new Matrix4();

/**
 * Where a place on the fish is: `k` from tail to head, `side` across it, `lift`
 * off its back. `frame` is its middle, its heading and its back.
 */
function spot(frame, k, side, lift, size) {
  const along = (k - 0.5) * LENGTH * size;
  return [0, 1, 2].map((i) => frame.c[i] + frame.h[i] * along + frame.a[i] * side * size + frame.n[i] * lift * size);
}

/** A frame from its middle, the way it heads and how far it is tipped. */
function frameOf(c, heading, tip) {
  h.set(heading[0], heading[1], heading[2]).normalize();
  up.set(0, Math.sin(tip), Math.cos(tip));
  n.copy(up).addScaledVector(h, -up.dot(h)).normalize();
  a.crossVectors(h, n);
  return { c, h: h.toArray(), n: n.toArray(), a: a.toArray() };
}

/** Put a bone at a place, turned as the fish is there. `slope` is how the wave tilts it. */
function lay(node, frame, p, { slope = 0, size, thin = 1, swing = 0 }) {
  node.position.set(p[0], p[1], p[2]);
  tangent.fromArray(frame.h).addScaledVector(n.fromArray(frame.n), slope).normalize();
  a.fromArray(frame.a);
  if (swing) tangent.addScaledVector(a, swing).normalize();
  up.crossVectors(a, tangent).normalize();
  a.crossVectors(tangent, up);
  node.quaternion.setFromRotationMatrix(basis.makeBasis(a, tangent, up));
  node.scale.set(size, 1, size * thin);
}

function moves(at, floor) {
  const [x, y] = at;
  const ground = floor - y;
  const dir = away(x);
  const far = (wx, wy, z = 1.8) => [wx * dir - x, Math.max(wy - y, floor - y + 0.8), z];
  const gate = [0.75 * dir, -0.35, 1.15];
  const bed = [-0.6 * dir - x, ground + 0.86, 1.3];
  // Out to one side, down, and one turn back: it never has to stop and face about.
  const way = route([
    gate, far(1.45, mix(y, -1.8, 0.35)), far(1.35, mix(y, -2.4, 0.8)), far(0.5, -2.85), bed,
  ]);

  /**
   * The whole fish on a frame. `wave` rolls along it, up and down off its back;
   * `walk` runs along the edges of its fins.
   */
  function draw(bone, frame, size, { wave = 0, phase = 0, walk = 0, steps = 0, stalk = 0, look = [0, 0], shut = 1, sand = -1, loose = false, t }) {
    const lift = (k) => Math.sin(phase + k * 6.5) * wave * (0.3 + 0.7 * (1 - k));
    const slope = (k) => (lift(k + 0.03) - lift(k - 0.03)) / (0.06 * LENGTH);
    const half = (k) => Math.abs(frame.a[2]) * (radius(k) + edge(k)) + Math.abs(frame.n[2]) * 0.12;
    for (let i = 0; i < BONES; i++) {
      const k = i / (BONES - 1);
      const p = spot(frame, k, 0, lift(k), size);
      lay(bone[`body${i}`], frame, p, { slope: slope(k), size, thin: 0.22 * room(p[2], 0.14 + 0.1, loose) });
      for (const [name, s] of [['finA', 1], ['finB', -1]]) {
        // The rays touch down one after the other, from tail to head.
        const ray = Math.sin(steps - i * 1.4 + (s > 0 ? 0 : Math.PI)) * walk;
        const ripple = Math.sin(t * 5 - i * 1.2 + s) * 0.012;
        const q = spot(frame, k, s * (radius(k) + edge(k) * 0.35 + Math.max(0, ray) * 0.06), lift(k) * 1.15 + ripple - Math.max(0, ray) * 0.1, size);
        if (!loose) q[2] = Math.max(q[2], -0.04);
        lay(bone[`${name}${i}`], frame, q, { slope: slope(k), size, thin: 0.14 * room(q[2], half(k), loose) });
      }
    }
    const tail = spot(frame, 0, 0, lift(0), size);
    lay(bone.tail, frame, tail, { slope: slope(0) * 1.3, size, thin: room(tail[2], 0.4, loose), swing: 0 });
    const flat = room(frame.c[2], 0.3, loose);
    [['eyeR', 0.19, 0.77, look[0]], ['eyeL', -0.17, 0.82, look[1]]].forEach(([name, side, k, gaze]) => {
      const p = spot(frame, k, side, lift(k) + (0.12 + stalk * 0.16) * flat, size);
      lay(bone[name], frame, p, { size, thin: flat, swing: gaze });
      bone[name].scale.y = shut;
    });
    const mouth = spot(frame, 0.95, -0.01, lift(0.95) + 0.14 * flat, size);
    lay(bone.mouth, frame, mouth, { size, thin: flat });
    // Sand that it flicks up over itself.
    for (let i = 0; i < PUFFS; i++) {
      const k = sand < 0 ? 0 : clamp(sand * 2.4 - (i % 3) * 0.5);
      const s = i < PUFFS / 2 ? 1 : -1;
      const along = 0.25 + (i % 3) * 0.25;
      // It is thrown up and settles; unseen, it goes back to the edge.
      const shown = Math.max(0.001, span(k, 0, 0.15) * (1 - span(k, 0.6, 0.8)));
      const thrown = Math.min(1, k / 0.8) * (1 - span(k, 0.8, 1));
      const from = spot(frame, along, s * radius(along) * (1.15 - thrown * 0.8), 0.05 + Math.sin(thrown * Math.PI) * 0.3, size);
      const node = bone[`sand${i}`];
      node.position.set(from[0], Math.max(from[1], ground + 0.12), Math.max(from[2], 0));
      node.scale.setScalar(shown);
    }
  }

  function free(bone, { what, f, t, sway }) {
    const stalk = what === 'wait' ? 0.1 : over(span(f, 0.05, 0.4)) * (1 - 0.3 * span(f, SETTLE, LONG));
    const walking = span(f, LIFTED, LIFTED + 0.15) * (1 - span(f, ROUND - 0.2, ROUND + 0.1));
    const walked = ease(span(f, LIFTED, ROUND));
    const thick = ease(span(f, LIFTED, 1.1));
    const tip = mix(0, TIPPED, ease(span(f, 1.15, ROUND)));
    const size = mix(1, BIG, ease(span(f, 1.5, 2.8)));
    const swum = span(f, ROUND, SETTLE + 0.15);
    const settled = ease(span(f, SETTLE, SETTLE + 0.35));
    const swimming = ease(span(f, ROUND - 0.1, ROUND + 0.3)) * (1 - ease(span(f, SETTLE - 0.1, SETTLE + 0.3)));
    // Behind the glass it lies a little aslant.
    let heading = [0.94 * dir, 0.34, 0];
    let c = [0, -0.02 + arch(f, 0, LIFTED) * 0.05, 0.03];
    c = c.map((v, i) => mix(v, gate[i], walked));
    c[2] = Math.max(c[2], mix(0.03, 1.0, thick));
    let tipped = tip;
    if (f > ROUND) {
      const there = way(mix(swum, ease(swum), 0.5));
      c = there.p;
      const k = ease(span(f, ROUND, ROUND + 0.3));
      const goes = [there.d[0], there.d[1] * 0.45, there.d[2] * 0.3];
      heading = [mix(0.94 * dir, goes[0], k), mix(0.34, goes[1], k), mix(0, goes[2], k)];
      // It comes to lie level, its head the way it last went.
      const lie = [-dir * 0.96, -0.02, 0.15];
      heading = heading.map((v, i) => mix(v, lie[i], settled));
      tipped = mix(TIPPED, RESTING, settled);
    }
    const flick = f > SETTLE && f < LONG ? span(f, SETTLE, LONG) : -1;
    const shiver = flick < 0 ? 0 : Math.sin(f * 34) * (1 - flick) * 0.05;
    draw(bone, frameOf([c[0] + shiver, c[1], c[2]], heading, tipped), size, {
      wave: (0.17 * swimming + Math.abs(shiver) * 0.8 + 0.012 * (1 - swimming)) * sway,
      phase: f * 13 + t * 1.3,
      walk: walking * sway,
      steps: f * 17,
      stalk,
      // Each eye looks its own way.
      look: [
        Math.sin(span(f, 0.2, 0.9) * Math.PI * 2) * 0.45 + Math.sin(t * 0.9) * 0.2 * sway * (1 - span(f, 0, 0.2) + settled),
        -Math.sin(span(f, 0.35, 1.05) * Math.PI * 2) * 0.45 + Math.sin(t * 1.3 + 2) * 0.2 * sway * (1 - span(f, 0, 0.2) + settled),
      ],
      shut: f > 0 && f < LONG ? 1 : blink(t),
      sand: flick,
      t,
    });
  }

  /** Lying on the stone, only its eyes busy. */
  function sit(bone, { t, sway }) {
    const flick = (t % 7) < 0.9 ? (t % 7) / 0.9 : -1;
    draw(bone, frameOf([0, ground + 0.76, 0], [1, 0, 0.15], RESTING), BIG, {
      loose: true,
      wave: (0.015 + (flick < 0 ? 0 : 0.04 * Math.sin(flick * Math.PI))) * sway,
      phase: t * 3,
      stalk: 1,
      look: [Math.sin(t * 0.9) * 0.4 * sway, Math.sin(t * 1.3 + 2) * 0.4 * sway],
      shut: blink(t),
      sand: flick,
      t,
    });
  }

  /** Flat rounds of the pool, rippling. */
  function swim(bone, { t, sway }) {
    const round = t * 0.8;
    const c = [Math.sin(round) * 1.25 * sway, Math.sin(round * 2) * 0.25 * sway - 0.3, Math.cos(round) * 0.8 + 0.3];
    draw(bone, frameOf(c, [Math.cos(round) * 1.25, Math.cos(round * 2) * 0.35, -Math.sin(round) * 0.8], TIPPED), BIG, {
      loose: true,
      wave: 0.17 * sway, phase: t * 9, stalk: 0.7, shut: blink(t), t,
    });
  }

  const does = { wait: free, out: free, sit, swim };
  return (bone, moment) => does[moment.what](bone, moment);
}

/** Its body and its two long fins, each a tube along bones of its own. */
function chainsOf(detail) {
  const brown = new Color(BROWN);
  const pale = new Color(PALE);
  const sides = [8, 10, 13][detail.level];
  const rings = [8, 11, 15][detail.level];
  const body = {
    name: 'body',
    bones: BONES,
    length: 1,
    shapes: [limb({ length: 1, rings, sides, radius, colour: (s, angle, out) => out.copy(Math.sin(angle) < -0.15 ? pale : brown) })],
    // Rings of blue and spots of rust on its back.
    details: [[0.2, 0.1, SPOT], [0.34, -0.22, RUST], [0.44, 0.2, SPOT], [0.52, -0.02, RUST], [0.62, -0.28, SPOT], [0.68, 0.26, RUST], [0.36, 0.02, SPOT]]
      .map(([s, side, colour]) => {
        const z = Math.sqrt(Math.max(0, radius(s) ** 2 - side ** 2));
        // The body is pressed to 0.22 of this, and so is where a spot sits and how thick it is.
        return ball(detail, [side, s, z * 0.98], [0.075, 0.06, 0.07], colour, { size: 'tiny' });
      }),
  };
  const fin = (name) => ({
    name,
    bones: BONES,
    length: 1,
    shapes: [limb({
      length: 1, rings, sides: [5, 6, 8][detail.level], radius: edge,
      colour: (s, angle, out) => out.set(Math.floor(s * 12) % 2 ? darker(BROWN, 0.82) : darker(BROWN, 0.95)),
    })],
  });
  return [body, fin('finA'), fin('finB')];
}

/** Its tail: narrow where it leaves the body, and spread like a fan. */
const fan = (detail) => blob({
  c: [0, -0.19, 0],
  r: [0.2, 0.25, 0.035],
  seg: detail.big,
  shape: (v, u) => {
    v.x *= u.y > 0 ? 1 - 0.45 * u.y : 1 + 0.25 * -u.y;
    if (u.y < 0) v.y *= 0.72;
  },
}, soft(darker(BROWN, 0.9)), 0);

/** @type {import('./rig.js').Kind} */
export const flounder = {
  long: LONG,
  back: -0.022,
  fit: [0.9, 0.11, 0.05],
  mirrors: true,
  sounds: [
    [0.7, 'step'], [0.9, 'step'], [1.1, 'step'], [1.3, 'step'], [1.5, 'step'], [ROUND, 'out'],
    [2.3, 'flap'], [2.8, 'flap'], [3.3, 'push'], [3.85, 'flap'], [4.05, 'flap'], [4.25, 'flap'],
  ],
  *shape(detail) {
    const chains = chainsOf(detail);
    yield;
    const part = (name, shapes, details) => ({ name, at: [0, 0, 0], shapes, details });
    // It looks along +z of its own, which is off its back.
    const eye = () => [
      ball(detail, [0, 0, -0.05], [0.11, 0.11, 0.1], darker(BROWN, 0.9)),
      ball(detail, [0, 0, 0.04], [0.12, 0.12, 0.09], '#ffffff'),
    ];
    const pupil = () => [
      ball(detail, [0, 0, 0.115], [0.072, 0.08, 0.035], INK),
      ball(detail, [0.025, 0.035, 0.145], [0.025, 0.025, 0.012], '#ffffff', { size: 'tiny' }),
    ];
    const sand = Array.from({ length: PUFFS }, (_, i) => part(`sand${i}`, [], [
      ball(detail, [0, 0, 0], [0.17, 0.1, 0.12], SAND, { size: 'small' }),
    ]));
    yield;
    return {
      parts: [
        part('tail', [fan(detail)]),
        part('eyeR', eye(), pupil()),
        part('eyeL', eye(), pupil()),
        // Below its eyes is towards its snout.
        part('mouth', [], [smile(detail, 0.075, [0, 0, 0]).rotateZ(Math.PI)]),
        ...sand,
      ],
      chains,
    };
  },
  moves,
};

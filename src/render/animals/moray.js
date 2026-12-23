/**
 * @file The moray eel, a friendly one. It lies curled behind the glass with its
 * head out, opening and closing its mouth to breathe, as a real one does. It
 * pours through the porthole head first, its long body following the very way
 * its head went, and swims in waves that run from its head to its tail.
 */

import { CatmullRomCurve3, Color, Vector3 } from 'three';
import { blink, clamp, ease, FLAT, mix, span } from './motion.js';
import { ball, both, eyes, form, limb } from './parts.js';
import { layChain } from './ribbon.js';

const SKIN = '#b4c94a';
const SPOT = '#748c2c';
const FIN = '#8aa838';
const OUT = 2.2;
const LONG = 4.6;
const BIG = 1.25;
const BONES = 22;
/** Its body from head to tail, at size 1. */
const BODY = 2.4;
const THICK = 0.23;

const radius = (s) => THICK * (1 - 0.72 * s ** 1.6);

/**
 * A way through places, asked by the distance walked along it.
 * @param {number[][]} points
 */
function measured(points) {
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)), false, 'centripetal');
  const samples = 480;
  const places = curve.getPoints(samples);
  const far = [0];
  for (let i = 1; i <= samples; i++) far.push(far[i - 1] + places[i].distanceTo(places[i - 1]));
  /** The distance at which it passes point `n`. */
  const at = (n) => far[Math.round((n / (points.length - 1)) * samples)];
  const length = far[samples];
  function place(distance) {
    const d = Math.max(0, Math.min(length, distance));
    let low = 0;
    let high = samples;
    while (high - low > 1) {
      const half = (low + high) >> 1;
      if (far[half] > d) high = half;
      else low = half;
    }
    const k = clamp((d - far[low]) / (far[high] - far[low] || 1));
    const a = places[low];
    const b = places[high];
    return [mix(a.x, b.x, k), mix(a.y, b.y, k), mix(a.z, b.z, k)];
  }
  return { place, at, length };
}

/** Which way a way goes at `distance`, in the plane of the board. */
function heading(way, distance) {
  const a = way.place(distance - 0.35);
  const b = way.place(distance + 0.15);
  const size = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / size, (b[1] - a[1]) / size];
}

/** Curled up behind the glass, the tail in the middle: relative to the porthole. */
const COIL = [
  [0.12, 0, 0], [-0.1, -0.18, 0], [-0.34, 0.02, 0], [-0.24, 0.34, 0], [0.16, 0.45, 0],
  [0.52, 0.22, 0], [0.58, -0.22, 0], [0.3, -0.55, 0], [-0.18, -0.62, 0], [-0.55, -0.36, 0], [-0.56, 0.06, 0],
  [0, 0.1, 0.02],
];

function moves(at, floor) {
  const [x, y] = at;
  const ground = floor - y;
  // Out of a high porthole there is less room above, out of one on the right less to the right.
  const rise = Math.max(0.75, Math.min(1.3, 2 - y));
  const aside = Math.max(0, x) * 0.4;
  const way = measured([
    ...COIL,
    // Forward and aside together: never straight at the viewer, where it would have no side.
    [0.42, 0.22, 0.16], [0.82 - aside * 0.4, 0.58, 0.55], [0.95 - aside, rise, 1.25],
    [0.4 - aside, rise + 0.22, 1.75], [-0.5 - x * 0.7, Math.max(rise + 0.1, 1.6 - y), 2],
    [-1.45 - x, 0.85 - y, 2], [-0.75 - x, -0.05 - y, 2], [0.45 - x, 0.35 - y, 2.1],
  ]);
  const start = way.at(COIL.length - 1);
  const peek = start + 0.55;

  /** Its body along `place(behind)`, with the waves running down it. */
  function body(bone, place, size, { amp, phase, thin }) {
    layChain(bone, 'body', BONES, (s) => {
      const p = place(s * BODY * size);
      const q = place(s * BODY * size + 0.25);
      const dx = p[0] - q[0];
      const dy = p[1] - q[1];
      // Where the way heads for the viewer there is hardly a side to wave to.
      const long = Math.max(0.2, Math.hypot(dx, dy));
      const wave = Math.sin(s * 9.5 - phase) * amp * Math.min(1, s * 2.2) * (0.4 + 0.6 * s);
      return [p[0] - (dy / long) * wave, p[1] + (dx / long) * wave, Math.max(0, p[2])];
    }, (s, p) => [size, thin(p[2])]);
  }

  /** `turn`: where it looks, sideways. `gape`: its mouth, 0 to 1. */
  function head(bone, p, size, deep, lean, turn, gape) {
    bone.head.position.set(p[0], p[1], Math.max(p[2], 0.4 * size * deep - 0.07) + 0.02);
    bone.head.rotation.set(0, turn, lean);
    bone.head.scale.set(size, size, size * deep);
    bone.jaw.position.y -= gape * 0.11;
    bone.mouth.scale.y = 0.25 + gape * 0.9;
  }

  /** Breathing: the mouth goes open and shut, all the time. */
  const breathe = (t, sway) => (0.5 + 0.5 * Math.sin(t * 3.1)) * 0.75 * sway;

  function free(bone, { f, t, sway }) {
    const out = ease(span(f, 0.1, 0.65));
    const go = span(f, 1.1, LONG - 0.35);
    const k = mix(go, ease(go), 0.6);
    const d = f < 1.1 ? mix(start, peek, out) : mix(peek, way.length, k);
    const size = mix(1, BIG, ease(span(f, 1.3, 2.8)));
    const moving = span(f, 1.1, 1.5) * (1 - span(f, LONG - 0.7, LONG));
    const settled = ease(span(f, LONG - 0.8, LONG));
    const p = way.place(d);
    p[1] += Math.sin(t * 1.7) * 0.07 * sway * settled;
    const thick = mix(FLAT, 1, ease(span(p[2], 0.04, 0.9)));
    const [hx] = heading(way, d);
    // It looks left and right before it comes.
    const gaze = Math.sin(span(f, 0.45, 1.15) * Math.PI * 2) * 0.55;
    const swimming = ease(span(f, 1.1, 1.6)) * (1 - settled);
    head(
      bone, p, size, thick, -hx * 0.35 * swimming + Math.sin(t * 0.9) * 0.08 * sway,
      gaze + hx * 0.5 * swimming + Math.sin(t * 0.55) * 0.18 * sway,
      f > 0 && f < 1 ? 0.6 * Math.sin(span(f, 0, 1) * Math.PI) : breathe(t, sway) * (1 - moving),
    );
    bone.eyes.scale.y = f > 0 && f < LONG ? 1 : blink(t);
    body(bone, (behind) => {
      const q = way.place(d - behind);
      q[1] += Math.sin(t * 1.7 - behind * 1.6) * 0.07 * sway * settled;
      return q;
    }, size, {
      amp: mix(mix(0.04 * sway, 0.24, moving), 0.13 * sway, settled),
      phase: t * 3.2 + Math.min(f, LONG) * 7,
      thin: (z) => mix(FLAT, 1, ease(span(z, 0.04, 0.45))),
    });
  }

  /** Curled on a stone with its head up, breathing. */
  function sit(bone, { t, sway }) {
    const nod = Math.sin(t * 0.8) * 0.06 * sway;
    head(bone, [nod, ground + 1.25 + Math.sin(t * 1.4) * 0.03 * sway, 0.3], BIG, 1, -nod, nod * 3, breathe(t, sway));
    bone.eyes.scale.y = blink(t);
    // From the head down to the stone, and round it.
    const curl = measured([
      [0, ground + 1.2, 0.2], [-0.02, ground + 0.8, -0.05], [-0.25, ground + 0.42, -0.25], [-0.75, ground + 0.24, -0.25],
      [-1.15, ground + 0.2, 0.15], [-0.9, ground + 0.18, 0.62], [-0.15, ground + 0.16, 0.85], [0.7, ground + 0.14, 0.7],
      [1.15, ground + 0.12, 0.2],
    ]);
    const long = BODY * BIG;
    layChain(bone, 'body', BONES, (s) => {
      const p = curl.place(s * long);
      p[1] = Math.max(p[1], ground + radius(s) * BIG * 1.75);
      return p;
    }, () => [BIG, 1]);
  }

  /** Round the pool in slow loops, the body following the head. */
  function swim(bone, { t, sway }) {
    const spot = (when) => {
      const a = when * 0.75;
      return [Math.sin(a) * 1.45 * sway, Math.sin(a * 2) * 0.45 * sway + Math.cos(a) * 0.25, Math.cos(a) * 0.3];
    };
    const p = spot(t);
    head(bone, [p[0], p[1], p[2] + 0.35], BIG, 1, -Math.cos(t * 0.75) * 0.3 * sway, Math.cos(t * 0.75) * 0.6, breathe(t, sway) * 0.5);
    bone.eyes.scale.y = blink(t);
    // How far back in time the body is, for each stretch of it.
    body(bone, (behind) => spot(t - behind * 0.9), BIG, { amp: 0.17 * sway, phase: t * 5, thin: () => 1 });
  }

  /** Passing by, the waves running down it to its tail. */
  function pass(bone, { t, sway, dir }) {
    const nose = (BODY * BIG) / 2;
    const spot = (behind) => [dir * (nose - behind), Math.sin(t * 1.9 - behind * 1.6) * 0.22 * sway, 0];
    const p = spot(0);
    head(bone, [p[0], p[1], 0.35], BIG, 1, -dir * 0.15, dir * 1.1, breathe(t, sway) * 0.5);
    bone.eyes.scale.y = blink(t);
    body(bone, spot, BIG, { amp: 0.17 * sway, phase: t * 6, thin: () => 1 });
  }

  const does = { wait: free, out: free, sit, swim, pass };
  return (bone, moment) => does[moment.what](bone, moment);
}

/** @type {import('./rig.js').Kind} */
export const moray = {
  long: LONG,
  back: -0.02,
  fit: [1, 0.13, 0.14],
  sounds: [[0.3, 'grip'], [1.15, 'push'], [1.75, 'push'], [OUT, 'out'], [2.9, 'flap'], [3.6, 'flap']],
  *shape(detail) {
    const rings = [30, 40, 56][detail.level];
    const sides = [6, 8, 12][detail.level];
    const skinColour = new Color(SKIN);
    const spotColour = new Color(SPOT);
    const spots = (s, angle, out) => {
      const patch = Math.sin(s * 47 + Math.sin(angle * 3) * 1.4) * Math.sin(angle * 4 + s * 19);
      out.copy(skinColour).lerp(spotColour, Math.sin(angle) < -0.2 ? 0 : clamp((patch - 0.2) * 3.5));
    };
    const skin = limb({ length: BODY, rings, sides, radius, colour: spots });
    yield;
    // Its long fin, on its back and belly together, as a moray wears it.
    const fin = limb({
      length: BODY * 1.02, rings, sides: 6,
      // Along its whole back, and round the end of its tail to a point.
      radius: (s) => radius(s) * mix(1.05, 1.75, clamp(s * 5)) * Math.sqrt(1 - 0.97 * clamp(s) ** 9),
      colour: (s, angle, out) => out.set(FIN),
    }).scale(1, 1, 0.16);
    yield;
    const face = eyes(detail, 0.17, 0, 0, 0.13, 0.02);
    return {
      parts: [
        {
          name: 'head',
          at: [0, 0, 0],
          shapes: [
            form(detail, [0, 0.02, 0], [0.38, 0.35, 0.3], SKIN),
            form(detail, [0, -0.07, 0.22], [0.27, 0.17, 0.2], SKIN),
            // The two little tubes it smells with.
            ...both((s) => ball(detail, [0.09 * s, 0.05, 0.43], [0.035, 0.085, 0.035], '#e8d25a', { rot: [0.5, 0, -0.35 * s], size: 'small' })),
          ],
          details: [
            ...both((s) => ball(detail, [0.26 * s, -0.08, 0.27], [0.07, 0.048, 0.03], '#ffab9e', { size: 'small' })),
            ...[[0.2, 0.25, 0.2], [-0.27, 0.14, 0.19], [0.02, 0.34, 0.1]].map((c) => ball(detail, c, [0.05, 0.04, 0.03], SPOT, { size: 'tiny' })),
          ],
        },
        { name: 'eyes', in: 'head', at: [0, 0.13, 0.27], shapes: face.shapes, details: face.details },
        { name: 'mouth', in: 'head', at: [0, -0.18, 0.28], details: [ball(detail, [0, 0, 0], [0.17, 0.08, 0.08], '#a8435c')] },
        {
          name: 'jaw',
          in: 'head',
          at: [0, -0.165, 0.2],
          // As long as its snout, and closing against it.
          shapes: [form(detail, [0, -0.02, 0.02], [0.22, 0.12, 0.185], '#c6d660')],
        },
      ],
      chains: [{ name: 'body', bones: BONES, length: BODY, shapes: [skin, fin] }],
    };
  },
  moves,
};

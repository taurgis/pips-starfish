/**
 * @file The ray, an eagle ray. It flies through the water: its wide fins beat
 * slowly like wings, the tips a little behind, and it banks into its turns. A
 * porthole is far too narrow for them, so it rolls them up over its back: that
 * way through is our own, its skeleton being soft cartilage.
 */

import { Color } from 'three';
import { layChain, ribbon, settle, turnWithin } from './lay-spine.js';
import { arch, blink, ease, FLAT, lag, mix, route, span } from './motion.js';
import { ring } from '../engine/geo.js';
import { ball, both, form, limb } from './parts.js';
import { INK } from '../../shared/colors.js';

const BACK = '#5d74c9';
const BELLY = '#eef3ff';
const SPOT = '#cfe0ff';
const OUT = 2;
const SWIM = 2.55;
const LONG = OUT + SWIM;
const BEAT = 1.15;
const BIG = 1.2;
const WING = 1.15;
const BONES = 9;
const TAIL = 7;
const TAIL_LONG = 1.15;
/** How far it shows us its back. */
const PITCH = 0.95;

const SIDES = [1, -1];
const wing = (s) => (s > 0 ? 'wingR' : 'wingL');

/** The front and back edge of a wing, along the way it swims: they meet in a point swept back. */
const leading = (s) => 0.46 - 0.62 * s ** 1.6;
const trailing = (s) => -0.5 + 0.22 * s ** 0.55;

/**
 * Its wings and tail. `beat` is where in a stroke it is, `flap` how wide the
 * stroke, `fold` how far the wings are rolled up over its back, `curl` how far
 * the tail is laid round to one side.
 */
function shapeUp(bone, { beat, flap, fold, ripple = 0, sweep = 0, curl = 0, wag, t }) {
  const step = WING / (BONES - 1);
  for (const s of SIDES) {
    const points = [];
    const faces = [];
    let x = 0.14;
    let y = 0;
    for (let i = 0; i < BONES; i++) {
      const out = i / (BONES - 1);
      // The stroke reaches the tips a little later than the shoulders.
      const lift = Math.sin(beat - out * 1.5) * flap * (0.35 + out * 0.65)
        + fold * (0.7 + out ** 1.2 * 2.1)
        + Math.sin(t * 6 - out * 6) * ripple * out;
      points.push([s * x, y, -sweep * out * out]);
      faces.push([-s * Math.sin(lift), Math.cos(lift), 0]);
      x += Math.cos(lift) * step;
      y += Math.sin(lift) * step;
    }
    layChain(bone, wing(s), points, faces);
  }
  const points = [];
  const faces = [];
  let side = 0;
  let behind = -0.48;
  for (let i = 0; i < TAIL; i++) {
    const out = i / (TAIL - 1);
    points.push([side + Math.sin(wag - out * 2.6) * 0.2 * out * (1 - curl * 0.7), 0.02 + out * out * 0.16, behind]);
    faces.push([0, 1, 0]);
    const bend = (out + 0.5 / (TAIL - 1)) * curl * 2.7;
    side += (Math.sin(bend) * TAIL_LONG) / (TAIL - 1);
    behind -= (Math.cos(bend) * TAIL_LONG) / (TAIL - 1);
  }
  layChain(bone, 'tail', points, faces);
}

function moves(at, floor) {
  const [x, y] = at;
  const ground = floor - y;
  const end = [0.05 - x, 0.45 - y, 2];
  const way = route([
    [0, 0, 1.35], [0.45 - x * 0.6, 0.5 - y * 0.5, 1.8], [1.05 - x, 1.05 - y, 2.05],
    [-0.15 - x, 1.45 - y, 2.1], [-1.1 - x, 0.6 - y, 2.1], [-0.55 - x, -0.45 - y, 2], end,
  ]);
  const along = (f) => mix(span(f, OUT, LONG), ease(span(f, OUT, LONG)), 0.6);
  const aside = (f) => {
    if (f <= OUT) return 0;
    const { d } = way(along(f));
    return d[0] / (Math.hypot(d[0], d[1], d[2]) || 1);
  };

  function free(bone, { f, t, sway }) {
    const size = mix(1, BIG, ease(span(f, 1.8, 3)));
    const thick = mix(FLAT, 1, ease(span(f, 0.25, 0.9)));
    // It tries with its wings out, and they catch on the rim.
    const bump = arch(f, 0.55, 1.05);
    // Then it rolls them up over its back, and slips through.
    const rolled = ease(span(f, 0.85, 1.3)) * (1 - ease(span(f, 1.85, 2.25)));
    const flying = ease(span(f, 2, 2.4));
    const settled = ease(span(f, LONG - 0.7, LONG));
    const beat = f > OUT ? ((f - OUT) / BEAT) * Math.PI * 2 : 0;
    const idle = t * 1.9;
    shapeUp(bone, {
      beat: mix(idle, beat, flying * (1 - settled)),
      flap: mix(0.13 * sway, 0.62, flying * (1 - settled * 0.65)) * (1 - rolled) * (1 - bump * 0.6),
      // Behind the glass its wings are half rolled up already, and its tail lies round it.
      fold: mix(0.5, 0, ease(span(f, 0.1, 0.5))) + rolled,
      curl: 1 - ease(span(f, 0.15, 0.8)),
      sweep: 0.2 * rolled,
      wag: t * 2.3 + beat * 0.5 * sway,
      t,
    });

    let place = [0, arch(f, 0, 0.5) * 0.08,
      0.03 + 0.5 * ease(span(f, 0.3, 0.75)) - 0.22 * bump + 0.95 * ease(span(f, 1.25, OUT))];
    let yaw = Math.sin(t * 0.8) * 0.06 * sway * ease(span(f, 0.5, 1));
    let roll = bump * Math.sin(f * 26) * 0.08;
    let pitch = PITCH;
    if (f > OUT) {
      const joined = ease(span(f, OUT, OUT + 0.4));
      const there = way(along(f)).p;
      // Each stroke down lifts it a little.
      there[1] += Math.cos(beat) * -0.09 * (1 - settled) + Math.sin(t * 1.3) * 0.09 * sway * settled;
      place = place.map((v, i) => mix(v, there[i], joined));
      const turn = lag(aside, f, 0.4) * (1 - settled) * joined;
      yaw = mix(yaw, turn * 0.95, joined);
      roll = -turn * 0.55;
      pitch = PITCH - arch(f, OUT, LONG) * 0.12;
    }
    bone.eyes.scale.y = f > 0 && f < LONG ? 1 : blink(t);
    // As it comes out it shows its back, and never reaches through the glass.
    const shown = ease(span(f, 0.2, 0.9));
    turnWithin(bone.root, mix(1.25, pitch, shown), yaw, roll);
    place[2] = Math.max(place[2], 0.85 * size * thick * ease(span(f, 0.1, 0.9)));
    settle(bone.root, place, size, thick);
  }

  /** Flat on its stone, only the edges of its wings rippling. */
  function sit(bone, { t, sway }) {
    shapeUp(bone, { beat: 0, flap: 0, fold: 0.05, ripple: 0.14 * sway, wag: t * 0.8 * sway, t });
    bone.eyes.scale.y = blink(t);
    turnWithin(bone.root, 0.5, Math.sin(t * 0.3) * 0.25 * sway, 0);
    // Its lowest point is the mouth, in front of its middle.
    settle(bone.root, [0, ground + 0.45 * BIG + Math.sin(t * 1.4) * 0.012 * sway, 0], BIG);
  }

  /** Round the pool in long slow strokes. */
  function swim(bone, { t, sway }) {
    const round = (t * 0.5) % (Math.PI * 2);
    const beat = (t / 1.5) * Math.PI * 2;
    shapeUp(bone, { beat, flap: 0.55 * sway, fold: 0, wag: beat * 0.7, t });
    bone.eyes.scale.y = blink(t);
    const turn = Math.cos(round) * sway;
    turnWithin(bone.root, PITCH, turn * 0.8, -turn * 0.4);
    settle(bone.root, [
      Math.sin(round) * 0.9 * sway,
      Math.sin(round * 2) * 0.25 * sway - Math.cos(beat) * 0.07 * sway,
      Math.cos(round) * 0.2,
    ], BIG);
  }

  /** Passing by in slow strokes, its back to us and its head the way it goes. */
  function pass(bone, { t, sway, dir }) {
    const beat = (t / 1.5) * Math.PI * 2;
    shapeUp(bone, { beat, flap: 0.6 * sway, fold: 0, wag: beat * 0.7, t });
    bone.eyes.scale.y = blink(t);
    turnWithin(bone.root, PITCH, dir * 1.25, -dir * 0.22);
    settle(bone.root, [0, -Math.cos(beat) * 0.09 * sway, 0], BIG);
  }

  const does = { wait: free, out: free, sit, swim, pass };
  return (bone, moment) => does[moment.what](bone, moment);
}

/** One wing on its chain: blue on top with pale spots, white underneath. */
function wingChain(detail, s) {
  const back = new Color(BACK);
  const belly = new Color(BELLY);
  const chord = (k) => (leading(k) + trailing(k)) / 2;
  const half = (k) => (leading(k) - trailing(k)) / 2;
  const spots = [[0.14, 0.3], [0.2, -0.45], [0.34, 0.05], [0.46, -0.4], [0.55, 0.35], [0.68, -0.1], [0.8, 0.25]];
  return {
    name: wing(s),
    bones: BONES,
    length: WING,
    shapes: [ribbon({
      length: WING,
      rings: [8, 12, 18][detail.level],
      sides: [6, 8, 12][detail.level],
      // The right wing has its front at +x of the chain, the left one at -x.
      centre: (k) => s * chord(k),
      half,
      thick: (k) => 0.11 * (1 - k) ** 1.2 + 0.012,
      colour: (k, angle, out) => out.copy(Math.sin(angle) < -0.3 ? belly : back),
    })],
    details: spots.slice(0, [3, 5, 7][detail.level]).map(([k, c]) => ball(
      detail,
      [s * (chord(k) + c * half(k)), k * WING, (0.11 * (1 - k) ** 1.2 + 0.012) * Math.sqrt(1 - c * c)],
      [0.05 - k * 0.022, 0.05 - k * 0.022, 0.014], SPOT, { size: 'tiny' },
    )),
  };
}

function face(detail) {
  return {
    shapes: both((s) => ball(detail, [0.19 * s, 0, 0], [0.125, 0.135, 0.085], '#ffffff')),
    details: both((s) => [
      ball(detail, [0.18 * s, 0.005, 0.07], [0.072, 0.085, 0.035], INK),
      ball(detail, [0.205 * s, 0.05, 0.103], [0.028, 0.028, 0.016], '#ffffff', { size: 'tiny' }),
    ]),
  };
}

/** @type {import('./rig.js').Kind} */
export const ray = {
  long: LONG,
  back: -0.05,
  fit: [0.88, 0, -0.26],
  sounds: [[0.75, 'bump'], [1.75, 'out'], [OUT + 0.15, 'flap'], [OUT + 0.15 + BEAT, 'flap'], [OUT + 0.15 + BEAT * 2, 'flap']],
  *shape(detail) {
    const wings = SIDES.map((s) => wingChain(detail, s));
    yield;
    const tail = {
      name: 'tail',
      bones: TAIL,
      length: TAIL_LONG,
      shapes: [limb({
        length: TAIL_LONG,
        rings: [8, 10, 14][detail.level],
        sides: [4, 5, 7][detail.level],
        radius: (s) => 0.075 * (1 - s) ** 1.5 + 0.014,
        colour: (s, angle, out) => out.set(BACK),
      })],
    };
    yield;
    const look = face(detail);
    yield;
    return {
      parts: [
        {
          name: 'body',
          at: [0, 0, 0],
          shapes: [
            form(detail, [0, 0.01, -0.04], [0.3, 0.19, 0.56], BACK),
            form(detail, [0, 0.03, 0.47], [0.27, 0.17, 0.25], BACK),
            ball(detail, [0, -0.07, 0.08], [0.25, 0.13, 0.5], BELLY),
          ],
          details: [
            ball(detail, [0, 0.2, -0.05], [0.055, 0.02, 0.06], SPOT, { size: 'tiny' }),
            ball(detail, [0.12, 0.17, -0.3], [0.045, 0.02, 0.05], SPOT, { size: 'tiny' }),
            ball(detail, [-0.1, 0.18, 0.2], [0.045, 0.02, 0.05], SPOT, { size: 'tiny' }),
            ...both((s) => ball(detail, [0.2 * s, 0.02, 0.685], [0.05, 0.034, 0.022], '#ff9db8', { size: 'small' })),
            // On top of its snout, where we look: a ray's own mouth is underneath.
            ring({ c: [0, 0.075, 0.71], radius: 0.07, tube: 0.02, rot: [-0.55, 0, Math.PI], seg: [detail.ring[0], detail.ring[1]], arc: Math.PI }, INK, 0),
          ],
        },
        { name: 'eyes', in: 'body', at: [0, 0.14, 0.62], shapes: look.shapes, details: look.details },
      ],
      chains: [...wings, tail],
    };
  },
  moves,
};

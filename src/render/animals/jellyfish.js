/**
 * @file The jellyfish, a moon jelly with its four rings. It swims as a real one
 * does: it pulls its bell narrow, which pushes water out and itself forward,
 * then opens wide again and glides on a little. Its arms and fine threads do
 * not steer; they trail wherever it has just been.
 */

import { blob, ring, soft, surfaceZ } from '../engine/geo.js';
import { blink, ease, FLAT, lag, mix, route, span, stroke } from './motion.js';
import { ball, both, eyes, limb, smile } from './parts.js';
import { layChain } from './ribbon.js';

const BELL = '#e9bdf4';
const RINGS = '#a457c9';
const ARM = '#f7a8d8';
const THREAD = '#c98ae6';
const OUT = 1.6;
const BEAT = 0.95;
const PULSES = 3;
const LONG = OUT + PULSES * BEAT;
const BIG = 1.2;
const SIZE = [0.62, 0.55, 0.45];
const BONES = 8;
const ARMS = 4;
const THREADS = 8;
const ARM_LONG = 0.72;
const THREAD_LONG = 0.95;

/** The pull is quick, the opening slow: 0 open, 1 narrow. */
const pull = (beat) => stroke(beat, 0.3);
/** How far a pulse has carried it: most of the way with the pull, the rest gliding. */
const carried = (beat) => 0.75 * ease(span(beat, 0, 0.3)) + 0.25 * span(beat, 0.3, 1);

function moves(at, floor) {
  const [x, y] = at;
  const ground = floor - y;
  const end = [0.3 - x, 0.9 - y, 2];
  const way = route([[0, 0.45, 1.5], [0.55 - x * 0.75, 1.2 - y * 0.6, 1.9], [-0.7 - x, 1.7 - y, 2.1], end]);

  /** Where the middle of its bell is, `f` seconds after it was freed. */
  function spot(f) {
    // Two small pulses bring it to the glass, a long hard one takes it through.
    const small = (carried(span(f, 0.1, 0.6)) + carried(span(f, 0.6, 1.1))) / 2;
    const through = ease(span(f, 1.1, OUT));
    let p = [0, 0.15 + small * 0.1 + through * 0.2, 0.03 + small * 0.5 + through * 0.97];
    if (f > OUT) {
      const n = Math.min(PULSES - 1, Math.floor((f - OUT) / BEAT));
      const k = (n + carried(span(f - OUT - n * BEAT, 0, BEAT))) / PULSES;
      const there = way(k).p;
      const joined = ease(span(f, OUT, OUT + 0.3));
      p = [mix(p[0], there[0], joined), mix(p[1], there[1], joined), mix(p[2], there[2], joined)];
    }
    return p;
  }

  /** How far it tips over sideways into the way it goes. */
  function lean(f) {
    if (f <= OUT || f >= LONG) return 0;
    const { d } = way(span(f, OUT, LONG));
    return d[0] / (Math.hypot(d[0], d[1]) || 1);
  }

  function bell(bone, p, turn, size, squeeze, thick) {
    const wide = 1 - 0.24 * squeeze;
    bone.bell.position.set(p[0], p[1], p[2]);
    bone.bell.rotation.z = turn;
    bone.bell.scale.set(size * wide, size * (1 + 0.2 * squeeze), size * thick * wide);
  }

  /**
   * Arms and threads hang from the rim. `drag(back)` is where the bell was
   * `back` seconds ago, seen from where it is now; `flat` how flat they are.
   */
  function hang(bone, p, turn, size, squeeze, { t, sway, thick, drag, lowest = -100 }) {
    const up = [-Math.sin(turn), Math.cos(turn)];
    const side = [Math.cos(turn), Math.sin(turn)];
    const string = (name, i, { across, depth, long, fan, speed, swing }) => {
      const wide = across * size * (1 - 0.24 * squeeze);
      const root = [p[0] + side[0] * wide - up[0] * 0.16 * size, p[1] + side[1] * wide - up[1] * 0.16 * size];
      layChain(bone, name, BONES, (s) => {
        const behind = drag(s * 0.45);
        const out = across * fan * s * size * (1 + squeeze * 0.6)
          + Math.sin(t * speed - s * 4.5 + i * 1.7) * swing * s * sway * size;
        const down = s * long * size * (1 - squeeze * 0.08);
        const px = root[0] - up[0] * down + side[0] * out + behind[0] * 0.55;
        let py = root[1] - up[1] * down + side[1] * out + behind[1] * 0.55;
        // What reaches the stone lies along it.
        const under = Math.max(0, lowest - py);
        py += under;
        return [px + under * Math.sign(across) * 0.6, py, Math.max(0, p[2] + depth * size * thick + behind[2] * 0.3)];
      }, () => [size, thick]);
    };
    for (let i = 0; i < ARMS; i++) {
      const across = (i - 1.5) * 0.13;
      string(`arm${i}-`, i, { across, depth: i % 2 ? 0.16 : 0.05, long: ARM_LONG, fan: 0.7, speed: 2.1, swing: 0.14 });
    }
    for (let i = 0; i < THREADS; i++) {
      const across = (i / (THREADS - 1) - 0.5) * 1.08;
      string(`thread${i}-`, i, { across, depth: i % 2 ? 0.12 : -0.12, long: THREAD_LONG * (i % 3 ? 1 : 0.82), fan: 0.3, speed: 2.7, swing: 0.1 });
    }
  }

  function free(bone, { f, t, sway }) {
    const size = mix(1, BIG, ease(span(f, 1.5, 2.8)));
    const thick = mix(FLAT, 1, ease(span(f, 0.3, 1.3)));
    const moving = span(f, 0, 0.2) * (1 - span(f, LONG - 0.15, LONG + 0.3));
    let squeeze = 0;
    if (f < 1.1) squeeze = f > 0.1 ? pull(span(f - (f < 0.6 ? 0.1 : 0.6), 0, 0.5)) * 0.8 : 0;
    else if (f < OUT) squeeze = Math.sin(span(f, 1.1, OUT) * Math.PI) * 1.45;
    else if (f < LONG) squeeze = pull(((f - OUT) / BEAT) % 1);
    // Still, it keeps on beating: gently behind the glass and after its trip.
    squeeze += pull((t / 1.9) % 1) * 0.55 * sway * (1 - moving);
    const p = spot(f);
    const settled = ease(span(f, LONG - 0.3, LONG + 0.3));
    p[1] += Math.sin(t * 1.2) * 0.09 * sway * settled;
    p[2] = Math.max(p[2], 0.45 * size * thick - 0.08);
    const turn = -lag(lean, f, 0.6) * 0.8 + Math.sin(t * 0.8) * 0.08 * sway;
    bell(bone, p, turn, size, squeeze, thick);
    bone.eyes.scale.y = f > 0 && f < LONG ? 1 - Math.max(0, squeeze - 1) * 1.6 : blink(t);
    const now = spot(f);
    hang(bone, p, turn, size, squeeze, {
      t,
      sway,
      thick,
      drag: (back) => {
        const then = spot(Math.max(0, f - back));
        return [then[0] - now[0], then[1] - now[1], then[2] - now[2]];
      },
    });
  }

  /** Above its stone, beating softly, its arms resting on it. */
  function sit(bone, { t, sway }) {
    const squeeze = pull((t / 2.2) % 1) * 0.6 * sway;
    const p = [0, ground + 1.05 + squeeze * 0.08, 0.1];
    const turn = Math.sin(t * 0.7) * 0.07 * sway;
    bell(bone, p, turn, BIG, squeeze, 1);
    bone.eyes.scale.y = blink(t);
    hang(bone, p, turn, BIG, squeeze, { t, sway, thick: 1, drag: () => [0, 0, 0], lowest: ground + 0.08 });
  }

  /** Up with every pull, and slowly down again in between. */
  function swim(bone, { t, sway }) {
    const where = (when) => [
      Math.sin(when * 0.35) * 1.3 * sway,
      (pull((when / 1.7) % 1) - 0.45) * 0.55 * sway + Math.sin(when * 0.5) * 0.2 * sway,
      Math.cos(when * 0.35) * 0.2,
    ];
    const squeeze = pull((t / 1.7) % 1) * sway;
    const p = where(t);
    const turn = -Math.cos(t * 0.35) * 0.35 * sway;
    bell(bone, p, turn, BIG, squeeze, 1);
    bone.eyes.scale.y = blink(t);
    hang(bone, p, turn, BIG, squeeze, {
      t,
      sway,
      thick: 1,
      drag: (back) => {
        const then = where(t - back);
        return [then[0] - p[0], then[1] - p[1], then[2] - p[2]];
      },
    });
  }

  /** Passing by on the current: tipped the way it goes, its arms trailing behind. */
  function pass(bone, { t, sway, dir }) {
    const height = (when) => (pull((when / 1.7) % 1) - 0.45) * 0.35 * sway;
    const squeeze = pull((t / 1.7) % 1) * sway;
    const p = [0, height(t), 0];
    const turn = -dir * 0.6;
    bell(bone, p, turn, BIG, squeeze, 1);
    bone.eyes.scale.y = blink(t);
    hang(bone, p, turn, BIG, squeeze, {
      t, sway, thick: 1, drag: (back) => [-dir * 0.75 * back, height(t - back) - p[1], 0],
    });
  }

  const does = { wait: free, out: free, sit, swim, pass };
  return (bone, moment) => does[moment.what](bone, moment);
}

/** The dome: round above, hollow and short below. */
const dome = (v, u) => {
  if (u.y < 0) v.y *= 0.42;
};

/** @type {import('./rig.js').Kind} */
export const jellyfish = {
  long: LONG,
  back: -0.03,
  fit: [0.86, -0.05, 0.23],
  sounds: [[0.2, 'push'], [0.7, 'push'], [1.15, 'puff'], [OUT - 0.1, 'out'], [OUT + BEAT, 'push'], [OUT + BEAT * 2, 'push']],
  *shape(detail) {
    const rings = [14, 18, 24][detail.level];
    const sides = [4, 4, 6][detail.level];
    const chains = [];
    for (let i = 0; i < ARMS; i++) {
      // A frilly edge: wider and narrower all the way down.
      const radius = (s) => 0.062 * (1 - 0.55 * s) * (1 + 0.45 * Math.sin(s * 34 + i));
      chains.push({
        name: `arm${i}-`, bones: BONES, length: ARM_LONG,
        shapes: [limb({ length: ARM_LONG, rings, sides: sides + 1, radius, colour: (s, angle, out) => out.set(ARM) })],
      });
    }
    yield;
    for (let i = 0; i < THREADS; i++) {
      const long = THREAD_LONG * (i % 3 ? 1 : 0.82);
      chains.push({
        name: `thread${i}-`, bones: BONES, length: long,
        shapes: [limb({ length: long, rings: BONES, sides: 4, radius: (s) => 0.018 * (1 - 0.5 * s), colour: (s, angle, out) => out.set(THREAD) })],
      });
    }
    yield;
    const face = eyes(detail, 0.17, 0, 0, 0.11, 0.015);
    yield;
    const front = (a, b, inset = 0) => surfaceZ({ c: [0, 0, 0], r: SIZE }, a, b, inset);
    // Its four rings, the mark of a moon jelly.
    const clover = [[-0.19, 0.3], [-0.065, 0.39], [0.065, 0.39], [0.19, 0.3]].map(([a, b]) => ring({
      c: [a, b, front(a, b, 0.005)], radius: 0.055, tube: 0.018, seg: detail.ring,
      rot: [-Math.asin(b / SIZE[1]) * 0.8, Math.asin(a / SIZE[0]) * 0.8, 0],
    }, RINGS, 0));
    const scallops = Array.from({ length: 11 }, (_, k) => {
      const angle = (k / 11) * Math.PI * 2;
      return ball(detail, [Math.sin(angle) * 0.56, -0.13, Math.cos(angle) * 0.4], [0.1, 0.085, 0.08], '#d99ae9', { size: 'small' });
    });
    yield;
    const top = blob({ c: [0, 0, 0], r: SIZE, seg: detail.big, shape: dome }, soft(BELL), 0);
    return {
      parts: [
        {
          name: 'bell',
          at: [0, 0, 0],
          shapes: [top, ...scallops],
          details: [
            ...clover,
            ...both((s) => ball(detail, [0.33 * s, -0.04, front(0.33, -0.04)], [0.065, 0.042, 0.025], '#ff86b8', { size: 'small' })),
            smile(detail, 0.075, [0, -0.04, front(0, -0.06) + 0.015]),
          ],
        },
        { name: 'eyes', in: 'bell', at: [0, 0.09, front(0.17, 0.09, 0.02)], shapes: face.shapes, details: face.details },
      ],
      chains,
    };
  },
  moves,
};

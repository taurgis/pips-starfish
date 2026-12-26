/** @file The sounds of the sleeper, in the form of `audio/sounds/board.js`. */
import { midiToFrequency } from 'pips-engine/audio/music/theory.js';
import { note, noise, glide, whoosh } from 'pips-engine/audio/steps.js';

const hz = midiToFrequency;

export default {
  // A tap on her: a small snore, in with a purr and out with a whistle. Never a "no".
  snore: {
    trim: 1.35, target: -24, limits: [1.2, 0.04, 0.4],
    plan: (k) => [
      glide(0, 0.42, hz(k(0, -1)), hz(k(2, -1)), 0.1, 'triangle'),
      noise(0.08, 0.04, 900, 0.1),
      noise(0.17, 0.04, 1000, 0.13),
      noise(0.26, 0.04, 1100, 0.11),
      whoosh(0.5, 0.42, 1500, 700, 0.14, 2.2),
      glide(0.52, 0.4, hz(k(2)), hz(k(0)), 0.07),
    ],
  },
  // She wakes: a sleepy yawn and a bright "oh!". Not a fright.
  wake: {
    telling: true, trim: 1.19, target: -20, limits: [1.4, 0.1, 0.55], dip: [0.6, 0.9],
    plan: (k, rng) => [
      glide(0, 0.4, hz(k(1, -1)), hz(k(3, -1)), 0.11, 'triangle'),
      whoosh(0, 0.34, 700, 1500, 0.16, 2.4),
      glide(0.42, 0.2, hz(k(3, -1)), hz(k(1, -1)), 0.1, 'triangle'),
      note('kalimba', k(3), 0.62, 0.1, 0.34, rng),
      note('bell', k(5), 0.74, 0.3, 0.32, rng),
    ],
  },
};

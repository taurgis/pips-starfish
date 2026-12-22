/** @file The sounds of the sleeper, in the form of `audio/sounds/board.js`. */
import { midiToFrequency } from '../music/theory.js';
import { note, glide, whoosh } from '../steps.js';

const hz = midiToFrequency;

export default {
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

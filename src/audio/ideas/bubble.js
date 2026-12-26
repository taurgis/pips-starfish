/** @file The sounds of the bubble, in the form of `audio/sounds/board.js`. */
import { midiToFrequency } from 'pips-engine/audio/music/theory.js';
import { note, noise, pop, bubbles } from 'pips-engine/audio/steps.js';

const hz = midiToFrequency;

export default {
  // The bubble bursts: one bright "pop" and the little ones that are left.
  pop: {
    trim: 1, target: -21, limits: [0.75, 0.1, 0.55],
    plan: (k, rng) => [
      pop(0, 1700, 0.34),
      noise(0, 0.03, 3200, 0.2),
      ...bubbles(rng, { at: 0.06, count: 4, gap: 0.06, freq: hz(k(2)), rise: 1.14, peak: 0.08 }),
      note('kalimba', k(5), 0.03, 0.08, 0.2, rng),
    ],
  },
};

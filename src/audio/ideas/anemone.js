/** @file The sound of the anemone, in the form of `audio/sounds/board.js`. */
import { midiToFrequency } from 'pips-engine/audio/music/theory.js';
import { note, glide, whoosh, bubbles } from 'pips-engine/audio/steps.js';

const hz = midiToFrequency;

export default {
  // She draws in or unfolds: a soft, wet squeeze and two little bubbles. One sound for both ways.
  anemone: {
    trim: 1, target: -24, limits: [1, 0.04, 0.45],
    plan: (k, rng) => [
      glide(0, 0.16, hz(k(4)), hz(k(1)), 0.12, 'triangle'),
      whoosh(0, 0.3, 1600, 600, 0.16, 2.8),
      glide(0.2, 0.2, hz(k(1)), hz(k(3)), 0.09),
      ...bubbles(rng, { at: 0.34, count: 2, gap: 0.09, freq: hz(k(3)), rise: 1.12, peak: 0.08 }),
      note('kalimba', k(2), 0.2, 0.12, 0.16, rng),
    ],
  },
};

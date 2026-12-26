/** @file The sound of the current, in the form of `audio/sounds/board.js`. */
import { midiToFrequency } from 'pips-engine/audio/music/theory.js';
import { note, whoosh, bubbles } from 'pips-engine/audio/steps.js';

const hz = midiToFrequency;

export default {
  // Wood goes off with the current: a rush of water that passes by, with a few bubbles in its wake.
  drift: {
    trim: 1.27, target: -23, limits: [1.4, 0.04, 0.45],
    plan: (k, rng) => [
      whoosh(0, 0.45, 450, 1700, 0.3, 1.6),
      whoosh(0.32, 0.6, 1700, 600, 0.2, 1.6),
      ...bubbles(rng, { at: 0.18, count: 5, gap: 0.1, freq: hz(k(0)), rise: 1.1, peak: 0.07 }),
      note('marimba', k(2), 0.12, 0.1, 0.22, rng),
      note('marimba', k(4), 0.3, 0.14, 0.2, rng),
    ],
  },
};

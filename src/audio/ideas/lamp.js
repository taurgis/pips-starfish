/** @file The sounds of the lamp, in the form of `audio/sounds/board.js`. */
import { midiToFrequency } from 'pips-engine/audio/music/theory.js';
import { note, whoosh, glide } from 'pips-engine/audio/steps.js';

const hz = midiToFrequency;

export default {
  // All the others are gone and it still hangs there: the flame grows, warm and bright.
  shine: {
    telling: true, trim: 1, target: -21, limits: [1.6, 0.05, 0.5],
    plan: (k, rng) => [
      glide(0, 0.5, hz(k(0, -1)), hz(k(0)), 0.08),
      note('kalimba', k(0), 0.05, 0.14, 0.34, rng),
      note('kalimba', k(2), 0.17, 0.14, 0.34, rng),
      note('kalimba', k(4), 0.29, 0.18, 0.36, rng),
      note('bell', k(5), 0.43, 0.4, 0.3, rng),
    ],
  },
  // It is gone: a soft puff of a flame going out, and two quiet notes down. Never a buzzer.
  douse: {
    trim: 1, target: -24, limits: [1.2, 0.03, 0.4],
    plan: (k, rng) => [
      whoosh(0, 0.34, 2400, 600, 0.22, 1.4),
      note('kalimba', k(3), 0.16, 0.12, 0.26, rng),
      note('kalimba', k(1), 0.36, 0.2, 0.26, rng),
    ],
  },
};

/** @file The sound of the ship's bell, in the form of `audio/sounds/board.js`. */
import { midiToFrequency } from 'pips-engine/audio/music/theory.js';
import { note, noise, tone } from 'pips-engine/audio/steps.js';

const hz = midiToFrequency;

/** One blow of the clapper: the note of the bell, a hum under it and the clang of its metal. */
const strike = (at, base, much, rng, k) => [
  note('bell', k(5), at, 0.5, 0.34 * much, rng),
  tone(at, 0.75, base, base, 0.13 * much),
  tone(at, 0.5, base * 2.01, base * 2.005, 0.07 * much),
  tone(at + 0.002, 0.3, base * 2.76, base * 2.76, 0.06 * much),
  tone(at + 0.003, 0.14, base * 5.4, base * 5.4, 0.03 * much),
  noise(at, 0.018, 3200, 0.12 * much),
];

export default {
  // A piece has reached the ship's bell: two bright blows, as a ship's bell is struck.
  bell: {
    telling: true, trim: 1.2, target: -19, limits: [2, 0.1, 0.7], dip: [0.45, 1.5],
    plan: (k, rng) => [
      ...strike(0, hz(k(0)), 1, rng, k),
      ...strike(0.27, hz(k(0)) * 1.003, 0.82, rng, k),
    ],
  },
};

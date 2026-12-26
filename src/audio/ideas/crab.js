/** @file The sounds of the hermit crab, in the form of `audio/sounds/board.js`. */
import { midiToFrequency } from 'pips-engine/audio/music/theory.js';
import { note, noise, tone } from 'pips-engine/audio/steps.js';

const hz = midiToFrequency;

export default {
  // She walks off: six quick little feet on wood, the shell that knocks along, and a bright "there".
  crab: {
    trim: 1, target: -23, limits: [1.1, 0.04, 0.45],
    plan: (k, rng) => [
      ...[0, 1, 2, 3, 4, 5].flatMap((i) => {
        const at = 0.02 + i * 0.085 + (i > 2 ? 0.07 : 0);
        return [noise(at, 0.022, 2600 + (i % 2) * 900 + rng() * 200, 0.2), tone(at, 0.035, hz(k(i % 2 ? 4 : 5)), hz(k(i % 2 ? 3 : 4)), 0.06, 'triangle')];
      }),
      note('marimba', k(0, -1), 0.3, 0.06, 0.22, rng),
      note('kalimba', k(2), 0.66, 0.08, 0.28, rng),
    ],
  },
};

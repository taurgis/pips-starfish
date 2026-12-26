/**
 * @file What a freed animal is heard doing on its way out (`AnimalSound` in the contract). Small
 * sounds: they come in rows, and the animal is what there is to see.
 */
import { midiToFrequency } from 'pips-engine/audio/music/theory.js';
import { note, noise, pop, whoosh, tone, bubble, bubbles } from 'pips-engine/audio/steps.js';

const hz = midiToFrequency;
const around = (rng, value, spread = 0.12) => value * (1 - spread + rng() * spread * 2);

export const ANIMAL_SOUNDS = {
  // An arm's suckers take hold and let go.
  'animal-grip': {
    trim: 1.35, target: -26, limits: [0.3, 0.04, 0.35],
    plan: (k, rng) => [
      tone(0, 0.08, around(rng, 520), around(rng, 1100), 0.16, 'sine', 0.02),
      noise(0.05, 0.03, around(rng, 1500), 0.14),
    ],
  },
  // A flipper pushes against the water.
  'animal-push': {
    trim: 1.84, target: -25, limits: [0.45, 0.04, 0.4],
    plan: (k, rng) => [
      whoosh(0, 0.3, 480, around(rng, 1500), 0.3),
      tone(0.02, 0.14, hz(k(0, -1)), hz(k(0, -2)), 0.09),
    ],
  },
  // Too round for the porthole: a rubbery bump.
  'animal-bump': {
    trim: 1, target: -22, limits: [0.35, 0.1, 0.55],
    plan: (k, rng) => [
      tone(0, 0.16, around(rng, 430, 0.05), 230, 0.3),
      pop(0, 720, 0.12),
      noise(0, 0.03, 900, 0.1),
    ],
  },
  // Air that escapes, in a little stream of bubbles.
  'animal-puff': {
    trim: 1.51, target: -23, limits: [0.75, 0.05, 0.45],
    plan: (k, rng) => [
      whoosh(0, 0.5, 2600, 900, 0.22),
      ...bubbles(rng, { at: 0.04, count: 6, gap: 0.065, freq: hz(k(5)), rise: 0.93, peak: 0.08 }),
    ],
  },
  // Water that is thrown about.
  'animal-splash': {
    trim: 2.04, target: -22, limits: [0.6, 0.06, 0.55],
    plan: (k, rng) => [
      noise(0, 0.1, 1700, 0.3),
      noise(0.05, 0.14, 900, 0.24),
      whoosh(0, 0.4, 2200, 600, 0.22),
      ...bubbles(rng, { at: 0.12, count: 3, gap: 0.08, freq: hz(k(2)), peak: 0.07 }),
    ],
  },
  // A claw clicks on wood or stone.
  'animal-step': {
    trim: 1.74, target: -28, limits: [0.2, 0.03, 0.4],
    plan: (k, rng) => [
      tone(0, 0.05, around(rng, 2100), around(rng, 1500), 0.14, 'triangle', 0.002),
      noise(0.001, 0.02, around(rng, 3000), 0.18),
    ],
  },
  // One beat of a wing or a flipper.
  'animal-flap': {
    trim: 1.97, target: -26, limits: [0.35, 0.03, 0.35],
    plan: (k, rng) => [
      whoosh(0, 0.2, around(rng, 1500), 560, 0.28, 1.6),
    ],
  },
  // It is out: a pop and two happy notes up.
  'animal-out': {
    trim: 1, target: -21, limits: [0.9, 0.12, 0.55],
    plan: (k, rng) => [
      pop(0, 1100, 0.14),
      bubble(0.02, hz(k(0)), 0.1),
      note('kalimba', k(2), 0.07, 0.1, 0.36, rng),
      note('bell', k(5), 0.17, 0.2, 0.34, rng),
    ],
  },
};

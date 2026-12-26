/**
 * @file What the board does: starfish, pieces, the sand and the sea. The form of a sound:
 *
 * - `plan(k, rng, detail)`: the steps (`pips-engine/audio/steps.js`); `k(index, octave)` is a note in the key.
 * - `trim`: a factor on the levels of the plan, set so that it lands on `target`.
 * - `target`: how loud its punch is in the mix, in LUFS (`tools/sound-levels.mjs`).
 * - `limits`: longest audible time in seconds, and the range of the dry peak on the effects bus.
 * - `by`: the field of the detail that makes it another sound (two of them can play at once).
 * - `dip`: `[depth, seconds]`, how far the music steps back under it, and for how long.
 * - `telling`: it says what happened, so Pip does not talk through it.
 * - `lead`: seconds that it starts after the call.
 * - `channel: 'water'`: it is the sea moving. The next one cuts it off.
 * - `cuts: 'water'`: it ends the sea that is moving (stepping back).
 */
import { midiToFrequency } from 'pips-engine/audio/music/theory.js';
import { note, noise, pop, glide, whoosh, tone, bubble, bubbles } from 'pips-engine/audio/steps.js';

const hz = midiToFrequency;

/** A plank of wood that knocks hollow. */
const woodKnock = (k, rng) => [
  tone(0, 0.11, hz(k(0, -1)) * 1.04, hz(k(0, -1)), 0.16, 'triangle'),
  note('marimba', k(3, -1), 0.002, 0.1, 0.42, rng),
  noise(0, 0.035, 1100, 0.34),
  tone(0, 0.07, hz(k(3)), hz(k(2)), 0.15, 'triangle', 0.002),
];

/** Iron that rings, short and low: the partials of a metal bar do not fit a scale. */
const ironRing = (k) => {
  const base = hz(k(1, -1));
  return [
    tone(0, 0.34, base, base, 0.17),
    tone(0, 0.26, base * 2.76, base * 2.76, 0.14),
    tone(0, 0.14, base * 5.4, base * 5.4, 0.07),
    noise(0, 0.02, 2600, 0.18),
  ];
};

/** A sound of its own for each kind of piece; a float is wood with an iron end. */
const byKind = (kind, wood, iron) => (kind === 'iron' ? iron() : kind === 'float'
  ? [...wood(), ...iron().slice(1, 3).map((step) => ({ ...step, at: step.at + 0.03, peak: step.peak * 0.6 }))]
  : wood());

export const BOARD_SOUNDS = {
  // A starfish lets go: two little suckers and a light note.
  lift: {
    trim: 0.76, target: -25, limits: [0.5, 0.05, 0.3],
    plan: (k, rng) => [
      bubble(0, hz(k(0)), 0.11),
      bubble(0.05, hz(k(2)), 0.11),
      note('kalimba', k(3), 0.06, 0.08, 0.3, rng),
    ],
  },
  // She takes hold of a new place: a soft "plup".
  land: {
    trim: 0.93, target: -23, limits: [0.45, 0.08, 0.4],
    plan: (k, rng) => [
      tone(0, 0.11, hz(k(4)), hz(k(0)), 0.2),
      note('marimba', k(0, -1), 0.02, 0.1, 0.36, rng),
      noise(0, 0.04, 1300, 0.12),
    ],
  },
  // A piece starts to turn about its starfish: water that moves, and the piece complaining a little.
  swing: {
    by: 'kind', trim: 1.86, target: -27, limits: [0.6, 0.03, 0.3],
    plan: (k, rng, { kind = 'wood' } = {}) => byKind(kind, () => [
      whoosh(0, 0.42, 480, 1100 + rng() * 200, 0.2),
      glide(0.03, 0.2, hz(k(1, -1)), hz(k(2, -1)) * 1.02, 0.05, 'triangle'),
    ], () => [
      whoosh(0, 0.42, 420, 900 + rng() * 150, 0.2),
      glide(0.03, 0.26, hz(k(0, -1)) * 2.76, hz(k(0, -1)) * 2.6, 0.035),
    ]),
  },
  // It comes to rest against a starfish: wood knocks hollow, iron rings short and low.
  knock: {
    by: 'kind', trim: 1.12, target: -21, limits: [0.6, 0.12, 0.55],
    plan: (k, rng, { kind = 'wood' } = {}) => byKind(kind, () => woodKnock(k, rng), () => ironRing(k)),
  },
  // Wood comes loose under water and bubbles up and away.
  up: {
    by: 'kind', trim: 1.16, target: -20, limits: [1.1, 0.1, 0.5],
    plan: (k, rng) => [
      note('marimba', k(0, -1), 0, 0.12, 0.34, rng),
      ...[2, 3, 5].map((s, i) => note('kalimba', k(s), 0.09 + i * 0.11, 0.08, 0.3, rng)),
      ...bubbles(rng, { at: 0.03, count: 8, gap: 0.075, freq: hz(k(0)), rise: 1.1, peak: 0.1 }),
      whoosh(0.05, 0.7, 700, 2400, 0.1),
    ],
  },
  // Iron comes loose and sinks, with a deep plop at the end.
  down: {
    by: 'kind', trim: 0.79, target: -20, limits: [1.1, 0.12, 0.55],
    plan: (k, rng) => [
      glide(0, 0.4, hz(k(3)), hz(k(0, -1)), 0.11),
      tone(0.36, 0.22, hz(k(2)), hz(k(0, -2)), 0.34),
      pop(0.36, 900, 0.16),
      note('marimba', k(0, -1), 0.37, 0.2, 0.36, rng),
      ...bubbles(rng, { at: 0.5, count: 3, gap: 0.09, freq: hz(k(1)), peak: 0.07 }),
    ],
  },
  // It falls while the sea is out: a soft thud in the sand.
  sand: {
    trim: 1.5, target: -22, limits: [0.5, 0.08, 0.5],
    plan: () => [
      tone(0, 0.16, 250, 130, 0.22),
      noise(0, 0.14, 800, 0.36),
      noise(0.015, 0.11, 2100, 0.34),
      noise(0.08, 0.1, 1400, 0.24),
    ],
  },
  // The moon draws the sea out: one long wash that falls away, and the last drops.
  ebb: {
    channel: 'water', telling: true, trim: 1.2, target: -22, limits: [2, 0.07, 0.45], dip: [0.65, 1.3],
    plan: (k, rng) => [
      note('bell', k(3), 0, 0.5, 0.2, rng),
      whoosh(0, 1.35, 2100, 420, 0.3, 0.8),
      whoosh(0.25, 1.3, 1300, 330, 0.24, 1.6),
      ...[6, 5, 3, 2, 0].map((s, i) => bubble(0.55 + i * 0.2 + rng() * 0.05, hz(k(s)), 0.055)),
    ],
  },
  // And back: the wash rises and ends in bubbles.
  flood: {
    channel: 'water', telling: true, trim: 1.4, target: -22, limits: [2, 0.07, 0.45], dip: [0.65, 1.3],
    plan: (k, rng) => [
      note('bell', k(0), 0, 0.5, 0.2, rng),
      whoosh(0, 1.35, 380, 2000, 0.3, 0.8),
      whoosh(0.2, 1.3, 320, 1500, 0.24, 1.6),
      ...[0, 2, 3, 5, 6].map((s, i) => bubble(0.6 + i * 0.18 + rng() * 0.05, hz(k(s)), 0.065)),
    ],
  },
  // A tap that cannot do anything: one soft wooden "bom", never a buzzer.
  no: {
    trim: 1.45, target: -24, limits: [0.55, 0.07, 0.45],
    plan: (k, rng) => [
      note('marimba', k(1, -1), 0, 0.14, 0.18, rng),
      tone(0, 0.11, hz(k(1)), hz(k(0)), 0.13, 'triangle'),
      noise(0, 0.03, 1200, 0.17),
      pop(0, 900, 0.06),
    ],
  },
  // It cannot be won any more: a small "hmm?" that goes up, like a question.
  stuck: {
    trim: 0.63, target: -23, limits: [1.1, 0.07, 0.35], dip: [0.6, 0.9], lead: 0.15,
    plan: (k, rng) => [
      note('flute', k(2, -1), 0, 0.2, 0.34, rng),
      note('flute', k(3, -1), 0.28, 0.4, 0.36, rng),
      note('kalimba', k(5), 0.3, 0.1, 0.16, rng),
    ],
  },
};

// The pieces of the game: one for the start screen and one per place under water. Pure, frozen data.
//
// Every theme fixes a key, a harmony scale (major, which holds the major
// pentatonic, so no melody or effect note ever clashes), a calm tempo, the
// instruments and how loud each layer is. All have a written tune (tunes.js). There is no drum: this is music to think by.

import { TUNES } from './tunes.js';

const deepFreeze = (value) => {
  if (value && typeof value === 'object') {
    Object.freeze(value);
    for (const child of Object.values(value)) deepFreeze(child);
  }
  return value;
};

const LAYERS = { pad: 1, keys: 1, arp: 0.75, melody: 0.85, counter: 1, bass: 0.6, shaker: 0.35, tick: 0.3, bell: 0.35, fill: 0.3 };
/** A song writes its own loudness into every note; these only turn a whole layer down. */
const SONG_LAYERS = { pad: 1, keys: 1, arp: 1, melody: 1, counter: 1, bass: 1, shaker: 1, tick: 1, bell: 1, fill: 1 };

const make = ({ layers = {}, ...theme }) => ({
  melody: 'pentatonic', swing: 0, reverb: 0.34, leadOctave: 12, cadence: 4, ...theme, layers: { ...LAYERS, ...layers },
});

/**
 * A theme with a written tune (tunes.js). `band` says which instrument does what;
 * `low` is the weight of the bass; `level` turns the whole theme up or down.
 */
const song = (id, { band, level = 1, reverb, home }) => {
  const { tonic, bpm, beats, chords, tune } = TUNES[id];
  const layers = Object.fromEntries(Object.entries(SONG_LAYERS).map(([name, weight]) => [name, weight * level]));
  return make({ id, tonic, bpm, harmony: 'major', reverb, home, swing: (band.swing ?? 0) * 2, layers, song: { beats, chords, tune, band } });
};

export const THEMES = deepFreeze({
  // The start screen: celesta over plucked strings, a brush.
  menu: song('menu', {
    reverb: 0.42, level: 1.705,
    band: { lead: 'celesta', lead2: 'kalimba', keys: 'pizz', arp: 'marimba', counter: 'clarinet', top: 'celesta', shaker: true, swing: 0.05, low: 0.62 },
  }),
  // Sunny reef: marimba over plucked strings, a wood block.
  reef: song('reef', {
    reverb: 0.36, level: 1.528,
    band: { lead: 'marimba', lead2: 'kalimba', keys: 'pizz', arp: 'pizz', counter: 'felt', top: 'celesta', wood: true, pad: true, swing: 0.08, low: 0.62 },
  }),
  // Old shipwreck: the small organ as a concertina.
  wreck: song('wreck', {
    reverb: 0.38, level: 0.933,
    band: { lead: 'organ', lead2: 'clarinet', keys: 'pizz', arp: 'pizz', counter: 'felt', top: 'celesta', wood: true, swing: 0.1, low: 0.62 },
  }),
  // Kelp forest, three quarter time: flute, thumb piano, a soft pad.
  kelp: song('kelp', {
    reverb: 0.48, level: 0.795,
    band: { lead: 'flute', lead2: 'kalimba', keys: 'pizz', arp: 'kalimba', counter: 'clarinet', top: 'celesta', pad: true, low: 0.55 },
  }),
  // Treasure cave: celesta and clarinet; the off beats swing into threes.
  grotto: song('grotto', {
    reverb: 0.52, level: 1.435,
    band: { lead: 'celesta', lead2: 'clarinet', keys: 'pizz', arp: 'kalimba', counter: 'felt', top: 'celesta', wood: true, swing: 0.2, low: 0.55 },
  }),
  // Deep sea: felt piano over a pad, small bells.
  deep: song('deep', {
    reverb: 0.52, level: 1.085,
    band: { lead: 'felt', lead2: 'celesta', keys: 'pad', arp: 'kalimba', counter: 'clarinet', top: 'celesta', low: 0.55 },
  }),
  // Icy sea: celesta as a glockenspiel, plucked strings, a brush.
  ice: song('ice', {
    reverb: 0.48, level: 1.331,
    band: { lead: 'celesta', lead2: 'marimba', keys: 'pizz', arp: 'kalimba', counter: 'felt', top: 'celesta', shaker: true, low: 0.55 },
  }),
  // Harbour at sunset: marimba for the steel drum.
  harbour: song('harbour', {
    reverb: 0.34, level: 1.573,
    band: { lead: 'marimba', lead2: 'clarinet', keys: 'pizz', arp: 'pizz', counter: 'felt', top: 'celesta', shaker: true, pad: true, swing: 0.1, low: 0.62 },
  }),
});

/** The theme of a scene: 'menu' (also the sea map and the tide pool) or a place, which has its own. */
export function themeForScene(scene) {
  return Object.prototype.hasOwnProperty.call(THEMES, scene) ? scene : 'menu';
}

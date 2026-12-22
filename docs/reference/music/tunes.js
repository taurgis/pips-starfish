// The tunes of Pip's Starfish. To correct a note, change it here.
//
// Tunes taken from music generated with Google Flow Music (AI), cleaned up with
// software and by AI. No recording is used: the game plays these notes itself.
// We claim no rights in the tunes (public/THIRD_PARTY_NOTICES.txt).
//
// Each theme has eight bars: a question of four bars that stays open on the V,
// and an answer of four bars that comes home to the I. A bar is written as
// "step:note" pairs; a bar has 16 steps (12 in three quarter time). A note
// lasts until the next one, also over the bar line. "14:-" is a breath.
// `chords` are degrees of the major scale (0 = I, 4 = V), two for each bar:
// before step 8 and from step 8 on.

const PITCH = { C: 0, 'C#': 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };

const midiOf = (name) => {
  const [, pitch, octave] = /^([A-G][b#]?)(\d)$/.exec(name);
  return PITCH[pitch] + 12 * (Number(octave) + 1);
};

/** The written bars as notes `[step from the start, midi, length in steps]`. */
function notesOf(bars, stepsPerBar) {
  const written = bars.flatMap((bar, i) => bar.split(' ').map((token) => {
    const [step, name] = token.split(':');
    return [i * stepsPerBar + Number(step), name === '-' ? null : midiOf(name)];
  }));
  const end = bars.length * stepsPerBar;
  return written
    .map(([step, midi], i) => [step, midi, (written[i + 1]?.[0] ?? end) - step])
    .filter(([, midi]) => midi !== null);
}

const tune = ({ tonic, bpm, beats = 4, chords, bars }) => ({ tonic, bpm, beats, chords, tune: notesOf(bars, beats * 4) });

export const TUNES = {
  // Undersea Welcome
  menu: tune({
    tonic: 65, bpm: 88,
    chords: [[0, 2], [5, 3], [0, 4], [5, 4], [0, 2], [5, 3], [5, 4], [0, 0]],
    bars: [
      '0:A5 6:F5 8:C6 11:Bb5 13:E5', '0:F5 3:A5 10:Bb5 12:D6', '0:A5 6:F5 8:G5 11:F5 13:E5', '0:D5 4:F5 8:E5 12:G5 14:-',
      '0:A5 6:F5 8:C6 11:Bb5 13:E5', '0:F5 3:A5 10:Bb5 12:D6', '0:A5 6:F5 8:E5 12:G5', '0:F5 8:F5 14:-',
    ],
  }),
  // Coral Reef
  reef: tune({
    tonic: 60, bpm: 100,
    chords: [[3, 1], [2, 4], [5, 1], [0, 4], [3, 1], [2, 4], [5, 1], [0, 0]],
    bars: [
      '0:A5 2:G5 4:F5 10:D5 11:E5 12:F5 14:A5', '0:G5 2:F5 4:E5 10:G5 11:A5 12:B5 14:D6', '0:C6 2:B5 4:A5 6:G5 8:F5 10:E5 12:D5 14:B4', '0:C5 4:E5 8:D5 14:-',
      '0:A5 2:G5 4:F5 10:D5 11:E5 12:F5 14:A5', '0:G5 2:F5 4:E5 10:G5 11:A5 12:B5 14:D6', '0:C6 2:B5 4:A5 6:G5 8:F5 10:E5 12:D5 14:B4', '0:C5 4:E5 8:C5 14:-',
    ],
  }),
  // Gentle Seas
  wreck: tune({
    tonic: 67, bpm: 92,
    chords: [[0, 0], [1, 3], [4, 4], [4, 4], [0, 0], [1, 3], [4, 4], [0, 0]],
    bars: [
      '0:G5 6:G5 8:B5 12:A5 14:G5', '0:E5 8:E5 10:G5 12:G5', '0:F#5 6:F#5 8:A5 12:G5 14:F#5', '0:D5 8:D5 14:-',
      '0:G5 6:G5 8:B5 12:A5 14:G5', '0:E5 8:E5 12:G5', '0:F#5 6:F#5 8:A5 12:B5 14:A5', '0:G5 8:G5 14:-',
    ],
  }),
  // Kelp Canopy
  kelp: tune({
    tonic: 62, bpm: 82, beats: 3,
    chords: [[0, 4], [3, 2], [2, 1], [4, 4], [0, 4], [3, 2], [2, 1], [0, 0]],
    bars: [
      '0:F#5 2:D5 3:E5 4:F#5 6:E5 8:C#5 10:A4', '0:B4 2:D5 6:E5 8:A5', '0:F#5 3:F#5 4:E5 7:F#5 8:G5 10:D5', '0:C#5 6:A4 8:C#5 11:E5',
      '0:F#5 2:D5 3:E5 4:F#5 6:E5 8:C#5 10:A4', '0:B4 2:D5 6:E5 8:A5', '0:F#5 3:F#5 4:E5 7:F#5 8:G5 10:E5', '0:D5 8:D5 10:-',
    ],
  }),
  // Crystal Cavern
  grotto: tune({
    tonic: 60, bpm: 96,
    chords: [[0, 0], [3, 5], [1, 1], [3, 4], [0, 0], [0, 5], [0, 1], [0, 0]],
    bars: [
      '0:C5 2:E5 4:C6 8:G5', '0:C5 4:F5 8:E5 12:E5', '0:D5 2:F5 4:D6 8:A5', '0:F6 4:E6 8:D6 14:-',
      '0:C6 4:E5 12:G5', '0:G5 3:G5 6:G5 8:F5 12:E5', '0:G5 6:A5 8:F5', '0:E5 6:D5 8:C5 14:-',
    ],
  }),
  // Luminescent Depths
  deep: tune({
    tonic: 58, bpm: 79,
    chords: [[0, 0], [0, 5], [4, 4], [3, 4], [0, 0], [3, 3], [1, 3], [0, 0]],
    bars: [
      '0:F4 4:Bb4 6:C5 8:D5 10:F5 12:Bb5', '0:F5 8:D5 14:-', '0:F4 6:Bb4 8:C5 10:D5 12:F5 14:G5', '0:G5 6:Eb5 8:C5 14:-',
      '0:F4 4:Bb4 6:C5 8:D5 10:F5 12:Bb5', '0:G5 8:Eb5', '0:G4 6:F4 8:Bb4 11:C5 14:D5', '0:Bb4 4:D5 8:Bb4 14:-',
    ],
  }),
  // Icy Waters
  ice: tune({
    tonic: 58, bpm: 85,
    chords: [[0, 3], [0, 0], [0, 3], [0, 4], [4, 4], [5, 5], [3, 0], [4, 0]],
    bars: [
      '0:F6 8:Eb6 12:D6 14:C6', '0:Bb5 8:Bb5 14:-', '0:F6 4:Bb5 8:Bb5 14:C6', '0:Bb5 8:F6 14:C6',
      '0:F6 6:Eb6 8:D6 12:C6 14:A5', '0:Bb5 2:G5 4:Bb5 6:G6 12:F6', '0:Eb6 4:D6 6:C6 8:D6 14:Bb5', '0:C6 8:Bb5 14:-',
    ],
  }),
  // Harbour Sunset
  harbour: tune({
    tonic: 60, bpm: 103,
    chords: [[3, 5], [0, 0], [4, 4], [4, 4], [3, 5], [0, 0], [4, 4], [0, 0]],
    bars: [
      '0:C5 6:C5 8:A5 10:G5 12:F5 14:E5', '0:C5 6:C5 8:G5 10:F5 12:E5 14:D5', '0:D5 4:D5 8:D5 10:E5 12:F5 14:G5', '0:C6 2:B5 4:A5 6:G5 8:A5 10:B5 12:A5 14:G5',
      '0:C5 6:C5 8:A5 10:G5 12:F5 14:E5', '0:C5 6:C5 8:G5 10:F5 12:E5 14:D5', '0:D5 4:G5 6:A5 8:B5 12:C6 14:A5', '0:G5 4:E5 8:C5 14:-',
    ],
  }),
};

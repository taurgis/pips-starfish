/** The notes of this game's pieces: small enough, and every note has one built near it. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createBank, INSTRUMENT_OF, isHard } from 'pips-engine/audio/music/bank.js';
import { THEMES } from '../../src/audio/music/themes.js';
import { composeBar } from 'pips-engine/audio/music/composer.js';

const MB = 1e6;

const stubContext = () => ({
  createBuffer(channels, length, sampleRate) {
    const data = new Float32Array(length);
    return { length, sampleRate, getChannelData: () => data };
  },
});

test('the notes of every theme take less than 6 MB, and changing theme drops what is not needed', () => {
  const bank = createBank(stubContext());
  for (const theme of Object.values(THEMES)) {
    bank.use(theme);
    assert.ok(bank.pending, theme.id);
    bank.buildAll();
    assert.ok(bank.bytes() > MB && bank.bytes() < 6 * MB, `${theme.id}: ${(bank.bytes() / MB).toFixed(2)} MB`);
    const alone = createBank(stubContext());
    alone.use(theme);
    alone.buildAll();
    assert.equal(bank.bytes(), alone.bytes(), `${theme.id} keeps only its own notes`);
  }
});

test('every note the composer writes has a built note at most two semitones away', () => {
  for (const theme of Object.values(THEMES)) {
    const bank = createBank(stubContext());
    bank.use(theme);
    bank.buildAll();
    for (const seed of [1, 2, 3]) {
      for (let bar = 0; bar < 160; bar++) {
        for (const event of composeBar(theme, seed, bar).byStep.flat()) {
          // The run at the end of a phrase keeps the live marimba where the theme has no other.
          if (event.layer === 'fill') continue;
          const instrument = INSTRUMENT_OF[event.voice];
          for (const midi of event.tones ?? [event.midi || 60]) {
            const note = bank.get(instrument, midi, isHard(instrument, event.layer));
            assert.ok(note, `${theme.id} ${event.layer} ${midi}`);
            assert.ok(Math.abs(12 * Math.log2(note.rate)) <= 2.001, `${theme.id} ${event.layer} ${midi}: ${note.rate}`);
          }
        }
      }
    }
  }
});

/** The eight pieces: calm, in key and different from each other. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { THEMES, themeForScene } from '../../src/audio/music/themes.js';
import { composeBar, harmonyTonic, stepsPerBar, LAYERS } from 'pips-engine/audio/music/composer.js';
import { SCALES } from 'pips-engine/audio/music/theory.js';
import { MusicEngine } from 'pips-engine/audio/music/engine.js';
import { stepSecondsFor } from 'pips-engine/audio/music/sequencer.js';
import { busGains } from 'pips-engine/audio/mixer.js';
import { DEFAULT_VOLUMES } from '../../src/shared/settings.js';
import { root } from '../helpers/files.mjs';
import { FakeContext } from 'pips-engine/testing/fake-audio.js';

const ids = Object.keys(THEMES);
const pc = (n) => ((n % 12) + 12) % 12;
const BAR = 16; // steps in a bar of four
const notesOf = (theme, seed, bars) => Array.from({ length: bars }, (_, i) => composeBar(theme, seed, i));

test('a start theme and seven places, each with its own tune, key and tempo', () => {
  assert.deepEqual(ids, ['menu', 'reef', 'wreck', 'kelp', 'grotto', 'deep', 'ice', 'harbour']);
  assert.equal(new Set(ids.map((id) => `${THEMES[id].tonic}-${THEMES[id].bpm}`)).size, 8);
  assert.ok(ids.every((id) => THEMES[id].song));
});

test('the start screen and every place have a theme of their own', () => {
  const places = ['reef', 'wreck', 'kelp', 'grotto', 'deep', 'ice', 'harbour'];
  assert.deepEqual(['menu', ...places].map(themeForScene), ['menu', ...places]);
  assert.equal(themeForScene('nowhere'), 'menu');
  assert.equal(themeForScene('toString'), 'menu');
});

test('every theme is calm and holds the pentatonic notes of the effects', () => {
  for (const theme of Object.values(THEMES)) {
    assert.ok(theme.bpm >= 76 && theme.bpm <= 104, `${theme.id}: ${theme.bpm}`);
    assert.ok(Object.isFrozen(theme));
    const scale = SCALES[theme.harmony];
    assert.ok(SCALES.pentatonic.every((s) => scale.includes(s)), theme.id);
    assert.deepEqual(Object.keys(theme.layers).sort(), [...LAYERS].sort());
  }
});

test('notes stay in key, in range and on the bar, and the same seed gives the same music', () => {
  for (const theme of Object.values(THEMES)) {
    const base = harmonyTonic(theme);
    const inKey = new Set(SCALES[theme.harmony].map((s) => pc(base + s)));
    const bars = notesOf(theme, 11, 24);
    for (const event of bars.flatMap((bar) => bar.byStep.flat())) {
      assert.ok(LAYERS.includes(event.layer));
      assert.ok(event.step >= 0 && event.step < stepsPerBar(theme));
      assert.ok(event.vel > 0 && event.vel <= 1);
      if (event.voice === 'brush' || event.voice === 'wood') continue; // no pitch
      for (const midi of event.tones ?? (event.midi ? [event.midi] : [])) {
        // The bass goes low, with overtones a phone can play, and the bells high.
        assert.ok(inKey.has(pc(midi)) && midi >= 33 && midi <= 96, `${theme.id} ${event.layer}: ${midi}`);
      }
    }
    assert.equal(JSON.stringify(notesOf(theme, 11, 8)), JSON.stringify(notesOf(theme, 11, 8)));
    assert.notEqual(JSON.stringify(notesOf(theme, 11, 8)), JSON.stringify(notesOf(theme, 12, 8)));
  }
});

test('the engine plays every theme quietly: two bars stay far below full scale', () => {
  for (const id of ids) {
    const ctx = new FakeContext({ sampleRate: 11025 });
    const music = ctx.createGain();
    const engine = new MusicEngine(ctx, { music }, { themes: THEMES, seed: 4 });
    engine.setTheme(id);
    const step = stepSecondsFor(THEMES[id].bpm);
    for (let i = 0; i < 2 * BAR; i++) engine.onStep(i, 0.1 + i * step);
    const { peak } = ctx.measure(music);
    assert.ok(peak > 0.05 && peak < 0.9, `${id}: ${peak.toFixed(2)}`);
    assert.ok(peak * busGains(DEFAULT_VOLUMES).music * busGains(DEFAULT_VOLUMES).master < 0.3, id);
  }
});

test('the sound uses no Math.random() and no recordings', () => {
  for (const dir of ['src/audio', 'src/audio/music']) {
    for (const name of readdirSync(join(root, dir)).filter((file) => file.endsWith('.js'))) {
      const source = readFileSync(join(root, dir, name), 'utf8');
      assert.ok(!/Math\.random|\bfetch\s*\(|decodeAudioData|new Audio\b|\.(mp3|ogg|wav|m4a)\b/.test(source), name);
    }
  }
});

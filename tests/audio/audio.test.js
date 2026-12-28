/** `createAudio()` in this game: its scenes, its kinds of pieces and the sea that moves one way at a time. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAudio } from '../../src/audio/index.js';
import { fakeWindow } from 'pips-engine/testing/fake-audio.js';

function setup(options) {
  const win = fakeWindow(options);
  const doc = { hidden: false };
  const audio = createAudio({ window: win, document: doc, seed: 1 });
  const sounding = () => win.contexts[0]?.state === 'running' && win.intervals.size === 1;
  const sources = () => win.contexts[0]?.nodes.filter((node) => node.kind === 'osc' || node.kind === 'noise').length ?? 0;
  return { win, doc, audio, sounding, sources };
}

test('the first tap starts the music once, with the theme of the scene', () => {
  const { win, audio, sounding, sources } = setup();
  audio.scene('deep');
  audio.unlock();
  audio.unlock();
  assert.equal(win.contexts.length, 1);
  assert.ok(sounding());
  assert.ok(sources() > 0, 'the first notes are scheduled');
});

test('effects play; the same one twice at once plays once, wood and iron both', () => {
  const { audio, sources } = setup();
  audio.unlock();
  const added = (name, detail) => {
    const before = sources();
    audio.sfx(name, detail);
    return sources() - before;
  };
  assert.ok(added('lift') > 0);
  assert.equal(added('lift'), 0);
  assert.ok(added('knock', { kind: 'wood' }) > 0);
  assert.ok(added('knock', { kind: 'iron' }) > 0);
  assert.equal(added('knock', { kind: 'iron' }), 0);
  assert.equal(added('nope'), 0);
  assert.equal(added('toString'), 0);
});

test('a new wash of water cuts off the last one, and so does a step back', () => {
  const { win, audio } = setup();
  audio.setVolumes({ music: 0 });
  audio.unlock();
  const ctx = win.contexts[0];
  const made = () => ctx.nodes.filter((node) => node.kind === 'gain');
  const washOf = (name) => {
    const before = made().length;
    audio.sfx(name);
    return made()[before];
  };
  const faded = (gain) => gain.gain.events.some((event) => event.type === 'target' && event.value === 0);
  const ebb = washOf('ebb');
  assert.ok(!faded(ebb));
  const flood = washOf('flood');
  assert.ok(faded(ebb) && !faded(flood));
  const again = washOf('ebb');
  assert.ok(faded(flood), 'ebb, flood and ebb in one moment are three moves');
  assert.ok(!faded(again));
  audio.sfx('undo');
  assert.ok(faded(again));
});

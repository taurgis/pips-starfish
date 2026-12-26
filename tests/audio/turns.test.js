/** Taking turns: Pip waits for the effect that tells something. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAudio } from '../../src/audio/index.js';
import { planLength } from 'pips-engine/audio/effects.js';
import { effectPlan } from '../../src/audio/effects.js';
import { THEMES } from '../../src/audio/music/themes.js';
import { mulberry32 } from 'pips-engine/audio/music/theory.js';
import { fakeWindow } from './fake-audio.js';

const LINE = 'Daar ligt iets voor.';

/** Music at 0, so that every new source is an effect or Pip. */
function setup() {
  const win = fakeWindow();
  const audio = createAudio({ window: win, document: { hidden: false }, seed: 1 });
  audio.setVolumes({ music: 0 });
  audio.unlock();
  const ctx = win.contexts[0];
  const sources = () => ctx.nodes.filter((node) => node.kind === 'osc' || node.kind === 'noise');
  /** The sources that `action` adds. */
  const added = (action) => {
    const before = sources().length;
    action();
    return sources().slice(before);
  };
  /** Move the audio clock on and let the timers that wait run. */
  const at = (time) => added(() => {
    ctx.currentTime = time;
    win.runTimeouts();
  });
  return { win, audio, ctx, added, at };
}

const lengthOf = (name) => planLength(effectPlan(name, THEMES.menu, mulberry32(1)));
const start = (nodes) => Math.min(...nodes.map((node) => node.startTime));

for (const effect of ['ebb', 'flood', 'solved', 'pool', 'treasure', 'wake']) {
  test(`Pip never talks over ${effect}, whichever comes first in the code`, () => {
    for (const lineFirst of [true, false]) {
      const { audio, added, at } = setup();
      const say = () => audio.pipSay(LINE, 'oops');
      let heard = [];
      const tell = () => { heard = added(() => audio.sfx(effect)); };
      if (lineFirst) say();
      tell();
      if (!lineFirst) say();
      const over = start(heard) + lengthOf(effect);
      assert.ok(over < 2.5, `${effect} is short enough to be waited for: ${over}`);
      assert.equal(at(0.06).length, 0, 'the effect is still going');
      assert.equal(at(over - 0.1).length, 0, 'and still going');
      const chirps = at(over + 0.05);
      assert.ok(chirps.length > 0, 'Pip is heard');
      assert.ok(chirps.every((node) => node.startTime >= over));
    }
  });
}

test('the win waits until the last piece has been heard leaving', () => {
  const { audio, added } = setup();
  const up = added(() => audio.sfx('up', { kind: 'wood' }));
  const solved = added(() => audio.sfx('solved'));
  assert.ok(start(solved) - start(up) >= 0.3);
});

test('a sound that does not tell anything does not hold Pip up', () => {
  const { audio, at } = setup();
  audio.sfx('knock', { kind: 'iron' });
  audio.pipSay(LINE);
  assert.ok(at(0.06).length > 0);
});

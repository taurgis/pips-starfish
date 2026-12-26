/** The tunes as they are played: they breathe, and they swell towards the V. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { THEMES } from '../../src/audio/music/themes.js';
import { express, tensionAt } from 'pips-engine/audio/music/express.js';

const SONGS = Object.values(THEMES).filter((theme) => theme.song);
const flat = { song: THEMES.menu.song, from: 0, rootOf: () => 60 };

test('a line breathes before a leap and between two equal notes, and never by much', () => {
  const [step, leap, same, last] = express([[0, 60, 8], [8, 62, 8], [16, 71, 8], [24, 71, 8]], flat).map((how) => how.hold);
  assert.ok(step > leap && leap >= same && last > same, `${step} ${leap} ${same} ${last}`);
  for (const theme of SONGS) {
    for (const { gain, hold } of express(theme.song.tune, { song: theme.song, from: 0, rootOf: () => 60 })) {
      assert.ok(gain >= 0.7 && gain <= 1.42 && hold >= 0.5 && hold < 1, theme.id);
    }
  }
});

test('the harmony swells towards the V and comes to rest at home', () => {
  for (const { id, song } of SONGS) {
    assert.equal(tensionAt(song, 7 * song.beats * 4 + 8), 0, id);
    assert.ok(tensionAt(song, 3 * song.beats * 4 + 8) > 0, `${id}: the question stays open`);
  }
});

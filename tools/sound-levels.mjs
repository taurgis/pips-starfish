/**
 * How loud the game sounds, measured on its own mix in Chromium by pips-engine's meter
 * (`pips-engine/sound/levels.mjs`), with this game's themes, effects and targets.
 *
 * Run: node tools/sound-levels.mjs   (ends with status 1 when a target is missed)
 *
 * - Loudness is K-weighted as in ITU-R BS.1770, in LUFS; 10 lower sounds about
 *   half as loud. The bed is the gated loudness of 24 s of music over 4 seeds,
 *   the punch is the loudest 0.1 s of an effect or a line of Pip.
 * - "Small" is the punch after a steep cut below 500 Hz, a rough stand-in for a
 *   phone speaker. Every effect has to get through it.
 * - Effects are pitched in the key of the place, so each is also measured in
 *   every theme. Wood, iron and a float are measured apart.
 * - What an effect has to measure stands with the sound itself (`target` in
 *   `src/audio/sounds/` and `src/audio/ideas/`).
 * - Figures say what is loud. Whether it sounds good, only an ear can tell.
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { soundLevels } from 'pips-engine/sound/levels.mjs';
import { THEMES } from '../src/audio/music/themes.js';
import { SOUNDS } from '../src/audio/effects.js';

/** A sound that is another one by its detail is measured in every form. */
const FORMS = { kind: ['wood', 'iron', 'float'] };

const missed = await soundLevels({
  root: join(dirname(fileURLToPath(import.meta.url)), '..'),
  themes: Object.keys(THEMES),
  effects: Object.entries(SOUNDS).flatMap(([name, sound]) => (FORMS[sound.by] ?? [null]).map((form) => ({
    name: form ? `${name} ${form}` : name,
    target: sound.target,
    options: { effect: name, detail: form ? { [sound.by]: form } : {} },
  }))),
  lines: [
    { name: 'pip line', text: 'Tik een zeester aan, dan een gat.', mood: 'talk', target: -29 },
    { name: 'pip cheer', text: 'De octopus is vrij!', mood: 'cheer', target: -23 },
    { name: 'pip oops', text: 'Zo lukt het niet meer. Eén stap terug!', mood: 'oops', target: -29 },
  ],
  widths: [20, 9],
  // The theme an effect is played in when a take does not name one.
  first: 'reef',
});
process.exitCode = missed ? 1 : 0;

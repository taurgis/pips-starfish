/** @file The anemone in the level tools. */
import { studyOf } from '../graph.js';
import { circle } from '../svg.js';

/** @typedef {import('../../../src/contracts.js').Level} Level */

const without = ({ anemones: _, ...level }) => level;

/** @type {import('./index.js').ToolIdea} */
export const anemone = {
  name: 'anemone',
  fields: ['anemones'],
  uses: (level) => !!level.anemones?.length,
  without,
  /** Round a starfish half of the time, so that the ebb has someone to hold. She needs the moon. */
  put(level, R) {
    if (level.place === 'deep') return null;
    const free = level.holes.map((_, h) => h).filter((h) => !level.stars.includes(h));
    const from = R() < 0.5 ? level.stars : free;
    return { ...level, moon: true, anemones: [from[Math.floor(R() * from.length)]] };
  },
  faults(level) {
    const holes = level.anemones ?? [];
    const out = [];
    if (holes.some((h) => !(Number.isInteger(h) && h >= 0 && h < level.holes.length)) || new Set(holes).size !== holes.length) {
      out.push('`anemones` names holes, each another one');
    }
    if (holes.length && !level.moon) out.push('an anemone needs the moon: without it she never closes, or never opens');
    return out;
  },
  draw: (level, state) => (level.anemones ?? []).map((h) => {
    const at = level.holes[h];
    if (!at) return '';
    const shut = state.sea === 'ebb';
    return circle(at[0], at[1], 0.42, `fill="${shut ? '#c14fb0' : 'none'}" fill-opacity="0.6" stroke="#c14fb0" stroke-width="0.14" stroke-dasharray="0.1 0.12"`);
  }).join(''),
  /** A dead end that she causes: without her there would be a way. */
  causes(level) {
    const bare = studyOf(without(level));
    return (state) => (state.sea === 'ebb' && bare.plan(state) ? 'anemone' : null);
  },
};

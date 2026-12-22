/** @file The sleeper in the level tools. */
import { studyOf } from '../graph.js';

const without = ({ asleep: _, ...level }) => level;

/** @type {import('./index.js').ToolIdea} */
export const sleeper = {
  name: 'sleeper',
  fields: ['asleep'],
  uses: (level) => !!level.asleep?.length,
  without,
  put: (level, R) => ({ ...level, asleep: [Math.floor(R() * level.stars.length)] }),
  faults: (level) => (level.asleep?.some((i) => !(i >= 0 && i < level.stars.length))
    ? ['`asleep` counts places in `stars`'] : []),
  /** A dead end that she causes: with her awake there would be a way. */
  causes(level) {
    const awake = studyOf(without(level));
    return (state) => (state.asleep.length && awake.plan({ ...state, asleep: [] }) ? 'asleep' : null);
  },
};

/**
 * @file The sleeper: a starfish that cannot be moved until a swinging piece comes to rest against
 * her. She stays awake.
 */

/** @type {import('../../contracts.js').RuleIdea} */
export const sleeper = {
  name: 'sleeper',
  uses: (level) => !!level.asleep?.length,
  holds: (_level, state, hole) => state.asleep.includes(hole),
  after(_level, turn) {
    const { asleep } = turn.state;
    const woken = asleep.filter((hole) => turn.swings.some((swing) => swing.hits === hole));
    if (!woken.length) return turn;
    const state = { ...turn.state, asleep: asleep.filter((hole) => !woken.includes(hole)) };
    return { ...turn, state, woken: [...turn.woken, ...woken] };
  },
};

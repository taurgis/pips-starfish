/**
 * @file What Pip says about the anemone (docs/onboarding.md section 5). He also
 * says who has the starfish: when the sea goes out over one, and at a tap on her.
 */

/** @type {import('./index.js').CoachIdea} */
export const anemone = {
  name: 'anemone',
  uses: (level) => !!level.anemones?.length,
  messages: {
    nl: {
      say: 'Zij gaat open bij vloed.',
      win: 'De anemoon doet mee.',
      holds: 'De anemoon houdt haar vast.',
    },
    en: {
      say: 'She opens when the water comes.',
      win: 'The anemone joins in.',
      holds: 'The anemone is holding her.',
    },
  },
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
  turned: (turn, level) => ('moon' in turn.move && turn.state.sea === 'ebb'
    && level.anemones.some((hole) => turn.state.stars.includes(hole)) ? { key: 'holds' } : null),
  refused: (why) => (why === 'held' ? { key: 'holds' } : null),
};

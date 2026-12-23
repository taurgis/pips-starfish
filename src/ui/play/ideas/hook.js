/** @file What Pip says about hooks and wheels (docs/onboarding.md section 5). */

/** Whether every odd piece of the level is a wheel: then he does not speak of a hook. */
const wheelOnly = (/** @type {import('../../../contracts.js').Level} */ level) => level.pieces
  .every((piece) => !piece.body || piece.body.line.length === 1);

/** @type {import('./index.js').CoachIdea} */
export const hook = {
  name: 'hook',
  uses: (level) => level.pieces.some((piece) => piece.body),
  messages: {
    nl: {
      say: 'Zo’n haak zwaait anders!',
      sayWheel: 'Een stuurwiel draait anders!',
      win: 'Raar ding, die haak.',
      winWheel: 'Mooi gedraaid, dat stuurwiel.',
    },
    en: {
      say: 'A hook swings differently!',
      sayWheel: 'A wheel turns differently!',
      win: 'Funny thing, that hook.',
      winWheel: 'Nicely turned, that wheel.',
    },
  },
  say: (level) => ({ key: wheelOnly(level) ? 'sayWheel' : 'say' }),
  win: (level) => ({ key: wheelOnly(level) ? 'winWheel' : 'win' }),
};

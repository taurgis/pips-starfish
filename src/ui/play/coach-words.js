/**
 * @file Which words Pip uses (docs/onboarding.md sections 2 to 5). The coach
 * (`coach.js`) decides when.
 */

import { registerMessages } from '../../i18n/index.js';
import messages from './coach-messages.js';

registerMessages('coach', messages);

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Turn} Turn */
/** @typedef {import('../../contracts.js').Help} Help */
/** @typedef {import('./ideas/index.js').CoachIdea} CoachIdea */
/** @typedef {{ key: string, vars?: Record<string, string|number> }} Words */

/** @param {readonly CoachIdea[]} ideas */
export function createWords(ideas) {
  for (const idea of ideas) registerMessages(`pip-${idea.name}`, idea.messages);

  /** @returns {Words|null} */
  const own = (/** @type {CoachIdea} */ idea, /** @type {import('./ideas/index.js').IdeaLine|null|undefined} */ line) => (
    line ? { ...line, key: `pip-${idea.name}.${line.key}` } : null);

  const uses = (/** @type {Level} */ level) => ideas.filter((idea) => idea.uses(level));

  /** The first answer of the ideas of this level, or null. */
  function fromIdeas(/** @type {Level} */ level, /** @type {(idea: CoachIdea) => any} */ ask) {
    for (const idea of uses(level)) {
      const line = ask(idea);
      if (line) return { idea: idea.name, counts: Boolean(idea.aside), words: /** @type {Words} */ (own(idea, line)) };
    }
    return null;
  }

  return {
    /**
     * What the save counts help for: the level's lesson, else the newest idea on
     * its board, else the moon, else what lies in front of a hole.
     */
    ideaOf(/** @type {Level} */ level) {
      if (level.lesson?.idea) return level.lesson.idea;
      const mine = uses(level).filter((idea) => !idea.aside);
      if (mine.length) return mine[mine.length - 1].name;
      return level.moon ? 'moon' : 'cover';
    },

    /** The line at the start or on the card: the level's own, else that of the idea it brings. */
    lesson(/** @type {Level} */ level, /** @type {'say'|'win'} */ moment) {
      const key = level.lesson?.[moment];
      if (key) return { key };
      const idea = ideas.find((one) => one.name === level.lesson?.idea);
      return idea ? own(idea, idea[moment]?.(level)) : null;
    },

    /** What a move did that is worth a word, with the idea that it teaches. */
    remark(/** @type {Level} */ level, /** @type {Turn} */ turn) {
      const special = fromIdeas(level, (idea) => idea.turned?.(turn, level));
      if (special) return special;
      const gone = turn.freed.find(({ to }) => to === 'up' || to === 'down');
      if (gone) {
        const name = turn.state.sea === 'ebb' ? 'sand' : gone.to;
        return { idea: 'kinds', words: { key: `coach.while.${name}` } };
      }
      if ('moon' in turn.move) return { idea: 'moon', words: { key: `coach.while.${turn.state.sea}` } };
      return null;
    },

    refused(/** @type {Level} */ level, /** @type {'covered'|'asleep'|'held'} */ why,
      /** @type {{ star: number }|{ piece: number }|null} */ what = null) {
      return fromIdeas(level, (idea) => idea.refused?.(why, level, what))?.words ?? { key: `coach.refused.${why}` };
    },

    /** @param {Level} level @param {string|null|undefined} because the idea with its own words */
    stuck(level, because) {
      const idea = ideas.find((one) => one.name === because);
      return (idea && own(idea, idea.hopeless?.(level))) ?? { key: 'coach.stuck' };
    },

    /** The words with a step of help. */
    help(/** @type {Level} */ level, /** @type {Help} */ help) {
      const special = fromIdeas(level, (idea) => idea.help?.(help, level));
      if (special) return special.words;
      if (!('step' in help) || help.step === 3) return { key: 'coach.help.move' };
      if (help.step === 1) return { key: 'coach.help.piece' };
      const { move } = help;
      if ('moon' in move) return { key: 'coach.help.moon' };
      return { key: 'pop' in move ? 'coach.help.bubble' : 'coach.help.star' };
    },
  };
}

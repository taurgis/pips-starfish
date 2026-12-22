/**
 * @file Stand-in until package ON: what Pip says and when he points. The play
 * screen knows the coach only by the calls below, so ON can replace this file
 * without touching `index.js`.
 *
 * `line` is what stands in his bubble, a message key with its mood, or null.
 * `pulse` is the button that wants to be seen: 'undo', 'moon', 'help' or null.
 */

/**
 * @typedef {{ key: string, vars?: Record<string, string|number>, mood?: import('../../contracts.js').PipMood }} CoachLine
 */

/** @param {import('../../contracts.js').PlayCallbacks} callbacks */
export function createCoach(callbacks) {
  /** @type {CoachLine|null} */
  let line = null;
  /** @type {string|null} */
  let pulse = null;

  const say = (key, mood) => { line = { key, mood }; };
  const quiet = () => {
    line = null;
    pulse = null;
  };

  return {
    get line() { return line; },
    get pulse() { return pulse; },
    /** @param {import('../../contracts.js').Level} level @param {{ resumed: boolean, isNew: boolean }} _visit */
    start(level, _visit) {
      quiet();
      if (level.lesson?.say) say(level.lesson.say, 'talk');
    },
    /** @param {Parameters<import('../../contracts.js').PlayUi['sync']>[0]} _state */
    sync(_state) {},
    turned(_turn, _seenBefore) {
      quiet();
    },
    /** @param {'covered'|'asleep'|'held'|'full'} why */
    refused(why) {
      say(`play.refused.${why}`, 'oops');
      if (why === 'full') pulse = 'moon';
    },
    hopeless(on, _because) {
      if (!on) {
        if (pulse === 'undo') quiet();
        return;
      }
      say('play.hopeless', 'oops');
      pulse = 'undo';
    },
    freeing(_animal) {
      quiet();
    },
    /** What the card holds beside its usual words. @returns {{ title?: string }} */
    solved(_result) {
      quiet();
      return {};
    },
    askPip() {
      const help = callbacks.onHelp();
      if (!help) return;
      if ('back' in help) say('play.hopeless', 'oops');
      else say(`play.helpStep.${help.step}`, 'point');
      pulse = 'back' in help ? 'undo' : null;
    },
    say,
    sayAfter: say,
    hold(_held) {},
    /** @returns {boolean} the line or the pulse has changed */
    update(_dt) {
      return false;
    },
    stop: quiet,
  };
}

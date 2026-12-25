/**
 * @file Pip's coach: what he says and when he helps (docs/onboarding.md sections
 * 3 and 4). The play screen only shows it. The words are in `coach-words.js`.
 *
 * Help is counted per idea, not per level. Below `KNOWN` unaided successes an
 * idea is fresh: Pip says what happens and help comes soon. A known one is left
 * alone. A child that wanders or waits gets a step of help; the third step, the
 * move itself, only ever comes with a tap on Pip.
 */

import { KNOWN, newVisit, QUIET, wentRound } from './coach-visit.js';
import { createWords } from './coach-words.js';
import { IDEAS } from './ideas/index.js';

/** Seconds a remark stays, and a line that asks for something. */
const PASSING = 3.5;
const STAYING = 7;
/** A tap that hits nothing takes the hand away: it comes back after this. */
const HAND_AGAIN = 1.5;
/** Seconds after a step back before the game is looked at as it now lies. */
const RECHECK = 2.5;
/** What the save keeps for "the hand has pointed at Step back once". */
const BACK_SHOWN = 'stepback';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').PipMood} PipMood */
/** @typedef {{ key: string, vars?: Record<string, string|number>, mood?: PipMood }} CoachLine */

/**
 * @param {import('../../contracts.js').PlayCallbacks} callbacks
 * @param {{ ideas?: readonly import('./ideas/index.js').CoachIdea[] }} [parts] a test passes its own ideas
 */
export function createCoach(callbacks, { ideas = IDEAS } = {}) {
  const words = createWords(ideas);
  /** @type {Map<number, ReturnType<typeof newVisit>>} */
  const visits = new Map();
  /** @type {Level|null} */
  let level = null;
  let visit = newVisit();
  let idea = 'cover';
  let isNew = false;

  /** @type {CoachLine|null} */
  let line = null;
  /** What the line is for, so that it can be taken back. @type {'say'|'pick'|'stuck'|'other'} */
  let about = 'other';
  let left = 0;
  /** @type {CoachLine|null} */
  let after = null;
  /** @type {'undo'|'moon'|'help'|null} */
  let pulse = null;
  /** @type {'undo'|null} */
  let point = null;

  let lifted = false;
  let open = 1;
  let synced = false;
  let held = false;
  let freeing = false;
  let solved = false;
  /** Seconds without a touch, and how many things Pip has done about it. */
  let quiet = 0;
  let stage = 0;
  /** @type {number|null} */
  let recheck = null;
  let handTime = 0;

  const known = (name = idea) => callbacks.known(name) || 0;
  const isFresh = (name = idea) => known(name) < KNOWN;

  /** @param {{ key: string, vars?: Record<string, string|number> }} next */
  function show(next, /** @type {PipMood} */ mood = 'talk', seconds = PASSING, /** @type {typeof about} */ what = 'other') {
    line = { ...next, mood };
    about = what;
    left = seconds;
  }

  function hush() {
    line = null;
    about = 'other';
  }

  const touched = () => { quiet = 0; stage = 0; };

  /* The hand of level 1. */

  /** Where the hand taps: the starfish of the first move, then where she goes. */
  function handTarget() {
    if (!level?.lesson?.hand || !isNew || visit.moved || held || freeing || solved) return null;
    const [first] = level.plan;
    if (!first || !('to' in first)) return null;
    return lifted ? { hole: first.to } : { star: first.from };
  }

  function hand() {
    handTime = 0;
    if (level?.lesson?.hand) callbacks.onHand(handTarget());
  }

  const startLine = () => (isNew && level ? words.lesson(level, 'say') : null);

  function sayStart() {
    const say = startLine();
    if (say) show(say, 'talk', STAYING, 'say');
    return Boolean(say);
  }

  const noHole = () => open === 0 && Boolean(level?.moon) && isFresh('moon') && !visit.lost;

  function sayNoHole() {
    show({ key: 'coach.noHole' }, 'point', STAYING);
    pulse = 'moon';
  }

  function sayStuck(/** @type {string|null} */ because = null) {
    show(words.stuck(level, because), 'oops', STAYING, 'stuck');
    pulse = 'undo';
    after = null;
  }

  /**
   * Ask the game for help until it has come as far as `target`, and say what it
   * shows. Never further: a third step would make the move for the child.
   * @param {1|2|3} target how far it may come
   * @param {boolean} [once] a tap on Pip: the next step, whatever it is
   */
  function give(target, once = false) {
    /** @type {import('../../contracts.js').Help|null} */
    let help = null;
    while (once ? !help : visit.step < target) {
      help = callbacks.onHelp();
      if (!help) return;
      if ('back' in help) {
        sayStuck();
        return;
      }
      visit.helped = true;
      // The third step is a move: help starts over, and its picture is Pip's.
      if (help.step === 3) {
        visit.step = 0;
        visit.pips = true;
        break;
      }
      visit.step = help.step;
    }
    if (!help || 'back' in help) return;
    show(words.help(level, help), 'point', STAYING);
    pulse = help.step === 2 && 'moon' in help.move ? 'moon' : null;
  }

  // The child goes round: one step of help by itself, then another, then Pip's sign.
  function wander() {
    if (!visit.lowered) {
      visit.lowered = true;
      callbacks.onKnown(idea, Math.max(0, known() - 1));
    }
    if (visit.auto >= 2) {
      pulse = 'help';
      return;
    }
    visit.auto += 1;
    give(/** @type {1|2} */ (visit.auto));
  }

  /** Nobody touches the screen. @returns {boolean} there is something new to show */
  function silence() {
    const fresh = isFresh();
    const waits = fresh ? QUIET.fresh : QUIET.known;
    // Words are said twice at most; help comes in as many steps as there are waits.
    const repeat = !visit.moved || visit.lost || noHole();
    const most = repeat && fresh ? 2 : waits.length;
    if (stage >= most || quiet < waits[stage]) return false;
    stage += 1;
    if (visit.lost) sayStuck();
    else if (noHole()) sayNoHole();
    else if (!visit.moved) return !level.lesson?.hand && sayStart();
    else if (stage === 3) pulse = 'help';
    else give(/** @type {1|2} */ (stage));
    return true;
  }

  return {
    get line() { return line; },
    get pulse() { return pulse; },
    /** The button that a hand points at. */
    get point() { return point; },

    /** @param {Level} next @param {{ resumed: boolean, isNew: boolean, canHelp?: boolean }} info */
    start(next, info) {
      level = next;
      isNew = info.isNew;
      idea = words.ideaOf(next);
      visit = (info.resumed && visits.get(next.id)) || newVisit();
      visits.set(next.id, visit);
      hush();
      after = null;
      pulse = null;
      point = null;
      lifted = false;
      open = 1;
      synced = false;
      held = false;
      freeing = false;
      solved = false;
      recheck = null;
      touched();
      sayStart();
      hand();
    },

    /** @param {Parameters<import('../../contracts.js').PlayUi['sync']>[0]} state */
    sync(state) {
      if (!level) return;
      // Nothing up before and nothing now: the position itself has changed (a step back, the moon).
      const moved = synced && !lifted && !state.lifted;
      synced = true;
      lifted = state.lifted;
      open = state.open;
      solved = false;
      touched();
      if (moved) {
        visit.step = 0;
        after = null;
        if (pulse !== 'undo') pulse = null;
        if (about !== 'stuck') hush();
        recheck = RECHECK;
      }
      if (level.lesson?.hand && isNew && !visit.moved) {
        if (lifted) show({ key: 'coach.pick' }, 'point', STAYING, 'pick');
        else if (about === 'pick' && !sayStart()) hush();
        hand();
      }
    },

    /** The picture of a move has come to rest. */
    turned(turn, seenBefore) {
      if (!level) return;
      touched();
      recheck = null;
      visit.moved = true;
      visit.step = 0;
      const pips = visit.pips;
      visit.pips = false;
      after = null;
      // What Pip says about his own move stays.
      if (!pips) hush();
      if (pulse !== 'undo') pulse = null;
      hand();
      if (turn.won) {
        hush();
        return;
      }
      const goingRound = !pips && !visit.lost && wentRound(visit, turn, seenBefore);
      if (noHole()) {
        sayNoHole();
        return;
      }
      if (!visit.lost && !pips) {
        const remark = words.remark(level, turn);
        if (remark && isFresh(remark.idea)) {
          show(remark.words);
          if ('counts' in remark && remark.counts) callbacks.onKnown(remark.idea, known(remark.idea) + 1);
        }
      }
      if (goingRound) wander();
    },

    /** @param {'covered'|'asleep'|'held'|'full'} why @param {{ star: number }|{ piece: number }|null} [what] */
    refused(why, what = null) {
      if (!level) return;
      touched();
      after = null;
      // While it cannot be won, that is what counts.
      if (visit.lost) return;
      if (why === 'full') {
        if (level.moon) {
          pulse = 'moon';
          if (isFresh('moon')) show({ key: 'coach.noHole' }, 'point', STAYING);
        } else if (isFresh('cover')) show({ key: 'coach.full' }, 'oops');
        return;
      }
      if (why === 'covered' && !isFresh('cover')) return;
      show(words.refused(level, why, what), 'oops');
    },

    /** @param {boolean} on @param {string|null} [because] */
    hopeless(on, because) {
      if (!level) return;
      if (on) {
        if (!visit.lost) visit.losses += 1;
        visit.lost = true;
        sayStuck(because);
        if (!known(BACK_SHOWN)) {
          point = 'undo';
          callbacks.onKnown(BACK_SHOWN, 1);
        }
        return;
      }
      visit.lost = false;
      point = null;
      if (pulse === 'undo') pulse = null;
      if (about === 'stuck') hush();
    },

    /** The animal gets out, or with null it is out. @param {string|null} animal */
    freeing(animal) {
      freeing = animal !== null;
      hush();
      after = null;
      pulse = null;
      point = null;
      if (!animal) return;
      // Always, and for as long as it takes.
      show({ key: `coach.free.${animal}` }, 'cheer', Infinity);
      hand();
    },

    /** What the card holds beside its usual words. @returns {{ title?: string, line?: CoachLine }} */
    solved(result) {
      hush();
      after = null;
      pulse = null;
      point = null;
      if (!level) return {};
      solved = true;
      visits.delete(level.id);
      if (!visit.counted && !visit.helped && visit.losses <= 1) {
        visit.counted = true;
        callbacks.onKnown(idea, Math.min(9, known() + 1));
      }
      const win = result.isNew ? words.lesson(level, 'win') : null;
      return win ? { line: { ...win, mood: 'cheer' } } : {};
    },

    askPip() {
      if (!level) return;
      touched();
      after = null;
      give(3, true);
    },

    /** @param {string} key @param {PipMood} [mood] */
    say(key, mood) {
      show({ key }, mood);
    },
    /** A line for when nothing else has to be said. @param {string} key @param {PipMood} [mood] */
    sayAfter(key, mood = 'talk') {
      after = { key, mood };
    },
    /** A level arrives: the line waits, and so does the hand. @param {boolean} on */
    hold(on) {
      held = on;
      touched();
      hand();
    },

    /** @returns {boolean} the line or the pulse has changed */
    update(dt) {
      if (!level) return false;
      let changed = false;
      if (line && !held) {
        left -= dt;
        if (left <= 0) {
          hush();
          changed = true;
        }
      }
      if (!line && after) {
        show(after, after.mood, STAYING);
        after = null;
        changed = true;
      }
      if (held || freeing || solved) return changed;
      if (handTarget()) {
        handTime += dt;
        if (handTime >= HAND_AGAIN) hand();
      }
      if (recheck !== null) {
        recheck -= dt;
        if (recheck <= 0) {
          recheck = null;
          if (noHole()) {
            sayNoHole();
            changed = true;
          }
        }
      }
      quiet += dt;
      return silence() || changed;
    },

    stop() {
      level = null;
      hush();
      after = null;
      pulse = null;
      point = null;
    },
  };
}

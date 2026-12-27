/**
 * @file The game screen: it connects the session (what happens), the board (the
 * picture), the play buttons and the sound. The rules are always ahead of the
 * picture, so a finger is answered at once: what still moves stands still in its
 * place first (docs/architecture.md section 2). A broken animation or sound never
 * ends a level.
 */

import { isOpen, levelAt, nextLevel, otherLevel, PARTS } from '../shared/campaign.js';
import { readInsets } from '../ui/base/layout.js';
import { createPlayUi } from '../ui/play/index.js';
import { nearerThanPip, stopsOf, tapReach } from './aim.js';
import { guard, waited } from './guard.js';
import { createHopeless } from './hopeless.js';
import { createKept } from './kept-level.js';
import { createPlaceAhead } from './place-ahead.js';
import { createTouch } from './touch.js';

/** For this long after the last move a tap does not end the animal's way out: a child who is still
 *  tapping would miss it, and the card with it. In seconds. */
const KEEP_S = 0.8;

/** The room the buttons take, and what a card asks for on top of that. */
function widest(insets, covers) {
  const side = (name) => Math.max(insets[name], covers?.[name] ?? 0);
  return { top: side('top'), right: side('right'), bottom: side('bottom'), left: side('left') };
}

/**
 * @param {Object} deps
 * @param {HTMLElement} deps.root
 * @param {import('../contracts.js').Board} deps.board
 * @param {import('../contracts.js').Audio} deps.audio
 * @param {import('../contracts.js').Reader} deps.reader
 * @param {readonly import('../contracts.js').Level[]} deps.levels
 * @param {(name: import('../contracts.js').PlaceName) => import('../contracts.js').Place} deps.placeFor
 * @param {(levelId: number, moments: string[]) => { isNew: boolean, earned: import('../contracts.js').Earned|null }} deps.onSolved
 * @param {() => number[]} deps.solved
 * @param {() => import('../contracts.js').Rest} deps.restNow counts a solved level
 * @param {(granted: () => void) => void} deps.onMoreTime
 * @param {() => boolean} deps.leftHanded
 * @param {() => void} deps.onSoundOn the child asked for sound in Pip's bubble
 * @param {(idea: string) => number} deps.known
 * @param {(idea: string, times: number) => void} deps.onKnown
 * @param {() => void} deps.onHome
 * @param {() => void} deps.onMap
 * @param {() => void} [deps.releaseFingers]
 * @param {import('../contracts.js').PlayCallbacks['showPart']} [deps.showPart] the picture at the end of a part
 * @param {typeof createPlayUi} [deps.createUi] a test passes its own, so that it needs no page
 * @param {typeof readInsets} [deps.insets] likewise
 * @param {Parameters<typeof createPlaceAhead>[0]['run']} [deps.prepareAhead] likewise
 * @param {Parameters<typeof createKept>[0]} [deps.halfway] the half-played level in the save
 */
export function createGame({
  root, board, audio, reader, levels, placeFor, onSolved, solved, restNow, onMoreTime, leftHanded, onSoundOn,
  known, onKnown, onHome, onMap, showPart, releaseFingers = () => {}, createUi = createPlayUi, insets = readInsets, prepareAhead,
  halfway = { get: () => null, set() {} },
}) {
  /** @type {import('../contracts.js').Level|null} */
  let level = null;
  /** The level on the screen: its session, what counts for a treasure, and the positions it has had.
   *  @type {import('./kept-level.js').Play | null} */
  let play = null;
  /** Levels that were left half way go on where they were, the last one also after a reload. */
  const kept = createKept(halfway);
  let done = false;
  /** A turn whose picture is still running. */
  let turning = null;
  /** The animal is getting out, and for how long now. */
  let freeing = false;
  let freeFor = 0;
  /** Counts up at every change of level, so that what was on its way knows that it is over. */
  let run = 0;

  const sound = (name, detail) => guard(() => audio.sfx(name, detail));
  /** What the board reports while it moves is heard at that moment. */
  const cue = (name, detail) => sound(name === 'out' ? `animal-${detail?.sound ?? 'step'}` : name, detail);
  const ahead = createPlaceAhead({ board, levels, placeFor, run: prepareAhead });
  const touch = createTouch({
    board,
    session: () => play.session,
    play: (move) => turn(move),
    changed: sync,
    lifting: () => sound('lift'),
    moon: () => moon(),
    atHome(x, y, hole) {
      const at = board.screenOf({ hole });
      return Math.hypot(at.x - x, at.y - y) <= tapReach(board, level, hole);
    },
    refused(why, what) {
      if (what) guard(() => board.refuse(what));
      sound(why === 'asleep' ? 'snore' : 'no');
      if (why !== 'shut') ui.refused(why, what); // a shut hole needs no words: the sound, and what sits there
    },
  });

  const ui = createUi(root, {
    onUndo: undo,
    onRestart: () => back((session) => session.again(), (visit) => visit.again()),
    onMoon: moon,
    onHelp: help,
    onHand: (at) => guard(() => board.hand(at)),
    skip,
    boardTap,
    showPart,
    onNext: () => start(nextLevel(solved(), levels.length)),
    onOther: () => start(otherLevel(solved(), levels.length) ?? nextLevel(solved(), levels.length)),
    onAgain: () => start(level.id),
    onHome: () => onHome(),
    onMap: () => onMap(),
    onMoreTime,
    known,
    onKnown,
    onReadAloud: (text) => reader.speak(text),
    canReadAloud: () => reader.canSpeak(),
    readingSilenced: () => reader.silenced(),
    onSoundOn,
    leftHanded,
    locate: (what) => board.screenOf(what),
    onPipSay(text, mood) {
      guard(() => audio.pipSay(text, mood));
      guard(() => board.pipMood(mood));
    },
  });

  const hopeless = createHopeless({ sag: (pieces) => guard(() => board.sag?.(pieces)), sound, ui });

  function sync() {
    if (!play) return;
    const { session } = play;
    ui.sync({
      canUndo: session.canUndo,
      moon: level.moon ? session.state.sea : null,
      open: session.open.length,
      lifted: touch.lifted !== null,
    });
  }

  /** Put everything that moves where it belongs, and say what the turn brought. */
  function settle() {
    if (!turning) return;
    guard(() => board.finish());
    landed(turning);
  }

  /** The picture of a turn has come to rest. */
  function landed(mine) {
    if (turning !== mine) return;
    turning = null;
    ui.turned(mine.turn, mine.seenBefore);
    if (play.session.solved) finish();
  }

  /** @param {import('../contracts.js').Move} move */
  function turn(move) {
    const { session, visit, seen } = play;
    const next = session.play(move);
    if (!next) return;
    touch.reset();
    visit.turned(next);
    const key = JSON.stringify(next.state);
    const mine = { turn: next, seenBefore: seen.has(key) };
    seen.add(key);
    turning = mine;
    kept.note(play);
    guard(() => board.help(null));
    guard(() => board.hand(null));
    sync();
    waited(() => board.play(next, cue)).then(() => landed(mine));
  }

  /** A button or a key may act on the level: it is open, unsolved and at rest. */
  function ready() {
    settle();
    return Boolean(play) && !done;
  }

  function moon() {
    if (!ready() || !level.moon) return;
    touch.putBack();
    turn({ moon: true });
  }

  /**
   * Step back and Again: the board goes to the other position without a story.
   * @param {(session: import('../contracts.js').Session) => boolean} change
   * @param {(visit: import('./kept-level.js').Play['visit']) => void} note
   */
  function back(change, note) {
    if (!ready()) return;
    touch.putBack();
    if (!change(play.session)) return;
    note(play.visit);
    kept.note(play);
    guard(() => board.help(null));
    // Before the board moves the sea back: this sound cuts the wash of the tide off.
    sound('undo');
    guard(() => board.show(play.session.state));
    sync();
  }

  function undo() {
    back((session) => session.undo(), (visit) => visit.back());
  }

  function help() {
    if (!ready()) return null;
    touch.putBack();
    const given = play.session.help();
    if ('step' in given) {
      play.visit.helped(given.step);
      kept.note(play);
    }
    if ('step' in given && given.step === 3) turn(given.move);
    else guard(() => board.help(given));
    return given;
  }

  /** @returns {boolean} the tap was for the animal's way out: it ended it, or came too soon for that */
  function skip() {
    if (!freeing) return false;
    if (freeFor < KEEP_S) return true;
    freeing = false;
    guard(() => board.skip());
    return true;
  }

  /**
   * A finger that came down on Pip's button but nearer to something on the board was meant for that:
   * a browser rounds a finger to a button that is near.
   * @returns {boolean}
   */
  function boardTap(x, y) {
    if (!play || done || !nearerThanPip(board, x, y)) return false;
    api.down(x, y);
    api.up(x, y, false);
    return true;
  }

  /** Forget what is on its way: the picture and the finger. */
  function cancel() {
    run += 1;
    turning = null;
    freeing = false;
    releaseFingers();
    touch.reset();
    guard(() => board.drop());
    guard(() => board.skip());
    guard(() => board.help(null));
    guard(() => board.hand(null));
    reader.stop();
  }

  /** What Next will open once this level is solved. */
  const comingUp = () => nextLevel([...solved(), level.id], levels.length);

  /** What the sea map can open: the first level of every part that is open. */
  const onTheMap = () => PARTS.map((_, part) => levelAt(part + 1, 1)).filter((id) => isOpen(id, solved()));

  function fit() {
    guard(() => board.setInsets(widest(insets(), ui.covers())));
    ui.pipAt(board.screenOf('pip'));
  }

  function start(levelId) {
    // A turn that wins is never lost.
    settle();
    cancel();
    if (play) kept.leave(play, done);
    level = levels.find((candidate) => candidate.id === levelId) ?? levels[0];
    const isNew = !solved().includes(level.id);
    const opened = kept.open(level, !isNew);
    play = opened.play;
    done = false;
    hopeless.reset();
    guard(() => board.setInsets(insets()));
    board.load(level, play.session.state, placeFor(level.place));
    guard(() => audio.scene(level.place));
    ui.start(level, opened.resumed, isNew);
    ui.pipAt(board.screenOf('pip'));
    sync();
    enter();
  }

  /** The animal and Pip arrive. */
  async function enter() {
    const mine = run;
    ui.hold(true);
    await waited(() => board.arrive());
    if (mine !== run) return;
    ui.hold(false);
    guard(() => ahead.ready(level, comingUp()));
  }

  async function finish() {
    done = true;
    const count = solved().length;
    const { isNew, earned } = onSolved(level.id, play.visit.moments());
    // Only now that the solving is stored.
    kept.done(level.id);
    const rest = restNow();
    const mine = run;
    freeing = true;
    freeFor = 0;
    ui.freeing(level.animal);
    await waited(() => board.free(cue));
    if (mine !== run) return;
    freeing = false;
    ui.freeing(null);
    sound('solved');
    guard(() => board.party());
    ui.solved({
      isNew,
      earned,
      rest,
      last: count >= levels.length - 1 && solved().length >= levels.length,
      other: otherLevel(solved(), levels.length),
    });
    fit();
    guard(() => ahead.ready(level, comingUp()));
    if (!earned) return;
    if ('feat' in earned) {
      sound('treasure');
      return;
    }
    // A finished part ends calmly.
    await waited(() => board.rest());
    if (mine === run) sound('pool');
  }

  const api = {
    start,
    /** For the warm-up behind the start screen: whatever the sea map can open, after `here`.
     * @param {import('../contracts.js').PlaceName} here */
    mapAhead: (here) => ahead.places(here, onTheMap()),
    /** A finger on the board. A tap on a turn that still moves counts all the same.
     * @returns {boolean} the finger took something */
    down(x, y) {
      if (skip() || !ready()) return false;
      guard(() => board.hand(null));
      return touch.down(x, y);
    },
    move(x, y) {
      if (play && !done) touch.move(x, y);
    },
    up(x, y, moved) {
      if (play && !done) touch.up(x, y, moved);
    },
    cancelFinger() {
      if (play && !done) touch.cancel();
    },
    moon,
    undo,
    close() {
      settle();
      cancel();
      if (play) kept.leave(play, done);
      // The sea map may lie behind this: a child can pick another place there.
      if (level) guard(() => ahead.map(level.place, onTheMap()));
      play = null;
      level = null;
      ui.close();
    },
    /** Progress was reset or restored: no level goes on where it was. */
    forget() {
      kept.clear();
      play = null;
    },
    /** For the keyboard's ring. */
    stops: () => (play && !done ? stopsOf(board, play.session, touch.lifted !== null) : []),
    /** Today's time is used up while a level is open: it is finished all the same. */
    timeUp() {
      if (play && !done) ui.pipSaysAfter('play.lastOne', 'tired');
    },
    update(dt) {
      if (freeing) freeFor += dt;
      if (play && !done) {
        const { stuck } = play;
        hopeless.think(play, Boolean(turning));
        // It counts for a treasure, so a reload must not count it again.
        if (play.stuck !== stuck) kept.note(play);
      }
      ui.update(dt);
    },
    /** A level is open and not yet solved: the time that counts as play. */
    get running() { return Boolean(play) && !done; },
    /** Something still moves. */
    get busy() { return Boolean(turning) || freeing; },
    /** For the buttons over the board: the level being played, and the hole of the starfish that is up. */
    get open() { return play && !done ? { session: play.session, lifted: touch.lifted } : null; },
    get levelId() { return level?.id ?? null; },
    relayout() {
      if (level) fit();
    },
  };
  return api;
}

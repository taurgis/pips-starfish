/**
 * @file The game screen: it connects the session (what happens), the board (the
 * picture), the play buttons and the sound. The rules are always ahead of the
 * picture. A finger that comes while a turn still moves waits while the rest of it
 * goes by quicker (answer.js); in calm motion the picture is cut to where the state
 * says (docs/architecture.md section 2). A broken animation or sound never ends a
 * level.
 */

import { isOpen, levelAt, nextLevel, otherLevel, PARTS } from '../shared/campaign.js';
import { readInsets } from '../ui/base/layout.js';
import { createPlayUi } from '../ui/play/index.js';
import { nearerThanPip, stopsOf, tapReach } from './aim.js';
import { createAnswer } from './answer.js';
import { createEnding } from './ending.js';
import { guard, waited } from 'pips-engine/app/guard.js';
import { createHopeless } from './hopeless.js';
import { createKept } from './kept-level.js';
import { createPlaceAhead } from 'pips-engine/app/place-ahead.js';
import { createTouch } from './touch.js';

/** While the rest of a turn hurries by, only what it brought is heard. */
const BROUGHT = new Set(['wake', 'up', 'down', 'pop', 'out']);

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
 * @param {Parameters<typeof createAnswer>[0]['marks']} [deps.marks] the ring and the tick of a touch
 * @param {(swap: () => void) => unknown} [deps.pass] goes over to another level with no hard cut
 */
export function createGame({
  root, board, audio, reader, levels, placeFor, onSolved, solved, restNow, onMoreTime, leftHanded, onSoundOn,
  known, onKnown, onHome, onMap, showPart, releaseFingers = () => {}, createUi = createPlayUi, insets = readInsets, prepareAhead,
  halfway = { get: () => null, set() {} }, marks = { ring() {}, tick() {} }, pass = (swap) => swap(),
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
  /** The level was not solved before: what it shows for the first time keeps its own pace. */
  let first = false;
  /** Counts up at every change of level, so that what was on its way knows that it is over. */
  let run = 0;

  const sound = (name, detail) => guard(() => audio.sfx(name, detail));
  /** What the board reports while it moves is heard at that moment. */
  const cue = (name, detail) => {
    if (board.hurrying === true && !BROUGHT.has(name)) return;
    sound(name === 'out' ? `animal-${detail?.sound ?? 'step'}` : name, detail);
  };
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

  const ending = createEnding({ board, ui: () => ui, sound });
  const isPlaying = () => Boolean(play) && !done;
  const answer = createAnswer({
    board,
    touch,
    marks,
    shown: () => Boolean(play),
    open: isPlaying,
    moving: () => Boolean(turning),
    fresh: () => first && level.role === 'show' && turning?.seenBefore === false,
    skip: (quiet) => ending.skip(quiet),
    cut: settle,
  });

  const ui = createUi(root, {
    onUndo: undo,
    onRestart: again,
    onMoon: moon,
    onHelp: help,
    onHand: (at) => guard(() => board.hand(at)),
    skip: () => ending.skip(),
    boardTap,
    showPart,
    onNext: () => pass(() => start(nextLevel(solved(), levels.length))),
    onOther: () => pass(() => start(otherLevel(solved(), levels.length) ?? nextLevel(solved(), levels.length))),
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

  /** As `settle`, and so is everything that waited for it: a move that was asked for is never lost. */
  function flush() {
    do settle();
    while (isPlaying() && answer.next());
  }

  /** The picture of a turn has come to rest. @returns {boolean} it had not yet */
  function landed(mine) {
    if (turning !== mine) return false;
    turning = null;
    ui.turned(mine.turn, mine.seenBefore);
    if (play.session.solved) finish();
    return true;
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
    waited(() => board.play(next, cue)).then(() => { if (landed(mine)) answer.drain(); });
  }

  /** A button or a key may act on the level: it is open, unsolved and at rest. */
  function ready() {
    settle();
    return Boolean(play) && !done;
  }

  function moon() {
    if (answer.waits()) return answer.later(moon);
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
    if (answer.waits()) return answer.later(undo);
    back((session) => session.undo(), (visit) => visit.back());
  }

  function again() {
    if (answer.waits()) return answer.later(again);
    back((session) => session.again(), (visit) => visit.again());
  }

  function help() {
    flush();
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
    ending.cancel();
    answer.clear();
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
    flush();
    cancel();
    if (play) kept.leave(play, done);
    level = levels.find((candidate) => candidate.id === levelId) ?? levels[0];
    const isNew = !solved().includes(level.id);
    first = isNew;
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

  function finish() {
    done = true;
    answer.clear();
    const count = solved().length;
    const { isNew, earned } = onSolved(level.id, play.visit.moments());
    // Only now that the solving is stored.
    kept.done(level.id);
    const rest = restNow();
    ending.start(level.animal, {
      isNew,
      earned,
      rest,
      last: count >= levels.length - 1 && solved().length >= levels.length,
      other: otherLevel(solved(), levels.length),
    }, cue, () => {
      fit();
      guard(() => ahead.ready(level, comingUp()));
    });
  }

  const api = {
    start,
    /** For the warm-up behind the start screen: whatever the sea map can open, after `here`.
     * @param {import('../contracts.js').PlaceName} here */
    mapAhead: (here) => ahead.places(here, onTheMap()),
    /** A finger on the board (answer.js). `down` returns true when it took something. */
    down: answer.down,
    move: answer.move,
    up: answer.up,
    cancelFinger: answer.cancel,
    /** A press is waiting elsewhere (the named buttons): what moves may go by quicker. */
    hurry: answer.hurry,
    moon,
    undo,
    close() {
      flush();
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
      ending.update(dt);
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
    get busy() { return Boolean(turning) || ending.busy; },
    /** For the buttons over the board: the level being played, and the hole of the starfish that is up. */
    get open() { return play && !done ? { session: play.session, lifted: touch.lifted } : null; },
    get levelId() { return level?.id ?? null; },
    relayout() {
      if (level) fit();
    },
  };
  return api;
}

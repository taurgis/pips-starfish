/**
 * @file The board (contracts.js, `Board`). It only connects its parts: each frame the picture of the
 * state is painted, what moves is laid over it, and the figures are set from it
 * (docs/architecture.md, "The board"). The rules are ahead of the picture, so ending a movement early
 * is only dropping what lies over it.
 */

import { Group } from 'three';
import { createGuard } from 'pips-engine/world/guard.js';
import { createWaiting } from 'pips-engine/world/waiting.js';
import { HELLO_S } from '../animals/hello.js';
import { createFingers } from './fingers.js';
import { createFinale } from './finale.js';
import { createFit } from './fit.js';
import { createFrame } from './frame.js';
import { createGlide, ARRIVE_S } from './glide.js';
import { createHelp } from './help.js';
import { createLeaving } from './leaving.js';
import { createModels } from './models.js';
import { createPartyShow } from './party.js';
import { rehearseSteps } from './rehearse.js';
import { createPicture, freeHanging, middleOf, seaHeight } from './picture.js';
import { createTargets } from './targets.js';
import { createTeach } from './teach.js';
import { createTurning } from './turning.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').State} State */
/** @typedef {import('../../contracts.js').Turn} Turn */
/** @typedef {import('../../contracts.js').Target} Target */
/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */
/** @typedef {(cue: import('../../contracts.js').Cue, detail?: import('../../contracts.js').CueDetail) => void} OnCue */

/** Seconds the end of a finished part takes. */
const REST_S = 1.2;

/**
 * @param {import('../../contracts.js').Engine} engine
 */
export function createBoard(engine) {
  const root = new Group();
  engine.scene.add(root);

  /** @type {import('./frame.js').Now} */
  const now = {
    level: null, shown: null, turning: null, rise: null, hanging: [], calmed: 0, calm: false, clock: 0, flash: null,
  };
  let stirring = 0;
  let resting = 0;
  /** What is heard of the turn that plays. @type {OnCue} */
  let heard = () => {};
  const turned = createWaiting();
  const arrived = createWaiting();
  const rested = createWaiting();

  const guard = createGuard();
  const { safely } = guard;
  /** @type {OnCue} */
  const cue = (name, detail) => { safely('sound', () => heard(name, detail)); };

  const fit = createFit(engine);
  const models = createModels(engine, root, guard);
  const { cast, friend, host, effects, props } = models;

  const picture = createPicture();
  const fingers = createFingers();
  const help = createHelp();
  const teach = createTeach();
  const festive = createPartyShow(root, engine);
  const glide = createGlide();
  const leaving = createLeaving({ cue, effect: (what, x, y) => safely('effects', () => effects.burst(what, x, y)) });
  const targets = createTargets({ level: () => now.level, state: () => now.shown, fit, fingers, picture });
  const compose = createFrame(now, {
    picture, guard, glide, fingers, leaving, props, help, teach, targets, fit, friend, host, cast, sea: () => models.sea,
  });

  const finale = createFinale(now, { friend, host, stars: cast.stars, picture, festive, safely, still });

  function stir(seconds = 0.5) {
    stirring = Math.max(stirring, seconds);
  }

  function endTurn() {
    finale.rush.stop();
    const ended = now.turning;
    if (ended) {
      now.turning = null;
      safely('turning', () => ended.finish());
      cast.stars.settle();
    }
    turned.done();
  }

  /** What hangs free in the state that is shown now; the water takes it up again after a while. */
  function still() {
    if (!now.level || !now.shown) return;
    now.hanging = freeHanging(now.level, now.shown);
    now.calmed = 0;
  }

  /** Forget everything that lies over the picture. */
  function clear() {
    endTurn();
    arrived.done();
    rested.done();
    glide.stop();
    fingers.clear();
    leaving.clear();
    effects.clear();
    festive.clear();
    help.show(null);
    teach.hand(null);
    now.rise = null;
    now.flash = null;
  }

  /* ---------------------------------------------------------------- loading */

  /** @param {Level} level @param {State} state @param {import('../../contracts.js').Place} place */
  function load(level, state, place) {
    clear();
    guard.reset();
    now.level = level;
    now.shown = state;
    fingers.load(level);
    teach.load(level);
    models.load(level, place, now.calm);
    models.sea.set(seaHeight(state.sea));
    fit.snap();
    still();
    compose();
    cast.stars.settle();
    engine.compile?.(); // also what shows later, or a program is made in mid-play
    stir(0.3);
  }

  /** Another position, without a story. @param {State} state */
  function show(state) {
    if (!now.level) return;
    endTurn();
    arrived.done();
    glide.from(picture, now.calm, fit.top + 0.25);
    fingers.clear();
    leaving.clear();
    help.show(null);
    teach.hand(null);
    now.rise = null;
    now.flash = null;
    now.shown = state;
    still();
    compose();
    stir(0.3);
  }

  /* ---------------------------------------------------------------- a turn */

  /** @param {Turn} turn @param {OnCue} [onCue] */
  function play(turn, onCue = () => {}) {
    const { level, calm } = now;
    if (!level) return Promise.resolve();
    endTurn();
    arrived.done();
    glide.stop();
    heard = onCue;
    help.show(null);
    now.flash = null;
    let from = null;
    if ('to' in turn.move) from = fingers.take(turn.before.stars.indexOf(turn.move.from));
    else fingers.drop();
    now.shown = turn.state;
    still();
    safely('turning', () => {
      now.turning = createTurning({
        level, turn, calm, from, cue,
        top: fit.top,
        depart: (piece, to) => leaving.start(level, piece, /** @type {any} */ (turn.before.pieces[piece]), to,
          { water: turn.state.sea === 'flood', calm, top: fit.top }),
        bump: (star) => cast.stars.bump(star),
        burst: (piece) => {
          const [x, y] = picture.bubbles[piece] ?? middleOf(level, piece, /** @type {any} */ (turn.before.pieces[piece]));
          safely('effects', () => effects.burst('pop', x, y));
        },
      });
    });
    const turning = now.turning;
    safely('teach', () => teach.turn(turn));
    if (!turning) return Promise.resolve();
    const line = turning.timeline;
    props.turn(turn, { lands: turning.lands, still: turning.still, knock: turning.knock, calm, at: line.at, span: line.span, cue });
    // What is due at once happens now, and the first picture is the one before the move.
    safely('turning', () => turning.update(0));
    compose();
    return turned.wait();
  }

  /** Everything where the state says, at once. */
  function finish() {
    arrived.done();
    glide.stop();
    endTurn();
    compose();
    stir(0.1);
  }

  /* ---------------------------------------------------------------- fingers */

  /** @param {number} hole @param {number[]} open */
  function lift(hole, open) {
    if (!now.level) return;
    const star = now.shown.stars.indexOf(hole);
    if (star < 0) return;
    fingers.lift(star, hole, open);
    now.calmed = 0;
    compose();
    stir(0.3);
  }

  /** @param {number} x @param {number} y */
  function carry(x, y) {
    if (!now.level) return null;
    const over = fingers.carry(...fit.toBoard(x, y));
    stir(0.3);
    return over;
  }

  /** @param {{ star: number } | { piece: number }} what */
  function refuse(what) {
    if (!now.level) return;
    const answered = props.refuse(what);
    if ('star' in what) {
      if (!answered) cast.stars.wiggle(now.shown.stars.indexOf(what.star));
    } else {
      fingers.shake(what.piece);
      // Without the shake, a ring shows what lies in the way.
      const pose = now.shown.pieces[what.piece];
      if (now.calm && pose) now.flash = middleOf(now.level, what.piece, pose);
    }
    stir(0.9);
  }

  /* ---------------------------------------------------------------- the end of a level */

  /** @param {OnCue} [onCue] */
  function free(onCue = () => {}) {
    if (!now.level) return Promise.resolve();
    endTurn();
    heard = onCue;
    fingers.clear();
    help.show(null);
    teach.hand(null);
    const dry = now.shown.sea === 'ebb';
    if (dry) {
      finale.comeBack(fit.top);
      cue('flood');
    }
    stir(0.5);
    return safely('friend', () => friend.free(cue, { calm: now.calm, dry })) ?? Promise.resolve();
  }

  function party() {
    finale.party();
    stir(2);
  }

  function arrive() {
    arrived.done();
    safely('host', () => host.mood(null));
    stir(ARRIVE_S);
    if (now.calm || !now.level) return Promise.resolve();
    glide.arrive();
    compose();
    return arrived.wait();
  }

  function rest() {
    safely('host', () => host.mood('wave'));
    resting = now.calm ? 0.3 : REST_S;
    stir(resting);
    return rested.wait();
  }

  /* ---------------------------------------------------------------- every frame */

  /** @param {number} dt */
  function update(dt) {
    const { calm } = now;
    const step = finale.rush.step(dt);
    safely('party', () => festive.update(dt));
    fit.check();
    fit.update(dt);
    now.clock += dt;
    stirring = Math.max(0, stirring - dt);
    fingers.update(dt, calm);
    glide.update(dt);
    leaving.update(dt);
    if (now.turning) {
      safely('turning', () => now.turning.update(step));
      if (guard.broken('turning') || now.turning.done) endTurn();
    } else now.calmed = Math.min(1, now.calmed + dt / 1.5);
    finale.update(step);
    if (arrived.open && !glide.busy) arrived.done();
    if (rested.open) {
      resting -= dt;
      if (resting <= 0) rested.done();
    }
    if (stirring <= 0) now.flash = null;
    compose();
    props.update(picture, now.shown, dt, calm);
    cast.update(dt);
    safely('friend', () => friend.update(step, now.clock, calm));
    if (!now.turning && !friend.moving) finale.rush.stop();
    safely('host', () => host.update(dt));
    safely('effects', () => {
      if (!calm) models.breathe(dt, now.shown);
      effects.update(dt);
    });
    safely('teach', () => { if (teach.update(dt, calm)) stir(0.1); });
    models.update(dt, calm);
  }

  const board = {
    load,
    show,
    play,
    finish,
    lift,
    carry,
    drop() { fingers.drop(); stir(0.3); },
    refuse,
    at: targets.at,
    /** @param {import('../../contracts.js').Help|null} next */
    help(next) {
      help.show(next);
      stir(0.3);
    },
    /** @param {Target|null} target */
    hand(target) {
      safely('teach', () => teach.hand(target));
      stir(0.3);
    },
    /** @param {number[]} pieces */
    sag(pieces) { help.sag(pieces); stir(0.7); },
    greet() { safely('friend', friend.greet); stir(HELLO_S + 0.1); },
    free,
    skip() {
      finale.flooded();
      safely('friend', () => friend.skip());
      stir(0.3);
    },
    party,
    hurry: finale.hurry,
    get hurrying() { return finale.rush.on; },
    arrive,
    rest,
    /** @param {Target} what */
    screenOf: (what) => fit.toScreen(...targets.spot(what)),
    prepare: models.prepare,
    rehearse: (level, state, place) => rehearseSteps(engine, root, () => { load(level, state, place); models.keep(); }),
    ahead: models.ahead,
    /** @param {boolean} calm */
    setCalm(calm) {
      now.calm = calm;
      cast.setCalm(calm);
      host.setCalm(calm);
      effects.setCalm(calm);
      stir(0.2);
    },
    /** @param {boolean} on */
    setExtraClear(on) { engine.setExtraClear?.(on); models.setExtraClear(on); festive.setExtraClear(on); stir(0.3); },
    /** @param {QualityPreset} next */
    setQuality(next) {
      models.setQuality(next, now.calm);
      stir(0.3);
    },
    /** @param {import('../../contracts.js').Insets} insets */
    setInsets(insets) { festive.settle(); fit.setInsets(insets); stir(0.1); },
    /** @param {import('../../contracts.js').PipMood} mood */
    pipMood(mood) {
      safely('host', () => host.mood(mood));
      stir(1);
    },
    update,
    get lively() {
      return stirring > 0 || now.turning !== null || now.rise !== null || rested.open || glide.busy || fingers.busy
        || leaving.busy || effects.busy || festive.active || props.busy || friend.moving || host.busy || fit.moving || cast.marks.moving;
    },
    get calm() { return now.calm; },
    stir,
    dispose() {
      clear();
      festive.dispose();
      models.dispose();
      engine.scene.remove(root);
    },
    /** For tests: what is on the screen. */
    get picture() { return picture; },
  };
  return board;
}

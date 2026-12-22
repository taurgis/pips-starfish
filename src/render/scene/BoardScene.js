/**
 * @file Stand-in board until package B1: boxes and discs, moved in straight
 * lines. It keeps the calls of `Board` in contracts.js, so that the game around
 * it is already the real one.
 */

import { Group } from 'three';
import { createAnimal } from '../animals/index.js';
import { createPip } from '../pip/Pip.js';
import { freeScenery } from '../places/index.js';
import { createSea } from '../sea/index.js';
import { createFit } from './fit.js';
import { freeShapes, pieceShape, ringShape, starShape } from './shapes.js';
import { createTween } from './tween.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').State} State */
/** @typedef {import('../../contracts.js').Turn} Turn */
/** @typedef {import('../../contracts.js').Target} Target */

const TURN_S = 0.6;
const CALM_S = 0.25;
/** The waterline above everything, and below the sand. */
const HIGH = 5;
const LOW = -5;
const FLOOR = -4;
const PIP_AT = [-2.45, FLOOR, 0.8];
/** How near a finger has to be, in CSS pixels, and never less than half a step. */
const REACH = 30;
const AWAY = { up: [0, 9], down: [0, -9], left: [-8, 0], right: [8, 0] };

/** @param {import('../../contracts.js').Engine} engine @returns {import('../../contracts.js').Board} */
export function createBoard(engine) {
  const fit = createFit(engine);
  const root = new Group();
  const level3d = new Group();
  const tween = createTween();
  const sea = createSea(engine.preset);
  const pip = createPip({ preset: engine.preset });
  pip.group.position.set(PIP_AT[0], PIP_AT[1], PIP_AT[2]);
  pip.group.scale.setScalar(0.6);
  root.add(level3d, sea.object, pip.group);
  engine.scene.add(root);

  /** @type {Level|null} */
  let level = null;
  /** @type {State|null} */
  let state = null;
  /** @type {import('../../contracts.js').Place|null} */
  let place = null;
  let scenery = null;
  let stars = [];
  let pieces = [];
  let rings = [];
  let hand = null;
  /** @type {import('../../contracts.js').Animal|null} */
  let animal = null;
  let lifted = null;
  let calm = false;
  let stirring = 0;

  const holeAt = (hole) => level.holes[hole];
  const seaHeight = (sea_) => (sea_ === 'flood' ? HIGH : LOW);
  const background = (sea_) => engine.setBackground(sea_ === 'flood' ? place.sea.deep : place.sea.air);

  /** Everything where this state says it is. @param {State} next */
  function show(next) {
    tween.stop();
    state = next;
    lifted = null;
    next.stars.forEach((hole, i) => {
      const [x, y] = holeAt(hole);
      stars[i].position.set(x, y, 0.5);
      stars[i].scale.setScalar(1);
      stars[i].userData.sleep(next.asleep.includes(hole));
    });
    next.pieces.forEach((pose, i) => {
      pieces[i].visible = Boolean(pose);
      if (!pose) return;
      pieces[i].position.set(pose[1], pose[2], 0.08 * i);
      pieces[i].rotation.z = pose[0];
    });
    rings.forEach((ring) => { ring.visible = false; });
    hand.visible = false;
    sea.set(seaHeight(next.sea));
    background(next.sea);
    pip.wet(next.sea === 'flood' ? 1 : 0);
    stir(0.1);
  }

  function clear() {
    animal?.dispose();
    animal = null;
    freeShapes(level3d);
    level3d.clear();
  }

  function load(next, loaded, where) {
    tween.stop();
    clear();
    level = next;
    if (place?.name !== where.name) {
      if (scenery) {
        root.remove(scenery);
        freeScenery(scenery);
      }
      scenery = where.build(engine.preset);
      root.add(scenery);
    }
    place = where;
    sea.look(where);
    const [wx, wy] = next.window;
    animal = createAnimal(next.animal, { preset: engine.preset, at: [wx, wy, -0.1], floor: FLOOR });
    animal.pose('wait', 0, calm);
    stars = loaded.stars.map((_, i) => starShape(i));
    pieces = next.pieces.map(pieceShape);
    rings = next.holes.map(([x, y]) => {
      const ring = ringShape();
      ring.position.set(x, y, 0.45);
      return ring;
    });
    hand = ringShape();
    hand.position.z = 0.7;
    level3d.add(where.front(next, engine.preset), animal.object, ...pieces, ...stars, ...rings, hand);
    show(loaded);
  }

  /** @param {Turn} turn @param {(cue: import('../../contracts.js').Cue, detail?: import('../../contracts.js').CueDetail) => void} [onCue] */
  function play(turn, onCue = (_cue, _detail) => {}) {
    const { before, state: after, move } = turn;
    show(before);
    const kind = (i) => level.pieces[i].kind;
    if ('moon' in move) onCue(after.sea === 'ebb' ? 'ebb' : 'flood');
    else if ('pop' in move) onCue('pop', { piece: move.pop });
    else onCue('land', { hole: move.to });
    for (const { piece } of turn.swings) onCue('swing', { kind: kind(piece), piece });
    return tween.run(calm ? CALM_S : TURN_S, (k) => {
      after.stars.forEach((hole, i) => {
        const [fx, fy] = holeAt(before.stars[i]);
        const [x, y] = holeAt(hole);
        stars[i].position.set(fx + (x - fx) * k, fy + (y - fy) * k, 0.5);
      });
      for (const { piece, about, by } of turn.swings) {
        const [ax, ay] = holeAt(about);
        const [angle, x, y] = before.pieces[piece];
        const turned = by * k;
        const dx = x - ax;
        const dy = y - ay;
        pieces[piece].position.set(ax + dx * Math.cos(turned) - dy * Math.sin(turned), ay + dx * Math.sin(turned) + dy * Math.cos(turned), 0.08 * piece);
        pieces[piece].rotation.z = angle + turned;
      }
      for (const { piece, to } of turn.freed) {
        const [, x, y] = before.pieces[piece];
        pieces[piece].position.set(x + AWAY[to][0] * k * k, y + AWAY[to][1] * k * k, 1);
      }
      const from = seaHeight(before.sea);
      sea.set(from + (seaHeight(after.sea) - from) * k);
    }, () => {
      show(after);
      for (const { piece, hits } of turn.swings) if (hits !== null) onCue('knock', { kind: kind(piece), piece });
      for (const { piece, to } of turn.freed) {
        const fell = after.sea === 'ebb' && to === 'down' ? 'sand' : to === 'down' ? 'down' : 'up';
        onCue(fell, { kind: kind(piece), piece });
      }
      for (const hole of turn.woken) onCue('wake', { hole });
    });
  }

  /** @param {(cue: import('../../contracts.js').Cue, detail?: import('../../contracts.js').CueDetail) => void} [onCue] */
  function free(onCue = (_cue, _detail) => {}) {
    const wasOut = state.sea === 'ebb';
    if (wasOut) onCue('flood');
    const rise = wasOut ? 0.4 : 0;
    const long = calm ? 0.3 : animal.long + rise;
    const left = [...animal.sounds];
    return tween.run(long, (k) => {
      const t = k * long;
      if (wasOut) {
        sea.set(LOW + (HIGH - LOW) * Math.min(1, t / rise));
        background('flood');
      }
      animal.pose('out', Math.max(0, t - rise), calm);
      while (left.length && left[0][0] <= t - rise) onCue('out', { sound: left.shift()[1] });
    }, () => animal.pose('out', animal.long, calm));
  }

  /** @returns {[number, number]} where a target is, in the world */
  function placeOf(what) {
    if (what === 'pip') return [PIP_AT[0], PIP_AT[1] + 0.8];
    if ('star' in what) return holeAt(what.star);
    if ('hole' in what) return holeAt(what.hole);
    const pose = state.pieces[what.bubble];
    return [pose[1], pose[2]];
  }

  /** @returns {Target|null} the nearest thing within reach */
  function at(x, y) {
    if (!level) return null;
    const [bx, by] = fit.toBoard(x, y);
    /** @type {Target[]} */
    const targets = level.holes.map((_, hole) => (state.stars.includes(hole) ? { star: hole } : { hole }));
    state.air.forEach((air, piece) => { if (air && state.pieces[piece]) targets.push({ bubble: piece }); });
    targets.push('pip');
    let best = null;
    let near = Math.max(REACH / fit.scale, 0.5);
    for (const target of targets) {
      const [tx, ty] = placeOf(target);
      const off = Math.hypot(tx - bx, ty - by);
      if (off <= near) {
        near = off;
        best = target;
      }
    }
    return best;
  }

  function drop() {
    if (lifted === null) return;
    const i = state.stars.indexOf(lifted);
    const [x, y] = holeAt(lifted);
    stars[i]?.position.set(x, y, 0.5);
    stars[i]?.scale.setScalar(1);
    rings.forEach((ring) => { ring.visible = false; });
    lifted = null;
    stir(0.1);
  }

  function stir(seconds = 0.5) {
    stirring = Math.max(stirring, seconds);
  }

  return {
    load,
    show,
    play,
    finish: () => tween.finish(),
    lift(hole, open) {
      drop();
      lifted = hole;
      const star = stars[state.stars.indexOf(hole)];
      star.scale.setScalar(1.35);
      star.position.z = 0.9;
      rings.forEach((ring, i) => { ring.visible = open.includes(i); });
      stir(0.1);
    },
    carry(x, y) {
      if (lifted === null) return null;
      const [bx, by] = fit.toBoard(x, y);
      stars[state.stars.indexOf(lifted)].position.set(bx, by, 0.9);
      const target = at(x, y);
      stir(0.1);
      return target && target !== 'pip' && 'hole' in target && rings[target.hole].visible ? target.hole : null;
    },
    drop,
    refuse(what) {
      const shaken = 'star' in what ? stars[state.stars.indexOf(what.star)] : pieces[what.piece];
      if (!shaken || calm || tween.running) return;
      const from = shaken.position.x;
      tween.run(0.3, (k) => { shaken.position.x = from + Math.sin(k * Math.PI * 6) * 0.08; }, () => { shaken.position.x = from; });
    },
    at,
    help(help) {
      rings.forEach((ring) => { ring.visible = false; });
      pieces.forEach((piece) => piece.scale.setScalar(1));
      stir(0.1);
      if (!help || 'back' in help) return;
      if (help.step === 1) pieces[help.piece].scale.setScalar(1.08);
      else if (help.step === 2 && 'from' in help.move) rings[help.move.from].visible = true;
    },
    hand(target) {
      // The game clears the hand before the first level too.
      if (!hand) return;
      hand.visible = Boolean(target);
      if (target) {
        const [x, y] = placeOf(target);
        hand.position.set(x, y, 0.7);
      }
      stir(0.1);
    },
    free,
    skip: () => tween.finish(),
    party() {
      pip.setPose('cheer');
      stir(1.5);
    },
    arrive() {
      pip.setPose(null);
      stir(0.1);
      return Promise.resolve();
    },
    rest: () => Promise.resolve(),
    screenOf: (what) => fit.toScreen(...placeOf(what)),
    prepare: () => [],
    ahead: () => [],
    setCalm(next) {
      calm = next;
      pip.setCalm(next);
      stir(0.1);
    },
    setQuality(preset) {
      engine.setQuality(preset);
      stir(0.1);
    },
    setInsets(insets) {
      fit.setInsets(insets);
      stir(0.1);
    },
    pipMood(mood) {
      pip.setPose(mood);
      stir(1);
    },
    update(dt) {
      fit.check();
      tween.update(dt);
      stirring = Math.max(0, stirring - dt);
      pip.update(dt);
      sea.update(dt, calm);
    },
    get lively() { return tween.running || stirring > 0 || lifted !== null; },
    get calm() { return calm; },
    stir,
    dispose() {
      clear();
      pip.dispose();
      sea.dispose();
      engine.scene.remove(root);
    },
  };
}

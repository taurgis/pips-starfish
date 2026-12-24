/**
 * @file What swims past Pip on the start screen: now and then one animal or a
 * school of little fish, from either side, nearer or further away, with quiet
 * water in between. Pip notices it, follows it with eyes and head, and now and
 * then waves or hops.
 *
 * Each one is made during the quiet before it, one small step at a time, and
 * drawn once far off the canvas, so that nothing is built when it appears. It is
 * kept for the next time.
 *
 * Places here are places on the screen, in Pip's units: `u` to the right of him,
 * `v` up from the middle of the room he stands in. `z` only says what hides what.
 */

import { Box3, Color, Group, Vector3 } from 'three';
import { KINDS } from '../animals/index.js';
import { animalMaterial, createRigged, fixSkinNormals, shaping } from '../animals/rig.js';
import { FISH } from './fish.js';
import { TILT } from './layout.js';

/**
 * Who passes by. `size`: the longest side, in Pip's units. `speed`: units a
 * second. `beat`, `push`, `kick`: its speed swells with its stroke, which pushes
 * during the first `push` of every `beat` seconds, the more the higher `kick`.
 * `near`: small enough to pass in front, under Pip's feet. `react`: what Pip may do.
 * `only`, `not`: the places it is seen in, or is not.
 */
export const SWIMMERS = Object.freeze({
  'fish-gold': { size: 0.74, speed: 0.8, beat: 2.4, push: 0.5, kick: 0.6, near: true, react: 'hop' },
  'fish-blue': { size: 0.8, speed: 0.9, beat: 2.1, push: 0.5, kick: 0.55, near: true, react: 'hop' },
  'fish-coral': { size: 0.64, speed: 0.7, beat: 2.8, push: 0.5, kick: 0.7, near: true, react: 'hop' },
  school: { size: 1.6, speed: 0.75, beat: 3, push: 0.5, kick: 0.35, near: true, react: 'hop' },
  turtle: { size: 1.25, speed: 0.48, beat: 1.3, push: 0.4, kick: 0.75, react: 'wave' },
  ray: { size: 1.7, speed: 0.6, beat: 1.5, push: 0.5, kick: 0.2, react: 'wave' },
  octopus: { size: 1.45, speed: 0.65, beat: 0.9, push: 0.28, kick: 0.85, react: 'wave' },
  puffer: { size: 0.72, speed: 0.4, beat: 2, push: 0.5, kick: 0.25, near: true, react: 'hop' },
  seahorse: { size: 0.82, speed: 0.36, beat: 2.4, push: 0.5, kick: 0.5, react: 'wave' },
  jellyfish: { size: 0.95, speed: 0.34, beat: 1.7, push: 0.3, kick: 0.8, climb: 0.35, react: null },
  moray: { size: 1.9, speed: 0.65, react: 'wave', not: ['ice', 'harbour'] },
  dolphin: { size: 1.8, speed: 1.3, react: 'wave', not: ['grotto', 'deep', 'ice'] },
  seal: { size: 1.55, speed: 1.05, react: 'wave', only: ['ice', 'harbour'] },
  penguin: { size: 0.95, speed: 1.35, react: 'wave', only: ['ice'] },
});

/** Further away is smaller, slower, bluer and without an ink line. */
const DEPTHS = Object.freeze({
  far: { z: -4, size: 0.68, tint: 0.6, ink: false },
  mid: { z: -2.2, size: 0.9, tint: 0.25, ink: true },
  near: { z: 2.8, size: 1.05, tint: 0, ink: true },
});

/** The water of each place, which colours what is far off (`ui/home/home.css`). */
const WATER = Object.freeze({
  reef: '#2a81a2', wreck: '#5c5293', kelp: '#2d7353', grotto: '#2c4274',
  deep: '#132248', ice: '#5890b5', harbour: '#8a7470',
});

/** Seconds of quiet before the first, and the shortest and longest between two. */
const FIRST_S = 2.2;
const QUIET_S = Object.freeze([3, 9]);
/** Updates between two steps of making one. */
const EVERY = 3;
/** Far to the left of every screen: drawn, and not seen. */
const AWAY = -1e4;
/** Seconds before Pip notices what has come into view. */
const NOTICE_S = 0.5;
/** Further to a side than this he does not look after it. */
const WATCH = 3.6;

const cos = Math.cos(TILT);
const sin = Math.sin(TILT);
const kindOf = (name) => FISH[name] ?? KINDS[name];

/** How far it has come after `t` seconds: never backwards. */
export function travelled({ speed, beat = 1, push = 0.5, kick = 0 }, t) {
  const turn = (Math.PI * 2) / beat;
  const start = -Math.PI * push;
  return speed * (t + (kick * (Math.sin(t * turn + start) - Math.sin(start))) / turn);
}

/** Who can be seen in this place, without those that already sit beside Pip. */
export function swimmersIn(place, beside = []) {
  return Object.keys(SWIMMERS).filter((name) => {
    const { only, not } = /** @type {{ only?: string[], not?: string[] }} */ (SWIMMERS[name]);
    return !beside.includes(name) && (!only || only.includes(place)) && !not?.includes(place);
  });
}

/**
 * @param {import('three').Scene} scene
 * @param {{ random?: () => number }} [options]
 */
export function createTraffic(scene, { random = Math.random } = {}) {
  /** @type {{ left: number, right: number, top: number, bottom: number, high: number, look: number }|null} */
  let view = null;
  let place = 'reef';
  /** @type {string[]} */
  let beside = [];
  let preset = /** @type {'balanced'|'saver'} */ ('balanced');
  let calm = false;
  /** Seconds until the next one may come. */
  let wait = FIRST_S;
  let step = 0;
  /** @type {string[]} who has not had a turn yet */
  let bag = [];
  let last = '';
  /** @type {string|null} who comes next */
  let next = null;
  /** @type {(() => void)[]|null} what is left to make of it */
  let work = null;
  /** Everyone who has been made. */
  const made = new Map();
  /** The materials of the water, one for each place and depth. */
  const tints = new Map();
  /** @type {any} the one that passes now */
  let passer = null;
  let reacted = false;
  /** @type {any} Pip, as last seen */
  let pip = null;

  const between = (a, b) => a + random() * (b - a);

  function tinted(depth) {
    const { tint } = DEPTHS[depth];
    if (!tint) return animalMaterial;
    const key = `${place} ${depth}`;
    if (!tints.has(key)) {
      const material = animalMaterial.clone();
      material.onBeforeCompile = fixSkinNormals;
      material.customProgramCacheKey = animalMaterial.customProgramCacheKey;
      material.color.set('#ffffff').lerp(new Color(WATER[place] ?? WATER.reef), tint);
      tints.set(key, material);
    }
    return tints.get(key);
  }

  /** The steps that make one: its shape, the figure, and a first picture of each mesh. */
  function steps(name) {
    const kind = kindOf(name);
    const shape = shaping(kind, preset);
    const holder = new Group();
    holder.name = `passer ${name}`;
    let entry = null;
    const list = [];
    const model = () => {
      const result = shape.next();
      if (!result.done) {
        list.unshift(model);
        return;
      }
      const animal = createRigged(kind, result.value, { at: [0, 0, 0], floor: 0 });
      // Measured as it swims, so that each gets the size it should have.
      animal.pose('pass', 0);
      animal.object.updateMatrixWorld(true);
      const mesh = /** @type {any} */ (animal.object.getObjectByName('animal'));
      mesh.skeleton.update();
      mesh.computeBoundingBox();
      const box = new Box3().copy(mesh.boundingBox);
      const ink = /** @type {any} */ (animal.object.getObjectByName('animal ink'));
      ink.visible = false;
      entry = {
        animal, holder, mesh, ink,
        size: box.getSize(new Vector3()),
        centre: box.getCenter(new Vector3()),
      };
      holder.position.set(AWAY, 0, 0);
      holder.add(animal.object);
      scene.add(holder);
    };
    list.push(model, () => { entry.ink.visible = preset !== 'saver'; }, () => {
      holder.visible = false;
      made.set(name, entry);
    });
    return list;
  }

  function choose() {
    const allowed = swimmersIn(place, beside);
    bag = bag.filter((name) => allowed.includes(name));
    if (!bag.length) bag = allowed.slice();
    const others = bag.length > 1 ? bag.filter((name) => name !== last) : bag;
    next = others[Math.floor(random() * others.length)] ?? null;
    bag = bag.filter((name) => name !== next);
    work = null;
  }

  /** Send the next one off: which side, how deep, how high and how fast. */
  function start() {
    const swimmer = SWIMMERS[next];
    const entry = made.get(next);
    const roll = random();
    let depth = roll < 0.3 ? 'far' : roll < 0.8 || !swimmer.near ? 'mid' : 'near';
    const dir = random() < 0.5 ? 1 : -1;
    const longest = Math.max(entry.size.x, entry.size.y);
    const scale = (swimmer.size / longest) * DEPTHS[depth].size;
    const half = { x: (entry.size.x * scale) / 2, y: (entry.size.y * scale) / 2 };
    // Where Pip's feet are on the screen.
    const feet = -view.look * cos;
    // Far off stays above the far edge of the sand, which would hide it.
    const low = feet + (depth === 'far' ? 0.75 : 0.3) + half.y;
    const high = Math.max(low, view.high - 0.15 - half.y - (swimmer.climb ?? 0));
    // In front it passes under his feet, so never over his face.
    const v = depth === 'near' ? feet - between(0.5, 0.75) : between(low, high);
    entry.mesh.material = tinted(depth);
    entry.ink.visible = DEPTHS[depth].ink && preset !== 'saver';
    entry.holder.scale.setScalar(scale);
    const speed = swimmer.speed * between(0.85, 1.2) * (0.4 + 0.6 * DEPTHS[depth].size);
    passer = {
      name: next, swimmer, entry, depth, dir, v, half, t: 0, seen: 0,
      pace: { ...swimmer, speed },
      from: dir > 0 ? view.left - half.x - 0.1 : view.right + half.x + 0.1,
      sway: between(0, Math.PI * 2),
      react: swimmer.react && !reacted && random() < 0.6 ? swimmer.react : null,
      u: 0,
    };
    reacted = false;
    last = next;
    next = null;
    entry.holder.visible = true;
    put();
  }

  /** Put the passer where it is now. @returns {boolean} false when it has left */
  function put() {
    const { swimmer, entry, depth, dir, half, t, pace, from, sway } = passer;
    const far = travelled(pace, t);
    const u = from + dir * far;
    const span = view.right - view.left + half.x * 2;
    // Off the canvas on the other side.
    if (far > span + 0.25) return false;
    const { z } = DEPTHS[depth];
    const drift = depth === 'near' ? 0.05 : 0.1;
    const v = passer.v + Math.sin(t * 0.8 + sway) * drift + (swimmer.climb ?? 0) * Math.min(1, far / span);
    entry.animal.pose('pass', t, false, dir);
    const scale = entry.holder.scale.x;
    entry.holder.position.set(
      u - entry.centre.x * dir * scale,
      (v + z * sin) / cos + view.look - entry.centre.y * scale,
      z,
    );
    passer.u = u;
    passer.at = v;
    return true;
  }

  /** Pip follows it with his eyes and head, and may greet it. */
  function watch(dt) {
    if (!pip) return;
    const { u, at: v, dir, half } = passer;
    const inView = u > view.left && u < view.right && Math.abs(u) < WATCH + half.x;
    passer.seen = inView ? passer.seen + dt : 0;
    if (passer.seen < NOTICE_S) {
      release();
      return;
    }
    if (!passer.watched) {
      passer.watched = true;
      pip.perk();
    }
    passer.looking = true;
    // A point in front of him, so that he never turns his face away for what is behind.
    pip.look([u * 0.9, v / cos + view.look, 2.2]);
    // Just before it gets to him.
    if (passer.react && u * dir > -1.3 && pip.pose === 'idle') {
      if (passer.react === 'wave') pip.setPose('wave');
      else pip.hop();
      passer.react = null;
      reacted = true;
    }
  }

  function release() {
    if (passer?.looking) pip?.look(null);
    if (passer) passer.looking = false;
  }

  function leave() {
    release();
    passer.entry.holder.visible = false;
    passer = null;
    wait = between(...QUIET_S);
  }

  function clear() {
    if (passer) leave();
    wait = FIRST_S;
  }

  /** Forget everyone who was made. */
  function empty() {
    clear();
    for (const { animal, holder } of made.values()) {
      animal.dispose();
      holder.removeFromParent();
    }
    made.clear();
    // One that was half made.
    scene.getObjectByName(`passer ${next}`)?.removeFromParent();
    next = null;
    work = null;
  }

  return {
    /** Something swims: it is worth every frame. */
    get lively() { return passer !== null; },
    /** For tests: who passes now, and where on the screen. */
    get passing() {
      return passer && { name: passer.name, dir: passer.dir, depth: passer.depth, u: passer.u, v: passer.at, half: passer.half };
    },
    /**
     * The open water: the edges of the canvas and the top of Pip's room, on the
     * screen, and the height that lies in the middle of the room. Null: none.
     */
    setRoom(room) {
      view = room;
      clear();
    },
    /** @param {string} name @param {string[]} animals those that sit beside Pip */
    setPlace(name, animals) {
      place = name;
      beside = animals;
      if (passer && !swimmersIn(place, beside).includes(passer.name)) clear();
      if (next && !swimmersIn(place, beside).includes(next)) {
        scene.getObjectByName(`passer ${next}`)?.removeFromParent();
        next = null;
        work = null;
      }
    },
    setPreset(quality) {
      const wanted = quality === 'saver' ? 'saver' : 'balanced';
      if (wanted === preset) return;
      empty();
      preset = wanted;
    },
    setCalm(value) {
      calm = Boolean(value);
      if (calm) clear();
    },
    /**
     * @param {number} dt
     * @param {any} figure Pip
     * @returns {boolean} whether something was made or moved
     */
    update(dt, figure) {
      pip = figure;
      if (!view || calm || !(dt > 0)) return false;
      if (passer) {
        passer.t += dt;
        if (put()) watch(dt);
        else leave();
        return true;
      }
      wait -= dt;
      step = (step + 1) % EVERY;
      if (!next) choose();
      if (!next) return false;
      if (made.has(next)) {
        if (wait > 0) return false;
        start();
        return true;
      }
      if (step) return false;
      work ??= steps(next);
      work.shift()();
      if (!work.length) work = null;
      return true;
    },
    dispose() {
      empty();
      for (const material of tints.values()) material.dispose();
      tints.clear();
    },
  };
}

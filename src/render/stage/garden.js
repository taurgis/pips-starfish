/**
 * @file The place around Pip on the start screen: the painted land behind him
 * (seabed.js), its own sand with dunes, and the corals, weeds and other things of
 * the place (render/places). Land and sand come in together, first; the things
 * grow out of the sand when all of them are there. Like the figures, everything is
 * made one small step at a time and drawn once far off the canvas.
 *
 * What the place makes is freed when the screen is left or the place changes, also
 * while it is still being made. On Battery saver there are no things.
 */

import { Group } from 'three';
import { YARD } from '../places/dunes.js';
import { freeScenery, placeFor } from '../places/index.js';
import { random } from '../places/shapes.js';
import { KEEP } from './layout.js';
import { LAYER } from './print.js';
import { createSeabed } from './seabed.js';

/** The things of a level stand around a wall; around Pip they are this much smaller. */
const SCALE = 0.62;
/** Just under Pip's feet and the soft shades. */
const FLOOR_Y = -0.04;
/** Seconds the things take to grow out of the sand. */
const GROW_S = 0.7;
/** Far to the left of every screen: drawn, and not seen. */
const AWAY = -1e4;
/** As high as a thing may be and still lie in front of Pip, in units of the recipe. */
const LOW = 0.36;
/** As high as a thing may be behind the name and the buttons. */
const BY_NAME = 1.25;
/** The floor of Pip and the animals (layout.js), in units of the recipe. */
const keep = Object.freeze({ x: KEEP.x / SCALE, back: KEEP.back / SCALE, front: KEEP.front / SCALE });
/** Where the rows of small things lie, from just before Pip to the foot of the screen. */
const LITTER = [3, 4.8, 7, 9.6, 12.6, 16, 19.6];

/** A spot of the recipe, moved from beside a wall to around Pip. @param {boolean} wide */
const around = (wide) => (x, z) => {
  if (Math.abs(x) < 3.1) return /** @type {[number, number]} */ ([x * 1.5, z * 1.4]);
  const from = Math.abs(x) - (wide ? 1.1 : 1.5);
  return /** @type {[number, number]} */ ([x < 0 ? -from : from * (wide ? 1.35 : 1), z - 0.3]);
};

/**
 * Spots for small things over the front of the sand, the same on every visit: in
 * little heaps as the water leaves them, one larger and one or two beside it.
 * @param {number} reach to a side
 */
function strewn(reach) {
  const rnd = random(41);
  return LITTER.flatMap((z, row) => {
    const spots = [];
    for (let x = -reach + (row % 2) * 2.2 + rnd() * 1.5; x < reach; x += 3.4 + rnd() * 2.6) {
      const at = z + (rnd() - 0.5) * 0.9;
      spots.push([x, at, 1.25 + rnd() * 0.5, rnd() * 6], [x + 0.34, at + 0.3, 0.6 + rnd() * 0.3, rnd() * 6]);
      if (rnd() > 0.5) spots.push([x - 0.3, at + 0.45, 0.5 + rnd() * 0.3, rnd() * 6]);
    }
    return spots;
  });
}

/**
 * Where a thing may stand, so that it is not inside Pip or an animal, does not
 * hide one of them, does not stand beyond the sand and leaves the name calm.
 * @param {{ min: { x: number, y: number, z: number }, max: { x: number, y: number, z: number } }} box of the thing
 * @param {{ side: number, from: number }} quiet where the name stands, in Pip's units
 * @param {number} [reach] further to a side than this, in units of the recipe, is off the canvas
 * @returns {{ dx: number, dz: number, k: number } | null}
 */
export function settleThing({ min, max }, quiet, reach = Infinity) {
  const x = (min.x + max.x) / 2;
  const z = (min.z + max.z) / 2;
  // Beyond the sand lies the painted land: nothing floats there. What would not be seen is not made.
  if (z < YARD.back + 0.1 || min.x > reach || max.x < -reach) return null;
  const k = quiet.side && x * quiet.side > quiet.from / SCALE && max.y > BY_NAME ? BY_NAME / max.y : 1;
  const wide = ((max.x - min.x) / 2) * k;
  const deep = ((max.z - min.z) / 2) * k;
  const to = { dx: 0, dz: 0, k };
  if (Math.abs(x) - wide >= keep.x || z + deep <= keep.back) return to;
  if (max.y * k <= LOW) {
    // Something flat may lie in front of them.
    to.dz = Math.max(0, keep.front - (z - deep));
    return to;
  }
  // Behind them, not all in one line.
  const behind = keep.back - (z + deep);
  const room = behind - (YARD.back - (z - deep));
  if (room >= 0) to.dz = behind - Math.min(room, 0.9) * Math.abs(Math.sin(x * 5.3));
  else to.dx = (x < 0 ? -1 : 1) * (keep.x + wide) - x;
  return to;
}

/**
 * @param {import('three').Scene} scene
 * @param {(figure: { holder: import('three').Group, ready: boolean }, list: (() => unknown)[]) => void} oneByOne
 *   shows the meshes of a figure one a step, and then sets `ready`
 */
export function createGarden(scene, oneByOne) {
  const ground = { holder: new Group(), ready: false };
  const things = { holder: new Group(), ready: false };
  ground.holder.name = 'ground';
  things.holder.name = 'things';
  things.holder.scale.setScalar(SCALE);
  things.holder.position.y = FLOOR_Y;
  ground.holder.position.x = things.holder.position.x = AWAY;
  scene.add(ground.holder, things.holder);
  const seabed = createSeabed(ground.holder);

  /** @type {(() => unknown)[]} */
  let groundWork = [];
  /** @type {(() => unknown)[]} */
  let thingWork = [];
  /** What is up or being made, as text. */
  let groundKey = '';
  let thingsKey = '';
  let grown = 0;
  /** @type {any} */
  let sand = null;
  /** @type {any} */
  let group = null;
  /** @type {[string, any, number, { side: number, from: number }]|null} what the land is painted for */
  let view = null;
  /** Counts every change to what stands still. */
  let changes = 0;
  /** On High the weeds sway and the light moves over the sand: nothing is copied. */
  let live = false;

  /** @param {import('three').Object3D} node with all in it, on `layer` of print.js */
  const onLayer = (node, layer) => node.traverse((each) => each.layers.set(layer));
  function paintLand() {
    seabed.show(...view);
    onLayer(ground.holder, LAYER.painted);
    changes++;
  }

  function freeThings() {
    thingWork = [];
    if (group) freeScenery(group);
    group = null;
    changes++;
    thingsKey = '';
    things.ready = false;
  }

  function free() {
    freeThings();
    groundWork = [];
    if (sand) freeScenery(sand);
    sand = null;
    seabed.free();
    groundKey = '';
    ground.ready = false;
  }

  function makeGround(name) {
    const mine = name;
    const step = (run) => () => { if (groundKey === mine) run(); };
    groundWork = [
      step(() => {
        sand = placeFor(name).yard('balanced');
        sand.position.y = FLOOR_Y;
        sand.scale.setScalar(SCALE);
      }),
      // The land a rise a step: in one it takes too long on a slow tablet.
      step(() => { groundWork.unshift(...seabed.steps(...view).map(step)); }),
      step(() => {
        // The canvas may have changed while it was painted.
        ground.holder.add(sand);
        paintLand();
        oneByOne(ground, groundWork);
      }),
    ];
  }

  function makeThings(key, name, { wide, reach, quiet, ink }) {
    const made = placeFor(name).garden(ink ? 'high' : 'balanced', {
      move: around(wide), litter: strewn(reach), settle: (box) => settleThing(box, quiet, reach), ink,
    });
    const step = (run) => () => { if (thingsKey === key) run(); };
    thingWork = [
      ...made.steps.map(step),
      step(() => {
        group = made.build();
        things.holder.add(group);
        onLayer(group, LAYER.painted);
        grown = 0;
        oneByOne(things, thingWork);
      }),
    ];
  }

  /** Each part where it belongs, as far as it is there. */
  function write() {
    ground.holder.position.x = ground.ready ? 0 : AWAY;
    const up = ground.ready && things.ready;
    things.holder.position.x = up ? 0 : AWAY;
    const k = up ? grown / GROW_S : 1;
    things.holder.scale.y = SCALE * Math.max(0.001, k * k * (3 - 2 * k));
  }

  return {
    /**
     * Plant this place for this canvas; nothing happens when it is there already.
     * @param {Object} wanted
     * @param {string} wanted.place
     * @param {import('../../contracts.js').QualityPreset} wanted.preset
     * @param {{ left: number, right: number, top: number, bottom: number }} wanted.edges of the canvas, in Pip's units
     * @param {number} wanted.look the height in the middle of Pip's room
     * @param {{ side: number, from: number }} wanted.quiet where the name stands
     */
    set({ place, preset, edges, look, quiet }) {
      view = [place, edges, look, quiet];
      live = preset === 'high';
      if (groundKey !== place) {
        free();
        groundKey = place;
        makeGround(place);
      } else if (ground.ready) paintLand();
      const wide = edges.right - edges.left > 5.6;
      const reach = Math.ceil((Math.max(-edges.left, edges.right) / SCALE) * 2) / 2;
      // An ink line around the things on High only, as on the board.
      const ink = preset === 'high';
      const key = preset === 'saver' ? '' : [place, ink, wide, reach, quiet.side, quiet.from.toFixed(1)].join();
      if (key !== thingsKey) {
        freeThings();
        thingsKey = key;
        if (key) makeThings(key, place, { wide, reach, quiet, ink });
      }
      write();
    },
    /** Land and sand are there: whoever stands on them may show. */
    get ready() { return ground.ready; },
    get busy() { return groundWork.length + thingWork.length > 0; },
    get growing() { return things.ready && grown < GROW_S; },
    /** Names what stands still now, for print.js, or null while it is being made or grows. */
    get still() {
      return !live && ground.ready && !this.busy && !this.growing ? `${groundKey} ${thingsKey} ${changes}` : null;
    },
    step() {
      (groundWork.length ? groundWork : thingWork).shift()?.();
      write();
    },
    /** @returns {boolean} whether the picture changed */
    update(dt, calm) {
      if (!things.ready || grown >= GROW_S) return false;
      grown = calm ? GROW_S : Math.min(GROW_S, grown + dt);
      write();
      return true;
    },
    write,
    free,
    dispose() {
      free();
      seabed.dispose();
      ground.holder.removeFromParent();
      things.holder.removeFromParent();
    },
  };
}

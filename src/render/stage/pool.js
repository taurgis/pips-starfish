/**
 * @file The tide pool: every animal that lives there and every treasure, in one
 * scene that StageView draws with the canvas of the start screen. At ebb the
 * animals sit on their rocks; at flood they swim, each in its own way, and the
 * moon takes the water out and brings it back. A tap makes one do something.
 *
 * The water is the sea of the board (render/sea/): one height for every
 * material, set here each time before the picture is drawn.
 */

import { PerspectiveCamera, Scene, Vector3 } from 'three';
import { createRigged, shaping } from '../animals/rig.js';
import { ease } from '../animals/motion.js';
import { soakAnimal } from '../animals/index.js';
import { addLights } from '../engine/lights.js';
import { actorInk, installFreshShade, installToonShading, sceneInk } from '../engine/materials.js';
import { moonSpot } from '../places/anchors.js';
import { placeFor } from '../places/index.js';
import { createSea, TIDE } from '../sea/index.js';
import { animalWork, clearOf, createPoolAnimal, middleOf, poseAnimal, wandered } from './pool-items.js';
import { FOV, poolLayout, scaleFor, ROCK_BEHIND } from './pool-layout.js';
import { createRocks, createSand } from './pool-rocks.js';
import { POKE_S, treasureKind } from './pool-treasures.js';

installToonShading();
// These screens draw before there is a board: they ask for the fresh shade and the lines in
// the hue of their figure themselves (engine `createEngine({ fresh: true })`).
installFreshShade();
for (const line of [actorInk, sceneInk]) line.uniforms.uOwn.value = 1;

/** Seconds the tide takes, as on the board, and with calm motion. */
const TIDE_S = 1.35;
const CALM_TIDE_S = 0.4;
/** Seconds the newcomer takes to swim in, and a new figure to pop up. */
const ARRIVE_S = 2.6;
const POP_S = 0.45;
/** The milliseconds of a frame that go to making figures: as many small steps as fit. */
const BUILD_MS = 8;
/** More animals than this are built at the coarsest detail: they are small on the screen. */
const FEW = 8;
/** In a full pool everybody swims nearer to their own place, by this share, so that they keep clear of each other. */
const NEAR = 0.85;
/** Halfway between sitting and swimming some lie back further than in either: they come forward by this. */
const TURNING = 1.6;
/** With calm motion everything still lives, but slower. */
const CALM_PACE = 0.5;

const clamp01 = (x) => Math.min(1, Math.max(0, x));
/** Past its size and back, for something that pops up. */
const pop = (x) => {
  const k = clamp01(x) - 1;
  return 1 + 2.7 * k * k * k + 1.7 * k * k;
};

export function createPoolScene() {
  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 1, 80);
  addLights(scene);

  let preset = /** @type {import('../../contracts.js').QualityPreset} */ ('balanced');
  let size = { width: 300, height: 300 };
  let calm = false;
  /** What is in the pool, as text: the same again only changes the sea. */
  let key = '';
  /** @type {{ animals: string[], treasures: string[], sea: 'flood'|'ebb', arriving?: string }} */
  let shown = { animals: [], treasures: [], sea: 'flood' };
  let layout = poolLayout(1, 0, 0);
  /** @type {import('./pool-items.js').PoolAnimal[]} */
  let animals = [];
  /** @type {{ animal: import('../../contracts.js').Animal, state: Parameters<typeof treasureKind>[1] }|null} */
  let gold = null;
  /** @type {(() => unknown)[]} what is still to be made */
  let queue = [];
  /** @type {import('../../contracts.js').Sea|null} */
  let sea = null;
  /** How far the flood is in, 0 to 1. */
  let tide = 1;
  let dirty = true;
  /** @type {import('three').Mesh[]} sand and rocks */
  let ground = [];

  const flood = () => Math.max(TIDE.flood, layout.view.top + 0.6);
  const level = () => TIDE.ebb + (flood() - TIDE.ebb) * ease(tide);
  const goal = () => (shown.sea === 'flood' ? 1 : 0);

  function dropGround() {
    for (const mesh of ground) {
      mesh.removeFromParent();
      mesh.geometry.dispose();
    }
    ground = [];
  }

  function arrange() {
    const aspect = size.width / size.height;
    layout = poolLayout(aspect, animals.length, shown.treasures.length, { close: Boolean(shown.arriving) });
    camera.aspect = aspect;
    camera.position.set(0, (layout.view.bottom + layout.view.top) / 2, layout.distance);
    camera.lookAt(0, camera.position.y, 0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    dropGround();
    ground = [createSand(preset), createRocks(layout.spots, layout.view.wide, preset)];
    scene.add(...ground);
  }

  function clearItems() {
    queue = [];
    for (const item of animals) {
      item.holder.removeFromParent();
      item.animal?.dispose();
    }
    animals = [];
    gold?.animal.object.removeFromParent();
    gold?.animal.dispose();
    gold = null;
  }

  /** One step for each treasure and a few to join them: all of them are one mesh. */
  function treasureWork() {
    const feats = shown.treasures;
    const state = {
      spots: () => layout.treasures,
      clock: feats.map((_, i) => i * 1.3),
      poke: feats.map(() => 0),
      calm: calm ? 0.35 : 1,
    };
    const kind = treasureKind(feats, state);
    const work = shaping(kind, preset === 'saver' ? 'saver' : 'balanced');
    return () => {
      const step = work.next();
      if (!step.done) return false;
      const animal = soakAnimal(createRigged(kind, step.value, { at: [0, 0, 0], floor: 0 }));
      gold = { animal, state };
      hideInk(animal.object);
      scene.add(animal.object);
      return 'draw';
    };
  }

  /** Battery saver draws no ink lines. */
  function hideInk(object) {
    object.traverse((node) => {
      if (node.userData.ink) node.visible = preset !== 'saver';
    });
  }

  function fill() {
    clearItems();
    animals = shown.animals.map((entry, i) => {
      const item = createPoolAnimal(entry);
      item.clock = i * 1.7;
      return item;
    });
    arrange();
    const detail = animals.length > FEW ? 'saver' : preset;
    for (const item of animals) {
      scene.add(item.holder);
      queue.push(...animalWork(item, detail), () => {
        hideInk(item.holder);
        item.holder.visible = true;
        // The newcomer starts outside the picture; with calm motion everything is simply there.
        item.since = calm ? ARRIVE_S : 0;
        return 'draw';
      });
    }
    if (shown.treasures.length) queue.push(treasureWork());
  }

  /** Make figures for a few milliseconds. A new one that shows ends the frame: it is sent to the graphics chip. */
  function build() {
    const start = performance.now();
    while (queue.length) {
      const result = queue[0]();
      if (result !== false) queue.shift();
      if (result === 'draw' || performance.now() - start > BUILD_MS) return;
    }
  }

  /** Every figure where it belongs, as it stands now. */
  function write() {
    const height = level();
    sea?.set(height);
    animals.forEach((item, i) => {
      if (!item.holder.visible || !item.animal) return;
      const spot = layout.spots[i];
      item.scale = scaleFor(spot, item.box, item.small);
      // The water lifts it as it passes its rock.
      const afloat = item.walks ? clamp01((height - spot.y - 0.4) / 1.5) : clamp01((height - spot.y - 0.4) / 2);
      const k = ease(afloat);
      const [sx, sy, sz] = item.walks ? [spot.x, spot.y, spot.z] : spot.swim;
      let x = spot.x + (sx - spot.x) * k;
      let y = spot.y + (sy - spot.y) * k;
      // Far enough forward to stay out of the rock behind it, on its own rock and afloat.
      const near = spot.z + clearOf(item, 'sit', ROCK_BEHIND);
      const z = near + (Math.max(sz, spot.z + clearOf(item, 'swim', ROCK_BEHIND)) - near) * k + TURNING * item.scale * k * (1 - k);
      let grow = pop(item.since / POP_S);
      if (item.key === shown.arriving) {
        const coming = 1 - ease(clamp01(item.since / ARRIVE_S));
        x -= coming * (layout.view.wide / 2 + 1.5);
        y += coming * 0.8 + Math.sin(coming * Math.PI * 3) * 0.15 * coming;
        grow = 1;
      }
      if (item.poke > 0 && !calm) y += Math.abs(Math.sin((1 - item.poke / POKE_S) * Math.PI * 3)) * 0.25 * item.scale * (item.poke / POKE_S);
      item.holder.position.set(x, y, z);
      item.holder.scale.setScalar(item.scale * grow);
      poseAnimal(item, afloat, item.clock, calm);
      if (afloat > 0 && animals.length > FEW) {
        const [dx, dy] = wandered(item);
        item.holder.position.x -= dx * item.scale * NEAR * k;
        item.holder.position.y -= dy * item.scale * NEAR * k * (item.walks ? 0 : 1);
      }
    });
    if (gold) {
      gold.state.calm = calm ? 0.35 : 1;
      gold.animal.pose('sit', 1, calm);
    }
    dirty = true;
  }

  /** Move every clock on. @param {number} dt */
  function advance(dt) {
    const pace = calm ? CALM_PACE : 1;
    const seconds = calm ? CALM_TIDE_S : TIDE_S;
    tide = goal() > tide ? Math.min(goal(), tide + dt / seconds) : Math.max(goal(), tide - dt / seconds);
    for (const item of animals) {
      // Tapped, it does its own thing for a while: faster, with a hop.
      item.clock += dt * pace * (item.poke > 0 && !calm ? 2.8 : 1);
      item.poke = Math.max(0, item.poke - dt);
      if (item.holder.visible) item.since += dt;
    }
    if (gold) {
      const { clock, poke } = gold.state;
      for (let i = 0; i < clock.length; i++) {
        clock[i] += dt * pace;
        poke[i] = Math.max(0, poke[i] - dt);
      }
    }
    sea?.update(dt, calm);
  }

  /** Where a point of the world shows in the canvas. */
  const point = new Vector3();
  function onCanvas(world) {
    point.copy(world).project(camera);
    return [(point.x + 1) / 2 * size.width, (1 - point.y) / 2 * size.height];
  }

  return {
    scene,
    camera,
    /** @param {typeof shown} pool */
    show(pool) {
      const next = JSON.stringify([pool.animals, pool.treasures, pool.arriving ?? '', preset]);
      shown = pool;
      if (!sea) {
        sea = createSea(preset);
        sea.look(placeFor('reef'));
        scene.add(sea.object);
      }
      if (next === key) {
        write();
        return;
      }
      key = next;
      tide = goal();
      fill();
      write();
    },
    /** The quality chosen in the settings. It takes hold at the next `show`. */
    setQuality(next) {
      if (next === preset) return;
      preset = next;
      sea?.dispose();
      sea = null;
      key = '';
    },
    /** @param {number} width @param {number} height in CSS pixels */
    resize(width, height) {
      size = { width: Math.max(1, width), height: Math.max(1, height) };
      arrange();
      write();
    },
    /** `animals[i]`, `treasure:name` or `moon` under a finger. @param {number} x @param {number} y in the canvas */
    at(x, y) {
      let found = null;
      let best = Infinity;
      const world = new Vector3();
      /** Pixels to one world unit at depth 0. */
      const unit = size.height / layout.view.high;
      const near = (name, px, py, radius) => {
        const away = Math.hypot(x - px, y - py) / radius;
        if (away <= 1 && away < best) [found, best] = [name, away];
      };
      for (const item of animals) {
        if (!item.holder.visible) continue;
        const [px, py] = onCanvas(middleOf(item, world));
        near(item.key, px, py, Math.max(32, item.box.x * item.scale * unit * 0.55));
      }
      if (gold) {
        layout.treasures.forEach((spot, i) => {
          const [px, py] = onCanvas(world.set(spot.x, spot.y + 0.45 * spot.size, spot.z));
          near(`treasure:${shown.treasures[i]}`, px, py, Math.max(30, 0.55 * spot.size * unit));
        });
      }
      if (!found) {
        // The moon in the sky, drawn as seen on the plane of the board.
        const [mx, my, r] = moonSpot(camera.aspect);
        const [px, py] = onCanvas(world.set(mx, my, 0));
        near('moon', px, py, Math.max(30, 1.5 * r * unit));
      }
      return found;
    },
    /** It does something of its own. @param {string} [name] as `at` gives it */
    dance(name) {
      const item = animals.find((one) => one.key === name);
      if (item) item.poke = POKE_S;
      const i = shown.treasures.indexOf(name?.startsWith('treasure:') ? name.slice(9) : '');
      if (gold && i >= 0) gold.state.poke[i] = POKE_S;
      dirty = true;
    },
    setCalm(next) {
      calm = Boolean(next);
      if (calm) for (const item of animals) item.since = Math.max(item.since, ARRIVE_S);
      write();
    },
    /** @returns {boolean} whether the picture changed */
    update(dt) {
      if (dt > 0 && queue.length) {
        build();
        write();
      } else if (dt > 0) {
        advance(dt);
        write();
      }
      // The height is one number for the whole game: set it for this picture.
      sea?.set(level());
      const changed = dirty;
      dirty = false;
      return changed;
    },
    /** Every frame while something is made, the tide moves, or one does something of its own. */
    get lively() {
      return queue.length > 0 || tide !== goal() || animals.some((item) => item.poke > 0 || item.since < ARRIVE_S)
        || Boolean(gold?.state.poke.some((left) => left > 0));
    },
    get settled() { return queue.length === 0; },
    dispose() {
      clearItems();
      dropGround();
      sea?.dispose();
      sea = null;
      key = '';
    },
  };
}

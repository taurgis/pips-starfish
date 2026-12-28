/**
 * @file What the canvas of the start screen shows: Pip on the sand of the place he
 * is in, with up to three animals of the pool beside him, the place itself around
 * them (garden.js), and what swims past in the water behind them (traffic.js).
 * Only Three.js objects, so tests can count them; StageView.js draws them.
 *
 * Every figure is made ahead, far off the canvas and one mesh an update: making a
 * program and sending a shape then never fall together in one picture. Pip is made
 * first and shows with the land and the sand; the things of the place follow, and
 * the animals show together when all of them are ready.
 *
 * The start screen is under water only while it is drawn: the height of the sea is
 * one number that the board and the tide pool share.
 */

import {
  Box3, CircleGeometry, Color, Group, InstancedMesh, MeshBasicMaterial, Object3D, OrthographicCamera, Scene, Vector3,
} from 'three';
import { INK } from '../../shared/colors.js';
import { animalSteps, createAnimal } from '../animals/index.js';
import { addLights } from '../engine/lights.js';
import { actorInk, installFreshShade, installToonShading, sceneInk } from '../engine/materials.js';
import { createPip, FLOAT, pipSteps } from '../pip/diver.js';
import { placeFor } from '../places/index.js';
import { passTime, TIDE, water } from '../sea/water.js';
import { arrive, ARRIVE_S } from './arrival.js';
import { createGarden } from './garden.js';
import { framing, slotAt, SLOTS, TILT } from './layout.js';
import { createTraffic } from './traffic.js';

installToonShading();
// These screens draw before there is a board: they ask for the fresh shade and the lines in
// the hue of their figure themselves (engine `createEngine({ fresh: true })`).
installFreshShade();
for (const line of [actorInk, sceneInk]) line.uniforms.uOwn.value = 1;

const JUMP_S = 1.3;
const HOP_S = 0.8;
/** Updates with nothing to do, so that the screen is up before the first figure is made. */
const WAIT = 2;
/** Far to the left of every screen: drawn, and not seen. */
const AWAY = -1e4;
/** How far the camera stands. It makes no difference to what is seen, but the sand in front of it is
 *  cut off: on a small screen the foot of the picture lies far forward. */
const FAR = 80;

/** @param {{ random?: () => number }} [options] a test passes its own dice */
export function createStageScene(options) {
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  addLights(scene);
  // The camera sees every layer (print.js), and the lights shine on all of them.
  scene.traverse((node) => node.layers.enableAll());
  camera.layers.enableAll();

  const traffic = createTraffic(scene, options);
  let frame = framing(300, 300);
  /** Where Pip's room lies in the canvas: the whole of it, unless the canvas is the open water. */
  let corner = { x: 0, y: 0 };
  let canvas = { width: 300, height: 300 };
  let place = 'reef';
  /** @type {string[]} the animals that should be there, in the order of the slots */
  let wanted = [];
  let calm = false;
  let preset = /** @type {import('../../contracts.js').QualityPreset} */ ('balanced');
  let shown = false;
  let dirty = true;
  let time = 0;
  let jumping = 0;
  /** @type {Map<string, number>} animal -> seconds it still hops */
  const hopping = new Map();
  /** @type {(() => unknown)[]} what is still to be made */
  let queue = [];
  /** @type {Map<string, any>} 'pip' and every animal that was asked for */
  const figures = new Map();

  const flat = new CircleGeometry(1, 48).rotateX(-Math.PI / 2);
  const shade = new MeshBasicMaterial({ color: INK, transparent: true, opacity: 0.16, depthWrite: false, toneMapped: false });
  const garden = createGarden(scene, oneByOne);
  // The soft shades under Pip and the animals, all in one drawing.
  const shades = new InstancedMesh(flat, shade, 1 + SLOTS.length);
  shades.name = 'shades';
  shades.frustumCulled = false;
  scene.add(shades);
  const blot = new Object3D();
  /** Shade number `i` under [x, z]; `wide` 0: none. */
  function shadeAt(i, x = 0, z = 0, wide = 0) {
    blot.position.set(x, -0.02, z);
    blot.scale.set(wide * 0.5, 1, wide * 0.3);
    blot.updateMatrix();
    shades.setMatrixAt(i, blot.matrix);
    shades.instanceMatrix.needsUpdate = true;
  }

  // The sea over this screen: up while it is drawn, and as it was afterwards.
  const before = { y: 0, tint: new Color() };
  scene.onBeforeRender = () => {
    before.y = water.uSeaY.value;
    before.tint.copy(water.uSeaTint.value);
    water.uSeaY.value = TIDE.flood;
    water.uSeaTint.value.setHex(placeFor(/** @type {any} */ (place)).sea.shallow);
  };
  scene.onAfterRender = () => {
    water.uSeaY.value = before.y;
    water.uSeaTint.value.copy(before.tint);
  };

  /** A figure's own group, off the canvas until it is shown. */
  function holderFor() {
    const holder = new Group();
    holder.position.set(AWAY, 0, 0);
    scene.add(holder);
    return { holder };
  }

  /**
   * Show the meshes of a figure one by one while it is off the canvas, so that
   * each update makes one program and sends one shape, and then call it ready.
   * @param {any} figure @param {(() => unknown)[]} [list] the steps that are being taken
   */
  function oneByOne(figure, list = queue) {
    const meshes = [];
    figure.holder.traverse((node) => {
      if (node.isMesh && node.visible) meshes.push({ node, culled: node.frustumCulled });
    });
    for (const { node } of meshes) node.visible = false;
    list.unshift(...meshes.map(({ node }) => () => {
      node.visible = true;
      node.frustumCulled = false;
    }), () => {
      for (const { node, culled } of meshes) node.frustumCulled = culled;
      figure.ready = true;
    });
  }

  function makePip(figure) {
    const pip = createPip({ preset: 'high' });
    pip.setCalm(calm);
    // He is under water here, in his helmet.
    pip.wet?.(1);
    pip.group.rotation.y = 0.15;
    figure.figure = pip;
    figure.body = pip.group;
    figure.holder.add(pip.group);
    oneByOne(figure);
  }

  function makeAnimal(name, figure) {
    const animal = createAnimal(name, { preset: 'balanced', at: [0, 0, 0], floor: 0 });
    // Measured as it sits, so that every animal fits its place whatever its size.
    animal.pose('sit', animal.long, true);
    animal.object.updateMatrixWorld(true);
    const box = new Box3().setFromObject(animal.object);
    figure.figure = animal;
    figure.body = animal.object;
    figure.size = box.getSize(new Vector3());
    figure.foot = new Vector3((box.min.x + box.max.x) / 2, box.min.y, (box.min.z + box.max.z) / 2);
    figure.holder.add(animal.object);
    oneByOne(figure);
  }

  /** Put the steps that make a figure in the queue, once. */
  function prepare(name) {
    if (figures.has(name)) return;
    const figure = { ...holderFor(), name, ready: false, since: null };
    figures.set(name, figure);
    if (name === 'pip') queue.push(...pipSteps('high'), () => makePip(figure));
    else queue.push(...animalSteps(name, 'balanced'), () => makeAnimal(name, figure));
  }

  /**
   * Which figures may be seen now: nobody before the land and the sand are there,
   * then Pip with them, and the animals only all at once.
   */
  function reveal() {
    const together = wanted.every((name) => figures.get(name)?.ready);
    for (const figure of figures.values()) {
      const pip = figure.name === 'pip';
      const seen = garden.ready && figure.ready && (pip || (together && wanted.includes(figure.name)));
      // Pip is simply there when the land is. A guest comes in (arrival.js) the first
      // time, and after that it is simply there too.
      if (seen && figure.since === null) {
        figure.since = calm || pip || figure.met ? ARRIVE_S : 0;
        figure.met = true;
      } else if (!seen) figure.since = null;
    }
  }

  /** Every figure where it belongs, as it stands now. */
  function write() {
    garden.write();
    reveal();
    for (let i = 0; i <= SLOTS.length; i++) shadeAt(i);
    for (const figure of figures.values()) {
      const { holder, name, since } = figure;
      // Being made: it waits off the canvas. Ready and not wanted: not drawn at all.
      const making = !figure.ready;
      holder.visible = making || since !== null;
      if (since === null) {
        holder.position.set(AWAY, 0, 0);
        continue;
      }
      if (name === 'pip') {
        // In his bubble he floats; here he has sat down on the sand.
        holder.position.set(0, -FLOAT, 0);
        shadeAt(0, 0, 0.05, 1.3);
        continue;
      }
      const slot = SLOTS[wanted.indexOf(name)];
      const fit = Math.min(slot.wide / figure.size.x, slot.tall / figure.size.y);
      const way = since < ARRIVE_S ? arrive(figure.figure, name, slot, edges(), since / ARRIVE_S, figure.figure.long + time) : null;
      const hop = hopping.has(name) && !calm ? Math.abs(Math.sin(hopping.get(name) * 10)) * 0.18 : 0;
      holder.scale.setScalar(fit);
      const x = slot.x + (way?.x ?? 0);
      holder.position.set(x - figure.foot.x * fit, slot.y + (way?.y ?? 0) + hop - figure.foot.y * fit, slot.z - figure.foot.z * fit);
      // Its shade gathers on the sand as it comes down.
      shadeAt(1 + wanted.indexOf(name), x, slot.z, 0.9 * (way?.down ?? 1));
    }
    dirty = true;
  }

  /** The edges of the canvas, in Pip's units from the middle of his room. */
  function edges() {
    const middle = { x: corner.x + frame.width / 2, y: corner.y + frame.height / 2 };
    return {
      left: -middle.x / frame.unit,
      right: (canvas.width - middle.x) / frame.unit,
      top: middle.y / frame.unit,
      bottom: (middle.y - canvas.height) / frame.unit,
    };
  }

  function aim() {
    Object.assign(camera, edges());
    camera.position.set(0, frame.look + Math.sin(TILT) * FAR, Math.cos(TILT) * FAR);
    camera.lookAt(0, frame.look, 0);
    camera.updateProjectionMatrix();
  }

  const arriving = () => garden.growing
    || [...figures.values()].some((figure) => figure.since !== null && figure.since < ARRIVE_S);

  /** Plant the place for the canvas as it is now. */
  function plant() {
    if (!shown) return;
    // Where the name and the buttons stand beside Pip's room, the place stays calm.
    const beside = canvas.width - frame.width > canvas.width * 0.3;
    const side = beside ? Math.sign(canvas.width / 2 - corner.x - frame.width / 2) : 0;
    garden.set({ place, preset, edges: edges(), look: frame.look, quiet: { side, from: frame.width / 2 / frame.unit } });
  }

  aim();

  return {
    scene,
    camera,
    /** Something is still being made, comes in, jumps or hops, or Pip asks for every frame. */
    get lively() {
      return queue.length > 0 || garden.busy || arriving() || jumping > 0 || hopping.size > 0 || traffic.lively
        || Boolean(figures.get('pip')?.figure?.busy);
    },
    /** Everything that should be there has come in. */
    get settled() {
      return queue.length === 0 && !garden.busy && !arriving() && ['pip', ...wanted].every((name) => figures.get(name)?.since != null);
    },
    /** Names what stands still behind them all, for print.js; null while it comes. */
    get still() { return garden.still; },
    /** For tests: what swims past now. */
    get passing() { return traffic.passing; },
    /**
     * @param {number} width @param {number} height of the canvas, in CSS pixels
     * @param {{ x: number, y: number, width: number, height: number }|null} [room]
     *   where Pip's part of it lies, when the rest is open water for passers-by
     */
    resize(width, height, room = null) {
      canvas = { width: Math.max(1, width), height: Math.max(1, height) };
      const own = room ?? { x: 0, y: 0, ...canvas };
      corner = { x: own.x, y: own.y };
      frame = framing(Math.max(1, own.width), Math.max(1, own.height));
      aim();
      traffic.setRoom(room && { ...edges(), high: frame.height / frame.unit / 2, look: frame.look });
      plant();
      write();
    },
    /** @param {import('../../contracts.js').PlaceName} [name] @param {string[]} [animals] */
    showPip(name = 'reef', animals = []) {
      place = name;
      shown = true;
      wanted = animals.slice(0, SLOTS.length);
      hopping.clear();
      jumping = 0;
      figures.get('pip')?.figure?.setPose(null);
      if (!figures.size) queue.push(...Array.from({ length: WAIT }, () => () => {}));
      for (const each of ['pip', ...wanted]) prepare(each);
      traffic.setPlace(name, wanted);
      plant();
      write();
    },
    /** The animal under a finger. @param {number} x @param {number} y in the canvas */
    at(x, y) {
      const name = wanted[slotAt(frame, wanted.length, x - corner.x, y - corner.y)];
      return name !== undefined && figures.get(name)?.since != null ? name : null;
    },
    /** An animal hops; without a key Pip jumps. Nothing moves in calm motion. */
    dance(key) {
      const pip = figures.get('pip');
      if (calm) return;
      if (key) hopping.set(key, HOP_S);
      else if (pip?.ready) {
        jumping = JUMP_S;
        pip.figure.setPose('cheer');
      }
      write();
    },
    /** @param {import('../../contracts.js').QualityPreset} next */
    setQuality(next) {
      preset = next;
      traffic.setPreset(preset);
      plant();
    },
    /** The start screen is left: what the place made goes, and Pip and the animals stay. */
    leave() {
      shown = false;
      garden.free();
      write();
    },
    setCalm(next) {
      calm = Boolean(next);
      traffic.setCalm(calm);
      figures.get('pip')?.figure?.setCalm(calm);
      if (calm) {
        jumping = 0;
        hopping.clear();
        for (const figure of figures.values()) if (figure.since !== null) figure.since = ARRIVE_S;
        for (const { name, figure } of figures.values()) if (figure && name !== 'pip') figure.pose('sit', figure.long, true);
      }
      write();
    },
    /** @returns {boolean} whether the picture changed */
    update(dt) {
      // Pip first, then the place around him, then the animals.
      const planting = garden.busy && figures.get('pip')?.ready;
      if (dt > 0 && !calm) {
        passTime(dt);
        dirty = true;
      }
      // The things grow on while the animals are being made.
      if (dt > 0 && garden.update(dt, calm)) dirty = true;
      if (dt > 0 && (planting || queue.length)) {
        if (planting) garden.step();
        else queue.shift()();
        write();
      } else if (dt > 0) {
        for (const figure of figures.values()) {
          if (figure.since !== null && figure.since < ARRIVE_S) {
            figure.since = Math.min(ARRIVE_S, figure.since + dt);
            dirty = true;
          }
        }
        for (const [name, left] of hopping) {
          if (left <= dt) hopping.delete(name);
          else hopping.set(name, left - dt);
          dirty = true;
        }
        if (jumping > 0) {
          jumping = Math.max(0, jumping - dt);
          if (!jumping) figures.get('pip')?.figure?.setPose(null);
        }
        if (!calm) {
          time += dt;
          for (const { name, figure, since } of figures.values()) {
            if (since === null) continue;
            if (name === 'pip') figure.update(dt);
            else figure.pose('sit', figure.long + time, false);
          }
          dirty = true;
        }
        // Only when everyone is there: making a passer may not hold them up.
        if (this.settled && traffic.update(dt, figures.get('pip')?.figure)) dirty = true;
        if (dirty) write();
      }
      const changed = dirty;
      dirty = false;
      return changed;
    },
    dispose() {
      traffic.dispose();
      garden.dispose();
      for (const { figure, holder } of figures.values()) {
        figure?.dispose();
        holder.removeFromParent();
      }
      shades.dispose();
      figures.clear();
      queue = [];
      flat.dispose();
      shade.dispose();
    },
  };
}

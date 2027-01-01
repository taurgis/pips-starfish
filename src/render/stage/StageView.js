/**
 * @file Pip on the start screen and the tide pool, in one canvas of their own.
 * What Pip's picture shows is in stageScene.js, the pool's in pool.js. It draws
 * only when the picture changed. On the start screen the canvas is the whole
 * screen, and `resize` says which part of it is Pip's.
 */

import { WebGLRenderer } from 'three';
import { describeDevice, rest } from '../engine/Engine.js';
import { isOld, pixelRatioFor } from '../engine/quality.js';
import { GRADE } from '../engine/tone.js';
import { createPoolScene } from './pool.js';
import { createPrint } from './print.js';
import { createStageScene } from './stageScene.js';

/** @param {HTMLCanvasElement} canvas @returns {import('../../contracts.js').StageView} */
export function createStage(canvas) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  // The same colours as the board.
  renderer.toneMapping = GRADE;
  const old = isOld(describeDevice(renderer));
  const pip = createStageScene({ old });
  /** @type {ReturnType<typeof createPoolScene>|null} made at the first visit */
  let pool = null;
  /** @type {typeof pip | ReturnType<typeof createPoolScene>} the picture that is up */
  let content = pip;
  let calm = false;
  let lost = false;
  /** How sharp the picture is: the quality that was chosen, or the middle one for 'auto'. */
  let preset = /** @type {import('../../contracts.js').QualityPreset} */ ('balanced');
  /** Pip's part of a canvas that is the whole screen, or null when it is all his. */
  let room = null;

  const print = createPrint(renderer);

  function draw() {
    if (!lost) print.draw(content);
  }

  /** Only after the canvas has its place: the size of another screen may still be on it. */
  function resize(next) {
    if (next !== undefined) room = next;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    // The open water has little in it, so it may have a quarter more pixels than a board.
    renderer.setPixelRatio(pixelRatioFor(preset, window.devicePixelRatio, room ? width * 0.8 : width, height, old));
    renderer.setSize(width, height, false);
    print.reset();
    content.resize(width, height, room);
    content.update(0);
    draw();
  }

  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    lost = true;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false;
    print.reset();
    draw();
  });

  return {
    showPip(place, animals) {
      content = pip;
      pip.setCalm(calm);
      pip.setQuality(preset);
      pip.showPip(place, animals);
    },
    showPool(shown) {
      print.free();
      pool ??= createPoolScene();
      content = pool;
      pool.setCalm(calm);
      pool.setQuality(preset);
      pool.show(shown);
    },
    at(x, y) {
      const box = canvas.getBoundingClientRect();
      return content.at(x - box.left, y - box.top);
    },
    act: (key) => content.dance(key),
    leave() {
      print.free();
      pip.leave();
    },
    rest() {
      print.free();
      // Off the page until the child comes back, and resize() asks for the buffers again.
      if (!lost) rest(renderer);
    },
    setQuality(choice) {
      const next = choice === 'auto' ? 'balanced' : choice;
      if (next === preset) return;
      preset = next;
      pip.setQuality(preset);
      resize();
    },
    setCalm(next) {
      calm = next;
      content.setCalm(next);
    },
    get lively() { return content.lively; },
    get settled() { return content.settled; },
    update(dt) {
      if (content.update(dt)) draw();
    },
    resize,
    dispose() {
      pip.dispose();
      pool?.dispose();
      print.dispose();
      renderer.dispose();
    },
  };
}

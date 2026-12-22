/**
 * @file Stand-in until package H1: Pip alone in the canvas of the start screen.
 * Animals and the tide pool come later.
 */

import { OrthographicCamera, Scene, WebGLRenderer } from 'three';
import { describeDevice } from '../engine/Engine.js';
import { addLights } from '../engine/lights.js';
import { installToonShading } from '../engine/materials.js';
import { isOld, pixelRatioFor } from '../engine/quality.js';
import { GRADE } from '../engine/tone.js';
import { createPip } from '../pip/Pip.js';

installToonShading();

/** Pip's height in his own units, with room to jump. */
const TALL = 3.2;

/** @param {HTMLCanvasElement} canvas @returns {import('../../contracts.js').StageView} */
export function createStage(canvas) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = GRADE;
  const old = isOld(describeDevice(renderer));
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  camera.position.set(0, TALL / 2 - 0.3, 20);
  addLights(scene);
  const pip = createPip({ preset: 'balanced' });
  scene.add(pip.group);

  let lost = false;
  let dirty = true;
  let shown = false;
  let jumping = 0;

  function draw() {
    if (!lost) renderer.render(scene, camera);
    dirty = false;
    shown = true;
  }

  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    lost = true;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false;
    draw();
  });

  return {
    showPip() {
      dirty = true;
    },
    showPool() {
      dirty = true;
    },
    at: () => null,
    dance() {
      jumping = 1.3;
      pip.setPose('cheer');
    },
    setCalm(calm) {
      pip.setCalm(calm);
      dirty = true;
    },
    update(dt) {
      const was = jumping > 0;
      jumping = Math.max(0, jumping - dt);
      if (was && !jumping) pip.setPose(null);
      pip.update(dt);
      if (dirty || jumping > 0 || was) draw();
    },
    resize() {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      renderer.setPixelRatio(pixelRatioFor('balanced', window.devicePixelRatio, width, height, old));
      renderer.setSize(width, height, false);
      const half = TALL / 2;
      const wide = (half * width) / height;
      Object.assign(camera, { left: -wide, right: wide, top: half, bottom: -half });
      camera.updateProjectionMatrix();
      draw();
    },
    get lively() { return jumping > 0; },
    get settled() { return shown; },
    dispose() {
      pip.dispose();
      renderer.dispose();
    },
  };
}

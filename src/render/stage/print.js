/**
 * @file What stands still on the start screen is drawn once and copied. From then
 * on that picture is laid behind Pip, and only what moves is drawn over it: the
 * whole place in every frame is too much for an old tablet.
 *
 * So what moves is always in front of the place. Nothing tall stands in front of
 * Pip and the guests (layout.js), and a passer just swims on this side of a coral.
 */

import { FramebufferTexture, Mesh, NoBlending, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2 } from 'three';

/** What is drawn every time, and what is only seen in the copy. */
export const LAYER = Object.freeze({ moving: 0, painted: 1 });

/** @param {import('three').WebGLRenderer} renderer */
export function createPrint(renderer) {
  // The copy is laid down as it was, with its see-through parts.
  const paper = new ShaderMaterial({
    uniforms: { uPrint: { value: null } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }',
    fragmentShader: 'uniform sampler2D uPrint; varying vec2 vUv; void main() { gl_FragColor = texture2D( uPrint, vUv ); }',
    blending: NoBlending,
    depthTest: false,
    depthWrite: false,
  });
  const sheet = new Mesh(new PlaneGeometry(2, 2), paper);
  sheet.frustumCulled = false;
  const table = new Scene().add(sheet);
  const above = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  /** @type {FramebufferTexture|null} */
  let texture = null;
  /** What the copy shows, or null when there is none. */
  let shows = null;

  function free() {
    texture?.dispose();
    texture = null;
    shows = null;
  }

  function copy(scene, camera) {
    camera.layers.set(LAYER.painted);
    renderer.render(scene, camera);
    free();
    const size = renderer.getDrawingBufferSize(new Vector2());
    texture = new FramebufferTexture(size.x, size.y);
    renderer.copyFramebufferToTexture(texture);
    paper.uniforms.uPrint.value = texture;
  }

  return {
    /**
     * @param {{ scene: import('three').Scene, camera: import('three').Camera, still?: string|null }} content
     *   `still`: names what stands still now, or null while it is still coming; absent: all moves.
     */
    draw({ scene, camera, still }) {
      if (still === undefined || still === null) {
        renderer.render(scene, camera);
        return;
      }
      if (still !== shows) {
        copy(scene, camera);
        shows = still;
      }
      renderer.autoClear = false;
      renderer.clear();
      renderer.render(table, above);
      camera.layers.set(LAYER.moving);
      renderer.render(scene, camera);
      camera.layers.enableAll();
      renderer.autoClear = true;
    },
    /** The next picture is made again: another size, or the canvas lost what it had. */
    reset() {
      shows = null;
    },
    free,
    dispose() {
      free();
      sheet.geometry.dispose();
      paper.dispose();
    },
  };
}

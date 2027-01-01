/**
 * @file The light in the water of the start screen: shafts from above (pips-engine), the moving net of light on
 * the sand and small things that drift. All of it only adds light, so it is one drawing, and the order in it
 * does not matter. The shafts stand still: where the place is copied (print.js) they are drawn into the copy
 * and cost nothing in the pictures after it. In calm motion everything stands still.
 */

import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, Mesh, ShaderMaterial } from 'three';
import { createShafts } from 'pips-engine/look/shafts.js';
import { YARD } from '../places/dunes.js';
import { random } from '../places/shapes.js';
import { LAYER } from './print.js';
import { webTexture } from './web-texture.js';

/** How strong the light is in each place, and its colour. Weaker where it is deep or dark. */
export const LIGHT = Object.freeze({
  reef: { shaft: '#dffcf0', beam: 1, sand: '#fff3bd', web: 1 },
  wreck: { shaft: '#ddd4ff', beam: 0.65, sand: '#f1e2ff', web: 0.55 },
  kelp: { shaft: '#e4ffc8', beam: 0.75, sand: '#f1ffc4', web: 0.65 },
  grotto: { shaft: '#b6c6ff', beam: 0.45, sand: '#c3d0ff', web: 0.4 },
  deep: { shaft: '#7d9bea', beam: 0.22, sand: '#86a6ff', web: 0.16 },
  // Snow is nearly white already: more light would wash it out.
  ice: { shaft: '#ffffff', beam: 0.5, sand: '#ffffff', web: 0.4 },
  harbour: { shaft: '#ffdcae', beam: 0.65, sand: '#ffd9a8', web: 0.55 },
});

const SHAFT = 0.22;
const WEB = 0.16;
const MOTE = 0.75;
/** Half a mote of the smallest kind, in Pip's units. */
const SPECK = 0.022;
/** Where each shaft starts across the canvas, how wide it is there and how strong. Narrow: light that is
 *  drawn over much of the screen is what costs. */
const BEAMS = [[0.06, 0.5, 0.8], [0.27, 0.66, 1], [0.47, 0.32, 0.55], [0.7, 0.52, 0.7], [0.9, 0.4, 0.6]];
/** The sand lies from just before the painted land to this far towards the child: nearer, the net fills the
 *  bottom of the screen and is hardly seen. */
const NEAR = 4.5;
/** The middle of the place: the back of the sand, in Pip's units. */
const BACK = YARD.back * 0.62;

/** What a corner belongs to. A mote's kind is this and its size added. */
const KIND = Object.freeze({ shaft: 0, web: 1, mote: 1.5 });

/** What one drawing of it shows: everything; only what stands still, into the copy; only what moves, over it. */
const PART = Object.freeze({ all: 0, still: 1, moving: 2 });

/** @param {number} mask of the camera's layers, as print.js sets them */
export const partFor = (mask) => {
  if (mask === 1 << LAYER.painted) return PART.still;
  return mask === 1 << LAYER.moving ? PART.moving : PART.all;
};

/** The moment the light stands at in calm motion. */
const STILL = 4;

const vertexShader = /* glsl */`
  attribute vec4 tint;
  attribute vec4 more;
  uniform float time;
  uniform float part;
  varying vec4 glow;
  varying vec3 at;
  varying float kind;
  void main() {
    kind = more.z;
    // Not of this drawing: all corners of its triangles go off the canvas.
    if ( kind < 0.5 ? part > 1.5 : ( part > 0.5 && part < 1.5 ) ) {
      gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
      return;
    }
    glow = tint;
    at = vec3( more.xy, 0.0 );
    vec3 p = position;
    float size = more.z - ${KIND.mote.toFixed(1)};
    if ( kind > 1.5 ) {
      float t = time * 0.25 + more.w;
      p += vec3( sin( t ) * 0.2 + sin( t * 0.37 ) * 0.3, sin( t * 0.8 + 1.0 ) * 0.14, 0.0 );
      glow.a *= 0.65 + 0.35 * sin( time * 0.9 + more.w * 5.0 );
    } else if ( kind > 0.5 ) {
      at = position;
    }
    vec4 v = modelViewMatrix * vec4( p, 1.0 );
    if ( kind > 1.5 ) v.xy += more.xy * size * ${SPECK.toFixed(4)};
    gl_Position = projectionMatrix * v;
  }`;

const fragmentShader = /* glsl */`
  uniform float time;
  uniform sampler2D web;
  varying vec4 glow;
  varying vec3 at;
  varying float kind;
  void main() {
    float much = glow.a;
    if ( kind > 1.5 ) {
      float soft = max( 0.0, 1.0 - dot( at.xy, at.xy ) );
      much *= soft * soft;
    } else if ( kind > 0.5 ) {
      vec2 q = at.xz * vec2( 0.23, 0.2 );
      float t = time * 0.01;
      // Bent out of true, and slowly other ways: no net of six corners is seen.
      vec2 bend = 0.075 * sin( q.yx * vec2( 11.0, 13.0 ) + time * 0.45 ) + 0.045 * sin( ( q.x + q.y ) * 23.0 - time * 0.3 );
      float a = texture2D( web, q + vec2( t, t * 0.6 ) + bend ).r;
      float b = texture2D( web, q * 1.53 + vec2( -t * 0.8, t ) + 0.31 - bend.yx ).r;
      float far = smoothstep( ${BACK.toFixed(2)}, ${(BACK + 1.1).toFixed(2)}, at.z ) * ( 1.0 - smoothstep( 1.5, ${NEAR.toFixed(1)}, at.z ) );
      much *= min( 1.0, a * 0.75 + b * 0.35 + a * b ) * far;
    }
    gl_FragColor = vec4( glow.rgb, much );
  }`;

const srgb = (hex) => new Color(hex).convertLinearToSRGB();

/** The corners that are gathered: [x, y, z], [r, g, b, a], [u, v, kind, phase] each. */
function gather() {
  const position = [];
  const tint = [];
  const more = [];
  const index = [];
  const add = (p, colour, alpha, extra) => {
    position.push(...p);
    tint.push(colour.r, colour.g, colour.b, alpha);
    more.push(...extra);
    return position.length / 3 - 1;
  };
  return { position, tint, more, index, add };
}

/** The engine's shafts over the whole canvas, fainter behind the name and the buttons. */
function beams(into, { edges, quiet }, light) {
  const colour = srgb(light.shaft);
  const wide = edges.right - edges.left;
  const top = edges.top + 0.4;
  const low = 0.7;
  const lean = (top - low) * 0.22;
  const list = BEAMS.map(([share, width, strength]) => {
    const x = edges.left + share * wide - lean * 0.5;
    const behind = quiet.side && (x + lean * 0.6) * quiet.side > quiet.from;
    return [x, width, lean, strength * (behind ? 0.45 : 1)];
  });
  const made = createShafts({ list, top, low, z: -1.6, alpha: SHAFT * light.beam });
  const { position, color } = /** @type {any} */ (made.mesh.geometry.attributes);
  const first = into.position.length / 3;
  for (let i = 0; i < position.count; i++) {
    into.add([position.getX(i), position.getY(i), position.getZ(i)], colour, color.getW(i), [0, 0, KIND.shaft, 0]);
  }
  for (const i of made.mesh.geometry.index.array) into.index.push(first + i);
  made.dispose();
}

/** A sheet just over the sand. @param {number} y */
function sheet(into, { edges }, light, y) {
  const colour = srgb(light.sand);
  const corners = [[edges.left, BACK], [edges.right, BACK], [edges.right, NEAR], [edges.left, NEAR]]
    .map(([x, z]) => into.add([x, y, z], colour, WEB * light.web, [0, 0, KIND.web, 0]));
  const [a, b, c, d] = corners;
  into.index.push(a, d, b, b, d, c);
}

/** Small things that drift behind Pip, more on a wider canvas. */
function motes(into, { edges }, light) {
  const colour = srgb(light.shaft);
  const next = random(29);
  const wide = edges.right - edges.left;
  const count = Math.round(Math.min(80, 12 + wide * 8));
  for (let n = 0; n < count; n++) {
    const p = [edges.left + next() * wide, 0.2 + next() * edges.top, -2.4 + next() * 1.6];
    const big = next() ** 3;
    const phase = next() * Math.PI * 2;
    const alpha = MOTE * (1 - big * 0.6) * Math.max(0.4, light.beam);
    const size = 0.6 + big * 1.6;
    const quad = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => into.add(p, colour, alpha, [u, v, KIND.mote + size, phase]));
    into.index.push(quad[0], quad[1], quad[2], quad[0], quad[2], quad[3]);
  }
}

/**
 * The geometry for a canvas and a place.
 * @param {{ place: string, edges: { left: number, right: number, top: number, bottom: number },
 *   quiet: { side: number, from: number }, floor: number }} view `edges` of the canvas in Pip's units,
 *   `quiet` where the name stands, `floor` the height of the sand
 */
export function lightGeometry(view) {
  const light = LIGHT[view.place] ?? LIGHT.reef;
  const into = gather();
  beams(into, view, light);
  sheet(into, view, light, view.floor);
  motes(into, view, light);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(into.position), 3));
  geometry.setAttribute('tint', new BufferAttribute(new Float32Array(into.tint), 4));
  geometry.setAttribute('more', new BufferAttribute(new Float32Array(into.more), 4));
  geometry.setIndex(into.index);
  return geometry;
}

/** Far to the left of every screen: drawn, and not seen. */
const AWAY = -1e4;

/**
 * The one drawing, on the start screen only. An old tablet gets none.
 * @param {import('three').Scene} scene
 * @param {boolean} old
 */
export function createWaterLight(scene, old) {
  if (old) return { steps: () => [], show() {}, place() {}, update() {}, dispose() {} };
  const web = webTexture();
  const material = new ShaderMaterial({
    uniforms: { time: { value: STILL }, web: { value: web }, part: { value: PART.all } },
    vertexShader, fragmentShader,
    transparent: true, depthWrite: false, toneMapped: false, blending: AdditiveBlending,
  });
  const mesh = new Mesh(new BufferGeometry(), material);
  mesh.name = 'water light';
  mesh.frustumCulled = false;
  // Before the soft shades, so that they lie over the light on the sand.
  mesh.renderOrder = -1;
  mesh.visible = false;
  mesh.position.x = AWAY;
  // In the copy and over it.
  mesh.layers.enable(LAYER.painted);
  mesh.onBeforeRender = (renderer, world, camera) => {
    material.uniforms.part.value = partFor(camera.layers.mask);
    material.uniformsNeedUpdate = true;
  };
  scene.add(mesh);
  let made = '';
  let ready = false;

  return {
    /** Before it is seen it is drawn once off the canvas, so that its program is made on its own. */
    steps: () => [() => { mesh.visible = true; }, () => { ready = true; }],
    /** Make it for this view, unless it is made already. @param {Parameters<typeof lightGeometry>[0]} view */
    show(view) {
      const key = JSON.stringify(view);
      if (key === made) return;
      made = key;
      mesh.geometry.dispose();
      mesh.geometry = lightGeometry(view);
    },
    /** @param {boolean} there Pip is up @param {boolean} plain on Battery saver */
    place(there, plain) {
      if (!ready) return;
      mesh.visible = there && !plain;
      mesh.position.x = 0;
    },
    /** @param {number} time seconds @param {boolean} calm */
    update(time, calm) {
      material.uniforms.time.value = calm ? STILL : STILL + time;
    },
    dispose() {
      mesh.removeFromParent();
      mesh.geometry.dispose();
      material.dispose();
      web.dispose();
    },
  };
}

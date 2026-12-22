/**
 * @file Small things that come and go: bubbles where wood lives or a piece plunges, sand that jumps
 * where something lands, and confetti for a feast. One draw call of small flat squares. Calm motion
 * has none of them.
 */

import {
  Color, InstancedBufferAttribute, InstancedMesh, Matrix4, PlaneGeometry, Quaternion, ShaderMaterial, Vector3,
} from 'three';

const MOST = 90;
const KIND = { bubble: 0, dot: 1, paper: 2 };
const SAND = ['#efd391', '#e5c27c', '#cdae72'];
const PAPER = ['#ff6f61', '#19b8d0', '#ffc531', '#a27be8', '#5fbf4d'];

const VERTEX = /* glsl */`
  attribute vec4 paint; // colour, kind
  attribute float fade;
  varying vec4 vPaint;
  varying float vFade;
  varying vec2 vAt;
  void main() {
    vPaint = paint;
    vFade = fade;
    vAt = position.xy * 2.0;
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4( position, 1.0 );
  }
`;

const FRAGMENT = /* glsl */`
  varying vec4 vPaint;
  varying float vFade;
  varying vec2 vAt;
  void main() {
    float d = length( vAt );
    float alpha = 1.0;
    if ( vPaint.w < 0.5 ) {
      float ring = smoothstep( 0.55, 0.72, d ) * ( 1.0 - smoothstep( 0.9, 1.0, d ) );
      float shine = 1.0 - smoothstep( 0.12, 0.26, length( vAt - vec2( -0.3, 0.3 ) ) );
      alpha = max( ring * 0.85, shine );
    } else if ( vPaint.w < 1.5 ) {
      alpha = 1.0 - smoothstep( 0.8, 1.0, d );
    }
    alpha *= vFade;
    if ( alpha < 0.02 ) discard;
    gl_FragColor = vec4( vPaint.rgb, alpha );
    #include <colorspace_fragment>
  }
`;

const matrix = new Matrix4();
const turn = new Quaternion();
const spot = new Vector3();
const size = new Vector3();
const AXIS = new Vector3(0, 0, 1);

export function createEffects() {
  const square = new PlaneGeometry(1, 1);
  square.deleteAttribute('uv');
  square.deleteAttribute('normal');
  const paints = new InstancedBufferAttribute(new Float32Array(MOST * 4), 4);
  const fades = new InstancedBufferAttribute(new Float32Array(MOST), 1);
  square.setAttribute('paint', paints);
  square.setAttribute('fade', fades);
  const material = new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false, toneMapped: false });
  const object = new InstancedMesh(square, material, MOST);
  object.name = 'effects';
  object.frustumCulled = false;
  object.renderOrder = 22;
  object.count = 0;
  object.visible = false;
  const colour = new Color();
  /** @type {any[]} */
  let parts = [];
  let calm = false;

  const between = (/** @type {number} */ a, /** @type {number} */ b) => a + Math.random() * (b - a);

  /** @param {Partial<{ x: number, y: number, z: number, vx: number, vy: number, pull: number, drag: number, long: number, r: number, spin: number, flat: number }> & { x: number, y: number, kind: number, colour: string }} part */
  function add(part) {
    if (parts.length >= MOST) parts.shift();
    colour.set(part.colour);
    parts.push({ z: 0.9, vx: 0, vy: 0, pull: 0, drag: 0, long: 1, r: 0.08, spin: 0, flat: 1, t: 0, rgb: [colour.r, colour.g, colour.b], ...part });
  }

  const bubble = (x, y, spread, rise) => add({
    x: x + between(-spread, spread), y: y + between(-spread, spread), vx: between(-0.25, 0.25), vy: between(0.3, 0.9) * rise,
    pull: 0.8 * rise, drag: 0.6, long: between(0.9, 1.7), r: between(0.04, 0.1), kind: KIND.bubble, colour: '#ffffff',
  });

  return {
    object,
    get busy() { return parts.length > 0; },
    setCalm(next) {
      calm = next;
      if (calm) this.clear();
    },
    clear() {
      parts = [];
      object.count = 0;
      object.visible = false;
    },
    /** One small bubble from a piece of wood. */
    breath(x, y) {
      if (!calm) add({ x, y, vy: 0.45, long: 1.6, r: between(0.035, 0.07), kind: KIND.bubble, colour: '#ffffff' });
    },
    /**
     * @param {'splash'|'glug'|'sand'|'pop'} what
     * @param {number} x @param {number} y
     */
    burst(what, x, y) {
      if (calm) return;
      if (what === 'splash' || what === 'pop') {
        for (let i = 0; i < (what === 'pop' ? 12 : 8); i += 1) bubble(x, y, what === 'pop' ? 0.25 : 0.45, 1);
        return;
      }
      for (let i = 0; i < 12; i += 1) {
        const side = between(-1, 1);
        add({
          x: x + side * 0.4, y: y + 0.05, z: 1, vx: side * between(0.6, 1.8), vy: between(0.6, what === 'sand' ? 2.6 : 1.4),
          pull: -7, drag: what === 'glug' ? 2.5 : 0.4, long: between(0.35, 0.65), r: between(0.05, 0.12), kind: KIND.dot, colour: SAND[i % SAND.length],
        });
      }
      if (what === 'glug') for (let i = 0; i < 4; i += 1) bubble(x, y + 0.1, 0.3, 0.8);
    },
    /** Paper from above, between these edges. */
    confetti(left, right, top) {
      if (calm) return;
      for (let i = 0; i < MOST; i += 1) {
        add({
          x: between(left, right), y: top + between(0, 4), z: between(1.5, 3), vx: between(-0.3, 0.3), vy: between(-2.6, -1.4),
          long: 3.6, r: between(0.09, 0.15), spin: between(2, 7), flat: 0.6, kind: KIND.paper, colour: PAPER[i % PAPER.length],
        });
      }
    },
    /** @param {number} dt */
    update(dt) {
      if (!parts.length) return;
      for (const p of parts) {
        p.t += dt;
        p.vy += p.pull * dt;
        const slow = Math.max(0, 1 - p.drag * dt);
        p.vx *= slow;
        p.vy *= slow;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
      parts = parts.filter((p) => p.t < p.long);
      parts.forEach((p, i) => {
        const grow = Math.min(1, p.t * 9);
        const flutter = p.spin ? Math.abs(Math.cos(p.t * p.spin)) * 0.9 + 0.1 : 1;
        turn.setFromAxisAngle(AXIS, p.spin ? Math.sin(p.t * p.spin * 0.6 + i) : 0);
        const wide = p.r * 2 * grow;
        matrix.compose(spot.set(p.x + (p.spin ? Math.sin(p.t * 3 + i) * 0.2 : 0), p.y, p.z), turn, size.set(wide * flutter, wide * p.flat, 1));
        object.setMatrixAt(i, matrix);
        paints.array.set([p.rgb[0], p.rgb[1], p.rgb[2], p.kind], i * 4);
        fades.array[i] = Math.min(1, (p.long - p.t) / (p.long * 0.35));
      });
      object.count = parts.length;
      object.visible = parts.length > 0;
      object.instanceMatrix.needsUpdate = true;
      paints.needsUpdate = true;
      fades.needsUpdate = true;
    },
    dispose() {
      square.dispose();
      material.dispose();
      object.dispose();
    },
  };
}

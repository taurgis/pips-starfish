/**
 * @file A few small bubbles that rise through the water: one draw call, moved in
 * the shader. Small and mostly at the sides, so that none looks like a hole or
 * like the bubble that holds a piece.
 */

import {
  InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, ShaderMaterial,
} from 'three';
import { FLOOR } from '../places/anchors.js';
import { water, WAVE_GLSL } from './water.js';

/** How many per quality. */
const BUBBLES = Object.freeze({ high: 18, balanced: 12, saver: 0 });
/** How far they rise before they start again. */
const SPAN = 10;

const vertexShader = /* glsl */`
	attribute vec4 seed;
	attribute float depth;
	uniform float uSeaY;
	uniform float uSeaTime;
	varying vec2 vUv;
	${WAVE_GLSL}
	void main() {
		float y = float( ${FLOOR} ) + mod( seed.y * float( ${SPAN} ) + uSeaTime * seed.z, float( ${SPAN} ) );
		float x = seed.x + sin( uSeaTime * 1.7 + seed.y * 40.0 ) * 0.07;
		// None above the surface.
		float size = seed.w * smoothstep( 0.05, 0.5, uSeaY + seaWave( x, uSeaTime ) - y );
		vUv = uv;
		gl_Position = projectionMatrix * viewMatrix * vec4( vec3( x, y, depth ) + vec3( position.xy * size, 0.0 ), 1.0 );
	}
`;

const fragmentShader = /* glsl */`
	varying vec2 vUv;
	void main() {
		vec2 p = vUv * 2.0 - 1.0;
		float d = length( p );
		float ring = smoothstep( 0.55, 0.75, d ) * ( 1.0 - smoothstep( 0.9, 1.0, d ) );
		float shine = 1.0 - smoothstep( 0.1, 0.25, length( p - vec2( -0.3, 0.3 ) ) );
		float alpha = max( ring * 0.6, shine * 0.8 ) + 0.06 * ( 1.0 - smoothstep( 0.9, 1.0, d ) );
		gl_FragColor = vec4( 1.0, 1.0, 1.0, alpha );
		#include <colorspace_fragment>
	}
`;

/** The same bubbles on every visit: x, start, speed, size and depth. */
function seeds(count) {
  const seed = new Float32Array(count * 4);
  const depth = new Float32Array(count);
  const part = (i, step) => (i * step) % 1;
  for (let i = 0; i < count; i++) {
    const side = i % 2 ? 1 : -1;
    // Two of every three rise beside the wall, the third in front of it, smaller.
    const front = i % 3 === 2;
    const x = front ? side * part(i + 1, 0.618) * 2.6 : side * (2.9 + part(i + 1, 0.618) * 4);
    seed.set([x, part(i + 1, 0.754), 0.3 + part(i + 1, 0.569) * 0.35, (front ? 0.07 : 0.11) + part(i + 1, 0.391) * 0.09], i * 4);
    depth[i] = front ? 0.45 : -0.4 + part(i + 1, 0.213);
  }
  return { seed, depth };
}

/** @param {import('../../contracts.js').QualityPreset} preset @returns {Mesh | null} */
export function createBubbles(preset) {
  const count = BUBBLES[preset];
  if (!count) return null;
  const quad = new PlaneGeometry(1, 1);
  const geometry = new InstancedBufferGeometry();
  geometry.index = quad.index;
  geometry.setAttribute('position', quad.getAttribute('position'));
  geometry.setAttribute('uv', quad.getAttribute('uv'));
  const { seed, depth } = seeds(count);
  geometry.setAttribute('seed', new InstancedBufferAttribute(seed, 4));
  geometry.setAttribute('depth', new InstancedBufferAttribute(depth, 1));
  geometry.instanceCount = count;
  const material = new ShaderMaterial({
    uniforms: { uSeaY: water.uSeaY, uSeaTime: water.uSeaTime },
    vertexShader, fragmentShader, transparent: true, depthWrite: false, toneMapped: false,
  });
  const mesh = new Mesh(geometry, material);
  mesh.name = 'bubbles';
  mesh.renderOrder = 21;
  mesh.frustumCulled = false;
  return mesh;
}

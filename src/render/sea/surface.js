/**
 * @file The surface of the sea where it crosses the board: a narrow band of foam
 * that waves a little and rises and falls with the tide. See-through, but thin.
 */

import {
  BufferAttribute, BufferGeometry, Color, Mesh, ShaderMaterial,
} from 'three';
import { water, WAVE_GLSL } from './water.js';

/** In front of the wall and the pieces, behind a starfish that is being carried. */
const Z = 0.6;
const HALF_WIDE = 16;
/** Pieces of the band, per quality: the waves stay round with fewer. */
const STEPS = { high: 160, balanced: 160, saver: 80 };
/** From top to bottom: height against the line, how much it covers, and foam (1) or water (0). */
const ROWS = [[0.05, 0, 1], [0.028, 0.95, 1], [-0.028, 0.9, 1], [-0.06, 0.36, 0], [-0.36, 0, 0]];

const vertexShader = /* glsl */`
	attribute vec3 row;
	uniform float uSeaY;
	uniform float uSeaTime;
	varying vec2 vTone;
	${WAVE_GLSL}
	void main() {
		float y = uSeaY + seaWave( position.x, uSeaTime ) + row.x;
		// Nearer than the board: drawn where the line on the board is seen.
		y = cameraPosition.y + ( y - cameraPosition.y ) * ( ( cameraPosition.z - position.z ) / cameraPosition.z );
		vTone = row.yz;
		gl_Position = projectionMatrix * viewMatrix * vec4( position.x, y, position.z, 1.0 );
	}
`;

const fragmentShader = /* glsl */`
	uniform vec3 uShallow;
	varying vec2 vTone;
	void main() {
		gl_FragColor = vec4( mix( uShallow, vec3( 1.0 ), vTone.y ), vTone.x );
		#include <colorspace_fragment>
	}
`;

function band(steps) {
  const positions = [];
  const rows = [];
  const index = [];
  for (let i = 0; i <= steps; i++) {
    const x = -HALF_WIDE + (2 * HALF_WIDE * i) / steps;
    for (const row of ROWS) {
      positions.push(x, 0, Z);
      rows.push(...row);
    }
  }
  for (let i = 0; i < steps; i++) {
    for (let j = 0; j < ROWS.length - 1; j++) {
      const a = i * ROWS.length + j;
      const b = a + ROWS.length;
      index.push(a, a + 1, b + 1, a, b + 1, b);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute('row', new BufferAttribute(new Float32Array(rows), 3));
  geometry.setIndex(index);
  return geometry;
}

/** @param {import('../../contracts.js').QualityPreset} preset */
export function createSurface(preset) {
  const uniforms = { uSeaY: water.uSeaY, uSeaTime: water.uSeaTime, uShallow: { value: new Color() } };
  // Over everything: it is the water's edge that passes in front of the board, and
  // at ebb it lies lower than the sand.
  const material = new ShaderMaterial({
    uniforms, vertexShader, fragmentShader, transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
  });
  const mesh = new Mesh(band(STEPS[preset]), material);
  mesh.name = 'surface';
  mesh.renderOrder = 20;
  // Its place is worked out in the shader.
  mesh.frustumCulled = false;

  return {
    mesh,
    /** @param {import('../../contracts.js').Place['sea']} sea */
    look(sea) {
      uniforms.uShallow.value.setHex(sea.shallow);
    },
  };
}

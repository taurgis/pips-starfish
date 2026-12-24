/**
 * @file The water of the sea, as far as materials know it. There is no sheet of
 * water over the screen: what lies below the waterline is coloured by its own
 * material, and the height of the sea is one number for all of them.
 *
 * `wet(material)` teaches a material that. `soak(object)` puts everything under
 * `object` that uses a shared material of the engine on the wet twin of it, so
 * that figures, animals and Pip need nothing of their own. The twins are not the
 * engine's materials: the start screen stays dry.
 */

import { Color } from 'three';
import { plainMaterial, tintedMaterial } from '../engine/materials.js';

/** A height that nothing lies below: no sea. */
export const DRY = -1000;

/**
 * How high the sea stands. At flood it is above the top of the picture, at ebb
 * just under the sand, so that its edge is still seen at the bottom.
 */
export const TIDE = Object.freeze({ flood: 7.5, ebb: -4.6 });

/** Shared by every wet material: one number moves them all. */
export const water = {
  uSeaY: { value: DRY },
  uSeaTint: { value: new Color(0x45aec2) },
  uSeaTime: { value: 0 },
};

/** A day of waves, after which the clock starts again without being seen. */
const LOOP = 20000 * Math.PI;

/** The waves, the light on the sand and the weeds move on by `dt` seconds. */
export function passTime(dt) {
  water.uSeaTime.value = (water.uSeaTime.value + dt) % LOOP;
}

/** The small waves of the waterline, the same for materials, surface and sky. */
export const WAVE_GLSL = /* glsl */`
float seaWave( const in float x, const in float t ) {
	return sin( x * 1.9 + t * 1.3 ) * 0.045 + sin( x * 0.83 - t * 0.8 ) * 0.035;
}
`;

const vertexGlsl = /* glsl */`
	vec4 seaAt = vec4( transformed, 1.0 );
	#ifdef USE_INSTANCING
		seaAt = instanceMatrix * seaAt;
	#endif
	vSeaAt = ( modelMatrix * seaAt ).xyz;
`;

/*
 * The sand slopes down to the back: the line used for a point rises with its z,
 * so that at ebb the water leaves the front of the sand first and stays far away.
 */
const fragmentGlsl = /* glsl */`
	{
		float above = uSeaY + seaWave( vSeaAt.x, uSeaTime ) - vSeaAt.y - 0.1 * clamp( vSeaAt.z, -9.0, 6.0 );
		float under = smoothstep( -0.02, 0.02, above );
		float away = clamp( ( -vSeaAt.z - 0.6 ) * 0.1, 0.0, 1.0 );
		vec3 wetColour = gl_FragColor.rgb * vec3( 0.9, 0.99, 1.03 );
		wetColour = mix( wetColour, uSeaTint, SEA_TINT + 0.58 * away );
		gl_FragColor.rgb = mix( gl_FragColor.rgb, wetColour, under );
		// the bright lip where the surface touches
		gl_FragColor.rgb += vec3( 0.22 ) * ( 1.0 - smoothstep( 0.0, 0.08, abs( above ) ) );
		#ifdef SEA_GLINTS
			vec2 g = vSeaAt.xz * vec2( 2.3, 1.7 );
			float glint = sin( g.x + sin( g.y + uSeaTime * 0.7 ) ) * sin( g.y * 1.3 - uSeaTime * 0.6 + sin( g.x * 0.7 ) );
			gl_FragColor.rgb += vec3( SEA_GLINTS ) * under * smoothstep( 0.45, 0.95, glint );
		#endif
	}
`;

/**
 * Colour what lies below the waterline, on top of what the material did before.
 * `glints`: moving light, for the sand; a number says how strong.
 *
 * @template {import('three').Material} M
 * @param {M} material
 * @param {{ glints?: boolean | number }} [options]
 * @returns {M} the same material
 */
export function wet(material, { glints = false } = {}) {
  if (material.userData.wet) return material;
  const before = material.onBeforeCompile;
  // Asked before `onBeforeCompile` changes: the default key is its source.
  const shine = Number(glints === true ? 0.09 : glints);
  const key = `${material.customProgramCacheKey()}|sea${shine ? `+glints${shine}` : ''}`;
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer);
    Object.assign(shader.uniforms, water);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSeaAt;')
      .replace('#include <project_vertex>', `#include <project_vertex>\n${vertexGlsl}`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
#define SEA_TINT ${shine ? '0.2' : '0.1'}
${shine ? `#define SEA_GLINTS ${shine.toFixed(3)}` : ''}
uniform float uSeaY;
uniform vec3 uSeaTint;
uniform float uSeaTime;
varying vec3 vSeaAt;
${WAVE_GLSL}`)
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>\n${fragmentGlsl}`);
  };
  material.customProgramCacheKey = () => key;
  material.userData.wet = true;
  return material;
}

/** The wet twin of each shared material of the engine, made when first asked for. */
const twins = new Map();

function twinOf(material) {
  if (material !== plainMaterial && material !== tintedMaterial) return material;
  let twin = twins.get(material);
  if (!twin) {
    twin = material.clone();
    // A clone does not take these along.
    twin.onBeforeCompile = material.onBeforeCompile;
    twin.customProgramCacheKey = material.customProgramCacheKey;
    twins.set(material, wet(twin));
  }
  return twin;
}

/**
 * Everything under `object` that wears a shared material of the engine gets its
 * wet twin. Ink lines and materials of a module's own stay: those call `wet`.
 *
 * @template {import('three').Object3D} T
 * @param {T} object
 * @returns {T} the same object
 */
export function soak(object) {
  object.traverse((node) => {
    const mesh = /** @type {any} */ (node);
    if (mesh.material && !Array.isArray(mesh.material)) mesh.material = twinOf(mesh.material);
  });
  return object;
}

/**
 * @file The bottom of the sea far off, painted for depth. One drawing without a
 * lamp for each place: rises one behind another that fade into the water. It
 * knows the sea by the same numbers as the backdrop of the board (`flat`: seen by
 * a camera without perspective, as on the start screen).
 */

import { BufferGeometry, Color, Mesh, ShaderMaterial, Vector3 } from 'three';
import { MOON_GLSL } from '../sea/moon.js';
import { water, WAVE_GLSL } from '../sea/water.js';
import { arch, branches, dome, post, ribbon, rise, soup, spike } from './paint.js';
import { LANDS } from './recipes.js';

const vertexShader = /* glsl */`
	attribute float haze;
	varying vec3 vAt; varying vec2 vPlain; varying vec3 vColour; varying float vHaze;
	void main() {
		vec4 at = modelMatrix * vec4( position, 1.0 );
		vAt = at.xyz; vPlain = position.xy; vColour = color; vHaze = haze;
		gl_Position = projectionMatrix * viewMatrix * at;
	}
`;
const fragmentShader = /* glsl */`
	uniform float uSeaY; uniform float uSeaTime;
	uniform vec3 uDeep; uniform vec3 uShallow; uniform vec3 uAir; uniform vec3 uSky; uniform float uFlat;
	varying vec3 vAt; varying vec2 vPlain; varying vec3 vColour; varying float vHaze;
	${WAVE_GLSL}
	${MOON_GLSL}
	void main() {
		// The same height on the plane of the board as the backdrop uses, so that the waterlines meet.
		vec2 p = mix( cameraPosition.xy + ( vAt.xy - cameraPosition.xy ) * ( cameraPosition.z / ( cameraPosition.z - vAt.z ) ), vPlain, uFlat );
		float above = uSeaY + seaWave( p.x, uSeaTime ) - p.y;
		vec3 sea = mix( uShallow, uDeep, smoothstep( 0.5, 11.0, above ) );
		// Light that wanders over what is near.
		float glint = sin( p.x * 3.1 + sin( p.y * 4.3 + uSeaTime * 0.7 ) ) * sin( p.y * 5.0 - uSeaTime * 0.5 + sin( p.x * 1.7 ) );
		vec3 under = vColour * mix( vec3( 1.0 ), uShallow * 1.35, 0.45 ) + 0.07 * smoothstep( 0.35, 0.95, glint ) * ( 1.0 - vHaze );
		under = mix( under, mix( sea, uShallow, 0.16 ), vHaze );
		vec3 air = mix( uAir, uSky, smoothstep( -2.4, 4.6, p.y ) );
		vec3 dry = mix( vColour, air, vHaze * 0.85 );
		vec4 moon = moonAt( p );
		dry = mix( dry, moon.rgb, moon.a );
		under = mix( under, moon.rgb, 0.3 * moon.a );
		gl_FragColor = vec4( mix( dry, under, smoothstep( -0.02, 0.02, above ) ), 1.0 );
		#include <colorspace_fragment>
	}
`;

/** Where the three rises lie, from near to far. */
const LIE = { z: [-6.6, -9.2, -12], deep: 1.6, lift: [0, 0.35, 0.8], k: [1, 1.2, 1.5] };
const HAZE = [0.3, 0.56, 0.78];

/**
 * Everything far off in a place, as one shape, made a rise a step.
 * @param {string} name
 * @param {{ floor?: number, wide?: number, step?: number, near?: number, veil?: (x: number) => number }} [options]
 *   `near`: what stands off to a side comes this much closer to the middle, and is a little
 *   clearer. `veil`: more water in front of what stands at `x`, where the screen should stay calm.
 */
export function landSteps(name, { floor = -4, wide = 24, step = 0.55, near = 0, veil = () => 0 } = {}) {
  const made = soup();
  const put = ({ kind, colour, lean = 0, glow = null, wide: thick = 0.12 }, s, at, h, k = 1) => {
    if (kind === 'dome') dome(made, at, [s, s * 0.8], colour, h);
    if (kind === 'branches') branches(made, at, s, colour, h);
    if (kind === 'spike') {
      spike(made, at, [s * 0.36, s * 1.25], colour, h, s * 0.12);
      spike(made, [at[0] + s * 0.4, at[1], at[2] + 0.1], [s * 0.24, s * 0.7], colour, h);
    }
    if (kind === 'ribbon') ribbon(made, at, [0.13 + s * 0.03, s], colour, h, at[0]);
    if (kind === 'arch') arch(made, at, [s, s * 0.85], colour, h);
    if (kind === 'post') post(made, at, [thick * k, s], colour, h, lean, glow);
  };
  const pull = (x) => x - Math.sign(x) * Math.min(near, Math.abs(x) * 0.6);
  // Near first: what lies in front is drawn first and nothing is worked out twice.
  const steps = LANDS[name].rises.map((entry, n) => () => {
    const h = near ? HAZE[n] * 0.72 : HAZE[n];
    const z = LIE.z[n];
    const crest = (x) => entry.crest(x) + LIE.lift[n];
    for (const what of entry.things) {
      const x = pull(what.x) * LIE.k[n];
      put(what, what.size * LIE.k[n], [x, crest(x) - 0.25, z - LIE.deep * 0.6], Math.min(0.92, h + veil(x)), LIE.k[n]);
    }
    rise(made, { ...entry, crest, z, deep: LIE.deep, haze: h, veil, wide, step }, floor, n * 3.1);
  });
  return { steps, build: () => made.build() };
}

/** The same in one go. @param {string} name @param {Parameters<typeof landSteps>[1]} [options] */
export function landGeometry(name, options) {
  const { steps, build } = landSteps(name, options);
  for (const run of steps) run();
  return build();
}

/** @param {{ flat?: boolean, moon?: Record<string, { value: any }> }} [options]  `moon`: uniforms of the backdrop; without them there is none. */
export function landMaterial({ flat = false, moon = { uMoon: { value: new Vector3() }, uMoonShows: { value: 0 } } } = {}) {
  const colour = () => ({ value: new Color() });
  const uniforms = { uSeaY: water.uSeaY, uSeaTime: water.uSeaTime, uDeep: colour(), uShallow: colour(), uAir: colour(), uSky: colour(), uFlat: { value: flat ? 1 : 0 }, ...moon };
  const material = new ShaderMaterial({ uniforms, vertexShader, fragmentShader, vertexColors: true, toneMapped: false });
  return {
    material,
    uniforms,
    look(sea) {
      uniforms.uDeep.value.setHex(sea.deep);
      uniforms.uShallow.value.setHex(sea.shallow);
      uniforms.uAir.value.setHex(sea.air);
      uniforms.uSky.value.setHex(sea.sky ?? sea.air);
    },
  };
}

/**
 * The far bottom behind a board, in the sea (render/sea), on High and Balanced.
 * Each place is painted once, a rise a step when it is asked for ahead, and kept.
 * @param {{ mesh: import('three').Mesh, moon: Record<string, { value: any }> }} backdrop
 */
export function createLand(backdrop) {
  const { material, look } = landMaterial({ moon: backdrop.moon });
  const mesh = new Mesh(new BufferGeometry(), material);
  mesh.name = 'land';
  // It comes before the backdrop, so it asks the same where the moon hangs.
  mesh.onBeforeRender = backdrop.mesh.onBeforeRender;
  // After the things of the board, so that only what they leave free is worked out, and before the backdrop.
  mesh.renderOrder = 9;
  mesh.frustumCulled = false;
  /** @type {Map<string, import('three').BufferGeometry>} */
  const painted = new Map();

  /** What it takes to paint the land of this place; nothing when it is painted. */
  function steps(name) {
    if (painted.has(name)) return [];
    const land = landSteps(name);
    return [...land.steps, () => { if (!painted.has(name)) painted.set(name, land.build()); }];
  }

  return {
    mesh,
    steps,
    /** @param {import('../../contracts.js').Place} place */
    look(place) {
      look(place.sea);
      for (const run of steps(place.name)) run();
      mesh.geometry = painted.get(place.name);
    },
    /** The one on the mesh is freed with the mesh, by the sea. */
    dispose() {
      for (const geometry of painted.values()) if (geometry !== mesh.geometry) geometry.dispose();
      painted.clear();
    },
  };
}

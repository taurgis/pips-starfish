/**
 * @file What is seen behind everything: the sky with the moon and far sand, and
 * below the waterline the open sea with rays of light and a far reef. One opaque
 * plane, so nothing see-through and one draw call. It is drawn after the other
 * solid things, so that only the pixels they leave free are worked out.
 *
 * All of it is laid out on the plane of the board, as seen from the camera, so
 * that the waterline here meets the one on the wall.
 */

import { Color, Mesh, PlaneGeometry, ShaderMaterial, Vector3 } from 'three';
import { moonSpot } from '../places/anchors.js';
import { water, WAVE_GLSL } from './water.js';

/** Far back, and large enough for a very wide or very tall screen. */
const Z = -16;

const vertexShader = /* glsl */`
	varying vec3 vAt;
	void main() {
		vec4 at = modelMatrix * vec4( position, 1.0 );
		vAt = at.xyz;
		gl_Position = projectionMatrix * viewMatrix * at;
	}
`;

const fragmentShader = /* glsl */`
	uniform float uSeaY;
	uniform float uSeaTime;
	uniform vec3 uDeep;
	uniform vec3 uShallow;
	uniform vec3 uAir;
	uniform vec3 uSky;
	uniform vec3 uFar;
	uniform vec3 uMoon;
	uniform float uMoonShows;
	varying vec3 vAt;
	${WAVE_GLSL}

	// 1 below the edge y = top, with a soft pixel or two.
	float below( float y, float top ) { return 1.0 - smoothstep( top - 0.015, top + 0.015, y ); }
	float disc( vec2 p, vec2 c, float r ) { return 1.0 - smoothstep( r - 0.015, r + 0.015, length( p - c ) ); }

	void main() {
		vec2 p = cameraPosition.xy + ( vAt.xy - cameraPosition.xy ) * ( cameraPosition.z / ( cameraPosition.z - vAt.z ) );
		float above = uSeaY + seaWave( p.x, uSeaTime ) - p.y;

		vec3 moon = vec3( 1.0, 0.98, 0.87 );
		// the face of the moon, in shares of its radius
		vec2 m = ( p - uMoon.xy ) / uMoon.z;
		float craters = max( max( disc( m, vec2( 0.28, 0.25 ), 0.18 ), disc( m, vec2( -0.32, -0.05 ), 0.22 ) ), disc( m, vec2( 0.15, -0.4 ), 0.12 ) );
		moon = mix( moon, vec3( 0.86, 0.76, 0.55 ), craters );
		float onMoon = disc( p, uMoon.xy, uMoon.z ) * uMoonShows;

		// the air: sky, moon, the sea far out and two rows of sand
		vec3 air = mix( uAir, uSky, smoothstep( -2.4, 4.6, p.y ) );
		air = mix( air, moon, onMoon );
		air = mix( air, mix( uShallow, uAir, 0.3 ), below( p.y, -2.35 ) );
		air = mix( air, vec3( 1.0 ), 0.6 * below( p.y, -2.35 ) * ( 1.0 - below( p.y, -2.4 ) ) );
		float far1 = -2.75 + sin( p.x * 0.55 + 1.0 ) * 0.28 + sin( p.x * 1.27 ) * 0.09;
		float far2 = -3.15 + sin( p.x * 0.75 + 4.0 ) * 0.24 + sin( p.x * 1.73 ) * 0.07;
		air = mix( air, mix( uFar, uAir, 0.45 ), below( p.y, far1 ) );
		air = mix( air, uFar, below( p.y, far2 ) );

		// the sea: lighter near its surface, rays that sway, a far reef
		vec3 sea = mix( uShallow, uDeep, smoothstep( 0.5, 11.0, above ) );
		float u = p.x - p.y * 0.26;
		float ray = sin( u * 1.9 + uSeaTime * 0.23 ) * sin( u * 0.77 - uSeaTime * 0.16 + 1.3 );
		sea += vec3( 0.09 ) * smoothstep( 0.2, 0.9, ray ) * smoothstep( 0.0, 1.5, above ) * ( 1.0 - smoothstep( 4.0, 12.0, above ) );
		sea = mix( sea, moon, 0.3 * onMoon );
		float reef1 = -2.45 + abs( sin( p.x * 1.15 + 0.4 ) ) * 0.42 + sin( p.x * 0.47 ) * 0.34;
		float reef2 = -3.3 + abs( sin( p.x * 1.7 + 2.0 ) ) * 0.3 + sin( p.x * 0.71 + 2.0 ) * 0.22;
		sea = mix( sea, mix( sea, uDeep, 0.6 ), below( p.y, reef1 ) );
		sea = mix( sea, mix( sea, uDeep, 0.8 ), below( p.y, reef2 ) );

		vec3 colour = mix( air, sea, smoothstep( -0.02, 0.02, above ) );
		colour = mix( colour, vec3( 1.0 ), 0.55 * ( 1.0 - smoothstep( 0.02, 0.07, abs( above - 0.03 ) ) ) );
		gl_FragColor = vec4( colour, 1.0 );
		#include <colorspace_fragment>
	}
`;

export function createBackdrop() {
  const colour = () => ({ value: new Color() });
  const uniforms = {
    uSeaY: water.uSeaY,
    uSeaTime: water.uSeaTime,
    uDeep: colour(),
    uShallow: colour(),
    uAir: colour(),
    uSky: colour(),
    uFar: colour(),
    uMoon: { value: new Vector3(...moonSpot(0.5)) },
    uMoonShows: { value: 1 },
  };
  const material = new ShaderMaterial({ uniforms, vertexShader, fragmentShader, toneMapped: false });
  const mesh = new Mesh(new PlaneGeometry(90, 64), material);
  mesh.name = 'backdrop';
  mesh.position.z = Z;
  mesh.renderOrder = 10;
  mesh.frustumCulled = false;
  mesh.onBeforeRender = (_renderer, _scene, camera) => {
    uniforms.uMoon.value.set(...moonSpot(/** @type {any} */ (camera).aspect));
  };

  return {
    mesh,
    /** @param {import('../../contracts.js').Place['sea']} sea */
    look(sea) {
      uniforms.uDeep.value.setHex(sea.deep);
      uniforms.uShallow.value.setHex(sea.shallow);
      uniforms.uAir.value.setHex(sea.air);
      if (sea.sky === undefined) uniforms.uSky.value.setHex(sea.air).lerp(uniforms.uShallow.value, 0.4);
      else uniforms.uSky.value.setHex(sea.sky);
      uniforms.uFar.value.setHex(sea.far ?? 0xe6c48c);
      uniforms.uMoonShows.value = sea.tides ? 1 : 0;
    },
  };
}

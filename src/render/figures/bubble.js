/**
 * @file The big bubble that holds up a piece of iron: clear in the middle, a broad white skin with a
 * line of ink round it and a shine on it, so that it reads in grey and against iron, wall and water.
 * One instanced mesh of flat squares for all of them, drawn by arithmetic. It is not coloured by the
 * water: it is made of what is above it.
 */

import {
  Color, DynamicDrawUsage, InstancedBufferAttribute, InstancedMesh, Matrix4, PlaneGeometry, Quaternion,
  ShaderMaterial, Vector3,
} from 'three';
import { INK } from '../../shared/colors.js';

/** The radius of a bubble, in world units. */
const BUBBLE = 0.46;

const VERTEX = /* glsl */`
  attribute float shake; // how much it wobbles, 0 to 1
  varying vec2 vAt;
  varying float vShake;
  void main() {
    vAt = position.xy * 2.0;
    vShake = shake;
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4( position, 1.0 );
  }
`;

const FRAGMENT = /* glsl */`
  uniform vec3 uInk;
  uniform float uTime;
  varying vec2 vAt;
  varying float vShake;

  float band( float d, float from, float to ) {
    float soft = fwidth( d ) * 0.8;
    return smoothstep( from - soft, from + soft, d ) - smoothstep( to - soft, to + soft, d );
  }

  void main() {
    float a = atan( vAt.y, vAt.x );
    // The skin is never quite round.
    float d = length( vAt ) * ( 1.0 + vShake * ( 0.022 * sin( 3.0 * a + uTime * 3.1 ) + 0.014 * sin( 2.0 * a - uTime * 4.3 ) ) );
    if ( d > 0.98 ) discard;
    float fill = 0.1 + 0.34 * smoothstep( 0.45, 0.84, d );
    vec3 colour = vec3( 0.86, 0.98, 1.0 );
    float alpha = fill;
    float skin = band( d, 0.8, 0.905 );
    colour = mix( colour, vec3( 1.0 ), skin );
    alpha = max( alpha, skin * 0.96 );
    float edge = band( d, 0.905, 0.975 );
    colour = mix( colour, uInk, edge );
    alpha = max( alpha, edge * 0.9 );
    // The window that shines on it, up to the left, and a dot down to the right.
    float window_ = band( d, 0.55, 0.69 ) * smoothstep( 0.55, 0.3, abs( a - 2.35 ) );
    float dot_ = 1.0 - smoothstep( 0.07, 0.11, length( vAt - vec2( 0.4, -0.4 ) ) );
    float shine = max( window_, dot_ );
    colour = mix( colour, vec3( 1.0 ), shine );
    alpha = max( alpha, shine * 0.95 );
    gl_FragColor = vec4( colour, alpha );
    #include <colorspace_fragment>
  }
`;

/** Shared, so that its program is made once. */
const material = new ShaderMaterial({
  uniforms: { uInk: { value: new Color(INK) }, uTime: { value: 0 } },
  vertexShader: VERTEX,
  fragmentShader: FRAGMENT,
  transparent: true,
  depthWrite: false,
});

const matrix = new Matrix4();
const spot = new Vector3();
const size = new Vector3();
const straight = new Quaternion();

/**
 * Up to `most` bubbles. Each frame: `begin(seconds)`, `add` for each one, `end()`.
 * @param {number} most
 */
export function createBubble(most) {
  const square = new PlaneGeometry(1, 1);
  square.deleteAttribute('uv');
  square.deleteAttribute('normal');
  const shakes = new InstancedBufferAttribute(new Float32Array(most), 1);
  shakes.setUsage(DynamicDrawUsage);
  square.setAttribute('shake', shakes);
  const object = new InstancedMesh(square, material, most);
  object.name = 'bubbles of iron';
  object.frustumCulled = false;
  object.instanceMatrix.setUsage(DynamicDrawUsage);
  object.count = 0;
  object.visible = false;
  let count = 0;

  return {
    object,
    /** @param {number} seconds the clock of the wobble */
    begin(seconds) {
      material.uniforms.uTime.value = seconds;
      count = 0;
    },
    /** One bubble: its middle, how wide and high in radii, and how much it wobbles. */
    add(x, y, z, wide, high, shake) {
      if (count >= most || wide <= 0.01) return;
      spot.set(x, y, z + count * 0.002);
      size.set(wide * 2 * BUBBLE, high * 2 * BUBBLE, 1);
      object.setMatrixAt(count, matrix.compose(spot, straight, size));
      shakes.setX(count, shake);
      count += 1;
    },
    end() {
      object.count = count;
      object.visible = count > 0;
      object.instanceMatrix.needsUpdate = true;
      shakes.needsUpdate = true;
    },
    dispose() {
      square.dispose();
      object.dispose();
    },
  };
}

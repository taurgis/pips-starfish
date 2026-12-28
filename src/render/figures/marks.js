/**
 * @file What tells the child where to tap: the ring of a hole she can go to, the glow of a piece
 * and the halo of a starfish that help points at, and the hand that taps. The rings, glows and
 * ripples are one mesh of flat squares, drawn by arithmetic; the hand is a small figure.
 */

import {
  Color, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, PlaneGeometry, Quaternion,
  ShaderMaterial, Vector3,
} from 'three';
import { where } from '../../core/shape.js';
import { INK } from '../../shared/colors.js';
import { actorInk, plainMaterial } from '../engine/materials.js';
import { handGeometry, HAND_RAISE } from './hand-shape.js';
import { pieceDepth, ringDepth, starDepth, topDepth } from './layout.js';
import { localShape } from './piece-outline.js';
import { inSight } from './sight.js';

/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */
/** @typedef {import('../../contracts.js').Piece} Piece */
/** @typedef {import('../../contracts.js').Pose} Pose */
/**
 * @typedef {{ x: number, y: number, face?: number }} Spot
 * @typedef {{ rings?: (Spot & { over?: boolean, r?: number })[], halo?: Spot | null,
 *             glow?: { piece: Piece, pose: Pose, index: number } | null,
 *             hand?: Spot | null }} Marks
 *  `rings`: the holes she can go to, `over` for the one she is above, `r` for one that is wider. `halo`: round the starfish (or
 *  whatever) that help points at. `glow`: the piece that can go next, `index` its place in the level.
 *  `hand`: tap here. `face`: how deep lies what the sign is seen on (`sight.js`).
 */

const KIND = { ring: 0, over: 1, halo: 2, glow: 3, ripple: 4 };
/** Rings for 11 holes, a halo, the parts of one glow and a ripple. */
const MOST = 24;
/** Seconds of one tap of the hand. */
const TAP = 1.2;
/** The finger lands a little under the point, so that it never covers a face. */
const UNDER = [0.07, -0.18];

const VERTEX = /* glsl */`
  attribute vec4 mark; // kind, half length of the middle line, radius, strength
  varying vec4 vMark;
  varying vec2 vAt;
  void main() {
    vMark = mark;
    float room = mark.z + 0.24;
    vAt = position.xy * 2.0 * vec2( mark.y + room, room );
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4( vAt, 0.0, 1.0 );
  }
`;

const FRAGMENT = /* glsl */`
  uniform vec3 uInk;
  uniform vec3 uWhite;
  uniform vec3 uGreen;
  uniform vec3 uWarm;
  uniform float uTime;
  varying vec4 vMark;
  varying vec2 vAt;

  float band( float d, float from, float to ) {
    float soft = fwidth( d ) * 0.8;
    return smoothstep( from - soft, from + soft, d ) - smoothstep( to - soft, to + soft, d );
  }

  void main() {
    int kind = int( vMark.x + 0.5 );
    float d = length( vec2( max( abs( vAt.x ) - vMark.y, 0.0 ), vAt.y ) );
    float r = vMark.z;
    float beat = 0.5 + 0.5 * sin( uTime * 4.0 );
    vec3 colour = uWhite;
    float alpha = 0.0;
    if ( kind < 2 ) {
      // A broad white ring with a green one inside and ink at both edges: it reads in grey too.
      float grow = kind == 1 ? 0.07 : 0.025 * beat;
      float out_ = r + grow;
      float white = band( d, out_ - 0.17, out_ - 0.02 );
      float green = band( d, out_ - 0.125, out_ - 0.06 );
      float edge = max( band( d, out_ - 0.02, out_ + 0.015 ), band( d, out_ - 0.2, out_ - 0.17 ) );
      colour = mix( uWhite, uGreen, green );
      colour = mix( colour, uInk, edge );
      alpha = max( white, edge );
      if ( kind == 1 ) {
        float disc = 1.0 - smoothstep( out_ - 0.22, out_ - 0.2, d );
        colour = mix( colour, uGreen, disc * ( 1.0 - alpha ) );
        alpha = max( alpha, disc * 0.6 );
      }
    } else if ( kind == 4 ) {
      float out_ = 0.12 + r * ( 1.0 - vMark.w );
      alpha = band( d, out_ - 0.05, out_ ) * vMark.w;
      float edge = band( d, out_, out_ + 0.025 ) * vMark.w;
      colour = mix( uWhite, uInk, edge / max( alpha + edge, 0.001 ) );
      alpha = max( alpha, edge );
    } else {
      // A warm light that spills from under the thing, with a bright rim round it.
      float spread = 1.0 - smoothstep( r - 0.06, r + 0.22, d );
      float rim = band( d, r + 0.015, r + 0.05 + 0.025 * beat );
      colour = mix( uWarm, uWhite, rim * 0.7 );
      alpha = max( spread * ( 0.6 + 0.35 * beat ), rim * 0.85 ) * vMark.w;
    }
    if ( alpha < 0.01 ) discard;
    gl_FragColor = vec4( colour, alpha );
    #include <colorspace_fragment>
  }
`;

const matrix = new Matrix4();
const turn = new Quaternion();
const spot = new Vector3();
const ONE = new Vector3(1, 1, 1);
const UP = new Vector3(0, 0, 1);

/** @param {{ preset?: QualityPreset }} [options] */
export function createMarks({ preset = 'balanced' } = {}) {
  const group = new Group();
  group.name = 'marks';
  let quality = preset;
  let calm = false;
  let pieces = 3;
  let time = 0;
  let tap = 0;
  /** @type {Marks} */
  let marks = {};
  /** The camera, or null: then a sign lies where it is said to be. @type {import('./sight.js').Eye|null} */
  let eye = null;

  const square = new PlaneGeometry(1, 1);
  square.deleteAttribute('uv');
  square.deleteAttribute('normal');
  const params = new InstancedBufferAttribute(new Float32Array(MOST * 4), 4);
  square.setAttribute('mark', params);
  const material = new ShaderMaterial({
    uniforms: {
      uInk: { value: new Color(INK) },
      uWhite: { value: new Color('#ffffff') },
      uGreen: { value: new Color('#2fbf6a') },
      uWarm: { value: new Color('#ffd23a') },
      uTime: { value: 0 },
    },
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
  const flats = new InstancedMesh(square, material, MOST);
  flats.name = 'mark squares';
  flats.frustumCulled = false;
  flats.renderOrder = 3;
  group.add(flats);

  /** @type {Mesh|null} */
  let hand = null;
  let ink = null;

  function makeHand() {
    if (hand) return;
    hand = new Mesh(handGeometry(quality), plainMaterial);
    hand.name = 'hand';
    ink = new Mesh(hand.geometry, actorInk);
    ink.name = 'hand ink';
    ink.userData.ink = true;
    hand.add(ink);
    hand.visible = false;
    group.add(hand);
  }

  function add(kind, x, y, z, radius, strength = 1, half = 0, angle = 0) {
    const i = flats.count;
    if (i >= MOST) return;
    flats.count = i + 1;
    flats.setMatrixAt(i, matrix.compose(spot.set(x, y, z), turn.setFromAxisAngle(UP, angle), ONE));
    params.array.set([kind, half, radius, strength], i * 4);
  }

  /** Where a sign at depth `z` is drawn. @param {Spot} at @param {number} z */
  const seen = (at, z) => inSight(eye, at.x, at.y, z, at.face);

  /** A light under each stretch of the piece's body. */
  function glow({ piece, pose, index }) {
    const { line, r } = localShape(piece);
    const [ox, oy] = piece.holes[0];
    const points = line.map(([x, y]) => where(piece, pose, [x + ox, y + oy]));
    const z = pieceDepth(index) - 0.012;
    if (points.length === 1) add(KIND.glow, points[0][0], points[0][1], z, r);
    for (let i = 1; i < points.length; i++) {
      const [ax, ay] = points[i - 1];
      const [bx, by] = points[i];
      add(KIND.glow, (ax + bx) / 2, (ay + by) / 2, z, r, 1, Math.hypot(bx - ax, by - ay) / 2, Math.atan2(by - ay, bx - ax));
    }
  }

  function write() {
    flats.count = 0;
    const front = ringDepth(pieces);
    if (marks.glow) glow(marks.glow);
    // Behind the starfish and in front of every piece: a sign never lies behind a piece.
    if (marks.halo) {
      const z = topDepth(pieces) + 0.01;
      add(KIND.halo, ...seen(marks.halo, z), z, 0.5);
    }
    for (const ring of marks.rings ?? []) add(ring.over ? KIND.over : KIND.ring, ...seen(ring, front), front, ring.r ?? 0.45);
    const at = marks.hand;
    if (at) makeHand();
    if (hand) hand.visible = Boolean(at);
    if (at) {
      // Down, a tap, and up again. In calm motion it stands still on the spot.
      const t = calm ? 0.45 : tap / TAP;
      const down = calm ? 1 : Math.sin(Math.PI * Math.min(1, t / 0.55)) ** 2;
      const z = starDepth(pieces) + 0.35;
      const [sx, sy] = seen(at, z - down * 0.12);
      const x = sx + UNDER[0];
      const y = sy + UNDER[1];
      hand.position.set(x + (1 - down) * 0.14, y - (1 - down) * 0.2 + HAND_RAISE, z - down * 0.12);
      const spread = calm ? 0.45 : (t - 0.27) / 0.55;
      if (spread > 0 && spread < 1) add(KIND.ripple, x, y, z - 0.18, 0.4, 1 - spread);
    }
    flats.visible = flats.count > 0;
    flats.instanceMatrix.needsUpdate = true;
    params.needsUpdate = true;
  }

  write();

  return {
    group,
    /** Build the hand now, before its first use. */
    prepare: makeHand,
    /** From where the board is looked at. @param {import('./sight.js').Eye|null} next kept as it is given */
    seenFrom(next) {
      eye = next;
      write();
    },
    /** A new level with so many pieces: it sets how deep the marks lie. @param {number} count */
    load(count) {
      pieces = count;
      marks = {};
      write();
    },
    /** Everything that is marked from now on; what is left out goes. @param {Marks} next */
    set(next) {
      if (next.hand && !marks.hand) tap = 0;
      marks = next;
      write();
    },
    setCalm(value) {
      calm = value;
      if (value) {
        time = 0;
        material.uniforms.uTime.value = 0;
      }
      write();
    },
    /** @param {number} dt seconds */
    update(dt) {
      if (calm) return;
      time = (time + dt) % (Math.PI * 100);
      material.uniforms.uTime.value = time;
      if (!marks.hand) return;
      tap = (tap + dt) % TAP;
      write();
    },
    /** Whether anything here moves by itself. */
    get moving() { return !calm && flats.count + (marks.hand ? 1 : 0) > 0; },
    /** @param {QualityPreset} value */
    setPreset(value) {
      if (value === quality) return;
      quality = value;
      if (!hand) return;
      group.remove(hand);
      hand.geometry.dispose();
      hand = null;
      write();
    },
    dispose() {
      square.dispose();
      material.dispose();
      flats.dispose();
      hand?.geometry.dispose();
      group.clear();
      hand = null;
    },
  };
}

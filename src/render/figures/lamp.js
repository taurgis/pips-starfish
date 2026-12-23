/**
 * @file The ship's lamp: a brass lamp on a short chain, its flame, the light round it and the
 * ring that marks its place when it is gone. It is built hanging below the origin, the nail it
 * hangs from, so that its middle is `HANG` under it.
 */

import {
  BufferAttribute, CircleGeometry, Group, Mesh, MeshBasicMaterial, RingGeometry, Shape, ShapeGeometry,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { HANG } from '../../core/ideas/lamp.js';
import { INK } from '../../shared/colors.js';
import { blob, box, DETAIL, merge, paintAll, ring } from '../engine/geo.js';
import { actorInk, plainMaterial } from '../engine/materials.js';

/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */

const BRASS = '#c9862f';
const DARK = '#8f5a1f';
const GLASS = '#fff0ae';
/** How flat it is: it lies between the pieces and the starfish. */
const FLAT = 0.2;

/** Own materials: the flame and the light are not coloured by the water. Shared, made once. */
const bright = new MeshBasicMaterial({ vertexColors: true, toneMapped: false });
const light = new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false });

function brass(preset) {
  const d = DETAIL[preset];
  const block = (y, w, h, colour, x = 0) => box({ c: [x, y, 0], size: [w, h, 0.1], radius: 0.035, detail: d }, colour);
  const link = (y, r, colour) => ring({ c: [0, y, 0], radius: r, tube: 0.022, seg: [d.ring[0], d.ring[1] + 2] }, colour);
  const parts = [
    blob({ c: [0, -0.02, 0], r: [0.055, 0.055, 0.05], seg: d.tiny }, DARK),
    link(-0.1, 0.05, DARK), link(-0.19, 0.05, BRASS), link(-0.28, 0.05, DARK),
    link(-0.36, 0.08, BRASS),
    block(-HANG + 0.17, 0.36, 0.09, BRASS),
    blob({ c: [0, -HANG, 0], r: [0.15, 0.16, 0.06], seg: d.mid }, GLASS),
    block(-HANG, 0.05, 0.3, BRASS, -0.155), block(-HANG, 0.05, 0.3, BRASS, 0.155),
    block(-HANG - 0.17, 0.38, 0.09, BRASS),
    block(-HANG - 0.24, 0.2, 0.06, DARK),
  ];
  return merge(parts.map((part) => part.scale(1, 1, FLAT)));
}

/** A drop of fire, its round end down. */
function drop(r, high, colour, z) {
  const shape = new Shape();
  shape.moveTo(0, high);
  shape.quadraticCurveTo(r * 1.1, r * 0.6, r, 0);
  shape.absarc(0, 0, r, 0, Math.PI, true);
  shape.quadraticCurveTo(-r * 1.1, r * 0.6, 0, high);
  const geometry = new ShapeGeometry(shape, 8);
  geometry.deleteAttribute('uv');
  geometry.deleteAttribute('normal');
  geometry.translate(0, 0, z);
  return paintAll(geometry, colour);
}

function flame() {
  const parts = [drop(0.075, 0.15, '#ff9a2e', 0), drop(0.04, 0.085, '#fffdf0', 0.004)];
  const whole = mergeGeometries(parts, false);
  for (const part of parts) part.dispose();
  return whole;
}

/** Light round the lamp: strongest in the middle, nothing at the edge. */
function glow() {
  const geometry = new CircleGeometry(0.62, 28);
  geometry.deleteAttribute('uv');
  geometry.deleteAttribute('normal');
  const count = geometry.attributes.position.count;
  const colours = new Float32Array(count * 4);
  for (let i = 0; i < count; i += 1) colours.set([1, 0.82, 0.3, i === 0 ? 0.85 : 0], i * 4);
  geometry.setAttribute('color', new BufferAttribute(colours, 4));
  return geometry;
}

/** A yellow ring with an ink edge: here the lamp hung. */
function mark() {
  const layer = (inner, outer, z, colour) => {
    const geometry = new RingGeometry(inner, outer, 32);
    geometry.deleteAttribute('uv');
    geometry.deleteAttribute('normal');
    geometry.translate(0, 0, z);
    return paintAll(geometry, colour);
  };
  const parts = [layer(0.25, 0.39, 0, INK), layer(0.28, 0.36, 0.004, '#ffd23e')];
  const whole = mergeGeometries(parts, false);
  for (const part of parts) part.dispose();
  return whole;
}

/**
 * The parts of one lamp. `hung` moves with the piece: its `position` is the nail. `spot` is the
 * mark of its place, moved on its own. `halo` and `fire` are round the middle of the glass.
 * @param {QualityPreset} preset
 */
export function createLamp(preset) {
  const object = new Group();
  object.name = 'lamp';
  const hung = new Group();
  const shape = brass(preset);
  const body = new Mesh(shape, plainMaterial);
  body.name = 'lamp body';
  const ink = new Mesh(shape, actorInk);
  ink.name = 'lamp ink';
  ink.userData.ink = true;
  const fire = new Mesh(flame(), bright);
  fire.name = 'lamp flame';
  fire.position.set(0, -HANG - 0.04, 0.016);
  const halo = new Mesh(glow(), light);
  halo.name = 'lamp glow';
  halo.position.set(0, -HANG, -0.012);
  hung.add(halo, body, ink, fire);
  const spot = new Mesh(mark(), bright);
  spot.name = 'lamp mark';
  spot.visible = false;
  object.add(hung, spot);

  return {
    object,
    hung,
    halo,
    fire,
    spot,
    dispose() {
      for (const mesh of [body, fire, halo, spot]) mesh.geometry.dispose();
    },
  };
}

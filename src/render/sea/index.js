/** @file Stand-in sea until package G1: one see-through sheet up to the waterline. */

import { Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';

const WIDE = 30;
const DEEP = 20;

/** @returns {import('../../contracts.js').Sea} */
export function createSea(_preset) {
  const material = new MeshBasicMaterial({ color: 0x5cc3cf, transparent: true, opacity: 0.28, depthWrite: false });
  const sheet = new Mesh(new PlaneGeometry(WIDE, DEEP), material);
  sheet.position.z = 1.2;
  sheet.renderOrder = 2;
  let height = 0;
  return {
    object: sheet,
    look(place) {
      material.color.setHex(place.sea.shallow);
    },
    set(y) {
      height = y;
      sheet.position.y = y - DEEP / 2;
    },
    get height() { return height; },
    update() {},
    dispose() {
      sheet.geometry.dispose();
      material.dispose();
    },
  };
}

// Shows and plays Pip's Starfish. The rules live in rules.js and know nothing of this.
import * as THREE from 'three';
import { installToonShading } from './lib/materials.js';
import * as M from './models.js';
import { sea, FULL, DRY } from './scenes.js';
import { LEVELS } from './levels.js';
import * as R from './rules.js';

installToonShading();
const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cv = $('scene');
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: location.hostname === 'localhost' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const FOV = 24; const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 160);
let G = null; let clock = 0;
const LAYER = 0.19; const LIFT = 1.0;

const tweens = new Set();
const tween = (seconds, fn, then, wait = 0) => { const t = { t: -wait, seconds, fn, then }; tweens.add(t); return t; };
const finish = () => { for (let n = 0; tweens.size && n < 40; n++) for (const t of [...tweens]) if (!t.idle) { tweens.delete(t); t.fn(1); t.then?.(); } };
const ease = (k) => k * k * (3 - 2 * k); const mix = (a, b, k) => a + (b - a) * k;

// ---- sound, off until asked for -----------------------------------------------------------------------
let audio = null; let loud = false;
function note(f, t0 = 0, d = 0.2, type = 'triangle', gain = 0.11, to = f) {
  if (!loud || !audio) return; const o = audio.createOscillator(); const g = audio.createGain(); const t = audio.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + d + 0.05);
}
function wash(up) { // the sea coming in or going out
  if (!loud || !audio) return; const n = audio.sampleRate * 1.6; const b = audio.createBuffer(1, n, audio.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = audio.createBufferSource(); s.buffer = b; const f = audio.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.8; const t = audio.currentTime; f.frequency.setValueAtTime(up ? 300 : 1100, t); f.frequency.exponentialRampToValueAtTime(up ? 1100 : 260, t + 1.5);
  const g = audio.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.55); s.connect(f).connect(g).connect(audio.destination); s.start(t);
}
const sfx = {
  out() { note(300, 0, 0.09, 'sine', 0.2, 620); note(760, 0.1, 0.12, 'triangle', 0.1, 980); },
  in() { for (let i = 0; i < 4; i++) note(560 - i * 40, i * 0.06, 0.06, 'triangle', 0.09, 640 - i * 40); note(210, 0.25, 0.12, 'sine', 0.24, 140); },
  tok() { note(230, 0, 0.11, 'triangle', 0.2, 150); }, fall() { note(620, 0, 0.4, 'sine', 0.13, 180); note(150, 0.42, 0.16, 'sine', 0.25, 90); }, rise() { for (let i = 0; i < 5; i++) note(420 + i * 130, i * 0.08, 0.12, 'sine', 0.1, 560 + i * 150); },
  land() { note(170, 0, 0.16, 'sine', 0.28, 110); note(523, 0.1, 0.2); note(784, 0.18, 0.28); }, no() { note(300, 0, 0.16, 'triangle', 0.1, 240); }, back() { note(700, 0, 0.12, 'triangle', 0.1, 420); }, pop() { note(900, 0, 0.06, 'sine', 0.26, 240); note(1500, 0.04, 0.05, 'triangle', 0.1, 900); }, bell() { [1046, 1568, 2093, 2637].forEach((f, i) => { note(f, 0, 1.5 - i * 0.25, 'sine', 0.13 - i * 0.025); note(f, 0.42, 1.6 - i * 0.25, 'sine', 0.11 - i * 0.02); }); }, wake() { note(392, 0, 0.12); note(587, 0.12, 0.12); note(784, 0.24, 0.2); },
  win() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => note(f, i * 0.12, 0.3)); },
};
const say = (t) => { if ($('line').textContent !== t) $('line').textContent = t; };

// ---- where everything is ---------------------------------------------------------------------------------
const wide = () => cv.clientWidth > cv.clientHeight * 1.15;
const pinZ = () => G.lv.planks.length * LAYER + 0.1;
const home = (i) => [...G.lv.holes[G.s.pins[i]], pinZ()];
const targets = () => G.lv.holes.map((_, h) => h).filter((h) => R.open(G.lv, G.s, h));
const targetAt = (t) => [...G.lv.holes[t], pinZ()];
function ringZ(t) { const q = G.lv.holes[t]; let z = 0.04; G.lv.planks.forEach((pl, i) => { const po = G.s.planks[i]; if (po && pl.holes.some((h) => R.same(R.where(pl, po, h), q))) z = Math.max(z, (i + 1) * LAYER + 0.02); }); return z; }
const wet = () => R.water(G.lv, G.s) > 0;
const START = () => (G.s.asleep.length && G.lv.role === 'later' ? 'De slaapkop wordt wakker als er een stuk tegen haar botst.' : 'Tik op een zeester en dan op een leeg gaatje.');

// ---- building the picture -----------------------------------------------------------------------------------
const star = (i, asleep) => { const g = new THREE.Group(); g.add(M.starfish(i, asleep)); if (asleep) { const z = M.mesh([[0.36, 0.42, 0.15], [0.56, 0.66, 0.2]].flatMap(([x, y, s]) => [M.box(s, 0.05, 0.04, 0.02, '#ffffff', [x, y + s / 2, 0.2]), M.box(s, 0.05, 0.04, 0.02, '#ffffff', [x, y - s / 2, 0.2]), M.box(s * 1.3, 0.05, 0.04, 0.02, '#ffffff', [0, 0, 0]).rotateZ(0.8).translate(x, y, 0.2)]), { ...M.thin, cast: false }); g.add(z); g.userData.z = z; } return g; };
function setStar(i) { const p = G.pins[i]; const a = G.s.asleep.includes(i); if (p.g && p.a === a) return; if (p.g) p.o.remove(p.g); p.a = a; p.g = star(i, a); p.o.add(p.g); }
export function open(n = 0, saved = null) {
  close(); const lv = LEVELS[n]; const scene = new THREE.Scene();
  G = { n, lv, scene, s: R.start(lv), past: [], sel: null, planks: [], pins: [], hint: null };
  if (saved?.s && saved.n === n) { G.s = saved.s; G.past = saved.past ?? []; }
  const W = sea(lv); G.W = W; scene.add(W.group);
  scene.add(new THREE.HemisphereLight('#f2fdff', '#b9d9dc', 1.75));
  const sun = new THREE.DirectionalLight('#f6ffff', 2.0); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 45 }); sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.03; sun.shadow.bias = -0.0006; scene.add(sun, sun.target); G.sun = sun; G.root = W.board;
  lv.planks.forEach((pl, i) => {
    const len = Math.hypot(pl.b[0] - pl.a[0], pl.b[1] - pl.a[1]); const g = pl.shape ? M.shaped(pl) : M.plank(len, pl.holes.map((h) => Math.hypot(h[0] - pl.a[0], h[1] - pl.a[1])), pl.kind);
    const k = { g, pl, z: i * LAYER + 0.03, th: 0, v: 0, turn: pl.shape ? 0 : Math.atan2(pl.b[1] - pl.a[1], pl.b[0] - pl.a[0]) };
    if (pl.air) { const at = airSpot(pl, len); k.bub = M.bigBubble(0.46); k.bub.position.set(at, 0, 0.42); k.air = at; g.add(k.bub); } if (lv.keep?.includes(i)) { const at = lampSpot(pl); k.lamp = M.lamp(); k.lamp.position.set(at[0], at[1], 0.2); k.lampBase = pl.shape ? 0 : k.turn; g.add(k.lamp); } G.root.add(g); G.planks.push(k);
  });
  lv.pins.forEach((_, i) => { const o = new THREE.Group(); G.root.add(o); G.pins.push({ o, g: null, blink: Math.random() * 5 }); setStar(i); });
  if (lv.bell) { G.bell = M.bell(); G.bell.position.set(...lv.bell, 0.12); G.root.add(G.bell); }
  if (lv.block !== undefined) { G.crab = M.hermit(); G.root.add(G.crab); }
  G.anem = (lv.anemone ?? []).map((h) => { const a = M.anemone(); a.position.set(...lv.holes[h], lv.planks.length * LAYER + 0.02); G.root.add(a); return a; });
  G.pip = M.pip(1.8); scene.add(G.pip); const helm = new THREE.Group(); G.pip.add(helm); G.helm = helm;
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.74, 28, 20), new THREE.MeshBasicMaterial({ color: '#dffaff', transparent: true, opacity: 0.28, depthWrite: false })); b.position.set(0, 1.12, 0.12); const shine = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.035, 6, 20, 0.9), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 })); shine.position.set(0, 1.12, 0.42); shine.rotation.z = 1.9;
  helm.add(b, shine, M.mesh([M.paintFlat(new THREE.TorusGeometry(0.34, 0.07, 10, 30).rotateX(Math.PI / 2 - 0.15).translate(0, 0.62, 0.08), '#f0c078')], M.thin));
  G.rings = Array.from({ length: 12 }, () => { const r = new THREE.Group(); const m = (c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.97, depthTest: false }); const a = new THREE.Mesh(new THREE.RingGeometry(0.23, 0.42, 36), m('#ffffff')); const q = new THREE.Mesh(new THREE.RingGeometry(0.27, 0.37, 36), m('#2fc46a')); a.renderOrder = 5; q.renderOrder = 6; r.add(a, q); r.visible = false; G.root.add(r); return r; });
  $('name').textContent = lv.name; $('num').textContent = n + 1; G.crab ??= null; G.bell ??= null; $('win').hidden = true; $('show').disabled = false; $('moon').hidden = !lv.tide;
  say(lv.line); fit(); snap(); buttons(); calmDown();
  const teach = lv.tide && lv.role === 'show'; $('moon').classList.toggle('pulse', teach);
  G.first = tween(6, () => {}, () => { if (!G.past.length && !G.sel) say(START()); }); G.first.idle = true;
}
/** The lamp dangles from the edge of its piece, halfway between two holes and away from the starfish. */
function lampSpot(pl) { const on = G.s.pins.map((h) => G.lv.holes[h]); const mid = R.mid(pl); const c = []; for (let k = 0; k + 1 < pl.holes.length; k++) { const m = [(pl.holes[k][0] + pl.holes[k + 1][0]) / 2, (pl.holes[k][1] + pl.holes[k + 1][1]) / 2]; if (R.segs(pl).some(([a, b]) => R.toSeg(m, a, b) < 0.05) || pl.shape === 'wheel') c.push([m, Math.min(1.2, ...on.map((q) => Math.hypot(q[0] - m[0], q[1] + 0.6 - m[1]))) - Math.hypot(m[0] - mid[0], m[1] - mid[1]) * 0.2]); } c.sort((a, b) => b[1] - a[1]); const q = c[0][0]; const d = [q[0] - pl.a[0], q[1] - pl.a[1]]; return pl.shape ? d : [Math.hypot(...d), 0]; }
const crabAt = () => [...G.lv.holes[G.s.crab], ringZ(G.s.crab) + 0.08];
const dryNow = () => G.lv.tide && !wet();
/** The bubble sits where no starfish has to be, as near the middle as it can. */
function airSpot(pl, len) { const c = []; const on = G.s.pins.map((h) => G.lv.holes[h]).filter((q) => pl.holes.some((k) => R.same(k, q))).map((q) => Math.hypot(q[0] - pl.a[0], q[1] - pl.a[1])); for (let x = 0; x <= len + 0.01; x += 0.5) c.push(x); const room = (x) => Math.min(1, ...on.map((t) => Math.abs(t - x))); return c.sort((a, b) => room(b) - room(a) || Math.abs(a - len / 2) - Math.abs(b - len / 2))[0]; }
export function close() { if (!G) return; tweens.clear(); G.scene.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); G = null; $('win').hidden = true; }

function layout() { const w = wide(); G.pip.position.set(w ? -4.4 : -2.1, G.W.low.position.y, 2.1); G.box = [w ? -5.2 : -3.2, 3.2, -4.5, 3.9]; }
export function fit() {
  if (!G || !cv.clientWidth) return; const vw = cv.clientWidth; const vh = cv.clientHeight; renderer.setSize(vw, vh, false); layout();
  const side = wide(); const top = $('bar').getBoundingClientRect().bottom + 6; const bottom = side ? vh - 8 : $('dock').getBoundingClientRect().top - 4; const right = side ? vw - $('dock').offsetWidth - 20 : vw;
  const [x0, x1, y0, y1] = G.box; const u = Math.min(right / (x1 - x0), (bottom - top) / (y1 - y0));
  const D = vh / (2 * u * Math.tan(THREE.MathUtils.degToRad(FOV / 2)));
  const cx = (x0 + x1) / 2 - (right / 2 - vw / 2) / u; const cy = (y0 + y1) / 2 + ((top + bottom) / 2 - vh / 2) / u;
  camera.aspect = vw / vh; camera.position.set(cx + D * 0.03, cy + D * 0.1, D); camera.lookAt(cx, cy, 0); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); G.u = u;
  G.sun.target.position.set(cx, (y0 + y1) / 2, 0); G.sun.position.set(cx - 7, (y0 + y1) / 2 + 11, 15);
}
/** Put everything where the state says, at once. */
function snap() {
  G.W.set(wet() ? FULL : DRY); dress();
  G.pins.forEach((p, i) => { setStar(i); p.o.position.set(...home(i)); p.g.rotation.set(0, 0, 0); });
  G.planks.forEach((k, i) => { k.fall = null; k.v = 0; k.hold = null; k.moving = false; const po = G.s.planks[i]; k.g.visible = !!po; if (k.g.parent !== G.root) G.root.add(k.g); if (k.bub) { k.bub.visible = G.s.air[i]; k.bub.scale.setScalar(1); } if (po) { k.th = po[0]; lay(k, i); } });
  if (G.crab) G.crab.position.set(...crabAt()); if (G.bell) G.bell.userData.gold(G.s.rung); G.anem.forEach((a) => a.userData.open(dryNow() ? 0 : 1));
  show();
}
const dress = () => { const w = G.W.height() > G.W.low.position.y + 1.6; G.helm.visible = w; };
function lay(k, i) { // turn a plank about its starfish
  const po = G.s.planks[i]; if (!po) return; const on = R.held(G.lv, G.s, i); let x = po[1]; let y = po[2];
  if (on.length === 1 && Math.abs(k.th - po[0]) > 1e-4) { const P = G.lv.holes[on[0]]; const d = k.th - po[0]; const c = Math.cos(d); const s = Math.sin(d); const rx = x - P[0]; const ry = y - P[1]; x = P[0] + rx * c - ry * s; y = P[1] + rx * s + ry * c; }
  k.g.position.set(x, y, k.z); k.g.rotation.set(0, 0, k.turn + k.th); if (k.lamp) k.lamp.rotation.z = -(k.turn + k.th);
}
function show() { G.rings.forEach((r) => { r.visible = false; }); if (G.sel) G.sel.to.forEach((t, k) => { const r = G.rings[k]; if (!r) return; const p = targetAt(t); r.position.set(p[0], p[1], ringZ(t)); r.visible = true; }); }
function buttons() { $('undo').disabled = !G.past.length; const w = wet(); $('moon').setAttribute('aria-label', w ? 'De maan: laat het water zakken' : 'De maan: laat het water stijgen'); $('moon').dataset.next = w ? 'down' : 'up'; }

// ---- playing ---------------------------------------------------------------------------------------------------
function pick(i) {
  if (G.lv.anemone?.includes(G.s.pins[i]) && dryNow()) { say('De anemoon houdt haar vast tot het vloed is.'); sfx.no(); wiggle(i); return false; }
  if (G.s.asleep.includes(i)) { say('Zzz… Ze slaapt. Alleen een bons maakt haar wakker.'); sfx.no(); wiggle(i); return false; }
  const to = targets(); G.sel = { i, to }; const p = G.pins[i]; const [x, y, z] = home(i); sfx.out();
  tween(0.3, (k) => { const e = ease(k); p.o.position.set(x, y, z + LIFT * e); p.g.rotation.z = Math.sin(e * Math.PI * 3) * 0.35; }, () => { p.g.rotation.z = 0; });
  show(); say(to.length ? 'Kies een leeg gaatje.' : G.lv.tide ? 'Geen leeg gaatje. Wat doet de maan?' : 'Er is nu geen leeg gaatje.'); return true;
}
function drop() { const { i } = G.sel; G.sel = null; const p = G.pins[i]; const a = p.o.position.clone(); const b = new THREE.Vector3(...home(i)); sfx.in(); tween(0.25, (k) => { p.o.position.lerpVectors(a, b, ease(k)); }); show(); }
function wiggle(i) { const p = G.pins[i]; tween(0.35, (k) => { p.g.rotation.z = Math.sin(k * 18) * 0.25 * (1 - k); }, () => { p.g.rotation.z = 0; }); }
function follow(m) { const q = G.path?.[0]; if (q && q.pin === m.pin && q.hole === m.hole && !!q.tide === !!m.tide && q.pop === m.pop) G.path.shift(); else G.path = null; }
function commit(t) {
  const { i } = G.sel; G.sel = null; const m = { pin: i, hole: t }; const p = G.pins[i]; const a = p.o.position.clone(); const b = targetAt(t); G.past.push(G.s); follow(m); const out = R.act(G.lv, G.s, m);
  G.wait = { next: out.state }; show(); buttons(); // a piece only comes loose when the starfish has landed, just as the rule says
  tween(0.42, (k) => { const e = ease(k); p.o.position.set(mix(a.x, b[0], e), mix(a.y, b[1], e), mix(a.z, b[2] + LIFT, e) + Math.sin(k * Math.PI) * 0.3); p.g.rotation.z = Math.sin(k * Math.PI * 4) * 0.3; }, () => { sfx.in(); tween(0.18, (k) => { p.o.position.set(b[0], b[1], b[2] + LIFT * (1 - k)); }, () => { p.g.rotation.z = 0; p.o.position.set(...b); arrive(out); }); });
}
function arrive(out) { G.s = out.state; G.wait = null; G.planks.forEach((k) => { k.moving = true; k.settled = false; }); out.freed.forEach(loosen); for (const p of out.woken) wakeStar(p); if (out.rang) ring(); if (out.walked) walk(); after(out); }
function ring() { tween(0.01, () => {}, () => { sfx.bell(); G.bell.userData.gold(true); puff([...G.lv.bell, 1.0], 12, '#fff3b0'); tween(1.3, (k) => { G.bell.rotation.z = Math.sin(k * 26) * 0.5 * (1 - k); }, () => { G.bell.rotation.z = 0; }); }, calm ? 0 : 0.5); }
function walk() { const a = G.crab.position.clone(); const b = new THREE.Vector3(...crabAt()); tween(calm ? 0.1 : 0.75, (k) => { const e = ease(k); G.crab.position.set(mix(a.x, b.x, e), mix(a.y, b.y, e), mix(a.z, b.z, e) + Math.sin(k * Math.PI) * 0.5); G.crab.rotation.z = Math.sin(k * 30) * 0.12 * (1 - k); }, () => { G.crab.rotation.z = 0; sfx.tok(); }, calm ? 0 : 0.35); }
function wakeStar(p) { tween(0.01, () => {}, () => { setStar(p); sfx.wake(); const h = home(p); puff([h[0], h[1], 1.1], 10, '#fff3b0'); tween(0.6, (k) => { G.pins[p].o.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.35); }); }, calm ? 0 : 0.55); }
function loosen(i) { const k = G.planks[i]; G.scene.attach(k.g); const up = R.rises(G.lv, G.s, i); const side = up && G.lv.flow !== undefined ? Math.sign(Math.cos(G.lv.flow)) : 0; k.fall = { up, side, wet: wet(), t: 0, vx: (Math.random() - 0.5) * 1.6 + side * 1.5, vy: up ? 0.6 : 1.6, vz: 2.6, w: (Math.random() < 0.5 ? -1 : 1) * (1.4 + Math.random()) }; if (up) sfx.rise(); else sfx.fall(); if (wet()) { const q = k.g.position; puff([q.x, q.y, 0.8], 14, '#e8fdff', 1); } hop(); }
/** The moon pulls the sea away, or lets it come back. */
export function moon() {
  if (!G?.lv.tide || !$('win').hidden || G.wait || R.won(G.lv, G.s)) return; finish(); if (G.sel) { drop(); finish(); } $('moon').classList.remove('pulse');
  G.past.push(G.s); follow({ tide: true }); const from = G.W.height(); const out = R.act(G.lv, G.s, { tide: true }); G.s = out.state; const to = wet() ? FULL : DRY; wash(to > from); calmDown(); buttons();
  G.planks.forEach((k, i) => { k.moving = true; const on = R.held(G.lv, G.s, i); k.hold = on.length === 1 ? { y: G.lv.holes[on[0]][1], up: to > from } : null; });
  // the sea starts just above the picture, so that a child sees it come at once
  const top = 5.2; if (from > top) G.W.set(top); say(to > from ? 'Vloed! Het water komt, en het hout wil omhoog.' : 'Eb! Het water zakt, en alles hangt omlaag.');
  tween(calm ? 0.4 : 1.35, (k) => { G.W.set(mix(Math.min(from, top), Math.min(to, top), ease(k))); G.anem.forEach((a) => a.userData.open(to > from ? k : 1 - k)); dress(); }, () => { G.W.set(to); dress(); G.planks.forEach((q) => { q.hold = null; }); for (const p of out.woken) wakeStar(p); if (out.rang) ring(); after({ ...out, quiet: true }); });
}
function popIt(i) { finish(); if (G.sel) { drop(); finish(); } G.past.push(G.s); follow({ pop: i }); const k = G.planks[i]; const c = k.g.localToWorld(new THREE.Vector3(k.air, 0, 0.5)); const out = R.act(G.lv, G.s, { pop: i }); sfx.pop(); k.bub.visible = false; puff([c.x, c.y, c.z], 16, '#ffffff', 0.4); arrive(out); if (!out.freed.length && !G.stuck) say('Pats! Nu is het gewoon ijzer.'); buttons(); }
function after({ freed, woken, quiet, rang, walked }) {
  buttons(); if (R.won(G.lv, G.s)) { win(); return; } const pl = G.lv.planks[freed[0]];
  if (R.lost(G.lv, G.s)) say('O nee, de lamp is weg! Zet een stap terug.'); else if (rang) say('Bim bam! De bel heeft geluid.'); else if (woken.length) say('Bons! Goeiemorgen, zeester!'); else if (walked && !freed.length) say('De kreeft kruipt in het gaatje dat net leeg werd.'); else if (pl) say(!wet() ? 'Plof, in het zand!' : pl.kind === 'wood' ? 'Daar gaat hij, omhoog!' : 'Plons, naar de bodem!'); else if (!quiet) say(START());
  if (!solved()) { if (!R.lost(G.lv, G.s)) say(!G.s.rung && G.s.planks.every((p, i) => !p || G.lv.keep?.includes(i)) ? 'De bel heeft nog niet geluid. Zet een stap terug.' : 'Zo lukt het niet meer. Zet een stap terug.'); $('undo').classList.add('pulse'); G.stuck = true; } else calmDown();
}
const calmDown = () => { G.stuck = false; $('undo').classList.remove('pulse'); };
/** The rest of the way to the end, kept while the child follows it. */
function solved() { if (G.path) return G.path; const r = R.solve(G.lv, G.s); G.path = r?.path ?? null; return G.path; }
const HELLO = { octopus: 'De octopus', crab: 'De krab', turtle: 'De schildpad', puffer: 'De kogelvis' };
function win() {
  $('show').disabled = true; $('undo').disabled = true; $('moon').hidden = true; const g = G; let wait = calm ? 0.3 : 0.8;
  if (!wet()) { const from = DRY; wash(true); tween(1.2, (k) => { G.W.set(mix(from, 5.2, ease(k))); dress(); }, () => { G.W.set(FULL); }, wait); wait += 1.25; } // the sea comes back, so that everybody can swim
  tween(0.01, () => {}, () => { sfx.win(); say(`${HELLO[G.lv.friend]} is vrij!`); G.free = { T: 0, n: 0 }; }, wait);
  G.party = tween(0.01, () => {}, () => { if (G === g) cheer(); }, wait + (calm ? 1.2 : G.W.friend.long)); G.party.idle = true;
}
/** Everybody is out: confetti and the card. A tap brings it on at once. */
function cheer() { if (!$('win').hidden) return; tweens.delete(G.party); if (G.free) G.free.T = Math.max(G.free.T, G.W.friend.long); say(`${HELLO[G.lv.friend]} zwaait naar je.`); confetti(); hop(5); $('win').hidden = false; $('next').textContent = G.n < LEVELS.length - 1 ? 'Volgende' : 'Naar de kaart'; $('next').focus({ preventScroll: true }); done.add(G.n); }
/** What you hear and see while somebody gets out. */
function mark(what) { const p = G.W.port.position; if (what === 'grip') note(260 + Math.random() * 120, 0, 0.09, 'sine', 0.2, 420); else if (what === 'bump') { note(190, 0, 0.14, 'sine', 0.24, 120); } else if (what === 'air') { for (let i = 0; i < 7; i++) note(900 - i * 70, i * 0.07, 0.08, 'triangle', 0.08, 700 - i * 70); puff([p.x, p.y - 0.1, 0.9], 14, '#ffffff', 0.7); } else if (what === 'puff') sfx.pop(); else if (what === 'land') sfx.tok(); else { sfx.pop(); puff([p.x, p.y, 1.1], 12, '#e8fdff', 0.6); } }
export const done = new Set();
export function undo() { if (!G?.past.length || !$('win').hidden) return; finish(); G.sel = null; G.s = G.past.pop(); G.path = null; calmDown(); sfx.back(); snap(); say(START()); buttons(); }
export function again() { if (G) open(G.n); }
/** Pip shows one step. */
export function help() {
  if (!G || !$('win').hidden || G.wait) return; finish(); if (G.sel) { drop(); finish(); }
  const path = solved(); if (!path?.length) { say('Zo lukt het niet meer. Zet een stap terug.'); $('undo').classList.add('pulse'); return; }
  hop(); const m = path[0]; if (m.tide) { moon(); return; } if (m.pop !== undefined) { popIt(m.pop); return; }
  pick(m.pin); tween(0.01, () => {}, () => { if (G?.sel?.i === m.pin) commit(m.hole); }, 0.6);
}
function hop(n = 1) { const p = G.pip; const y = G.W.low.position.y; if (calm) return; tween(0.4 * n, (k) => { p.position.y = y + Math.abs(Math.sin(k * Math.PI * n)) * 0.42; p.rotation.z = Math.sin(k * Math.PI * n * 2) * 0.05; }, () => { p.position.y = y; p.rotation.z = 0; }).idle = n === 1; }
function puff(at, n, color, up = 0) {
  if (calm) return; const S = G.scene; const geo = new THREE.SphereGeometry(1, 10, 8);
  const list = Array.from({ length: n }, (_, k) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, depthWrite: false })); S.add(m); const a = k / n * 6.28 + Math.random(); return { m, a, d: 0.5 + Math.random() * 0.8, r: 0.06 + Math.random() * 0.1, u: Math.random() }; });
  tween(up ? 1.7 : 0.6, (k) => list.forEach((c) => { const e = 1 - (1 - k) ** 2; c.m.position.set(at[0] + Math.cos(c.a) * c.d * e, at[1] + Math.sin(c.a) * c.d * e * 0.7 + (up ? k * (2.5 + c.u * 3) * up : 0), at[2] + 0.2); c.m.scale.setScalar(c.r * (up ? 1 : 1 + k)); c.m.material.opacity = 0.85 * (1 - k); }), () => list.forEach((c) => S.remove(c.m))).idle = true;
}
function confetti() {
  if (calm) return; const geo = new THREE.PlaneGeometry(0.16, 0.24); const S = G.scene; const [x0, x1, y0, y1] = G.box; const col = ['#ff6f61', '#19b8d0', '#ffc531', '#a27be8', '#5fbf4d'];
  const list = Array.from({ length: 90 }, (_, k) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col[k % 5], side: THREE.DoubleSide })); S.add(m); return { m, x: mix(x0, x1, Math.random()), y: y1 + Math.random() * 5, z: 1.5 + Math.random() * 2, s: Math.random() * 6 }; });
  tween(3.4, (k) => list.forEach((c) => { c.m.position.set(c.x + Math.sin(k * 9 + c.s) * 0.3, c.y - k * (y1 - y0 + 6), c.z); c.m.rotation.set(k * 14 + c.s, k * 9, c.s); }), () => list.forEach((c) => S.remove(c.m))).idle = true;
}

// ---- fingers ----------------------------------------------------------------------------------------------------
const V = new THREE.Vector3(); const ray = new THREE.Raycaster(); const flat = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
const px = (local, from = G.root) => { V.set(...local); from.localToWorld(V); V.project(camera); return [(V.x + 1) / 2 * cv.clientWidth, (1 - V.y) / 2 * cv.clientHeight]; };
const near = (e, list, at, reach) => { const b = cv.getBoundingClientRect(); let best = null; let d = reach * G.u; for (const x of list) { const [a, c] = px(at(x)); const q = Math.hypot(e.clientX - b.left - a, e.clientY - b.top - c); if (q < d) { d = q; best = x; } } return best; };
function under(e, z) { const b = cv.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), camera); flat.constant = -z; ray.ray.intersectPlane(flat, V); return G.root.worldToLocal(V.clone()); }
const airAt = (i) => { const k = G.planks[i]; return px([k.air, 0, 0.5], k.g); };
let touch = null;
cv.addEventListener('pointerdown', (e) => {
  if (!G || touch || !$('win').hidden) return; if (G.free) { cheer(); return; } if (R.won(G.lv, G.s)) return; finish(); try { cv.setPointerCapture(e.pointerId); } catch { /* a finger that is already gone */ }
  touch = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false }; const r = cv.getBoundingClientRect(); const all = G.pins.map((_, k) => k);
  const bub = () => G.planks.findIndex((k, i) => { if (!G.s.air[i] || !G.s.planks[i]) return false; const [a, b] = airAt(i); return Math.hypot(e.clientX - r.left - a, e.clientY - r.top - b) < G.u * 0.5; });
  if (G.sel) {
    const t = near(e, G.sel.to, (q) => { const p = targetAt(q); return [p[0], p[1], ringZ(q)]; }, 0.62); if (t !== null) { commit(t); touch.done = true; return; }
    const i = near(e, all, (k) => (k === G.sel.i ? G.pins[k].o.position.toArray() : home(k)), 0.62);
    if (i === G.sel.i) { touch.pin = i; touch.again = true; return; }
    drop(); finish(); if (i !== null) { if (pick(i)) touch.pin = i; return; }
    if (near(e, G.lv.holes.map((_, k) => k), (k) => [...G.lv.holes[k], 0.1], 0.5) !== null) { say('Daar ligt iets voor.'); sfx.no(); return; } const b2 = bub(); if (b2 >= 0) { popIt(b2); touch.done = true; return; } say(START()); return;
  }
  const b1 = bub(); const i = near(e, all, home, b1 >= 0 ? 0.4 : 0.62); if (i !== null) { if (pick(i)) touch.pin = i; return; } if (b1 >= 0) { popIt(b1); touch.done = true; return; }
  const p = G.pip.position; const [a, b] = px([p.x, p.y + 0.9, p.z], G.scene); if (Math.hypot(e.clientX - r.left - a, e.clientY - r.top - b) < G.u * 0.95) { help(); touch.done = true; }
});
cv.addEventListener('pointermove', (e) => {
  if (!touch || e.pointerId !== touch.id || touch.done || !G) return; if (!touch.moved && Math.hypot(e.clientX - touch.x, e.clientY - touch.y) < 14) return; touch.moved = true;
  if (touch.pin !== undefined && G.sel?.i === touch.pin) { finish(); const z = home(touch.pin)[2] + LIFT; const q = under(e, z); const t = near(e, G.sel.to, targetAt, 0.85); const p = t !== null ? targetAt(t) : null; G.pins[touch.pin].o.position.set(p ? mix(q.x, p[0], 0.7) : q.x, p ? mix(q.y, p[1], 0.7) : q.y, z); }
});
const up = (e) => {
  if (!touch || e.pointerId !== touch.id) return; const t = touch; touch = null; if (!G || t.done || t.pin === undefined || G.sel?.i !== t.pin) return;
  if (!t.moved) { if (t.again) { drop(); say(START()); } return; }
  const h = near(e, G.sel.to, targetAt, 0.95); if (h !== null) commit(h); else { drop(); say(START()); }
};
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);

// ---- every frame ---------------------------------------------------------------------------------------------------
function planksMove(dt) {
  G.planks.forEach((k, i) => {
    if (k.fall) { const f = k.fall; f.t += dt; f.vy += (f.up ? (f.side ? 1.2 : 5) : f.wet ? -5 : -15) * dt; if (f.side) f.vx += f.side * 6 * dt; if (f.wet) { f.vy *= 1 - dt * 0.9; f.vx *= 1 - dt; f.w *= 1 - dt * 0.4; } f.vz *= 1 - dt * 1.6; k.g.position.x += (f.vx + (f.wet ? Math.sin(f.t * 5) * 0.5 : 0)) * dt; k.g.position.y += f.vy * dt; k.g.position.z += f.vz * dt; k.g.rotation.z += f.w * dt; k.g.rotation.x += f.w * 0.5 * dt; if (Math.abs(k.g.position.y) > 14 || Math.abs(k.g.position.x) > 16) { k.fall = null; k.g.visible = false; } return; }
    const po = G.s.planks[i]; if (!po || !k.moving || G.wait) return;
    if (k.hold) { if (k.hold.up ? G.W.height() < k.hold.y : G.W.height() > k.hold.y) return; k.hold = null; }
    const w = G.W.height() > 0; const d = po[0] - k.th; const pull = Math.abs(d) > 1.57 ? Math.sign(d) : Math.sin(d); const K = w ? 16 : 40; const c = w ? 2.6 : 3.2;
    if (calm) { k.th = po[0]; k.v = 0; } else for (let n = 0; n < 4; n++) { k.v += (pull * K - k.v * c) * dt / 4; const was = Math.sign(po[0] - k.th); k.th += k.v * dt / 4; const now = Math.sign(po[0] - k.th); if (was && now !== was && rests(i)) { if (Math.abs(k.v) > 1.2) sfx.tok(); k.v *= -0.32; k.th = po[0]; } }
    if (Math.abs(po[0] - k.th) < 0.002 && Math.abs(k.v) < 0.02) { k.th = po[0]; k.v = 0; k.moving = false; } lay(k, i);
  });
}
/** Does this plank lean on a starfish, or hang free? */
function rests(i) { const on = R.held(G.lv, G.s, i); return on.length !== 1 || Math.abs(R.togo(G.lv, G.s, i, G.s.planks[i], G.lv.holes[on[0]])) > 0.01; }
let last = 0; let bub = 0;
export function step(dt) {
  clock += dt; for (const t of [...tweens]) { t.t += dt; if (t.t < 0) continue; const k = Math.min(1, t.t / t.seconds); t.fn(k); if (k >= 1) { tweens.delete(t); t.then?.(); } if (!G) return; }
  planksMove(dt); G.W.tick(clock, calm);
  if (G.sel && !busy() && !touch?.moved) { const p = G.pins[G.sel.i]; p.o.position.z = home(G.sel.i)[2] + LIFT + Math.sin(clock * 4) * 0.05; if (!calm) p.g.rotation.z = Math.sin(clock * 3) * 0.12; }
  G.rings.forEach((r) => { if (r.visible) r.scale.setScalar(calm ? 1 : 1 + Math.sin(clock * 6) * 0.07); });
  if (G.free) { const F = G.W.friend; G.free.T += dt; const m = F.marks[G.free.n]; if (!calm && m && G.free.T >= m[0]) { G.free.n++; if (G.free.T < F.long) mark(m[1]); } if (calm) { F.pose(F.long, 0); F.group.scale.setScalar(ease(Math.min(1, G.free.T / 0.6)) || 0.001); } else F.pose(G.free.T, clock); } else if (!calm) G.W.friend.pose(null, clock);
  if (calm) return;
  G.pins.forEach((p, i) => { if (p.a) { p.g.scale.setScalar(1 + Math.sin(clock * 1.8) * 0.04); const z = p.g.userData.z; z.position.y = Math.sin(clock * 1.8) * 0.06; return; } if (G.sel?.i !== i && !busy()) { const b = (clock + p.blink) % 5; p.g.scale.y = b < 0.3 ? 1 - Math.sin(b / 0.3 * Math.PI) * 0.1 : 1; } });
  G.planks.forEach((k) => { if (k.bub?.visible) k.bub.scale.setScalar(1 + Math.sin(clock * 2.4) * 0.035); });
  if ((bub += dt) > 0.85) { bub = 0; if (G.W.height() < FULL) return; const list = G.planks.filter((k, i) => k.g.visible && !k.fall && G.lv.planks[i].kind === 'wood'); const k = list[Math.floor(Math.random() * list.length)]; if (k) bubble(k.g.localToWorld(new THREE.Vector3(Math.random() * 1.5, 0.3, 0.2))); if (Math.random() < 0.4) bubble(G.pip.position.clone().add(new THREE.Vector3(0.5, 1.7, 0.2))); }
}
const bubGeo = () => new THREE.TorusGeometry(0.075, 0.016, 6, 18);
function bubble(at) { const m = new THREE.Mesh(bubGeo(), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, depthWrite: false })); const S = G.scene; const side = G.lv.flow === undefined ? 0 : Math.sign(Math.cos(G.lv.flow)); S.add(m); const s = 0.6 + Math.random() * 0.9; tween(1.9, (k) => { m.position.set(at.x + Math.sin(k * 9) * 0.12 + side * k * 2, at.y + k * 1.7, at.z); m.scale.setScalar(s * Math.min(1, k * 5)); m.material.opacity = 0.9 * (1 - k); }, () => S.remove(m)).idle = true; }
const busy = () => [...tweens].some((t) => !t.idle);
function frame(now) { requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; if (!G || document.hidden || !cv.clientWidth) return; step(dt); if (G) renderer.render(G.scene, camera); }
requestAnimationFrame(frame);
new ResizeObserver(() => { if (G) { finish(); fit(); if (!G.wait) { const sel = G.sel; G.sel = null; snap(); if (sel) { G.sel = sel; const [x, y, z] = home(sel.i); G.pins[sel.i].o.position.set(x, y, z + LIFT); show(); } } } }).observe(cv);
export function sound() { loud = !loud; if (loud) { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); sfx.land(); } return loud; }
export const state = () => (G ? { n: G.n, s: G.wait?.next ?? G.s, past: G.past, won: !$('win').hidden } : null);
/** For the tests only. */
export const test = { G: () => G, draw: () => renderer.render(G.scene, camera), px: (i) => px(home(i)), pxTarget: (t) => px(targetAt(t)), pxAir: airAt, finish, busy, step, camera };

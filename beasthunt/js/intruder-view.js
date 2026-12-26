// Intruder, drawn (2026-12-24). View only: intruder.js is the whole script, the sim runs its clock.
// The second beast loads quietly a few seconds into the hunt (one ~1 MB model, no textures) and is
// thrown away as soon as it has left, so a phone never carries it longer than the visit needs.
import * as THREE from 'three';
import { INTRUDE, BEATS, BLOWS, intruderPose, quarryPose, clashAt, clashSpot, brawling, actMark } from './intruder.js?v=20261225bh336';
import { MONSTERS } from 'bh/data';
import { buildMonster } from 'bh/models';
const angle = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
const flat = (g) => { g.rotateX(-Math.PI / 2); return g; };
const PROCEDURAL = { bramble: 'stomp', legacy_ember: 'bite', legacy_frost: 'spit' };
export class IntruderView {
  constructor(scene, k) {
    this.scene = scene; this.k = k; this.def = MONSTERS[k]; this.walk = 0; this.phase = ''; this.last = null;
    this.G = buildMonster(k, 1); this.G.root.visible = false; scene.add(this.G.root);
    const mk = (geo, c) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); m.position.y = .07; m.visible = false; m.renderOrder = 2; scene.add(m); return m; };
    const lane = new THREE.PlaneGeometry(1, 1); lane.rotateX(-Math.PI / 2); lane.translate(0, 0, .5);
    this.lane = mk(lane, 0xff2a1a); this.disk = mk(flat(new THREE.CircleGeometry(1, 36)), 0xff2a1a); this.rim = mk(flat(new THREE.RingGeometry(.93, 1, 40)), 0xff5a3a);
    // Broken-part and rage reads of the shared actor code; the intruder never has either.
    this.m = { broke: {}, enr: false, walk: 0, spin: 0, hp: 1 };
  }
  get ready() { return !this.G.status || this.G.status === 'ready'; }
  get failed() { return this.G.status === 'failed'; }
  // iv0/iv1, m0/m1: the visit and the quarry one tick ago and now; a: how far between them we draw.
  // Returns the phase just entered ('land', 'clash', 'l', 'w'; 'prov', 'dead', 'x' once hunted) or ''.
  update(iv0, iv, m0, m, a, dt) {
    const R = this.G.root;
    if (!iv || !this.ready) { R.visible = false; this.lane.visible = this.disk.visible = this.rim.visible = false; return ''; }
    const p = intruderPose(iv, m), q = iv0 && iv0.t0 === iv.t0 && iv0.t <= iv.t ? intruderPose(iv0, m0) : p, s = this.def.scale;
    const x = q.x + (p.x - q.x) * a, y = q.y + (p.y - q.y) * a, z = q.z + (p.z - q.z) * a, yaw = angle(q.yaw, p.yaw, a);
    this.walk += this.last && dt > 0 ? Math.min(1, Math.hypot(x - this.last.x, z - this.last.z)) : 0; this.last = { x, y, z };
    Object.assign(this.m, { atk: null, ak: null }, p, { x, y, z, yaw, walk: this.walk, enr: p.state === 'chase' });
    R.visible = true; R.position.set(x, y, z); R.rotation.y = yaw; R.scale.setScalar(p.gone > .7 ? Math.max(.01, 1 - (p.gone - .7) / .3) : 1);
    this.G.motion?.sync(this.m, dt, 1);
    this.marks(iv, m, p, s);
    const c = clashAt(iv), now = iv.dead ? 'dead' : iv.e != null ? iv.f : iv.act ? 'prov' : c != null && c >= 0 ? 'clash' : iv.t >= INTRUDE.leap ? 'land' : 'in';
    if (now === this.phase) return ''; this.phase = now; return now;
  }
  marks(iv, m, p, s) {
    if (iv.act) return this.actMarks(iv);
    const u = iv.c == null || iv.e != null ? -1 : iv.t - iv.c, L = this.lane, wide = this.def.dims.bw * s * 2 + 1;
    L.visible = u >= 0 && u < INTRUDE.wind + iv.d;
    if (L.visible) { const len = Math.max(.1, Math.hypot(p.x - m.x, p.z - m.z) - iv.gap * .5); L.position.x = p.x; L.position.z = p.z; L.rotation.y = Math.atan2(-iv.dx, -iv.dz); L.scale.set(wide, 1, len); L.material.opacity = .16 + .3 * Math.min(1, u / INTRUDE.wind); }
    // Where the next blow lands: a disc that fills as it comes.
    const c = clashAt(iv); let k = -1; if (c != null) for (const b of BEATS) { const left = b - c; if (left > 0 && left < INTRUDE.tele) k = 1 - left / INTRUDE.tele; }
    const D = this.disk, O = this.rim; D.visible = O.visible = k >= 0; if (k < 0) return;
    const sp = clashSpot(iv, m); D.position.x = O.position.x = sp.x; D.position.z = O.position.z = sp.z; O.scale.setScalar(INTRUDE.ring); D.scale.setScalar(INTRUDE.ring * (.35 + .65 * k)); D.material.opacity = .14 + .3 * k; O.material.opacity = .75;
  }
  // A provoked intruder's next blow: a lane for the charge, a filling disc for the rest.
  actMarks(iv) {
    const M = actMark(iv, this.def), L = this.lane, D = this.disk, O = this.rim; L.visible = !!M?.lane; D.visible = O.visible = !!M && !M.lane; if (!M) return;
    if (M.lane) { L.position.x = M.x; L.position.z = M.z; L.rotation.y = M.yaw; L.scale.set(M.r * 2, 1, Math.max(.1, Math.hypot(M.x1 - M.x, M.z1 - M.z) + M.r)); L.material.opacity = .16 + .3 * M.k; return; }
    D.position.x = O.position.x = M.x; D.position.z = O.position.z = M.z; O.scale.setScalar(M.r); D.scale.setScalar(M.r * (.35 + .65 * M.k)); D.material.opacity = .14 + .3 * M.k; O.material.opacity = .75;
  }
  dispose() {
    this.G.dispose?.(); this.scene.remove(this.G.root);
    for (const o of [this.lane, this.disk, this.rim]) { this.scene.remove(o); o.geometry.dispose(); o.material.dispose(); }
  }
}
// The quarry while it is held in the fight: the same state object with the bout's moves in place of
// the long stagger the sim holds it in. mon picks a move the hand-built (non-GLB) rigs can play.
export function quarryView(m, mon) {
  const q = m.iv ? quarryPose(m.iv, m) : null; if (!q) return null;
  const ak = q.state === 'atk' ? PROCEDURAL[mon] || q.ak : null;
  return { ...m, state: q.state, t: q.t, dur: q.dur, moving: 0, enr: false, ak, atk: q.atk || null, back: q.back };
}
export { BLOWS, brawling };

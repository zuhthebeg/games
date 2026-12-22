import * as THREE from 'three';
import { PoseScratch, crouch, twist } from './limb-ik.js?v=20261222bh220';
// Bow body language (2026-12-13), view only. A charged shot drops into a low
// archer's crouch while the string comes back (sit, then pull), holds it as
// the charge grows, and the release kicks the chest back before standing up.
// A counter shot after a perfect dodge goes lower and kicks harder.
// Layered after the mixer, normal-pose bridge and charge-walk; restored first
// on the next frame. No sim or wire state.
const smooth = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const UP = new THREE.Vector3(0, 1, 0);
export const BOW_CROUCH = .2, BOW_COUNTER_CROUCH = .27;
export const BOW_TUMBLE = .24; // = CROLL.tumble in bow-motion.js
// Three quick shots in a row (round #52): each one sits a little lower into the draw and
// kicks back harder on the release, so the third shot reads as the end of the volley.
export const BOW_RHYTHM = Object.freeze([{ drop: .03, lean: .02, kick: .08 }, { drop: .07, lean: .04, kick: .12 }, { drop: .13, lean: .08, kick: .22 }]);
export function bowPoseTargets(p, hold) {
  const out = { drop: 0, lean: 0, kick: 0 };
  if (p.state === 'charge') {
    const sit = smooth((p.t || 0) / .22), walk = Math.min(1, p.moving || 0);
    out.drop = BOW_CROUCH * sit * (1 - .55 * walk); out.lean = .1 * sit;
  } else if (p.state === 'atk' && p.cur?.roll && (p.t || 0) < BOW_TUMBLE) {
    // The dodge counter's tumble (bow-motion.js CROLL): the roll clip alone, no crouch on top.
  } else if (p.state === 'atk' && p.cur && (p.combo === -1 || p.cur.charge > 0)) {
    // hold: the crouch carried in from the charge (or the counter's own dive).
    const a = p.cur, after = (p.t || 0) - a.h0, from = a.roll ? BOW_COUNTER_CROUCH : hold ?? BOW_CROUCH;
    const low = p.counter ? from + (BOW_COUNTER_CROUCH - from) * smooth((p.t || 0) / Math.max(a.h0, 1e-3)) : from;
    out.drop = low * (after <= 0 ? 1 : 1 - smooth(after / .38));
    out.lean = .1 * Math.min(1, out.drop / BOW_CROUCH);
    if (after >= 0) out.kick = (p.counter ? .34 : .14 + .14 * (p.frac || 0)) * Math.exp(-after * 9) * smooth(after / .03);
  } else if (p.state === 'atk' && p.cur?.shot && p.combo >= 0 && p.combo <= 2) {
    const r = BOW_RHYTHM[p.combo], t = p.t || 0, after = t - p.cur.h0;
    const k = after <= 0 ? smooth(t / Math.max(.06, p.cur.h0 * .7)) : 1 - smooth(after / .3);
    out.drop = r.drop * k; out.lean = r.lean * k;
    if (after >= 0) out.kick = r.kick * Math.exp(-after * 11) * smooth(after / .03);
  } else if (p.state === 'atk' && p.cur && (p.t || 0) >= p.cur.h0) {
    const after = p.t - p.cur.h0; out.kick = .08 * Math.exp(-after * 12) * smooth(after / .03);
  }
  return out;
}
export class BowPose {
  constructor(b) {
    this.b = b; this.scratch = new PoseScratch(); this.cur = { drop: 0, lean: 0 };
    const n = b.bones; this.chain = ['Hips', 'Spine', 'Spine1', 'Spine2', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot'].map(k => n[k]).filter(Boolean);
    this.ok = this.chain.length === 10;
  }
  restore() { this.scratch.restore(); }
  apply(p, dt) {
    if (!this.ok) return;
    const c = this.cur, key = p.state === 'atk' ? (p.attackTick ?? '') + ':' + p.combo : null;
    if (p.state === 'atk' && (key !== this.atkKey || (p.t || 0) < (this.lastT ?? 0) - 1e-6)) this.hold = c.drop;
    this.atkKey = key; this.lastT = p.t || 0;
    const want = bowPoseTargets(p, this.hold), k = dt > 0 ? 1 - Math.exp(-18 * dt) : 0;
    // Attacks follow their own curve from the held crouch; the charge eases in;
    // anything else (roll, hit, idle...) drops the overlay outright.
    for (const n of ['drop', 'lean']) c[n] = p.state === 'atk' ? want[n] : p.state === 'charge' ? c[n] + (want[n] - c[n]) * k : 0;
    if (c.drop < 1e-4 && c.lean < 1e-4 && want.kick < 1e-4) return;
    const b = this.b, n = b.bones; this.scratch.begin(this.chain);
    const root = b.model.parent || b.model; root.updateWorldMatrix(true, true);
    const rq = root.getWorldQuaternion(new THREE.Quaternion()), fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(rq), right = new THREE.Vector3(1, 0, 0).applyQuaternion(rq);
    const pitch = c.lean - want.kick;
    for (const s of ['Spine', 'Spine1', 'Spine2']) twist(n[s], right, pitch / 3);
    if (want.kick > 0) twist(n.Spine2, UP, want.kick * .4);
    crouch(n, c.drop, fwd, 1);
    b.model.updateWorldMatrix(true, true);
  }
}

import * as THREE from 'three';
import { syncHunterGS } from 'bh/gs-motion';
import { chargeGlow, glowMats } from './heavy-arms.js?v=20261213bh16';
// Hammer hunter presentation (2026-12-13), view only. Maria's two-handed clips
// drive the hammer like the greatsword: side swing (h), return swing (h2),
// overhead slam (v), charged slam (heavy). The hold is shown as a spin: the
// arms hold the spin clip's swing-through frame while the root turns, faster
// with each charge level. Nothing here writes simulation or wire state.
const TAU = Math.PI * 2;
const clamp = THREE.MathUtils.clamp;
const ease = k => k * k * (3 - 2 * k);
// Proxy attack whose clip clock maps 1:1 onto the spin clip: [0,h0] -> windup,
// [h0,h1] -> the swing marks. A frozen proxy time gives a held frame.
const SPIN_HOLD = Object.freeze({ dur: 3, h0: 1, h1: 2, mv: 0, sw: 'spin' });
const SPIN_MARK = [.7333, 1.3], HOLD_TIME = 1.0, WIND = .28;
const proxyT = c => c <= SPIN_MARK[0] ? c / SPIN_MARK[0] : 1 + (c - SPIN_MARK[0]) / (SPIN_MARK[1] - SPIN_MARK[0]);
// Turns of the hold: eases in, then 0.8 -> 2.2 turns/s across the charge, then holds.
export function hammerSpin(t, charge = 1.3) {
  const w0 = .8, w1 = 2.2, a = Math.min(t, WIND), ramp = a * a / (2 * WIND) * w0;
  const u = Math.min(Math.max(t - WIND, 0), charge - WIND), mid = w0 * u + (w1 - w0) * u * u / (2 * (charge - WIND));
  const rest = Math.max(0, t - charge) * w1;
  return (ramp + mid + rest) * TAU;
}
const wrap = a => { a %= TAU; if (a > Math.PI) a -= TAU; if (a < -Math.PI) a += TAU; return a; };

export function syncHunterHammer(p, H, dt, clock = 0, charge = 1.3) {
  const gs = H.gs; if (!gs) return false;
  const hm = H.hm ||= { last: null, angle: 0, carry: 0, carryAge: 1, mats: glowMats(gs.sword) };
  let q = p;
  if (p.state === 'charge') {
    const t = p.t || 0, c = t < WIND ? ease(t / WIND) * HOLD_TIME : HOLD_TIME;
    hm.angle = hammerSpin(t, charge);
    q = { ...p, state: 'atk', combo: 0, cur: SPIN_HOLD, t: proxyT(Math.max(.001, c)), spin: hm.angle, moving: 0 };
  } else {
    // Release: keep the spin's leftover turn and unwind it into the slam.
    if (hm.last === 'charge' && p.state === 'atk') { hm.carry = wrap(hm.angle); hm.carryAge = 0; }
    if (p.state === 'atk' && hm.carryAge < .16) { q = { ...p, spin: (p.spin || 0) + hm.carry * (1 - ease(hm.carryAge / .16)) }; hm.carryAge += Math.max(0, dt); }
  }
  syncHunterGS(q, H, dt, clock);
  // Lets the Maria release blend run from the spin pose into the slam.
  if (p.state === 'charge') gs.mariaLastState = 'charge';
  const level = p.state === 'charge' ? Math.min(2, Math.floor(p.clv || 0)) : p.state === 'atk' && p.combo === -1 && p.t < (p.cur?.h1 ?? 0) ? Math.min(2, Math.floor((p.frac || 0) * 3)) : -1;
  chargeGlow(hm.mats, level, gs.sword.userData.weaponColor || 0xffb13b, clock);
  hm.last = p.state;
  return true;
}
// World position of the hammer head's centre and its nearer striking face.
export function hammerHead(H, out = new THREE.Vector3()) {
  const head = H.gs?.sword.userData.head; if (!head) return null;
  head.updateWorldMatrix(true, false); return head.getWorldPosition(out);
}
// Ribbon pair for the trail: inner haft point to the head's centre.
export function hammerTrailPair(H, pair) {
  const head = H.gs?.sword.userData.head; if (!head) return null;
  head.updateWorldMatrix(true, false);
  pair.tip.set(0, -.1, 0); head.localToWorld(pair.tip);
  pair.base.set(0, .9, 0); head.localToWorld(pair.base);
  return pair;
}
// Slam contact: light 3 (overhead) and the charged slam cross h0 once.
export function crossedSlam(p, view) {
  const slam = p.weapon === 'hm' && p.state === 'atk' && p.cur?.slam;
  if (!slam) { view.slamSeen = false; return false; }
  if (!view.slamSeen || p.t < view.slamTime || p.cur.sw !== view.slamSw) view.slamFired = false;
  view.slamSeen = true; view.slamTime = p.t; view.slamSw = p.cur.sw;
  if (view.slamFired || p.t < p.cur.h0) return false;
  view.slamFired = true; return true;
}

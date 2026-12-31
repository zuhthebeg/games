import * as THREE from 'three';
import { syncHunterGS } from 'bh/gs-motion';
import { PoseScratch, twoBone, rotateWorld } from './limb-ik.js?v=20261231bh407';
import { chargeGlow, glowMats } from './heavy-arms.js?v=20261231bh407';
import { hammerPhase, hammerSwingAt } from './hammer-timing.js?v=20261231bh407';
// Hammer hunter presentation (2026-12-13, rev 3), view only. Maria's own
// clips still carry the legs (stance, walk, roll, hits, downs), but every
// armed pose is the hammer's own, solved on top: the hammer rides on the
// shoulder at rest; the three normal blows flow into each other (a waist-high
// side swing ends low on the left, where the floor uppercut starts; the
// uppercut ends overhead, where the slam starts); the hips step into each blow
// and the head keeps looking ahead. Holding heavy winds up low behind the
// right hip; past the spin point the hunter spins with the hammer at arm's
// length, and the release is one last fast turn into a flat bat swing.
// Nothing here writes simulation or wire state.
const TAU = Math.PI * 2;
const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp;
const ease = k => k * k * (3 - 2 * k), accel = k => k * k * k, out2 = k => 1 - (1 - k) * (1 - k);
const V = () => new THREE.Vector3();
// Spin turns from the spin point on: eases in over SPIN_IN, then 1.7 -> 2.3 turns/s across `full` s.
const SPIN_IN = .35, W0 = 1.7, W1 = 2.3;
// Root turn of the sweep (radians): it winds back a little, whirls round so the head
// crosses the front at the hit (h0) and finishes the whole turn by h1. 2*PI after.
export const SWEEP = { back: .35, front: Math.PI / 2 };
export function hammerSweepTurn(a, t) {
  if (!a || a.sw !== 'spin') return 0;
  const lift = a.h0 * hammerPhase(a).lift;
  if (t <= lift) return -SWEEP.back * ease(t / lift);
  if (t <= a.h0) { const k = (t - lift) / Math.max(.01, a.h0 - lift); return -SWEEP.back + (SWEEP.front + SWEEP.back) * k * k; }
  if (t <= a.h1) return SWEEP.front + (TAU - SWEEP.front) * out2((t - a.h0) / Math.max(.01, a.h1 - a.h0));
  return TAU;
}
export function hammerSpin(u, full = 1.2) {
  if (u <= 0) return 0;
  const a = u < SPIN_IN ? W0 * u * u / (2 * SPIN_IN) : W0 * (u - SPIN_IN / 2);
  const v = Math.max(0, u - SPIN_IN), f = Math.min(v, full), extra = (W1 - W0) * (f * f / (2 * full) + Math.max(0, v - full));
  return (a + extra) * TAU;
}

// Poses for a 1.45 m shoulder: [forward, right, up]. g grip (right palm),
// d toward the head, s the striking face's travel, lift raises the whole body,
// shift moves the hips [forward, right] (a step into the blow), hip is the
// share of the twist the hips take (the feet stay planted).
const P = (g, d, s, crouch = 0, lean = 0, twist = 0, shift = [0, 0], lift = 0, hip = .35) => ({ g, d, s, crouch, lean, twist, shift, lift, hip, ext: 0 });
const REST = P([.16, .2, 1.1], [-.62, .2, .76], [1, 0, 0], 0, .02, -.04);
// Wind-up while charging: low, the head dragged behind the right hip.
const CHARGE = P([.02, .38, .9], [-.8, .45, -.32], [1, -.1, 0], .26, .2, -.6, [-.04, .06]);
// Spinning: arms out, the head at arm's length to the right, leaning back against it.
const SPIN = P([.22, .5, 1.0], [-.1, .99, -.06], [1, 0, 0], .2, -.1, -.25, [0, -.04], 0, .2);
const MOVES = {
  // Light 1: wound back to the right, then a flat swing across the body that ends low on the left.
  h: { wind: P([-.04, .42, 1.0], [-.5, .84, .18], [.5, -.8, 0], .14, -.04, -.8, [-.06, .08]),
    hit: P([.5, .08, 1.0], [.96, -.24, -.08], [-.2, -1, 0], .2, .24, .22, [.12, -.02]),
    follow: P([.28, -.4, .98], [.2, -.94, -.28], [-.6, -.7, 0], .2, .24, .8, [.08, -.06]), ext: .1 },
  // Light 2: from low on the left, an uppercut that ends overhead.
  h2: { wind: P([.24, -.36, .8], [.5, -.62, -.6], [.4, .1, 1], .3, .36, .55, [.02, -.06]),
    hit: P([.46, .04, 1.28], [.56, .05, .83], [0, 0, 1], .08, .02, -.08, [.12, 0]),
    follow: P([.12, .12, 1.62], [-.25, .1, .97], [-.6, 0, .4], 0, -.14, -.2, [.04, .02]), ext: .06 },
  // Light 3: arched back, then the head comes over the top into the floor.
  v: { wind: P([-.06, .08, 1.8], [-.62, .05, .78], [.8, 0, .6], .02, -.24, 0, [-.06, 0]),
    hit: P([.55, .05, .78], [.95, 0, -.31], [0, 0, -1], .34, .52, .05, [.16, 0]),
    follow: P([.5, .05, .8], [.95, 0, -.29], [0, 0, -1], .32, .48, .05, [.16, 0]), hold: true, ext: .08 },
  // Charged slam: a hop that lifts the hammer over the head, then a buried strike.
  heavy: { wind: P([-.1, .06, 1.92], [-.5, .04, .86], [.86, 0, .5], 0, -.26, 0, [-.04, 0], .26),
    hit: P([.58, .05, .76], [.95, 0, -.27], [0, 0, -1], .4, .6, .04, [.2, 0]),
    follow: P([.54, .05, .78], [.95, 0, -.27], [0, 0, -1], .38, .56, .04, [.2, 0]), hold: true, ext: .08 },
  // Sweep (A then B, 2026-12-21): loaded back to the right like light 1, then the
  // whole body whirls one turn with the head out at arm's length (hammerSweepTurn
  // turns the root), and the swing unwinds low on the left.
  spin: { wind: P([-.04, .44, 1.0], [-.55, .82, .1], [.55, -.8, 0], .2, -.02, -.85, [-.08, .08], 0, .45),
    hit: P([.22, .5, 1.02], [-.08, .99, -.08], [1, 0, 0], .22, -.12, -.25, [.02, -.04], 0, .3),
    follow: P([.2, .46, 1.0], [-.06, .98, -.18], [1, 0, -.1], .24, -.08, -.3, [.04, -.04], 0, .3), ext: .12 },
  // Bat swing out of the spin: loaded back over the right shoulder, a flat
  // full-body sweep through the front, and the head wrapping around the left shoulder.
  bat: { wind: P([-.06, .42, 1.22], [-.55, .62, .56], [.7, -.4, -.3], .2, -.02, -.95, [-.08, .08], 0, .45),
    hit: P([.56, .06, 1.08], [.94, -.3, .02], [-.35, -.94, 0], .24, .18, .35, [.16, -.04], 0, .45),
    follow: P([.16, -.36, 1.38], [-.45, -.62, .64], [-.8, .3, .5], .1, .04, 1.15, [.1, -.1], 0, .45), ext: .14 },
  // B after the slam (combo node 5, round #51). Its data move is the same overhead slam,
  // so it used to jump back to the shoulder and slam again. Now it starts from the slam's
  // buried pose: the head drags back low along the floor behind the right hip, then a big
  // rising swing through the front (a small hop at contact) that wraps up over the left shoulder.
  golf: { wind: P([-.08, .38, .72], [-.72, .32, -.62], [1, -.2, .3], .34, .3, -.9, [-.07, .07], 0, .5),
    hit: P([.48, .06, 1.02], [.8, -.12, .58], [.3, -.3, 1], .12, .06, .15, [.16, -.02], .1, .45),
    follow: P([.08, -.3, 1.62], [-.35, -.52, .78], [-.6, .3, .6], 0, -.16, 1.0, [.08, -.08], 0, .45), ext: .14 },
  // Charged release by level (round #57). The data move is one slam whatever the charge, so a
  // tap of heavy used to hop and bury the hammer like a full charge. Now the release grows with
  // the charge: level 1 (under a third) is a flat side swing out of the low wind-up, level 2
  // (under two thirds) a rising strike that lifts the hunter onto the toes, and only a full
  // charge hops into the buried slam. Same timing and damage as before; view only.
  hside: { wind: P([-.08, .46, 1.0], [-.45, .88, .1], [.5, -.85, 0], .26, -.04, -1.0, [-.08, .1], 0, .45),
    hit: P([.56, .06, 1.0], [.97, -.2, -.06], [-.25, -.97, 0], .28, .28, .3, [.18, -.03], 0, .45),
    follow: P([.22, -.46, .98], [.05, -.97, -.24], [-.7, -.6, 0], .26, .26, 1.0, [.1, -.08], 0, .45), ext: .14 },
  // B after light 1 (combo node 3, round #81). Its data move is light 1's side swing again, so the
  // hammer used to jump back to the right and repeat the same blow. Now it returns from where light 1
  // ended: loaded low on the left, a backhand swing across the front that ends up on the right.
  back: { wind: P([.18, -.44, .96], [-.42, -.87, .2], [.5, .82, 0], .18, -.02, .85, [-.06, -.08], 0, .45),
    hit: P([.5, -.04, 1.04], [.96, .22, -.06], [-.2, 1, 0], .2, .22, -.2, [.13, .02], 0, .45),
    follow: P([.2, .42, 1.06], [.12, .95, -.2], [-.6, .7, 0], .2, .2, -.85, [.08, .07], 0, .45), ext: .12 },
  hup: { wind: P([-.06, .4, .72], [-.75, .4, -.52], [1, -.1, .4], .36, .3, -.75, [-.06, .06]),
    hit: P([.5, .04, 1.22], [.7, -.02, .71], [.2, 0, 1], .1, 0, .05, [.18, 0], .12),
    follow: P([.1, .1, 1.66], [-.3, .08, .95], [-.6, 0, .4], 0, -.18, -.15, [.08, .02], .04), ext: .1 },
};
// Charge level of a charged release (0 side swing, 1 rising strike, 2 slam), or -1 when the move
// is not a charged release or its charge is unknown (a remote hunter: it plays the full slam).
export const HM_TIER = ['hside', 'hup', 'heavy'];
export function hammerTier(p) {
  if (!p?.cur || p.cur.sw !== 'heavy' || p.combo !== -1 || !Number.isFinite(p.frac)) return -1;
  return Math.min(2, Math.max(0, Math.floor(p.frac * 3 + 1e-6)));
}
// The finisher after the slam plays the rising swing (data keeps sw 'v').
export const hammerMove = (p) => { if (!p?.cur) return null; if (p.cur.finisher && p.combo === 5) return 'golf'; if (p.combo === 3 && p.cur.sw === 'h') return p.hmAlt ? 'h' : 'back'; const k = hammerTier(p); return k >= 0 ? HM_TIER[k] : MOVES[p.cur.sw] ? p.cur.sw : 'h'; };
// Which light move each normal combo index plays (data: h, h2, v).
const LIGHT = ['h', 'h2', 'v'];
export function mix(a, b, k) {
  const out = {};
  for (const key in a) out[key] = Array.isArray(a[key]) ? a[key].map((v, i) => lerp(v, b[key][i], k)) : lerp(a[key], b[key], k);
  return out;
}
// The body (hips, spine, step) moves by kb and the arms and hammer by ka, so the
// body can lead a heavy swing and the hammer head drag behind it.
const BODY = ['crouch', 'lean', 'twist', 'shift', 'lift', 'hip'];
export function mix2(a, b, kb, ka) {
  const out = mix(a, b, ka);
  for (const key of BODY) out[key] = Array.isArray(a[key]) ? a[key].map((v, i) => lerp(v, b[key][i], kb)) : lerp(a[key], b[key], kb);
  return out;
}
// The load before the blow: the wind-up pushed a little further away from the hit, sitting lower.
function deepen(M) {
  if (M.deep) return M.deep;
  const o = mix(M.hit, M.wind, 1.16); o.crouch = M.wind.crouch + .06; o.lift = M.wind.lift * 1.12; o.hip = M.wind.hip; o.ext = 0;
  return (M.deep = o);
}
// The pose the sim state calls for (view only). spinAt: when a held charge starts spinning.
export function hammerPose(p, spinAt = 1.7) {
  const t = p.t || 0;
  if (p.state === 'charge') {
    if (t < spinAt) { const c = mix(REST, CHARGE, ease(clamp(t / .25, 0, 1))); c.crouch += .02 * Math.min(2, p.clv || 0); return c; }
    return mix(CHARGE, SPIN, ease(clamp((t - spinAt) / .22, 0, 1)));
  }
  if (p.state === 'atk' && p.cur) {
    const a = p.cur, M = MOVES[hammerMove(p)], h0 = a.h0, h1 = a.h1, dur = a.dur;
    // A linked blow starts where the last one ended (its follow-through).
    const prev = p.combo > 0 && M === MOVES[LIGHT[p.combo]] ? MOVES[LIGHT[p.combo - 1]] : null;
    const start = a.sw === 'heavy' ? CHARGE : a.sw === 'bat' ? SPIN : M === MOVES.golf ? MOVES.v.follow : M === MOVES.back ? MOVES.h.follow : p.hmAlt && M === MOVES.h ? MOVES.back.follow : prev ? prev.follow : p.hmStart || REST;
    // Heave the hammer up (hips sink first, the arms follow), sink deeper into the
    // load for a beat, then the body leads the downswing and the head whips in late.
    const ph = hammerPhase(a), lift = h0 * ph.lift, swing = h0 * ph.swing, deep = deepen(M);
    if (t < lift) { const k = t / lift; return mix2(start, M.wind, ease(Math.min(1, k * 1.4)), ease(k)); }
    if (t < swing) return mix(M.wind, deep, out2((t - lift) / Math.max(.01, swing - lift)));
    if (t < h0) {
      const k = (t - swing) / (h0 - swing);
      // Distribute rotation across the downswing, not just its last frame.
      const o = mix2(deep, M.hit, ease(Math.min(1, k * 1.5)), k * (.68 + .32 * k));
      if(M===MOVES.h||M===MOVES.back){
        // A straight lerp cuts across the centre, snapping the normalised
        // handle through its middle. Travel around the grip instead.
        const az=d=>Math.atan2(d[1],d[0]), from=az(deep.d), delta=az(M.hit.d)-from;
        const heading=from+Math.atan2(Math.sin(delta),Math.cos(delta))*k*(.42+.58*k);
        const reach=d=>Math.hypot(d[0],d[1]), radius=lerp(reach(deep.d),reach(M.hit.d),k);
        o.d[0]=radius*Math.cos(heading);o.d[1]=radius*Math.sin(heading);
      }
      o.ext = (M.ext || 0) * Math.sin(Math.PI * k); return o;
    }
    // Momentum carries the head past the follow-through, then it settles back.
    if (t < h1) { const k = (t - h0) / Math.max(.01, h1 - h0); return mix2(M.hit, M.follow, out2(k), out2(k) + .16 * Math.sin(Math.PI * k)); }
    // Hold the follow-through a beat (slams longer), then haul the heavy hammer back to the shoulder.
    const k = clamp((t - h1) / Math.max(.01, dur - h1), 0, 1), hold = M.hold ? .3 : .22, back = clamp((k - hold) / (1 - hold), 0, 1);
    return mix2(M.follow, REST, ease(Math.min(1, back * 1.3)), ease(back) ** 2);
  }
  return REST;
}

// Weight layer (view only). The hammer head is a heavy mass on a spring behind the
// posed direction: it lags the body on the way up and through the swing, stops
// dead on what it hits and rebounds a little, and the body carries its weight —
// hips shift away from it, knees bend under it, the trunk is dragged by its
// momentum and the knees soak up each impact. Timing (the sim) is untouched.
export const HM_WEIGHT = { k: 230, zeta: .58, bounce: .22, lag: .32, counter: .07, sink: .05, drag: .05, dip: .09 };
// lock (0..1) pulls the head onto the pose so it catches up exactly at the moment of contact.
export function hammerWeight(st, pose, dt, hit = false, lock = 0, C = HM_WEIGHT) {
  const c = 2 * C.zeta * Math.sqrt(C.k);
  if (!st.d) { st.d = pose.d.slice(); st.v = [0, 0, 0]; st.dip = 0; st.out = pose.d.slice(); st.u = [0, 0, 0]; }
  if (dt > 0) {
    const n = Math.min(8, Math.ceil(dt * 240)), h = dt / n;
    for (let s = 0; s < n; s++) for (let i = 0; i < 3; i++) { st.v[i] += (C.k * (pose.d[i] - st.d[i]) - c * st.v[i]) * h; st.d[i] += st.v[i] * h; }
    st.dip *= Math.exp(-7 * dt);
  }
  // The arms can only let the head trail so far behind where the hands are taking it.
  const gap = Math.hypot(st.d[0] - pose.d[0], st.d[1] - pose.d[1], st.d[2] - pose.d[2]);
  if (gap > C.lag) { const f = 1 - C.lag / gap; for (let i = 0; i < 3; i++) { st.d[i] += (pose.d[i] - st.d[i]) * f; st.v[i] *= 1 - f; } }
  // The swing whips the head through: it catches the pose up by the contact frame.
  if (lock > 0) for (let i = 0; i < 3; i++) st.d[i] = lerp(st.d[i], pose.d[i], lock);
  if (hit) {
    // Contact: the head stops where it struck and kicks back off it; the knees take the shock.
    for (let i = 0; i < 3; i++) { st.v[i] = clamp(-st.u[i] * C.bounce, -4, 4); st.d[i] = pose.d[i]; }
    st.dip = C.dip;
  }
  if (dt > 0) for (let i = 0; i < 3; i++) st.u[i] = (st.d[i] - st.out[i]) / dt;
  st.out = st.d.slice();
  const d = st.d, o = { ...pose, d: d.slice(), shift: [...(pose.shift || [0, 0])] }, reach = Math.hypot(d[0], d[1]);
  // Counterweight: hips move away from where the head hangs, and sit lower the further out it is.
  o.shift[0] -= C.counter * d[0]; o.shift[1] -= C.counter * d[1];
  o.crouch += C.sink * reach + st.dip;
  // Momentum: the head's sideways travel drags the trunk round with it.
  const yawRate = d[0] * st.v[1] - d[1] * st.v[0];
  o.twist += clamp(-C.drag * yawRate, -.3, .3);
  return o;
}

export function syncHunterHammer(p, H, dt, clock = 0, W = null) {
  const gs = H.gs; if (!gs) return false;
  const spinAt = W?.heavy?.spinAt ?? 1.7, spinFull = W?.bat?.spinFull ?? 1.2;
  const hm = H.hm ||= { last: null, angle: 0, carry: 0, carryAge: 1, carryDur: .3, mats: glowMats(gs.sword), scratch: new PoseScratch(), w: 0, pose: null, from: null, fromAge: 1 };
  hm.scratch.restore();
  // Legs and body come from Maria's idle/walk; the hammer pose replaces the arms.
  const armed = ['idle', 'charge', 'atk'].includes(p.state);
  const q = armed ? { ...p, state: 'idle', cur: null, combo: undefined, spin: 0, counter: false, moving: p.state === 'atk' ? 0 : p.moving } : p;
  syncHunterGS(q, H, dt, clock);
  if (!hm.touched) {
    const B = gs.bones;
    hm.touched = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'RightArm', 'RightForeArm', 'RightHand', 'LeftArm', 'LeftForeArm', 'LeftHand', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot'].map(n => B[n]).filter(Boolean);
  }
  // Root turn: the spin turns the body; the bat release finishes the turn
  // forward (fast, then slowing into the load) so the swing faces where the hunter aims.
  let spin = 0;
  if (p.state === 'charge' && (p.t || 0) >= spinAt) { hm.angle = hammerSpin((p.t || 0) - spinAt, spinFull); spin = hm.angle; }
  else {
    if (hm.last === 'charge' && p.state === 'atk' && p.cur?.sw === 'bat' && hm.angle > 0) {
      const m = ((hm.angle % TAU) + TAU) % TAU; hm.carry = m > 1e-3 ? m - TAU : 0; hm.carryAge = 0;
      hm.carryDur = clamp(-hm.carry / 15, .12, (p.cur.h0 || .4) * hammerPhase(p.cur).lift);
    }
    if (p.state === 'atk' && p.cur?.sw === 'spin') spin = hammerSweepTurn(p.cur, p.t || 0);
    if (p.state === 'atk' && p.cur?.sw === 'bat' && hm.carryAge < hm.carryDur) { spin = hm.carry * (1 - out2(hm.carryAge / hm.carryDur)); hm.carryAge += Math.max(0, dt); }
    if (p.state !== 'charge') hm.angle = 0;
  }
  H.root.rotation.y = (p.yaw || 0) + spin; H.yawExtra = spin;
  // A new move (or a combo link) starts from wherever the last pose was.
  const sig = p.state + ':' + (p.cur?.sw || '') + ':' + (p.combo ?? '');
  // B again after the backhand (round #82) swings back the other way (light 1's side swing from the
  // right, where the backhand ended), so repeated presses alternate left and right instead of
  // snapping back to the left each time.
  if (sig !== hm.sig || (p.t || 0) < (hm.lastT ?? 0) - 1e-6) {
    if (hm.pose) { hm.from = hm.pose; hm.fromAge = 0; }
    hm.alt = p.state === 'atk' && p.combo === 3 && p.cur?.sw === 'h' && hm.move === 'back';
    // A blow chained straight out of another (round #103), with no authored start of its own (light 1
    // again after the slam, the B finish or a sweep), winds up from where the last blow left the
    // hammer instead of hauling it back to the shoulder first.
    hm.start = p.state === 'atk' && hm.last === 'atk' && hm.pose ? hm.pose : null;
  }
  hm.sig = sig; hm.lastT = p.t || 0;
  const pa = hm.alt || hm.start ? { ...p, ...(hm.alt ? { hmAlt: true } : {}), ...(hm.start ? { hmStart: hm.start } : {}) } : p;
  hm.move = p.state === 'atk' ? hammerMove(pa) : null;
  let pose = hammerPose(pa, spinAt);
  if (hm.from && hm.fromAge < .1) { pose = mix(hm.from, pose, ease(hm.fromAge / .1)); hm.fromAge += Math.max(0, dt); }
  hm.pose = pose;
  const target = armed ? 1 : 0;
  hm.w = dt > 0 ? hm.w + (target - hm.w) * (1 - Math.exp(-20 * dt)) : target;
  // Contact: once per blow, as the sim's hit time is crossed.
  const a = p.state === 'atk' ? p.cur : null, hit = !!a && (p.t || 0) >= a.h0 && hm.hitCur !== a;
  if (hit) hm.hitCur = a; if (!a || (p.t || 0) < a.h0) hm.hitCur = null;
  const sw = a ? hammerSwingAt(a) : 0, lock = a && (p.t || 0) > sw && (p.t || 0) < a.h0 ? ((p.t - sw) / Math.max(.01, a.h0 - sw)) ** 1.15 : 0;
  const weighted = hammerWeight(hm.wt ||= {}, pose, dt, hit, lock);
  if (armed && hm.w > .002) applyHammerPose(gs, H, hm, weighted, hm.w, p, clock);
  if (p.state === 'charge') gs.mariaLastState = 'charge';
  const strong = p.state === 'atk' && p.t < (p.cur?.h1 ?? 0);
  const level = p.state === 'charge' ? ((p.t || 0) >= spinAt ? 2 : Math.min(2, Math.floor(p.clv || 0))) : strong && p.combo === -2 ? 2 : strong && p.combo === -1 ? Math.min(2, Math.floor((p.frac || 0) * 3)) : -1;
  chargeGlow(hm.mats, level, gs.sword.userData.weaponColor || 0xffb13b, clock);
  hm.last = p.state;
  return true;
}

const F = V(), R = V(), U = new THREE.Vector3(0, 1, 0), O = V();
const world = (v, k, out) => out.copy(O).addScaledVector(F, v[0] * k).addScaledVector(R, v[1] * k).addScaledVector(U, v[2] * k);
const dir = (v, out) => out.set(0, 0, 0).addScaledVector(F, v[0]).addScaledVector(R, v[1]).addScaledVector(U, v[2]).normalize();
// Lower the hips, step them along the floor and turn them about up, with both feet kept where they were.
export function plantHips(B, drop, step, yaw, fwd, w) {
  if (!B.Hips || !B.LeftFoot || !B.RightFoot) return;
  const hips = B.Hips; hips.updateWorldMatrix(true, true);
  const feet = ['Left', 'Right'].map(s => ({ s, p: B[s + 'Foot'].getWorldPosition(V()), q: B[s + 'Foot'].getWorldQuaternion(new THREE.Quaternion()) }));
  const hw = hips.getWorldPosition(V()), want = hw.clone().add(step.clone().multiplyScalar(w)); want.y -= drop * w;
  const local = hips.parent.worldToLocal(want.clone()), now = hips.parent.worldToLocal(hw.clone());
  hips.position.add(local.sub(now)); hips.updateWorldMatrix(false, true);
  if (Math.abs(yaw * w) > 1e-4) rotateWorld(hips, new THREE.Quaternion().setFromAxisAngle(U, yaw * w));
  const hNow = hips.getWorldPosition(V());
  for (const f of feet) {
    const up = B[f.s + 'UpLeg'], lo = B[f.s + 'Leg'], ft = B[f.s + 'Foot'];
    const side = up.getWorldPosition(V()).sub(hNow).setY(0).normalize();
    twoBone(up, lo, ft, f.p, fwd.clone().addScaledVector(side, .35));
    ft.updateWorldMatrix(true, false);
    const pq = ft.parent.getWorldQuaternion(new THREE.Quaternion());
    ft.quaternion.copy(pq.invert().multiply(f.q)); ft.updateWorldMatrix(false, true);
  }
}
function applyHammerPose(gs, H, hm, Pz, w, p, clock) {
  const B = gs.bones;
  hm.scratch.begin(hm.touched);
  const yaw = H.root.rotation.y; F.set(Math.sin(yaw), 0, Math.cos(yaw)); R.set(-Math.cos(yaw), 0, Math.sin(yaw));
  H.root.position.y = Pz.lift * w; O.copy(H.root.position); O.y = 0;
  H.root.updateWorldMatrix(true, true);
  if (!hm.k) { const s = B.RightArm.getWorldPosition(V()).y - H.root.position.y; hm.k = s > .5 ? s / 1.45 : 1; }
  const k = hm.k, sh = Pz.shift || [0, 0];
  // Hips: drop, step into the blow, take part of the turn.
  const step = V().addScaledVector(F, sh[0] * k).addScaledVector(R, sh[1] * k);
  plantHips(B, Pz.crouch * k, step, Pz.twist * Pz.hip, F, w);
  // Chest: the rest of the turn and the lean, spread over the spine.
  const qLean = new THREE.Quaternion().setFromAxisAngle(R, -Pz.lean * w / 3), qTwist = new THREE.Quaternion().setFromAxisAngle(U, Pz.twist * (1 - Pz.hip) * w / 3);
  for (const n of ['Spine', 'Spine1', 'Spine2']) if (B[n]) rotateWorld(B[n], qLean.clone().multiply(qTwist));
  // The head keeps looking ahead: undo most of the turn and some of the lean at the neck.
  const look = new THREE.Quaternion().setFromAxisAngle(U, -Pz.twist * .55 * w).multiply(new THREE.Quaternion().setFromAxisAngle(R, Pz.lean * .45 * w));
  if (B.Neck) rotateWorld(B.Neck, look);
  // Charge tremble once the hold reaches level 2.
  const shake = p.state === 'charge' && (p.clv || 0) >= 2 ? Math.sin(clock * 41) * .012 : 0;
  const D = dir(Pz.d, V()), G = world(Pz.g, k, V()); G.y += shake + Pz.lift * w;
  // Hands swing out along the head's direction on the way into a blow.
  if (Pz.ext) G.addScaledVector(V().copy(D).setY(0), Pz.ext * k);
  // Right palm (the socket) onto the grip: two passes correct the palm offset.
  const poleR = V().copy(U).negate().addScaledVector(R, .8).addScaledVector(F, -.25).normalize();
  for (let i = 0; i < 2; i++) {
    const err = gs.socket.getWorldPosition(V()).sub(B.RightHand.getWorldPosition(V()));
    twoBone(B.RightArm, B.RightForeArm, B.RightHand, G.clone().sub(err), poleR, i ? 1 : w);
  }
  // Hammer frame: handle +Y (away from the head), striking face +X along the swing.
  const y = D.clone().negate(), x = dir(Pz.s, V()).addScaledVector(y, -dir(Pz.s, V()).dot(y));
  if (x.lengthSq() < 1e-6) x.copy(F).addScaledVector(y, -F.dot(y));
  x.normalize(); const z = x.clone().cross(y);
  const want = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  const parentQ = gs.socket.parent.getWorldQuaternion(new THREE.Quaternion()), cur = gs.socket.getWorldQuaternion(new THREE.Quaternion());
  gs.socket.quaternion.copy(parentQ.invert().multiply(cur.slerp(want, w)));
  gs.socket.updateWorldMatrix(false, true);
  // Left hand further down the grip, toward the head.
  const L = gs.socket.getWorldPosition(V()).addScaledVector(D, .34);
  twoBone(B.LeftArm, B.LeftForeArm, B.LeftHand, L, V().copy(U).negate().addScaledVector(R, -.8).normalize(), w);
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
// Contact moment of a slam (light 3, the charged slam) or the bat swing: true once as h0 is crossed.
export function crossedSlam(p, view) {
  const slam = p.weapon === 'hm' && p.state === 'atk' && (p.cur?.slam || p.cur?.sw === 'bat');
  if (!slam) { view.slamSeen = false; return false; }
  if (!view.slamSeen || p.t < view.slamTime || p.cur.sw !== view.slamSw) view.slamFired = false;
  view.slamSeen = true; view.slamTime = p.t; view.slamSw = p.cur.sw;
  if (view.slamFired || p.t < p.cur.h0) return false;
  view.slamFired = true; return true;
}

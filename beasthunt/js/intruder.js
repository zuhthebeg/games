// Intruder (2026-12-24, user: "좋아 난입 ㄱㄱ"): half-way through an elite hunt a second beast of the
// same region leaps into the hunting ground, charges the quarry and the two trade blows while the
// hunters are free to cut in; then the intruder runs off. Left alone it is a scripted guest.
// Hit it and it turns on the hunter (2026-12-25, user: "난입몬스터도 공격받으면 어그로끌려서
// 잡을수있게하자"): see HUNTED below. It can be killed, or loses interest and leaves.
//   in    : leaps in, lands INTRUDE.near m from the quarry on its far side, roars
//   wait  : from INTRUDE.ready s on it holds until the quarry is free (between two attacks)
//   rush  : (c) lowers its head for .wind s, then charges; anyone in its lane is thrown
//   clash : the ram, then blow for blow at BEATS; each blow hurts what stands between the beasts
//   out   : (e) roars in triumph or slides away beaten, runs and leaps out of the ground
// While they fight every hunter hit on the quarry does INTRUDE.bonus more damage. Deal INTRUDE.push
// of its health in that time (or bring it down) and the intruder's last blow floors the quarry for
// INTRUDE.down s; otherwise the quarry wins, and stands spent. The blows cost the quarry health,
// so a hunt with an intruder is never longer for it.
// The whole visit is a function of its own clock (iv.t), so every co-op screen plays the same one:
// the host decides only when it starts, when the quarry is caught, and how it ends (monster events).
// Pure rules: no imports, no randomness, no THREE.
const TAU = Math.PI * 2;
export const INTRUDE = Object.freeze({
  hp: .55, min: .15, near: 20, aside: .55, over: 16, leap: 1.1, arc: 7, ready: 2.7, wind: .7, v: 21, rush: [.6, 1.8],
  bonus: 1.2, push: .05, down: 4.2, ram: .015, blow: .015, last: .03, hurt: 16, lane: 20, ring: 3.1,
  decide: .95, pre: { l: 1.7, w: 1.3, x: .5 }, run: 19, jump: 1.05, tele: .65,
});
// Seconds after the ram; the last one is the winner's.
export const BEATS = Object.freeze([0, 1.6, 3.0, 4.4, 6.0]);
// Who strikes at each beat: i = intruder, m = the quarry (the last is decided by iv.f).
export const BLOWS = Object.freeze(['i', 'm', 'i', 'm', 'f']);
export const SWING = Object.freeze({ pre: .65, dur: 1.4 });
// Light, untextured beasts with the shared clip set (idle/walk/run/swipe/smash/rush/roar/flinch/
// topple), about 1 MB and at most 25 draws each: a phone can carry one beside the quarry.
export const INTRUDERS = Object.freeze({
  forest: ['weevil', 'lacquer', 'chameleon', 'eater', 'mandrill', 'jade'],
  snow: ['glider', 'looper', 'penguin', 'owl', 'sickle', 'rime'],
  volcano: ['rhino', 'frill', 'pelican', 'newt', 'slag', 'shark', 'forge'],
  swamp: ['basin', 'darter', 'caiman', 'lotus', 'orchid'],
  dune: ['camel', 'fennec', 'cobra', 'bell'],
  cliff: ['yak', 'quill', 'veil', 'ram'],
  shore: ['dancer', 'shrimp', 'goby', 'walrus'],
  abyss: ['eel', 'sepia', 'loom', 'ray'],
  crystal: ['mole', 'chord', 'opal'],
});
function mix(s, n) { let h = (2166136261 ^ (n >>> 0)) >>> 0; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); return (h ^ (h >>> 13)) >>> 0; }
// Only live elite hunts have one; the pick comes from the hunt's own seed, not its random stream.
export function pickIntruder(q, biome, seed = 0) {
  if (!q?.elite || !Number.isFinite(q.arena)) return null;
  const list = (INTRUDERS[biome] || []).filter((k) => k !== q.mon);
  return list.length ? list[mix(q.id, seed) % list.length] : null;
}
// May it come now? The quarry must be on its feet between two attacks.
export const intrudeReady = (m) => !!m.ivk && !m.iv && !m.ivd && m.state === 'chase' && !m.rageQ && !m.hold && !m.captured
  && m.hp <= m.maxHp * INTRUDE.hp && m.hp > m.maxHp * INTRUDE.min;
// Provoked: it drops the quarry and fights the hunter who hit it with three plain moves. It has a
// small share of the quarry's health, no parts and no rage, and it never winds up while the
// quarry is attacking (up to .yield s), so there is one tell to read at a time.
//   prov: share of its health a hunter must take to turn it    bored: s without a hit before it leaves
//   side: radians it keeps between itself and the quarry round their hunter
//   down: s the quarry is floored when the intruder falls      gap: s between two of its moves
export const HUNTED = Object.freeze({
  hp: .07, prov: .03, roar: 1.25, v: 7, leg: .55, gap: 1.1, yield: 2, bored: 12, side: 1.5, die: 5.2, down: 4.2, stag: .34, flinch: .95,
  bite: Object.freeze({ w: .75, d: 1.55, r: 1.9, dmg: 13 }),
  slam: Object.freeze({ w: .95, d: 1.9, r: 2.3, dmg: 15 }),
  charge: Object.freeze({ w: .95, v: 16, far: 7.5, max: 17, over: 3, rest: .55, dmg: 16 }),
});
const len = (x, z) => Math.hypot(x, z) || 1;
// Metres from (x,z) to the ground's rim (radius R) along the unit vector (dx,dz).
export function toRim(x, z, dx, dz, R) { const b = x * dx + z * dz, c = x * x + z * z - R * R; return Math.max(0, -b + Math.sqrt(Math.max(0, b * b - c))); }
// The visit begins: it comes from behind the quarry as the hunter p sees it.
export function startIntrude(k, m, p, R) {
  let dx = m.x - p.x, dz = m.z - p.z; const d = len(dx, dz); dx /= d; dz /= d;
  // A little to the side with the longer run, so the quarry does not hide it from the hunter.
  { const at = (a) => [dx * Math.cos(a) + dz * Math.sin(a), -dx * Math.sin(a) + dz * Math.cos(a)], l = at(-INTRUDE.aside), r = at(INTRUDE.aside);
    [dx, dz] = toRim(m.x, m.z, ...l, R - 5) > toRim(m.x, m.z, ...r, R - 5) ? l : r; }
  // Too little room behind it: turn toward the middle of the ground.
  if (toRim(m.x, m.z, dx, dz, R - 5) < 11) { const s = Math.sign(dx * -m.z + dz * m.x) || 1, a = s * 1.25, x = dx * Math.cos(a) + dz * Math.sin(a), z = -dx * Math.sin(a) + dz * Math.cos(a);
    if (toRim(m.x, m.z, x, z, R - 5) > toRim(m.x, m.z, dx, dz, R - 5)) { dx = x; dz = z; } }
  const n = Math.max(6, Math.min(INTRUDE.near, toRim(m.x, m.z, dx, dz, R - 5)));
  return { k, t: 0, b: 0, lx: r3(m.x + dx * n), lz: r3(m.z + dz * n), dx: r3(dx), dz: r3(dz) };
}
const r3 = (v) => Math.round(v * 1000) / 1000;
// The quarry is caught: fix the line of the charge. gap = distance between the two when they lock.
export function lockIntrude(iv, m, gap) {
  const dx = iv.lx - m.x, dz = iv.lz - m.z, d = len(dx, dz);
  iv.c = iv.t; iv.dx = r3(dx / d); iv.dz = r3(dz / d); iv.gap = r3(gap);
  iv.d = r3(Math.min(INTRUDE.rush[1], Math.max(INTRUDE.rush[0], Math.max(0, d - gap) / INTRUDE.v)));
}
// Clash clock: 0 is the ram. null before the charge is locked or once it is over.
export const clashAt = (iv) => (iv?.c == null || iv.e != null || iv.act ? null : iv.t - iv.c - INTRUDE.wind - iv.d);
export const brawling = (iv) => iv?.c != null && iv.e == null && !iv.act;
export const brawlLeft = (iv) => (iv?.c == null ? 0 : iv.c + INTRUDE.wind + iv.d + BEATS.at(-1) - iv.t);
// It leaves: f = 'l' the quarry lost, 'w' it won, 'x' the hunt ended first.
export function leaveIntrude(iv, m, f, R) {
  const at = intruderPose(iv, m); iv.f = f; iv.e = iv.t;
  // Away from the quarry, by whichever way out is shortest.
  const a0 = Math.atan2(at.x - m.x, at.z - m.z); let best = a0, bd = Infinity;
  for (let i = -4; i <= 4; i++) { const a = a0 + i * .35, d = toRim(at.x, at.z, Math.sin(a), Math.cos(a), R - 7) + Math.abs(i) * 1.5; if (d < bd) { bd = d; best = a; } }
  const run = toRim(at.x, at.z, Math.sin(best), Math.cos(best), R - 7);
  iv.o = { x: r3(at.x), z: r3(at.z), yaw: r3(at.yaw), a: r3(best), run: r3(run), rt: r3(Math.min(2.2, run / INTRUDE.run)) };
}
export const intruderGone = (iv) => iv.dead ? iv.t - iv.act.t0 >= HUNTED.die : iv.e != null && iv.t - iv.e >= INTRUDE.pre[iv.f] + iv.o.rt + INTRUDE.jump;
const ease = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
// A swing with its contact SWING.pre s in, on the shared attack clips.
const swing = (t, heavy) => ({ state: 'atk', ak: heavy ? 'stomp' : 'bite', t, atk: { w: SWING.pre, a: .15, r: SWING.dur - SWING.pre - .15 }, dur: SWING.dur, moving: 0 });
const still = (state, t, dur) => ({ state, t, dur, moving: 0 });
const winner = (iv) => (iv.f === 'l' ? 'i' : 'm');
// What the beast `who` ('i' or 'm') does at clash time c.
function bout(iv, c, who) {
  for (let i = BEATS.length - 1; i >= 0; i--) {
    const at = c - BEATS[i], by = BLOWS[i] === 'f' ? winner(iv) : BLOWS[i];
    if (by === who && i && at >= -SWING.pre && at < SWING.dur - SWING.pre) return swing(at + SWING.pre, i === BEATS.length - 1);
    if (by !== who && at >= 0 && at < .7) return still('flinch', at, .7);
  }
  return still('idle', c, 0);
}
// Where the intruder is and what it plays: { x, y, z, yaw, state, t, dur, ak?, atk?, moving }.
export function intruderPose(iv, m) {
  const I = INTRUDE, t = iv.t, out = Math.atan2(iv.dx, iv.dz), inn = out + Math.PI;
  if (iv.act && iv.e == null) return actPose(iv);
  if (iv.e != null) {
    const o = iv.o, u = t - iv.e, pre = I.pre[iv.f];
    if (u < pre) {
      if (iv.f !== 'w') return { x: o.x, y: 0, z: o.z, yaw: o.yaw, ...still('roar', Math.max(0, u - .15), 1.5) };
      const s = 3.4 * (1 - (1 - Math.min(1, u / .55)) ** 2); // knocked back along the line of the fight
      return { x: o.x + iv.dx * s, y: 0, z: o.z + iv.dz * s, yaw: o.yaw, ...still('flinch', u, pre) };
    }
    const s = iv.f === 'w' ? 3.4 : 0, x0 = o.x + iv.dx * s, z0 = o.z + iv.dz * s, k = u - pre, rx = o.x + Math.sin(o.a) * o.run, rz = o.z + Math.cos(o.a) * o.run;
    if (k < o.rt) { const q = k / o.rt, a = Math.atan2(rx - x0, rz - z0), turn = ease(k / .3); return { x: x0 + (rx - x0) * q, y: 0, z: z0 + (rz - z0) * q, yaw: o.yaw + wrap(a - o.yaw) * turn, state: 'chase', t: k, dur: 0, moving: 1 }; }
    const j = Math.min(1, (k - o.rt) / I.jump), f = j * 20;
    return { x: rx + Math.sin(o.a) * f, y: I.arc * 4 * j * (1 - j * .6) * .6, z: rz + Math.cos(o.a) * f, yaw: o.a, state: 'chase', t: k, dur: 0, moving: 1, gone: j };
  }
  if (t < I.leap) { const k = t / I.leap, f = I.over * (1 - k); return { x: iv.lx + iv.dx * f, y: I.arc * 4 * k * (1 - k), z: iv.lz + iv.dz * f, yaw: inn, state: 'chase', t, dur: 0, moving: 1 }; }
  if (iv.c == null) return { x: iv.lx, y: 0, z: iv.lz, yaw: Math.atan2(m.x - iv.lx, m.z - iv.lz), ...(t < I.ready ? still('roar', t - I.leap, I.ready - I.leap) : still('idle', t, 0)) };
  const u = t - iv.c, tx = m.x + iv.dx * iv.gap, tz = m.z + iv.dz * iv.gap;
  if (u < I.wind) return { x: iv.lx, y: 0, z: iv.lz, yaw: inn, state: 'atk', ak: 'charge', atk: { w: I.wind, a: iv.d, r: .3 }, t: u, dur: I.wind + iv.d + .3, moving: 0 };
  if (u < I.wind + iv.d) { const k = (u - I.wind) / iv.d, q = k * (.55 + .45 * k); return { x: iv.lx + (tx - iv.lx) * q, y: 0, z: iv.lz + (tz - iv.lz) * q, yaw: inn, state: 'chase', t: u, dur: 0, moving: 1, fast: 1 }; }
  const c = u - I.wind - iv.d, b = bout(iv, c, 'i'), sh = shove(iv, c, 'i');
  return { x: tx + iv.dx * sh, y: 0, z: tz + iv.dz * sh, yaw: inn, ...b };
}
// ---- hunted ----
// Can a weapon reach it? From the landing until it leaps away or falls.
export const huntable = (iv) => !!iv && iv.mhp > 0 && !iv.dead && iv.t >= INTRUDE.leap && (iv.e == null || iv.t - iv.e < INTRUDE.pre[iv.f] + iv.o.rt);
// Its body as hit circles and height bands: d = its MONSTERS entry.
export function intruderParts(iv, m, d) {
  if (!huntable(iv)) return [];
  const p = intruderPose(iv, m), s = d.scale, sn = Math.sin(p.yaw), cs = Math.cos(p.yaw), at = (n, f, r) => ({ n, x: p.x + sn * f * s, z: p.z + cs * f * s, r: r * s });
  return [at('iv_head', d.dims.headZ * .85, .85), at('iv_body', 0, d.dims.bw * .95), at('iv_body', -d.dims.hz * .6, d.dims.bw * .8)];
}
export const isIvPart = (n) => typeof n === 'string' && n.startsWith('iv_');
export const ivBand = (n, d) => (n === 'iv_head' ? [d.dims.h * d.scale * .15, d.dims.h * d.scale] : [0, d.dims.h * d.scale * .9]);
export const ivMult = (n, d) => (n === 'iv_head' ? d.parts.head : 1);
// One move of a provoked intruder: a plan every screen plays from its own clock. a -> b is the turn,
// (x,z) -> (x1,z1) the ground covered.
function act(iv, k, d, at, o) { iv.act = { k, n: (iv.act?.n || 0) + 1, t0: r3(iv.t), d: r3(d), x: r3(at.x), z: r3(at.z), a: r3(at.yaw), b: r3(at.yaw), ...o }; return iv.act; }
// How far from its middle it likes its hunter: just past the head.
const reach = (d) => (d.dims.headZ + 1.2) * d.scale;
// Its share of the room two beasts keep between them (their drawn bodies are wider than the hit circles).
export const girth = (d) => (d.dims.bw + d.dims.hz) * .6 * d.scale;
export function provoke(iv, m, h) {
  const at = intruderPose(iv, m); delete iv.e; delete iv.f; delete iv.o; iv.pvd = 1; iv.tg = h.id; iv.na = r3(iv.t + HUNTED.roar + .35);
  return act(iv, 'roar', HUNTED.roar, at, { b: r3(at.yaw + wrap(Math.atan2(h.x - at.x, h.z - at.z) - at.yaw)) });
}
export function flinchIntruder(iv, m, from) {
  const at = intruderPose(iv, m), dx = at.x - from.x, dz = at.z - from.z, d = len(dx, dz); iv.sg = 0; iv.na = r3(iv.t + HUNTED.flinch + .4);
  return act(iv, 'flinch', HUNTED.flinch, at, { x1: r3(at.x + dx / d * .8), z1: r3(at.z + dz / d * .8) });
}
export function fellIntruder(iv, m) { const at = intruderPose(iv, m); delete iv.e; delete iv.f; delete iv.o; iv.pvd = 1; iv.hp = 0; iv.dead = 1; return act(iv, 'die', HUNTED.die, at); }
// The next move against hunter h. d: its MONSTERS entry; busy: the quarry is attacking;
// free(x, z): the same spot kept on the ground and out of the quarry and the pillars; gap: metres
// between the two beasts' middles when they stand flank to flank.
export function nextAct(iv, m, h, d, busy, free, gap = 0) {
  const H = HUNTED, at = intruderPose(iv, m), dx = h.x - at.x, dz = h.z - at.z, dist = len(dx, dz), face = Math.atan2(dx, dz), ad = wrap(face - at.yaw), R = reach(d), b = r3(at.yaw + ad);
  // The quarry comes for the same hunter: take the other side instead of standing in its body.
  const qx = m.x - h.x, qz = m.z - h.z, qa = Math.atan2(qx, qz), ia = Math.atan2(-dx, -dz), off = wrap(ia - qa), near = gap > 0 && m.state !== 'dead' && Math.hypot(qx, qz) < R + gap, crowd = near && Math.hypot(m.x - at.x, m.z - at.z) < gap;
  if (iv.t >= iv.na && (!busy && !crowd || iv.t >= iv.na + H.yield)) {
    const done = (dur) => { iv.na = r3(iv.t + dur + H.gap); };
    if (Math.abs(ad) > 1.25 && dist < d.dims.bw * d.scale + H.slam.r) { done(H.slam.d); return act(iv, 'slam', H.slam.d, at, { w: H.slam.w }); }
    if (dist < R + 1 && Math.abs(ad) < 1.25) { done(H.bite.d); const f = r3(Math.min(1.4, Math.max(0, dist - R * .95))); return act(iv, 'bite', H.bite.d, at, { w: H.bite.w, b, x1: r3(at.x + Math.sin(b) * f), z1: r3(at.z + Math.cos(b) * f) }); }
    if (dist > H.charge.far && Math.abs(ad) < .9 && iv.lk !== 'charge') {
      const n = Math.min(H.charge.max, dist + H.charge.over), e = free(at.x + Math.sin(b) * n, at.z + Math.cos(b) * n), go = Math.hypot(e.x - at.x, e.z - at.z), run = go / H.charge.v; iv.lk = 'charge';
      done(H.charge.w + run + H.charge.rest); return act(iv, 'charge', H.charge.w + run + H.charge.rest, at, { w: H.charge.w, run: r3(run), b: r3(at.yaw + wrap(Math.atan2(e.x - at.x, e.z - at.z) - at.yaw)), x1: r3(e.x), z1: r3(e.z) });
    }
  }
  if (dist > R * 1.05 || crowd) {
    if (dist < H.charge.far) iv.lk = '';
    const a = near && Math.abs(off) < H.side ? qa + (Math.sign(off) || 1) * H.side : ia, gx = h.x + Math.sin(a) * R * .92 - at.x, gz = h.z + Math.cos(a) * R * .92 - at.z, g = len(gx, gz), n = Math.min(H.v * H.leg, g), e = free(at.x + gx / g * n, at.z + gz / g * n), go = Math.hypot(e.x - at.x, e.z - at.z);
    if (go > .4) return act(iv, 'run', Math.max(.2, go / H.v), at, { b: r3(at.yaw + wrap(Math.atan2(e.x - at.x, e.z - at.z) - at.yaw)), x1: r3(e.x), z1: r3(e.z) });
  }
  return act(iv, 'turn', .35, at, { b: r3(at.yaw + Math.max(-.9, Math.min(.9, ad))) });
}
export const actOver = (iv) => iv.t - iv.act.t0 >= iv.act.d;
function actPose(iv) {
  const A = iv.act, u = Math.max(0, iv.t - A.t0), x1 = A.x1 ?? A.x, z1 = A.z1 ?? A.z, H = HUNTED;
  const go = (q, turn, rest) => ({ x: A.x + (x1 - A.x) * q, y: 0, z: A.z + (z1 - A.z) * q, yaw: A.a + (A.b - A.a) * ease(u / turn), ...rest });
  switch (A.k) {
    case 'run': return go(Math.min(1, u / A.d), .25, { state: 'chase', t: u, dur: 0, moving: 1 });
    case 'roar': return go(0, .6, still('roar', u, A.d));
    case 'flinch': return go(ease(u / .3), .3, still('flinch', u, A.d));
    case 'die': return go(0, 1, { ...still('dead', u, 0), gone: Math.max(0, Math.min(1, (u - H.die + 1.2) / 1.2)) });
    case 'bite': case 'slam': return go(A.k === 'bite' ? ease((u - A.w + .3) / .3) : 0, .4, { state: 'atk', ak: A.k === 'bite' ? 'bite' : 'stomp', t: u, atk: { w: A.w, a: .15, r: A.d - A.w - .15 }, dur: A.d, moving: 0 });
    case 'charge': {
      if (u < A.w) return go(0, .4, { state: 'atk', ak: 'charge', atk: { w: A.w, a: A.run, r: H.charge.rest }, t: u, dur: A.d, moving: 0 });
      const q = Math.min(1, (u - A.w) / Math.max(.01, A.run)); return go(q, .4, q < 1 ? { state: 'chase', t: u, dur: 0, moving: 1, fast: 1 } : still('idle', u, 0));
    }
    default: return go(0, .35, still('idle', u, 0));
  }
}
// Where its current move strikes: { x, z, r } for a bite or slam, a lane for a charge; k 0..1 is how
// far the wind-up has filled, on = it hurts now. null when nothing is coming.
export function actMark(iv, d) {
  const A = iv.act, H = HUNTED; if (!A || iv.e != null || !(A.w > 0)) return null;
  const u = Math.max(0, iv.t - A.t0), s = d.scale, sn = Math.sin(A.b), cs = Math.cos(A.b), k = Math.min(1, u / A.w), M = H[A.k];
  if (A.k === 'charge') { if (u >= A.w + A.run) return null; return { lane: true, x: A.x, z: A.z, x1: A.x1, z1: A.z1, yaw: A.b, r: d.dims.bw * s * .9 + .55, k, on: u >= A.w, dmg: M.dmg }; }
  if (u >= A.w + .13) return null;
  const f = A.k === 'bite' ? (d.dims.headZ + .7) * s : 0; return { x: (A.x1 ?? A.x) + sn * f, z: (A.z1 ?? A.z) + cs * f, r: A.k === 'bite' ? M.r : d.dims.bw * s + M.r, k, on: u >= A.w, dmg: M.dmg };
}
export function actHits(iv, d, q) {
  const M = actMark(iv, d); if (!M?.on) return null;
  if (!M.lane) return Math.hypot(q.x - M.x, q.z - M.z) < M.r ? M : null;
  const p = actPose(iv); return Math.hypot(q.x - p.x, q.z - p.z) < M.r + .4 ? { ...M, x: p.x, z: p.z, heavy: true } : null;
}
const wrap = (a) => { a %= TAU; return a > Math.PI ? a - TAU : a < -Math.PI ? a + TAU : a; };
// How far a beast is rocked back (+, away from the other) or leans in (-) round each blow.
export function shove(iv, c, who) {
  let s = 0;
  for (let i = 0; i < BEATS.length; i++) {
    const at = c - BEATS[i], by = BLOWS[i] === 'f' ? winner(iv) : BLOWS[i];
    if (by === who) { if (at > -.3 && at < .45) s -= .7 * (at < 0 ? ease(1 + at / .3) : 1 - ease(at / .45)); }
    else if (at > 0 && at < .9) s += .95 * (at < .16 ? ease(at / .16) : 1 - ease((at - .16) / .74));
  }
  return s;
}
// The quarry's own part, drawn over its held state: null when it is not standing in the fight.
export function quarryPose(iv, m) {
  if (!brawling(iv) || m.state !== 'flinch' || m.hold !== 'brawl') return null;
  const c = clashAt(iv);
  if (c < 0) return { ...still('roar', Math.max(0, iv.t - iv.c), Math.max(1.2, INTRUDE.wind + iv.d)), back: 0 };
  return { ...bout(iv, c, 'm'), back: shove(iv, c, 'm') };
}
// The spot between the two beasts where each blow lands (hunters there are hurt).
export const clashSpot = (iv, m) => ({ x: m.x + iv.dx * iv.gap * .55, z: m.z + iv.dz * iv.gap * .55 });
// Material a visit adds to a win: a horn, fang and hide of the intruder (p = its prefix), two of
// each when the hunters brought it down.
export const intruderLoot = (p, n = 1) => (p ? { [p + '_horn']: n, [p + '_fang']: n, [p + '_hide']: n } : {});

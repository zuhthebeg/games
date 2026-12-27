// The enhancement show (2026-12-27): the +n button used to print its result at once. Now the piece
// goes on an anvil, is hammered red hot, the forge holds its breath, and the last blow either
// lights it up or puts it out.
// View only. main.js pays, rolls and saves BEFORE this starts and hands the outcome in, so closing
// the page, reloading or skipping can never change a result or charge twice.
import * as THREE from 'three';
import { hunterBlade, hunterBowProp, katana, wcol, ARMOR_COL } from 'bh/models';
import { buildDualBlade } from './db-blade.js?v=20261227bh364';
import { buildHammer, buildLance } from './heavy-arms.js?v=20261227bh364';

// ---------- timing (seconds, pure) ----------
// A sure try (+1..+5) is brisk; a try that can fail gets one more blow and a held breath, and the
// last steps (+9, +10) hold it a little longer. `reveal` is the last blow: the outcome lands on it.
export function forgeTimeline(n, risky) {
  const blows = risky ? (n >= 9 ? [.5, .92, 1.32, 1.7, 2.05] : [.5, .92, 1.32, 1.72]) : [.5, .88, 1.26];
  const last = blows.at(-1), hush = risky ? (n >= 9 ? 1.5 : 1.15) : .52, reveal = last + hush, ticks = [];
  // Heartbeats that close in on the last blow.
  if (risky) for (let at = last + .3, gap = .3; at < reveal - .1; at += gap, gap *= .74) ticks.push(at);
  return { blows, ticks, hush: last, reveal, close: reveal + (n >= 10 ? 5 : 3.6) };
}
export const FORGE_GUARD = Object.freeze({ skip: .4, close: .55 }); // a double tap must not eat the show

const ease = (x) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
const outBack = (x) => { const k = Math.max(0, Math.min(1, x)) - 1; return 1 + 2.7 * k * k * k + 1.7 * k * k; };
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: .8, ...o });
const add = (map, color, opacity = 1) => ({ map, color, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });

function paint(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; return x; }
const dotTex = () => paint(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.3, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const beamTex = () => paint(8, 128, (g, w, h) => { const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(.55, 'rgba(255,255,255,.45)'); r.addColorStop(1, '#fff'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
const rayTex = () => paint(256, 256, (g) => {
  g.translate(128, 128);
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2 + (i % 3) * .07, s = .05 + (i % 4) * .022, r = 84 + (i * 37 % 44); const f = g.createRadialGradient(0, 0, 8, 0, 0, r); f.addColorStop(0, 'rgba(255,255,255,.75)'); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, a - s, a + s); g.fill(); }
});
const fireTex = () => paint(64, 64, (g) => { const r = g.createRadialGradient(32, 54, 2, 32, 40, 40); r.addColorStop(0, '#fff3c0'); r.addColorStop(.3, '#ffb040'); r.addColorStop(.65, '#d8430c'); r.addColorStop(1, '#2a0a02'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });

// ---------- props ----------
const TOP = 1; // anvil face height
function anvil() {
  const g = new THREE.Group(), iron = std(0x3a3d44, { metalness: .75, roughness: .42 }), wood = std(0x4a3020, { roughness: 1 });
  const box = (w, h, d, y, m = iron, x = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, 0); b.castShadow = b.receiveShadow = true; g.add(b); return b; };
  box(1.5, .26, .52, TOP - .13); box(.7, .24, .36, TOP - .37); box(1.05, .16, .56, TOP - .56);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(.2, .75, 8), iron); beak.rotation.z = Math.PI / 2; beak.scale.z = 1.1; beak.position.set(-1.1, TOP - .15, 0); beak.castShadow = true; g.add(beak);
  const stump = new THREE.Mesh(new THREE.CylinderGeometry(.62, .7, .4, 11), wood); stump.position.y = .16; stump.receiveShadow = true; g.add(stump);
  return g;
}
function smithHammer() { // the handle runs along +X from the head at the origin (the head's face looks down)
  const g = new THREE.Group(), head = new THREE.Mesh(new THREE.BoxGeometry(.3, .46, .3), std(0x565b66, { metalness: .8, roughness: .35 }));
  head.position.y = .23; head.castShadow = true;
  const face = new THREE.Mesh(new THREE.CylinderGeometry(.17, .15, .08, 8), std(0x9aa2b0, { metalness: .85, roughness: .25 })); face.position.y = .02;
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(.045, .06, 1.9, 7), std(0x6b4426, { roughness: .95 })); grip.rotation.z = Math.PI / 2; grip.position.set(.95, .25, 0); grip.castShadow = true;
  const band = new THREE.Mesh(new THREE.BoxGeometry(.06, .36, .33), std(0xd9a441, { metalness: .6, roughness: .35 })); band.position.set(.1, .23, 0);
  g.add(head, face, grip, band); return g;
}
function cuirass(tier) {
  const g = new THREE.Group(), plate = std(ARMOR_COL[tier - 1] ?? ARMOR_COL[0], { metalness: .5, roughness: .42, side: THREE.DoubleSide }), trim = std(tier >= 5 ? 0xe8c35a : 0xc6a77b, { metalness: .6, roughness: .35 }), dark = std(0x283238);
  const pts = [[.36, -.62], [.4, -.5], [.35, -.28], [.4, 0], [.5, .28], [.47, .46], [.3, .6], [.2, .66]].map(([x, y]) => new THREE.Vector2(x, y));
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 12), plate); body.scale.z = .68; g.add(body);
  const hoop = (r, y, t = .035) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, t, 5, 16), trim); m.rotation.x = Math.PI / 2; m.scale.y = .68; m.position.y = y; g.add(m); };
  hoop(.4, -.6); hoop(.37, -.28, .025); hoop(.22, .66);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(.25 - i * .03, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), i % 2 ? trim : plate); p.scale.set(1, .7, .95); p.position.set(s * (.5 + i * .07), .44 - i * .12, 0); p.rotation.z = -s * .5; g.add(p); }
    const tasset = new THREE.Mesh(new THREE.BoxGeometry(.3, .28, .05), plate); tasset.position.set(s * .19, -.76, .2); tasset.rotation.x = -.15; g.add(tasset);
  }
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(.05, .7, .05), trim); ridge.position.set(0, .06, .3); ridge.rotation.x = .12; g.add(ridge);
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(.075, 0), dark); gem.position.set(0, .34, .35); g.add(gem);
  return g;
}
// Every weapon hangs its point along -Y with its flat facing Z; the bow is upright already.
const LENGTH = { gs: 2.9, hm: 2.6, ln: 3, bow: 2.1, kt: 2.6, db: 1.8, armor: 1.3 };
function forgePiece(kind, look, aTier) {
  const g = new THREE.Group(), trim = aTier >= 5 ? 0xe8c35a : 0xc6a77b, col = wcol(look);
  const mats = () => [std(0x283238), std(trim, { metalness: .5 }), std(col, { metalness: .6, roughness: .3 })];
  if (kind === 'armor') g.add(cuirass(aTier));
  else if (kind === 'hm') g.add(buildHammer(col, trim));
  else if (kind === 'ln') g.add(buildLance(col, trim));
  else if (kind === 'kt') g.add(katana(col));
  else if (kind === 'bow') g.add(hunterBowProp(...mats(), look));
  else if (kind === 'db') for (const s of [-1, 1]) { const b = buildDualBlade(col, trim); b.position.x = s * .13; b.rotation.z = s * .16; g.add(b); }
  else { const h = new THREE.Group(); hunterBlade(h, 2.12, .23, ...mats(), true).rotation.set(0, 0, 0); g.add(h); }
  const box = new THREE.Box3().setFromObject(g), mid = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3());
  const k = (LENGTH[kind] || 2.4) / size.y; g.position.copy(mid).multiplyScalar(-k); g.scale.setScalar(k);
  const pivot = new THREE.Group(); pivot.add(g); pivot.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return { pivot, half: size.z * k / 2, len: size.y * k, flip: kind !== 'bow' && kind !== 'armor' };
}

// ---------- the show ----------
// o: { renderer, stage, kind, look, armor, color, n (plus being tried for), risky, ok, low, still
//      (reduced motion), shake (0..1), text: { name, step, rate, skip, close, title, big, lines[], bar },
//      sfx, buzz(pattern), onReveal, onEnd }
export function startForgeShow(o) {
  const T = forgeTimeline(o.n, o.risky), low = !!o.low, max = o.ok && o.n >= 10;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0d0807); scene.fog = new THREE.Fog(0x0d0807, 7, 15);
  const cam = new THREE.PerspectiveCamera(40, 1, .1, 60), glow = new THREE.Color(o.color ?? 0xffc56b), gold = new THREE.Color(0xffc56b);
  const tex = { dot: dotTex(), beam: beamTex(), ray: rayTex(), fire: fireTex() };

  // Smithy: a brick wall, a furnace mouth and the anvil on its stump.
  scene.add(new THREE.HemisphereLight(0x8a93b8, 0x3a2012, .75));
  const key = new THREE.DirectionalLight(0xffe2bd, 1.5); key.position.set(2.5, 6, 4.5); scene.add(key);
  if (o.renderer.shadowMap.enabled) { key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 14 }); }
  const rim = new THREE.DirectionalLight(0x7fa0ff, 1.1); rim.position.set(-4, 3, -4); scene.add(rim);
  const hearth = new THREE.PointLight(0xff7a2a, 16, 9, 1.8); hearth.position.set(-1.9, 1.5, -1.7); scene.add(hearth);
  const spark = new THREE.PointLight(0xffc070, 0, 8, 1.8); scene.add(spark);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(7, 28), std(0x2a211c, { roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -.05; floor.receiveShadow = true; scene.add(floor);
  { const cols = 15, rows = 11, bricks = new THREE.InstancedMesh(new THREE.BoxGeometry(.74, .34, .3), std(0xffffff, { roughness: 1 }), cols * rows), m = new THREE.Matrix4(), c = new THREE.Color();
    for (let r = 0, i = 0; r < rows; r++) for (let x = 0; x < cols; x++, i++) { const v = ((r * 31 + x * 17) % 7) / 7; m.makeTranslation((x - cols / 2 + (r % 2) * .5) * .8, .15 + r * .4, -3.1 + v * .1); bricks.setMatrixAt(i, m); bricks.setColorAt(i, c.setHSL(.045, .28, .13 + v * .07)); }
    scene.add(bricks); }
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(.62, 18, 0, Math.PI), new THREE.MeshBasicMaterial({ map: tex.fire, fog: false })); mouth.position.set(-2.1, .55, -2.78); scene.add(mouth);
  const arch = new THREE.Mesh(new THREE.TorusGeometry(.72, .13, 5, 14, Math.PI), std(0x3a2c26)); arch.position.set(-2.1, .55, -2.78); scene.add(arch);
  const block = anvil(); scene.add(block);

  // The piece, lying flat across the anvil; on a success it rises and stands up.
  const piece = forgePiece(o.kind, o.look, o.armor), P = piece.pivot; scene.add(P);
  const lay = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, Math.PI / 2, 0, 'YXZ'));
  const flip = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), piece.flip ? Math.PI : 0), up = new THREE.Quaternion(), spin = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
  const upY = TOP + piece.len / 2 + .1, thick = o.kind === 'bow' ? .1 : Math.min(piece.half, .5), restY = TOP + thick + .01, hit = new THREE.Vector3(o.kind === 'hm' ? .75 : .2, restY + (o.kind === 'bow' ? .05 : piece.half * .9), 0);
  const mats = new Set(); P.traverse((m) => { for (const x of Array.isArray(m.material) ? m.material : [m.material]) if (x?.emissive) mats.add(x); });
  const base = [...mats].map((m) => ({ m, e: m.emissive.clone(), i: m.emissiveIntensity, c: m.color.clone() }));
  const red = new THREE.Color(0xff2a04), white = new THREE.Color(0xffa040), hot = new THREE.Color();
  function heatUp(h, el, ash) { // h: 0 cold .. 1 yellow hot, el: element afterglow, ash: a doused, sooty look
    hot.copy(red).lerp(white, Math.max(0, h - .45) / .55);
    for (const { m, e, i, c } of base) { m.color.copy(c).multiplyScalar(1 - .55 * ash); if (h > .02) { m.emissive.copy(hot); m.emissiveIntensity = h * 1.15; } else if (el > 0) { m.emissive.copy(glow); m.emissiveIntensity = el; } else { m.emissive.copy(e); m.emissiveIntensity = i; } }
  }

  const smith = new THREE.Group(), tool = smithHammer(); smith.add(tool); smith.rotation.y = 1; scene.add(smith);

  // Sparks: stretched slivers that fly, fall and fade. mode 1 is drawn in to the piece (the hush).
  const N = low ? 150 : 380, S = Array.from({ length: N }, () => ({ life: 0 })), sm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, .02, .02), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), N);
  sm.frustumCulled = false; { const c = new THREE.Color(0); for (let i = 0; i < N; i++) sm.setColorAt(i, c); } scene.add(sm);
  let next = 0; const X = new THREE.Vector3(1, 0, 0), v = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), mx = new THREE.Matrix4(), cc = new THREE.Color();
  function emit(n, at, speed, color, o2 = {}) {
    for (let i = 0; i < (low ? n * .45 : n); i++) {
      const p = S[next = (next + 1) % N], a = Math.random() * Math.PI * 2, u = o2.ring ? .12 + Math.random() * .2 : Math.random() * .95 + .05, s = speed * (.35 + Math.random() * .75), r = Math.sqrt(Math.max(0, 1 - u * u));
      p.mode = 0; p.x = at.x + (Math.random() - .5) * (o2.wide || .1); p.y = at.y; p.z = at.z + (Math.random() - .5) * .1;
      p.vx = Math.cos(a) * r * s; p.vy = u * s; p.vz = Math.sin(a) * r * s; p.max = p.life = (o2.life || .7) * (.5 + Math.random() * .8); p.g = o2.g ?? 9; p.c = color; p.w = o2.w || 1;
    }
  }
  function draw(n, at) { for (let i = 0; i < n; i++) { const p = S[next = (next + 1) % N], a = Math.random() * Math.PI * 2, r = 1.6 + Math.random() * 1.3; p.mode = 1; p.c = glow; p.w = .8; p.max = p.life = .55; p.x = at.x + Math.cos(a) * r * 1.2; p.y = at.y + (Math.random() - .3) * 1.6; p.z = at.z + Math.sin(a) * r; p.vx = p.vy = p.vz = 0; } }
  function sparks(dt) {
    for (let i = 0; i < N; i++) {
      const p = S[i]; if (p.life > 0) {
        p.life -= dt;
        if (p.mode) { const k = 4 + (1 - p.life / p.max) * 14; p.vx = (hit.x - p.x) * k * .5; p.vy = (hit.y - p.y) * k * .5; p.vz = (hit.z - p.z) * k * .5; }
        else { p.vy -= p.g * dt; const d = 1 - 1.1 * dt; p.vx *= d; p.vz *= d; if (p.y < .02 && p.vy < 0) { p.vy *= -.35; p.y = .02; } }
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      }
      const f = Math.max(0, p.life > 0 ? p.life / p.max : 0);
      if (!f) { sc.setScalar(0); mx.compose(v.set(0, -9, 0), q.identity(), sc); }
      else { v.set(p.vx, p.vy, p.vz); const s = v.length(); q.setFromUnitVectors(X, s > 1e-4 ? v.divideScalar(s) : X); sc.set(.03 + Math.min(.5, s * .045), p.w * (.4 + f), p.w * (.4 + f)); mx.compose(v.set(p.x, p.y, p.z), q, sc); }
      sm.setMatrixAt(i, mx); sm.setColorAt(i, cc.copy(p.c || gold).multiplyScalar(Math.min(1, f * 1.6)));
    }
    sm.instanceMatrix.needsUpdate = true; sm.instanceColor.needsUpdate = true;
  }

  // Light shapes: a hit star, two shock rings, the pillar, rays behind the piece, smoke for a failure.
  const sprite = (map, color) => { const s = new THREE.Sprite(new THREE.SpriteMaterial(add(map, color, 0))); scene.add(s); return s; };
  const star = sprite(tex.dot, 0xffe0a8), halo = sprite(tex.dot, glow), rays = sprite(tex.ray, glow.clone().lerp(new THREE.Color(0xffffff), .25));
  const rings = [0, 1].map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 40), new THREE.MeshBasicMaterial({ ...add(null, glow, 0), side: THREE.DoubleSide })); r.rotation.x = -Math.PI / 2; r.position.y = TOP + .06; scene.add(r); return r; });
  const beams = [[.55, .5], [.95, .22]].map(([r, a]) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(r * .8, r, 7, 20, 1, true), new THREE.MeshBasicMaterial({ ...add(tex.beam, glow, 0), side: THREE.DoubleSide })); b.position.y = 3.4; b.userData.a = a; scene.add(b); return b; });
  const smoke = o.ok ? [] : Array.from({ length: low ? 8 : 16 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex.dot, color: 0x8b8f98, transparent: true, opacity: 0, depthWrite: false })); s.userData = { x: ((i * 7) % 16 / 16 - .5) * piece.len * .7, d: (i % 5) * .09, s: .22 + (i % 4) * .08 }; scene.add(s); return s; });

  // ---------- words over the scene ----------
  const el = document.createElement('div'), tx = o.text; el.id = 'forgeShow'; el.className = (o.ok ? 'win' : 'lose') + (max ? ' max' : '') + (o.still ? ' still' : ''); el.setAttribute('role', 'dialog'); el.setAttribute('aria-live', 'assertive'); el.style.setProperty('--fg', '#' + glow.getHexString());
  el.innerHTML = '<div class="fsVig"></div><div class="fsTop"><b></b><span></span><em></em></div><div class="fsRes" hidden><i class="fsBig"></i><b class="fsT"></b><div class="fsL"></div></div><div class="fsHint"></div><div class="fsFlash"></div>';
  const $ = (s) => el.querySelector(s);
  $('.fsTop b').textContent = tx.name; $('.fsTop span').textContent = tx.step; $('.fsTop em').textContent = tx.rate; $('.fsHint').textContent = tx.skip;
  $('.fsBig').textContent = tx.big; $('.fsT').textContent = tx.title;
  for (const line of tx.lines) { const s = document.createElement('span'); if (typeof line === 'string') s.textContent = line; else { s.append(line[0] + ' '); const a = document.createElement('u'), b = document.createElement('strong'); a.textContent = line[1]; b.textContent = line[2]; s.append(a, ' → ', b); } $('.fsL').append(s); }
  if (tx.bar) { const b = document.createElement('div'); b.className = 'fsBar'; b.innerHTML = '<i></i><i></i>'; b.children[0].style.width = tx.bar[0] + '%'; b.children[1].style.cssText = `left:${tx.bar[0]}%;--w:${tx.bar[1] - tx.bar[0]}%`; $('.fsL').append(b); }
  o.stage.appendChild(el);

  let t = 0, stop = 0, shake = 0, lit = 0, blow = 0, tick = 0, shown = false, ended = false, after = 0, heat = .12, target = .3;
  const cry = (name, opt) => { try { o.sfx(name, opt); } catch (_) { /* sound only */ } };
  function strike(i) {
    const k = (i + 1) / T.blows.length; target = .3 + .55 * k; heat = Math.min(1, target + .25); lit = 1; shake = Math.max(shake, .35 + .25 * k); stop = .045; star.position.copy(hit);
    emit(26 + 16 * i, hit, 4.6 + i * .7, gold, { life: .6 }); emit(8, hit, 3, white, { life: .9, w: 1.5 });
    cry('anvil', { pitch: 1 + i * .06, volume: .7 + .3 * k }); cry('gs_guard_block', { volume: .4 }); o.buzz?.(14 + i * 5);
  }
  function reveal() {
    shown = true; after = 0; lit = o.ok ? 1.8 : .5; stop = o.ok ? .1 : .14; shake = o.ok ? 1 : .7; star.position.copy(hit); el.classList.add('done'); $('.fsRes').hidden = false; $('.fsHint').textContent = tx.close;
    if (o.ok) { emit(170, hit, 7.5, glow, { life: 1.2, w: 1.5 }); emit(90, hit, 5, gold, { life: 1.5, g: 5, w: 1.3 }); emit(50, hit, 6, gold, { ring: true, life: .8 }); cry('anvil', { pitch: 1.34, volume: .7 }); cry(max ? 'plusMax' : 'plusWin'); o.buzz?.(max ? [50, 40, 50, 40, 160] : [40, 40, 90]); }
    else { emit(26, hit, 3, new THREE.Color(0x9a4a24), { life: .7 }); emit(20, hit, 2.2, new THREE.Color(0x59606e), { life: 1.1, wide: 1.2 }); cry('plusFail'); o.buzz?.(130); }
    o.onReveal?.();
  }
  function tap() {
    if (ended) return;
    if (!shown) { if (t < FORGE_GUARD.skip) return; t = T.reveal; blow = T.blows.length; tick = T.ticks.length; stop = 0; heat = 1; reveal(); }
    else if (after > FORGE_GUARD.close) end();
  }
  function onKey(e) { if (e.key === 'F5' || e.key === 'F11' || e.key === 'F12' || e.ctrlKey || e.metaKey) return; e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat && ['Enter', ' ', 'Escape'].includes(e.key)) tap(); }
  el.addEventListener('click', (e) => { e.stopPropagation(); tap(); });
  window.addEventListener('keydown', onKey, true);
  function end() {
    if (ended) return; ended = true; window.removeEventListener('keydown', onKey, true); el.remove();
    const seen = new Set(); scene.traverse((m) => { m.geometry && seen.add(m.geometry); for (const x of Array.isArray(m.material) ? m.material : [m.material]) if (x) seen.add(x); }); sm.dispose?.(); key.shadow?.dispose?.();
    seen.forEach((x) => x.dispose()); Object.values(tex).forEach((x) => x.dispose()); o.onEnd?.();
  }

  const look = new THREE.Vector3(), pos = new THREE.Vector3();
  function frame(dt) {
    if (ended) return;
    if (stop > 0) { stop -= dt; } else {
      t += dt; if (shown) after += dt;
      while (blow < T.blows.length && t >= T.blows[blow]) strike(blow++);
      while (tick < T.ticks.length && t >= T.ticks[tick]) { cry('plusTick', { pitch: 1 + tick * .09, volume: .55 + .45 * tick / T.ticks.length }); shake = Math.max(shake, .06 + tick * .012); tick++; }
      if (!shown && t >= T.reveal) reveal();
      if (shown && t >= T.close) return end();
      sparks(dt);
    }
    const w = o.stage.clientWidth || 1, h = o.stage.clientHeight || 1, asp = w / h, tall = asp < .85, az = (tall ? .85 : .3) + Math.sin(t * .5) * .04;
    const hush = !shown && t > T.hush ? ease((t - T.hush) / (T.reveal - T.hush)) : 0;
    if (hush > .05 && o.risky && Math.random() < dt * (low ? 40 : 95)) draw(low ? 1 : 2, hit);
    lit = Math.max(0, lit - dt * (shown ? 1.6 : 5)); shake = Math.max(0, shake - dt * 2.6);

    // Heat: jumps with each blow and settles; a success burns off into the element's glow, a failure dies.
    if (shown) heat = Math.max(0, heat - dt * (o.ok ? 1.1 : 2.4)); else heat += (target + hush * .25 - heat) * Math.min(1, dt * 5);
    const el2 = shown && o.ok ? .17 + .08 * Math.sin(t * 4) : 0; heatUp(heat, el2, shown && !o.ok ? ease(after * 1.6) : 0);

    // The piece: dropped on the anvil, jolted by each blow; then it rises and stands with its flat
    // swinging past the eye (a +10 turns full circles), or slumps.
    const rise = shown && o.ok ? outBack((after - .12) / .8) : 0, drop = 1 - ease(t / .3), jolt = lit * (shown ? 0 : .04);
    P.position.set(0, restY + drop * 1.1 + jolt + rise * (upY - restY) + (rise ? Math.sin(t * 1.9) * .03 : 0), 0);
    spin.setFromAxisAngle(Y, max ? az + after * 1.9 : az + Math.sin(after * 1.15) * .75); up.copy(spin).multiply(flip); P.quaternion.copy(lay).slerp(up, Math.max(0, Math.min(1, rise)));
    if (shown && !o.ok) P.rotateOnAxis(Y, Math.sin(after * 34) * .05 * Math.max(0, 1 - after * 2.4));
    P.scale.setScalar(rise ? 1 + .12 * Math.max(0, 1 - after) : 1);

    // The smith's hammer: lifted between blows, held high through the hush, gone after the last one.
    let lift = 1; const at = [...T.blows, T.reveal];
    for (let i = 0; i < at.length; i++) { const d = t - at[i]; if (d >= -.11 && d < 0) lift = Math.min(lift, -d / .11); else if (d >= 0 && d < .3) lift = Math.min(lift, ease(d / .3)); }
    const high = 1 + hush * .12, gone = shown ? ease((after - .1) / .35) : 1 - ease(t / .35);
    smith.position.set(hit.x + gone * 1.4, hit.y + lift * .34 * high + gone * .8, hit.z - gone * 2.2); smith.visible = gone < .98;
    tool.position.set(1.9, 0, 0); tool.rotation.z = -lift * .62 * high + (hush ? Math.sin(t * 60) * .012 * hush : 0); tool.children.forEach((c) => { c.userData.x ??= c.position.x; c.position.x = c.userData.x - 1.9; });

    // Lights and shapes.
    const flick = 1 + .16 * Math.sin(t * 13) + .1 * Math.sin(t * 23.7), dim = 1 - hush * .75, dead = shown && !o.ok ? 1 - .8 * ease(after * 2) : 1;
    hearth.intensity = 16 * flick * dim * dead; key.intensity = 1.5 * (1 - hush * .7) * (shown && !o.ok ? .55 : 1); mouth.material.color.setScalar(flick * .85 * dim * dead);
    spark.color.copy(shown && o.ok ? glow : gold); spark.position.set(hit.x, hit.y + .7 + rise * .5, .7); spark.intensity = lit * 26 + heat * 3 + (shown && o.ok ? 7 : 0);
    star.scale.setScalar(.6 + lit * 2.1); star.material.opacity = Math.min(1, lit * 1.1) * (shown && !o.ok ? .4 : 1);
    halo.position.copy(P.position); halo.scale.setScalar(2.2 + hush * 1.2 + rise * 2); halo.material.opacity = shown ? (o.ok ? .3 : 0) : .08 + heat * .16 + hush * .12;
    rays.position.set(P.position.x - Math.sin(az) * .9, P.position.y, -Math.cos(az) * .9); rays.scale.setScalar((max ? 7.6 : 5.8) * Math.max(.01, rise)); rays.material.rotation = t * .22; rays.material.opacity = o.ok && shown ? .55 * Math.min(1, rise) : 0;
    rings.forEach((r, i) => { const k = shown && o.ok ? (after - i * .16) / .7 : -1; r.visible = k > 0 && k < 1; if (r.visible) { r.scale.setScalar(.3 + ease(k) * (4 + i)); r.material.opacity = (1 - k) * .9; } });
    beams.forEach((b, i) => { const k = shown && o.ok ? ease(after / .14) * (1 - .72 * ease((after - .25) / 1.1)) : 0; b.visible = k > .01; b.material.opacity = b.userData.a * k; b.scale.set(1 + (1 - k) * .2, 1, 1 + (1 - k) * .2); b.rotation.y = t * (i ? -.6 : .8); });
    if (max && shown && Math.random() < dt * 5) emit(low ? 14 : 26, v.set((Math.random() - .5) * 3, 2 + Math.random() * 1.3, -.4), 3, Math.random() < .5 ? glow : gold, { life: .9, g: 4 }), lit = Math.max(lit, .35);
    for (const s of smoke) { const u = s.userData, k = shown ? (after - u.d) / 2 : -1; s.visible = k > 0 && k < 1; if (s.visible) { s.position.set(u.x + Math.sin(k * 5 + u.x * 9) * .12, restY + .1 + k * 1.7, .1); s.scale.setScalar(u.s + k * .75); s.material.opacity = .42 * Math.min(1, k * 6) * (1 - k); } }

    // Camera: upright phones look along the weapon so it fills the width; the hush leans in.
    const tan = Math.tan(cam.fov * Math.PI / 360);
    const half = piece.len / 2 * Math.cos(az) + .3, side = half / (tan * asp), stand = (piece.len / 2 + .62) / (tan * (tall ? .62 : .86));
    const near = tall ? 6 : 4.6, far = Math.max(near, side) * (1 - .1 * hush) * (1 - .04 * lit * (shown ? 0 : 1)), dist = far + (Math.max(stand, near) - far) * ease(rise), J = o.still ? 0 : shake * shake * .12 * (o.shake ?? 1);
    look.set(0, TOP + .18 + rise * (upY - TOP - .4), 0); pos.set(Math.sin(az) * dist, look.y + .95 - rise * .45, Math.cos(az) * dist);
    pos.x += (Math.random() - .5) * J; pos.y += (Math.random() - .5) * J; look.x += (Math.random() - .5) * J * .7; look.y += (Math.random() - .5) * J;
    cam.position.copy(pos); cam.lookAt(look); cam.aspect = asp;
    // Words sit under the piece on a tall screen and beside it on a wide one.
    const slide = shown ? ease(after / .5) : 0; cam.setViewOffset(w, h, tall ? 0 : w * .15 * slide, tall ? h * .1 * slide : -h * .07 * (1 - slide), w, h);
    o.renderer.render(scene, cam);
  }
  return { frame, tap, end, timeline: T, hold: false, get t() { return t; }, get after() { return after; }, get shown() { return shown; }, get ended() { return ended; }, get piece() { return P; } };
}

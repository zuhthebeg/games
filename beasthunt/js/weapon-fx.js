import * as THREE from 'three';
// Weapon feel, view only (2026-12-13): blade ribbons for the dual blades,
// camera-facing slash marks on hits, ground shock rings for perfect dodges
// and counters, and the screen-edge tint of a perfect dodge. Pools are fixed
// size; nothing here touches the simulation, the wire or the save.

// Ribbon behind a moving edge, from (base, tip) world points each frame.
export class RibbonTrail {
  constructor(scene, n = 9) {
    this.n = n; this.samples = []; this.fade = 0; this.alive = false; this.color = new THREE.Color(0xffffff);
    const g = new THREE.BufferGeometry(), count = n * 2;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    const index = []; for (let i = 0; i < n - 1; i++) { const a = i * 2; index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    g.setIndex(index);
    this.mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
    this.mesh.name = 'blade-ribbon'; this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = 3; scene.add(this.mesh);
  }
  update(dt, pair, active, color) {
    if (active && pair) {
      if (!this.alive) { this.samples.length = 0; this.alive = true; }
      this.color.setHex(color);
      // Inner third of the blade stays dark so the ribbon reads as an arc behind the edge.
      this.samples.unshift([pair.base.clone().lerp(pair.tip, .35), pair.tip.clone()]);
      if (this.samples.length > this.n) this.samples.length = this.n;
      this.fade = 1;
    } else {
      this.alive = false; this.fade = Math.max(0, this.fade - dt * 8);
      if (this.samples.length > 1 && this.fade < .7) this.samples.pop();
    }
    const s = this.samples, show = s.length > 1 && this.fade > 0; this.mesh.visible = show; if (!show) return;
    const pos = this.mesh.geometry.attributes.position, col = this.mesh.geometry.attributes.color, c = this.color;
    for (let i = 0; i < this.n; i++) {
      const row = s[Math.min(i, s.length - 1)], age = Math.max(0, 1 - i / (s.length - 1 || 1)), k = age * age * this.fade;
      pos.setXYZ(i * 2, row[0].x, row[0].y, row[0].z); col.setXYZ(i * 2, 0, 0, 0);
      pos.setXYZ(i * 2 + 1, row[1].x, row[1].y, row[1].z); col.setXYZ(i * 2 + 1, c.r * k * .85, c.g * k * .85, c.b * k * .85);
    }
    pos.needsUpdate = true; col.needsUpdate = true;
  }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}

// A thin bright streak that flashes across the hit point, facing the camera.
function streakTexture() {
  if (typeof document === 'undefined' || !document.createElement) return null;
  const c = document.createElement('canvas'); c.width = 128; c.height = 16; const g = c.getContext?.('2d');
  if (g?.createLinearGradient) {
    const h = g.createLinearGradient(0, 0, 128, 0); h.addColorStop(0, 'rgba(255,255,255,0)'); h.addColorStop(.5, 'rgba(255,255,255,1)'); h.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = h; g.beginPath(); g.moveTo(0, 8); g.quadraticCurveTo(64, 0, 128, 8); g.quadraticCurveTo(64, 16, 0, 8); g.fill();
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}
export class SlashMarks {
  constructor(scene, size = 12) {
    const geo = new THREE.PlaneGeometry(1, .12), map = streakTexture();
    this.pool = Array.from({ length: size }, () => {
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
      m.visible = false; m.renderOrder = 6; m.frustumCulled = false; scene.add(m); return { m, life: 0, max: 1, len: 1, roll: 0 };
    });
    this.i = 0;
  }
  spawn(x, y, z, color, len = 1.6, roll = Math.random() * Math.PI, life = .16) {
    const s = this.pool[this.i = (this.i + 1) % this.pool.length];
    s.m.position.set(x, y, z); s.m.material.color.setHex(color); s.life = s.max = life; s.len = len; s.roll = roll; s.m.visible = true;
  }
  update(dt, cam) {
    for (const s of this.pool) if (s.life > 0) {
      s.life -= dt; const k = Math.max(0, s.life / s.max), grow = 1 - k * k;
      s.m.quaternion.copy(cam.quaternion); s.m.rotateZ(s.roll);
      s.m.scale.set(s.len * (.35 + .9 * grow), 1 + 2.2 * k, 1); s.m.material.opacity = Math.min(1, k * 1.6);
      if (s.life <= 0) s.m.visible = false;
    }
  }
}
// Flat expanding ground rings.
export class ShockRings {
  constructor(scene, size = 6) {
    const geo = new THREE.RingGeometry(.86, 1, 48); geo.rotateX(-Math.PI / 2);
    this.pool = Array.from({ length: size }, () => {
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
      m.visible = false; m.renderOrder = 4; scene.add(m); return { m, life: 0, max: 1, r: 1 };
    });
    this.i = 0;
  }
  spawn(x, y, z, color, radius = 3, life = .45) {
    const s = this.pool[this.i = (this.i + 1) % this.pool.length];
    s.m.position.set(x, y, z); s.m.material.color.setHex(color); s.life = s.max = life; s.r = radius; s.m.visible = true;
  }
  update(dt) {
    for (const s of this.pool) if (s.life > 0) {
      s.life -= dt; const k = Math.max(0, s.life / s.max), e = 1 - k * k * k;
      s.m.scale.setScalar(.2 + s.r * e); s.m.material.opacity = .9 * k;
      if (s.life <= 0) s.m.visible = false;
    }
  }
}
// Screen-edge tint and popup styles; inserted once beside the hunt HUD.
export function ensureFxStyle() {
  if (typeof document === 'undefined' || !document.head || document.getElementById('bh-weapon-fx-style')) return;
  const s = document.createElement('style'); s.id = 'bh-weapon-fx-style';
  s.textContent = '.dn.just{color:#9fe8ff;font-size:30px;letter-spacing:1px;text-shadow:0 2px 0 #000,0 0 14px #3fb8ff}'
    + '.dn.counter{color:#ffd35a;font-size:34px;text-shadow:0 2px 0 #000,0 0 16px #ff8a1e}'
    + '#justfx{position:absolute;inset:0;pointer-events:none;opacity:0;box-shadow:inset 0 0 160px 50px rgba(90,200,255,.75);background:radial-gradient(ellipse at center,rgba(160,230,255,0) 55%,rgba(120,210,255,.18))}'
    + '#justfx.on{animation:justfx .7s ease-out}#justfx.counter{box-shadow:inset 0 0 140px 40px rgba(255,190,70,.7);background:none}'
    + '@keyframes justfx{0%{opacity:1}100%{opacity:0}}'
    + '@media (prefers-reduced-motion:reduce){#justfx.on{animation-duration:.3s}}';
  document.head.appendChild(s);
}
export function screenTint(kind) {
  if (typeof document === 'undefined') return;
  const flash = document.getElementById('flash'); if (!flash?.parentNode) return;
  let e = document.getElementById('justfx');
  if (!e) { e = document.createElement('div'); e.id = 'justfx'; flash.parentNode.insertBefore(e, flash); }
  e.className = ''; void e.offsetWidth; e.className = 'on' + (kind === 'counter' ? ' counter' : '');
}
// Colours: dual-blade steps, counters and perfect dodges.
export const FX_COL = { db: 0xbfe8ff, dbSpin: 0x7ff0d8, counter: 0xffc43a, just: 0x8fdcff, bowCharged: 0xffe39a, hm: 0xffa860, ln: 0xd8ecff, lnDash: 0x9fd4ff, ko: 0xffe066 };

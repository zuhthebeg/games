// Hunter footprints (2026-12-25, character round #92, view only). The beast pressed tracks into
// the ground (#65) but the hunters walked over snow, sand and mud without a mark. Now every step a
// hunter takes on soft ground (snow, dune sand, swamp mud, wet shore, volcanic ash) leaves a small
// boot print turned the way they were heading, and a roll leaves a long scuff where it ends. They
// fade after PRINTS.life s. Hard ground (forest grass, cliff rock, crystal, abyss) keeps none.
// Every hunter on screen leaves them; nothing here touches the sim.
import * as THREE from 'three';
export const PRINTS = Object.freeze({ max: 40, life: 7, fade: 2.5, w: .12, l: .2, scuff: Object.freeze({ w: .15, l: .75 }) });
export const PRINT_LOOK = Object.freeze({
  snow: Object.freeze({ c: 0x52637e, a: .58 }), dune: Object.freeze({ c: 0x6a4a26, a: .42 }), swamp: Object.freeze({ c: 0x1c1e10, a: .55 }),
  shore: Object.freeze({ c: 0x3e4c50, a: .45 }), volcano: Object.freeze({ c: 0x120e0c, a: .45 }),
});
export const softGround = (biome) => !!PRINT_LOOK[biome];
// A print from a step at (x,z) for a hunter facing yaw; a scuff is longer and wider.
export function printOf(x, z, yaw, scuff = false) {
  const S = scuff ? PRINTS.scuff : PRINTS;
  return { x, z, yaw: yaw || 0, w: S.w, l: S.l, deep: scuff };
}
// Two mipmapped stamps: heel + toe and a longer groove with banks of snow.
// Build once per snowy hunt; no image requests and no per-footfall materials.
function snowStamps() {
  const w = 64, h = 128, pixels = new Uint8Array(w * 2 * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w * 2; x++) {
    const skid = x >= w, u = (x % w + .5) * 2 / w - 1, v = (y + .5) * 2 / h - 1;
    const grain = .05 * Math.sin(v * 36 + u * 29) * Math.cos(v * 53 - u * 6);
    const d = grain + (skid ? Math.hypot(u / (.51 + .13 * v) + .12 * Math.sin(v * 7), v / .89)
      : Math.min(Math.hypot(u / .69, (v - .33) / .50), Math.hypot(u / .56, (v + .54) / .32)));
    const rim = THREE.MathUtils.smoothstep(d, .86, 1.05);
    const ridge = skid ? Math.abs(u) : Math.max(0, Math.cos(31 * v + Math.abs(u) * 3));
    const shade = .10 + ridge * .13 + .08 * u + (skid ? .045 * Math.cos(u * 19) : 0);
    const bank = skid ? Math.min(1, Math.abs(u) * 1.75) : .4 + .4 * u;
    const k = (y * 2 * w + x) * 4;
    for (let c = 0; c < 3; c++) pixels[k+c] = 255 * THREE.MathUtils.lerp(shade + .09*c, 1, rim);
    pixels[k+3] = 255 * (1 - THREE.MathUtils.smoothstep(d, 1.04, 1.26)) * (1 - (1 - .49 * bank) * rim);
  }
  const map = new THREE.DataTexture(pixels, w * 2, h);
  map.generateMipmaps = true; map.minFilter = THREE.LinearMipmapLinearFilter;
  map.magFilter = THREE.LinearFilter; map.needsUpdate = true;
  return map;
}

function snowBatch() {
  const geo = new THREE.BufferGeometry(), index = [];
  for (const [key, size] of [['position', 3], ['uv', 2], ['color', 4]]) {
    geo.setAttribute(key, new THREE.BufferAttribute(new Float32Array(PRINTS.max * 4 * size), size).setUsage(THREE.DynamicDrawUsage));
  }
  for (let i = 0; i < PRINTS.max * 4; i += 4) index.push(i, i+2, i+1, i, i+3, i+2);
  geo.setIndex(index); geo.setDrawRange(0, 0);
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
    map: snowStamps(), vertexColors: true, transparent: true, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -2
  }));
  mesh.name = 'snow-tracks'; mesh.frustumCulled = false; mesh.renderOrder = 1;
  return mesh;
}

export class HunterPrints {
  constructor(scene, biome) {
    this.look = PRINT_LOOK[biome] || null; this.scene = scene; this.prints = [];
    if (!this.look) return;
    if (biome === 'snow') { this.batch = snowBatch(); return; }
    this.geo = new THREE.CircleGeometry(.5, 10); this.geo.rotateX(-Math.PI / 2);
  }
  add(pr) {
    if (!this.look || !pr) return;
    if (this.batch) {
      if (!this.prints.length) this.scene.add(this.batch);
      if (this.prints.length === PRINTS.max) this.prints.shift();
      this.prints.push({ pr, t: 0, a: this.look.a * (pr.deep ? 1.1 : 1) });
      this.syncSnow(true); return;
    }
    if (this.prints.length >= PRINTS.max) { const o = this.prints.shift(); this.scene.remove(o.mesh); o.mesh.material.dispose(); }
    const a = this.look.a * (pr.deep ? 1.1 : 1), mat = new THREE.MeshBasicMaterial({ color: this.look.c, transparent: true, opacity: a, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const mesh = new THREE.Mesh(this.geo, mat); mesh.position.set(pr.x, .032, pr.z); mesh.rotation.y = pr.yaw; mesh.scale.set(pr.w * 2, 1, pr.l * 2); mesh.renderOrder = 1;
    this.scene.add(mesh); this.prints.push({ mesh, t: 0, a });
  }
  syncSnow(moved) {
    const g = this.batch.geometry, {position, uv, color} = g.attributes;
    g.setDrawRange(0, this.prints.length * 6);
    if (!this.prints.length) { this.scene.remove(this.batch); return; }
    for (let i = 0; i < this.prints.length; i++) {
      const {pr, t, a} = this.prints[i];
      const alpha = a * Math.min(1, (PRINTS.life - t) / PRINTS.fade);
      const c = moved ? Math.cos(pr.yaw) : 0, s = moved ? Math.sin(pr.yaw) : 0;
      for (let j = 0; j < 4; j++) {
        const k = 4*i+j;
        color.setXYZW(k, 1, 1, 1, alpha);
        if (!moved) continue;
        const u = j === 1 || j === 2 ? 1 : 0, v = j >= 2 ? 1 : 0;
        const x = (2*u-1) * pr.w * (pr.deep ? 2.2 : 1.5), z = (2*v-1) * pr.l * 1.18;
        position.setXYZ(k, pr.x + x*c + z*s, .032, pr.z + z*c - x*s);
        uv.setXY(k, (u + (pr.deep ? 1 : 0)) * .5, v);
      }
    }
    if (moved) position.needsUpdate = uv.needsUpdate = true;
    color.needsUpdate = true;
  }
  update(dt) {
    if (!this.look || !(dt > 0)) return;
    if (this.batch) {
      if (!this.prints.length) return;
      for (const o of this.prints) o.t += dt;
      const count = this.prints.length;
      while (this.prints.length && this.prints[0].t >= PRINTS.life) this.prints.shift();
      if (count !== this.prints.length || this.prints[0].t >= PRINTS.life - PRINTS.fade)
        this.syncSnow(count !== this.prints.length);
      return;
    }
    for (const o of this.prints) { o.t += dt; const left = PRINTS.life - o.t; o.mesh.material.opacity = left < PRINTS.fade ? Math.max(0, o.a * left / PRINTS.fade) : o.a; }
    while (this.prints.length && this.prints[0].t >= PRINTS.life) { const o = this.prints.shift(); this.scene.remove(o.mesh); o.mesh.material.dispose(); }
  }
  dispose() {
    if (this.batch) {
      this.scene.remove(this.batch); this.batch.material.map.dispose();
      this.batch.material.dispose(); this.batch.geometry.dispose(); this.prints = []; return;
    }
    for (const o of this.prints) { this.scene.remove(o.mesh); o.mesh.material.dispose(); } this.prints = []; this.geo?.dispose(); }
}

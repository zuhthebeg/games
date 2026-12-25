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
export class HunterPrints {
  constructor(scene, biome) {
    this.look = PRINT_LOOK[biome] || null; this.scene = scene; this.prints = [];
    if (!this.look) return;
    this.geo = new THREE.CircleGeometry(.5, 10); this.geo.rotateX(-Math.PI / 2);
  }
  add(pr) {
    if (!this.look || !pr) return;
    if (this.prints.length >= PRINTS.max) { const o = this.prints.shift(); this.scene.remove(o.mesh); o.mesh.material.dispose(); }
    const a = this.look.a * (pr.deep ? 1.1 : 1), mat = new THREE.MeshBasicMaterial({ color: this.look.c, transparent: true, opacity: a, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const mesh = new THREE.Mesh(this.geo, mat); mesh.position.set(pr.x, .032, pr.z); mesh.rotation.y = pr.yaw; mesh.scale.set(pr.w * 2, 1, pr.l * 2); mesh.renderOrder = 1;
    this.scene.add(mesh); this.prints.push({ mesh, t: 0, a });
  }
  update(dt) {
    if (!this.look || !(dt > 0)) return;
    for (const o of this.prints) { o.t += dt; const left = PRINTS.life - o.t; o.mesh.material.opacity = left < PRINTS.fade ? Math.max(0, o.a * left / PRINTS.fade) : o.a; }
    while (this.prints.length && this.prints[0].t >= PRINTS.life) { const o = this.prints.shift(); this.scene.remove(o.mesh); o.mesh.material.dispose(); }
  }
  dispose() { for (const o of this.prints) { this.scene.remove(o.mesh); o.mesh.material.dispose(); } this.prints = []; this.geo?.dispose(); }
}

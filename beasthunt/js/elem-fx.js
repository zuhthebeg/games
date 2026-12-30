// Element status effects (view only, 2026-12-14). The sim decides when an element goes off
// and emits 'proc'; this draws it: thunder crackle and the top-grade sky bolt, fire blast and
// the top-grade meteor, poison bubbles and venom cloud, ice frost and the frozen shell,
// crystal glints and the spikes. Auras follow the monster for the effect's duration.
import * as THREE from 'three';
import { sfx } from 'bh/audio';

const TAU = Math.PI * 2;
const COL = { thunder: 0xffe25a, fire: 0xff7a3a, poison: 0x8dff4a, ice: 0x9fe8ff, crystal: 0xc79bff };
const add = (color, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending });

// A small, shared fan of painted ribbons for each element. No screen overlay,
// camera impulse or damage logic. All geometry is reused across procs.
function filaments(elem,low) {
  const points=[],colors=[],indices=[],color=new THREE.Color(COL[elem]);
  function ribbon(count,width,sample){
    const start=points.length/3;
    for(let j=0;j<=count;j++){
      const k=j/count, [x,y,z,a]=sample(k,j), w=width*(.055+Math.sin(k*Math.PI));
      for(const sign of [-1,1]){
        points.push(x+sign*w*Math.cos(a),y+sign*w*.42,z-sign*w*Math.sin(a));
        const bright=sign>0?.12:.55;
        colors.push(color.r+(1-color.r)*bright,color.g+(1-color.g)*bright,color.b+(1-color.b)*bright);
      }
      const i=start+2*j;
      if(j) indices.push(i-2,i-1,i,i,i-1,i+1);
    }
  }
  const n=low?6:12;
  for(let i=0;i<n;i++){
    const a=TAU*i/n, seed=Math.sin(i*17), span=.78+.2*seed;
    const polar=(r,h,angle)=>[r*Math.sin(angle),h,r*Math.cos(angle),angle];
    if(elem==='thunder') {
      ribbon(7,.023,(k,j)=>polar(.22+k*span,.84*(1-k)+.1+.058*Math.sin(i+j*14),a+.15*Math.sin(j*13.4+i)));
    } else if(elem==='fire'){
      ribbon(10,.079,k=>polar(.36+.52*Math.sin(k*2.28),k*span*1.49+.04,a+.91*k*k));
    } else if(elem==='ice'){
      ribbon(3,.041,k=>polar(.41+.64*k,.03+.53*k*span,a));
      for(const side of [-1,1]) ribbon(3,.034,k=>polar(.71+.21*k,.035+.265*span+.24*k,a+side*.21*k));
    } else if(elem==='poison'){
      ribbon(12,.031,k=>polar(span+.052*Math.cos(k*TAU),.25+.4*(1+seed)+.126*Math.sin(k*TAU),a+.15*Math.cos(k*TAU)));
    } else if(elem==='crystal'){
      for(const side of [-1,1]) ribbon(2,.049,k=>polar(span,.05+k*(1.16+.29*seed),a+side*.126*Math.sin(k*Math.PI)));
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);
  const mat=add(0xffffff);mat.side=THREE.DoubleSide;mat.vertexColors=true;
  const o=new THREE.Mesh(geo,mat);o.visible=false;o.name='bloom-'+elem;
  return o;
}

export class ElemFx {
  constructor(scene, hunt) {
    this.h = hunt; this.sc = scene; this.auras = []; this.jobs = [];
    const box = new THREE.BoxGeometry(1, 1, 1);
    // Sky bolt: jagged segments, a white core over a yellow glow.
    this.bolt = Array.from({ length: 14 }, (_, i) => { const o = new THREE.Mesh(box, add(i % 2 ? 0xffffff : 0xffe25a, .95)); o.visible = false; o.renderOrder = 5; scene.add(o); return o; });
    this.boltLife = 0;
    // Meteor: a burning rock with a glow, then a fireball where it lands.
    this.rock = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 0), new THREE.MeshStandardMaterial({ color: 0x5a2a14, emissive: 0xff5a10, emissiveIntensity: 1.4, roughness: .8, flatShading: true }));
    this.rockGlow = new THREE.Mesh(new THREE.SphereGeometry(2.3, 14, 10), add(0xff8a2a, .55)); this.rock.add(this.rockGlow);
    this.rock.visible = false; scene.add(this.rock);
    const sphere = new THREE.SphereGeometry(1, 20, 14);
    this.balls = Array.from({ length: 3 }, () => { const o = new THREE.Mesh(sphere, add(0xff8a2a, .8)); o.visible = false; o.renderOrder = 5; scene.add(o); return { o, life: 0, max: 1, r: 1 }; });
    // Frozen shell and venom cloud.
    this.shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0xc8f2ff, emissive: 0x2a7fb0, emissiveIntensity: .6, roughness: .05, metalness: .1, transparent: true, opacity: .45, flatShading: true, depthWrite: false }));
    this.shell.visible = false; this.shell.renderOrder = 4; scene.add(this.shell);
    const disc = new THREE.CircleGeometry(1, 40); disc.rotateX(-Math.PI / 2);
    this.cloud = new THREE.Mesh(disc, new THREE.MeshBasicMaterial({ color: 0x5cff2a, transparent: true, opacity: 0, depthWrite: false }));
    this.cloud.position.y = .07; this.cloud.visible = false; this.cloud.renderOrder = 2; scene.add(this.cloud);
    // Crystal spikes ring.
    const cone = new THREE.ConeGeometry(.6, 1, 5); cone.translate(0, .5, 0);
    const cm = new THREE.MeshStandardMaterial({ color: 0xe2ccff, emissive: 0x7a3ed0, emissiveIntensity: .9, roughness: .15, flatShading: true });
    this.spikes = Array.from({ length: 12 }, () => { const o = new THREE.Mesh(cone, cm); o.visible = false; scene.add(o); return o; });
    this.spikeLife = 0;
    this.blooms = new Map();
  }
  bloom(elem,b) {
    if (!COL[elem] || this.h.reducedMotion) return;
    let fx=this.blooms.get(elem);
    if (!fx) {
      const mesh=filaments(elem,!!this.h.gsImpacts?.low);
      fx={mesh, duration:elem==='thunder'?.32:elem==='poison'?.92:.62};
      this.blooms.set(elem,fx);this.sc.add(mesh);
    }
    fx.t=0;fx.r=Math.max(1.5,Math.min(6,Math.max(b.rx,b.rz)*1.34));
    fx.mesh.visible=true;fx.mesh.position.set(b.x,.1,b.z);
    fx.mesh.material.opacity=0;
  }
  updateBlooms(dt) {
    for (const [elem,fx] of this.blooms) {
      const o=fx.mesh;
      if (!o.visible) continue;
      fx.t+=dt;
      const t=fx.t/fx.duration;
      if(t>=1 || this.h.reducedMotion){o.visible=false;continue;}
      const k=1-(1-t)**3, r=fx.r*(.46+.63*k);
      o.scale.set(r,fx.r*(.42+.51*k),r);
      o.rotation.y=elem==='fire'?k*1.4:elem==='crystal'?t*.54:0;
      o.position.y=elem==='poison'?.12+fx.r*t*.72:.12;
      o.material.opacity=Math.min(1,12*t)*(1-t)*.89;
    }
  }
  // Monster body size (world units) for auras, the shell and the strikes.
  body() {
    const def = this.h.def, d = def?.dims || {}, s = def?.scale || 1, m = this.h.m;
    const biped = !!def?.biped, h = (d.h || 2) * s, w = (d.bw || 1.3) * s, l = (d.hz || 2) * s;
    const fz = (d.headZ || 2) * s * .25, x = m.x + Math.sin(m.yaw) * fz, z = m.z + Math.cos(m.yaw) * fz;
    return biped ? { x: m.x, z: m.z, y: h * 1.05, rx: w * 2.3, ry: h * 1.3, rz: w * 1.9, yaw: m.yaw } : { x, z, y: h * .6, rx: w * 1.6, ry: h * .85, rz: l * 1.5, yaw: m.yaw };
  }
  sound(name, pitch=1) { if (!this.h.paused && !this.h.over && !document.hidden) sfx(name, { volume: .8, pitch }); }
  impact(caster, amount) {
    const H=this.h; if(caster!==H.localId || H.reducedMotion || H.paused || H.over || document.hidden)return;
    H.shake=Math.max(H.shake||0,Math.min(.18,amount)); H.fovPunch=Math.max(H.fovPunch||0,.55);
  }
  proc(e) {
    const H = this.h, b = this.body(), c = COL[e.elem] || 0xffffff;
    if (e.grade!==3 || e.elem==='ice' || e.elem==='poison') this.bloom(e.elem,b);
    if (e.dur > 0) this.auras.push({ elem: e.elem, grade: e.grade, left: e.dur, max: e.dur });
    H.rings?.spawn(b.x, .10, b.z, 0x79e2db, Math.max(b.rx,b.rz)*1.35, .35);
    H.rings?.spawn(b.x, .12, b.z, c, Math.max(b.rx, b.rz) * 1.6, .55);
    H.burst(e.elem, b.x, b.y, b.z, e.grade === 3 ? 26 : 16, 7, .7, 3);
    if (e.elem === 'thunder') this.sound('skill_lightning_cast');
    if (e.elem === 'thunder' && e.grade === 3) this.jobs.push({ at: e.delay, run: () => this.skyBolt(e.playerId) });
    if (e.elem === 'fire' && e.grade !== 3) this.sound('skill_fire_cast');
    if (e.elem === 'ice') this.sound('skill_ice_cast');
    if (e.elem === 'poison') this.sound('skill_poison_cast');
    if (e.elem === 'crystal') this.sound('skill_crystal_cast');
    if (e.elem === 'fire') { if (e.grade === 3) this.meteor(e.delay,e.playerId); else this.ball(b.x, b.y, b.z, Math.max(b.rx, b.rz) * (e.grade === 2 ? 1.5 : 1.2), .45); }
    if (e.elem === 'crystal' && e.grade === 3) this.jobs.push({ at: e.delay, run: () => this.spikeRing(e.playerId) });
    // High plus: the big strike comes as a volley, half a second apart (the sim's timing).
    for (let i = 1; i < (e.grade === 3 ? Math.min(3, e.n | 0) : 0); i++) {
      const at = e.delay + i * .5;
      if (e.elem === 'thunder') this.jobs.push({ at, run: () => this.skyBolt(e.playerId) });
      else if (e.elem === 'fire') this.jobs.push({ at: at - .45, run: () => this.meteor(.45,e.playerId) });
      else if (e.elem === 'crystal') this.jobs.push({ at, run: () => this.spikeRing(e.playerId) });
    }
    if (e.elem === 'ice' && e.grade === 3) { this.shellLeft = e.dur; }
    if (e.elem === 'poison' && e.grade === 3) { this.cloudLeft = e.dur; this.cloudMax = e.dur; }
    this.impact(e.playerId,e.grade === 3 ? .12 : .06);
  }
  ball(x, y, z, r, life) { const s = this.balls.find((q) => q.life <= 0) || this.balls[0]; s.o.position.set(x, y, z); s.r = r; s.life = s.max = life; s.o.visible = true; }
  skyBolt(caster) {
    this.sound('skill_lightning_impact');
    const H = this.h, b = this.body(); let px = b.x, py = 46, pz = b.z;
    const n = this.bolt.length / 2;
    for (let i = 0; i < n; i++) {
      const k = (i + 1) / n, y = i === n - 1 ? b.y : 46 * (1 - k) + b.y * k, x = b.x + (i === n - 1 ? 0 : (Math.random() - .5) * 3.2), z = b.z + (i === n - 1 ? 0 : (Math.random() - .5) * 3.2);
      for (let j = 0; j < 2; j++) { const o = this.bolt[i * 2 + j], w = j ? .28 : .9; o.position.set((px + x) / 2, (py + y) / 2, (pz + z) / 2); o.lookAt(x, y, z); o.scale.set(w, w, Math.hypot(x - px, y - py, z - pz) + .3); o.visible = true; }
      px = x; py = y; pz = z;
    }
    this.bloom('thunder',b);
    this.boltLife = .38;
    H.rings?.spawn(b.x, .12, b.z, 0xffffff, 7, .5); H.rings?.spawn(b.x, .12, b.z, COL.thunder, 10, .7);
    H.burst('thunder', b.x, b.y, b.z, 30, 10, .8, 4); H.burst('spark', b.x, .3, b.z, 20, 8, .5);
    this.impact(caster,.15);
  }
  meteor(delay,caster) {
    this.sound('skill_meteor_cast', delay < .55 ? 1.54 : 1);
    const b = this.body(); this.met = { t: 0, caster, d: Math.max(.04, delay), from: new THREE.Vector3(b.x + 14, 40, b.z - 10), to: new THREE.Vector3(b.x, b.y * .6, b.z) };
    this.rock.position.copy(this.met.from); this.rock.visible = true;
  }
  spikeRing(caster) {
    this.sound('skill_crystal_impact');
    const H = this.h, b = this.body(), R = Math.max(b.rx, b.rz) * 1.05, n = this.spikes.length;
    this.spikes.forEach((o, i) => { const a = i / n * TAU; o.position.set(b.x + Math.sin(a) * R, 0, b.z + Math.cos(a) * R); o.rotation.set(Math.cos(a) * -.45, 0, Math.sin(a) * .45); o.userData.h = b.ry * (1.4 + (i % 3) * .35); o.visible = true; });
    this.bloom('crystal',b);
    this.spikeLife = 1.4; H.burst('crystal', b.x, .5, b.z, 30, 9, .8, 6); H.rings?.spawn(b.x, .12, b.z, COL.crystal, R * 1.6, .6);
    this.impact(caster,.12);
  }
  update(dt) {
    const H = this.h; if (!H.m) return;
    for (const j of this.jobs) { j.at -= dt; if (j.at <= 0) j.run(); }
    this.jobs = this.jobs.filter((j) => j.at > 0);
    const b = this.body();
    // Auras: particles around the body while the effect lasts.
    for (const a of this.auras) {
      a.left -= dt; if (dt <= 0) continue;
      const r = () => (Math.random() - .5) * 2, x = b.x + r() * b.rx, y = Math.max(.3, b.y + r() * b.ry * .8), z = b.z + r() * b.rz;
      if (a.elem === 'thunder' && Math.random() < .55) H.burst('thunder', x, y, z, 2, 6, .18, 0);
      else if (a.elem === 'poison' && Math.random() < .35) H.burst('poison', x, y, z, 1, 1.2, .9, -2.5);
      else if (a.elem === 'ice' && Math.random() < .3) H.burst('ice', x, y + b.ry * .5, z, 1, .8, 1, 3);
      else if (a.elem === 'crystal' && Math.random() < .25) H.burst('crystal', x, y, z, 1, 1, .6, -1);
    }
    this.auras = this.auras.filter((a) => a.left > 0);
    // One continuous fade rather than a full on/off strobe.
    if (this.boltLife > 0) {
      this.boltLife = Math.max(0,this.boltLife-dt);
      for (const o of this.bolt) {
        o.visible=this.boltLife>0;
        o.material.opacity=(H.reducedMotion?.35:.91)*Math.min(1,this.boltLife/.29);
      }
    }
    // Meteor fall, then the impact.
    if (this.met) {
      const M = this.met; M.t += dt; const k = Math.min(1, M.t / M.d);
      this.rock.position.lerpVectors(M.from, M.to, k * k); this.rock.rotation.x += dt * 6; this.rock.rotation.z += dt * 4;
      if (dt > 0) H.burst('fire', this.rock.position.x, this.rock.position.y + 1, this.rock.position.z, 3, 2, .6, -2);
      if (k >= 1) {
        this.bloom('fire',b);
        this.rock.visible = false; this.sound('skill_meteor_impact'); this.met = null;
        const R = Math.max(b.rx, b.rz) * 2.2; this.ball(b.x, b.y * .5, b.z, R, .7); this.ball(b.x, b.y * .5, b.z, R * .55, .45);
        H.rings?.spawn(b.x, .12, b.z, COL.fire, R * 1.8, .8); H.rings?.spawn(b.x, .12, b.z, 0xffffff, R, .4);
        H.burst('fire', b.x, b.y, b.z, 40, 14, 1, 6); H.burst('dust', b.x, .3, b.z, 24, 9, .9);
        this.impact(M.caster,.18);
      }
    }
    for (const s of this.balls) if (s.life > 0) { s.life -= dt; const k = Math.max(0, s.life / s.max); s.o.scale.setScalar(s.r * (1.15 - k * .75)); s.o.material.opacity = .85 * k; if (s.life <= 0) s.o.visible = false; }
    this.updateBlooms(dt);
    // Frozen shell: grows in, holds, then shatters.
    if (this.shellLeft > 0) {
      this.shellLeft -= dt; const sh = this.shell; sh.visible = true; sh.position.set(b.x, b.y, b.z); sh.rotation.y = b.yaw;
      const g = Math.min(1, (sh.userData.t = (sh.userData.t || 0) + dt) / .25); sh.scale.set(b.rx * g, b.ry * g, b.rz * g);
      if (this.shellLeft <= 0) { this.sound('skill_ice_break'); sh.visible = false; sh.userData.t = 0; H.burst('ice', b.x, b.y, b.z, 34, 10, .9, 9); H.rings?.spawn(b.x, .12, b.z, COL.ice, Math.max(b.rx, b.rz) * 1.5, .5); }
    }
    if (H.m.state === 'dead' && this.shellLeft > 0) this.shellLeft = Math.min(this.shellLeft, .01);
    // Venom cloud on the ground around the beast.
    if (this.cloudLeft > 0) {
      this.cloudLeft -= dt; const c = this.cloud, k = Math.min(1, (this.cloudMax - this.cloudLeft) / .4) * Math.min(1, this.cloudLeft / .8);
      c.visible = this.cloudLeft > 0; c.position.x = b.x; c.position.z = b.z; c.scale.setScalar(Math.max(b.rx, b.rz) * 1.9); c.material.opacity = .32 * k;
      if (dt > 0 && Math.random() < .5) { const a = Math.random() * TAU, rr = Math.random() * Math.max(b.rx, b.rz) * 1.8; H.burst('poison', b.x + Math.sin(a) * rr, .4, b.z + Math.cos(a) * rr, 1, 1.5, 1.2, -1.5); }
    }
    // Crystal spikes burst out, hold, then sink.
    if (this.spikeLife > 0) {
      this.spikeLife -= dt; const t = 1.4 - this.spikeLife, up = Math.min(1, t / .12), down = Math.min(1, this.spikeLife / .35);
      for (const o of this.spikes) { o.scale.set(1, Math.max(.01, o.userData.h * up * down), 1); if (this.spikeLife <= 0) o.visible = false; }
    }
  }
}

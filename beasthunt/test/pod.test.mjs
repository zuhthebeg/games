// Blast pods (2026-12-18, map round #30): one or two seed pods in every live hunting ground.
// An attack close by or an arrow lights one; it bursts after a fuse, hurting and staggering the
// beast and knocking back hunters in the blast. A beast that charges into one lights a short
// fuse and goes down. A burst pod grows back. Solo only.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const {QUESTS}=await import('../js/data.js');
const {Sim}=await import('../js/sim.js');
const {POD,podSpots,podNear,podRest}=await import('../js/pod.js');
const {pillarSpots}=await import('../js/pillars.js');
const {ventSpots}=await import('../js/vents.js');
const {mudSpots}=await import('../js/mud.js');
const {gatherSpots}=await import('../js/gather.js');
const q=QUESTS.find(x=>x.mon==='frost'&&!x.elite);
const base=()=>({v:1,weapon:'gs',w:{gs:3,db:3,bow:3,kt:3,hm:3,ln:3},armor:3,shards:500,mats:{},clears:{}});
const mk=()=>{const s=new Sim(q,base(),7),p=s.p,m=s.m;p.hp=p.maxHp=1e6;m.state='idle';m.t=-99;m.x=0;m.z=40;return {s,p,m,sp:podSpots(q)};};
const live=QUESTS.filter(x=>Number.isFinite(x.arena));

test('one or two pods per live ground, clear of the starts and the other ground features', () => {
  assert.ok(live.length>5);assert.deepEqual(podSpots({id:'practice',arena:40}),[]);assert.deepEqual(podSpots({id:'x'}),[]);
  for(const x of live){const sp=podSpots(x);assert.ok(sp.length>=1&&sp.length<=2,x.id);assert.equal(podSpots(x),sp,'cached');
    for(const o of sp){assert.ok(Math.hypot(o.x,o.z+30)>=10&&Math.hypot(o.x,o.z-12)>=7,x.id);
      for(const f of pillarSpots(x))assert.ok(Math.hypot(o.x-f.x,o.z-f.z)>10,'pillar '+x.id);
      for(const f of ventSpots(x))assert.ok(Math.hypot(o.x-f.x,o.z-f.z)>8,'vent '+x.id);
      for(const f of mudSpots(x))assert.ok(Math.hypot(o.x-f.x,o.z-f.z)>12,'mud '+x.id);
      for(const f of gatherSpots(x))assert.ok(Math.hypot(o.x-f.x,o.z-f.z)>12,'gather '+x.id);}}
});

test('an attack beside a pod lights it; the burst hurts the beast and knocks back the hunter', () => {
  const {s,p,m,sp}=mk(),o=sp[0];p.x=o.x+1.5;p.z=o.z;p.state='atk';p.t=.1;s.updPods();
  const z=m.zones.find(z=>z.k==='pod');assert.ok(z);assert.equal(z.bi,0);assert.ok(Math.abs(z.d-POD.fuse)<1e-9);
  s.updPods();assert.equal(m.zones.filter(z=>z.k==='pod').length,1,'lit once');
  m.x=o.x;m.z=o.z+2;m.state='idle';const hp0=m.hp,php=p.hp;p.state='idle';s.updZones(POD.fuse+.01);
  assert.equal(m.hp,hp0-Math.round(m.maxHp*POD.dmg));assert.equal(m.state,'flinch');assert.ok(p.hp<php,'hunter in the blast is hit');
  assert.ok(podRest(s.bl,0,s.clock)>POD.back-1);assert.equal(podNear(sp,s.bl,{},o.x,o.z,1,s.clock),-1,'spent');
  assert.equal(podNear(sp,s.bl,{},o.x,o.z,1,s.clock+POD.back+.1),0,'grows back');
  const snap=s.snapshot();assert.ok(snap.bl);const t=mk();t.s.restore(snap);assert.deepEqual(t.s.bl,s.bl);
});

test('a charging beast lights a short fuse and goes down; arrows light pods; nothing happens unused', () => {
  const {s,m,sp}=mk(),o=sp[0];m.x=o.x;m.z=o.z;m.state='atk';s.updPods();const z=m.zones.find(z=>z.k==='pod');
  assert.ok(z&&z.mon&&Math.abs(z.d-POD.mfuse)<1e-9);s.updZones(POD.mfuse+.01);assert.equal(m.state,'topple');assert.ok(Math.abs(m.dur-POD.down)<1e-9);
  const a=mk(),oa=a.sp[0];a.m.x=0;a.m.z=40;a.s.arrows.push({x:oa.x+.5,z:oa.z,y:1,vx:0,vz:0,vy:0,life:.5});a.s.updPods();
  assert.ok(a.m.zones?.some(z=>z.k==='pod'));assert.equal(a.s.arrows[0].life,0);
  const n=mk();n.m.x=n.sp[0].x;n.m.z=n.sp[0].z;n.m.state='chase';n.s.updPods();assert.ok(!(n.m.zones||[]).some(z=>z.k==='pod'),'walking past does nothing');
  assert.equal(n.s.bl,undefined);assert.equal(n.s.snapshot().bl,undefined);
  const sim=fs.readFileSync(new URL('../js/sim.js',import.meta.url),'utf8');assert.match(sim,/if \(!this\.network\) \{[^}]*this\.updPods\(\);/);
  const game=fs.readFileSync(new URL('../js/game.js',import.meta.url),'utf8');assert.match(game,/!practice && !this\.sim\.network\) \{ const bs = podSpots/);
  const src=fs.readFileSync(new URL('../js/i18n.js',import.meta.url),'utf8');
  for(const lang of ['ko','en','zh-TW'])assert.match(src,new RegExp(`D(?:\\.${lang}|\\['${lang}'\\]), \\{ pod_hint: '[^']+', pod_lit: '[^']+', pod_hit: '[^']+', pod_down: '[^']+' \\}`));
});

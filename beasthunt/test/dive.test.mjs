// Sprint dive (2026-12-18): dodge after sprinting for a moment and the hunter throws themself
// forward. It goes farther than a roll and stays invulnerable longer, costs more stamina, and
// ends lying flat before getting up.
import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const {QUESTS}=await import('../js/data.js');
const {Sim}=await import('../js/sim.js');
const {DIVE,diveSpeed,diveView}=await import('../js/dive.js');
const save={v:1,weapon:'gs',w:{gs:3,db:3,bow:3,kt:3},armor:3,shards:0,mats:{},clears:{}};
const q1=QUESTS.find(x=>x.id==='q1');
const run=(s,inp,n)=>{for(let i=0;i<n;i++)s.step({[s.p.id]:inp});};
// Settle the opening, park the monster far away, then sprint (or walk) for `ticks` and dodge.
function dodgeAfter(sprintTicks,weapon='gs'){
  const s=new Sim(q1,{...save,weapon},4),p=s.p;run(s,{},200);
  s.m.x=s.m.z=60;s.m.state='idle';p.x=-10;p.z=-20;p.yaw=0;p.state='idle';p.st=100;p.inv=0;
  const mv={moveZ:127,aimYaw:0,sprint:sprintTicks>0};run(s,mv,Math.max(1,sprintTicks));
  s.m.x=s.m.z=60;const z0=p.z,st0=p.st;s.step({[p.id]:{...mv,dodge:true}});
  return {s,p,z0,st0};
}
test('dodging after a short sprint dives; walking or a too-short sprint still rolls', () => {
  const d=dodgeAfter(Math.ceil(DIVE.need*60)+2);assert.equal(d.p.state,'roll');assert.equal(d.p.dv,1);
  for(const t of [0,Math.floor(DIVE.need*60)-3]){const r=dodgeAfter(t);assert.equal(r.p.state,'roll');assert.equal(r.p.dv,undefined,`sprint ticks ${t}`);}
});
test('a dive goes farther than a roll, costs more stamina, ends lying flat and then lets go', () => {
  const d=dodgeAfter(40),r=dodgeAfter(0);
  run(d.s,{},Math.ceil(DIVE.dur*60)+2);run(r.s,{},45);
  const far=d.p.z-d.z0,near=r.p.z-r.z0;
  assert.ok(far>near+1.5,`dive ${far.toFixed(2)} vs roll ${near.toFixed(2)}`);
  assert.equal(d.p.state,'idle');assert.equal(d.p.dv,undefined);
  const dv=dodgeAfter(40);assert.ok(dv.st0-dv.p.st>=d.s.W.rollCost*DIVE.cost-1,'dive stamina');
  run(dv.s,{},Math.round(.8*60));assert.equal(dv.p.state,'roll','still getting up after a roll would have ended');
});
test('a dive dodges longer: a blow at 0.5 s is a perfect dodge, while a roll is hit', () => {
  const d=dodgeAfter(40);run(d.s,{},29);assert.ok(d.p.t>.45&&d.p.t<DIVE.iframe);
  const hp=d.p.hp;assert.equal(d.s.hurt(30,d.p.x,d.p.z+3,false),false);assert.equal(d.p.hp,hp);assert.ok(d.p.just>0,'perfect dodge');
  const r=dodgeAfter(0);run(r.s,{},29);const hr=r.p.hp;r.s.hurt(30,r.p.x,r.p.z+3,false);assert.ok(r.p.hp<hr,'a roll at 0.5 s is past its i-frames');
});
test('speed curve and the view mapping', () => {
  assert.equal(diveSpeed(0),DIVE.speed);assert.equal(diveSpeed(DIVE.slide+.01),0);
  const p={state:'roll',dv:1,t:.2};assert.equal(diveView(p).state,'roll');assert.ok(diveView(p).t<.62);
  p.t=.8;assert.equal(diveView(p).state,'down');assert.equal(diveView(p).x,p.x);
  const roll={state:'roll',t:.3};assert.equal(diveView(roll),roll);
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Sim} from '../js/sim.js';
import {QUESTS} from '../js/data.js';
import {fallPose,voicePCM} from '../js/monster-life.js';
const make=(mon,network)=>new Sim(QUESTS.find(q=>q.mon===mon),{weapon:'gs',w:{gs:8},armor:8,pet:'reaper',pets:{reaper:0},clears:{q12:{n:1,best:300}}},31,network);
test('the committed pet swing cannot poison the next aim on a hit, interruption or whiff',()=>{
 for(const world of [undefined,{role:'world',partySize:2}])for(const mode of ['hit','cancel','miss']){
  const s=make('rhino',world),m=s.m,q=s.pets[0];
  Object.assign(s.p,{x:3,z:8});Object.assign(q,{x:0,z:8,inv:0});s.random=()=>0;
  assert.equal(s.petAggro(),null);
  m.hunterBeats=3;assert.equal(s.petAggro(),q);assert.ok(s.pickAttack(4,0));assert.ok(['bite','sweep','stomp'].includes(m.ak));assert.ok(m.petAt);
  if(mode==='hit')s.petDown(q,0,12);
  if(mode==='cancel')s.setMon('topple',3);
  else {m.t=9;s.updMonAtk(1/60,4,Math.PI,0,4)}
  assert.equal(m.petAt,undefined);assert.equal(m.petFocus,undefined);
  for(let i=0;i<3;i++){s.clock+=10;assert.equal(s.petAggro(),null);s.startMonAtk('bite');assert.equal(m.petAt,undefined);if(world)assert.deepEqual(m.netTarget,{x:s.p.x,z:s.p.z})}
 }
});
test('short approach decisions differ by body plan without an attack or damage',()=>{
 for(const id of ['bell','shrimp','rhino']){
  const s=make(id),m=s.m;Object.assign(s.p,{x:0,z:8*s.def.scale});Object.assign(m,{x:0,z:12*s.def.scale,yaw:Math.PI,state:'chase',last:'bite',think:.8});
  const z=m.z;s.updMon(1/60);assert.equal(m.state,'chase');
  if(id==='bell')assert.ok(Math.abs(m.x)>.001);
  else if(id==='shrimp')assert.ok(m.z>z);
  else assert.ok(m.z<z);
 }
});
test('short and long trips land once and finish upright; voices and impact are finite with headroom',()=>{
 for(const q of QUESTS){
  for(const dur of [.75,2,4.5]){
   const end=fallPose(q.mon,dur,dur);
   assert.ok(end.hit>0&&end.hit<dur);assert.ok(fallPose(q.mon,end.hit,dur).down>.99);
   assert.ok(Math.abs(end.roll)<1e-6&&end.down<.001);
  }
  for(const impact of [true,false]){
   let peak=0,e=0;for(const x of voicePCM(q.mon,impact)){peak=Math.max(peak,Math.abs(x));e+=x*x}
   assert.ok(peak<.9 && e>2,q.mon);
  }
 }
});
import {pillarSpots} from '../js/pillars.js';
test('Bramble commits at its second hoof scrape, so a sidestep can bait the pillar',()=>{
 const s=make('bramble'),m=s.m,spot=pillarSpots(s.q)[0],yaw=Math.atan2(spot.x,spot.z);
 Object.assign(m,{x:0,z:0,yaw});s.startMonAtk('charge');s.events=[];
 for(let i=1;i<=135 && m.state==='atk';i++){
   m.t=i/60;s.updMonAtk(1/60,19,yaw+(i>41?1:0),0,5);
 }
 assert.equal(s.events.filter(e=>e.name==='hoofScrape').length,2);
 assert.ok(Math.abs(m.yaw-yaw)<.001);
 assert.equal(m.state,'topple');assert.ok(s.pd&1);
});

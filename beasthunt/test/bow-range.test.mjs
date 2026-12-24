// Bow damage by range (user 2026-12-21, eased 2026-12-25): full up to 16 m, then evenly down to 60% at 32 m and beyond.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const {QUESTS}=await import('../js/data.js');
const {Sim}=await import('../js/sim.js');
const {BOW_RANGE,bowRangeMul,arrowFlown}=await import('../js/bow-range.js');
test('full damage up close, evenly less to 60% at 32 m and beyond', () => {
  for(const d of [0,5,16])assert.equal(bowRangeMul(d),1,`${d}`);
  assert.ok(Math.abs(bowRangeMul(24)-.8)<1e-9);
  for(const d of [32,45,80])assert.equal(bowRangeMul(d),BOW_RANGE.min,`${d}`);
  let last=1;for(let d=14;d<=34;d+=1){const k=bowRangeMul(d);assert.ok(k<=last+1e-12);last=k;}
  assert.ok(Math.abs(arrowFlown({vx:70,vz:0,life:.75})-.8)<1e-9);assert.ok(Math.abs(arrowFlown({vx:0,vz:70,life:.45})-(.8+21))<1e-9);
});
// Fire one charged arrow at the beast's body from `d` metres and return the damage it did.
function shotAt(d){
  const q=QUESTS.find(x=>x.id==='q1'),s=new Sim(q,{v:1,weapon:'bow',w:{bow:3},armor:3,shards:0,mats:{},clears:{}},3),p=s.p,m=s.m;
  for(let i=0;i<5;i++)s.step({});
  m.x=0;m.z=0;m.state='idle';m.think=999;m.yaw=0;p.x=-d;p.z=0;p.yaw=Math.PI/2;p.state='idle';
  s.random=()=>.5;s.p.cur={shot:true};p.frac=1;p.mv=1;s.fireArrow();delete p.cur;
  const hp=m.hp;for(let i=0;i<60&&s.arrows.length;i++){m.x=0;m.z=0;m.think=999;s.step({});}
  return hp-m.hp;
}
test('in a hunt, a far arrow does about 60% of a close one', () => {
  const near=shotAt(8),far=shotAt(36);assert.ok(near>0&&far>0,`${near} ${far}`);
  const k=far/near;assert.ok(k>.5&&k<.71,`far/near ${k.toFixed(3)}`);
});
test('lance shells keep their damage and the sim applies the range only to arrows', () => {
  const src=fs.readFileSync(new URL('../js/sim.js',import.meta.url),'utf8');
  assert.match(src,/a\.shell \? a\.raw : a\.raw \* bowRangeMul\(arrowFlown\(a\)\)/);
});

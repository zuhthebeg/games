// Recoverable health (2026-12-17): a share of each blow stays red on the health bar and
// flows back after a moment without being hit.
import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const {RECOVER,addRed,tickRed,redTop}=await import('../js/recover.js');
const {QUESTS}=await import('../js/data.js');
const {Sim}=await import('../js/sim.js');

test('red flows back only after the wait, never past full health', () => {
  const p={hp:70,maxHp:100,state:'idle'};addRed(p,30,RECOVER.hit,0);
  assert.equal(p.rh,12);assert.equal(redTop(p),.82);
  tickRed(p,1,1);assert.equal(p.hp,70,'still waiting');
  for(let t=2.5;t<8;t+=.5)tickRed(p,.5,t);
  assert.equal(Math.round(p.hp),82);assert.equal(p.rh,undefined);assert.equal(p.rhT,undefined);
  const q={hp:95,maxHp:100,rh:5,rhT:0,state:'idle'};q.hp=99;tickRed(q,0,1);assert.ok(q.hp+q.rh<=100+1e-9);
  const d={hp:0,maxHp:100,rh:10,rhT:0,state:'dead'};tickRed(d,1,5);assert.equal(d.rh,undefined);
});

test('a hunt that is never hit keeps no red; a blow leaves red that later heals', () => {
  const save={v:1,weapon:'gs',w:{gs:3,db:3,bow:3},armor:3,shards:0,mats:{},clears:{}};
  const s=new Sim(QUESTS.find(q=>q.id==='q1')||QUESTS[0],save,7),p=s.p;
  assert.equal('rh' in p,false);
  p.x=50;p.z=50;s.m.x=-50;s.m.z=-50;p.inv=0;
  const hp0=p.hp;assert.equal(s.hurt(20,p.x+1,p.z,false),true);
  const lost=hp0-p.hp;assert.ok(lost>0);assert.ok(Math.abs(p.rh-lost*RECOVER.hit)<.02,'red is a share of the blow');
  s.m.state='idle';const hp1=p.hp;
  for(let i=0;i<60*6;i++){p.inv=1;s.m.x=-50;s.m.z=-50;s.step({});}
  assert.ok(p.hp>hp1,'health came back');assert.ok(Math.abs(p.hp-(hp1+lost*RECOVER.hit))<.05);
});

// Topple finisher (2026-12-18, round #24): while the beast is toppled, a hunter near its head
// presses heavy once to swing a full-power heavy at once, aimed at the head, in slow motion.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const {QUESTS}=await import('../js/data.js');
const {Sim}=await import('../js/sim.js');
const {FINISH,finishPart}=await import('../js/finish.js');
const q=QUESTS.find(x=>x.mon==='frost'&&!x.elite);
const mk=(weapon='gs')=>{
  const s=new Sim(q,{v:1,weapon,w:{gs:3,db:3,bow:3,kt:3,hm:3,ln:3},armor:3,shards:0,mats:{},clears:{}},7),p=s.p,m=s.m;
  p.hp=p.maxHp=1e6;m.x=0;m.z=0;m.yaw=0;m.state='idle';m.t=-99;
  const h=finishPart(s.mParts());p.x=h.x;p.z=h.z+h.r+1.2;p.yaw=Math.PI;return {s,p,m,h};
};
const topple=(s)=>s.setMon('topple',4,null);
const press=(s,p)=>s.step({[p.id]:{heavy:true,heavyHeld:true}});
const evs=(s,type)=>s.events.filter(e=>e.type===type||e.t===type||e.e===type);

test('a toppled beast lets a hunter by its head swing a full heavy at once, once per topple', () => {
  const {s,p,m}=mk();
  assert.equal(s.finishReady(p),false,'not while it stands');
  topple(s);assert.equal(s.finishReady(p),true);
  s.events=[];press(s,p);
  assert.equal(p.state,'atk');assert.equal(p.combo,-1);assert.equal(p.frac,1);assert.ok(p.finUsed);
  assert.ok(Math.abs(p.mv-s.W.heavy.mv1)<1e-9,'full charge');
  assert.ok(JSON.stringify(s.events).includes('finisher'));
  const h0=m.hp;let slowed=false;
  for(let i=0;i<240&&p.state==='atk';i++){s.step({});if(s.slow>0)slowed=true;}
  assert.ok(m.hp<h0,'it hits');assert.ok(slowed,'slow motion on contact');
  assert.equal(s.finishReady(p),false,'once per topple');
  s.events=[];press(s,p);assert.ok(!JSON.stringify(s.events).includes('finisher'));
  m.state='chase';s.step({});assert.equal(p.finUsed,undefined,'ready again next topple');
});

test('too far away it is not offered; a bow can finish from range; katana sits it out in co-op', () => {
  const a=mk();topple(a.s);a.p.z+=FINISH.reach+1;assert.equal(a.s.finishReady(a.p),false);
  const b=mk('bow');topple(b.s);b.p.z+=10;assert.equal(b.s.finishReady(b.p),true);
  b.s.events=[];press(b.s,b.p);assert.ok(b.p.finUsed&&b.p.counter,'a precise full shot');
  const k=mk('kt');topple(k.s);assert.equal(k.s.finishReady(k.p),true,'solo katana');
  k.s.network={role:'owner',localId:k.p.id};assert.equal(k.s.finishReady(k.p),false);
});

test('it is named in all three languages and drawn above the head', () => {
  const src=fs.readFileSync(new URL('../js/i18n.js',import.meta.url),'utf8');
  for(const lang of ['ko','en','zh-TW'])assert.match(src,new RegExp(`D(?:\\.${lang}|\\['${lang}'\\]), \\{ fin_go: '[^']+', fin_hit: '[^']+', fin_hint: '[^']+'`));
  const game=fs.readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
  assert.match(game,/new FinishView\(sc\)/);assert.match(game,/finishView\?\.update\(this\.finishSpot\?\.\(\), dt\)/);
});

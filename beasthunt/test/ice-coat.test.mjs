// Mutant's ice coat (2026-12-18): the Mutant roars and freezes over; while the coat holds it
// takes half damage, and once hunters chip the coat away it shatters and the Mutant topples.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const {QUESTS,MONSTERS}=await import('../js/data.js');
const {Sim,COAT}=await import('../js/sim.js');
const q=QUESTS.find(x=>x.mon==='frost'&&!x.elite);
const save={v:1,weapon:'gs',w:{gs:3,db:3,bow:3,kt:3},armor:3,shards:0,mats:{},clears:{}};
const run=(s,n)=>{for(let i=0;i<n;i++)s.step({});};
const mk=()=>{const s=new Sim(q,save,7),p=s.p,m=s.m;p.x=0;p.z=-3;p.hp=p.maxHp=1e6;m.x=0;m.z=0;m.state='idle';m.t=-99;return {s,p,m};};
const coat=(s)=>{const m=s.m;m.state='chase';s.startMonAtk('icecoat');run(s,Math.ceil((m.atk.w+m.atk.a)*60)+2);};

test('only the Mutant has it; it puts on a coat, knocks back hunters close by, and then cannot coat again for a while', () => {
  assert.ok(q,'a Mutant hunt'); assert.ok(MONSTERS.frost.atks.icecoat>0); assert.equal(MONSTERS.legacy_frost.atks.icecoat,undefined);
  for(const [k,d] of Object.entries(MONSTERS))if(k!=='frost')assert.equal(d.atks.icecoat,undefined,k);
  const {s,p,m}=mk();coat(s);
  assert.ok(m.coat&&m.coat.hp===Math.round(m.maxHp*COAT.hp),JSON.stringify(m.coat));assert.equal(p.state,'down','knocked back');
  const picked=new Set();for(let i=0;i<200;i++){m.state='chase';m.atk=null;s.pickAttack(3,0);picked.add(m.ak);} assert.ok(!picked.has('icecoat'),'no second coat while coated');
  delete m.coat;for(let i=0;i<200;i++){m.state='chase';s.pickAttack(3,0);picked.add(m.ak);} assert.ok(!picked.has('icecoat'),'cool-down');
});

test('half damage while coated; chipping it away shatters it and topples the Mutant', () => {
  const a=mk();const h0=a.m.hp;a.s.hitMonster('body',100,0,0,1);const plain=h0-a.m.hp;
  const {s,m}=mk();coat(s);const h1=m.hp;s.hitMonster('body',100,0,0,1);const coated=h1-m.hp;
  assert.ok(coated<plain*.62&&coated>plain*.38,`plain ${plain} coated ${coated}`);
  for(let i=0;i<400&&m.coat.hp>0;i++)s.hitMonster('body',100,0,0,1);run(s,30);
  assert.equal(m.coat,undefined);assert.equal(m.state,'topple');assert.ok(m.hp>0);
});

test('left alone the coat melts; the moves are named in all three languages', () => {
  const {s,m}=mk();coat(s);s.clock=m.coat.until+.01;run(s,1);assert.equal(m.coat,undefined);assert.notEqual(m.state,'topple');
  const src=fs.readFileSync(new URL('../js/i18n.js',import.meta.url),'utf8');
  for(const lang of ['ko','en','zh-TW'])assert.match(src,new RegExp(`D(?:\\.${lang}|\\['${lang}'\\]), \\{ a_icecoat: '[^']+', coat_on: '[^']+', coat_brk: '[^']+', coat_off: '[^']+'`));
});

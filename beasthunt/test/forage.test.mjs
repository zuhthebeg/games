// Maw's forage (2026-12-18): once hurt, the Maw runs to the nearest gathering spot and eats there,
// healing a little. Three blows to its head while it eats (or enough damage) and it chokes and topples.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const {QUESTS,MONSTERS}=await import('../js/data.js');
const {Sim,FORAGE,MA}=await import('../js/sim.js');
const {gatherSpots}=await import('../js/gather.js');
const q=QUESTS.find(x=>x.id==='q1');
const save={v:1,weapon:'gs',w:{gs:3,db:3,bow:3,kt:3},armor:3,shards:0,mats:{},clears:{}};
const mk=(seed=3)=>{const s=new Sim(q,save,seed);s.p.hp=s.p.maxHp=1e7;s.p.z=4;s.m.hp=Math.round(s.m.maxHp*.7);return s;};
const until=(s,f,n=60*120)=>{const ev=[];for(let i=0;i<n&&!f();i++){s.step({});s.p.hp=s.p.maxHp;for(const e of s.drainEvents())ev.push(e.type==='toast'?e.key:e.type);}return ev;};

test('only the Maw forages, only on live hunting grounds and only once hurt', () => {
  assert.equal(MONSTERS.boar.atks.forage>0,true);assert.equal(MONSTERS.bramble.atks.forage,undefined);assert.equal(MONSTERS.frost.atks.forage,undefined);
  assert.equal(MA.forage.dmg,0);
  const s=mk();assert.equal(s.canForage(),true);s.m.hp=s.m.maxHp;assert.equal(s.canForage(),false,'healthy');
  const old=new Sim({...q,arena:undefined},save,3);old.m.hp=1;assert.equal(old.canForage(),false,'old records');
  s.m.hp=1;s.m.fgCd=s.clock+5;assert.equal(s.canForage(),false,'cooldown');
});

test('it runs to the nearest gathering spot, eats, heals, and eats the spot away', () => {
  const s=mk(),m=s.m;const ev=until(s,()=>m.fg?.at);assert.ok(ev.includes('fg_go'),ev.join());
  const sp=gatherSpots(q)[m.fg.i];assert.ok(Math.hypot(m.x-sp.x,m.z-sp.z)<6,'at the spot');
  const hp=m.hp;const ev2=until(s,()=>!m.fg);assert.ok(ev2.includes('fg_done'),ev2.join());
  assert.ok(m.hp>hp&&m.hp-hp<=Math.ceil(m.maxHp*FORAGE.heal)+1,`healed ${m.hp-hp}`);
  assert.ok(s.p.gat?.[gatherSpots(q).indexOf(sp)]>s.clock,'spot eaten');
  assert.ok(m.fgCd>s.clock);
});

test('three blows to the head while it eats make it choke and topple; body blows count by damage', () => {
  const s=mk(),m=s.m;until(s,()=>m.fg?.at);s.drainEvents();
  s.forageHit('head',5);s.forageHit('head',5);assert.equal(m.state,'atk');s.forageHit('head',5);
  assert.equal(m.state,'topple');assert.equal(m.dur,FORAGE.down);assert.ok(s.drainEvents().some(e=>e.key==='fg_choke'));assert.equal(m.fg,undefined);
  const t=mk(),n=t.m;until(t,()=>n.fg?.at);t.forageHit('body',Math.ceil(n.maxHp*FORAGE.cut));assert.equal(n.state,'topple');
  const u=mk(),o=u.m;until(u,()=>o.ak==='forage'&&o.state==='atk');u.forageHit('head',5);u.forageHit('head',5);u.forageHit('head',5);assert.equal(o.state,'atk','running blows do not count');
});

test('the toasts exist in all three languages', () => {
  const src=fs.readFileSync(new URL('../js/i18n.js',import.meta.url),'utf8');
  for(const lang of ['ko','en','zh-TW'])assert.match(src,new RegExp(`D(?:\\.${lang}|\\['${lang}'\\]), \\{ fg_go: '[^']+', fg_choke: '[^']+', fg_done: '[^']+'`));
});

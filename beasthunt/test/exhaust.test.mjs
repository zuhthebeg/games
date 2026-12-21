// Exhaustion (round 2026-12-21): when a rage runs out on a live hunting ground the beast pants,
// then moves slower and waits longer between attacks for a while. A new rage wakes it up.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const {QUESTS}=await import('../js/data.js');
const {Sim,EXHAUST}=await import('../js/sim.js');
const q=QUESTS.find(x=>x.id==='q1');
const save={v:1,weapon:'gs',w:{gs:3,db:3,bow:3,kt:3},armor:3,shards:0,mats:{},clears:{}};
const mk=(quest=q)=>{const s=new Sim(quest,save,3);s.p.hp=s.p.maxHp=1e7;s.p.z=-20;return s;};
const run=(s,n)=>{const ev=[];for(let i=0;i<n;i++){s.step({});s.p.hp=s.p.maxHp;for(const e of s.drainEvents())ev.push(e.type==='toast'?e.key:e.type);}return ev;};
const endRage=s=>{s.m.enr=true;s.m.enrT=.05;s.m.state='chase';s.m.t=0;};

test('a spent rage leaves the beast panting, then tired, with a toast', () => {
  const s=mk(),m=s.m;endRage(s);const ev=run(s,6);
  assert.ok(ev.includes('beast_tired'),ev.join());assert.equal(m.enr,false);
  assert.ok(m.tired>s.clock&&m.tired<=s.clock+EXHAUST.dur);
  assert.equal(m.state,'flinch');assert.ok(Math.abs(m.dur-EXHAUST.pant)<1e-9);
  run(s,Math.ceil(60*(EXHAUST.pant+.2)));assert.notEqual(m.state,'flinch','gets back up after panting');
  run(s,Math.ceil(60*EXHAUST.dur));assert.ok(!(m.tired>s.clock),'wears off');
});
test('tired, it moves slower and waits longer before its next attack', () => {
  const src=fs.readFileSync(new URL('../js/sim.js',import.meta.url),'utf8');
  assert.match(src,/\(m\.tired > this\.clock \? EXHAUST\.spd : 1\)/);
  assert.match(src,/\+ \(m\.tired > this\.clock \? EXHAUST\.think : 0\)/);
  const go=t=>{const s=mk(),m=s.m;m.state='chase';m.think=99;m.x=0;m.z=20;if(t)m.tired=s.clock+99;run(s,60);return Math.hypot(m.x,m.z-20);};
  const fresh=go(false),tired=go(true);assert.ok(fresh>0&&tired>0);
  assert.ok(Math.abs(tired/fresh-EXHAUST.spd)<.05,`${tired}/${fresh}`);
});
test('a new rage wakes it at once; old quest records and a beaten beast never tire', () => {
  const s=mk(),m=s.m;endRage(s);run(s,4);assert.ok(m.tired>s.clock);s.monRoar(true);assert.equal(m.tired,undefined);assert.equal(m.enr,true);
  const o=mk({...q,arena:undefined});endRage(o);const ev=run(o,4);assert.ok(!ev.includes('beast_tired'));assert.equal(o.m.tired,undefined);
  const d=mk();d.m.hp=0;d.m.state='dead';d.monTire();assert.equal(d.m.tired,undefined);
});
test('the toast exists in every language and the view shows the panting', () => {
  const i18n=fs.readFileSync(new URL('../js/i18n.js',import.meta.url),'utf8');assert.equal((i18n.match(/beast_tired:/g)||[]).length,3);
  const g=fs.readFileSync(new URL('../js/game.js',import.meta.url),'utf8');assert.match(g,/m\.tired > c && m\.state !== 'dead'/);assert.match(g,/mParts\?\.\(\)\.find\(q => q\.n === 'head'\)/);assert.match(g,/breath: 0x/);
});

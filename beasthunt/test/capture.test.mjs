// Capture tranquilliser (2026-12-21, item round): with a dose in the pack, a beast at or below
// 25% health caught in the shock trap falls asleep and the hunt ends as a capture (+25% reward).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const {QUESTS}=await import('../js/data.js');
const {Sim}=await import('../js/sim.js');
const {CAPTURE,pickTranq,takeTranq,tranqOfSave,canCapture,captureBonus}=await import('../js/capture.js');
const q=QUESTS.find(x=>x.id==='q1');
const base={v:1,weapon:'gs',w:{gs:3,db:3,bow:3,kt:3},armor:3,shards:0,mats:{},clears:{}};
const mk=(extra={})=>{const s=new Sim(q,{...base,...extra},3);s.p.hp=s.p.maxHp=1e7;return s;};
const run=(s,n)=>{const ev=[];for(let i=0;i<n;i++){s.step({});s.p.hp=s.p.maxHp;for(const e of s.drainEvents())ev.push(e.type==='toast'?e.key:e.type);}return ev;};
// Pin the beast in a live trap right under it.
const trapIt=s=>{const m=s.m;m.state='chase';m.t=0;s.tr={x:m.x,z:m.z,at:s.clock-1};};

test('the hub sells one dose, refunds it, and the hunt takes it', () => {
  const save={shards:CAPTURE.cost+5};assert.equal(pickTranq(save),true);assert.equal(save.shards,5);assert.equal(tranqOfSave(save),true);
  assert.equal(pickTranq(save),true);assert.equal(save.shards,CAPTURE.cost+5);assert.equal(tranqOfSave(save),false);
  const poor={shards:1};assert.equal(pickTranq(poor),false);assert.equal(poor.tranq,undefined);
  const s2={shards:999};pickTranq(s2);assert.equal(takeTranq(s2),true);assert.equal(s2.tranq,undefined);assert.equal(takeTranq(s2),false);
  assert.equal(mk({tranq:1}).p.tranq,1);assert.equal(mk().p.tranq,undefined);
});
test('a weak beast caught in the trap falls asleep and the hunt ends as a capture', () => {
  const s=mk({tranq:1}),m=s.m;m.hp=Math.floor(m.maxHp*.2);trapIt(s);
  const ev=run(s,3);assert.ok(ev.includes('trap_hit'),ev.join());assert.ok(ev.includes('cap_go'),ev.join());assert.equal(s.p.tranq,undefined);
  const ev2=run(s,Math.ceil(60*(CAPTURE.sleep+.1)));assert.ok(ev2.includes('captured'),ev2.join());
  assert.equal(m.state,'dead');assert.ok(m.hp>0,'captured alive');assert.equal(s.over,true);assert.equal(s.win,true);
  run(s,60*6);const r=s.result();assert.equal(r.win,true);assert.equal(r.captured,true);
});
test('a healthy beast just stays trapped and keeps the dose; letting it go cancels', () => {
  const s=mk({tranq:1}),m=s.m;m.hp=Math.floor(m.maxHp*.6);trapIt(s);const ev=run(s,90);
  assert.ok(ev.includes('trap_hit'));assert.ok(!ev.includes('cap_go'));assert.equal(s.p.tranq,1);assert.equal(s.over,false);
  const t=mk({tranq:1}),n=t.m;n.hp=Math.floor(n.maxHp*.2);trapIt(t);run(t,3);assert.ok(n.cap>t.clock);
  n.hold=undefined;run(t,90);assert.equal(n.cap,undefined);assert.notEqual(n.captured,true);assert.equal(t.over,false);
});
test('without a dose the trap never captures, and the hint shows once when it would', () => {
  const s=mk(),m=s.m;m.hp=Math.floor(m.maxHp*.2);trapIt(s);run(s,90);assert.equal(m.cap,undefined);assert.equal(s.over,false);
  const h=mk({tranq:1,trap:1}),hm=h.m;hm.hp=Math.floor(hm.maxHp*.2);const ev=run(h,5);assert.equal(ev.filter(k=>k==='cap_hint').length,1);
  assert.equal(canCapture(25,100),true);assert.equal(canCapture(26,100),false);assert.equal(canCapture(0,100),false);
  assert.equal(captureBonus(400),100);
});
test('hub row, departure, reward and text are wired', () => {
  const main=fs.readFileSync(new URL('../js/main.js',import.meta.url),'utf8'),i18n=fs.readFileSync(new URL('../js/i18n.js',import.meta.url),'utf8');
  assert.ok(main.includes('data-tranq="1"'));assert.match(main,/takeTranq\(save\)/);assert.match(main,/res\.captured && typeof captureBonus === 'function'\) save\.shards \+= captureBonus\(q\.shards\)/);
  for(const k of ['tranq_title','tranq_d','cap_hint','cap_go','captured','r_capture'])assert.equal((i18n.match(new RegExp(k+':','g'))||[]).length,3,k);
});

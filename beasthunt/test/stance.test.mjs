// Warrok's counter stance (2026-12-20): below 70% HP it raises its guard. A blow anywhere but the
// head sets off a fire slam and a spreading ring; enough head damage breaks the guard and it topples;
// left alone it drops the guard and stays open. Broken arms hold it shorter and lose the ring.
import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const {QUESTS,MONSTERS}=await import('../js/data.js');
const {Sim,STANCE,MA}=await import('../js/sim.js');
const I=await import('../js/i18n.js');
const q=QUESTS.find(x=>x.id==='q7');
const save={v:1,weapon:'gs',w:{gs:3,db:3,bow:3,kt:3},armor:3,shards:0,mats:{},clears:{}};
const mk=(seed=5)=>{const s=new Sim(q,save,seed);Object.assign(s.m,{x:0,z:0,yaw:0});Object.assign(s.p,{x:0,z:3,inv:0});s.p.hp=s.p.maxHp=1e7;s.m.hp=Math.round(s.m.maxHp*.6);return s;};
const keys=(s)=>s.drainEvents().map(e=>e.type==='toast'?e.key:e.type);
const run=(s,n)=>{const ev=[];for(let i=0;i<n;i++){s.step({});ev.push(...keys(s));}return ev;};
// Start the stance and step into the hold.
const hold=(s)=>{s.startMonAtk('stance');const ev=run(s,Math.ceil(MA.stance.w*60)+3);assert.ok(ev.includes('stance_on'),ev.join());assert.ok(s.m.st);return ev;};

test('only Warrok has it, only below 70% HP and off cooldown; every language has the words', () => {
  assert.ok(MONSTERS.warrok.atks.stance>0);for(const id of ['boar','frost','ember','bramble'])assert.equal(MONSTERS[id].atks.stance,undefined,id);
  const picks=(hp,cd)=>{let n=0;const s=mk();s.m.hp=Math.round(s.m.maxHp*hp);if(cd)s.m.stCd=s.clock+30;for(let i=0;i<200;i++){s.m.last=null;s.pickAttack(4,0);if(s.m.ak==='stance')n++;}return n;};
  assert.equal(picks(.9),0,'healthy');assert.ok(picks(.6)>0,'hurt');assert.equal(picks(.6,true),0,'cooldown');
  for(let i=0;i<3;i++){I.nextLang();for(const k of ['a_stance','stance_on','stance_counter','stance_brk','stance_open'])assert.notEqual(I.t(k),k);}
});

test('a blow to the body sets off the counter: fire slam at its feet and a ring that rolls out', () => {
  const s=mk();hold(s);const hp=s.p.hp;
  s.stanceHit('legs',50);assert.equal(s.m.st,undefined);
  const z=s.m.zones.map(z=>z.k).sort();assert.deepEqual(z,['quake','ring']);
  assert.ok(keys(s).includes('stance_counter'));
  run(s,Math.ceil(STANCE.delay*60)+3);assert.ok(s.p.hp<hp,'the slam reaches a hunter at its feet');
  assert.equal(s.m.state,'atk');assert.ok(s.m.t>=MA.stance.w+MA.stance.a-1e-9,'straight into recovery');
});

test('enough head damage breaks the guard and topples it; small head blows do not set off the counter', () => {
  const s=mk();hold(s);
  s.stanceHit('head',10);assert.ok(s.m.st);assert.equal(s.m.zones,undefined);
  s.stanceHit('head',Math.ceil(s.m.maxHp*STANCE.head));
  assert.equal(s.m.state,'topple');assert.equal(s.m.dur,STANCE.down);assert.ok(keys(s).includes('stance_brk'));
  const b=mk();b.m.broke.head=true;hold(b);b.stanceHit('head',Math.ceil(b.m.maxHp*STANCE.headBroken));assert.equal(b.m.state,'topple','a broken head needs half');
});

test('left alone it drops the guard and stays open; broken arms hold it shorter and lose the ring', () => {
  const s=mk();hold(s);const ev=run(s,Math.ceil(MA.stance.a*60)+2);
  assert.ok(ev.includes('stance_open'),ev.join());assert.equal(s.m.state,'flinch');assert.equal(s.m.dur,STANCE.open);assert.equal(s.m.st,undefined);
  const a=mk();a.m.broke.arms=true;hold(a);const ev2=run(a,Math.ceil((STANCE.short)*60)+2);assert.ok(ev2.includes('stance_open'),'short hold');
  const c=mk();c.m.broke.arms=true;hold(c);c.stanceHit('body',50);assert.deepEqual(c.m.zones.map(z=>z.k),['quake']);
});

test('real hits route through the stance, and the stance state survives a snapshot', () => {
  const s=mk();hold(s);s.hitMonster('legs',20,0,3);assert.equal(s.m.st,undefined);assert.ok(s.m.zones?.some(z=>z.k==='ring'));
  const a=mk(),b=mk();hold(a);b.restore(a.snapshot());assert.deepEqual(b.m.st,a.m.st);assert.equal(b.m.stCd,a.m.stCd);
});

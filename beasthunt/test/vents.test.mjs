// Arena vents (2026-12-16): two cracks per live hunting ground. The monster standing on one
// wakes it; after a short warning it bursts, hurting and staggering the monster and hurting
// hunters caught in it. Each screen wakes vents from the monster it sees; only the host hurts it.
import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const V=await import('../js/vents.js');
const {pillarSpots,PILLAR}=await import('../js/pillars.js');
const {gatherSpots}=await import('../js/gather.js');
const {QUESTS}=await import('../js/data.js');
const {Sim}=await import('../js/sim.js');
const save={v:1,weapon:'gs',w:{gs:3,db:3,bow:3},armor:3,shards:0,mats:{},clears:{}};
const Q=(id)=>QUESTS.find((q)=>q.id===id);
const run=(s,sec)=>{for(let i=0;i<Math.round(sec*60);i++)s.step({});};
// Park the hunter far from the fight and the monster on vent 0, calm (flinching keeps it put).
function onVent(network){
  const s=new Sim(Q('q9'),save,7,network),m=s.m,p=s.p,v=V.ventSpots(s.q)[0];
  p.x=-v.x;p.z=-v.z;p.hp=p.maxHp=1e6;m.x=v.x;m.z=v.z;m.state='flinch';m.t=0;m.dur=60;return {s,m,p,v};
}

test('two fixed vents per live quest, near the middle, clear of spawns, pillars and gathering', () => {
  for (const q of QUESTS) {
    const s = V.ventSpots(q);
    assert.equal(s.length, 2, q.id); assert.equal(V.ventSpots({ ...q }), s);
    for (const o of s) {
      assert.ok(Math.abs(Math.hypot(o.x, o.z) - V.VENT.ring) < .01);
      assert.ok(Math.hypot(o.x, o.z + 30) > 12, q.id + ' hunter start');
      assert.ok(Math.hypot(o.x, o.z - 12) > 5, q.id + ' monster start');
      for (const pl of pillarSpots(q)) assert.ok(Math.hypot(o.x - pl.x, o.z - pl.z) > PILLAR.rad + V.VENT.r + 2, q.id + ' pillar');
      for (const g of gatherSpots(q)) assert.ok(Math.hypot(o.x - g.x, o.z - g.z) > 15, q.id + ' gathering');
    }
  }
  assert.deepEqual(V.ventSpots({ id: 'practice', arena: 50 }), []);
  assert.deepEqual(V.ventSpots({ id: 'q9' }), [], 'records without a hunting-ground radius have none');
  for (const b of ['forest','snow','volcano','crystal','swamp','cliff','dune','shore','abyss']) assert.ok(V.ventLook(b).fx, b);
});

test('the monster on a vent wakes it; the burst hurts and staggers it, then the vent rests', () => {
  const {s,m}=onVent(), hp0=m.hp;
  s.step({});
  const z=m.zones?.find((q)=>q.k==='vent');
  assert.ok(z,'vent woke'); assert.equal(z.vi,0); assert.ok(m.vr[0]>s.clock);
  assert.equal(m.hp,hp0,'nothing yet during the warning');
  run(s,V.VENT.warn+.1);
  assert.equal(m.hp,hp0-Math.round(m.maxHp*V.VENT.dmg));
  assert.equal(m.state,'flinch');
  run(s,1);
  assert.ok(!m.zones?.some((q)=>q.k==='vent'),'burst over');
  // Still standing on it: no second burst until it has rested.
  m.state='flinch';m.t=0;m.dur=60;const hp1=m.hp;
  run(s,V.VENT.cd-5);
  assert.equal(m.hp,hp1,'resting');
  run(s,8);
  assert.ok(m.hp<hp1,'woke again after resting');
  // Snapshot keeps the rest times.
  const r=new Sim(Q('q9'),save,7);r.restore(s.snapshot());assert.deepEqual(r.m.vr,m.vr);
});

test('a hunter caught in the burst is hurt; one outside is not; the monster off the vent is not', () => {
  const {s,m,p,v}=onVent();
  s.step({});
  m.x=-v.x;m.z=-v.z;            // the monster walked off during the warning
  p.x=v.x+1;p.z=v.z;const hp0=p.hp,mhp=m.hp;
  run(s,V.VENT.warn+.1);
  assert.ok(p.hp<hp0,'hunter hurt');
  assert.equal(m.hp,mhp,'monster missed');
  const b=onVent();b.p.x=b.v.x+V.VENT.r+2;b.p.z=b.v.z;const h=b.p.hp;run(b.s,V.VENT.warn+.3);assert.equal(b.p.hp,h);
});

test('a vent never wakes in practice or under a monster in the air', () => {
  const {s,m}=onVent();m.air=1;s.step({});assert.ok(!m.zones?.some((q)=>q.k==='vent'));
  const pr=new Sim({...Q('q9'),id:'practice'},save,7);pr.m.x=0;pr.m.z=14;pr.step({});assert.ok(!pr.m.zones?.some((q)=>q.k==='vent'));
});

test('co-op: a guest wakes its own vents, keeps them over host monster events, never hurts the monster', () => {
  const g=onVent({role:'owner',localId:'p1',viewTick:0});g.p.id='p1';
  const hp0=g.m.hp;
  g.s.step({});
  assert.ok(g.m.zones?.some((q)=>q.k==='vent'),'guest sees its own warning');
  const own=g.m.vr[0];
  // A host monster event arrives carrying the host's own vent and rest times.
  const host=JSON.parse(JSON.stringify(g.m));host.zones=[{k:'vent',vi:1,x:0,z:0,r:3,d:1,t:0}];host.vr={1:999};
  g.s.receiveMonsterEvent({monster:host,startTick:0},0);
  assert.deepEqual(g.m.zones.map((q)=>q.vi),[0],'host vent dropped, own kept');
  assert.deepEqual(g.m.vr,{0:own});
  run(g.s,V.VENT.warn+.2);
  assert.equal(g.m.hp,hp0,'only the host hurts the monster');
});

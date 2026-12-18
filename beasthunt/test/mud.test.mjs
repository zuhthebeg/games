// Mud pools (2026-12-18): two soft patches between the pillars and the middle. Everyone wades
// slowly; a monster that charges into a ready pool sinks in and is stuck for a moment.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const {QUESTS}=await import('../js/data.js');
const {Sim}=await import('../js/sim.js');
const {MUD,mudSpots,mudUnder}=await import('../js/mud.js');
const {pillarSpots,PILLAR}=await import('../js/pillars.js');
const {ventSpots}=await import('../js/vents.js');
const {boulderSpot}=await import('../js/boulder.js');
const {gatherSpots}=await import('../js/gather.js');
const save={v:1,weapon:'gs',w:{gs:3,db:3,bow:3,kt:3},armor:3,shards:0,mats:{},clears:{}};
const q1=QUESTS.find(x=>x.id==='q1');

test('every live hunting ground has one or two pools clear of the pillars, vents, boulder lane, gathering spots and starts', () => {
  for(const q of QUESTS){const sp=mudSpots(q);
    if(!Number.isFinite(q.arena)||q.id==='practice'){assert.deepEqual(sp,[],q.id);continue;}
    assert.ok(sp.length>=1&&sp.length<=2,q.id);
    const b=boulderSpot(q);
    for(const o of sp){
      assert.ok(Math.abs(Math.hypot(o.x,o.z)-MUD.ring)<.01,q.id);
      assert.ok(Math.hypot(o.x,o.z+30)>=10&&Math.hypot(o.x,o.z-12)>=7,`${q.id} clear of the starts`);
      for(const pl of pillarSpots(q))assert.ok(Math.hypot(o.x-pl.x,o.z-pl.z)>MUD.r+PILLAR.rad+5,`${q.id} pillar`);
      for(const v of ventSpots(q))assert.ok(Math.hypot(o.x-v.x,o.z-v.z)>MUD.r+5,`${q.id} vent`);
      for(const g of gatherSpots(q))assert.ok(Math.hypot(o.x-g.x,o.z-g.z)>MUD.r+3,`${q.id} gather`);
      if(b)assert.ok(Math.abs((o.x-b.x)*b.dz-(o.z-b.z)*b.dx)>MUD.r+3,`${q.id} boulder lane`);
      assert.ok(MUD.ring+MUD.r<q.arena,`${q.id} inside`);
    }}
  assert.deepEqual(mudSpots(q1),mudSpots({...q1}));
});

test('a hunter wades slower in mud', () => {
  const s=new Sim(q1,save,3),p=s.p,o=mudSpots(q1)[0];s.m.x=40;s.m.z=0;
  const walk=(x,z)=>{p.x=x;p.z=z;p.state='idle';p.yaw=0;const z0=p.z;s.step({[p.id]:{moveZ:127,aimYaw:0}});return p.z-z0;};
  for(let i=0;i<200;i++)s.step({});
  const dry=walk(0,0),wet=walk(o.x,o.z);
  assert.ok(Math.abs(wet/dry-MUD.hunt)<.02,`${wet} vs ${dry}`);
  assert.equal(mudUnder(mudSpots(q1),o.x,o.z),0);
});

test('a charging monster sinks in a ready pool and is stuck; the pool then settles; walking in only slows it', () => {
  const s=new Sim(q1,save,3),m=s.m,o=mudSpots(q1)[0];
  for(let i=0;i<10;i++)s.step({});s.drainEvents();
  m.state='atk';m.t=0;m.x=o.x;m.z=o.z;s.mp={x:o.x-.4,z:o.z};s.updMud(1/60);
  const ev=s.drainEvents().map(e=>e.type==='toast'?e.key:e.type);
  assert.equal(m.state,'flinch');assert.equal(m.dur,MUD.stick);assert.ok(ev.includes('mudStuck')&&ev.includes('mud_stuck'),ev.join());
  assert.ok(s.ms[0]>s.clock);assert.ok(s.snapshot().ms);
  m.state='atk';s.mp={x:o.x-.4,z:o.z};s.updMud(1/60);assert.equal(m.state,'atk','settling pool does not catch it again');
  m.state='chase';s.mp={x:o.x-.05,z:o.z};s.updMud(1/60);assert.equal(m.state,'chase');assert.equal(m.mud,1);
  m.x=0;m.z=0;s.updMud(1/60);assert.equal(m.mud,undefined);
  const s2=new Sim(q1,save,3);s2.m.air=1;s2.m.state='atk';s2.m.x=o.x;s2.m.z=o.z;s2.mp={x:o.x-.5,z:o.z};s2.updMud(1/60);assert.equal(s2.m.state,'atk','airborne flies over');
});

test('in a real hunt the boar charges the hunter through the pool and gets stuck', () => {
  const s=new Sim(q1,save,3),p=s.p,m=s.m,o=mudSpots(q1)[0],d=Math.hypot(o.x,o.z);
  const hx=o.x+o.x/d*7,hz=o.z+o.z/d*7;p.x=hx;p.z=hz;p.hp=p.maxHp=1e7;m.x=o.x/d*12;m.z=o.z/d*12;
  let stuck=0;for(let i=0;i<60*30&&!stuck;i++){s.step({});p.x=hx;p.z=hz;p.hp=p.maxHp;for(const e of s.drainEvents())if(e.type==='mudStuck')stuck++;}
  assert.ok(stuck>0);
});

test('the toasts exist in all three languages', () => {
  const src=fs.readFileSync(new URL('../js/i18n.js',import.meta.url),'utf8');
  for(const lang of ['ko','en','zh-TW'])assert.match(src,new RegExp(`D(?:\\.${lang}|\\['${lang}'\\]), \\{ mud_stuck: '[^']+', mud_hint: '[^']+'`));
});

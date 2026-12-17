// Rolling boulder (2026-12-18): lean on the edge boulder and it rolls through the middle,
// toppling the monster in its path. Solo hunts only; none in practice or on old records.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const {QUESTS}=await import('../js/data.js');
const {Sim}=await import('../js/sim.js');
const {BOULDER,boulderSpot,boulderNear}=await import('../js/boulder.js');
const q=QUESTS.find(x=>x.id==='q9');
const save={v:1,weapon:'gs',w:{gs:3,db:3,bow:3,kt:3},armor:3,shards:0,mats:{},clears:{}};
const run=(s,n)=>{for(let i=0;i<n;i++)s.step({});};
// Put the hunter behind the boulder, the monster down its lane, and hold everything still.
const mk=(monAt=20)=>{const s=new Sim(q,save,7),sp=boulderSpot(q),p=s.p,m=s.m;
  p.x=sp.x-sp.dx*3;p.z=sp.z-sp.dz*3;p.hp=p.maxHp=1e6;p.st=100;p.state='idle';
  m.x=sp.x+sp.dx*monAt;m.z=sp.z+sp.dz*monAt;m.state='flinch';m.t=0;m.dur=99;m.hold=true;return {s,sp,p,m};};

test('every live hunting ground has one boulder near the edge, away from the start, rolling through the middle', () => {
  assert.ok(Number.isFinite(q.arena));
  for(const x of QUESTS){const sp=boulderSpot(x);if(!Number.isFinite(x.arena)||x.id==='practice'){assert.equal(sp,null);continue;}
    assert.ok(Math.abs(Math.hypot(sp.x,sp.z)-BOULDER.ring)<.01,x.id);assert.ok(Math.hypot(sp.x,sp.z+32)>=15,`${x.id} clear of the start`);
    assert.ok(Math.abs(sp.x+sp.dx*BOULDER.ring)<.01&&Math.abs(sp.z+sp.dz*BOULDER.ring)<.01,`${x.id} lane crosses the middle`);
    assert.ok(BOULDER.ring+BOULDER.r<x.arena,`${x.id} inside the ground`);}
  assert.equal(boulderSpot({id:'practice',arena:50}),null);assert.deepEqual(boulderSpot(q),boulderSpot({...q}));
  const sp=boulderSpot(q);assert.equal(boulderNear(sp,sp.x+sp.dx*2.5,sp.z+sp.dz*2.5),false,'not from in front of it');
});

test('leaning on it rolls it; the monster in the lane takes a knock and goes down; it breaks and comes back', () => {
  const {s,m}=mk();const hp=m.hp;const ev=[];
  run(s,Math.ceil(BOULDER.push*60)+1);assert.equal(s.bd?.s!==undefined,true,'rolling');
  for(let i=0;i<200&&!s.bd?.at;i++){s.step({});for(const e of s.drainEvents())ev.push(e.type==='toast'?e.key:e.type);}
  assert.ok(m.hp<hp&&hp-m.hp<=Math.round(m.maxHp*BOULDER.dmg)+1,`hurt ${hp-m.hp}`);
  assert.ok(ev.includes('bd_roll')&&ev.includes('boulder_end'),ev.join());
  assert.ok(s.bd.at>s.clock,'resting');const snap=s.snapshot();assert.ok(snap.bd);
  s.clock=s.bd.at+.1;run(s,1);assert.equal(s.bd,undefined,'back');
});

test('the monster off the lane is untouched; co-op and moving away do not push; the toasts exist in all three languages', () => {
  const a=mk();a.m.x+=a.sp.dz*12;a.m.z-=a.sp.dx*12;const hp=a.m.hp;run(a.s,Math.ceil(BOULDER.push*60)+1);run(a.s,200);assert.equal(a.m.hp,hp);
  const b=mk();b.s.network={role:'owner',localId:b.p.id};b.s.updPush?.(b.p,1);assert.equal(b.s.bd,undefined);
  const c=mk();run(c.s,20);c.p.x+=20;run(c.s,30);assert.equal(c.s.bd,undefined,'leaving resets the lean');
  const src=fs.readFileSync(new URL('../js/i18n.js',import.meta.url),'utf8');
  for(const lang of ['ko','en','zh-TW'])assert.match(src,new RegExp(`D(?:\\.${lang}|\\['${lang}'\\]), \\{ bd_roll: '[^']+', bd_hit: '[^']+', bd_hint: '[^']+'`));
});

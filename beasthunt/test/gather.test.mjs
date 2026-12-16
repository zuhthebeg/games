// Arena gathering spots (2026-12-16): three per hunting ground, picked by standing on one.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const QUESTS_MOD=await import('../js/data.js'),{QUESTS,HUNT_ARENA}=QUESTS_MOD;
const {Sim,R_ARENA}=await import('../js/sim.js');
const G=await import('../js/gather.js');
const {PILLAR,pillarSpots}=await import('../js/pillars.js');
const I=await import('../js/i18n.js');
const base={v:1,weapon:'gs',w:{gs:3,db:3,bow:3},armor:3,shards:0,mats:{},clears:{}};
const Q=(id)=>QUESTS.find((q)=>q.id===id);
const standOn=(s,i,frames)=>{const sp=G.gatherSpots(s.q)[i];for(let k=0;k<frames;k++){s.p.x=sp.x;s.p.z=sp.z;s.m.x=40;s.m.z=40;s.m.think=99;s.step({});}};
const spotOf=(q,k)=>G.gatherSpots(q).findIndex(s=>s.k===k);

test('every quest gets one herb, one dew flower and one ore, in the arena and clear of the pillars',()=>{
 for(const q of QUESTS){const sp=G.gatherSpots(q);assert.equal(sp.length,3,q.id);assert.deepEqual(sp.map(s=>s.k).sort(),['dew','herb','ore'],q.id);
  assert.deepEqual(G.gatherSpots({id:q.id}),sp,'same placement on every peer');
  for(const s of sp){assert.ok(Math.hypot(s.x,s.z)<HUNT_ARENA-5,q.id);for(const [x,z] of [[0,-30],[0,-34],[0,12]])assert.ok(Math.hypot(s.x-x,s.z-z)>G.GATHER.rad+5,q.id+' clear of the start, respawn and monster spots');for(const p of pillarSpots(q))assert.ok(Math.hypot(s.x-p.x,s.z-p.z)>PILLAR.rad+G.GATHER.rad+3,q.id);}}
 assert.deepEqual(G.gatherSpots({id:'practice'}),[]);
 for(let i=0;i<3;i++){const lang=I.nextLang();for(const k of ['gat_herb','gat_dew','gat_ore','gat_hint'])assert.notEqual(I.t(k),k,lang+':'+k);}
});
test('standing on a herb heals once, then the spot regrows after its wait',()=>{
 const s=new Sim(Q('q9'),base,5),i=spotOf(s.q,'herb');s.p.hp=40;
 standOn(s,i,Math.ceil(G.GATHER.need*60)-3);assert.equal(s.p.hp,40,'not yet');assert.ok(s.p.gp.t>0);
 standOn(s,i,120);assert.equal(Math.round(s.p.hp),40+G.GATHER.heal);assert.ok(G.gatherWait(s.p,i,s.clock)>G.GATHER.back-3);
 const events=[];standOn(s,i,60);assert.equal(Math.round(s.p.hp),40+G.GATHER.heal,'a picked spot gives nothing');
 s.clock+=G.GATHER.back;s.p.hp=40;standOn(s,i,80);assert.ok(s.p.hp>40,'grown back');
});
test('a dew flower fills stamina and speeds its refill for a while; ore cuts damage taken',()=>{
 const s=new Sim(Q('q9'),base,5);s.p.st=10;standOn(s,spotOf(s.q,'dew'),70);assert.ok(s.p.st>=99);assert.ok(s.p.dew>s.clock);
 s.p.st=0;s.p.stDelay=0;const a=s.p.st;s.step({});s.p.x=0;s.p.z=-30;const fast=s.p.st-a;
 const t=new Sim(Q('q9'),base,5);t.p.st=0;t.p.stDelay=0;t.step({});assert.ok(Math.abs(fast/t.p.st-G.GATHER.dewRegen)<.05,`${fast} ${t.p.st}`);
 s.clock=s.p.dew+1;s.step({});assert.equal('dew' in s.p,false,'wears off');
 const hit=(ore)=>{const u=new Sim(Q('q9'),base,5);if(ore)standOn(u,spotOf(u.q,'ore'),70);u.p.inv=0;u.p.state='idle';const hp=u.p.hp;u.hurt(40,0,5,false);return hp-u.p.hp;};
 const plain=hit(false),cut=hit(true);assert.ok(cut<plain);assert.ok(Math.abs(cut/plain-G.GATHER.oreCut)<.1,`${plain} ${cut}`);
});
test('walking through or attacking on a spot does not pick it, and a hunt that never stops on one is unchanged',()=>{
 const s=new Sim(Q('q9'),base,5),i=spotOf(s.q,'herb'),sp=G.gatherSpots(s.q)[i];s.p.hp=40;
 for(let k=0;k<120;k++){s.p.x=sp.x;s.p.z=sp.z;s.m.x=40;s.m.z=40;s.m.think=99;s.step({p1:{light:k%20===0}});}
 assert.equal(s.p.gat,undefined);
 const a=new Sim(Q('q1'),base,4242),b=new Sim(Q('q1'),base,4242);for(let k=0;k<200;k++){const input={p1:{moveZ:k<100?127:0,light:k%40===0}};a.step(input);b.step(input);}
 assert.equal('gat' in a.p,false);assert.equal('gp' in a.p,false);assert.deepEqual(a.snapshot(),b.snapshot());
});
test('rules are pure and the hunt draws the spots',()=>{
 assert.doesNotMatch(fs.readFileSync(new URL('../js/gather.js',import.meta.url),'utf8'),/\b(?:THREE|window|document|performance)\b|Math\.random|\bimport\b/);
 const game=fs.readFileSync(new URL('../js/game.js',import.meta.url),'utf8');assert.match(game,/new GatherView\(sc, gatherSpots\(this\.q\)/);assert.match(game,/this\.gather\?\.update\(this\.p, this\.sim\.clock, dt\)/);
});
test('live hunting grounds are wider than the frozen fixtures, and the wall follows the quest',()=>{
 const live=new Sim(Q('q9'),base,1),old=new Sim({id:'q9',mon:'bramble',hr:1},base,1);assert.equal(live.R,HUNT_ARENA);assert.equal(old.R,R_ARENA);assert.ok(HUNT_ARENA>R_ARENA);
 for(const s of [live,old]){s.p.x=0;s.p.z=-(s.R+20);s.step({});assert.ok(Math.abs(Math.hypot(s.p.x,s.p.z)-s.R)<1e-6);}
 const {ELITE_QUESTS}=QUESTS_MOD;assert.ok(ELITE_QUESTS.every(q=>q.arena===HUNT_ARENA));
 const r=new Sim(Q('q9'),base,1);r.restore(live.snapshot());assert.equal(r.R,HUNT_ARENA);
 assert.match(fs.readFileSync(new URL('../js/game.js',import.meta.url),'utf8'),/buildArena\(d\.biome, this\.sim\.R\)/);
});

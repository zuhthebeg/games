// Glow moth swarms (2026-12-20, map round): three drifting swarms round the middle of every live
// hunting ground; run or roll through one to catch it (heal, quicker feet, faster stamina).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const {QUESTS}=await import('../js/data.js');
const {Sim}=await import('../js/sim.js');
const {SWARM,SWARM_KINDS,swarmCentres,swarmPos,swarmAt}=await import('../js/swarm.js');
const I=await import('../js/i18n.js');
const q=QUESTS.find(x=>x.id==='q1');
const save={v:1,weapon:'db',w:{gs:3,db:3,bow:3,kt:3},armor:3,shards:0,mats:{},clears:{}};
const mk=()=>{const s=new Sim(q,save,7);Object.assign(s.p,{state:'idle',inv:0});s.drainEvents();return s;};
const evs=(s)=>s.drainEvents().map(e=>e.type==='toast'?e.key:e.type);
const onto=(s,i)=>{const c=swarmCentres(q)[i],at=swarmPos(c,s.clock);Object.assign(s.p,{x:at.x,z:at.z});return c;};

test('three swarms, one of each kind, in every live hunting ground; none in practice or old records', () => {
  for(const x of QUESTS){const cs=swarmCentres(x);assert.equal(cs.length,3,x.id);assert.deepEqual(cs.map(c=>c.k).sort(),[...SWARM_KINDS].sort());}
  assert.deepEqual(swarmCentres({id:'practice',arena:50}),[]);assert.deepEqual(swarmCentres({id:'q1'}),[]);
});

test('they drift round the middle and never near where hunters walk in', () => {
  for(const x of QUESTS)for(const c of swarmCentres(x))for(let t=0;t<600;t+=.5){const p=swarmPos(c,t);
    const r=Math.hypot(p.x,p.z);assert.ok(r>SWARM.ring-SWARM.wander*1.42&&r<SWARM.ring+SWARM.wander*1.42);
    for(const z of [-34,-30,-26,-22])assert.ok(Math.hypot(p.x,p.z-z)>SWARM.rad+3,`${x.id} ${t} near ${z}`);}
});

test('catching each kind: heal over a moment, quicker feet, faster stamina; gone until it comes back', () => {
  const cs=swarmCentres(q);
  for(const [i,c] of cs.entries()){
    const s=mk(),p=s.p;onto(s,i);const heal=p.healLeft;s.step({});
    assert.ok(evs(s).includes('sw_'+c.k),c.k);assert.ok(p.sw[i]>s.clock);assert.equal(swarmAt(cs,p.sw,p.x,p.z,s.clock),-1,'gone');
    if(c.k==='heal')assert.equal(p.healLeft-heal,SWARM.heal);
    if(c.k==='swift'){assert.ok(p.swT>s.clock);const a=mk();Object.assign(a.p,{x:0,z:-30});Object.assign(p,{x:0,z:-30,yaw:0});for(let k=0;k<30;k++){a.step({p1:{moveZ:127}});s.step({p1:{moveZ:127}});}
      const da=Math.hypot(a.p.x,a.p.z+30),ds=Math.hypot(p.x,p.z+30);assert.ok(ds>da*1.1,`${ds} vs ${da}`);}
    if(c.k==='vigor')assert.ok(p.vgT>s.clock);
    s.clock=p.sw[i]+.01;onto(s,i);s.step({});assert.ok(evs(s).includes('sw_'+c.k),'back after it regrows');
  }
});

test('no swarms in practice; words in every language; view and minimap wired', () => {
  const s=new Sim({...q,id:'practice'},save,7);assert.deepEqual(swarmCentres(s.q),[]);
  for(let i=0;i<3;i++){I.nextLang();for(const k of ['sw_hint','sw_heal','sw_swift','sw_vigor'])assert.notEqual(I.t(k),k,k);}
  const game=fs.readFileSync(new URL('../js/game.js',import.meta.url),'utf8');assert.match(game,/new SwarmView\(/);assert.match(game,/swarms: this\.swarms/);
});

// Sprint dive (2026-12-18): dodge after sprinting for a moment and the hunter throws themself
// forward. It goes farther than a roll and stays invulnerable longer, costs more stamina, and
// ends lying flat before getting up.
import test from 'node:test';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const {QUESTS}=await import('../js/data.js');
const {Sim}=await import('../js/sim.js');
const {DIVE,diveSpeed,diveView}=await import('../js/dive.js');
const save={v:1,weapon:'gs',w:{gs:3,db:3,bow:3,kt:3},armor:3,shards:0,mats:{},clears:{}};
const q1=QUESTS.find(x=>x.id==='q1');
const run=(s,inp,n)=>{for(let i=0;i<n;i++)s.step({[s.p.id]:inp});};
// Settle the opening, park the monster far away, then sprint (or walk) for `ticks` and dodge.
function dodgeAfter(sprintTicks,weapon='gs'){
  const s=new Sim(q1,{...save,weapon},4),p=s.p;run(s,{},200);
  s.m.x=s.m.z=60;s.m.state='idle';p.x=-10;p.z=-20;p.yaw=0;p.state='idle';p.st=100;p.inv=0;
  const mv={moveZ:127,aimYaw:0,sprint:sprintTicks>0};run(s,mv,Math.max(1,sprintTicks));
  s.m.x=s.m.z=60;const z0=p.z,st0=p.st;s.step({[p.id]:{...mv,dodge:true}});
  return {s,p,z0,st0};
}
// User 2026-12-21: "구르기할때 가끔 넘어지는것같은 모션이 섞여나오는데 패치해주고" — the sprint dive
// ended lying flat (the knockdown clip), which read as falling over. A sprint dodge is now a plain roll.
test('dodging after a sprint is a plain roll now, no dive', () => {
  for(const t of [0,Math.floor(DIVE.need*60)-3,Math.ceil(DIVE.need*60)+2,40]){const r=dodgeAfter(t);assert.equal(r.p.state,'roll');assert.equal(r.p.dv,undefined,`sprint ticks ${t}`);
    run(r.s,{},45);assert.notEqual(r.p.state,'roll','back on its feet like a roll');}
  const a=dodgeAfter(40),b=dodgeAfter(0);assert.ok(Math.abs((a.st0-a.p.st)-(b.st0-b.p.st))<1,'same stamina as a roll');
});
test('a roll is never shown lying down, even when it runs long', () => {
  for(const t of [.3,.6,.8,1.0]){const roll={state:'roll',t};assert.equal(diveView(roll),roll,`t ${t}`);}
  assert.equal(diveSpeed(0),DIVE.speed);
  const src=fs.readFileSync(new URL('../js/game.js',import.meta.url),'utf8');assert.ok(!src.includes('this.diveHint();'),'no dive hint any more');
});

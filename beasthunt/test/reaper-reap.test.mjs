// Crystal Reaper signature pattern (2026-12-17): both scythes slam and crystal spike lines run
// out in a fan. Three lines, five when enraged, one once the scythes (arms) are broken.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const {QUESTS,MONSTERS}=await import('../js/data.js');
const {Sim,MA,REAP}=await import('../js/sim.js');
const save={v:1,weapon:'gs',w:{gs:3,db:3,bow:3},armor:3,shards:0,mats:{},clears:{}};
const q12=QUESTS.find(q=>q.id==='q12');
function reap(setup){
  const s=new Sim(q12,save,11),m=s.m,p=s.p;m.x=0;m.z=0;m.yaw=0;m.state='chase';p.hp=p.maxHp=1e6;p.x=0;p.z=12;setup?.(s);
  s.startMonAtk('reap');const W=MA.reap.w*(m.enr?.85:1);
  for(let i=0;i<Math.ceil(W*60)+2;i++)s.step({});
  return s;
}
const spikes=(s)=>(s.m.zones||[]).filter(z=>z.k==='spike');

test('the Crystal Reaper uses its reap, a named pattern in all three languages', () => {
  assert.ok(MONSTERS.reaper.atks.reap > 0); assert.ok(MA.reap);
  const src=fs.readFileSync(new URL('../js/i18n.js',import.meta.url),'utf8');
  for (const lang of ['ko','en','zh-TW']) assert.match(src, new RegExp(`D(?:\\.${lang}|\\['${lang}'\\]), \\{ a_reap: '[^']+'`));
});

test('three spike lines in a fan; a hunter on the middle line is hit, one between lines is not', () => {
  const s=reap();assert.equal(spikes(s).length,REAP.lines*REAP.spikes);
  const hp0=s.p.hp;for(let i=0;i<90;i++)s.step({});assert.ok(s.p.hp<hp0,'middle line hits');
  const b=reap(s=>{const a=REAP.spread/2;s.p.x=Math.sin(a)*12;s.p.z=Math.cos(a)*12;s.p.yaw=0;});
  const h=b.p.hp;for(let i=0;i<20;i++){b.p.x=Math.sin(REAP.spread/2)*12;b.p.z=Math.cos(REAP.spread/2)*12+b.m.z*0;b.step({});}
  assert.equal(b.p.hp,h,'safe between two lines');
});

test('enraged it sends five lines; with broken scythes only one', () => {
  assert.equal(spikes(reap(s=>{s.m.enr=true;s.m.enrT=40;})).length,REAP.lines2*REAP.spikes);
  assert.equal(spikes(reap(s=>{s.m.broke.arms=true;})).length,REAP.spikes);
});

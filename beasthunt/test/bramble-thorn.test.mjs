// Bramble signature pattern (2026-12-17): a thorn charge that sheds thorns along its track; they
// burst a moment later. More thorns when enraged, fewer once its tusks (head) are broken.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const {QUESTS,MONSTERS}=await import('../js/data.js');
const {Sim,MA,THORN}=await import('../js/sim.js');
const save={v:1,weapon:'gs',w:{gs:3,db:3,bow:3},armor:3,shards:0,mats:{},clears:{}};
const q9=QUESTS.find(q=>q.id==='q9');
function thorn(setup,px=30,pz=-30){
  const s=new Sim(q9,save,7),m=s.m,p=s.p;m.x=-12;m.z=12;m.yaw=Math.atan2(px-m.x,pz-m.z);m.state='chase';p.hp=p.maxHp=1e6;p.x=px;p.z=pz;setup?.(s);
  s.startMonAtk('thorn');const W=MA.thorn.w*(m.enr?.85:1);
  for(let i=0;i<Math.ceil((W+MA.thorn.a)*60);i++)s.step({});
  return s;
}
const spikes=(s)=>(s.m.zones||[]).filter(z=>z.k==='spike');

test('the bramble boar has its own thorn charge, named in all three languages; Maw does not', () => {
  assert.ok(MONSTERS.bramble.atks.thorn > 0); assert.ok(MA.thorn); assert.equal(MONSTERS.boar.atks.thorn, undefined);
  const src=fs.readFileSync(new URL('../js/i18n.js',import.meta.url),'utf8');
  for (const lang of ['ko','en','zh-TW']) assert.match(src, new RegExp(`D(?:\\.${lang}|\\['${lang}'\\]), \\{ a_thorn: '[^']+'`));
});

test('it runs and leaves a line of thorns that burst on a hunter who follows its track', () => {
  const s=thorn(),n=spikes(s).length;assert.ok(n>=5,`thorns ${n}`);
  // Again, but a hunter steps onto the first thorn as soon as it is dropped.
  const t=new Sim(q9,save,7),m=t.m,p=t.p;m.x=-12;m.z=12;m.yaw=Math.atan2(42,-42);m.state='chase';p.hp=p.maxHp=1e6;p.x=30;p.z=-30;
  t.startMonAtk('thorn');let z=null;for(let i=0;i<200&&!z;i++){t.step({});z=spikes(t)[0];}
  assert.ok(z,'a thorn is dropped');const hp0=p.hp;
  for(let i=0;i<60;i++){p.x=z.x;p.z=z.z;t.step({});}
  assert.ok(p.hp<hp0,'thorn bursts under the hunter');
});

test('more thorns enraged, fewer with broken tusks', () => {
  const base=spikes(thorn()).length,enr=spikes(thorn(s=>{s.m.enr=true;s.m.enrT=40;})).length,head=spikes(thorn(s=>{s.m.broke.head=true;})).length;
  assert.ok(enr>base,`${enr} > ${base}`);assert.ok(head<base,`${head} < ${base}`);
  assert.ok(THORN.gap2<THORN.gap&&THORN.gapHead>THORN.gap);
});

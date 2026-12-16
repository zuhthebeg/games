// Sand-tail Scorpion (q27, 2026-12-16): the dunes' gatekeeper before the Dune Wyrm.
import test from 'node:test';import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
const {MONSTERS,QUESTS,PREFIX,lootTable,questOpen,QUEST_REC,rollLoot,monsterElems}=await import('../js/data.js');
const {Sim,MA,STING,WHIRL}=await import('../js/sim.js');
const {MONSTER_SUPPORTS}=await import('../js/monster-supports.js');
const I=await import('../js/i18n.js');
const TR=await import('../js/trophy.js');
const save={v:1,weapon:'gs',w:{gs:3,db:3,bow:3},armor:3,shards:0,mats:{},clears:{}};
const Q=(id)=>QUESTS.find((q)=>q.id===id);
function arena(seed=7){const s=new Sim(Q('q27'),save,seed),m=s.m,p=s.p;m.x=0;m.z=0;m.yaw=0;p.x=0;p.z=6;p.hp=p.maxHp=1e6;return s;}
const run=(s,n=600,each=()=>{})=>{for(let i=0;i<n&&(s.m.state==='atk'||(s.m.zones||[]).length);i++){each(s);s.step({});}};

test('the scorpion opens chapter 4: after the warlord, before the dune wyrm',()=>{
 const ids=QUESTS.map((q)=>q.id),q=Q('q27');assert.equal(ids.indexOf('q27'),ids.indexOf('q7')+1);assert.equal(ids.indexOf('q15'),ids.indexOf('q27')+1);
 assert.equal(q.mon,'scorp');assert.equal(q.ch,4);assert.equal(q.arena,50);
 assert.equal(questOpen(q,{q7:{n:1}}),true);assert.equal(questOpen(Q('q15'),{q7:{n:1}}),false);assert.equal(questOpen(Q('q15'),{q7:{n:1},q27:{n:1}}),true);
 assert.equal(questOpen(Q('q15'),{q15:{n:1}}),true,'a save that already beat the wyrm keeps it');
 assert.ok(q.shards>Q('q7').shards&&q.shards<Q('q15').shards);assert.equal(QUEST_REC.q27,7);assert.equal(PREFIX.scorp,'s');
 const d=MONSTERS.scorp;assert.equal(d.actor,'DuneScorpion');assert.equal(d.biome,'dune');assert.ok(MONSTER_SUPPORTS.DuneScorpion.length>4);
 for(const k of [...Object.keys(d.atks),...Object.keys(d.atks2)])assert.ok(MA[k],k);
 assert.deepEqual(monsterElems('scorp'),{weak:['ice','thunder'],resist:['poison']});
 for(const k of lootTable(q).map((r)=>r.k))assert.match(k,/^s_/);
 const all=rollLoot(q,{head:true,arms:true,tail:true},()=>.1);for(const k of ['s_horn','s_blade','s_tail'])assert.ok(all[k],k);
});
test('the sting stabs far ahead in a narrow strip and leaves venom, unless the barb is broken',()=>{
 for(const [x,z,hit] of [[0,STING.reach-.6,true],[2.4,4,false],[0,-3,false]]){const s=arena();s.p.x=x;s.p.z=z;s.startMonAtk('sting');const hp=s.p.hp;
  run(s,200,(s)=>{s.m.yaw=0;s.p.x=x;s.p.z=z;});assert.equal(s.p.hp<hp,hit,`${x},${z}`);}
 const s=arena();s.p.x=8;s.p.z=0;s.startMonAtk('sting');let pool=false;for(let i=0;i<120;i++){s.m.yaw=0;s.step({});if((s.m.zones||[]).some((z)=>z.k==='pool'))pool=true;}assert.ok(pool,'venom puddle');
 const b=arena();b.p.x=8;b.p.z=0;b.m.broke.tail=true;b.startMonAtk('sting');let bp=false;for(let i=0;i<120;i++){b.m.yaw=0;b.step({});if((b.m.zones||[]).some((z)=>z.k==='pool'))bp=true;}assert.equal(bp,false);
 assert.equal(b.stingReach(),STING.broken);b.m.broke.tail=false;b.m.phase=2;assert.equal(b.stingReach(),STING.reach2);
});
test('the whirlpool drags a still hunter in and bursts on them; walking out escapes it',()=>{
 const s=arena(3);s.p.x=0;s.p.z=12;s.startMonAtk('whirl');let zone=null,dragged=0;const hp=s.p.hp;
 for(let i=0;i<400&&(s.m.state==='atk'||(s.m.zones||[]).length);i++){s.step({});const z=(s.m.zones||[]).find((z)=>z.k==='whirl');if(z&&!zone){zone=z;s.p.x=z.x+4;s.p.z=z.z;}
  if(zone&&z&&z.t<z.d)dragged=Math.max(dragged,4-Math.hypot(s.p.x-zone.x,s.p.z-zone.z));}
 assert.ok(zone,'a whirlpool opens on the hunter');assert.ok(dragged>2,'pulled toward the middle: '+dragged);assert.ok(s.p.hp<hp,'the middle bursts');
 // Walking straight out (5.4 m/s against 3.2 m/s) keeps the hunter clear of the burst.
 const e=arena(3);e.p.x=0;e.p.z=12;e.startMonAtk('whirl');let ez=null;const ehp=e.p.hp;
 for(let i=0;i<400&&(e.m.state==='atk'||(e.m.zones||[]).length);i++){const z=(e.m.zones||[]).find((z)=>z.k==='whirl');if(z&&!ez){ez=z;e.p.x=z.x+3;e.p.z=z.z;}e.step(ez?{[e.p.id]:{moveX:-127,moveZ:0,aimYaw:0}}:{});}
 assert.ok(ez);assert.equal(e.p.hp,ehp);
});
test('below half health the scorpion opens two whirlpools at once',()=>{
 const s=arena(5);s.m.phase=2;s.p.z=12;s.startMonAtk('whirl');let n=0;for(let i=0;i<200;i++){s.step({});n=Math.max(n,(s.m.zones||[]).filter((z)=>z.k==='whirl').length);}
 assert.equal(n,2);assert.ok(WHIRL.pull<5,'slower than walking');
});
test('scorpion names, story, attacks, parts and trophy exist in all three languages',()=>{
 for(let i=0;i<3;i++){const lang=I.nextLang();for(const k of ['mon_scorp','m_s','qs_q27','a_sting','a_whirl','a_bite_pincer','a_stomp_claws','a_sweep_tail','part_tail_scorp','brk_tail_scorp','n_s_tail','n_s_gem','tro_stinger'])assert.notEqual(I.t(k),k,lang+':'+k);}
});
test('the sting trophy is made from the scorpion and only after beating it',()=>{
 const s={shards:5000,mats:{s_tail:1,s_hide:2},clears:{}};assert.equal(TR.makeTrophy(s,'stinger'),false);
 s.clears.q27={n:1};assert.equal(TR.makeTrophy(s,'stinger'),true);assert.equal(s.shards,2600);assert.equal(TR.wornTrophy(s),'stinger');
});
test('DuneScorpion GLB: clips for its attacks, grounded, fangs/pincers/sting snap off',async()=>{
 const d=MONSTERS.scorp,h=d.dims.h*2*d.scale,a=buildMonsterActor('scorp',h);await a.ready;assert.equal(a.status,'ready',a.error);
 const w=a.motion;for(const clip of ['idle','walk','run','swipe','smash','spin','rush','sting','whirl','roar','flinch','topple','dead'])assert.ok(w.actions[clip],clip);
 assert.ok(w.ground()>-.05);const b=new T.Box3().setFromObject(a.root);assert.ok(Math.abs(b.max.y-b.min.y-h)<h*.2);
 for(const part of ['head','arms','tail'])assert.ok(w.breaks.has(part),part);
});

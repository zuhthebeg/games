// Mossback Stag (q23, 2026-12-16) and the hunt trophies that came with it.
import test from 'node:test';import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
const {MONSTERS,QUESTS,PREFIX,lootTable,questOpen,QUEST_REC,rollLoot}=await import('../js/data.js');
const {Sim,MA,ROOTS,BLOOM}=await import('../js/sim.js');
const {MONSTER_SUPPORTS}=await import('../js/monster-supports.js');
const I=await import('../js/i18n.js');
const TR=await import('../js/trophy.js');
const save={v:1,weapon:'gs',w:{gs:3,db:3,bow:3},armor:3,shards:0,mats:{},clears:{}};
const Q=(id)=>QUESTS.find((q)=>q.id===id);
function arena(seed=7){const s=new Sim(Q('q23'),save,seed),m=s.m,p=s.p;m.x=0;m.z=0;m.yaw=0;p.x=0;p.z=9;p.hp=p.maxHp=1e6;return s;}

test('the stag waits after the weaver in chapter 1 and opens once the weaver falls',()=>{
 const ids=QUESTS.map((q)=>q.id),q=Q('q23');assert.equal(ids.indexOf('q23'),ids.indexOf('q13')+1);assert.equal(ids.indexOf('q10'),ids.indexOf('q23')+1);
 assert.equal(q.mon,'stag');assert.equal(q.ch,1);assert.equal(questOpen(q,{q9:{n:1}}),false);assert.equal(questOpen(q,{q9:{n:1},q13:{n:1}}),true);
 assert.ok(q.shards>Q('q13').shards&&q.shards<Q('q10').shards);assert.equal(QUEST_REC.q23,2);assert.equal(PREFIX.stag,'j');
 const d=MONSTERS.stag;assert.equal(d.actor,'MossStag');assert.ok(MONSTER_SUPPORTS.MossStag.length>4);for(const k of Object.keys(d.atks))assert.ok(MA[k],k);
 for(const k of lootTable(q).map((r)=>r.k))assert.match(k,/^j_/);
 const all=rollLoot(q,{head:true,arms:true,tail:true},()=>.1);for(const k of ['j_horn','j_blade','j_tail'])assert.ok(all[k],k);
});
test('chasing roots walk toward the hunter and bind whoever they catch',()=>{
 const s=arena();s.startMonAtk('roots');let spikes=0,snared=false;
 for(let i=0;i<400&&(s.m.state==='atk'||(s.m.zones||[]).length);i++){s.step({});spikes=Math.max(spikes,(s.m.zones||[]).filter((z)=>z.root).length);if(s.p.snare>0)snared=true;}
 assert.ok(spikes>=3);assert.ok(snared,'the hunter standing still is bound');assert.ok(ROOTS.n>=5);
});
test('the bloom ring hurts on the ring and leaves the middle and the outside safe',()=>{
 for(const [r,hit] of [[1.6,false],[BLOOM.R,true],[13,false]]){const s=arena(3);s.p.z=r;s.p.x=0;s.startMonAtk('bloom');const hp=s.p.hp;
  for(let i=0;i<300&&(s.m.state==='atk'||(s.m.zones||[]).length);i++){s.p.x=0;s.p.z=r;s.step({});}assert.equal(s.p.hp<hp,hit,'r='+r);}
});
test('stag names, story and attack labels exist in all three languages',()=>{
 for(let i=0;i<3;i++){const lang=I.nextLang();for(const k of ['mon_stag','m_j','qs_q23','a_roots','a_bloom','a_bite_antler','tro','tro_antlers','n_j_horn'])assert.notEqual(I.t(k),k,lang+':'+k);}
});
test('MossStag GLB: clips for its attacks, grounded, antlers/bark/tuft snap off once',async()=>{
 const d=MONSTERS.stag,h=d.dims.h*2*d.scale,a=buildMonsterActor('stag',h);await a.ready;assert.equal(a.status,'ready',a.error);
 const w=a.motion;for(const clip of ['idle','walk','run','swipe','smash','rush','leap','roots','bloom','roar','flinch','topple','dead'])assert.ok(w.actions[clip],clip);
 assert.ok(w.ground()>-.05);const b=new T.Box3().setFromObject(a.root);assert.ok(Math.abs(b.max.y-b.min.y-h)<h*.2);
 for(const part of ['head','arms','tail'])assert.ok(w.breaks.has(part),part);
});
test('trophies: made once from a beaten monster, worn, taken off, and sent as a bare id',()=>{
 const s={shards:1000,mats:{j_horn:3,j_hide:2},clears:{}};assert.equal(TR.makeTrophy(s,'antlers'),false,'needs a win first');
 s.clears.q23={n:1};const before=JSON.stringify(s);assert.equal(TR.makeTrophy(s,'tusks'),false);assert.equal(JSON.stringify(s),before);
 assert.equal(TR.makeTrophy(s,'antlers'),true);assert.equal(s.shards,700);assert.deepEqual(s.mats,{j_horn:1,j_hide:0});assert.equal(TR.wornTrophy(s),'antlers');
 assert.equal(TR.makeTrophy(s,'antlers'),false,'only once');assert.equal(TR.wearTrophy(s,''),true);assert.equal(TR.wornTrophy(s),'');
 assert.equal(TR.wearTrophy(s,'crown'),false);assert.equal(TR.wearTrophy(s,'antlers'),true);
 assert.equal(TR.profileTrophy({tro:{on:'antlers'}}),'antlers');assert.equal(TR.profileTrophy({tro:{on:'<x>'}}),'');assert.equal(TR.profileTrophy({}),'');
 for(const tr of TR.TROPHIES){assert.ok(Q(tr.q),tr.id);assert.notEqual(I.t('tro_'+tr.id),'tro_'+tr.id);}
});

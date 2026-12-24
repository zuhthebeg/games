// Weapon tree (2026-12-13): element lines, no single part stalls a rank, saves migrate,
// and the element changes damage in the sim (solo and co-op host).
import test from 'node:test';
import assert from 'node:assert/strict';
import {FORGE,ELEMS,ELEM_WEAK,ATK,UPG,QUESTS,MONSTERS,PREFIX,nodesAt,canForgeFrom,migrateForge,elemOfSave,elemMult,weaponLook,lootTable,QUEST_REC,monsterElems,LEGACY_NODES} from '../js/data.js';
import {register} from 'node:module';
import {Sim} from '../js/sim.js';
register('./offline-loader.mjs',import.meta.url);
const {forgeCost}=await import('../js/forge-materials.js');

const KINDS=['gs','db','bow','hm','ln'];
const RARE=/_(horn|tail|blade|claw|gem)$/;

test('no rank waits on a part that a win may not pay',()=>{
 for(let r=2;r<=ATK.length;r++){
  const nodes=nodesAt(r);assert.ok(nodes.length>=2,'rank '+r);
  // Every element line of a rank asks for the same monsters; a rare part only where it always drops.
  for(const n of nodes){assert.deepEqual(n.alts,nodes[0].alts);
   for(const a of n.alts){const q=QUESTS.find(q=>PREFIX[q.mon]===a.p);assert.ok(QUEST_REC[q.id]<r,n.id+' '+a.p);
    for(const k of Object.keys(a.mats)){assert.ok(k.startsWith(a.p+'_'));if(RARE.test(k))assert.ok(lootTable(q).some(x=>x.k===k&&!x.cond),k);}}}
  for(const n of nodes)assert.equal(n.shards,UPG[r-1].shards);
 }
 // The reported stall: missing the ember heart crystal (e_gem) never blocks a rank.
 for(let r=2;r<=ATK.length;r++)assert.ok(nodesAt(r).some(n=>!('e_gem' in n.mats)));
});

test('every material in the tree drops somewhere, and each line keeps its element',()=>{
 const drops=new Set(QUESTS.flatMap(q=>lootTable(q).map(r=>r.k)));
 for(const n of Object.values(FORGE)){
  for(const k of Object.keys(n.mats))assert.ok(drops.has(k),n.id+' needs '+k);
  assert.ok(ELEMS.includes(n.line));assert.ok(n.rank>=1&&n.rank<=ATK.length);
 }
 assert.equal(FORGE.iron1.elem,'none');assert.equal(Object.keys(FORGE).length,48+6*(ATK.length-10));
 // Each element has at least two monsters weak to it; every monster has a weakness.
 for(const e of ELEMS.filter(e=>e!=='raw'))assert.ok(Object.values(ELEM_WEAK).filter(w=>w[e]>1).length>=2,e);
 for(const mon of Object.keys(MONSTERS))assert.ok(monsterElems(mon).weak.length>=1,mon);
});

test('a node forges from any owned weapon one rank lower, in any line',()=>{
 assert.equal(canForgeFrom(['iron1'],'raw2'),true);assert.equal(canForgeFrom(['iron1'],'poison2'),true);
 assert.equal(canForgeFrom(['iron1'],'ice3'),false);
 // Stuck on fire4 (no e_gem for fire6)? fire5 → ice6 / thunder6 / crystal6 all open.
 const own=['iron1','raw2','ice3','fire4','fire5'];
 for(const id of ['raw6','ice6','thunder6','poison6','crystal6','fire6'])assert.equal(canForgeFrom(own,id),true,id);
 assert.equal(canForgeFrom(own,'fire5'),false,'already owned');
});

test('old saves keep their tier on the line it was forged on, and the weapons before it',()=>{
 const sv=migrateForge({w:{gs:6,db:1,bow:4,hm:10,ln:2}},KINDS);
 assert.deepEqual(sv.wo.gs,['iron1','raw2','ice3','fire4','crystal5','crystal6']);assert.equal(sv.we.gs,'crystal6');assert.equal(sv.w.gs,6);
 assert.equal(sv.we.bow,'fire4');assert.equal(sv.we.hm,'crystal10');assert.equal(sv.we.db,'iron1');
 for(const k of KINDS)assert.equal(FORGE[sv.we[k]].rank,sv.w[k]);
 for(let t=1;t<=10;t++)assert.equal(FORGE[LEGACY_NODES[t]].rank,t);
 // A save already on the tree is left as it is; a bad equip falls back to its best weapon.
 const again=migrateForge(structuredClone(sv),KINDS);assert.deepEqual(again,sv);
 const bad=migrateForge({w:{gs:3},wo:{gs:['iron1','raw2','thunder3','nope']},we:{gs:'fire9'}},['gs']);
 assert.deepEqual(bad.wo.gs,['iron1','raw2','thunder3']);assert.equal(bad.we.gs,'thunder3');assert.equal(bad.w.gs,3);
});

test('element factor: weak +30%, resisted -20%, raw +5%, iron unchanged',()=>{
 assert.equal(elemMult('legacy_ember','ice'),1.3);assert.equal(elemMult('legacy_ember','fire'),.8);
 assert.equal(elemMult('legacy_ember','poison'),1);assert.equal(elemMult('wyrm','raw'),1.05);assert.equal(elemMult('wyrm','none'),1);
 assert.equal(elemOfSave({weapon:'gs',w:{gs:4},we:{gs:'fire4'}}),'fire');
 assert.equal(elemOfSave({weapon:'gs',w:{gs:5},we:{gs:'fire4'}}),'none','a rank that does not match the id counts as none');
 assert.equal(elemOfSave({weapon:'gs',w:{gs:1}}),'none');
 assert.deepEqual(weaponLook({w:{gs:4},we:{gs:'fire4'}},'gs'),{tier:4,color:0xff7a3a,elem:'fire'});assert.equal(weaponLook({w:{gs:2},we:{gs:'raw2'}},'gs'),2);
});

function hitOnce(we){
 const q=QUESTS.find(q=>q.id==='q11'),save={weapon:'gs',w:{gs:4,db:1,bow:1,hm:1,ln:1},armor:1,we:{gs:we}};
 const s=new Sim(q,save,7);s.drainEvents?.();s.events=[];
 const hp=s.m.hp;s.hitMonster('body',100,0,0,1);const ev=s.events.find(e=>e.type==='hit');return {dmg:hp-s.m.hp,cls:ev.cls};
}
test('the sim applies the equipped element against the hunted monster',()=>{
 const ice=hitOnce('ice4'),fire=hitOnce('fire4'),raw=hitOnce('raw4'),poison=hitOnce('poison4');
 // Same seed, same roll: only the element differs.
 assert.ok(ice.dmg>poison.dmg&&poison.dmg>fire.dmg,JSON.stringify({ice,fire,poison}));
 assert.ok(Math.abs(ice.dmg/poison.dmg-1.3)<.03);assert.ok(Math.abs(fire.dmg/poison.dmg-.8)<.03);assert.ok(raw.dmg>poison.dmg);
 assert.match(ice.cls,/ el el-ice/);assert.match(fire.cls,/el-res/);assert.equal(poison.cls.includes('el'),false);
});

test('co-op: each hunter on the host keeps their own element',()=>{
 const q=QUESTS.find(q=>q.id==='q11');
 const a={weapon:'gs',w:{gs:4,db:1,bow:1,hm:1,ln:1},armor:1,we:{gs:'ice4'}},b={weapon:'gs',w:{gs:4,db:1,bow:1,hm:1,ln:1},armor:1,we:{gs:'fire4'}};
 const s=new Sim(q,a,3,{role:'world',partySize:2});s.players[0].id='a';s.activeId='a';s.addPlayer('b',b);
 assert.equal(s.players.find(p=>p.id==='a').elem,'ice');assert.equal(s.players.find(p=>p.id==='b').elem,'fire');
});

test('forge words exist in all three languages',async()=>{
 const I=await import('../js/i18n.js');
 for(let i=0;i<3;i++){I.nextLang();for(const k of ['rank_n','f_forge','f_strong','f_raw_all','f_iron','f_need_prev','f_tree_hint','qi_elem','qi_resist','qi_el_good','qi_el_bad','qi_rec_up','r_elem','f_now',...['none',...ELEMS].map(e=>'el_'+e)])assert.notEqual(I.t(k),k,k);
  for(const n of Object.values(FORGE))if(n.src)assert.notEqual(I.t('m_'+n.src),'m_'+n.src,n.src);}
 assert.ok(Object.values(PREFIX).length);
});

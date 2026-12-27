import {migratePets} from '../js/pets.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {register} from 'node:module';
register('./offline-loader.mjs', import.meta.url);
const D = await import('bh/data');
const {QUESTS, ELITE_QUESTS, FORGE, QUEST_REC, ELEMS, UPG, ATK, ARMOR, MONSTERS, plusCost, plusCap, lootTable, questById, armorPlus} = D;
const {coreDrop, forgeDrops, forgeCost, coverCores, payCost, reachedRank, isCore} = await import('../js/forge-materials.js');
const {matSources} = await import('../js/mat-source.js');
const {RESIST, resistCap, resistCost, resistOf, resistCut, cleanResist} = await import('../js/armor-res.js');
const {monElem} = await import('../js/mon-elem.js');
const {SALVAGE, salvagePlan, salvage} = await import('../js/salvage.js');
const {Sim} = await import('../js/sim.js');
const all = [...QUESTS,...ELITE_QUESTS];
const sources = k => matSources(k, all, q=>forgeDrops(q, lootTable), ()=>true, Infinity);
const sum = o => Object.values(o).reduce((a,n)=>a+n,0);
const mk = (gs, more={}) => ({wo:{gs,hm:['iron1']}, mats:{}, shards:1e7, armor:15, ...more});

test('each hunt has a guaranteed affinity drop, with elite upgrades and intact part rewards',()=>{
  for(const q of all) {
    const reward = coreDrop(q);
    assert.ok(reward, q.mon);
    const rank = QUEST_REC[q.base || q.id];
    assert.equal(reward.k.at(-1), q.elite || rank>=15 ? '3' : rank>=6 ? '2' : '1', q.id);
    assert.equal(reward.n,q.elite?3:2);
    assert.deepEqual(forgeDrops(q, lootTable), [reward,...lootTable(q)]);
    assert.equal(reward.k.slice(5,-1),monElem(q.mon));
  }
  for(const el of ELEMS) for(const g of [1,2,3]) assert.ok(sources('core_'+el+g).length,el+g);
});
test('the full thunder picker includes caiman, shrimp and their elite hunts',()=>{
  const rows=sources('core_thunder3');
  for(const id of ['q41','q54','q41e','q54e']) assert.ok(rows.some(r=>r.q.id===id&&!r.cond),id);
  assert.ok(rows.length>4);
  assert.ok(sources('p_blade').every(s=>s.cond==='brk_arms'));
});
test('a new rank asks for its own monster plus the element; a reached rank for crystals and half the Luma',()=>{
  for(const n of Object.values(FORGE)) {
    if(n.rank<2) {assert.equal(forgeCost(mk(['iron1']),'gs',n.id),null);continue;}
    const below=Object.values(FORGE).find(x=>x.rank===n.rank-1).id;
    const first=forgeCost(mk([below]),'gs',n.id), again=forgeCost({...mk([below]),wo:{gs:[below],bow:[n.id]}},'gs',n.id);
    assert.equal(first.first,true);assert.equal(first.shards,UPG[n.rank-1].shards);
    const parts=Object.keys(first.mats).filter(k=>!isCore(k));
    assert.ok(parts.length&&parts.every(k=>k.startsWith(first.alt+'_')),n.id);
    assert.deepEqual(Object.keys(first.mats).filter(isCore).map(k=>k.slice(5,-1)),[n.elem]);
    for(const k of Object.keys(first.mats))assert.ok(sources(k).length,n.id+': '+k);
    assert.equal(again.first,false);assert.ok(Object.keys(again.mats).every(isCore));
    assert.ok(sum(again.mats)<sum(first.mats)&&again.shards<=first.shards/2+10,n.id);
  }
});
test('a rank-15 hunter goes straight to any rank with another weapon, at the price of the steps',()=>{
  const s=mk(['iron1','raw15']); assert.equal(reachedRank(s),15);
  const jump=forgeCost(s,'hm','fire15'); assert.equal(jump.from,2); assert.ok(Object.keys(jump.mats).every(isCore));
  // Step by step costs the same, so stepping (which carries the plus over) is never the worse deal.
  let own=['iron1'],shards=0,cores=0;
  for(let r=2;r<=15;r++){const id=(FORGE['fire'+r]?'fire':'raw')+r,c=forgeCost({...s,wo:{gs:['raw15'],hm:own}},'hm',id);assert.equal(c.from,null);shards+=c.shards;cores+=sum(c.mats);own=[...own,id];}
  assert.equal(shards,jump.shards);assert.equal(cores,sum(jump.mats));
  assert.equal(forgeCost(mk(['iron1','raw2']),'hm','raw3'),null,'nobody reached rank 3');
  assert.equal(forgeCost(mk(['iron1','raw2']),'gs','raw2'),null,'owned');
});
test('ranks shared by several monsters take any one of them: the one in the bag, or the one picked',()=>{
  const s=mk(['iron1','raw2'],{mats:{j_hide:2,j_fang:1,j_horn:1,core_ice1:2}});
  assert.deepEqual(forgeCost(s,'gs','ice3').alts,['f','v','j']);
  assert.equal(forgeCost(s,'gs','ice3').alt,'j');assert.equal(forgeCost(s,'gs','ice3','v').alt,'v');
});
test('other crystals fill in at fixed rates, own element first, and never for monster parts',()=>{
  assert.deepEqual(coverCores({core_fire2:2},{core_fire2:2,core_ice2:9}).use,{core_fire2:2});
  let c=coverCores({core_fire2:2},{core_fire2:1,core_ice2:2});assert.ok(c.ok);assert.deepEqual(c.use,{core_fire2:1,core_ice2:2});assert.equal(c.filled,1);
  c=coverCores({core_fire2:1},{core_ice1:3,core_raw3:1});assert.deepEqual(c.use,{core_ice1:3},'lower crystals before a rare one');
  assert.equal(coverCores({core_fire3:1},{core_ice1:8}).ok,false);assert.equal(coverCores({core_fire3:1},{core_ice1:9}).ok,true);
  assert.equal(coverCores({core_fire1:1},{core_raw3:1}).ok,true);
  assert.equal(coverCores({k_hide:1},{core_raw3:9,b_hide:9}).ok,false);
  const s={shards:10,mats:{core_ice1:2}};assert.equal(payCost(s,{shards:11,mats:{core_fire1:1}}),false);assert.deepEqual(s,{shards:10,mats:{core_ice1:2}});
  assert.equal(payCost(s,{shards:10,mats:{core_fire1:1}}),true);assert.deepEqual(s,{shards:0,mats:{core_ice1:0}});
});
test('enhancing never asks for monster parts, on weapons of any rank or armor',()=>{
  for(let r=1;r<=15;r++)for(let n=0;n<10;n++)assert.ok(Object.keys(plusCost(n,'ice',r).mats).every(isCore));
});
test('resistance: levels follow the armor tier, cost that element, and cut only its monsters',()=>{
  assert.deepEqual([1,3,4,9,10,13,15].map(resistCap),[1,1,2,3,4,5,5]);
  assert.deepEqual(resistCost({armor:1},'fire'),{shards:400,mats:{core_fire1:2}});
  assert.equal(resistCost({armor:3,res:{fire:1}},'fire'),null,'this armor allows one level');
  assert.equal(resistCost({armor:15,res:{fire:5}},'fire'),null);assert.equal(resistCost({armor:15},'none'),null);
  assert.equal(resistCut({res:{fire:5}},'hydra'),.2);assert.equal(resistCut({res:{fire:5}},'mammoth'),0);assert.equal(resistCut({},'hydra'),0);
  assert.deepEqual(cleanResist({fire:3,ice:0,bogus:4,raw:1.5,poison:99}),{fire:3,poison:5});assert.equal(cleanResist({}),null);assert.equal(cleanResist('x'),null);
  for(let i=0;i<RESIST.max;i++)assert.ok(sources('core_raw'+RESIST.grade[i]).length);
});
test('the sim takes the cut off every blow of that element, and saves without it are untouched',()=>{
  const base={weapon:'gs',w:{gs:15,db:1,bow:1,hm:1,ln:1},we:{gs:'ice15'},armor:15},q={...questById('q21'),size:1};
  const hit=(save,chip)=>{const s=new Sim(q,save,3),hp=s.p.hp;s.hurt(40,0,0,false,chip);return hp-s.p.hp;};
  const a=hit(base),b=hit({...base,res:{fire:5}}),c=hit({...base,res:{ice:5}});
  assert.ok(b<a&&Math.abs(b/a-.8)<.03,a+' '+b);assert.equal(c,a);
  assert.ok(hit({...base,res:{fire:5}},'fire')<hit(base,'fire'));
  assert.equal('rcut' in new Sim(q,base,3).p,false);
});
test('armor plus works from the first tier and is capped like a weapon of that rank',()=>{
  assert.equal(armorPlus({armor:4,ap:2}),2);assert.equal(plusCap(4),2);
  const q=questById('q12'),s=n=>new Sim(q,{weapon:'gs',w:{gs:4,db:1,bow:1,hm:1,ln:1},armor:4,...(n?{ap:n}:{})},3);
  assert.equal(s(2).arm.def,ARMOR[3].def+12);assert.equal(s(0).arm.def,ARMOR[3].def);
});
test('spare parts become crystals of their monster, wanted ones stay, and nothing is lost to rounding',()=>{
  const bag={o_hide:10,o_horn:3,o_gem:1,b_hide:7,core_ice3:4,up_stone:9,zz_hide:50}, keep={o_hide:4};
  const p=salvagePlan(bag,keep);
  assert.deepEqual(p.gain,{core_crystal2:2});
  const w=Object.entries(p.take).reduce((a,[k,n])=>a+n*SALVAGE[k.split('_')[1]],0);assert.equal(w,16);
  assert.ok((p.take.o_hide||0)<=6);assert.equal(p.take.b_hide,undefined,'seven hides are one short');
  const s={mats:{...bag}};assert.ok(salvage(s,keep));assert.equal(s.mats.core_crystal2,2);assert.ok(s.mats.o_hide>=4);assert.equal(s.mats.zz_hide,50);assert.equal(s.mats.up_stone,9);
  assert.equal(salvage({mats:{b_hide:1}},{}),null);
  for(const q of QUESTS)assert.ok(salvagePlan({[D.PREFIX[q.mon]+'_hide']:8}).cores===1,q.mon);
});
test('an older save loads whole: weapons, plus, armor, parts, crystals and Luma all as they were',()=>{
  const main=fs.readFileSync(new URL('../js/main.js',import.meta.url),'utf8'),code=main.slice(main.indexOf('function load()'),main.indexOf('const save = load();'));
  const old={v:1,shards:54321,weapon:'gs',w:{gs:15,db:11,bow:1,hm:10,ln:2,kt:15},armor:15,ap:4,clears:{q22:{n:3,best:200}},open:[],
    mats:{b_hide:40,g_blade:3,o_tail:2,core_thunder1:5,up_stone:7},
    wo:{gs:['iron1','raw2','thunder3','thunder11','thunder14','crystal15'],db:['iron1','poison10','ice11'],bow:['iron1'],hm:['iron1','crystal10'],ln:['iron1','raw2'],kt:['iron1','fire15']},
    we:{gs:'crystal15',db:'ice11',bow:'iron1',hm:'crystal10',ln:'raw2',kt:'fire15'},wp:{gs:{crystal15:7,thunder11:4}},pf:{'gs:crystal15':2}};
  const load=(sv)=>{let kept=null;const no=()=>null,ctx={localStorage:{getItem:()=>JSON.stringify(sv),setItem(k,v){kept=v;}},SAVE_KEY:'s',WTYPES:D.WTYPES,ATK,PETS:{},migratePets,cleanResist,
    fresh:()=>({v:1,shards:0,mats:{},w:Object.fromEntries(Object.keys(D.WTYPES).map(k=>[k,1])),armor:1,weapon:'gs',clears:{},open:[]}),mealOfSave:no,trapOfSave:no,flashOfSave:no,oilOfSave:no,bombOfSave:no,
    migrateClears:D.migrateClears,keptOpen:D.keptOpen,questOpen:D.questOpen,topWeaponRank:D.topWeaponRank,QUESTS,migrateForge:D.migrateForge,migrateMats:D.migrateMats};
    const out=JSON.parse(JSON.stringify(vm.runInNewContext(code+';load()',ctx)));assert.deepEqual(JSON.parse(kept),out);return out;};
  const got=load(old);for(const k of ['shards','w','armor','ap','mats','wo','we','wp','pf','clears'])assert.deepEqual(got[k],old[k],k);
  assert.equal('res' in got,false,'nothing new is written until it is bought');
  const withRes=load({...got,res:{fire:2,junk:9}});assert.deepEqual(withRes.res,{fire:2});assert.deepEqual(load(withRes),withRes);
  assert.equal('res' in load({...got,res:'bad'}),false);
});
test('co-op partners send their resistance, and the new forge words exist in all three languages',()=>{
  const coop=fs.readFileSync(new URL('../js/net/coop.js',import.meta.url),'utf8');assert.match(coop,/res:\{\.\.\.this\.save\.res\}/);
  const i18n=fs.readFileSync(new URL('../js/i18n.js',import.meta.url),'utf8');
  for(const k of ['f_again','f_jump','core_swap','core_hint','plus_cap_a','res_title','res_note','res_line','res_up','res_cap','qi_atk_el','qi_res','slv_btn','slv_note'])assert.equal(i18n.match(new RegExp('\\b'+k+':','g'))?.length,3,k);
});

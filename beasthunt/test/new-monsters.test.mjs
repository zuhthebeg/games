import test from 'node:test';import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
const {MONSTERS,QUESTS,PREFIX,UPG,FORGE,lootTable,questOpen,keptOpen,QUEST_REC}=await import('../js/data.js');
const {Sim,MA,BEAM_ARC}=await import('../js/sim.js');
const {MONSTER_SUPPORTS}=await import('../js/monster-supports.js');
const {BIOMES}=await import('../js/models.js');
const I=await import('../js/i18n.js');
const save={v:1,weapon:'gs',w:{gs:3,db:3,bow:3},armor:3,shards:0,mats:{},clears:{}};
const Q=(id)=>QUESTS.find((q)=>q.id===id);

// ---------- shared sim harness for the 2026-12-13 attack patterns ----------
function arena(id='q13',seed=7){
 const s=new Sim(Q(id),save,seed),m=s.m,p=s.p;m.x=0;m.z=0;m.yaw=0;p.x=0;p.z=9;p.hp=p.maxHp=1e6;return s;}
function play(s,k,frames,each){s.startMonAtk(k);for(let i=0;i<frames;i++){s.step({});each?.(s,i);if(s.m.state!=='atk')break;}}
const T_ATK=(k)=>Math.ceil((MA[k].w+MA[k].a+MA[k].r)*60)+30;

test('Swamp Weaver sits between Bramble and Frost in chapter 1 and opens after Bramble',()=>{
 const ids=QUESTS.map((q)=>q.id),q13=Q('q13');assert.equal(ids.indexOf('q13'),ids.indexOf('q9')+1);assert.ok(ids.indexOf('q10')>ids.indexOf('q13'));
 assert.equal(q13.mon,'weaver');assert.equal(q13.ch,1);assert.equal(questOpen(q13,{}),false);assert.equal(questOpen(q13,{q9:{n:1}}),true);
 assert.ok(Q('q13').scale.hp*MONSTERS.weaver.hp>Q('q9').scale.hp*MONSTERS.bramble.hp);assert.ok(Q('q13').shards<Q('q10').shards);
 const d=MONSTERS.weaver;assert.equal(d.actor,'SwampWeaver');assert.equal(d.biome,'swamp');assert.ok(BIOMES.swamp);assert.equal(PREFIX.weaver,'v');assert.equal(QUEST_REC.q13,2);
 assert.ok(MONSTER_SUPPORTS.SwampWeaver.length>4);
 const table=lootTable(q13).map((r)=>r.k);for(const k of table)assert.match(k,/^v_/);
 assert.ok(Object.keys(FORGE.poison2.mats).includes('v_fang'));assert.ok(Object.keys(UPG[2].a).includes('v_hide'));
 // Every weaver attack has a brief label and the hunters' screen knows its pattern.
 for(const k of Object.keys(d.atks))assert.ok(MA[k],k);
});
test('old saves keep the snowfield open; a fresh save meets the weaver first',()=>{
 assert.deepEqual(keptOpen({q9:{n:1}}),['q9','q10']);assert.equal(questOpen(Q('q10'),{q9:{n:1}},keptOpen({q9:{n:1}})),true);
 assert.equal(questOpen(Q('q10'),{q9:{n:1}},[]),false);
});
test('weaver names, story and attack labels exist in all three languages',()=>{
 const seen=new Set();for(let i=0;i<3;i++){const lang=I.nextLang();for(const k of ['mon_weaver','m_v','qs_q13','a_bite_fang','a_stomp_leg','a_web','a_pool','a_hop'])assert.notEqual(I.t(k),k,lang+':'+k);seen.add(I.t('mon_weaver'));}
 assert.equal(seen.size,3);
});
test('SwampWeaver GLB: 13 clips named for its attacks, grounded, fangs/hooks/sacs snap off once',async()=>{
 const d=MONSTERS.weaver,h=d.dims.h*2*d.scale,a=buildMonsterActor('weaver',h);await a.ready;assert.equal(a.status,'ready',a.error);
 const w=a.motion;for(const clip of ['idle','walk','run','swipe','smash','rush','web','pool','hop','roar','flinch','topple','dead'])assert.ok(w.actions[clip],clip);
 assert.ok(w.ground()>-.05);const b=new T.Box3().setFromObject(a.root);assert.ok(Math.abs(b.max.y-b.min.y-h)<h*.15);
 for(const part of ['head','arms','tail']){assert.ok(w.breaks.has(part),part);const tips=w.breaks.parts[part].tips;assert.ok(tips.length>0);
  const pieces=w.breaks.snap(part);assert.equal(pieces.length,tips.length);for(const t of tips)assert.equal(t.visible,false);assert.deepEqual(w.breaks.snap(part),[]);}
 for(const [state,ak] of [['atk','web'],['atk','pool'],['atk','hop'],['idle'],['topple'],['dead']])w.sync({state,ak,t:.5,dur:2,atk:ak&&MA[ak]},1/60);a.dispose();
});

test('Gale Wing sits between Frost and Ember in chapter 1; saves that had Ember open keep it',()=>{
 const ids=QUESTS.map((q)=>q.id),q=Q('q14');assert.equal(ids.indexOf('q14'),ids.indexOf('q10')+1);assert.equal(ids.indexOf('q11'),ids.indexOf('q14')+1);
 assert.equal(q.mon,'gale');assert.equal(q.ch,1);assert.equal(questOpen(q,{q9:{n:1},q13:{n:1}}),false);assert.equal(questOpen(q,{q9:{n:1},q13:{n:1},q10:{n:1}}),true);
 const hp=(id)=>Q(id).scale.hp*MONSTERS[Q(id).mon].hp;assert.ok(hp('q14')>hp('q10')&&hp('q14')<hp('q11'));assert.ok(Q('q14').shards>Q('q10').shards&&Q('q14').shards<Q('q11').shards);
 const d=MONSTERS.gale;assert.equal(d.actor,'GaleWing');assert.equal(d.biome,'cliff');assert.ok(BIOMES.cliff);assert.equal(PREFIX.gale,'g');assert.equal(QUEST_REC.q14,3);
 assert.ok(MONSTER_SUPPORTS.GaleWing.length>4);for(const k of lootTable(q).map((r)=>r.k))assert.match(k,/^g_/);
 assert.ok(Object.keys(FORGE.thunder4.mats).includes('g_blade'));assert.ok(Object.keys(UPG[3].a).includes('g_hide'));for(const k of Object.keys(d.atks))assert.ok(MA[k],k);
 // A save recorded before the Gale Wing (Ember already open) keeps Ember; a fresh run meets the wing first.
 const clears={q9:{n:1},q13:{n:1},q10:{n:1}};assert.equal(questOpen(Q('q11'),clears,['q9','q13','q10','q11']),true);assert.equal(questOpen(Q('q11'),clears,[]),false);
});
test('gale names, story, attack labels and its own part names exist in all three languages',()=>{
 const seen=new Set();for(let i=0;i<3;i++){const lang=I.nextLang();for(const k of ['mon_gale','m_g','qs_q14','a_bite_beak','a_gust','a_skydive','a_feathers','n_g_blade','part_arms_gale','brk_arms_gale'])assert.notEqual(I.t(k),k,lang+':'+k);seen.add(I.t('mon_gale'));
  assert.equal(I.matName('g_blade'),I.t('n_g_blade'));assert.equal(I.matName('g_hide'),I.t('n_g_hide'));assert.equal(I.partName('gale','arms'),I.t('part_arms_gale'));assert.equal(I.partName('boar','arms'),I.t('part_arms'));}
 assert.equal(seen.size,3);
});
test('GaleWing GLB: 13 clips named for its attacks, grounded, crest/wing blades/tail fan snap off once',async()=>{
 const d=MONSTERS.gale,h=d.dims.h*2*d.scale,a=buildMonsterActor('gale',h);await a.ready;assert.equal(a.status,'ready',a.error);
 const w=a.motion;for(const clip of ['idle','walk','run','swipe','spin','rush','gust','skydive','feathers','roar','flinch','topple','dead'])assert.ok(w.actions[clip],clip);
 assert.ok(w.ground()>-.05);
 for(const part of ['head','arms','tail']){assert.ok(w.breaks.has(part),part);const tips=w.breaks.parts[part].tips;assert.ok(tips.length>0);
  const pieces=w.breaks.snap(part);assert.equal(pieces.length,tips.length);for(const t of tips)assert.equal(t.visible,false);assert.deepEqual(w.breaks.snap(part),[]);}
 for(const [state,ak] of [['atk','gust'],['atk','skydive'],['atk','feathers'],['atk','bite'],['atk','sweep'],['idle'],['topple'],['dead']])w.sync({state,ak,t:.5,dur:2,atk:ak&&MA[ak]},1/60);a.dispose();
});

test('Dune Wyrm opens chapter 4 after Warrok; old saves keep everything and gain no free quest',()=>{
 const ids=QUESTS.map((q)=>q.id),q=Q('q15');assert.equal(ids.indexOf('q15'),ids.indexOf('q7')+2,'the sand-tail scorpion (q27, 2026-12-16) stands between');
 assert.equal(q.mon,'wyrm');assert.equal(q.ch,4);assert.equal(questOpen(q,{}),false);assert.equal(questOpen(q,{q7:{n:1},q27:{n:1}}),true);
 const hp=(id)=>Q(id).scale.hp*MONSTERS[Q(id).mon].hp;assert.ok(hp('q15')>hp('q7'));assert.ok(Q('q15').shards>Q('q7').shards);
 const d=MONSTERS.wyrm;assert.equal(d.actor,'DuneWyrm');assert.equal(d.biome,'dune');assert.ok(BIOMES.dune);assert.equal(d.proj,'sand');assert.equal(PREFIX.wyrm,'d');assert.equal(QUEST_REC.q15,7);
 assert.ok(MONSTER_SUPPORTS.DuneWyrm.length>4);for(const k of lootTable(q).map((r)=>r.k))assert.match(k,/^d_/);
 assert.ok(Object.keys(FORGE.raw8.mats).includes('d_blade'));assert.ok(Object.keys(UPG[7].a).includes('d_hide'));for(const k of Object.keys(d.atks))assert.ok(MA[k],k);
 // A cleared-everything save from before chapter 4 now sees q27 open first, then q15, nothing else changes.
 const old=['q9','q13','q10','q11','q12','q1','q2','q3','q7'];assert.equal(questOpen(Q('q27'),{q7:{n:3}},old),true);assert.equal(questOpen(q,{q7:{n:3}},old),false,'q15 now waits for the scorpion');assert.equal(questOpen(q,{q7:{n:3},q27:{n:1}},[...old,'q27']),true);
});
test('wyrm spits sand, not ice or fire',()=>{
 const s=arena('q15');const kinds=new Set();play(s,'spit',T_ATK('spit'),(s)=>{for(const p of s.projs)kinds.add(p.kind);});assert.deepEqual([...kinds],['sand']);
});
test('wyrm names, story, attack labels and its own part names exist in all three languages',()=>{
 const seen=new Set();for(let i=0;i<3;i++){const lang=I.nextLang();for(const k of ['mon_wyrm','m_d','qs_q15','ch4','t_dune','a_bite_mandible','a_spit_sand','a_burrow','a_quake','n_d_blade','n_d_tail','part_head_wyrm','brk_tail_wyrm'])assert.notEqual(I.t(k),k,lang+':'+k);seen.add(I.t('mon_wyrm'));
  assert.equal(I.matName('d_tail'),I.t('n_d_tail'));assert.equal(I.matName('d_hide'),I.t('n_d_hide'));assert.equal(I.partName('wyrm','head'),I.t('part_head_wyrm'));}
 assert.equal(seen.size,3);
});
test('DuneWyrm GLB: 13 clips incl. burrow and quake, grounded, mandibles/claws/tail drill snap off once',async()=>{
 const d=MONSTERS.wyrm,h=d.dims.h*2*d.scale,a=buildMonsterActor('wyrm',h);await a.ready;assert.equal(a.status,'ready',a.error);
 const w=a.motion;for(const clip of ['idle','walk','run','swipe','spin','rush','cast','burrow','quake','roar','flinch','topple','dead'])assert.ok(w.actions[clip],clip);
 // The serpent's belly lies on the sand in its rest pose; the actor lifts it by a hand's width at most.
 assert.ok(w.ground()>-.2);assert.ok(new T.Box3().setFromObject(a.root).min.y>-.01);
 for(const part of ['head','arms','tail']){assert.ok(w.breaks.has(part),part);const tips=w.breaks.parts[part].tips;assert.ok(tips.length>0);
  const pieces=w.breaks.snap(part);assert.equal(pieces.length,tips.length);for(const t of tips)assert.equal(t.visible,false);assert.deepEqual(w.breaks.snap(part),[]);}
 for(const [state,ak] of [['atk','burrow'],['atk','quake'],['atk','spit'],['atk','bite'],['atk','sweep'],['atk','charge'],['idle'],['topple'],['dead']])w.sync({state,ak,t:.5,dur:2,atk:ak&&MA[ak]},1/60);a.dispose();
});

test('Bastion Crab follows the Dune Wyrm in chapter 4 and forges the ninth tier',()=>{
 const ids=QUESTS.map((q)=>q.id),q=Q('q16');assert.equal(ids.indexOf('q16'),ids.indexOf('q15')+1);
 assert.equal(q.mon,'crab');assert.equal(q.ch,4);assert.equal(questOpen(q,{q7:{n:1}}),false);assert.equal(questOpen(q,{q7:{n:1},q15:{n:1}}),true);
 const hp=(id)=>Q(id).scale.hp*MONSTERS[Q(id).mon].hp;assert.ok(hp('q16')>hp('q15'));assert.ok(Q('q16').shards>Q('q15').shards);
 const d=MONSTERS.crab;assert.equal(d.actor,'BastionCrab');assert.equal(d.biome,'shore');assert.ok(BIOMES.shore);assert.equal(PREFIX.crab,'k');assert.equal(QUEST_REC.q16,8);
 assert.ok(MONSTER_SUPPORTS.BastionCrab.length>4);for(const k of lootTable(q).map((r)=>r.k))assert.match(k,/^k_/);
 assert.ok(Object.keys(FORGE.ice10.mats).includes('k_blade'));assert.ok(Object.keys(UPG[8].a).includes('k_tail'));for(const k of Object.keys(d.atks))assert.ok(MA[k],k);
});
test('the crab in its shell shrugs off blows until its battlements (tail) break',()=>{
 const g=arena('q16');g.startMonAtk('shell');for(let i=0;i<Math.ceil(MA.shell.w*60)+5;i++)g.step({});assert.equal(g.m.guard,1);
 const hp=g.m.hp;g.hitMonster('body',1000,0,1,1);const guarded=hp-g.m.hp;const o=arena('q16');const hp2=o.m.hp;o.hitMonster('body',1000,0,1,1);assert.ok(guarded<(hp2-o.m.hp)*.3);
 g.breakPart('tail');const hp3=g.m.hp;g.hitMonster('body',1000,0,1,1);assert.ok(hp3-g.m.hp>guarded*2);
});
test('crab names, story, attack labels and its own part names exist in all three languages',()=>{
 const seen=new Set();for(let i=0;i<3;i++){const lang=I.nextLang();for(const k of ['mon_crab','m_k','qs_q16','t_bastion','a_bite_pincer','a_stomp_claws','a_sweep_claw','a_shell','a_mortar','a_scuttle','n_k_tail','part_tail_crab','brk_tail_crab'])assert.notEqual(I.t(k),k,lang+':'+k);seen.add(I.t('mon_crab'));
  assert.equal(I.matName('k_tail'),I.t('n_k_tail'));assert.equal(I.partName('crab','tail'),I.t('part_tail_crab'));}
 assert.equal(seen.size,3);
});
test('BastionCrab GLB: 13 clips incl. shell, mortar and scuttle, grounded, eyes/pincers/battlements snap off once',async()=>{
 const d=MONSTERS.crab,h=d.dims.h*2*d.scale,a=buildMonsterActor('crab',h);await a.ready;assert.equal(a.status,'ready',a.error);
 const w=a.motion;for(const clip of ['idle','walk','run','swipe','smash','spin','shell','mortar','scuttle','roar','flinch','topple','dead'])assert.ok(w.actions[clip],clip);
 assert.ok(w.ground()>-.05);const b=new T.Box3().setFromObject(a.root);assert.ok(Math.abs(b.max.y-b.min.y-h)<h*.15);
 for(const part of ['head','arms','tail']){assert.ok(w.breaks.has(part),part);const tips=w.breaks.parts[part].tips;assert.ok(tips.length>0);
  const pieces=w.breaks.snap(part);assert.equal(pieces.length,tips.length);for(const t of tips)assert.equal(t.visible,false);assert.deepEqual(w.breaks.snap(part),[]);}
 for(const [state,ak] of [['atk','shell'],['atk','mortar'],['atk','scuttle'],['atk','bite'],['atk','stomp'],['atk','sweep'],['idle'],['topple'],['dead']])w.sync({state,ak,t:.5,dur:2,atk:ak&&MA[ak]},1/60);a.dispose();
});

test('Source Lantern closes chapter 4 after the crab and forges the tenth tier',()=>{
 const ids=QUESTS.map((q)=>q.id),q=Q('q17');assert.equal(ids.indexOf('q17'),ids.indexOf('q16')+1);
 assert.equal(q.mon,'lantern');assert.equal(q.ch,4);assert.equal(questOpen(q,{q7:{n:1},q15:{n:1}}),false);assert.equal(questOpen(q,{q7:{n:1},q15:{n:1},q16:{n:1}}),true);
 const hp=(id)=>Q(id).scale.hp*MONSTERS[Q(id).mon].hp;assert.ok(hp('q17')>hp('q16'));assert.ok(Q('q17').shards>Q('q16').shards);
 const d=MONSTERS.lantern;assert.equal(d.actor,'SourceLantern');assert.equal(d.biome,'abyss');assert.ok(BIOMES.abyss);assert.equal(PREFIX.lantern,'l');assert.equal(QUEST_REC.q17,9);
 assert.ok(MONSTER_SUPPORTS.SourceLantern.length>4);for(const k of lootTable(q).map((r)=>r.k))assert.match(k,/^l_/);
 assert.ok(Object.keys(FORGE.crystal10.mats).includes('l_blade'));for(const k of [...Object.keys(d.atks),...Object.keys(d.atks2)])assert.ok(MA[k],k);
});
test('the lantern leans on its light (beam, rain, nova) once below half health',()=>{
 const d=MONSTERS.lantern,light=(a)=>(a.beam+a.rain+a.nova)/Object.values(a).reduce((x,y)=>x+y,0);assert.ok(light(d.atks2)>light(d.atks));
 const s=arena('q17');s.m.hp=Math.round(s.m.maxHp*.51);s.hitMonster('body',400,0,1,1);assert.equal(s.m.phase,2);
});
test('lantern names, story, attack labels and its own part names exist in all three languages',()=>{
 const seen=new Set();for(let i=0;i<3;i++){const lang=I.nextLang();for(const k of ['mon_lantern','m_l','qs_q17','t_lantern','a_bite_maw','a_sweep_fan','a_beam','a_rain','a_nova','n_l_tail','part_head_lantern','brk_head_lantern'])assert.notEqual(I.t(k),k,lang+':'+k);seen.add(I.t('mon_lantern'));
  assert.equal(I.matName('l_tail'),I.t('n_l_tail'));assert.equal(I.partName('lantern','head'),I.t('part_head_lantern'));}
 assert.equal(seen.size,3);
});
test('SourceLantern GLB: 13 clips incl. beam, rain and nova, floats above the floor, lure/fins/tail fan snap off once',async()=>{
 const d=MONSTERS.lantern,h=d.dims.h*2*d.scale,a=buildMonsterActor('lantern',h);await a.ready;assert.equal(a.status,'ready',a.error);
 const w=a.motion;for(const clip of ['idle','walk','run','swipe','spin','rush','beam','rain','nova','roar','flinch','topple','dead'])assert.ok(w.actions[clip],clip);
 const b=new T.Box3().setFromObject(a.root);assert.ok(b.min.y>-.05);assert.ok(Math.abs(b.max.y-b.min.y-h)<h*.15);
 for(const part of ['head','arms','tail']){assert.ok(w.breaks.has(part),part);const tips=w.breaks.parts[part].tips;assert.ok(tips.length>0);
  const pieces=w.breaks.snap(part);assert.equal(pieces.length,tips.length);for(const t of tips)assert.equal(t.visible,false);assert.deepEqual(w.breaks.snap(part),[]);}
 for(const [state,ak] of [['atk','beam'],['atk','rain'],['atk','nova'],['atk','bite'],['atk','sweep'],['atk','charge'],['idle'],['topple'],['dead']])w.sync({state,ak,t:.5,dur:2,atk:ak&&MA[ak]},1/60);a.dispose();
});

test('web shot snares the hunter: slower steps for a moment, then back to normal',()=>{
 const s=arena();let snared=false;play(s,'web',T_ATK('web')+80,(s)=>{if(s.p.snare>0)snared=true;});assert.ok(snared);
 const s2=arena();s2.p.snare=2;const x0=s2.p.x;for(let i=0;i<30;i++)s2.step({p1:{moveX:127}});const slow=Math.abs(s2.p.x-x0);
 const s3=arena();const x1=s3.p.x;for(let i=0;i<30;i++)s3.step({p1:{moveX:127}});assert.ok(slow<Math.abs(s3.p.x-x1)*.7);
 for(let i=0;i<200;i++)s2.step({});assert.equal(s2.p.snare,undefined);
});
test('venom pool lands where the hunter stood and chips health without knocking them down',()=>{
 const s=arena();const hp0=s.p.hp;let seen=false;play(s,'pool',T_ATK('pool'),(s)=>{if(s.m.zones?.some((z)=>z.k==='pool'))seen=true;});assert.ok(seen);
 s.def={...s.def,atks:{}};for(let i=0;i<120;i++){s.step({});assert.notEqual(s.p.state,'down');}assert.ok(s.p.hp<hp0);
 for(let i=0;i<400;i++)s.step({p1:{moveX:127}});assert.equal(s.m.zones,undefined);
});
test('pounce arcs through the air and lands on the hunter',()=>{
 const s=arena();let top=0;play(s,'hop',T_ATK('hop'),(s)=>{top=Math.max(top,s.m.y);});assert.ok(top>2);assert.equal(s.m.y,0);
 assert.ok(Math.hypot(s.m.x-0,s.m.z-9)<3);assert.ok(s.p.hp<s.p.maxHp);
});

// Patterns kept for the monsters that follow (wing, burrow, shell, light). Each must resolve cleanly.
test('dive bomb lifts out of reach, then crashes down; a broken wing keeps it low',()=>{
 const s=arena();let air=false,top=0;play(s,'skydive',T_ATK('skydive'),(s)=>{if(s.m.air){air=true;assert.equal(s.meleeHit({}),false);}top=Math.max(top,s.m.y);});
 assert.ok(air);assert.ok(top>6);assert.equal(s.m.air,undefined);assert.equal(s.m.y,0);
 const b=arena();b.m.broke.arms=true;top=0;play(b,'skydive',T_ATK('skydive'),(s)=>{assert.equal(s.m.air,undefined);top=Math.max(top,s.m.y);});assert.ok(top<=3.01);
});
test('burrow hides the monster from blades and arrows, then erupts under the hunter',()=>{
 const s=arena();let under=false;play(s,'burrow',T_ATK('burrow'),(s)=>{if(s.m.under){under=true;assert.equal(s.meleeHit({}),false);}});
 assert.ok(under);assert.equal(s.m.under,undefined);assert.equal(s.m.y,0);assert.ok(s.p.hp<s.p.maxHp);
});
test('shell guard cuts damage until the tail plates break, then counters with a spin',()=>{
 const g=arena();g.startMonAtk('shell');for(let i=0;i<Math.ceil(MA.shell.w*60)+5;i++)g.step({});assert.equal(g.m.guard,1);
 const hp=g.m.hp;g.hitMonster('body',1000,0,1,1);const guarded=hp-g.m.hp;
 const o=arena();const hp2=o.m.hp;o.hitMonster('body',1000,0,1,1);assert.ok(guarded<(hp2-o.m.hp)*.3);
 g.m.broke.tail=true;const hp3=g.m.hp;g.hitMonster('body',1000,0,1,1);assert.ok(hp3-g.m.hp>guarded*2);
 g.p.z=2;for(let i=0;i<T_ATK('shell');i++)g.step({});assert.equal(g.m.guard,undefined);assert.ok(g.p.hp<g.p.maxHp);
});
test('ground zones (quake line, mortar, prism rain) warn first, strike once and clear',()=>{
 for(const k of ['quake','mortar','rain']){const s=arena();let most=0;play(s,k,T_ATK(k),(s)=>{most=Math.max(most,s.m.zones?.length||0);});
  assert.ok(most>=5,k);for(let i=0;i<120;i++)s.step({});assert.equal(s.m.zones,undefined,k);}
});
test('scuttle charges sideways; beam sweeps a full arc; nova rings hit each hunter once',()=>{
 const s=arena();play(s,'scuttle',T_ATK('scuttle'));assert.ok(Math.abs(s.m.x)>8);assert.ok(Math.abs(s.m.z)<3);
 const b=arena();const ys=[];play(b,'beam',T_ATK('beam'),(s)=>{if(s.m.t>MA.beam.w*(s.m.enr?.85:1))ys.push(s.m.yaw);});assert.ok(Math.abs(Math.max(...ys)-Math.min(...ys))>BEAM_ARC*1.8);
 const n=arena();n.p.z=12;let hits=0,last=n.p.hp;play(n,'nova',T_ATK('nova'),(s)=>{if(s.p.hp<last)hits++;last=s.p.hp;});assert.equal(hits,1);
});
test('wind gust and feather volley hit from range; random choices come from the attack seed',()=>{
 for(const k of ['gust','feathers']){const s=arena();s.p.z=7;play(s,k,T_ATK(k)+60);assert.ok(s.p.hp<s.p.maxHp,k);}
 // The same seed in the monster state gives the same bombs on every screen.
 const a=arena('q13',1),b=arena('q13',99);a.startMonAtk('mortar');b.m=JSON.parse(JSON.stringify(a.m));b.p.x=a.p.x;b.p.z=a.p.z;
 for(let i=0;i<Math.ceil((MA.mortar.w+.05)*60)+2;i++){a.step({});b.step({});}
 assert.deepEqual(a.m.zones.map((z)=>[z.x,z.z]),b.m.zones.map((z)=>[z.x,z.z]));
});
test('every new pattern is deterministic for one seed and leaves no state behind',()=>{
 for(const k of ['web','pool','hop','gust','skydive','feathers','burrow','quake','shell','mortar','scuttle','beam','rain','nova']){
  const a=arena('q13',5),b=arena('q13',5);play(a,k,T_ATK(k));play(b,k,T_ATK(k));assert.deepEqual(a.snapshot(),b.snapshot(),k);
  assert.notEqual(a.m.state,'atk',k);for(const key of ['air','under','guard'])assert.equal(a.m[key],undefined,k+':'+key);assert.equal(a.m.y,0,k);}
});
test('a monster with a second move list switches to it below half health',()=>{
 const s=arena();s.def={...s.def,atks2:{nova:1}};s.m.hp=Math.round(s.m.maxHp*.51);s.hitMonster('body',400,0,1,1);assert.equal(s.m.phase,2);
 s.m.state='chase';s.m.think=0;s.m.x=0;s.m.z=0;s.p.z=8;for(let i=0;i<600&&s.m.state!=='atk';i++)s.step({});assert.equal(s.m.state,'atk');assert.equal(s.m.ak,'nova');
});

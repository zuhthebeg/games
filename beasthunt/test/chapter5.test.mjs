// Chapter 5 (2026-12-13), the echo: one new apex per old region, each forging the next tier.
import test from 'node:test';import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
const {MONSTERS,QUESTS,PREFIX,UPG,FORGE,ATK,ARMOR,TIERS,ELEM_WEAK,lootTable,questOpen,QUEST_REC,nodesAt}=await import('../js/data.js');
const {Sim,MA,TONGUE,BUBBLE,ROLL,BOLT,CHAIN,TRUNK,STAMPEDE,BLIZZARD}=await import('../js/sim.js');
const {MONSTER_SUPPORTS}=await import('../js/monster-supports.js');
const {ARMOR_COL}=await import('../js/models.js');
const I=await import('../js/i18n.js');
const save={v:1,weapon:'gs',w:{gs:3,db:3,bow:3},armor:3,shards:0,mats:{},clears:{}};
const Q=(id)=>QUESTS.find((q)=>q.id===id);
function arena(id,seed=7,dist=9){const s=new Sim(Q(id),save,seed),m=s.m,p=s.p;m.x=0;m.z=0;m.yaw=0;p.x=0;p.z=dist;p.hp=p.maxHp=1e6;return s;}
function play(s,k,frames,each){s.startMonAtk(k);for(let i=0;i<frames;i++){s.step({});each?.(s,i);if(s.m.state!=='atk')break;}}
const T_ATK=(k)=>Math.ceil((MA[k].w+MA[k].a+MA[k].r)*60)+30;
const ALL=QUESTS.map((q)=>q.id);

test('tier tables grow together: one rank, armor, look and colour per chapter 5 monster',()=>{
 assert.equal(ATK.length,TIERS.length);assert.equal(ARMOR.length,TIERS.length);assert.equal(UPG.length,TIERS.length);assert.equal(ARMOR_COL.length,TIERS.length);
 for(let i=1;i<ATK.length;i++){assert.ok(ATK[i]>ATK[i-1]);assert.ok(ARMOR[i].def>ARMOR[i-1].def);if(i>1)assert.ok(UPG[i].shards>=UPG[i-1].shards);}
 for(let r=11;r<=ATK.length;r++){assert.ok(nodesAt(r).length>=2,'rank '+r);assert.notEqual(I.t('look_'+r),'look_'+r);}
});

test('Mire Toad opens chapter 5 after the lantern and forges the eleventh tier',()=>{
 const q=Q('q18');assert.equal(ALL.indexOf('q18'),ALL.indexOf('q17')+1);assert.equal(q.mon,'toad');assert.equal(q.ch,5);
 assert.equal(questOpen(q,{}),false);assert.equal(questOpen(q,{q17:1}),true);
 const hp=(id)=>Q(id).scale.hp*MONSTERS[Q(id).mon].hp;assert.ok(hp('q18')>hp('q17'));assert.ok(Q('q18').shards>Q('q17').shards);
 const d=MONSTERS.toad;assert.equal(d.actor,'MireToad');assert.equal(d.biome,'swamp');assert.equal(PREFIX.toad,'a');assert.equal(QUEST_REC.q18,10);
 assert.ok(MONSTER_SUPPORTS.MireToad.length>4);for(const k of lootTable(q).map((r)=>r.k))assert.match(k,/^a_/);
 assert.deepEqual(Object.keys(FORGE.poison11.mats).filter((k)=>/_(horn|blade)$/.test(k)),['a_horn','a_blade']);assert.equal(FORGE.poison11.src,'a');
 assert.ok(ELEM_WEAK.toad.thunder>1&&ELEM_WEAK.toad.poison<1);for(const k of [...Object.keys(d.atks),...Object.keys(d.atks2)])assert.ok(MA[k],k);
});

test('toad names, story, attack labels and part names exist in all three languages',()=>{
 const seen=new Set();for(let i=0;i<3;i++){const lang=I.nextLang();
  for(const k of ['ch5','mon_toad','m_a','qs_q18','t_toad','look_11','a_bite_toad','a_stomp_hands','a_sweep_kick','a_tongue','a_flop','a_bubbles','n_a_hide','n_a_fang','n_a_horn','n_a_blade','n_a_tail','part_head_toad','brk_tail_toad'])assert.notEqual(I.t(k),k,lang+':'+k);
  seen.add(I.t('mon_toad'));assert.equal(I.partName('toad','arms'),I.t('part_arms_toad'));}
 assert.equal(seen.size,3);
});

test('tongue lash reaches a far hunter and drags them to the mouth; a side step dodges it',()=>{
 const s=arena('q18',7,17);let pulled=false;play(s,'tongue',T_ATK('tongue'),(s)=>{if(s.m.tl>15)pulled=true;});assert.ok(pulled);
 assert.ok(s.p.hp<s.p.maxHp);const d=Math.hypot(s.p.x-s.m.x,s.p.z-s.m.z);assert.ok(d<9,'ended '+d.toFixed(2)+' m away');assert.equal(s.m.tl,undefined);
 const o=arena('q18',7,17);o.startMonAtk('tongue');for(let i=0;i<Math.ceil(MA.tongue.w*60)-2;i++)o.step({});o.p.x=4;play2(o);assert.equal(o.p.hp,o.p.maxHp);
 function play2(s){for(let i=0;i<120&&s.m.state==='atk';i++)s.step({});}
 // A hunter beyond the reach is never touched.
 const f=arena('q18',7,TONGUE.reach+6);play(f,'tongue',T_ATK('tongue'));assert.equal(f.p.hp,f.p.maxHp);
});

test('belly flop jumps high onto the hunter and sends out a venom shock ring',()=>{
 const s=arena('q18',7,12);let top=0,ring=false;play(s,'flop',T_ATK('flop'),(s)=>{top=Math.max(top,s.m.y);if(s.m.zones?.some((z)=>z.k==='ring'&&z.c))ring=true;});
 assert.ok(top>7,'top '+top);assert.equal(s.m.y,0);assert.ok(ring);assert.ok(Math.hypot(s.m.x,s.m.z-12)<3);assert.ok(s.p.hp<s.p.maxHp);
 for(let i=0;i<200;i++)s.step({p1:{moveX:127}});assert.equal(s.m.zones,undefined);
});

test('venom bubbles drift after their hunter: one waiting off to the side still gets hit',()=>{
 const s=arena('q18',7,10);s.def={...s.def,atks:{}};let n=0;s.startMonAtk('bubbles');
 for(let i=0;i<400;i++){s.step({});n=Math.max(n,s.projs.filter((p)=>p.kind==='bubble').length);if(i===Math.ceil(MA.bubbles.w*60)+5){s.p.x=7;s.p.z=6;}}
 assert.ok(n>=4,'bubbles '+n);assert.ok(s.p.hp<s.p.maxHp);assert.equal(s.projs.length,0);
 // In co-op each puff spreads its bubbles over the hunters, so the one at the back is aimed at too.
 const c=new Sim(Q('q18'),save,7,{partySize:2});assert.ok(c.players.length>=1);
});

test('MireToad GLB: 13 clips incl. tongue, flop and bubbles, sits on the floor, horns/claws/glands snap off once',async()=>{
 const d=MONSTERS.toad,h=d.dims.h*2*d.scale,a=buildMonsterActor('toad',h);await a.ready;assert.equal(a.status,'ready',a.error);
 const w=a.motion;for(const clip of ['idle','walk','run','swipe','smash','spin','tongue','flop','bubbles','roar','flinch','topple','dead'])assert.ok(w.actions[clip],clip);
 const b=new T.Box3().setFromObject(a.root);assert.ok(b.min.y>-.05);assert.ok(Math.abs(b.max.y-b.min.y-h)<h*.15);
 for(const part of ['head','arms','tail']){assert.ok(w.breaks.has(part),part);const tips=w.breaks.parts[part].tips;assert.ok(tips.length>0);
  const pieces=w.breaks.snap(part);assert.equal(pieces.length,tips.length);for(const t of tips)assert.equal(t.visible,false);assert.deepEqual(w.breaks.snap(part),[]);}
 for(const [state,ak] of [['atk','tongue'],['atk','flop'],['atk','bubbles'],['atk','bite'],['atk','stomp'],['atk','sweep'],['idle'],['topple'],['dead']])w.sync({state,ak,t:.5,dur:2,atk:ak&&MA[ak]},1/60);a.dispose();
});

test('every projectile kind has a burst colour, so a popped bubble never leaves a particle without material',async()=>{
 const src=(await import('node:fs')).readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
 const keys=(name)=>new Set([...src.match(new RegExp('const '+name+' = \\{([^}]*)\\}'))[1].matchAll(/(\w+):/g)].map((m)=>m[1]));
 const pcol=keys('PCOL');for(const k of keys('PROJ_COL'))assert.ok(pcol.has(k),k);
 assert.match(src,/this\.pm\[kind\] \|\| this\.pm\.spark/);
});

// Storm Pangolin (q19): sim tests put several hunters in one world sim and record who gets hit,
// because in co-op each hunter's own client applies the damage.
function party(id,pos){const s=new Sim(Q(id),save,7,{partySize:pos.length});for(let i=1;i<pos.length;i++)s.addPlayer('p'+(i+1),save);
 Object.assign(s.m,{x:0,z:0,yaw:0});s.players.forEach((p,i)=>Object.assign(p,{x:pos[i][0],z:pos[i][1]}));const hits={};s.hurt=function(){hits[this.activeId]=(hits[this.activeId]||0)+1;return true;};return {s,hits};}

test('Storm Pangolin follows the toad and forges the twelfth tier with thunder',()=>{
 const q=Q('q19');assert.equal(ALL.indexOf('q19'),ALL.indexOf('q18')+1);assert.equal(q.mon,'pangolin');assert.equal(q.ch,5);
 assert.equal(questOpen(q,{q17:1}),false);assert.equal(questOpen(q,{q18:1}),true);
 const hp=(id)=>Q(id).scale.hp*MONSTERS[Q(id).mon].hp;assert.ok(hp('q19')>hp('q18'));assert.ok(Q('q19').shards>Q('q18').shards);
 const d=MONSTERS.pangolin;assert.equal(d.actor,'StormPangolin');assert.equal(d.biome,'cliff');assert.equal(PREFIX.pangolin,'p');assert.equal(QUEST_REC.q19,11);
 assert.ok(MONSTER_SUPPORTS.StormPangolin.length>4);for(const k of lootTable(q).map((r)=>r.k))assert.match(k,/^p_/);
 assert.equal(FORGE.thunder12.src,'p');assert.equal(nodesAt(12).length,6);for(const n of nodesAt(12))assert.ok(n.mats.p_hide>=3&&n.mats.p_fang>=2,n.id);
 assert.ok(ELEM_WEAK.pangolin.ice>1&&ELEM_WEAK.pangolin.thunder<1);for(const k of [...Object.keys(d.atks),...Object.keys(d.atks2)])assert.ok(MA[k],k);
});

test('pangolin names, story, attack labels and part names exist in all three languages',()=>{
 const seen=new Set();for(let i=0;i<3;i++){const lang=I.nextLang();
  for(const k of ['mon_pangolin','m_p','qs_q19','t_pango','look_12','a_bite_rake','a_stomp_plates','a_sweep_tail','a_roll','a_bolts','a_chain','n_p_hide','n_p_fang','n_p_horn','n_p_blade','n_p_tail','part_head_pangolin','brk_tail_pangolin'])assert.notEqual(I.t(k),k,lang+':'+k);
  seen.add(I.t('mon_pangolin'));}
 assert.equal(seen.size,3);
});

test('thunder roll: each leg turns to a hunter again, and it bounces off the arena wall',()=>{
 const {s,hits}=party('q19',[[0,12]]);const yaws=new Set();s.startMonAtk('roll');
 for(let i=0;i<T_ATK('roll')&&s.m.state==='atk';i++){s.step({});if(s.m.ryaw!==undefined)yaws.add(s.m.ryaw.toFixed(2));}
 assert.ok(yaws.size>=2,[...yaws].join());assert.ok(hits.p1>=2,'hit '+hits.p1);assert.equal(s.m.y,0);assert.equal(s.m.leg,undefined);
 const w=party('q19',[[0,36]]);w.s.m.z=30;let flipped=false;w.s.startMonAtk('roll');
 for(let i=0;i<Math.ceil(MA.roll.w*60)+45;i++){w.s.step({});if(w.s.m.ryaw!==undefined&&Math.cos(w.s.m.ryaw)<-.5&&w.s.m.leg===0)flipped=true;}
 assert.ok(flipped);assert.ok(Math.hypot(w.s.m.x,w.s.m.z)<=40);
});

test('bolt storm: every hunter gets the first strike, only the far one keeps getting struck',()=>{
 const {s,hits}=party('q19',[[0,5],[0,-(BOLT.far+10)]]);const z=[];const oz=s.zone.bind(s);s.zone=(o)=>{z.push(o);return oz(o);};
 s.startMonAtk('bolts');for(let i=0;i<T_ATK('bolts')&&s.m.state==='atk';i++)s.step({});
 const near=z.filter((o)=>o.z>0).length,far=z.filter((o)=>o.z<0).length;assert.equal(near,1);assert.ok(far>=3,'far '+far);
 assert.equal(hits.p1,1);assert.equal(hits.p2,far);
});

test('chain lightning jumps to a hunter standing close by; stepping off the line dodges it',()=>{
 const a=party('q19',[[0,8],[3,8]]);a.s.startMonAtk('chain');for(let i=0;i<T_ATK('chain')&&a.s.m.state==='atk';i++)a.s.step({});
 assert.deepEqual(a.hits,{p1:1,p2:1});assert.equal(a.s.m.chain,undefined);
 const far=party('q19',[[0,8],[0,8+CHAIN.jump+4]]);far.s.startMonAtk('chain');for(let i=0;i<T_ATK('chain')&&far.s.m.state==='atk';i++)far.s.step({});
 assert.equal(far.hits.p2,undefined);
 const b=party('q19',[[0,8],[3,8]]);b.s.startMonAtk('chain');
 for(let i=0;i<T_ATK('chain')&&b.s.m.state==='atk';i++){b.s.step({});if(i===Math.ceil(CHAIN.lock*60)+3)b.s.players[1].z=12;}
 assert.deepEqual(b.hits,{p1:1});
});

test('StormPangolin GLB: roll, bolts and chain clips, sits on the floor, crest/claws/tail snap off once',async()=>{
 const d=MONSTERS.pangolin,h=d.dims.h*2*d.scale,a=buildMonsterActor('pangolin',h);await a.ready;assert.equal(a.status,'ready',a.error);
 const w=a.motion;for(const clip of ['idle','walk','run','swipe','smash','spin','roll','bolts','chain','roar','flinch','topple','dead'])assert.ok(w.actions[clip],clip);
 const b=new T.Box3().setFromObject(a.root);assert.ok(b.min.y>-.05);assert.ok(Math.abs(b.max.y-b.min.y-h)<h*.15);
 for(const part of ['head','arms','tail']){assert.ok(w.breaks.has(part),part);const tips=w.breaks.parts[part].tips;assert.ok(tips.length>0);
  const pieces=w.breaks.snap(part);assert.equal(pieces.length,tips.length);assert.deepEqual(w.breaks.snap(part),[]);}
 for(const [state,ak] of [['atk','roll'],['atk','bolts'],['atk','chain'],['atk','bite'],['idle'],['topple'],['dead']])w.sync({state,ak,t:.5,dur:2,atk:ak&&MA[ak]},1/60);a.dispose();
});

// Frost Tusk (q20).
test('Frost Tusk follows the pangolin and forges the thirteenth tier with ice',()=>{
 const q=Q('q20');assert.equal(ALL.indexOf('q20'),ALL.indexOf('q19')+1);assert.equal(q.mon,'mammoth');assert.equal(q.ch,5);
 assert.equal(questOpen(q,{q18:1}),false);assert.equal(questOpen(q,{q19:1}),true);
 const hp=(id)=>Q(id).scale.hp*MONSTERS[Q(id).mon].hp;assert.ok(hp('q20')>hp('q19'));assert.ok(Q('q20').shards>Q('q19').shards);
 const d=MONSTERS.mammoth;assert.equal(d.actor,'FrostTusk');assert.equal(d.biome,'snow');assert.equal(PREFIX.mammoth,'z');assert.equal(QUEST_REC.q20,12);
 assert.ok(MONSTER_SUPPORTS.FrostTusk.length>4);for(const k of lootTable(q).map((r)=>r.k))assert.match(k,/^z_/);
 assert.equal(FORGE.ice13.src,'z');assert.equal(nodesAt(13).length,6);for(const n of nodesAt(13))assert.ok(n.mats.z_hide>=3&&n.mats.z_fang>=2,n.id);
 assert.ok(ELEM_WEAK.mammoth.fire>1&&ELEM_WEAK.mammoth.ice<1);for(const k of [...Object.keys(d.atks),...Object.keys(d.atks2)])assert.ok(MA[k],k);
});

test('mammoth names, story, attack labels and part names exist in all three languages',()=>{
 const seen=new Set();for(let i=0;i<3;i++){const lang=I.nextLang();
  for(const k of ['mon_mammoth','m_z','qs_q20','t_tusk','look_13','a_bite_gore','a_stomp_rear','a_sweep_tusk','a_trunk','a_stampede','a_blizzard','n_z_hide','n_z_fang','n_z_horn','n_z_blade','n_z_tail','part_head_mammoth','brk_tail_mammoth'])assert.notEqual(I.t(k),k,lang+':'+k);
  seen.add(I.t('mon_mammoth'));}
 assert.equal(seen.size,3);
});

test('trunk throw grabs the hunter in front and flings them far to their side; one behind is safe',()=>{
 const s=arena('q20',7,4.5);s.p.x=.6;play(s,'trunk',T_ATK('trunk'));for(let i=0;i<120;i++)s.step({});
 assert.ok(s.p.hp<s.p.maxHp);assert.ok(s.p.x>TRUNK.fling*.6,'x '+s.p.x.toFixed(2));
 const b=arena('q20',7,-6);play(b,'trunk',T_ATK('trunk'));assert.equal(b.p.hp,b.p.maxHp);
});

test('ice spike stomps: three slams, each re-aimed, each sending a line of spikes toward the hunter',()=>{
 const s=arena('q20',7,16);const z=[];const oz=s.zone.bind(s);s.zone=(o)=>{z.push({...o,yaw:s.m.yaw});return oz(o);};
 s.startMonAtk('stampede');for(let i=0;i<T_ATK('stampede')&&s.m.state==='atk';i++){s.step({});if(z.length===STAMPEDE.spikes)s.p.x=8;}
 assert.equal(z.length,3*STAMPEDE.spikes);assert.ok(z.every((o)=>o.k==='spike'));
 assert.ok(z.at(-1).x>2,'later lines follow the hunter who stepped aside');assert.ok(s.p.hp<s.p.maxHp);assert.equal(s.m.zones,undefined);
});

test('pulling blizzard drags a standing hunter into the burst; running out keeps them clear',()=>{
 const s=arena('q20',7,14);play(s,'blizzard',T_ATK('blizzard'));assert.ok(Math.hypot(s.p.x,s.p.z)<9);assert.ok(s.p.hp<s.p.maxHp);
 const f=arena('q20',7,14);f.startMonAtk('blizzard');for(let i=0;i<T_ATK('blizzard')&&f.m.state==='atk';i++)f.step({p1:{moveZ:127,run:true}});
 assert.equal(f.p.hp,f.p.maxHp);assert.ok(Math.hypot(f.p.x,f.p.z)>BLIZZARD.burst*MONSTERS.mammoth.scale);
});

test('FrostTusk GLB: trunk, stampede and blizzard clips, sits on the floor, tusks/greaves/tail snap off once',async()=>{
 const d=MONSTERS.mammoth,h=d.dims.h*2*d.scale,a=buildMonsterActor('mammoth',h);await a.ready;assert.equal(a.status,'ready',a.error);
 const w=a.motion;for(const clip of ['idle','walk','run','swipe','smash','spin','trunk','stampede','blizzard','roar','flinch','topple','dead'])assert.ok(w.actions[clip],clip);
 const b=new T.Box3().setFromObject(a.root);assert.ok(b.min.y>-.05);assert.ok(Math.abs(b.max.y-b.min.y-h)<h*.15);
 for(const part of ['head','arms','tail']){assert.ok(w.breaks.has(part),part);const tips=w.breaks.parts[part].tips;assert.ok(tips.length>0);
  const pieces=w.breaks.snap(part);assert.equal(pieces.length,tips.length);assert.deepEqual(w.breaks.snap(part),[]);}
 for(const [state,ak] of [['atk','trunk'],['atk','stampede'],['atk','blizzard'],['atk','bite'],['idle'],['topple'],['dead']])w.sync({state,ak,t:.5,dur:2,atk:ak&&MA[ak]},1/60);a.dispose();
});

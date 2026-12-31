import test from 'node:test';
import assert from 'node:assert/strict';
import './monster-weapon-fixture.mjs';
import {MONSTERS,QUESTS,questById,questOpen,WTYPES,lootTable,rollLoot,eliteOpen,elemMult,QUEST_REC,PREFIX} from '../js/data.js';
import {Sim,MA,BROOD} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q40');
// Monster at the origin facing +z; the hunter 11 m in front, facing it.
function hunt(size=1,weapon='gs',elite=false){
  const s=new Sim({...questById(elite?'q40e':'q40'),size},{weapon,w:{[weapon]:15},armor:15},40219);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
const run=(s,ticks,input={})=>{for(let i=0;i<ticks;i++)s.step({p1:input});};
const eggs=(s)=>(s.m.zones||[]).filter(z=>z.k==='egg');

test('CannonScarab: q40 side hunt, its own materials, weakness, names in every language and a trophy',()=>{
  assert.equal(q.mon,'scarab');assert.deepEqual(QUESTS.slice(-35).map(q=>q.id),['q40','q41','q42','q43','q44','q45','q46','q47','q48','q49','q50','q51','q52','q53','q54','q55','q56','q57','q58','q59','q60','q61','q62','q63','q64','q65','q66','q67','q68','q69','q70','q71','q72','q73','q74']);assert.equal(MONSTERS.scarab.actor,'CannonScarab');
  assert.equal(questOpen(q,{q25:{n:1}}),false);assert.ok(questOpen(q,{q26:{n:1}}));
  assert.ok(eliteOpen(questById('q40e'),{q22:{n:1},q40:{n:1}}));
  assert.equal(QUEST_REC.q40,15);assert.equal(PREFIX.scarab,'cs');assert.equal(Object.values(PREFIX).filter(p=>p==='cs').length,1);
  assert.equal(elemMult('scarab','ice'),1.35);assert.equal(elemMult('scarab','fire'),.65);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_scarab','qs_q40','a_brood','a_scarab_gore','a_scarab_slam','a_scarab_ram','brood_hint',
      'brk_head_scarab','brk_arms_scarab','brk_tail_scarab','part_tail_scarab','tro_magmahorn'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_cs_|m_cs/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'magmahorn'),false);save.clears.q40={n:1};
  save.mats.cs_horn=Math.max(2,save.mats.cs_horn||0);save.mats.cs_blade=Math.max(2,save.mats.cs_blade||0);save.mats.cs_tail=Math.max(2,save.mats.cs_tail||0);
  assert.ok(makeTrophy(save,'magmahorn'));assert.equal(wornTrophy(save),'magmahorn');
});

test('CannonScarab: melee openers reach the horn, forelegs and cannon at every size',()=>{
  for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm'])for(const part of ['head','arms','tail']){
    const s=hunt(size,weapon),c=s.mParts().find(c=>c.n===part);
    if(part==='arms'){const o=Math.sign(c.x)||1;Object.assign(s.p,{x:c.x+o*(c.r+.86),z:c.z,yaw:o>0?-Math.PI/2:Math.PI/2});}
    else Object.assign(s.p,{x:c.x,z:c.z+(part==='tail'?-1:1)*(c.r+.86),yaw:part==='tail'?0:Math.PI});
    assert.ok(s.meleeHit(WTYPES[weapon].light[0]));assert.ok(s.m.brk[part]>0,[size,weapon,part].join(':'));
  }
});

test('CannonScarab brood: three eggs (five enraged) land on and round the hunter and burst one after another',()=>{
  for(const enr of [false,true]){
    const s=hunt();Object.assign(s.m,{enr,enrT:40});s.startMonAtk('brood');
    const W=MA.brood.w*(enr?.85:1);
    run(s,Math.ceil(W*60)-2);assert.equal(eggs(s).length,0,'nothing before the volley');
    run(s,4);const e=eggs(s);
    assert.equal(e.length,enr?BROOD.n2:BROOD.n);
    assert.ok(Math.hypot(e[0].x-s.p.x,e[0].z-s.p.z)<.01,'the first egg lands on the hunter');
    for(let i=1;i<e.length;i++){assert.ok(e[i].d>e[i-1].d);assert.ok(Math.hypot(e[i].x-s.p.x,e[i].z-s.p.z)>=BROOD.near-.01);}
    // The eggs fly from the cannon behind it: the ball starts on the monster's back side.
    assert.ok(e[0].sz<0);
  }
});

test('CannonScarab brood: stand still and the egg hits; walk off the circle and it misses',()=>{
  for(const plan of ['stay','move']){
    const s=hunt();s.startMonAtk('brood');
    const end=Math.ceil((MA.brood.w+BROOD.d+.1)*60);
    for(let t=0;t<end;t++)s.step({p1:{moveX:plan==='move'&&t>80?127:0,moveZ:0}});
    assert.equal(s.p.hp<1000,plan==='stay',plan);
  }
});

test('CannonScarab brood: the back blast hits behind it; a broken barrel drops an egg and the blast, a broken horn slows the fuse',()=>{
  const fire=(broke={})=>{
    const s=hunt();Object.assign(s.m.broke,broke);
    Object.assign(s.p,{x:0,z:-3.4});s.startMonAtk('brood');
    run(s,Math.ceil(MA.brood.w*60)+2);return s;
  };
  const a=fire();assert.ok(a.p.hp<1000,'behind it when it fires');
  assert.equal(eggs(a).length,BROOD.n);
  const b=fire({tail:true});assert.equal(b.p.hp,1000);assert.equal(eggs(b).length,BROOD.n-1);
  const c=fire({head:true});assert.ok(Math.abs(eggs(c)[0].d-(BROOD.d+BROOD.slow))<1e-9);
  // In front and well away: no blast.
  const s=hunt();s.startMonAtk('brood');run(s,Math.ceil(MA.brood.w*60)+2);assert.equal(s.p.hp,1000);
});

test('CannonScarab brood: determinism and snapshot round trip mid-volley',()=>{
  const a=hunt(),b=hunt();a.startMonAtk('brood');b.startMonAtk('brood');
  run(a,90);run(b,90);
  assert.deepEqual(a.snapshot(),b.snapshot());
  const c=hunt();c.restore(a.snapshot());run(a,40);run(c,40);
  assert.deepEqual(eggs(c).map(z=>[z.x,z.z,z.t]),eggs(a).map(z=>[z.x,z.z,z.t]));
});

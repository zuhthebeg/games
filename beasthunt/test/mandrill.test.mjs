import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim,MA} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q42');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q42e':'q42'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('SporeMandrill: Atlas alone unlocks all fifteen side hunts, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'mandrill');assert.equal(questOpen(q,{q25:{n:1}}),false);
  for(const id of ['q28','q29','q30','q31','q32','q33','q34','q35','q36','q37','q38','q39','q40','q41','q42'])assert.ok(questOpen(questById(id),{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q42e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q42e'),{q22:{n:1},q42:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('mandrill','fire'),1.35);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_mandrill','qs_q42','a_drum','a_mandrill_fang','a_mandrill_slam','a_mandrill_crawl',
      'brk_head_mandrill','brk_arms_mandrill','brk_tail_mandrill','tro_bracket'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_sm_|m_sm/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'bracket'),false);save.clears.q42={n:1};
  assert.equal(save.mats.sm_blade,2);assert.ok(makeTrophy(save,'bracket'));assert.equal(wornTrophy(save),'bracket');
  assert.deepEqual([save.shards,save.mats.sm_horn,save.mats.sm_blade,save.mats.sm_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'bracket'),false);
});
test('SporeMandrill: all melee openers reach the crest, brackets and fern at every size extreme',()=>{
  for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm'])for(const part of ['head','arms','tail']){
    const s=hunt(size,weapon),c=s.mParts().find(c=>c.n===part);
    // Approach the bracket from the flank.
    if(part==='arms')Object.assign(s.p,{x:c.x-c.r-.86,z:c.z,yaw:Math.PI/2});
    else Object.assign(s.p,{x:c.x,z:c.z+(part==='tail'?-1:1)*(c.r+.86),yaw:part==='tail'?0:Math.PI});
    assert.ok(s.meleeHit(WTYPES[weapon].light[0]));assert.ok(s.m.brk[part]>0,[size,weapon,part].join(':'));
  }
});

test('SporeMandrill: the world fixes the origin and pace even for late elite owners',()=>{
  const s=hunt(1,'kt',true),o=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=1.274;
  s.startMonAtk('drum');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  o.network={role:'owner',localId:o.p.id};
  const packet=o.receiveMonsterEvent(e,e.startTick+120);
  assert.ok(packet.compressed<=1.4*.85*ELITE.pace-.799);
  o.m.enr=false;o.m.x+=1;o.m.yaw=-2;
  for(let tick=0;tick<184;tick++){
    s.m.t=o.m.t=tick/60;
    assert.deepEqual(o.sporeDrums(),s.sporeDrums());
  }
  s.m.t=2.13;
  const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.sporeDrums(),s.sporeDrums());
  copy.m.t=1.4*.85*ELITE.pace+.82;
  const n=copy.sporeDrums().rings.length;
  copy.m.broke.tail=true;assert.equal(copy.sporeDrums().rings.length,n-1);
});
test('SporeMandrill: rim, core, rear spores and once-only hits on all owners',()=>{
  for(const size of [.82,1,1.24])for(const elite of [true,false]){
    function run(x,z,part){
      const s=hunt(size,'kt',elite);
      if(part)s.m.broke[part]=true;
      const ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
      s.m.enr=elite;s.startMonAtk('drum');
      const w=1.4*(elite?.85*ELITE.pace:1),hits=[];
      for(let tick=-4;tick<86;tick++){
        s.m.t=w+tick/60;
        for(const p of [s.p,ally])Object.assign(p,{x:x*size,z:z*size,inv:0,state:'idle',hp:1000});
        const f=s.sporeDrums();
        s.updMonAtk(1/60,9,0,0,0);
        assert.equal(s.p.hp,ally.hp);
        if(s.p.hp<1000){assert.ok(f.hot);hits.push(tick)}
      }
      assert.ok(hits.length<=1);
      return hits[0]??-1;
    }
    assert.equal(run(0,5.3),0);assert.equal(run(0,5.3,'head'),-1);
    assert.equal(run(0,-5.2),58);assert.equal(run(0,-5.2,'tail'),-1);
    for(const side of [-1,1]){
      assert.equal(run(side*4.7,5.3),58);assert.equal(run(side*4.7,5.3,'arms'),-1);
      assert.equal(run(side*8,5.3,'arms'),0);
      assert.equal(run(side*7.59,5.3),58);assert.equal(run(side*7.61,5.3),0);
      assert.equal(run(side*10.34,5.3),0);assert.equal(run(side*10.36,5.3),-1);
    }
  }
});
test('SporeMandrill: walking onto a spent rim beats standing still, recovery is safe',()=>{
  for(const size of [.82,1,1.24])for(const move of [false,true]){
    const s=hunt(size,'gs');s.p.x=4.7*size;s.p.z=5.3*size;s.startMonAtk('drum');
    for(let tick=1;tick<=186;tick++){
      s.step({p1:{moveX:move&&tick>=105&&s.p.x<8.5*size?-127:0,sprint:size>1}});
    }
    assert.equal(s.p.hp===1000,move,move+':'+s.p.x);
    if(move)assert.ok(s.p.x>=8.5*size);
    assert.equal(s.m.state,'atk');assert.equal(s.sporeDrums(),null);
    s.setMon('flinch',.7);assert.ok(!s.m.grove);
  }
});
test('SporeMandrill: rotated overlap respects invulnerability, locked yaw and in-flight cuts',()=>{
  const s=hunt(),ally=s.addPlayer('other',{weapon:'kt',armor:15,w:{kt:15}});
  s.m.yaw=1.23;s.startMonAtk('drum');
  const a=s.sporeDrums();s.p.z=-10;s.updMonAtk(.01,10,-1,1,0);
  assert.equal(s.m.yaw,a.yaw);
  const at={x:Math.sin(a.yaw)*5.3,z:Math.cos(a.yaw)*5.3};
  Object.assign(s.p,at,{inv:0});Object.assign(ally,at,{inv:1,hp:1000});
  s.m.t=1.42;s.updMonAtk(.01,10,-1,1,0);
  assert.ok(s.p.hp<1000);assert.equal(ally.hp,1000);
  s.m.t=1.9;const keep=s.sporeDrums().rings;
  s.m.broke.arms=true;
  assert.deepEqual(s.sporeDrums().rings,[keep[2]]);
  s.m.broke.tail=true;assert.equal(s.sporeDrums(),null);
});
test('SporeMandrill: loaded contacts, planted feet, two knuckle strikes and loss of the second beat',async()=>{
  const actor=buildMonsterActor('mandrill',4.44);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    let glow;
    actor.root.traverse(o=>{if(o.isMesh&&o.material.name==='Spore')glow=o.material});
    for(const k of ['idle','walk','run','roar','dead','damped','topple','flinch','swipe','rush','smash','drum']){
      const ac=w.actions[k],clip=ac.getClip();assert.ok(clip.tracks.length>4);
      for(let i=0;i<31;i++){
        w.mixer.stopAllAction();ac.reset().play();ac.paused=true;ac.time=clip.duration*i/31;w.mixer.update(0);w.ground();
        const box=new T.Box3().setFromObject(actor.root,true);
        assert.ok(box.min.y>-.01&&box.min.y<.04&&box.max.y<6.3,k+':'+box.min.y+'..'+box.max.y);
      }
    }
    w.current=null;
    for(const enr of [false,true]){
      const rate=enr?ELITE.pace:1,r=(enr?.85:1)*rate,wind=1.4*r;
      const sim=hunt(1,'kt',enr);
      sim.m.enr=enr;sim.startMonAtk('drum');
      function sample(t){sim.m.t=t;w.sync(sim.m,0,rate)}
      sample(0);
      const hip=pos('Hips');
      for(let tick=0;tick<=(wind+1.4+2*r)*60;tick+=3){
        sample(tick/60);
        assert.ok(Math.abs(pos('Hips').z-hip.z)<.01);
        for(const part of ['head','arms','tail'])for(const tip of w.breaks.parts[part].tips){
          const v=new T.Box3().setFromObject(tip,true).getCenter(new T.Vector3());
          assert.ok(sim.mParts().some(p=>p.n===part&&Math.hypot(v.x-p.x,v.z-p.z)<p.r),part+' at '+tick);
        }
      }
      sample(1.08*r);const high=pos('ForeLFoot').y;
      sample(wind);assert.ok(glow.emissiveIntensity>3);
      assert.ok(high-pos('ForeLFoot').y>2);
      sample(wind+.66);const second=pos('ForeLFoot').y;
      sample(wind+.96);assert.ok(second-pos('ForeLFoot').y>1);
      sim.m.broke.arms=true;sample(wind+.66);
      assert.ok(second-pos('ForeLFoot').y>1);
      assert.equal(w.current.getClip().name,'damped');
    }
    for(const [part,count] of [['head',1],['arms',2],['tail',1]]){
      assert.equal(w.breaks.snap(part).length,count);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});

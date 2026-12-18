import test from 'node:test';
import assert from 'node:assert/strict';
import {T,buildMonsterActor} from './monster-weapon-fixture.mjs';
import {questById,questOpen,WTYPES,ELITE,lootTable,rollLoot,TIERS,PLUS_MAX,eliteOpen,elemMult} from '../js/data.js';
import {Sim,MA} from '../js/sim.js';
const {makeTrophy,wornTrophy}=await import('../js/trophy.js');
import * as I from '../js/i18n.js';
const q=questById('q35');
function hunt(size=1,weapon='kt',elite=false){
  const s=new Sim({...questById(elite?'q35e':'q35'),size},{weapon,w:{[weapon]:15},armor:15},34971);
  Object.assign(s.m,{x:0,z:0,yaw:0});
  Object.assign(s.p,{x:0,z:11,yaw:Math.PI,inv:0,hp:1000,maxHp:1000});
  return s;
}
test('Ram: Atlas alone unlocks all eight side hunts, localized breaks, weakness and a wearable prize',()=>{
  assert.equal(q.mon,'ram');assert.equal(questOpen(q,{q25:{n:1}}),false);
  for(const id of ['q28','q29','q30','q31','q32','q33','q34','q35'])assert.ok(questOpen(questById(id),{q26:{n:1}}));
  assert.equal(eliteOpen(questById('q35e'),{q22:{n:1},q26:{n:1}}),false);
  assert.ok(eliteOpen(questById('q35e'),{q22:{n:1},q35:{n:1}}));
  assert.equal(TIERS.length,15);assert.equal(PLUS_MAX,10);
  assert.equal(elemMult('ram','ice'),1.35);
  for(let i=0;i<3;i++){
    I.nextLang();
    for(const k of ['mon_ram','qs_q35','a_crosswind','a_ram_hook','a_ram_slam','a_ram_dash',
      'brk_head_ram','brk_arms_ram','brk_tail_ram','tro_windcrest'])assert.notEqual(I.t(k),k);
    for(const {k} of lootTable(q))assert.doesNotMatch(I.matName(k),/undefined|n_grm_|m_grm/);
  }
  const save={mats:rollLoot(q,{arms:true,head:true,tail:true},()=>.1),shards:3200,clears:{}};
  assert.equal(makeTrophy(save,'windcrest'),false);save.clears.q35={n:1};
  assert.equal(save.mats.grm_blade,2);assert.ok(makeTrophy(save,'windcrest'));assert.equal(wornTrophy(save),'windcrest');
  assert.deepEqual([save.shards,save.mats.grm_horn,save.mats.grm_blade,save.mats.grm_tail],[0,0,0,0]);
  assert.equal(makeTrophy(save,'windcrest'),false);
});
test('Ram: all melee openers reach the face, spurs and vanes at every size extreme',()=>{
  for(const size of [.82,1,1.24])for(const weapon of ['kt','gs','ln','db','hm'])for(const part of ['head','arms','tail']){
    const s=hunt(size,weapon),c=s.mParts().find(c=>c.n===part);
    // Approach the spur from the flank.
    if(part==='arms')Object.assign(s.p,{x:c.x-c.r-.86,z:c.z,yaw:Math.PI/2});
    else Object.assign(s.p,{x:c.x,z:c.z+(part==='tail'?-1:1)*(c.r+.86),yaw:part==='tail'?0:Math.PI});
    assert.ok(s.meleeHit(WTYPES[weapon].light[0]));assert.ok(s.m.brk[part]>0,[size,weapon,part].join(':'));
  }
});

test('Ram: world heading, rage clock and late warning are independent of local movement',()=>{
  const s=hunt(1,'kt',true),owner=hunt(1,'kt',true);
  s.network={role:'world'};s.m.enr=true;s.m.yaw=2.96;
  s.startMonAtk('crosswind');
  const e=s.drainEvents().find(e=>e.type==='monsterState');
  owner.network={role:'owner',localId:owner.p.id};
  owner.p.x=-14;
  const result=owner.receiveMonsterEvent(e,e.startTick+150);
  assert.ok(result.compressed<=1.4*.85*ELITE.pace-.799);
  assert.ok(!owner.galeFront().active);
  owner.m.enr=false;
  for(let tick=0;tick<184;tick++){
    s.m.t=owner.m.t=tick/60;
    assert.deepEqual(owner.galeFront(),s.galeFront());
    if(tick<50)owner.updMonAtk(1/60,12,-1,0,0);
  }
  s.m.t=2.3;const copy=hunt(1,'kt',true);copy.restore(s.snapshot());
  assert.deepEqual(copy.galeFront(),s.galeFront());
  copy.breakPart('head');assert.equal(copy.galeFront(),null);
  copy.startMonAtk('crosswind');assert.equal(copy.galeFront().gap,2);
});
test('Ram: only the closing walls hit, once each hunter, respecting rolls and all three breaks',()=>{
  for(const elite of [false,true])for(const size of [.82,1.24]){
    function run(x,z,part,roll=false){
      const s=hunt(size,'kt',elite);
      if(part)s.breakPart(part);
      const ally=s.addPlayer('other',{weapon:'kt',w:{kt:15},armor:15});
      s.m.enr=elite;s.m.yaw=2.933;s.startMonAtk('crosswind');
      const wind=MA.crosswind.w*(elite?.85*ELITE.pace:1);
      s.m.enr=false;
      const hits=[0,0];
      for(let tick=-9;tick<=95;tick++){
        s.m.t=wind+tick/60;
        for(const [i,p] of [s.p,ally].entries()){
          const [px,pz]=s.mPt(i?-x:x,z);
          Object.assign(p,{x:px,z:pz,state:roll?'roll':'idle',inv:0,t:.04,hp:1000,maxHp:1000});
        }
        s.updMonAtk(1/60,9,0,0,0);
        for(const [i,p] of [s.p,ally].entries())if(p.hp<1000){
          assert.ok(tick>=0&&tick<81 && s.galeFront().active);
          assert.ok(Math.abs(x-Math.max(0,6.6-tick*5.5/60))<=.83001);
          assert.equal(hits[i],0);hits[i]=1000-p.hp;
        }
      }
      assert.equal(s.galeFront().active,false);
      assert.equal(hits[0],hits[1]);return hits[0];
    }
    for(const x of [0,1.9,3.4,6.6,7.42]){
      assert.ok(run(x,14.99)>0);
      assert.equal(run(x,15.01),0);
      assert.equal(run(x,-.01),0);
      assert.equal(run(x,9.01,'tail'),0);
      assert.ok(run(x,8.99,'tail')>0);
      assert.equal(run(x,6,null,true),0);
      assert.equal(run(x,7,'head')>0,x>=2);
    }
    assert.equal(run(7.44,4),0);
    const weaker=run(2,8,'arms');assert.ok(run(2,8)>weaker&&weaker>0);
  }
});
test('Ram: authored movement, grounded hooves, lit horns and moving contact centres on both clocks',async()=>{
  const actor=buildMonsterActor('ram',5.52);await actor.ready;
  try{
    assert.equal(actor.status,'ready',actor.error);
    const w=actor.motion,pos=k=>actor.root.getObjectByName(k).getWorldPosition(new T.Vector3());
    let gust;
    actor.root.traverse(o=>{if(o.isMesh&&o.material.name==='Gust')gust=o.material});
    for(const k of ['idle','walk','run','roar','dead','topple','flinch','swipe','rush','smash','crosswind','breeze']){
      const ac=w.actions[k],clip=ac.getClip();assert.ok(clip.tracks.length>4);
      for(let i=0;i<29;i++){
        w.mixer.stopAllAction();ac.reset().play();ac.paused=true;ac.time=clip.duration*i/29;w.mixer.update(0);w.ground();
        const box=new T.Box3().setFromObject(actor.root,true);
        assert.ok(box.min.y>-.01&&box.min.y<.04&&box.max.y<6.22,k+':'+box.min.y+'..'+box.max.y);
      }
    }
    w.current=null;
    for(const enr of [false,true]){
      const rate=enr?ELITE.pace:1,r=(enr?.85:1)*rate,wind=1.4*r;
      const sim=hunt(1,'kt',enr);
      sim.m.enr=enr;sim.startMonAtk('crosswind');
      function sample(t){sim.m.t=t;w.sync(sim.m,0,rate)}
      sample(0);
      const names=['PadHL','PadHR','PadFL','PadFR'],feet=names.map(pos);
      for(let tick=0;tick<=(wind+1.35+2.05*r)*60;tick+=3){
        sample(tick/60);
        names.forEach((k,i)=>{
          if(i<2 || tick/60<.68*r || tick/60>wind+.04)
            assert.ok(pos(k).distanceTo(feet[i])<.012,k+' drift at '+tick);
        });
        for(const part of ['head','arms','tail'])for(const tip of w.breaks.parts[part].tips){
          const v=new T.Box3().setFromObject(tip,true).getCenter(new T.Vector3());
          assert.ok(sim.mParts().some(p=>p.n===part&&Math.hypot(v.x-p.x,v.z-p.z)<p.r),part+' at '+tick);
        }
      }
      sample(1.08*r);assert.ok(pos('PadFR').y>1.9);
      sample(wind);assert.ok(gust.emissiveIntensity>3&&pos('Skull').y<3.05);
      sample(wind+1.2);const impact=pos('Skull').y;
      sim.m.broke.head=true;sample(wind+1.2);
      assert.equal(w.current.getClip().name,'breeze');assert.ok(pos('Skull').y>impact+.25);
    }
    for(const [part,count] of [['head',2],['arms',2],['tail',1]]){
      assert.equal(w.breaks.snap(part).length,count);assert.equal(w.breaks.snap(part).length,0);
      assert.ok(w.breaks.parts[part].stubs.every(o=>o.visible));assert.ok(w.breaks.parts[part].tips.every(o=>!o.visible));
    }
  }finally{actor.dispose();}
});
test('Ram: one real sideways roll crosses the front, standing still takes the collision',()=>{
  for(const dir of [-1,0,1]){
    const s=hunt(1,'gs');
    s.p.z=8;s.startMonAtk('crosswind');
    let dodged=false;
    for(let tick=1;tick<=195;tick++){
      s.step({p1:{moveX:tick===123?dir*127:0,dodge:tick===123&&dir!==0}});
      if(s.p.justRoll)dodged=true;
    }
    assert.equal(dodged,dir!==0);
    assert.equal(s.p.hp===1000,dir!==0);
    assert.equal(s.m.state,'atk');assert.ok(!s.galeFront().active);
    if(dir)assert.ok(Math.abs(s.p.x)>4);
  }
});
